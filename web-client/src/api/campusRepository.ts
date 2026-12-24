import { PROVISIONAL_ASSET_MANIFEST } from '../campus-data/assetManifest';
import {
  PROVISIONAL_CAMPUS,
  RAW_PROVISIONAL_BUILDINGS,
  RAW_PROVISIONAL_FACILITIES,
} from '../campus-data/provisionalCampus';
import type {
  AssetManifest,
  Building,
  Campus,
  Facility,
  RouteRequest,
  RouteResult,
} from '../campus-data/types';
import { validateRuntimeManifest } from '../scene/manifestValidator';

export interface CampusBootstrapPayload {
  campus: Campus;
  buildings: Building[];
  facilities: Facility[];
  manifest: AssetManifest;
}

/**
 * Repository contract separating UI/Scene domains from data transport.
 * Phase 1 uses ProvisionalCampusRepository; Phase 3 binds HttpCampusRepository to /api/v1/*.
 */
export interface CampusRepository {
  loadCampusBootstrap(campusSlug: string): Promise<CampusBootstrapPayload>;
  requestRoute(request: RouteRequest): Promise<RouteResult>;
}

export class ProvisionalCampusRepository implements CampusRepository {
  private readonly simulateFailure: boolean;
  private readonly latencyMs: number;

  constructor(options?: { simulateFailure?: boolean; latencyMs?: number }) {
    this.simulateFailure = options?.simulateFailure ?? false;
    this.latencyMs = options?.latencyMs ?? 0;
  }

  async loadCampusBootstrap(campusSlug: string): Promise<CampusBootstrapPayload> {
    if (this.latencyMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.latencyMs));
    }

    if (this.simulateFailure) {
      throw new Error('Unable to load campus data. Please check your connection and try again.');
    }

    if (campusSlug !== PROVISIONAL_CAMPUS.slug) {
      throw new Error(`Campus "${campusSlug}" was not found.`);
    }

    // Strict public publication filter: never expose draft, in_review, or archived entities.
    const publishedBuildings = RAW_PROVISIONAL_BUILDINGS.filter(
      (b) => b.status === 'published',
    ).map((building) => ({
      ...building,
      floors: building.floors
        .filter((f) => f.status === 'published')
        .map((floor) => ({
          ...floor,
          rooms: floor.rooms.filter((r) => r.status === 'published'),
        })),
      entrances: building.entrances.filter((e) => e.status === 'published'),
    }));

    const publishedFacilities = RAW_PROVISIONAL_FACILITIES.filter(
      (f) => f.status === 'published',
    );

    const publishedEntityIds = new Set(publishedBuildings.map((b) => b.id));
    const filteredManifest: AssetManifest = {
      ...PROVISIONAL_ASSET_MANIFEST,
      assets: PROVISIONAL_ASSET_MANIFEST.assets.filter((a) =>
        publishedEntityIds.has(a.entity_id),
      ),
    };

    const manifestValidation = validateRuntimeManifest(
      filteredManifest,
      import.meta.env?.VITE_ASSET_CDN_BASE_URL || null,
    );
    if (!manifestValidation.valid) {
      throw new Error(
        `Invalid 3D asset manifest: ${manifestValidation.errors.join('; ')}`,
      );
    }

    return {
      campus: PROVISIONAL_CAMPUS,
      buildings: publishedBuildings,
      facilities: publishedFacilities,
      manifest: filteredManifest,
    };
  }

  async requestRoute(request: RouteRequest): Promise<RouteResult> {
    if (!request.originEntityId) {
      return {
        ok: false,
        code: 'ORIGIN_MISSING',
        title: 'Starting point required',
        message: 'Select a starting landmark or building before requesting a route.',
      };
    }

    if (!request.destinationEntityId) {
      return {
        ok: false,
        code: 'DESTINATION_UNKNOWN',
        title: 'Destination required',
        message: 'Select a valid published destination on campus.',
      };
    }

    const publishedIds = new Set(
      RAW_PROVISIONAL_BUILDINGS.filter((b) => b.status === 'published').map((b) => b.id),
    );

    if (!publishedIds.has(request.destinationEntityId)) {
      return {
        ok: false,
        code: 'DESTINATION_UNKNOWN',
        title: 'Destination not found',
        message: 'The selected destination is not published or does not exist.',
      };
    }

    // Engineering Rule #2: Never fabricate a straight-line route when graph edges are unconfigured.
    return {
      ok: false,
      code: 'UNPUBLISHED_EDGES_ONLY',
      title: 'No verified route available yet',
      message:
        'Campus walking paths have not been mapped and physically verified yet (scheduled for Phase 4). No synthetic or straight-line route will be drawn.',
    };
  }
}

export const defaultCampusRepository: CampusRepository = new ProvisionalCampusRepository();
