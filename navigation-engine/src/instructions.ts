import type {
  ConfidenceLevel,
  NavigationGraph,
  PathEdge,
  PathNode,
  RouteConfidenceSummary,
  RouteFloorTransition,
  RouteInstructionStep,
  RoutePolylinePoint,
  RouteProfileId,
} from './types';

const CONFIDENCE_RANK: Record<ConfidenceLevel, number> = {
  provisional: 0,
  owner_confirmed: 1,
  survey_verified: 2,
};

function lowestConfidenceOf(levels: ConfidenceLevel[]): ConfidenceLevel {
  let lowest: ConfidenceLevel = 'survey_verified';
  for (const level of levels) {
    if (CONFIDENCE_RANK[level] < CONFIDENCE_RANK[lowest]) {
      lowest = level;
    }
  }
  return lowest;
}

function compassDirection(from: PathNode, to: PathNode): string {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  if (Math.hypot(dx, dz) < 0.25) return 'ahead';

  // Scene local axes: +X East, -X West, -Z North (toward Norbert Rear/Gate 6), +Z South (toward Pavilion)
  const angleDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const normalized = (angleDeg + 360) % 360;

  if (normalized < 22.5 || normalized >= 337.5) return 'north';
  if (normalized < 67.5) return 'northeast';
  if (normalized < 112.5) return 'east';
  if (normalized < 157.5) return 'southeast';
  if (normalized < 202.5) return 'south';
  if (normalized < 247.5) return 'southwest';
  if (normalized < 292.5) return 'west';
  return 'northwest';
}

function formatConnectorName(type: 'stairs' | 'ramp' | 'elevator'): string {
  if (type === 'elevator') return 'elevator';
  if (type === 'ramp') return 'accessible ramp';
  return 'stairs';
}

export interface GeneratedRouteNarrative {
  polylineLocalM: RoutePolylinePoint[];
  instructions: RouteInstructionStep[];
  floorTransitions: RouteFloorTransition[];
  warnings: string[];
  confidenceSummary: RouteConfidenceSummary;
}

/**
 * Generates human-readable step-by-step walking directions, multi-floor transition
 * summaries, polyline coordinates, confidence rollups, and explicit warnings.
 */
export function buildRouteNarrative(
  graph: NavigationGraph,
  nodeIds: string[],
  edgeIds: string[],
  profile: RouteProfileId,
): GeneratedRouteNarrative {
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const edgeMap = new Map(graph.edges.map((e) => [e.id, e]));

  const nodes = nodeIds.map((id) => nodeMap.get(id)!);
  const edges = edgeIds.map((id) => edgeMap.get(id)!);

  const polylineLocalM: RoutePolylinePoint[] = nodes.map((n) => ({
    x: n.x,
    y: n.y,
    z: n.z,
    nodeId: n.id,
    buildingId: n.buildingId,
    floorId: n.floorId,
  }));

  const confidenceLevels: ConfidenceLevel[] = [
    ...nodes.map((n) => n.confidence),
    ...edges.map((e) => e.confidence),
  ];
  const lowestConfidence = lowestConfidenceOf(confidenceLevels);
  const containsProvisional = lowestConfidence === 'provisional';

  const warnings: string[] = [];
  if (containsProvisional) {
    warnings.push(
      'Provisional preview route: one or more path segments have not been physically walked and verified on campus yet.',
    );
  }
  if (
    profile === 'standard_walking' &&
    edges.some((e) => e.accessible === 'unknown' || e.accessible === false)
  ) {
    warnings.push(
      'Standard walking route may include stairs or segments without verified step-free accessibility.',
    );
  }

  const instructions: RouteInstructionStep[] = [];
  const floorTransitions: RouteFloorTransition[] = [];

  if (nodes.length === 0) {
    return {
      polylineLocalM,
      instructions,
      floorTransitions,
      warnings,
      confidenceSummary: { lowestConfidence, containsProvisional },
    };
  }

  const startNode = nodes[0];
  instructions.push({
    step: 1,
    text: `Start at ${startNode.label}${startNode.floorLabel ? ` (${startNode.floorLabel})` : ''}.`,
    distanceM: 0,
    edgeType: 'start',
    buildingId: startNode.buildingId,
    floorId: startNode.floorId,
  });

  for (let i = 0; i < edges.length; i++) {
    const from = nodes[i];
    const to = nodes[i + 1];
    const edge: PathEdge = edges[i];
    const distRounded = Math.max(1, Math.round(edge.distanceM));

    if (
      (edge.edgeType === 'stairs' ||
        edge.edgeType === 'ramp' ||
        edge.edgeType === 'elevator') &&
      from.floorId &&
      to.floorId &&
      from.floorId !== to.floorId &&
      from.buildingId
    ) {
      const fromLabel = from.floorLabel ?? from.floorId;
      const toLabel = to.floorLabel ?? to.floorId;
      floorTransitions.push({
        fromFloorId: from.floorId,
        toFloorId: to.floorId,
        fromFloorLabel: fromLabel,
        toFloorLabel: toLabel,
        buildingId: from.buildingId,
        connectorType: edge.edgeType,
        edgeId: edge.id,
      });

      const dirVerb = to.y > from.y ? 'up' : 'down';
      instructions.push({
        step: instructions.length + 1,
        text: `Take the ${formatConnectorName(edge.edgeType)} ${dirVerb} from ${fromLabel} to ${toLabel}${edge.label ? ` (${edge.label})` : ''}.`,
        distanceM: Number(edge.distanceM.toFixed(1)),
        edgeType: edge.edgeType,
        buildingId: from.buildingId,
        floorId: to.floorId,
      });
      continue;
    }

    if (edge.edgeType === 'doorway') {
      instructions.push({
        step: instructions.length + 1,
        text: `Pass through ${edge.label ?? to.label} (${distRounded} m).`,
        distanceM: Number(edge.distanceM.toFixed(1)),
        edgeType: 'doorway',
        buildingId: to.buildingId,
        floorId: to.floorId,
      });
      continue;
    }

    if (edge.edgeType === 'crossing') {
      instructions.push({
        step: instructions.length + 1,
        text: `Cross ${edge.label ?? 'the campus roadway'} toward ${to.label} (${distRounded} m).`,
        distanceM: Number(edge.distanceM.toFixed(1)),
        edgeType: 'crossing',
        buildingId: to.buildingId,
        floorId: to.floorId,
      });
      continue;
    }

    const dir = compassDirection(from, to);
    const surfaceWord = edge.edgeType === 'corridor' ? 'corridor' : 'walkway';
    const pathPhrase = edge.label ? `along ${edge.label}` : `along the ${surfaceWord}`;
    instructions.push({
      step: instructions.length + 1,
      text: `Head ${dir} ${pathPhrase} toward ${to.label} (${distRounded} m).`,
      distanceM: Number(edge.distanceM.toFixed(1)),
      edgeType: edge.edgeType,
      buildingId: to.buildingId,
      floorId: to.floorId,
    });
  }

  const endNode = nodes[nodes.length - 1];
  instructions.push({
    step: instructions.length + 1,
    text: `Arrive at ${endNode.label}${endNode.floorLabel ? ` (${endNode.floorLabel})` : ''}.`,
    distanceM: 0,
    edgeType: 'arrive',
    buildingId: endNode.buildingId,
    floorId: endNode.floorId,
  });

  return {
    polylineLocalM,
    instructions,
    floorTransitions,
    warnings,
    confidenceSummary: {
      lowestConfidence,
      containsProvisional,
    },
  };
}
