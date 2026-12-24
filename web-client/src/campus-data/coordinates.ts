import type { CoordinateTransformConfig, GeoPointWGS84, LocalPoint3D } from './types';

/** Mean WGS84 Earth radius in meters for local campus tangent-plane projection. */
const EARTH_RADIUS_M = 6_378_137;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Provisional Cor Jesu College coordinate configuration (ADR-003).
 * Source: EV-001 (6.7509844 lat, 125.3520969 lng).
 */
export const CJC_PROVISIONAL_COORDINATE_CONFIG: CoordinateTransformConfig = {
  coordinateSystemId: 'cjc-local-meters-v1',
  originWgs84: {
    latitude: 6.7509844,
    longitude: 125.3520969,
  },
  originConfidence: 'provisional',
  originNote:
    'Approximate Google Maps point reference for Cor Jesu College, Inc. (EV-001). Pending fixed surveyed campus benchmark.',
};

/**
 * Converts WGS84 latitude/longitude to local campus meters.
 * Convention (ADR-003): X = East (+), Y = Up (+), Z = North (+).
 */
export function wgs84ToLocalMeters(
  point: GeoPointWGS84,
  config: CoordinateTransformConfig = CJC_PROVISIONAL_COORDINATE_CONFIG,
  elevationM = 0,
): LocalPoint3D {
  const originLatRad = config.originWgs84.latitude * DEG_TO_RAD;
  const dLatRad = (point.latitude - config.originWgs84.latitude) * DEG_TO_RAD;
  const dLngRad = (point.longitude - config.originWgs84.longitude) * DEG_TO_RAD;

  const xEastM = dLngRad * EARTH_RADIUS_M * Math.cos(originLatRad);
  const zNorthM = dLatRad * EARTH_RADIUS_M;

  return {
    x: Number(xEastM.toFixed(3)),
    y: Number(elevationM.toFixed(3)),
    z: Number(zNorthM.toFixed(3)),
  };
}

/**
 * Converts local campus meters (X = East, Y = Up, Z = North) back to WGS84.
 */
export function localMetersToWgs84(
  local: LocalPoint3D,
  config: CoordinateTransformConfig = CJC_PROVISIONAL_COORDINATE_CONFIG,
): GeoPointWGS84 {
  const originLatRad = config.originWgs84.latitude * DEG_TO_RAD;
  const dLatDeg = (local.z / EARTH_RADIUS_M) * RAD_TO_DEG;
  const dLngDeg = (local.x / (EARTH_RADIUS_M * Math.cos(originLatRad))) * RAD_TO_DEG;

  return {
    latitude: Number((config.originWgs84.latitude + dLatDeg).toFixed(7)),
    longitude: Number((config.originWgs84.longitude + dLngDeg).toFixed(7)),
  };
}

/** Euclidean 3D distance in local campus meters (admissible heuristic for A*). */
export function distanceMeters3D(a: LocalPoint3D, b: LocalPoint3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
