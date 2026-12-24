import {
  calculateCampusRoute,
  findShortestPathAStar,
  findShortestPathDijkstra,
  validateNavigationGraph,
  type NavigationGraph,
} from '@cjc/navigation-engine';
import { describe, expect, it } from 'vitest';
import { PROVISIONAL_CAMPUS_GRAPH } from '../provisionalCampusGraph';

/**
 * Synthetic multi-floor indoor + outdoor verified test graph covering every edge case
 * mandated in navigation/pathfinding.md and quality/testing.md:
 * - shortest path & A* === Dijkstra optimality parity
 * - stairs vs. elevator multi-floor transitions
 * - step_free accessible profile filtering
 * - one-way edge directionality
 * - blocked/draft edges
 * - staff_only vs. restricted areas
 * - disconnected subgraph & stale graph version
 */
function buildVerifiedMultiFloorTestGraph(): NavigationGraph {
  return {
    campusId: 'test-campus',
    graphVersion: 3,
    coordinateSystem: 'cjc-local-meters-v1',
    nodes: [
      {
        id: 'outdoor-gate',
        campusId: 'test-campus',
        buildingId: null,
        floorId: null,
        label: 'Main Gate',
        x: 0,
        y: 0,
        z: 0,
        nodeType: 'outdoor_junction',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'bldg-entry',
        campusId: 'test-campus',
        buildingId: 'bldg-a',
        floorId: 'f0',
        floorLabel: 'Ground Floor',
        label: 'Building A Lobby',
        x: 10,
        y: 0,
        z: 0,
        nodeType: 'entrance',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'f0-stair',
        campusId: 'test-campus',
        buildingId: 'bldg-a',
        floorId: 'f0',
        floorLabel: 'Ground Floor',
        label: 'Ground Floor Stairs',
        x: 15,
        y: 0,
        z: 0,
        nodeType: 'stair_bottom',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'f1-stair',
        campusId: 'test-campus',
        buildingId: 'bldg-a',
        floorId: 'f1',
        floorLabel: '2nd Floor',
        label: '2nd Floor Stairs',
        x: 15,
        y: 4,
        z: 0,
        nodeType: 'stair_top',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'f0-elev',
        campusId: 'test-campus',
        buildingId: 'bldg-a',
        floorId: 'f0',
        floorLabel: 'Ground Floor',
        label: 'Ground Elevator Lobby',
        x: 10,
        y: 0,
        z: 10,
        nodeType: 'elevator_lobby',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'f1-elev',
        campusId: 'test-campus',
        buildingId: 'bldg-a',
        floorId: 'f1',
        floorLabel: '2nd Floor',
        label: '2nd Floor Elevator Lobby',
        x: 10,
        y: 4,
        z: 10,
        nodeType: 'elevator_lobby',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'f1-room-201',
        campusId: 'test-campus',
        buildingId: 'bldg-a',
        floorId: 'f1',
        floorLabel: '2nd Floor',
        label: 'Room 201 Doorway',
        x: 20,
        y: 4,
        z: 0,
        nodeType: 'room_access',
        confidence: 'owner_confirmed',
        status: 'published',
      },
      {
        id: 'f1-staff-office',
        campusId: 'test-campus',
        buildingId: 'bldg-a',
        floorId: 'f1',
        floorLabel: '2nd Floor',
        label: 'Server Control Room',
        x: 25,
        y: 4,
        z: 0,
        nodeType: 'room_access',
        confidence: 'owner_confirmed',
        status: 'published',
      },
      {
        id: 'oneway-exit',
        campusId: 'test-campus',
        buildingId: null,
        floorId: null,
        label: 'One-Way Turnstile Exit',
        x: 0,
        y: 0,
        z: -12,
        nodeType: 'outdoor_junction',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'isolated-island',
        campusId: 'test-campus',
        buildingId: null,
        floorId: null,
        label: 'Unconnected Courtyard Node',
        x: 80,
        y: 0,
        z: 80,
        nodeType: 'destination',
        confidence: 'survey_verified',
        status: 'published',
      },
    ],
    edges: [
      {
        id: 'e-gate-lobby',
        fromNodeId: 'outdoor-gate',
        toNodeId: 'bldg-entry',
        distanceM: 10,
        edgeType: 'walkway',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'public',
        label: 'Main Entry Walkway',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'e-lobby-stair',
        fromNodeId: 'bldg-entry',
        toNodeId: 'f0-stair',
        distanceM: 5,
        edgeType: 'corridor',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'public',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'e-stairs-up',
        fromNodeId: 'f0-stair',
        toNodeId: 'f1-stair',
        distanceM: 6,
        edgeType: 'stairs',
        directionality: 'bidirectional',
        accessible: false,
        accessRule: 'public',
        label: 'Central Staircase',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'e-stair-room201',
        fromNodeId: 'f1-stair',
        toNodeId: 'f1-room-201',
        distanceM: 5,
        edgeType: 'corridor',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'public',
        confidence: 'owner_confirmed',
        status: 'published',
      },
      {
        id: 'e-lobby-elev',
        fromNodeId: 'bldg-entry',
        toNodeId: 'f0-elev',
        distanceM: 10,
        edgeType: 'corridor',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'public',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'e-elev-up',
        fromNodeId: 'f0-elev',
        toNodeId: 'f1-elev',
        distanceM: 5,
        edgeType: 'elevator',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'public',
        label: 'North Elevator',
        confidence: 'survey_verified',
        status: 'published',
      },
      {
        id: 'e-elev-room201',
        fromNodeId: 'f1-elev',
        toNodeId: 'f1-room-201',
        distanceM: 15,
        edgeType: 'corridor',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'public',
        confidence: 'survey_verified',
        status: 'published',
      },
      // Draft shortcut that must NEVER be traversed
      {
        id: 'e-draft-shortcut',
        fromNodeId: 'outdoor-gate',
        toNodeId: 'f1-room-201',
        distanceM: 21,
        edgeType: 'walkway',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'public',
        confidence: 'survey_verified',
        status: 'draft',
      },
      // Staff-only corridor
      {
        id: 'e-staff-corridor',
        fromNodeId: 'f1-room-201',
        toNodeId: 'f1-staff-office',
        distanceM: 5,
        edgeType: 'doorway',
        directionality: 'bidirectional',
        accessible: true,
        accessRule: 'staff_only',
        label: 'Staff Security Door',
        confidence: 'owner_confirmed',
        status: 'published',
      },
      // One-way exit from gate -> oneway-exit only
      {
        id: 'e-oneway-turnstile',
        fromNodeId: 'outdoor-gate',
        toNodeId: 'oneway-exit',
        distanceM: 12,
        edgeType: 'doorway',
        directionality: 'one_way',
        accessible: true,
        accessRule: 'public',
        label: 'One-Way Exit Gate',
        confidence: 'survey_verified',
        status: 'published',
      },
    ],
    entityAccessMap: {
      gate: ['outdoor-gate'],
      room201: ['f1-room-201'],
      staffRoom: ['f1-staff-office'],
      exitOnly: ['oneway-exit'],
      island: ['isolated-island'],
    },
  };
}

