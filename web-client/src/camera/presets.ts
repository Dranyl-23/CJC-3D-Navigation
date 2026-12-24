import type { Building, LocalPoint3D } from '../campus-data/types';

export type CameraPresetKind =
  | 'overview'
  | 'building'
  | 'floor'
  | 'route'
  | 'reset';

export interface CameraPose {
  position: LocalPoint3D;
  target: LocalPoint3D;
}

export const OVERVIEW_CAMERA_POSE: CameraPose = {
  position: { x: 24, y: 28, z: 54 },
  target: { x: 2, y: 6.5, z: -2 },
};

/** Computes a balanced architectural focus pose around a building's estimated bounds. */
export function computeBuildingFocusPose(building: Building): CameraPose {
  const { position, estimatedDimensionsM } = building.blockoutSpec;
  const maxSpan = Math.max(
    estimatedDimensionsM.width,
    estimatedDimensionsM.depth,
    estimatedDimensionsM.height,
  );
  const standoff = Math.max(24, maxSpan * 0.88);

  return {
    position: {
      x: Number((position.x + standoff * 0.35).toFixed(2)),
      y: Number((estimatedDimensionsM.height * 0.85 + 10).toFixed(2)),
      z: Number((position.z + standoff * 0.92).toFixed(2)),
    },
    target: {
      x: position.x,
      y: Number((estimatedDimensionsM.height * 0.36).toFixed(2)),
      z: position.z + 2,
    },
  };
}

/** Computes a steeper top-angled floor inspection pose ready for Phase 5 indoor views. */
export function computeFloorViewPose(
  building: Building,
  elevationM: number,
): CameraPose {
  const { position, estimatedDimensionsM } = building.blockoutSpec;
  const span = Math.max(estimatedDimensionsM.width, estimatedDimensionsM.depth);

  return {
    position: {
      x: position.x,
      y: Number((elevationM + span * 0.85 + 8).toFixed(2)),
      z: Number((position.z + span * 0.45).toFixed(2)),
    },
    target: {
      x: position.x,
      y: elevationM,
      z: position.z,
    },
  };
}
