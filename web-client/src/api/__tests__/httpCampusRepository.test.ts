import { describe, expect, it, vi } from 'vitest';
import { PROVISIONAL_ASSET_MANIFEST } from '../../campus-data/assetManifest';
import { PROVISIONAL_CAMPUS, RAW_PROVISIONAL_BUILDINGS } from '../../campus-data/provisionalCampus';
import { HttpCampusRepository } from '../httpCampusRepository';

const PUBLISHED_BUILDINGS = RAW_PROVISIONAL_BUILDINGS.filter((b) => b.status === 'published');

describe('HttpCampusRepository (Phase 3 Laravel API binding)', () => {
  it('loads published campus bootstrap payload and validates asset manifest', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          campus: PROVISIONAL_CAMPUS,
          buildings: PUBLISHED_BUILDINGS,
          facilities: [],
          manifest: PROVISIONAL_ASSET_MANIFEST,
          graphVersion: 2,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const repo = new HttpCampusRepository({
      baseUrl: 'http://127.0.0.1:8000/api/v1/',
      fetchImpl: fetchMock,
    });

    const payload = await repo.loadCampusBootstrap('cor-jesu-college');

    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:8000/api/v1/campuses/cor-jesu-college/map',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(payload.campus.slug).toBe('cor-jesu-college');
    expect(payload.buildings).toHaveLength(9);
    expect(payload.manifest.assets).toHaveLength(9);
  });

  it('rejects untrusted remote runtime_file URLs in API manifest responses', async () => {
    const tamperedManifest = {
      ...PROVISIONAL_ASSET_MANIFEST,
      assets: [
        {
          ...PROVISIONAL_ASSET_MANIFEST.assets[0],
          render_mode: 'glb' as const,
          runtime_file: 'https://evil.example/hijacked.glb',
        },
      ],
    };

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          campus: PROVISIONAL_CAMPUS,
          buildings: PUBLISHED_BUILDINGS,
          facilities: [],
          manifest: tamperedManifest,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const repo = new HttpCampusRepository({
      baseUrl: 'http://127.0.0.1:8000/api/v1',
      fetchImpl: fetchMock,
    });

    await expect(repo.loadCampusBootstrap('cor-jesu-college')).rejects.toThrow(
      /Invalid 3D asset manifest/i,
    );
  });

  it('preserves structured failure envelopes from POST /api/v1/routes without fallback lines', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: false,
          code: 'UNPUBLISHED_EDGES_ONLY',
          title: 'No verified route available yet',
          message: 'Walkable paths exist only as unverified provisional preview data.',
        }),
        { status: 422, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const repo = new HttpCampusRepository({
      baseUrl: 'http://127.0.0.1:8000/api/v1',
      fetchImpl: fetchMock,
    });

    const result = await repo.requestRoute({
      originEntityId: 'bldg-norbert',
      destinationEntityId: 'bldg-dtvet',
      profile: 'standard_walking',
      allowProvisionalPreview: false,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('UNPUBLISHED_EDGES_ONLY');
    }
  });

  it('returns validated RouteSuccess payload and forwards graphVersion on subsequent calls', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            campus: PROVISIONAL_CAMPUS,
            buildings: PUBLISHED_BUILDINGS,
            facilities: [],
            manifest: PROVISIONAL_ASSET_MANIFEST,
            graphVersion: 3,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            routeId: 'rt-123',
            graphVersion: 3,
            profile: 'standard_walking',
            orderedNodeIds: ['n-norbert-front', 'n-dtvet-entrance'],
            orderedEdgeIds: ['e-01'],
            polylineLocalM: [
              { x: 0, y: 0, z: 0.2, buildingId: 'bldg-norbert', floorId: null },
              { x: 34.5, y: 0, z: 60.2, buildingId: 'bldg-dtvet', floorId: null },
            ],
            totalDistanceM: 106,
            instructions: [{ step: 1, text: 'Start at Norbert Building Front Portal.', distanceM: 0, floorId: null }],
            floorTransitions: [],
            warnings: ['Provisional preview route'],
            confidenceSummary: { lowestConfidence: 'provisional', containsProvisional: true },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    const repo = new HttpCampusRepository({
      baseUrl: 'http://127.0.0.1:8000/api/v1',
      fetchImpl: fetchMock,
    });

    await repo.loadCampusBootstrap('cor-jesu-college');
    const route = await repo.requestRoute({
      originEntityId: 'ent-norbert-front',
      destinationEntityId: 'bldg-dtvet',
      profile: 'standard_walking',
      allowProvisionalPreview: true,
    });

    expect(route.ok).toBe(true);
    const secondCallInit = fetchMock.mock.calls[1]?.[1];
    expect(JSON.parse(String(secondCallInit?.body))).toMatchObject({
      campus_slug: 'cor-jesu-college',
      expected_graph_version: 3,
      allow_provisional_preview: true,
    });
  });

  it('handles network outages cleanly as GRAPH_DISCONNECTED failure without throwing', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new Error('Network offline'));
    const repo = new HttpCampusRepository({
      baseUrl: 'http://127.0.0.1:8000/api/v1',
      fetchImpl: fetchMock,
    });

    const result = await repo.requestRoute({
      originEntityId: 'bldg-norbert',
      destinationEntityId: 'bldg-dtvet',
      profile: 'standard_walking',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('GRAPH_DISCONNECTED');
      expect(result.message).toContain('Network offline');
    }
  });
});
