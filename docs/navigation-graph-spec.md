# Navigation Graph Specification — Cor Jesu College, Inc.

- **Governance Standard:** [`documentation/navigation-graph-spec.md`](../3d-smart-campus-navigation-skills/documentation/navigation-graph-spec.md), [`navigation/pathfinding.md`](../3d-smart-campus-navigation-skills/navigation/pathfinding.md), [`navigation/outdoor-navigation.md`](../3d-smart-campus-navigation-skills/navigation/outdoor-navigation.md), [`navigation/indoor-navigation.md`](../3d-smart-campus-navigation-skills/navigation/indoor-navigation.md)
- **Status:** `draft` (Phase 0 baseline; populated and physically validated in Phases 4–5)

---

## 1. Coordinate Model
- Graph node coordinates `(x, y, z)` are stored in **local campus meters** (`cjc-local-meters-v1`, per [`ADR-003`](adr/ADR-003-coordinate-system-and-world-origin.md)):
  - `X` = East (meters)
  - `Y` = Up (meters, matching floor `elevation_m` indoors)
  - `Z` = North (meters)
- Geographic WGS84 latitude/longitude transforms are stored and executed separately in the campus projection utility. Degrees and meters are never mixed in edge-length or heuristic calculations.

---

## 2. Graph Structure $G = (V, E)$

### Node Types (`path_nodes.node_type`)
1. `outdoor_junction` — Walkable outdoor intersection or bend
2. `entrance` — Exterior/interior threshold anchored to an `Entrance` record
3. `corridor_junction` — Indoor hallway intersection or bend
4. `room_access` — Public doorway entrance to a room (never placed arbitrarily inside a room)
5. `stair_bottom` / `stair_top` — Vertical stair endpoints
6. `ramp_bottom` / `ramp_top` — Accessible sloped ramp endpoints
7. `elevator_lobby` — Elevator landing on a specific floor
8. `destination` — Named outdoor landmark or standalone facility access point

Every indoor node **must** reference both `building_id` and `floor_id`.

### Edge Types (`path_edges.edge_type`)
1. `walkway`
2. `corridor`
3. `doorway`
4. `stairs`
5. `ramp`
6. `elevator`
7. `crossing`

### Required Edge Properties
- `id` (UUID)
- `from_node_id`, `to_node_id` (valid FKs to `path_nodes.id`)
- `distance_m` (positive decimal in meters — measured or explicitly documented estimate)
- `edge_type` (one of the 7 types above)
- `directionality` (`bidirectional` | `one_way`)
- `accessible` (`true` | `false` | `unknown` — never defaulted to `true` without verification)
- `access_rules` (JSON object specifying `public` vs. `staff_only`, time constraints if verified)
- `confidence` (`provisional` | `owner_confirmed` | `survey_verified`)
- `status` (`draft` | `in_review` | `published` | `archived`)

---

## 3. Pathfinding Algorithm & Route Profiles
- **Primary Algorithm:** **A*** using an admissible 3D Euclidean lower-bound heuristic $h(u, v) = \sqrt{(x_u - x_v)^2 + (y_u - y_v)^2 + (z_u - z_v)^2}$ (never overestimating remaining distance).
- **Verification / Small-Graph Algorithm:** **Dijkstra**, also executed in automated tests to guarantee optimality parity with A*.
- **Edge Cost Rules:** Base cost is `distance_m`. Profile penalties (e.g., disallowing stairs in `step_free`) apply only when explicitly configured; never invent slope or crowd-congestion weights without empirical data.
- **Profiles:**
  - `standard_walking` — Traverses `published` + approved/verified public edges.
  - `step_free` — Enabled only where accessibility metadata is verified; strictly permits `accessible = true` and excludes `stairs`.
  - `staff_restricted` — Available only to authorized users if enabled by the owner.

---

## 4. API Route Response & Failure Contract

### Successful Response (`200 OK`)
```json
{
  "route_id": "uuid",
  "graph_version": 1,
  "profile": "standard_walking",
  "ordered_node_ids": ["node-uuid-1", "node-uuid-2"],
  "ordered_edge_ids": ["edge-uuid-1"],
  "polyline_local_m": [
    { "x": 0.0, "y": 0.0, "z": 0.0, "building_id": null, "floor_id": null }
  ],
  "total_distance_m": 42.5,
  "instructions": [
    { "step": 1, "text": "Start at ...", "distance_m": 42.5, "floor_id": null }
  ],
  "floor_transitions": [],
  "warnings": [],
  "confidence_summary": {
    "lowest_confidence": "owner_confirmed",
    "contains_provisional": false
  }
}
```

### Mandatory Failure Codes (Never Fallback to Straight Line)
- `ORIGIN_MISSING` (`422`)
- `DESTINATION_UNKNOWN` (`404`)
- `GRAPH_DISCONNECTED` (`422` — no valid published path connects origin to destination)
- `DESTINATION_INACCESSIBLE` (`422` — unreachable under selected profile, e.g., `step_free`)
- `UNPUBLISHED_EDGES_ONLY` (`422`)
- `STALE_GRAPH_VERSION` (`409` — client references outdated graph snapshot)

---

## 5. Pre-Publication Validation Checklist
Before any graph update increments `graph_versions` and enters `published`:
- [ ] Every edge geometry matches a physically traversable path (no walls, footprints, planted beds, or restricted areas crossed).
- [ ] Vertical connectors (`stairs`, `ramp`, `elevator`) link matching `building_id` and accurate `floor_id` levels.
- [ ] `distance_m` values are measured or explicitly flagged as estimated.
- [ ] Every `accessible = true` edge has documented on-site verification.
- [ ] Automated graph integrity tests pass (no orphaned edges, valid node FKs, profile tests pass).
- [ ] Representative routes have been physically walked with a CJC representative (date, reviewer, and exceptions logged).