describe('Navigation Engine — Graph Validation, A*/Dijkstra & Profiles (Stage 5)', () => {
  it('validates both the provisional CJC outdoor graph and multi-floor test graph cleanly', () => {
    const cjcValidation = validateNavigationGraph(PROVISIONAL_CAMPUS_GRAPH);
    expect(cjcValidation.valid).toBe(true);
    expect(cjcValidation.errors).toEqual([]);

    const testValidation = validateNavigationGraph(buildVerifiedMultiFloorTestGraph());
    expect(testValidation.valid).toBe(true);
    expect(testValidation.errors).toEqual([]);
  });

  it('catches inadmissible distances, accessible stairs, missing indoor floorId, and dangling FKs', () => {
    const broken: NavigationGraph = {
      campusId: 'bad',
      graphVersion: 1,
      coordinateSystem: 'cjc-local-meters-v1',
      nodes: [
        {
          id: 'n1',
          campusId: 'bad',
          buildingId: 'b1',
          floorId: null, // Invalid: indoor room_access requires floorId
          label: 'Bad Room Node',
          x: 0,
          y: 0,
          z: 0,
          nodeType: 'room_access',
          confidence: 'owner_confirmed',
          status: 'published',
        },
        {
          id: 'n2',
          campusId: 'bad',
          buildingId: 'b1',
          floorId: 'f1',
          label: 'Stair Top',
          x: 20,
          y: 4,
          z: 0,
          nodeType: 'stair_top',
          confidence: 'owner_confirmed',
          status: 'published',
        },
      ],
      edges: [
        {
          id: 'e-bad-stairs',
          fromNodeId: 'n1',
          toNodeId: 'n2',
          distanceM: 5, // Shorter than Euclidean distance (~20.4m) — breaks A* admissibility!
          edgeType: 'stairs',
          directionality: 'bidirectional',
          accessible: true, // Invalid: stairs cannot be accessible=true
          accessRule: 'public',
          confidence: 'owner_confirmed',
          status: 'published',
        },
      ],
      entityAccessMap: { ghost: ['missing-node'] },
    };

    const res = validateNavigationGraph(broken);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('must specify both buildingId and floorId'))).toBe(true);
    expect(res.errors.some((e) => e.includes('breaks A* heuristic admissibility'))).toBe(true);
    expect(res.errors.some((e) => e.includes('cannot be marked accessible=true'))).toBe(true);
    expect(res.errors.some((e) => e.includes('missing-node'))).toBe(true);
  });

  it('guarantees A* matches Dijkstra optimality and switches from stairs to elevator under step_free', () => {
    const graph = buildVerifiedMultiFloorTestGraph();

    // Standard walking takes shorter stairs path: 10 + 5 + 6 + 5 = 26m (ignores draft shortcut)
    const astarStd = findShortestPathAStar(graph, ['outdoor-gate'], ['f1-room-201'], {
      profile: 'standard_walking',
      allowProvisionalPreview: false,
      authorizedForStaff: false,
    });
    const dijkstraStd = findShortestPathDijkstra(graph, ['outdoor-gate'], ['f1-room-201'], {
      profile: 'standard_walking',
      allowProvisionalPreview: false,
      authorizedForStaff: false,
    });
    expect(astarStd).toEqual(dijkstraStd);
    expect(astarStd?.totalDistanceM).toBe(26);
    expect(astarStd?.edgeIds).toContain('e-stairs-up');
    expect(astarStd?.edgeIds).not.toContain('e-draft-shortcut');

    // Step-free profile MUST reroute via elevator: 10 + 10 + 5 + 15 = 40m
    const stepFreeRes = calculateCampusRoute(graph, {
      originEntityId: 'gate',
      destinationEntityId: 'room201',
      profile: 'step_free',
    });
    expect(stepFreeRes.ok).toBe(true);
    if (stepFreeRes.ok) {
      expect(stepFreeRes.totalDistanceM).toBe(40);
      expect(stepFreeRes.orderedEdgeIds).toContain('e-elev-up');
      expect(stepFreeRes.orderedEdgeIds).not.toContain('e-stairs-up');
      expect(stepFreeRes.floorTransitions).toHaveLength(1);
      expect(stepFreeRes.floorTransitions[0]?.connectorType).toBe('elevator');
      expect(
        stepFreeRes.instructions.some((s) =>
          /elevator up from Ground Floor to 2nd Floor/i.test(s.text),
        ),
      ).toBe(true);
    }
  });

  it('enforces one-way edges, staff_restricted authorization, disconnected graphs, and stale graph versions', () => {
    const graph = buildVerifiedMultiFloorTestGraph();

    // One-way forward works; reverse is disconnected
    const forward = calculateCampusRoute(graph, {
      originEntityId: 'gate',
      destinationEntityId: 'exitOnly',
      profile: 'standard_walking',
    });
    expect(forward.ok).toBe(true);

    const reverse = calculateCampusRoute(graph, {
      originEntityId: 'exitOnly',
      destinationEntityId: 'gate',
      profile: 'standard_walking',
    });
    expect(reverse.ok).toBe(false);
    if (!reverse.ok) expect(reverse.code).toBe('GRAPH_DISCONNECTED');

    // Staff-only room blocked for public, allowed for authorized staff_restricted
    const publicToStaff = calculateCampusRoute(graph, {
      originEntityId: 'gate',
      destinationEntityId: 'staffRoom',
      profile: 'standard_walking',
    });
    expect(publicToStaff.ok).toBe(false);
    if (!publicToStaff.ok) expect(publicToStaff.code).toBe('DESTINATION_INACCESSIBLE');

    const authorizedStaff = calculateCampusRoute(graph, {
      originEntityId: 'gate',
      destinationEntityId: 'staffRoom',
      profile: 'staff_restricted',
      authorizedForStaff: true,
    });
    expect(authorizedStaff.ok).toBe(true);
    if (authorizedStaff.ok) expect(authorizedStaff.totalDistanceM).toBe(31);

    // Disconnected node returns GRAPH_DISCONNECTED (never straight line)
    const isolated = calculateCampusRoute(graph, {
      originEntityId: 'gate',
      destinationEntityId: 'island',
      profile: 'standard_walking',
    });
    expect(isolated.ok).toBe(false);
    if (!isolated.ok) expect(isolated.code).toBe('GRAPH_DISCONNECTED');

    // Stale graph version check
    const stale = calculateCampusRoute(graph, {
      originEntityId: 'gate',
      destinationEntityId: 'room201',
      profile: 'standard_walking',
      expectedGraphVersion: 1,
    });
    expect(stale.ok).toBe(false);
    if (!stale.ok) expect(stale.code).toBe('STALE_GRAPH_VERSION');
  });

  it('blocks unverified CJC routes by default, and computes A* === Dijkstra routes in explicit provisional preview mode', () => {
    // Public default strictly rejects provisional-only graph
    const defaultResult = calculateCampusRoute(PROVISIONAL_CAMPUS_GRAPH, {
      originEntityId: 'bldg-norbert',
      destinationEntityId: 'bldg-dtvet',
      profile: 'standard_walking',
    });
    expect(defaultResult.ok).toBe(false);
    if (!defaultResult.ok) expect(defaultResult.code).toBe('UNPUBLISHED_EDGES_ONLY');

    // Provisional preview computes real shortest path along paved drives with mandatory warning
    const astarPreview = calculateCampusRoute(PROVISIONAL_CAMPUS_GRAPH, {
      originEntityId: 'ent-norbert-front',
      destinationEntityId: 'bldg-computer-lab',
      profile: 'standard_walking',
      allowProvisionalPreview: true,
      algorithm: 'astar',
    });
    const dijkstraPreview = calculateCampusRoute(PROVISIONAL_CAMPUS_GRAPH, {
      originEntityId: 'ent-norbert-front',
      destinationEntityId: 'bldg-computer-lab',
      profile: 'standard_walking',
      allowProvisionalPreview: true,
      algorithm: 'dijkstra',
    });

    expect(astarPreview.ok).toBe(true);
    expect(dijkstraPreview.ok).toBe(true);
    if (astarPreview.ok && dijkstraPreview.ok) {
      expect(astarPreview.totalDistanceM).toBe(dijkstraPreview.totalDistanceM);
      expect(astarPreview.orderedNodeIds).toEqual(dijkstraPreview.orderedNodeIds);
      expect(astarPreview.confidenceSummary.containsProvisional).toBe(true);
      expect(astarPreview.warnings.length).toBeGreaterThan(0);
      expect(astarPreview.instructions.length).toBeGreaterThan(2);
    }

    // Step-free strictly rejects edges with accessible='unknown'
    const stepFreePreview = calculateCampusRoute(PROVISIONAL_CAMPUS_GRAPH, {
      originEntityId: 'ent-norbert-front',
      destinationEntityId: 'bldg-dtvet',
      profile: 'step_free',
      allowProvisionalPreview: true,
    });
    expect(stepFreePreview.ok).toBe(false);
    if (!stepFreePreview.ok) {
      expect(stepFreePreview.code).toBe('DESTINATION_INACCESSIBLE');
    }
  });
});
