import type {
  CampusBootstrapPayload,
  CampusRepository,
} from './campusRepository';
import type {
  AssetManifest,
  Building,
  Campus,
  Facility,
  RouteFailure,
  RouteRequest,
  RouteResult,
  RouteSuccess,
} from '../campus-data/types';
import { validateRuntimeManifest } from '../scene/manifestValidator';

interface CampusMapApiResponse {
  campus: Campus;
  buildings: Building[];
  facilities: Facility[];
  manifest: AssetManifest;
  graphVersion?: number;
}

export interface HttpCampusRepositoryOptions {
  baseUrl: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  campusSlug?: string;
}

/**
 * Typed HTTP client targeting the Phase 3 Laravel REST API (`/api/v1/*`).
 * Enforces strict manifest validation, AbortController timeouts, graphVersion tracking,
 * and structured error envelopes without ever fabricating fallback routes.
 */
export class HttpCampusRepository implements CampusRepository {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;
  private lastCampusSlug: string;
  private lastGraphVersion: number | null = null;

  constructor(options: HttpCampusRepositoryOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 12_000;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.lastCampusSlug = options.campusSlug ?? 'cor-jesu-college';
  }

  async loadCampusBootstrap(campusSlug: string): Promise<CampusBootstrapPayload> {
    this.lastCampusSlug = campusSlug;
    const url = `${this.baseUrl}/campuses/${encodeURIComponent(campusSlug)}/map`;
    const response = await this.fetchWithTimeout(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      const errBody = await this.safeJson<{ message?: string }>(response);
      throw new Error(
        errBody?.message ||
          `Unable to load campus data from API (HTTP ${response.status}).`,
      );
    }

    const payload = (await response.json()) as CampusMapApiResponse;

    const manifestValidation = validateRuntimeManifest(
      payload.manifest,
      import.meta.env?.VITE_ASSET_CDN_BASE_URL || null,
    );
    if (!manifestValidation.valid) {
      throw new Error(
        `Invalid 3D asset manifest from API: ${manifestValidation.errors.join('; ')}`,
      );
    }

    if (typeof payload.graphVersion === 'number') {
      this.lastGraphVersion = payload.graphVersion;
    }

    const normalizedBuildings = (Array.isArray(payload.buildings) ? payload.buildings : []).map(
      (b) => ({
        ...b,
        aliases: Array.isArray(b.aliases) ? b.aliases : [],
        floors: Array.isArray(b.floors)
          ? b.floors.map((f) => ({ ...f, rooms: Array.isArray(f.rooms) ? f.rooms : [] }))
          : [],
        entrances: Array.isArray(b.entrances) ? b.entrances : [],
      }),
    );

    return {
      campus: payload.campus,
      buildings: normalizedBuildings,
      facilities: Array.isArray(payload.facilities) ? payload.facilities : [],
      manifest: payload.manifest,
    };
  }

  async requestRoute(request: RouteRequest): Promise<RouteResult> {
    const url = `${this.baseUrl}/routes`;
    let response: Response;

    try {
      response = await this.fetchWithTimeout(url, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          campus_slug: this.lastCampusSlug,
          origin_entity_id: request.originEntityId,
          destination_entity_id: request.destinationEntityId,
          origin_floor_id: request.originFloorId ?? null,
          profile: request.profile,
          allow_provisional_preview: request.allowProvisionalPreview ?? false,
          expected_graph_version: this.lastGraphVersion,
        }),
      });
    } catch (error) {
      return {
        ok: false,
        code: 'GRAPH_DISCONNECTED',
        title: 'Routing service unavailable',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to reach the campus routing API. No route was drawn.',
      };
    }

    const body = await this.safeJson<RouteSuccess | RouteFailure | { message?: string }>(response);

    if (response.ok && body && 'ok' in body && body.ok === true) {
      this.lastGraphVersion = body.graphVersion;
      return body;
    }

    if (body && 'ok' in body && body.ok === false) {
      return body;
    }

    return {
      ok: false,
      code: response.status === 409 ? 'STALE_GRAPH_VERSION' : 'GRAPH_DISCONNECTED',
      title: 'Unable to calculate route',
      message:
        (body && 'message' in body && typeof body.message === 'string' && body.message) ||
        `Routing API returned HTTP ${response.status}.`,
    };
  }

  private async fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = globalThis.setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      return await this.fetchImpl(url, {
        ...init,
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Campus API request timed out. Please try again.');
      }
      throw error;
    } finally {
      globalThis.clearTimeout(timer);
    }
  }

  private async safeJson<T>(response: Response): Promise<T | null> {
    try {
      return (await response.json()) as T;
    } catch {
      return null;
    }
  }
}
