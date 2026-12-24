#!/usr/bin/env node
/**
 * Canonical 3D Asset Manifest Validator (docs/asset-pipeline.md & quality/security.md)
 *
 * Usage:
 *   node 3d-assets/scripts/validate-manifest.mjs [path/to/manifest.json] [--check-files]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VALID_CONFIDENCE = new Set(['provisional', 'owner_confirmed', 'survey_verified']);
const VALID_RENDER_MODES = new Set(['procedural_blockout', 'glb']);
const EXPECTED_COORD_SYSTEM = 'cjc-local-meters-v1';
const IMMUTABLE_GLB_PATTERN = /\.v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?\.glb$|\.[a-f0-9]{8,64}\.glb$/i;
const ALLOWED_LOCAL_PREFIX = /^\/assets\/models\/[A-Za-z0-9._/-]+\.glb$/;

/**
 * Validates a manifest object and returns structured errors and warnings.
 * Exported so automated tests can exercise every rule directly.
 */
export function validateAssetManifest(manifest, options = {}) {
  const errors = [];
  const warnings = [];
  const { checkFiles = false, repoRoot = process.cwd(), allowedCdnOrigin = null } = options;

  if (!manifest || typeof manifest !== 'object') {
    return { valid: false, errors: ['Manifest must be a JSON object.'], warnings };
  }

  if (typeof manifest.manifest_version !== 'string' || !manifest.manifest_version.trim()) {
    errors.push('Missing or empty top-level "manifest_version".');
  }
  if (typeof manifest.campus_slug !== 'string' || !manifest.campus_slug.trim()) {
    errors.push('Missing or empty top-level "campus_slug".');
  }
  if (!Array.isArray(manifest.assets)) {
    errors.push('Top-level "assets" must be an array.');
    return { valid: false, errors, warnings };
  }

  const seenAssetIds = new Set();
  const seenEntityIds = new Set();

  manifest.assets.forEach((entry, idx) => {
    const label = `assets[${idx}] (${entry?.asset_id ?? 'unknown'})`;

    if (!entry || typeof entry !== 'object') {
      errors.push(`${label}: entry must be an object.`);
      return;
    }

    // Required identifiers & uniqueness
    if (typeof entry.asset_id !== 'string' || !entry.asset_id.trim()) {
      errors.push(`${label}: missing required "asset_id".`);
    } else if (seenAssetIds.has(entry.asset_id)) {
      errors.push(`${label}: duplicate asset_id "${entry.asset_id}".`);
    } else {
      seenAssetIds.add(entry.asset_id);
    }

    if (typeof entry.entity_id !== 'string' || !entry.entity_id.trim()) {
      errors.push(`${label}: missing required "entity_id".`);
    } else if (seenEntityIds.has(entry.entity_id)) {
      errors.push(`${label}: duplicate entity_id "${entry.entity_id}".`);
    } else {
      seenEntityIds.add(entry.entity_id);
    }

    if (!VALID_RENDER_MODES.has(entry.render_mode)) {
      errors.push(`${label}: invalid render_mode "${entry.render_mode}".`);
    }

    if (typeof entry.version !== 'string' || !entry.version.trim()) {
      errors.push(`${label}: missing required "version".`);
    }

    if (entry.coordinate_system !== EXPECTED_COORD_SYSTEM) {
      errors.push(
        `${label}: coordinate_system must be "${EXPECTED_COORD_SYSTEM}" (got "${entry.coordinate_system}").`,
      );
    }

    if (!VALID_CONFIDENCE.has(entry.confidence)) {
      errors.push(`${label}: invalid confidence "${entry.confidence}".`);
    }

    if (!Array.isArray(entry.source_references)) {
      errors.push(`${label}: "source_references" must be an array.`);
    }
    if (!Array.isArray(entry.known_unknowns)) {
      errors.push(`${label}: "known_unknowns" must be an array.`);
    }
    if (!Array.isArray(entry.lod_levels)) {
      errors.push(`${label}: "lod_levels" must be an array.`);
    }
    if (!Array.isArray(entry.texture_formats)) {
      errors.push(`${label}: "texture_formats" must be an array.`);
    }
    if (typeof entry.file_size_bytes !== 'number' || entry.file_size_bytes < 0) {
      errors.push(`${label}: "file_size_bytes" must be a non-negative number.`);
    }

    // Dimensions contract
    const dims = entry.dimensions;
    if (!dims || typeof dims !== 'object' || typeof dims.estimated !== 'boolean') {
      errors.push(`${label}: "dimensions" must include boolean "estimated".`);
    }

    // Strict evidence rule: survey_verified cannot be estimated or unreviewed
    if (entry.confidence === 'survey_verified') {
      if (dims?.estimated !== false) {
        errors.push(`${label}: survey_verified asset cannot have dimensions.estimated=true.`);
      }
      if (!entry.reviewed_by || !entry.reviewed_at) {
        errors.push(`${label}: survey_verified asset requires reviewed_by and reviewed_at.`);
      }
      if (!Array.isArray(entry.source_references) || entry.source_references.length === 0) {
        errors.push(`${label}: survey_verified asset requires at least one source_reference.`);
      }
    }

    // GLB runtime URL, immutability, and security checks
    if (entry.render_mode === 'glb') {
      if (typeof entry.runtime_file !== 'string' || !entry.runtime_file.trim()) {
        errors.push(`${label}: render_mode="glb" requires non-empty "runtime_file".`);
      } else {
        const urlCheck = validateRuntimeAssetUrl(entry.runtime_file, allowedCdnOrigin);
        if (!urlCheck.valid) {
          errors.push(`${label}: ${urlCheck.reason}`);
        }
        if (!IMMUTABLE_GLB_PATTERN.test(entry.runtime_file)) {
          errors.push(
            `${label}: runtime_file "${entry.runtime_file}" must use an immutable versioned filename (*.vX.Y.Z.glb or *.<hash>.glb).`,
          );
        }
      }

      if (!entry.source_file) {
        warnings.push(`${label}: render_mode="glb" has no source_file (.blend) recorded.`);
      }
      if (entry.file_size_bytes <= 0) {
        errors.push(`${label}: render_mode="glb" must record positive file_size_bytes.`);
      }

      if (checkFiles && typeof entry.runtime_file === 'string' && entry.runtime_file.startsWith('/assets/')) {
        const localPath = path.join(repoRoot, 'web-client', 'public', entry.runtime_file.replace(/^\//, ''));
        if (!fs.existsSync(localPath)) {
          errors.push(`${label}: local GLB file missing at "${localPath}".`);
        } else {
          const stat = fs.statSync(localPath);
          if (stat.size !== entry.file_size_bytes) {
            errors.push(
              `${label}: file_size_bytes (${entry.file_size_bytes}) does not match actual size (${stat.size}).`,
            );
          }
        }
      }

      // Validate optional LOD URLs as well
      if (entry.lod_files && typeof entry.lod_files === 'object') {
        for (const [tier, lodUrl] of Object.entries(entry.lod_files)) {
          if (!lodUrl) continue;
          const lodCheck = validateRuntimeAssetUrl(lodUrl, allowedCdnOrigin);
          if (!lodCheck.valid) {
            errors.push(`${label}.lod_files.${tier}: ${lodCheck.reason}`);
          }
          if (!IMMUTABLE_GLB_PATTERN.test(lodUrl)) {
            errors.push(`${label}.lod_files.${tier}: "${lodUrl}" must be versioned/immutable.`);
          }
        }
      }
    }
  });

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Prevents untrusted arbitrary remote URLs (engineering/backend-engineering.md & quality/security.md).
 */
export function validateRuntimeAssetUrl(url, allowedCdnOrigin = null) {
  if (typeof url !== 'string' || !url.trim()) {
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
    reason: `Untrusted or disallowed runtime_file URL "${url}". Use "/assets/models/<name>.vX.Y.Z.glb" or the configured HTTPS CDN origin.`,
  };
}

// Direct CLI execution
const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const args = process.argv.slice(2);
  const checkFiles = args.includes('--check-files');
  const targetArg = args.find((a) => !a.startsWith('--'));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, '..', '..');
  const manifestPath = targetArg
    ? path.resolve(targetArg)
    : path.join(repoRoot, '3d-assets', 'manifest.json');

  if (!fs.existsSync(manifestPath)) {
    console.error(`Manifest file not found: ${manifestPath}`);
    process.exit(1);
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    console.error(`Failed to parse JSON at ${manifestPath}:`, err.message);
    process.exit(1);
  }

  const result = validateAssetManifest(parsed, {
    checkFiles,
    repoRoot,
    allowedCdnOrigin: process.env.VITE_ASSET_CDN_BASE_URL || null,
  });

  if (result.warnings.length > 0) {
    console.warn('Warnings:');
    for (const w of result.warnings) console.warn(`  - ${w}`);
  }

  if (!result.valid) {
    console.error(`Manifest validation FAILED (${result.errors.length} error(s)):`);
    for (const e of result.errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(
    `MANIFEST_VALID: OK (${parsed.assets.length} asset(s) validated in ${path.relative(repoRoot, manifestPath)})`,
  );
}
