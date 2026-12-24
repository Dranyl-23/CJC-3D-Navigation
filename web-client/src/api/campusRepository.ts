import { calculateCampusRoute } from '@cjc/navigation-engine';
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
import { PROVISIONAL_CAMPUS_GRAPH } from '../navigation/provisionalCampusGraph';
import { validateRuntimeManifest } from '../scene/manifestValidator';
import { HttpCampusRepository } from './httpCampusRepository';

export { HttpCampusRepository } from './httpCampusRepository';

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
    return calculateCampusRoute(PROVISIONAL_CAMPUS_GRAPH, {
      originEntityId: request.originEntityId,
      destinationEntityId: request.destinationEntityId,
      profile: request.profile,
      allowProvisionalPreview: request.allowProvisionalPreview ?? false,
    });
  }
}

export function createCampusRepository(apiBaseUrl?: string | null): CampusRepository {
  const configuredUrl = (apiBaseUrl ?? import.meta.env?.VITE_API_BASE_URL ?? '').trim();
  if (configuredUrl.length > 0) {
    return new HttpCampusRepository({ baseUrl: configuredUrl });
  }

  return new ProvisionalCampusRepository();
}

export const defaultCampusRepository: CampusRepository = createCampusRepository();
