# Database Design

## Principles
- Normalize core entities; use JSON only for flexible metadata that is not central to querying.
- Use foreign keys, indexes, unique constraints, and transactions.
- Keep geometry formats explicit and versioned.
- Store source/provenance and confidence alongside campus-specific records.
- Soft delete only where restoration/audit requirements justify it.

## Important indexes
- `buildings(campus_id, status)`
- `floors(building_id, level_index)`
- `rooms(floor_id, room_code)`
- `facilities(campus_id, category, status)`
- `path_nodes(campus_id, building_id, floor_id)`
- `path_edges(from_node_id, to_node_id)`
- Search indexes for building, room, and facility names/codes/aliases.

## Geometry conventions
Document one coordinate system:
- Geographic coordinates: WGS84 latitude/longitude for campus reference.
- Local 3D coordinates: meters, with a documented origin and axis convention.
- Suggested convention: X east, Y up, Z north; verify compatibility with Blender and Three.js conversion code.
- Store transformations between geographic and local coordinates in a documented mapping module.
Do not mix degrees and meters in route-distance calculations.

## Migrations and seeds
- Migrations must be reversible where practical.
- Seed only known reference facts or clearly labeled demo fixtures.
- Do not seed invented real room numbers or facility assignments.
- Add automated tests for foreign keys, uniqueness, and route graph integrity.
