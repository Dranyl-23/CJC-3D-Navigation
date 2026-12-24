import { describe, expect, it } from 'vitest';
import {
  CJC_PROVISIONAL_COORDINATE_CONFIG,
  distanceMeters3D,
  localMetersToWgs84,
  wgs84ToLocalMeters,
} from '../coordinates';

describe('Campus Coordinate System (ADR-003: cjc-local-meters-v1)', () => {
  it('maps the provisional Cor Jesu College WGS84 origin to local (0, 0, 0)', () => {
    const local = wgs84ToLocalMeters(CJC_PROVISIONAL_COORDINATE_CONFIG.originWgs84);
    expect(local).toEqual({ x: 0, y: 0, z: 0 });
  });

  it('maps East longitude increases to +X and North latitude increases to +Z', () => {
    const northEast = {
      latitude: CJC_PROVISIONAL_COORDINATE_CONFIG.originWgs84.latitude + 0.001,
      longitude: CJC_PROVISIONAL_COORDINATE_CONFIG.originWgs84.longitude + 0.001,
    };
    const local = wgs84ToLocalMeters(northEast, CJC_PROVISIONAL_COORDINATE_CONFIG, 4.5);

    expect(local.x).toBeGreaterThan(100);
    expect(local.z).toBeGreaterThan(100);
    expect(local.y).toBe(4.5);
  });

  it('round-trips WGS84 -> local meters -> WGS84 accurately within campus scale', () => {
    const sample = { latitude: 6.75142, longitude: 125.35265 };
    const local = wgs84ToLocalMeters(sample);
    const back = localMetersToWgs84(local);

    expect(back.latitude).toBeCloseTo(sample.latitude, 6);
    expect(back.longitude).toBeCloseTo(sample.longitude, 6);
  });

  it('computes Euclidean 3D distance in meters', () => {
    expect(distanceMeters3D({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 })).toBe(5);
  });
});
