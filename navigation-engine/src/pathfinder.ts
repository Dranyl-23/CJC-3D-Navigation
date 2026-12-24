import { euclideanDistance3D } from './graphValidator';
import type {
  NavigationGraph,
  PathEdge,
  PathNode,
  RouteProfileId,
} from './types';

export interface TraversalPolicy {
  profile: RouteProfileId;
  allowProvisionalPreview: boolean;
  authorizedForStaff: boolean;
}

export interface RawShortestPath {
  nodeIds: string[];
  edgeIds: string[];
  totalDistanceM: number;
}

interface OutgoingLink {
  toNodeId: string;
  edge: PathEdge;
}

/**
 * Checks whether a single node is eligible under the active publication & confidence policy.
 */
export function isNodeEligible(
  node: PathNode,
  allowProvisionalPreview: boolean,
): boolean {
  if (node.status !== 'published') return false;
  if (!allowProvisionalPreview && node.confidence === 'provisional') return false;
  return true;
}

/**
 * Checks whether an edge is traversable under publication status, factual confidence,
 * and route profile rules (navigation/pathfinding.md).
 */
export function isEdgeTraversable(
  edge: PathEdge,
  policy: TraversalPolicy,
): boolean {
  if (edge.status !== 'published') return false;
  if (!policy.allowProvisionalPreview && edge.confidence === 'provisional') {
    return false;
  }

  // Restricted zones are never routable via standard profiles
  if (edge.accessRule === 'restricted') return false;

  if (policy.profile === 'staff_restricted') {
    if (!policy.authorizedForStaff) return false;
    return edge.accessRule === 'public' || edge.accessRule === 'staff_only';
  }

  // Public profiles never traverse staff-only corridors
  if (edge.accessRule !== 'public') return false;

  if (policy.profile === 'step_free') {
    if (edge.edgeType === 'stairs') return false;
    // Strictly require verified `accessible === true`; never guess on `unknown`
    return edge.accessible === true;
  }

  return true;
}

function buildAdjacency(
  graph: NavigationGraph,
  policy: TraversalPolicy,
): { nodeMap: Map<string, PathNode>; adj: Map<string, OutgoingLink[]> } {
  const nodeMap = new Map<string, PathNode>();
  const adj = new Map<string, OutgoingLink[]>();

  for (const node of graph.nodes) {
    if (isNodeEligible(node, policy.allowProvisionalPreview)) {
      nodeMap.set(node.id, node);
      adj.set(node.id, []);
    }
  }

  for (const edge of graph.edges) {
    if (!isEdgeTraversable(edge, policy)) continue;
    if (!nodeMap.has(edge.fromNodeId) || !nodeMap.has(edge.toNodeId)) continue;

    adj.get(edge.fromNodeId)!.push({ toNodeId: edge.toNodeId, edge });
    if (edge.directionality === 'bidirectional') {
      adj.get(edge.toNodeId)!.push({ toNodeId: edge.fromNodeId, edge });
    }
  }

  return { nodeMap, adj };
}

function reconstructPath(
  goalNodeId: string,
  cameFromNode: Map<string, string>,
  cameFromEdge: Map<string, string>,
  totalDistanceM: number,
): RawShortestPath {
  const nodeIds: string[] = [goalNodeId];
  const edgeIds: string[] = [];
  let cursor = goalNodeId;

  while (cameFromNode.has(cursor)) {
    const prevEdge = cameFromEdge.get(cursor)!;
    const prevNode = cameFromNode.get(cursor)!;
    edgeIds.push(prevEdge);
    nodeIds.push(prevNode);
    cursor = prevNode;
  }

  nodeIds.reverse();
  edgeIds.reverse();

  return {
    nodeIds,
    edgeIds,
    totalDistanceM: Number(totalDistanceM.toFixed(2)),
  };
}

/**
 * Finds the shortest path using A* with the strictly admissible 3D Euclidean heuristic
 * in local campus meters (or Dijkstra when `useHeuristic` is false).
 */
function runGraphSearch(
  graph: NavigationGraph,
  startNodeIds: string[],
  goalNodeIds: string[],
  policy: TraversalPolicy,
  useHeuristic: boolean,
): RawShortestPath | null {
  const { nodeMap, adj } = buildAdjacency(graph, policy);

  const validStarts = startNodeIds.filter((id) => nodeMap.has(id));
  const validGoals = goalNodeIds.filter((id) => nodeMap.has(id));
  if (validStarts.length === 0 || validGoals.length === 0) {
    return null;
  }

  const goalSet = new Set(validGoals);
  const goalNodes = validGoals.map((id) => nodeMap.get(id)!);

  const heuristic = (nodeId: string): number => {
    if (!useHeuristic) return 0;
    const node = nodeMap.get(nodeId)!;
    let best = Infinity;
    for (const g of goalNodes) {
      const d = euclideanDistance3D(node, g);
      if (d < best) best = d;
    }
    return best;
  };

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const cameFromNode = new Map<string, string>();
  const cameFromEdge = new Map<string, string>();
  const closed = new Set<string>();
  const open = new Set<string>();

  for (const startId of validStarts) {
    if (goalSet.has(startId)) {
      return { nodeIds: [startId], edgeIds: [], totalDistanceM: 0 };
    }
    gScore.set(startId, 0);
    fScore.set(startId, heuristic(startId));
    open.add(startId);
  }

  while (open.size > 0) {
    // Select node in open set with lowest fScore (deterministic tie-break by id)
    let current = '';
    let bestF = Infinity;
    for (const candidate of open) {
      const cf = fScore.get(candidate) ?? Infinity;
      if (cf < bestF || (cf === bestF && candidate < current)) {
        bestF = cf;
        current = candidate;
      }
    }

    if (!current || bestF === Infinity) break;

    if (goalSet.has(current)) {
      return reconstructPath(
        current,
        cameFromNode,
        cameFromEdge,
        gScore.get(current) ?? 0,
      );
    }

    open.delete(current);
    closed.add(current);

    const currentG = gScore.get(current) ?? Infinity;
    for (const { toNodeId, edge } of adj.get(current) ?? []) {
      if (closed.has(toNodeId)) continue;
      const tentativeG = currentG + edge.distanceM;
      const existingG = gScore.get(toNodeId) ?? Infinity;

      if (tentativeG < existingG) {
        cameFromNode.set(toNodeId, current);
        cameFromEdge.set(toNodeId, edge.id);
        gScore.set(toNodeId, tentativeG);
        fScore.set(toNodeId, tentativeG + heuristic(toNodeId));
        open.add(toNodeId);
      }
    }
  }

  return null;
}

/** A* shortest path over local-meter campus graph with admissible 3D Euclidean heuristic. */
export function findShortestPathAStar(
  graph: NavigationGraph,
  startNodeIds: string[],
  goalNodeIds: string[],
  policy: TraversalPolicy,
): RawShortestPath | null {
  return runGraphSearch(graph, startNodeIds, goalNodeIds, policy, true);
}

/** Dijkstra shortest path (deterministic baseline and optimality oracle for A*). */
export function findShortestPathDijkstra(
  graph: NavigationGraph,
  startNodeIds: string[],
  goalNodeIds: string[],
  policy: TraversalPolicy,
): RawShortestPath | null {
  return runGraphSearch(graph, startNodeIds, goalNodeIds, policy, false);
}
