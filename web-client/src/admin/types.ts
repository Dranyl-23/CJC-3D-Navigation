import type {
  AccessLevel,
  ConfidenceLevel,
  PublicationStatus,
} from '../campus-data/types';

export type AdminRoleId = 'super_admin' | 'reviewer' | 'editor' | 'viewer';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: AdminRoleId;
  permissions: string[];
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
}

export interface AdminBuildingRecord {
  id: string;
  campus_id: string;
  name: string;
  code: string | null;
  aliases_json: string[] | null;
  category: 'academic_provisional' | 'administrative' | 'student_services' | 'other';
  category_label: string | null;
  description: string | null;
  model_asset_id: string | null;
  source_references_json: string[] | null;
  known_unknowns_json: string[] | null;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
  updated_at?: string;
}

export interface AdminFloorRecord {
  id: string;
  building_id: string;
  level_index: number;
  name: string;
  elevation_m: number;
  floorplan_asset_id: string | null;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface AdminRoomRecord {
  id: string;
  floor_id: string;
  room_code: string;
  name: string;
  category: string;
  description: string | null;
  access_level: AccessLevel;
  access_node_id: string | null;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface AdminFacilityRecord {
  id: string;
  campus_id: string;
  building_id: string | null;
  floor_id: string | null;
  room_id: string | null;
  name: string;
  category: string;
  description: string | null;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface AdminEntranceRecord {
  id: string;
  building_id: string;
  name: string;
  node_id: string | null;
  local_x: number;
  local_y: number;
  local_z: number;
  access_type: 'main' | 'secondary' | 'accessible' | 'service' | 'emergency';
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface AdminPathNodeRecord {
  id: string;
  campus_id: string;
  building_id: string | null;
  floor_id: string | null;
  label: string;
  x: number;
  y: number;
  z: number;
  node_type:
    | 'outdoor_junction'
    | 'entrance'
    | 'corridor_junction'
    | 'room_access'
    | 'stair_bottom'
    | 'stair_top'
    | 'ramp_bottom'
    | 'ramp_top'
    | 'elevator_lobby'
    | 'destination';
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface AdminPathEdgeRecord {
  id: string;
  campus_id: string;
  from_node_id: string;
  to_node_id: string;
  distance_m: number;
  edge_type: 'walkway' | 'corridor' | 'doorway' | 'stairs' | 'ramp' | 'elevator' | 'crossing';
  directionality: 'bidirectional' | 'one_way';
  accessible: 'yes' | 'no' | 'unknown';
  access_rules_json: { access?: 'public' | 'staff_only' } | null;
  label: string | null;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface AdminGraphVersionRecord {
  id: number;
  campus_id: string;
  version: number;
  change_summary: string;
  verified_walk_notes: string | null;
  published_at: string | null;
  publisher?: { id: number; name: string; email: string } | null;
}

export interface AdminMediaAssetRecord {
  id: string;
  entity_id: string | null;
  render_mode: string;
  file_path: string | null;
  original_filename: string | null;
  mime_type: string;
  size_bytes: number;
  checksum: string;
  version: string;
  source: string;
  license: string;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
  created_at?: string;
}

export interface AdminAuditLogRecord {
  id: number;
  actor_id: number | null;
  action: string;
  entity_type: string;
  entity_id: string;
  before_json: Record<string, unknown> | null;
  after_json: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
  actor?: {
    id: number;
    name: string;
    email: string;
    role_id: string | null;
  } | null;
}

export type AdminTabId = 'buildings' | 'spaces' | 'graph' | 'assets' | 'audit';
