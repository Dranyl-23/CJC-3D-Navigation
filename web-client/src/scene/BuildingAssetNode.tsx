import { Html } from '@react-three/drei';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import type { AssetManifestEntry, Building } from '../campus-data/types';
import {
  sharedCampusAssetLoader,
  type CampusAssetLoader,
  type ManagedGlbAsset,
} from './assetLoader';
import { BuildingBlockout } from './BuildingBlockout';
import { selectLodGlbUrl } from './manifestValidator';

interface BuildingAssetNodeProps {
  building: Building;
  manifestEntry?: AssetManifestEntry;
  isSelected: boolean;
  isHovered: boolean;
  showLabel: boolean;
  onSelect: (buildingId: string) => void;
  onHoverChange: (buildingId: string | null) => void;
  onAssetError: (message: string) => void;
  assetLoader?: CampusAssetLoader;
}

/**
 * Manifest-driven building renderer (docs/asset-pipeline.md).
 * - Renders procedural BuildingBlockout when `render_mode === 'procedural_blockout'`.
 * - Loads versioned Meshopt/Draco/KTX2 .glb assets when `render_mode === 'glb'`.
 * - Degrades automatically back to BuildingBlockout on GLB failure without crashing UI/search.
 * - Releases GPU resources via ref-counted disposal on unmount or asset swap.
 */
export function BuildingAssetNode({
  building,
  manifestEntry,
  isSelected,
  isHovered,
  showLabel,
  onSelect,
  onHoverChange,
  onAssetError,
  assetLoader = sharedCampusAssetLoader,
}: BuildingAssetNodeProps) {
  const gl = useThree((s) => s.gl);
  const glbUrl = manifestEntry ? selectLodGlbUrl(manifestEntry, 0) : null;

  const [loadedAsset, setLoadedAsset] = useState<ManagedGlbAsset | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!glbUrl || manifestEntry?.render_mode !== 'glb') {
      return undefined;
    }

    let cancelled = false;
    let acquiredUrl: string | null = null;

    assetLoader
      .loadGlb(glbUrl, gl)
      .then((asset) => {
        if (cancelled) {
          assetLoader.releaseGlb(glbUrl);
          return;
        }
        acquiredUrl = glbUrl;
        setFailedUrl(null);
        setLoadedAsset(asset);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadedAsset(null);
        setFailedUrl(glbUrl);
        const detail =
          error instanceof Error ? error.message : 'Unknown GLB loading error.';
        onAssetError(
          `Could not load 3D model for ${building.name} (${glbUrl}): ${detail} Showing provisional blockout fallback.`,
        );
      });

    return () => {
      cancelled = true;
      if (acquiredUrl) {
        assetLoader.releaseGlb(acquiredUrl);
      }
    };
  }, [assetLoader, building.name, gl, glbUrl, manifestEntry?.render_mode, onAssetError]);

  const shouldRenderGlb =
    manifestEntry?.render_mode === 'glb' &&
    glbUrl !== null &&
    loadedAsset !== null &&
    loadedAsset.url === glbUrl &&
    failedUrl !== glbUrl;

  if (!shouldRenderGlb) {
    return (
      <BuildingBlockout
        building={building}
        manifestEntry={manifestEntry}
        isSelected={isSelected}
        isHovered={isHovered}
        showLabel={showLabel}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />
    );
  }

  const { blockoutSpec } = building;
  const labelHeight =
    (manifestEntry.dimensions.height_m ?? blockoutSpec.estimatedDimensionsM.height) + 2.4;

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(building.id);
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHoverChange(building.id);
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = 'auto';
    onHoverChange(null);
  };

  return (
    <group
      name={`entity-${building.id}`}
      userData={{
        entityId: building.id,
        assetId: manifestEntry.asset_id,
        assetVersion: manifestEntry.version,
        confidence: building.confidence,
      }}
      position={[
        blockoutSpec.position.x,
        blockoutSpec.position.y,
        blockoutSpec.position.z,
      ]}
      rotation={[0, blockoutSpec.rotationYRad, 0]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <primitive object={loadedAsset.scene} />

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[20.5, 21.4, 48]} />
          <meshBasicMaterial
            color={isSelected ? '#9b1c2e' : '#475569'}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
          />
        </mesh>
      )}

      {showLabel && (
        <Html position={[0, labelHeight, 0]} center distanceFactor={58} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(building.id);
            }}
            className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm transition-colors ${
              isSelected
                ? 'border-cjc-red bg-cjc-red text-white shadow-md'
                : 'border-slate-300/90 bg-white/95 text-slate-800 hover:border-cjc-red/60 hover:text-cjc-red'
            }`}
            aria-label={`Select ${building.name} (${building.confidence})`}
          >
            <span
              className={`rounded px-1 py-0.5 text-[10px] font-semibold tracking-wide ${
                isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {building.code}
            </span>
            <span>{building.name}</span>
          </button>
        </Html>
      )}
    </group>
  );
}
