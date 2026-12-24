/**
 * Canonical domain types derived from docs/campus-data-dictionary.md,
 * docs/asset-pipeline.md, and docs/navigation-graph-spec.md.
 */

export type ConfidenceLevel = 'provisional' | 'owner_confirmed' | 'survey_verified';

export type PublicationStatus = 'draft' | 'in_review' | 'published' | 'archived';

export type AccessLevel = 'public' | 'staff_only' | 'restricted';

export type RouteProfileId = 'standard_walking' | 'step_free' | 'staff_restricted';

export interface GeoPointWGS84 {
  latitude: number;
  longitude: number;
}

/** Local campus coordinates in meters (ADR-003: X = East, Y = Up, Z = North). */
export interface LocalPoint3D {
  x: number;
  y: number;
  z: number;
}

export interface CoordinateTransformConfig {
  coordinateSystemId: 'cjc-local-meters-v1';
  originWgs84: GeoPointWGS84;
  originConfidence: ConfidenceLevel;
  originNote: string;
}

export interface Campus {
  id: string;
  name: string;
  slug: string;
  locationLabel: string;
  coordinateConfig: CoordinateTransformConfig;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
  sourceReferences: string[];
  knownUnknowns: string[];
}

export interface Room {
  id: string;
  floorId: string;
  roomCode: string;
  name: string;
  category: string;
  description: string;
  accessLevel: AccessLevel;
  accessNodeId: string | null;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface Floor {
  id: string;
  buildingId: string;
  levelIndex: number;
  name: string;
  elevationM: number;
  floorplanAssetId: string | null;
  rooms: Room[];
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface Entrance {
  id: string;
  buildingId: string;
  name: string;
  nodeId: string | null;
  localPosition: LocalPoint3D;
  accessType: 'main' | 'secondary' | 'accessible' | 'service' | 'emergency';
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface Facility {
  id: string;
  campusId: string;
  buildingId: string | null;
  floorId: string | null;
  roomId: string | null;
  name: string;
  category: string;
  description: string;
  openingHours: string | null;
  contactDetails: string | null;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

/**
 * Procedural architectural blockout parameters used strictly in Phase 1
 * before verified Blender .glb assets replace them via the asset manifest.
 */
export interface BuildingBlockoutSpec {
  archetype:
    | 'norbert_detailed'
    | 'computer_lab'
    | 'covered_court'
    | 'solar_annex'
    | 'octagonal_pavilion'
    | 'dtvet_building'
    | 'east_solar_hall'
    | 'east_linear_wing'
    | 'terracotta_pavilion'
    | 'multi_storey_courtyard'
    | 'single_storey_wing';
  position: LocalPoint3D;
  rotationYRad: number;
  estimatedDimensionsM: {
    width: number;
    depth: number;
    height: number;
  };
  estimatedStoreys: number;
  accentColor: string;
  wallColor: string;
  estimated: true;
}

export interface Building {
  id: string;
  campusId: string;
  name: string;
  code: string;
  aliases: string[];
  category: 'academic_provisional' | 'administrative' | 'student_services' | 'other';
  categoryLabel: string;
  description: string;
  modelAssetId: string;
  blockoutSpec: BuildingBlockoutSpec;
  floors: Floor[];
  entrances: Entrance[];
  confidence: ConfidenceLevel;
  status: PublicationStatus;
  sourceReferences: string[];
  knownUnknowns: string[];
}

export interface AssetManifestEntry {
  asset_id: string;
  entity_id: string;
  render_mode: 'procedural_blockout' | 'glb';
  source_file: string | null;
  runtime_file: string | null;
  lod_files?: Partial<Record<'lod0' | 'lod1' | 'lod2', string>>;
  collision_proxy_file?: string | null;
  version: string;
  dimensions: {
    width_m: number | null;
    depth_m: number | null;
    height_m: number | null;
    estimated: boolean;
  };
  coordinate_system: 'cjc-local-meters-v1';
  confidence: ConfidenceLevel;
  source_references: string[];
  known_unknowns: string[];
  lod_levels: string[];
  texture_formats: string[];
  file_size_bytes: number;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

export interface AssetManifest {
  manifest_version: string;
  campus_slug: string;
  generated_at: string;
  assets: AssetManifestEntry[];
}

export interface SearchResultItem {
  id: string;
  entityType: 'building' | 'room' | 'facility';
  title: string;
  subtitle: string;
  code: string;
  buildingId: string;
  floorId: string | null;
  confidence: ConfidenceLevel;
  categoryLabel: string;
}

export type RouteFailureCode =
  | 'ORIGIN_MISSING'
  | 'DESTINATION_UNKNOWN'
  | 'GRAPH_DISCONNECTED'
  | 'DESTINATION_INACCESSIBLE'
  | 'UNPUBLISHED_EDGES_ONLY'
  | 'STALE_GRAPH_VERSION';

export interface RouteRequest {
  originEntityId: string | null;
  destinationEntityId: string | null;
  profile: RouteProfileId;
  originFloorId?: string | null;
  allowProvisionalPreview?: boolean;
}

export interface RouteStep {
  step: number;
  text: string;
  distanceM: number;
  floorId: string | null;
}

export interface RouteSuccess {
  ok: true;
  routeId: string;
  graphVersion: number;
  profile: RouteProfileId;
  orderedNodeIds: string[];
  orderedEdgeIds: string[];
  polylineLocalM: Array<LocalPoint3D & { buildingId: string | null; floorId: string | null }>;
  totalDistanceM: number;
  instructions: RouteStep[];
  floorTransitions: Array<{
    fromFloorId: string;
    toFloorId: string;
    fromFloorLabel?: string;
    toFloorLabel?: string;
    connectorType: string;
  }>;
  warnings: string[];
  confidenceSummary: {
    lowestConfidence: ConfidenceLevel;
    containsProvisional: boolean;
  };
}

export interface RouteFailure {
  ok: false;
  code: RouteFailureCode;
  title: string;
  message: string;
}

export type RouteResult = RouteSuccess | RouteFailure;
