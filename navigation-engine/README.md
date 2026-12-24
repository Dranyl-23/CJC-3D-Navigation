# Navigation Engine (Stage 5 / Phases 4–5)

Framework-agnostic TypeScript weighted-graph routing engine implementing [`docs/navigation-graph-spec.md`](../docs/navigation-graph-spec.md) and [`3d-smart-campus-navigation-skills/navigation/`](../3d-smart-campus-navigation-skills/navigation).

## Modules
- `src/types.ts` — Canonical graph entities (`PathNode`, `PathEdge`, `NavigationGraph`, all 10 node types, 7 edge types, route profiles, and typed failure envelopes).
- `src/graphValidator.ts` — Structural & admissibility validator (FK checks, positive distances ≥ 3D Euclidean lower bound, indoor floor bindings, connector checks, stairs accessibility constraint).
- `src/pathfinder.ts` — **A\*** (admissible 3D Euclidean meter heuristic) and **Dijkstra** (optimality oracle) supporting one-way edges, publication filtering, confidence gating, and route profiles (`standard_walking`, `step_free`, `staff_restricted`).
- `src/instructions.ts` — Human-readable turn-by-turn directions, multi-floor transition summaries, confidence rollups, and mandatory provisional warnings.
- `src/routeService.ts` — High-level `calculateCampusRoute()` returning structured polylines + text instructions or typed errors (`ORIGIN_MISSING`, `DESTINATION_UNKNOWN`, `UNPUBLISHED_EDGES_ONLY`, `DESTINATION_INACCESSIBLE`, `GRAPH_DISCONNECTED`, `STALE_GRAPH_VERSION`) without straight-line fallbacks.

## Safety & Verification Policy
By default, `calculateCampusRoute()` enforces `allowProvisionalPreview: false` and traverses only `published` edges with `confidence` of `owner_confirmed` or `survey_verified`. Unwalked campus graphs must explicitly opt into provisional preview mode and carry mandatory UI warnings.
