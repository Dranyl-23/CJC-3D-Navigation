import type { AssetManifest, AssetManifestEntry } from '../campus-data/types';

const VALID_CONFIDENCE = new Set(['provisional', 'owner_confirmed', 'survey_verified']);
const VALID_RENDER_MODES = new Set(['procedural_blockout', 'glb']);
const EXPECTED_COORD_SYSTEM = 'cjc-local-meters-v1';
const IMMUTABLE_GLB_PATTERN =
  /\.v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?\.glb$|\.[a-f0-9]{8,64}\.glb$/i;
const ALLOWED_LOCAL_PREFIX = /^\/assets\/models\/[A-Za-z0-9._/-]+\.glb$/;

export interface ManifestValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface UrlValidationResult {
  valid: boolean;
  reason?: string;
}

/**
 * Security allowlist for runtime 3D GLB asset URLs (quality/security.md).
 * Rejects path traversal, non-HTTPS remote URLs, and arbitrary untrusted domains.
 */
export function validateRuntimeAssetUrl(
  url: string,
  allowedCdnOrigin?: string | null,
): UrlValidationResult {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return { valid: false, reason: 'Runtime asset URL is empty.' };
  }
  if (url.includes('..') || url.includes('\\')) {
    return { valid: false, reason: `Unsafe path traversal characters in "${url}".` };
  }
  if (ALLOWED_LOCAL_PREFIX.test(url)) {
    return { valid: true };
  }
  if (allowedCdnOrigin) {
    try {
      const parsed = new URL(url);
      const allowed = new URL(allowedCdnOrigin);
      if (
        parsed.protocol === 'https:' &&
        parsed.origin === allowed.origin &&
        parsed.pathname.toLowerCase().endsWith('.glb')
      ) {
        return { valid: true };
      }
    } catch {
      return { valid: false, reason: `Malformed runtime asset URL "${url}".` };
    }
  }
  return {
    valid: false,
    reason: `Disallowed runtime asset URL "${url}". Only "/assets/models/*.glb" or the configured HTTPS asset CDN origin is permitted.`,
  };
}

export function isImmutableVersionedGlbUrl(url: string): boolean {
  return IMMUTABLE_GLB_PATTERN.test(url);
}

/**
 * Selects the best available GLB URL from a manifest entry based on camera distance (meters).
 */
export function selectLodGlbUrl(
  entry: AssetManifestEntry,
  cameraDistanceM: number,
): string | null {
  if (entry.render_mode !== 'glb') return null;
  const lods = entry.lod_files;

  if (lods) {
    if (cameraDistanceM >= 85 && lods.lod2) return lods.lod2;
    if (cameraDistanceM >= 48 && lods.lod1) return lods.lod1;
    if (lods.lod0) return lods.lod0;
  }
  return entry.runtime_file;
}

/**
 * Validates runtime asset manifest entries before mounting into the 3D scene.
 */
export function validateRuntimeManifest(
  manifest: AssetManifest,
  allowedCdnOrigin?: string | null,
): ManifestValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenAssetIds = new Set<string>();
  const seenEntityIds = new Set<string>();

  if (!manifest || !Array.isArray(manifest.assets)) {
    return { valid: false, errors: ['Manifest assets array is missing.'], warnings };
  }

  for (const [idx, entry] of manifest.assets.entries()) {
    const label = `assets[${idx}] (${entry?.asset_id ?? 'unknown'})`;

    if (!entry.asset_id?.trim()) {
      errors.push(`${label}: missing asset_id.`);
    } else if (seenAssetIds.has(entry.asset_id)) {
      errors.push(`${label}: duplicate asset_id "${entry.asset_id}".`);
    } else {
      seenAssetIds.add(entry.asset_id);
    }

    if (!entry.entity_id?.trim()) {
      errors.push(`${label}: missing entity_id.`);
    } else if (seenEntityIds.has(entry.entity_id)) {
      errors.push(`${label}: duplicate entity_id "${entry.entity_id}".`);
    } else {
      seenEntityIds.add(entry.entity_id);
    }

    if (!VALID_RENDER_MODES.has(entry.render_mode)) {
      errors.push(`${label}: invalid render_mode "${String(entry.render_mode)}".`);
    }
    if (!VALID_CONFIDENCE.has(entry.confidence)) {
      errors.push(`${label}: invalid confidence "${String(entry.confidence)}".`);
    }
    if (entry.coordinate_system !== EXPECTED_COORD_SYSTEM) {
      errors.push(`${label}: coordinate_system must be "${EXPECTED_COORD_SYSTEM}".`);
    }

    if (entry.confidence === 'survey_verified') {
      if (entry.dimensions?.estimated !== false) {
        errors.push(`${label}: survey_verified asset cannot mark dimensions as estimated.`);
      }
      if (!entry.reviewed_by || !entry.reviewed_at) {
        errors.push(`${label}: survey_verified asset requires reviewed_by and reviewed_at.`);
      }
      if (!entry.source_references?.length) {
        errors.push(`${label}: survey_verified asset requires source_references.`);
      }
    }

    if (entry.render_mode === 'glb') {
      if (!entry.runtime_file) {
        errors.push(`${label}: render_mode="glb" requires runtime_file.`);
      } else {
        const urlResult = validateRuntimeAssetUrl(entry.runtime_file, allowedCdnOrigin);
        if (!urlResult.valid) {
          errors.push(`${label}: ${urlResult.reason}`);
        }
        if (!isImmutableVersionedGlbUrl(entry.runtime_file)) {
          errors.push(
            `${label}: runtime_file "${entry.runtime_file}" must use an immutable versioned filename.`,
          );
        }
      }

      if (entry.file_size_bytes <= 0) {
        errors.push(`${label}: render_mode="glb" requires positive file_size_bytes.`);
      }
      if (!entry.source_file) {
        warnings.push(`${label}: missing source_file (.blend) reference.`);
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}
