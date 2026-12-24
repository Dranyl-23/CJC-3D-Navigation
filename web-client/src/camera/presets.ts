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

/**
 * Default elevated aerial overview mirroring the front drone composition (EV-004):
 * Octagonal Crimson Pavilion foreground, Barrel-Vaulted Court & Solar Annex center,
 * DTVET & east solar buildings right, and the 5-storey Norbert Building anchoring the back.
 */
export const OVERVIEW_CAMERA_POSE: CameraPose = {
  position: { x: 4, y: 76, z: 142 },
  target: { x: 6, y: 4, z: 24 },
};

/** Computes a balanced architectural focus pose around a building's estimated bounds. */
export function computeBuildingFocusPose(building: Building): CameraPose {
  const { position, estimatedDimensionsM } = building.blockoutSpec;
  const maxSpan = Math.max(
    estimatedDimensionsM.width,
    estimatedDimensionsM.depth,
    estimatedDimensionsM.height,
  );
  const standoff = Math.max(24, maxSpan * 0.94);

  return {
    position: {
      x: Number((position.x + standoff * 0.25 - 6).toFixed(2)),
      y: Number((estimatedDimensionsM.height * 0.85 + 10).toFixed(2)),
      z: Number((position.z + standoff * 0.95).toFixed(2)),
    },
    target: {
      x: Number((position.x - 6).toFixed(2)),
      y: Number((estimatedDimensionsM.height * 0.36).toFixed(2)),
      z: position.z + 2,
    },
  };
}

/** Computes a dedicated entrance focus pose (front, rear Gate 6, or east-side passageway). */
export function computeEntranceFocusPose(
  building: Building,
  entranceLocalPos: LocalPoint3D,
): CameraPose {
  const { position, estimatedDimensionsM } = building.blockoutSpec;
  const isRear = entranceLocalPos.z < position.z - 5;
  const isEast = entranceLocalPos.x > position.x + 8;

  if (isEast) {
    return {
      position: {
        x: Number((entranceLocalPos.x + 15).toFixed(2)),
        y: 6.8,
        z: Number((entranceLocalPos.z - 8).toFixed(2)),
      },
      target: {
        x: Number((entranceLocalPos.x - 1.5).toFixed(2)),
        y: 2.4,
        z: entranceLocalPos.z,
      },
    };
  }

  if (isRear) {
    return {
      position: {
        x: Number((entranceLocalPos.x - 16).toFixed(2)),
        y: 12.5,
        z: Number((entranceLocalPos.z - 26).toFixed(2)),
      },
      target: {
        x: Number((entranceLocalPos.x + 3).toFixed(2)),
        y: 7.5,
        z: Number((position.z - estimatedDimensionsM.depth * 0.45).toFixed(2)),
      },
    };
  }

  return {
    position: {
      x: Number((entranceLocalPos.x + 8).toFixed(2)),
      y: 11.5,
      z: Number((entranceLocalPos.z + 30).toFixed(2)),
    },
    target: {
      x: Number((entranceLocalPos.x - 4).toFixed(2)),
      y: 6.0,
      z: entranceLocalPos.z,
    },
  };
}

/** Computes a balanced elevated camera pose framing an entire calculated route polyline. */
export function computeRouteViewPose(
  polyline: Array<LocalPoint3D>,
): CameraPose {
  if (polyline.length === 0) return OVERVIEW_CAMERA_POSE;

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let maxY = 0;

  for (const pt of polyline) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.z < minZ) minZ = pt.z;
    if (pt.z > maxZ) maxZ = pt.z;
    if (pt.y > maxY) maxY = pt.y;
  }

  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;
  const span = Math.max(24, maxX - minX, maxZ - minZ);

  return {
    position: {
      x: Number((centerX + span * 0.25 - 6).toFixed(2)),
      y: Number((maxY + Math.max(28, span * 0.78)).toFixed(2)),
      z: Number((centerZ + Math.max(32, span * 0.92)).toFixed(2)),
    },
    target: {
      x: Number((centerX - 5).toFixed(2)),
      y: Number((maxY + 2).toFixed(2)),
      z: Number(centerZ.toFixed(2)),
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
