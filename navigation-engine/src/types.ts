/**
 * Canonical Navigation Engine types derived directly from docs/navigation-graph-spec.md
 * and 3d-smart-campus-navigation-skills/navigation/.
 */

export type ConfidenceLevel = 'provisional' | 'owner_confirmed' | 'survey_verified';

export type PublicationStatus = 'draft' | 'in_review' | 'published' | 'archived';

export type RouteProfileId = 'standard_walking' | 'step_free' | 'staff_restricted';

export type PathNodeType =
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

export type PathEdgeType =
  | 'walkway'
  | 'corridor'
  | 'doorway'
  | 'stairs'
  | 'ramp'
  | 'elevator'
  | 'crossing';

export type EdgeDirectionality = 'bidirectional' | 'one_way';

export type EdgeAccessibility = boolean | 'unknown';

export type EdgeAccessRule = 'public' | 'staff_only' | 'restricted';

export interface PathNode {
  id: string;
  campusId: string;
  buildingId: string | null;
  floorId: string | null;
  floorLabel?: string | null;
  label: string;
  /** Local campus coordinates in meters (ADR-003: X East, Y Up, Z North/South axis). */
  x: number;
  y: number;
  z: number;
  nodeType: PathNodeType;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface PathEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  distanceM: number;
  edgeType: PathEdgeType;
  directionality: EdgeDirectionality;
  accessible: EdgeAccessibility;
  accessRule: EdgeAccessRule;
  label?: string;
  confidence: ConfidenceLevel;
  status: PublicationStatus;
}

export interface NavigationGraph {
  campusId: string;
  graphVersion: number;
  coordinateSystem: 'cjc-local-meters-v1';
  nodes: PathNode[];
  edges: PathEdge[];
  /**
   * Maps campus domain entity IDs (building ID, entrance ID, room ID, facility ID)
   * to their walkable access node IDs (e.g., doorway or entrance node — never interior center).
   */
  entityAccessMap: Record<string, string[]>;
}

export type RouteFailureCode =
  | 'ORIGIN_MISSING'
  | 'DESTINATION_UNKNOWN'
  | 'GRAPH_DISCONNECTED'
  | 'DESTINATION_INACCESSIBLE'
  | 'UNPUBLISHED_EDGES_ONLY'
  | 'STALE_GRAPH_VERSION';

export interface RouteQuery {
  originEntityId: string | null;
  destinationEntityId: string | null;
  profile: RouteProfileId;
  expectedGraphVersion?: number;
  /**
   * Public navigation requires verified edges (`owner_confirmed` / `survey_verified`).
   * Set to `true` ONLY for explicitly badged provisional prototype previews.
   */
  allowProvisionalPreview?: boolean;
  /** Must be `true` (server RBAC-verified) to traverse `staff_only` edges. */
  authorizedForStaff?: boolean;
  algorithm?: 'astar' | 'dijkstra';
}

export interface RoutePolylinePoint {
  x: number;
  y: number;
  z: number;
  nodeId: string;
  buildingId: string | null;
  floorId: string | null;
}

export interface RouteInstructionStep {
  step: number;
  text: string;
  distanceM: number;
  edgeType: PathEdgeType | 'start' | 'arrive';
  buildingId: string | null;
  floorId: string | null;
}

export interface RouteFloorTransition {
  fromFloorId: string;
  toFloorId: string;
  fromFloorLabel: string;
  toFloorLabel: string;
  buildingId: string;
  connectorType: 'stairs' | 'ramp' | 'elevator';
  edgeId: string;
}

export interface RouteConfidenceSummary {
  lowestConfidence: ConfidenceLevel;
  containsProvisional: boolean;
}

export interface RouteCalculationSuccess {
  ok: true;
  routeId: string;
  graphVersion: number;
  profile: RouteProfileId;
  orderedNodeIds: string[];
  orderedEdgeIds: string[];
  polylineLocalM: RoutePolylinePoint[];
  totalDistanceM: number;
  instructions: RouteInstructionStep[];
  floorTransitions: RouteFloorTransition[];
  warnings: string[];
  confidenceSummary: RouteConfidenceSummary;
}

export interface RouteCalculationFailure {
  ok: false;
  code: RouteFailureCode;
  title: string;
  message: string;
}

export type RouteCalculationResult =
  | RouteCalculationSuccess
  | RouteCalculationFailure;
