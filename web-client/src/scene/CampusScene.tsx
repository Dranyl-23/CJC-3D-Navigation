import { Canvas } from '@react-three/fiber';
import { Component, type ReactNode, useEffect, useMemo, useRef } from 'react';
import { CameraRig } from '../camera/CameraRig';
import { useCampusStore } from '../state/useCampusStore';
import { BuildingAssetNode } from './BuildingAssetNode';
import { CampusEnvironment } from './CampusEnvironment';
import { CampusLighting } from './lighting';
import { ScenePerfCollector } from './ScenePerfCollector';
import { SceneRouteOverlay } from './SceneRouteOverlay';

interface SceneErrorBoundaryProps {
  onError: (message: string) => void;
  children: ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(
      error.message || '3D scene encountered an unexpected rendering error.',
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center"
        >
          <p className="text-base font-semibold text-slate-900">
            3D Scene Unavailable
          </p>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            The 3D viewport encountered a rendering issue. Campus search, building
            information, and textual navigation remain fully available.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface CampusSceneProps {
  compassNeedleRef?: React.RefObject<HTMLDivElement | null>;
  perfHudRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Primary map-first Three.js / React Three Fiber campus viewport.
 * Maintains clean scene-graph groups: terrain, walkways, vegetation, buildings, labels, navigation.
 */
export function CampusScene({ compassNeedleRef, perfHudRef }: CampusSceneProps) {
  const buildings = useCampusStore((s) => s.buildings);
  const manifest = useCampusStore((s) => s.manifest);
  const layers = useCampusStore((s) => s.layers);
  const showPerfStats = useCampusStore((s) => s.showPerfStats);
  const selectedBuildingId = useCampusStore((s) => s.selectedBuildingId);
  const hoveredBuildingId = useCampusStore((s) => s.hoveredBuildingId);
  const selectBuilding = useCampusStore((s) => s.selectBuilding);
  const setHoveredBuilding = useCampusStore((s) => s.setHoveredBuilding);
  const setWebglAvailable = useCampusStore((s) => s.setWebglAvailable);
  const setAssetLoadError = useCampusStore((s) => s.setAssetLoadError);

  const mountedRef = useRef(true);
  const canvasCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      canvasCleanupRef.current?.();
      canvasCleanupRef.current = null;
    };
  }, []);

  const manifestByEntityId = useMemo(() => {
    const map = new Map<string, NonNullable<typeof manifest>['assets'][number]>();
    for (const entry of manifest?.assets ?? []) {
      map.set(entry.entity_id, entry);
    }
    return map;
  }, [manifest]);

  return (
    <SceneErrorBoundary
      onError={(msg) => {
        setAssetLoadError(msg);
      }}
    >
      <div
        className="relative h-full w-full"
        aria-label="Interactive 3D campus map of Cor Jesu College, Inc. (Provisional Prototype)"
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [4, 76, 142], fov: 42, near: 0.5, far: 650 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleContextLost = (e: Event) => {
              if (!mountedRef.current) return;
              e.preventDefault();
              setWebglAvailable(false);
              setAssetLoadError(
                'WebGL context was lost. Switched automatically to the accessible 2D text campus view.',
              );
            };
            canvas.addEventListener('webglcontextlost', handleContextLost, false);
            canvasCleanupRef.current = () => {
              canvas.removeEventListener('webglcontextlost', handleContextLost, false);
            };
          }}
          onPointerMissed={() => {
            if (selectedBuildingId) {
              selectBuilding(null, false);
            }
          }}
        >
          <CampusLighting />
          <CameraRig compassNeedleRef={compassNeedleRef} />
          {perfHudRef && (
            <ScenePerfCollector enabled={showPerfStats} hudRef={perfHudRef} />
          )}
          <CampusEnvironment />

          {/* BUILDINGS & LABELS GROUP (Manifest-driven GLB + Blockout fallback) */}
          {layers.buildings && (
            <group name="buildings">
              {buildings.map((building) => (
                <BuildingAssetNode
                  key={building.id}
                  building={building}
                  manifestEntry={manifestByEntityId.get(building.id)}
                  isSelected={selectedBuildingId === building.id}
                  isHovered={hoveredBuildingId === building.id}
                  showLabel={layers.labels}
                  onSelect={(id) => selectBuilding(id, true)}
                  onHoverChange={setHoveredBuilding}
                  onAssetError={setAssetLoadError}
                />
              ))}
            </group>
          )}

          {/* NAVIGATION OVERLAY GROUP (Stage 5 3D route polyline & beacons) */}
          <group name="navigation">
            <SceneRouteOverlay />
          </group>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
