import type {
  AdminAuditLogRecord,
  AdminBuildingRecord,
  AdminEntranceRecord,
  AdminFacilityRecord,
  AdminFloorRecord,
  AdminGraphVersionRecord,
  AdminMediaAssetRecord,
  AdminPathEdgeRecord,
  AdminPathNodeRecord,
  AdminRoomRecord,
  AdminUser,
  PaginatedResponse,
} from './types';

export class AdminApiError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly fieldErrors: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code: string | null = null,
    fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export class AdminApiClient {
  private readonly baseUrl: string;
  private readonly token: string | null;
  private readonly fetchImpl: typeof fetch;

  constructor(baseUrl: string, token: string | null, fetchImpl?: typeof fetch) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.token = token;
    this.fetchImpl = fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  async checkHealth(): Promise<{ status: string; service?: string; version?: string }> {
    return this.request('GET', '/health');
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ token: string; tokenType: string; user: AdminUser }> {
    return this.request('POST', '/auth/login', {
      email,
      password,
      device_name: 'cjc-admin-web-ui',
    });
  }

  async me(): Promise<{ user: AdminUser }> {
    return this.request('GET', '/auth/me');
  }

  async logout(): Promise<{ message: string }> {
    return this.request('POST', '/auth/logout');
  }

  // Buildings
  async listBuildings(params?: {
    status?: string;
    confidence?: string;
    per_page?: number;
  }): Promise<PaginatedResponse<AdminBuildingRecord>> {
    return this.request('GET', `/admin/buildings${this.qs(params)}`);
  }

  async createBuilding(
    payload: Partial<AdminBuildingRecord> & { campus_id: string; name: string },
  ): Promise<{ data: AdminBuildingRecord }> {
    return this.request('POST', '/admin/buildings', payload);
  }

  async updateBuilding(
    id: string,
    payload: Partial<AdminBuildingRecord>,
  ): Promise<{ data: AdminBuildingRecord }> {
    return this.request('PATCH', `/admin/buildings/${encodeURIComponent(id)}`, payload);
  }

  async deleteBuilding(id: string): Promise<{ message: string }> {
    return this.request('DELETE', `/admin/buildings/${encodeURIComponent(id)}`);
  }

  // Floors, Rooms, Facilities, Entrances
  async listFloors(buildingId?: string): Promise<PaginatedResponse<AdminFloorRecord>> {
    return this.request('GET', `/admin/floors${this.qs({ building_id: buildingId })}`);
  }

  async createFloor(
    payload: Partial<AdminFloorRecord> & {
      building_id: string;
      level_index: number;
      name: string;
    },
  ): Promise<{ data: AdminFloorRecord }> {
    return this.request('POST', '/admin/floors', payload);
  }

  async updateFloor(
    id: string,
    payload: Partial<AdminFloorRecord>,
  ): Promise<{ data: AdminFloorRecord }> {
    return this.request('PATCH', `/admin/floors/${encodeURIComponent(id)}`, payload);
  }

  async listRooms(floorId?: string): Promise<PaginatedResponse<AdminRoomRecord>> {
    return this.request('GET', `/admin/rooms${this.qs({ floor_id: floorId })}`);
  }

  async createRoom(
    payload: Partial<AdminRoomRecord> & {
      floor_id: string;
      room_code: string;
      name: string;
    },
  ): Promise<{ data: AdminRoomRecord }> {
    return this.request('POST', '/admin/rooms', payload);
  }

  async listFacilities(): Promise<PaginatedResponse<AdminFacilityRecord>> {
    return this.request('GET', '/admin/facilities');
  }

  async createFacility(
    payload: Partial<AdminFacilityRecord> & {
      campus_id: string;
      name: string;
      category: string;
    },
  ): Promise<{ data: AdminFacilityRecord }> {
    return this.request('POST', '/admin/facilities', payload);
  }

  async listEntrances(buildingId?: string): Promise<PaginatedResponse<AdminEntranceRecord>> {
    return this.request('GET', `/admin/entrances${this.qs({ building_id: buildingId })}`);
  }

  async createEntrance(
    payload: Partial<AdminEntranceRecord> & {
      building_id: string;
      name: string;
      confirm_route_impact?: boolean;
    },
  ): Promise<{ data: AdminEntranceRecord }> {
    return this.request('POST', '/admin/entrances', payload);
  }

  // Navigation Graph
  async listPathNodes(): Promise<PaginatedResponse<AdminPathNodeRecord>> {
    return this.request('GET', '/admin/path-nodes');
  }

  async createPathNode(
    payload: Partial<AdminPathNodeRecord> & {
      campus_id: string;
      label: string;
      x: number;
      y: number;
      z: number;
      node_type: AdminPathNodeRecord['node_type'];
      confirm_route_impact?: boolean;
      change_summary?: string;
    },
  ): Promise<{ data: AdminPathNodeRecord }> {
    return this.request('POST', '/admin/path-nodes', payload);
  }

  async listPathEdges(): Promise<PaginatedResponse<AdminPathEdgeRecord>> {
    return this.request('GET', '/admin/path-edges');
  }

  async createPathEdge(
    payload: Partial<AdminPathEdgeRecord> & {
      campus_id: string;
      from_node_id: string;
      to_node_id: string;
      distance_m: number;
      edge_type: AdminPathEdgeRecord['edge_type'];
      confirm_route_impact?: boolean;
      change_summary?: string;
    },
  ): Promise<{ data: AdminPathEdgeRecord }> {
    return this.request('POST', '/admin/path-edges', payload);
  }

  async updatePathEdge(
    id: string,
    payload: Partial<AdminPathEdgeRecord> & {
      confirm_route_impact?: boolean;
      change_summary?: string;
    },
  ): Promise<{ data: AdminPathEdgeRecord }> {
    return this.request('PATCH', `/admin/path-edges/${encodeURIComponent(id)}`, payload);
  }

  async listGraphVersions(): Promise<PaginatedResponse<AdminGraphVersionRecord>> {
    return this.request('GET', '/admin/graph-versions');
  }

  // Media Assets
  async listAssets(): Promise<PaginatedResponse<AdminMediaAssetRecord>> {
    return this.request('GET', '/admin/assets');
  }

  async uploadAsset(formData: FormData): Promise<{
    data: AdminMediaAssetRecord;
    controlledUrl: string;
  }> {
    return this.request('POST', '/admin/assets', formData, true);
  }

  async updateAsset(
    id: string,
    payload: Partial<AdminMediaAssetRecord>,
  ): Promise<{ data: AdminMediaAssetRecord }> {
    return this.request('PATCH', `/admin/assets/${encodeURIComponent(id)}`, payload);
  }

  // Audit Logs
  async listAuditLogs(params?: {
    entity_type?: string;
    action?: string;
    per_page?: number;
  }): Promise<PaginatedResponse<AdminAuditLogRecord>> {
    return this.request('GET', `/admin/audit-logs${this.qs(params)}`);
  }

  private qs(params?: Record<string, string | number | undefined>): string {
    if (!params) return '';
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && String(v).trim() !== '') {
        sp.set(k, String(v));
      }
    }
    const encoded = sp.toString();
    return encoded ? `?${encoded}` : '';
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    isMultipart = false,
  ): Promise<T> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    let encodedBody: BodyInit | undefined;
    if (body !== undefined) {
      if (isMultipart && body instanceof FormData) {
        encodedBody = body;
      } else {
        headers['Content-Type'] = 'application/json';
        encodedBody = JSON.stringify(body);
      }
    }

    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: encodedBody,
      });
    } catch (err) {
      throw new AdminApiError(
        err instanceof Error
          ? `Cannot reach Laravel API at ${this.baseUrl}: ${err.message}`
          : `Cannot reach Laravel API at ${this.baseUrl}.`,
        0,
        'NETWORK_ERROR',
      );
    }

    let json: Record<string, unknown> | null = null;
    try {
      json = (await response.json()) as Record<string, unknown>;
    } catch {
      json = null;
    }

    if (!response.ok) {
      const msg =
        (typeof json?.message === 'string' && json.message) ||
        `API request failed (HTTP ${response.status}).`;
      const code = typeof json?.code === 'string' ? json.code : null;
      const fieldErrors =
        json?.errors && typeof json.errors === 'object'
          ? (json.errors as Record<string, string[]>)
          : {};
      throw new AdminApiError(msg, response.status, code, fieldErrors);
    }

    return json as T;
  }
}
