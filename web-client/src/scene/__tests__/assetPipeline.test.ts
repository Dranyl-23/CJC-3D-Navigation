import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { PROVISIONAL_ASSET_MANIFEST } from '../../campus-data/assetManifest';
import type { AssetManifest, AssetManifestEntry } from '../../campus-data/types';
import { CampusAssetLoader, inspectSceneStats } from '../assetLoader';
import {
  isImmutableVersionedGlbUrl,
  selectLodGlbUrl,
  validateRuntimeAssetUrl,
  validateRuntimeManifest,
} from '../manifestValidator';

describe('3D Asset Manifest Validator & Security Rules (docs/asset-pipeline.md)', () => {
  it('validates the canonical provisional asset manifest cleanly', () => {
    const result = validateRuntimeManifest(PROVISIONAL_ASSET_MANIFEST);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects survey_verified claims when dimensions are estimated or unreviewed', () => {
    const invalidManifest: AssetManifest = {
      ...PROVISIONAL_ASSET_MANIFEST,
      assets: [
        {
          ...PROVISIONAL_ASSET_MANIFEST.assets[0],
          confidence: 'survey_verified',
          dimensions: { width_m: 34, depth_m: 22, height_m: 14.5, estimated: true },
          reviewed_by: null,
          reviewed_at: null,
        },
      ],
    };

    const result = validateRuntimeManifest(invalidManifest);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('estimated'))).toBe(true);
    expect(result.errors.some((e) => e.includes('reviewed_by'))).toBe(true);
  });

  it('rejects mutable GLB filenames and untrusted remote asset URLs', () => {
    expect(isImmutableVersionedGlbUrl('/assets/models/bldg-01.v1.0.0.glb')).toBe(true);
    expect(isImmutableVersionedGlbUrl('/assets/models/bldg-01.a1b2c3d4.glb')).toBe(true);
    expect(isImmutableVersionedGlbUrl('/assets/models/bldg-01.glb')).toBe(false);

    expect(
      validateRuntimeAssetUrl('/assets/models/bldg-ref-01.v0.2.0.glb').valid,
    ).toBe(true);
    expect(
      validateRuntimeAssetUrl('/assets/models/../secret.v1.0.0.glb').valid,
    ).toBe(false);
    expect(
      validateRuntimeAssetUrl('https://evil.example/model.v1.0.0.glb', 'https://cdn.cjc.edu.ph')
        .valid,
    ).toBe(false);
    expect(
      validateRuntimeAssetUrl(
        'https://cdn.cjc.edu.ph/models/bldg-ref-01.v1.0.0.glb',
        'https://cdn.cjc.edu.ph',
      ).valid,
    ).toBe(true);
    expect(
      validateRuntimeAssetUrl(
        'http://cdn.cjc.edu.ph/models/bldg-ref-01.v1.0.0.glb',
        'https://cdn.cjc.edu.ph',
      ).valid,
    ).toBe(false);
  });

  it('selects appropriate LOD tier URLs by camera distance', () => {
    const entry: AssetManifestEntry = {
      ...PROVISIONAL_ASSET_MANIFEST.assets[0],
      render_mode: 'glb',
      runtime_file: '/assets/models/bldg-ref-01.v1.0.0.glb',
      lod_files: {
        lod0: '/assets/models/bldg-ref-01.lod0.v1.0.0.glb',
        lod1: '/assets/models/bldg-ref-01.lod1.v1.0.0.glb',
        lod2: '/assets/models/bldg-ref-01.lod2.v1.0.0.glb',
      },
      file_size_bytes: 120_000,
    };

    expect(selectLodGlbUrl(entry, 20)).toBe('/assets/models/bldg-ref-01.lod0.v1.0.0.glb');
    expect(selectLodGlbUrl(entry, 60)).toBe('/assets/models/bldg-ref-01.lod1.v1.0.0.glb');
    expect(selectLodGlbUrl(entry, 110)).toBe('/assets/models/bldg-ref-01.lod2.v1.0.0.glb');
  });
});

describe('CampusAssetLoader — Security, Telemetry & GPU Disposal', () => {
  it('blocks disallowed remote GLB URLs before initiating network fetch', async () => {
    const loader = new CampusAssetLoader({ allowedCdnOrigin: 'https://cdn.cjc.edu.ph' });
    await expect(
      loader.loadGlb('https://untrusted.example/malicious.v1.0.0.glb'),
    ).rejects.toThrow(/Disallowed runtime asset URL/i);
    loader.disposeAll();
  });

  it('inspects mesh/triangle/material stats and disposes GPU resources on final release', async () => {
    const loader = new CampusAssetLoader();
    const geom = new THREE.BoxGeometry(2, 2, 2);
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff' });
    const renderMesh = new THREE.Mesh(geom, mat);
    renderMesh.name = 'Facade_Main';

    const proxyMesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
    proxyMesh.name = 'PROXY_COLLISION_MAIN';

    const group = new THREE.Group();
    group.add(renderMesh, proxyMesh);

    const geomDisposeSpy = vi.spyOn(geom, 'dispose');
    const matDisposeSpy = vi.spyOn(mat, 'dispose');

    // Mock internal GLTFLoader.load to return our synthetic Three.js scene
    const internalLoader = (loader as unknown as { loader: { load: (...args: unknown[]) => void } }).loader;
    vi.spyOn(internalLoader, 'load').mockImplementation(
      (_url: unknown, onLoad: unknown) => {
        (onLoad as (gltf: { scene: THREE.Group }) => void)({ scene: group });
      },
    );

    const url = '/assets/models/bldg-ref-01.v0.2.0.glb';
    const first = await loader.loadGlb(url);
    const second = await loader.loadGlb(url);

    expect(first).toBe(second);
    expect(loader.getActiveAssetCount()).toBe(1);
    expect(proxyMesh.visible).toBe(false);
    expect(renderMesh.castShadow).toBe(true);
    expect(first.stats.meshCount).toBe(2);
    expect(first.stats.triangleCount).toBeGreaterThan(0);

    // First release decrements refCount (still 1 active) — must NOT dispose yet
    loader.releaseGlb(url);
    expect(loader.getActiveAssetCount()).toBe(1);
    expect(geomDisposeSpy).not.toHaveBeenCalled();

    // Final release disposes GPU geometry and material cleanly
    loader.releaseGlb(url);
    expect(loader.getActiveAssetCount()).toBe(0);
    expect(geomDisposeSpy).toHaveBeenCalledTimes(1);
    expect(matDisposeSpy).toHaveBeenCalledTimes(1);

    expect(inspectSceneStats(new THREE.Group())).toEqual({
      meshCount: 0,
      triangleCount: 0,
      materialCount: 0,
    });
    loader.disposeAll();
  });
});
