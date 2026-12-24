# Pathfinding and Route Optimization

## Graph model
Use a weighted graph G=(V,E). Nodes represent walkable decision points or destination access points. Edges represent traversable connections and include distance, type, access restrictions, directionality, floor/building context, and confidence.

## Algorithm
A* is recommended for larger graphs when a valid heuristic is available. Dijkstra is acceptable for small graphs or when heuristic validity is uncertain. For A*, use a heuristic that never overestimates remaining cost. For indoor multi-floor graphs, use a consistent metric and explicit connector edges.

## Edge weights
Base cost may include distance. Additional penalties may be applied only when supported by product requirements, e.g. stairs for an accessible profile. Do not invent a slope or congestion penalty without data.

## Route profiles
- Standard walking.
- Step-free/accessibility profile, only when edge accessibility metadata is sufficiently complete.
- Staff/restricted profile, only for authorized users if required.

## Failure cases
Handle missing origin, unknown destination, disconnected graph, inaccessible destination, unpublished edges, and stale graph versions. Return actionable errors; do not draw a fabricated straight-line route as a fallback.

## Testing
Test shortest path, disconnected graph, one-way edges, blocked edges, stairs/elevator transitions, restricted areas, and route recalculation after graph edits.
