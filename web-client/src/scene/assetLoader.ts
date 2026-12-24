import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { validateRuntimeAssetUrl } from './manifestValidator';
import { disposeObject3D } from './webglSupport';

export interface LoadedGlbStats {
  meshCount: number;
  triangleCount: number;
  materialCount: number;
}

export interface ManagedGlbAsset {
  url: string;
  scene: THREE.Group;
  stats: LoadedGlbStats;
}

interface CacheEntry {
  asset: ManagedGlbAsset;
  refCount: number;
}

/**
 * Inspects geometry/material complexity on a loaded GLB scene for performance telemetry.
 */
export function inspectSceneStats(root: THREE.Object3D): LoadedGlbStats {
  let meshCount = 0;
  let triangleCount = 0;
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshCount += 1;
      const geom = obj.geometry;
      if (geom) {
        if (geom.index) {
          triangleCount += Math.floor(geom.index.count / 3);
        } else if (geom.attributes.position) {
          triangleCount += Math.floor(geom.attributes.position.count / 3);
        }
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m) materials.add(m);
      }
    }
  });

  return {
    meshCount,
    triangleCount,
    materialCount: materials.size,
  };
}

/**
 * Prepares a freshly parsed GLTF scene for the campus renderer:
 * enables shadows on render meshes and hides collision-only PROXY_* helpers.
 */
function normalizeLoadedScene(scene: THREE.Group): THREE.Group {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.name.toUpperCase().startsWith('PROXY_')) {
        obj.visible = false;
        return;
      }
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return scene;
}

/**
 * Managed GLB/glTF asset loading pipeline supporting self-hosted Meshopt, Draco, and KTX2
 * decoders, URL allowlisting, request deduplication, and reference-counted GPU disposal.
 */
export class CampusAssetLoader {
  private readonly loader: GLTFLoader;
  private readonly dracoLoader: DRACOLoader;
  private readonly ktx2Loader: KTX2Loader;
  private ktx2Initialized = false;
  private readonly cache = new Map<string, CacheEntry>();
  private readonly inFlight = new Map<string, Promise<ManagedGlbAsset>>();
  private readonly allowedCdnOrigin: string | null;

  constructor(options?: {
    dracoDecoderPath?: string;
    ktx2TranscoderPath?: string;
    allowedCdnOrigin?: string | null;
  }) {
    this.allowedCdnOrigin =
      options?.allowedCdnOrigin ??
      (import.meta.env?.VITE_ASSET_CDN_BASE_URL || null);

    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath(options?.dracoDecoderPath ?? '/decoders/draco/');

    this.ktx2Loader = new KTX2Loader();
    this.ktx2Loader.setTranscoderPath(options?.ktx2TranscoderPath ?? '/decoders/basis/');

    this.loader = new GLTFLoader();
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.loader.setDRACOLoader(this.dracoLoader);
    this.loader.setKTX2Loader(this.ktx2Loader);
  }

  /** Binds KTX2 GPU format detection to the active WebGLRenderer once. */
  bindRenderer(renderer: THREE.WebGLRenderer): void {
    if (!this.ktx2Initialized) {
      this.ktx2Loader.detectSupport(renderer);
      this.ktx2Initialized = true;
    }
  }

  /**
   * Acquires a versioned GLB asset (with ref-counting & in-flight deduplication).
   * Always pair with `releaseGlb(url)` on component unmount to prevent GPU leaks.
   */
  async loadGlb(
    url: string,
    renderer?: THREE.WebGLRenderer,
  ): Promise<ManagedGlbAsset> {
    const urlCheck = validateRuntimeAssetUrl(url, this.allowedCdnOrigin);
    if (!urlCheck.valid) {
      throw new Error(urlCheck.reason ?? `Disallowed asset URL: ${url}`);
    }

    if (renderer) {
      this.bindRenderer(renderer);
    }

    const cached = this.cache.get(url);
    if (cached) {
      cached.refCount += 1;
      return cached.asset;
    }

    const existingPromise = this.inFlight.get(url);
    if (existingPromise) {
      const asset = await existingPromise;
      const entry = this.cache.get(url);
      if (entry) entry.refCount += 1;
      return asset;
    }

    const loadPromise = new Promise<ManagedGlbAsset>((resolve, reject) => {
      this.loader.load(
        url,
        (gltf: GLTF) => {
          const scene = normalizeLoadedScene(gltf.scene);
          const asset: ManagedGlbAsset = {
            url,
            scene,
            stats: inspectSceneStats(scene),
          };
          this.cache.set(url, { asset, refCount: 1 });
          this.inFlight.delete(url);
          resolve(asset);
        },
        undefined,
        (error: unknown) => {
          this.inFlight.delete(url);
          const message =
            error instanceof Error
              ? error.message
              : `Failed to load 3D asset "${url}".`;
          reject(new Error(message));
        },
      );
    });

    this.inFlight.set(url, loadPromise);
    return loadPromise;
  }

  /** Decrements ref-count and disposes GPU geometries/materials/textures when unused. */
  releaseGlb(url: string): void {
    const entry = this.cache.get(url);
    if (!entry) return;
    entry.refCount -= 1;
    if (entry.refCount <= 0) {
      disposeObject3D(entry.asset.scene);
      this.cache.delete(url);
    }
  }

  getActiveAssetCount(): number {
    return this.cache.size;
  }

  disposeAll(): void {
    for (const entry of this.cache.values()) {
      disposeObject3D(entry.asset.scene);
    }
    this.cache.clear();
    this.inFlight.clear();
    this.dracoLoader.dispose();
    this.ktx2Loader.dispose();
  }
}

export const sharedCampusAssetLoader = new CampusAssetLoader();
