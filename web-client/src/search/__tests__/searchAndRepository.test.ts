import { describe, expect, it } from 'vitest';
import { ProvisionalCampusRepository } from '../../api/campusRepository';
import {
  computeBuildingFocusPose,
  computeEntranceFocusPose,
  computeFloorViewPose,
} from '../../camera/presets';
import { RAW_PROVISIONAL_BUILDINGS } from '../../campus-data/provisionalCampus';
import { searchCampusEntities } from '../searchEngine';

describe('CampusRepository & Search Engine', () => {
  it('filters out draft records from public campus bootstrap (Acceptance Scenario #1)', async () => {
    const repo = new ProvisionalCampusRepository();
    const bootstrap = await repo.loadCampusBootstrap('cor-jesu-college');

    expect(bootstrap.buildings.length).toBe(9);
    expect(bootstrap.buildings.every((b) => b.status === 'published')).toBe(true);
    expect(
      bootstrap.buildings.some((b) => b.id === 'bldg-draft-unverified'),
    ).toBe(false);
    expect(bootstrap.manifest.assets.length).toBe(9);
  });

  it('rejects draft entities even when searchCampusEntities receives raw buildings', () => {
    const results = searchCampusEntities(RAW_PROVISIONAL_BUILDINGS, [], 'Draft');
    expect(results).toHaveLength(0);

    const wingResults = searchCampusEntities(
      RAW_PROVISIONAL_BUILDINGS,
      [],
      'Classroom Wing',
    );
    expect(wingResults).toHaveLength(1);
    expect(wingResults[0]?.code).toBe('REF-02');
    expect(wingResults[0]?.confidence).toBe('provisional');
  });

  it('surfaces explicit error on failed campus load', async () => {
    const failingRepo = new ProvisionalCampusRepository({ simulateFailure: true });
    await expect(
      failingRepo.loadCampusBootstrap('cor-jesu-college'),
    ).rejects.toThrow(/Unable to load campus data/i);
  });

  it('never fabricates a synthetic route when walkable graph edges are unpublished', async () => {
    const repo = new ProvisionalCampusRepository();

    const missingOrigin = await repo.requestRoute({
      originEntityId: null,
      destinationEntityId: 'bldg-ref-02',
      profile: 'standard_walking',
    });
    expect(missingOrigin.ok).toBe(false);
    if (!missingOrigin.ok) expect(missingOrigin.code).toBe('ORIGIN_MISSING');

    const unverifiedGraph = await repo.requestRoute({
      originEntityId: 'bldg-norbert',
      destinationEntityId: 'bldg-ref-02',
      profile: 'standard_walking',
    });
    expect(unverifiedGraph.ok).toBe(false);
    if (!unverifiedGraph.ok) {
      expect(unverifiedGraph.code).toBe('UNPUBLISHED_EDGES_ONLY');
    }
  });

  it('computes valid camera poses for building focus, rear Gate 6 entrance, and indoor floor views', () => {
    const bldg = RAW_PROVISIONAL_BUILDINGS[0];
    const focusPose = computeBuildingFocusPose(bldg);
    expect(focusPose.position.y).toBeGreaterThan(bldg.blockoutSpec.estimatedDimensionsM.height);
    expect(focusPose.target.x).toBe(bldg.blockoutSpec.position.x - 6);

    const gate6 = bldg.entrances.find((e) => e.id === 'ent-norbert-gate-6');
    expect(gate6).toBeDefined();
    const rearPose = computeEntranceFocusPose(bldg, gate6!.localPosition);
    expect(rearPose.position.z).toBeLessThan(gate6!.localPosition.z);

    const floorPose = computeFloorViewPose(bldg, 3.6);
    expect(floorPose.target.y).toBe(3.6);
    expect(floorPose.position.y).toBeGreaterThan(3.6);
  });
});
