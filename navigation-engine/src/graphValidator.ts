import type { NavigationGraph, PathNode, PathNodeType } from './types';

export interface GraphValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const INDOOR_NODE_TYPES = new Set<PathNodeType>([
  'corridor_junction',
  'room_access',
  'stair_bottom',
  'stair_top',
  'ramp_bottom',
  'ramp_top',
  'elevator_lobby',
]);

export function euclideanDistance3D(
  a: Pick<PathNode, 'x' | 'y' | 'z'>,
  b: Pick<PathNode, 'x' | 'y' | 'z'>,
): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Validates navigation graph structural integrity, referential constraints,
 * indoor floor bindings, connector rules, and A* heuristic admissibility
 * (docs/navigation-graph-spec.md).
 */
export function validateNavigationGraph(
  graph: NavigationGraph,
): GraphValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!Number.isInteger(graph.graphVersion) || graph.graphVersion < 1) {
    errors.push(`graphVersion must be a positive integer (got ${graph.graphVersion}).`);
  }

  if (graph.coordinateSystem !== 'cjc-local-meters-v1') {
    errors.push(`Unsupported coordinateSystem "${String(graph.coordinateSystem)}".`);
  }

  const nodeMap = new Map<string, PathNode>();
  for (const node of graph.nodes) {
    if (!node.id.trim()) {
      errors.push('Encountered path node with empty id.');
      continue;
    }
    if (nodeMap.has(node.id)) {
      errors.push(`Duplicate path node id "${node.id}".`);
      continue;
    }
    nodeMap.set(node.id, node);

    if (
      !Number.isFinite(node.x) ||
      !Number.isFinite(node.y) ||
      !Number.isFinite(node.z)
    ) {
      errors.push(`Node "${node.id}" has non-finite local meter coordinates.`);
    }

    if (INDOOR_NODE_TYPES.has(node.nodeType)) {
      if (!node.buildingId || !node.floorId) {
        errors.push(
          `Indoor node "${node.id}" (${node.nodeType}) must specify both buildingId and floorId.`,
        );
      }
    }
  }

  const seenEdges = new Set<string>();
  for (const edge of graph.edges) {
    if (!edge.id.trim()) {
      errors.push('Encountered path edge with empty id.');
      continue;
    }
    if (seenEdges.has(edge.id)) {
      errors.push(`Duplicate path edge id "${edge.id}".`);
      continue;
    }
    seenEdges.add(edge.id);

    const fromNode = nodeMap.get(edge.fromNodeId);
    const toNode = nodeMap.get(edge.toNodeId);

    if (!fromNode) {
      errors.push(`Edge "${edge.id}" references missing fromNodeId "${edge.fromNodeId}".`);
    }
    if (!toNode) {
      errors.push(`Edge "${edge.id}" references missing toNodeId "${edge.toNodeId}".`);
    }
    if (edge.fromNodeId === edge.toNodeId) {
      errors.push(`Edge "${edge.id}" cannot be a self-loop on node "${edge.fromNodeId}".`);
    }

    if (!Number.isFinite(edge.distanceM) || edge.distanceM <= 0) {
      errors.push(`Edge "${edge.id}" must have a strictly positive distanceM.`);
    } else if (fromNode && toNode) {
      const straightLine = euclideanDistance3D(fromNode, toNode);
      if (edge.distanceM + 0.05 < straightLine) {
        errors.push(
          `Edge "${edge.id}" distanceM (${edge.distanceM}m) is shorter than 3D Euclidean distance (${straightLine.toFixed(2)}m), which breaks A* heuristic admissibility.`,
        );
      }
    }

    if (edge.edgeType === 'stairs' && edge.accessible === true) {
      errors.push(`Edge "${edge.id}" of type "stairs" cannot be marked accessible=true.`);
    }

    if (
      fromNode &&
      toNode &&
      (edge.edgeType === 'stairs' || edge.edgeType === 'elevator')
    ) {
      if (!fromNode.buildingId || fromNode.buildingId !== toNode.buildingId) {
        errors.push(
          `Vertical connector edge "${edge.id}" (${edge.edgeType}) must join nodes within the same building.`,
        );
      }
      if (!fromNode.floorId || !toNode.floorId || fromNode.floorId === toNode.floorId) {
        errors.push(
          `Vertical connector edge "${edge.id}" (${edge.edgeType}) must connect two distinct floors.`,
        );
      }
    }

    if (edge.status === 'published' && edge.confidence === 'provisional') {
      warnings.push(
        `Edge "${edge.id}" is published with confidence="provisional" (allowed only in provisional preview mode).`,
      );
    }
  }

  for (const [entityId, nodeIds] of Object.entries(graph.entityAccessMap)) {
    if (!Array.isArray(nodeIds) || nodeIds.length === 0) {
      warnings.push(`Entity "${entityId}" in entityAccessMap has no mapped access nodes.`);
      continue;
    }
    for (const nid of nodeIds) {
      if (!nodeMap.has(nid)) {
        errors.push(
          `entityAccessMap["${entityId}"] references unknown nodeId "${nid}".`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
