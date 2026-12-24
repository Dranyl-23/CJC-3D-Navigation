import { buildRouteNarrative } from './instructions';
import {
  findShortestPathAStar,
  findShortestPathDijkstra,
  isEdgeTraversable,
} from './pathfinder';
import type {
  NavigationGraph,
  RouteCalculationResult,
  RouteQuery,
} from './types';

function resolveAccessNodeIds(
  graph: NavigationGraph,
  entityOrNodeId: string,
): string[] {
  const mapped = graph.entityAccessMap[entityOrNodeId];
  if (mapped && mapped.length > 0) return mapped;
  if (graph.nodes.some((n) => n.id === entityOrNodeId)) {
    return [entityOrNodeId];
  }
  return [];
}

/**
 * Authoritative campus route calculation entry point (docs/navigation-graph-spec.md).
 * Enforces graph version freshness, publication/confidence policy, route profiles,
 * and deterministic failure envelopes — never falls back to synthetic straight lines.
 */
export function calculateCampusRoute(
  graph: NavigationGraph,
  query: RouteQuery,
): RouteCalculationResult {
  if (
    query.expectedGraphVersion !== undefined &&
    query.expectedGraphVersion !== graph.graphVersion
  ) {
    return {
      ok: false,
      code: 'STALE_GRAPH_VERSION',
      title: 'Navigation map updated',
      message: `Client requested graph v${query.expectedGraphVersion}, but active graph is v${graph.graphVersion}. Refresh and try again.`,
    };
  }

  if (!query.originEntityId) {
    return {
      ok: false,
      code: 'ORIGIN_MISSING',
      title: 'Starting point required',
      message: 'Select a starting landmark, entrance, or room before requesting a route.',
    };
  }

  if (!query.destinationEntityId) {
    return {
      ok: false,
      code: 'DESTINATION_UNKNOWN',
      title: 'Destination required',
      message: 'Select a valid published destination on campus.',
    };
  }

  const originNodeIds = resolveAccessNodeIds(graph, query.originEntityId);
  const destinationNodeIds = resolveAccessNodeIds(graph, query.destinationEntityId);

  if (originNodeIds.length === 0) {
    return {
      ok: false,
      code: 'ORIGIN_MISSING',
      title: 'Starting point not on graph',
      message:
        'The chosen starting point does not yet have a configured walkable access node.',
    };
  }

  if (destinationNodeIds.length === 0) {
    return {
      ok: false,
      code: 'DESTINATION_UNKNOWN',
      title: 'Destination not on graph',
      message:
        'The chosen destination is unpublished or has no configured walkable access node.',
    };
  }

  const allowProvisionalPreview = query.allowProvisionalPreview ?? false;
  const authorizedForStaff = query.authorizedForStaff ?? false;

  if (query.profile === 'staff_restricted' && !authorizedForStaff) {
    return {
      ok: false,
      code: 'DESTINATION_INACCESSIBLE',
      title: 'Authorization required',
      message: 'The staff/restricted route profile is limited to authorized campus accounts.',
    };
  }

  const policy = {
    profile: query.profile,
    allowProvisionalPreview,
    authorizedForStaff,
  };

  // Check if any eligible edges exist at all under the active confidence/publication policy
  const eligibleEdgeCount = graph.edges.filter((edge) =>
    isEdgeTraversable(edge, {
      profile: 'standard_walking',
      allowProvisionalPreview,
      authorizedForStaff: false,
    }),
  ).length;

  if (eligibleEdgeCount === 0 && !allowProvisionalPreview) {
    return {
      ok: false,
      code: 'UNPUBLISHED_EDGES_ONLY',
      title: 'No verified route available yet',
      message:
        'Campus walking paths have not been physically walked and verified yet. Enable Provisional Graph Preview to test pathfinding over unverified layout edges, or wait for Phase 4 verification.',
    };
  }

  const runSearch =
    query.algorithm === 'dijkstra'
      ? findShortestPathDijkstra
      : findShortestPathAStar;

  const path = runSearch(graph, originNodeIds, destinationNodeIds, policy);

  if (!path) {
    // Distinguish profile-restricted inaccessibility from true graph disconnection
    if (query.profile === 'step_free') {
      const standardPath = runSearch(graph, originNodeIds, destinationNodeIds, {
        profile: 'standard_walking',
        allowProvisionalPreview,
        authorizedForStaff: false,
      });
      if (standardPath) {
        return {
          ok: false,
          code: 'DESTINATION_INACCESSIBLE',
          title: 'No verified step-free route available',
          message:
            'A standard walking path exists, but a fully verified step-free / wheelchair-accessible route between these points is not available.',
        };
      }
    }

    const staffPath =
      query.profile !== 'staff_restricted'
        ? runSearch(graph, originNodeIds, destinationNodeIds, {
            profile: 'staff_restricted',
            allowProvisionalPreview,
            authorizedForStaff: true,
          })
        : null;

    if (staffPath) {
      return {
        ok: false,
        code: 'DESTINATION_INACCESSIBLE',
        title: 'Restricted destination',
        message:
          'This destination is only reachable through staff-only or restricted areas.',
      };
    }

    return {
      ok: false,
      code: 'GRAPH_DISCONNECTED',
      title: 'No walkable route found',
      message:
        'No connected published path links the selected starting point and destination. No synthetic straight-line route will be drawn.',
    };
  }

  const narrative = buildRouteNarrative(
    graph,
    path.nodeIds,
    path.edgeIds,
    query.profile,
  );

  return {
    ok: true,
    routeId: `route-v${graph.graphVersion}-${query.originEntityId}-${query.destinationEntityId}-${query.profile}`,
    graphVersion: graph.graphVersion,
    profile: query.profile,
    orderedNodeIds: path.nodeIds,
    orderedEdgeIds: path.edgeIds,
    polylineLocalM: narrative.polylineLocalM,
    totalDistanceM: path.totalDistanceM,
    instructions: narrative.instructions,
    floorTransitions: narrative.floorTransitions,
    warnings: narrative.warnings,
    confidenceSummary: narrative.confidenceSummary,
  };
}
