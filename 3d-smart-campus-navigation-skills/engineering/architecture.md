# Architecture Engineering

## System boundaries
The web client renders the map and consumes API data. Laravel owns persisted campus information, user access, publishing workflows, and audit records. The navigation engine calculates routes from an explicitly maintained graph. Blender is the authoring source for 3D assets; GLB/glTF is the runtime delivery format.

## Recommended request flow
1. Client requests published campus metadata and asset manifests.
2. API returns building/floor/facility metadata with confidence and publication state.
3. Client loads only visible or selected 3D assets.
4. User searches for a destination.
5. Client resolves the destination to a campus entity.
6. Route request sends origin, destination, travel profile, and optional floor context.
7. API or dedicated navigation module returns route nodes, edges, floor transitions, distance, and instructions.
8. Client renders the route and provides equivalent text instructions.

## API design principles
- Use versioned routes, e.g. `/api/v1/campuses`.
- Use resource controllers and request validation.
- Paginate admin collections.
- Use stable IDs/UUIDs for externally referenced entities.
- Return consistent error envelopes and appropriate HTTP status codes.
- Do not expose draft or private admin data to public endpoints.
- Cache published read-heavy campus data and invalidate cache on publish.

## Suggested entities
- Campus: id, name, slug, latitude, longitude, boundary_geojson, status.
- Building: id, campus_id, name, code, description, model_asset_id, footprint_geojson, confidence, status.
- Floor: id, building_id, name, level_index, floorplan_asset_id, elevation_m, confidence, status.
- Room: id, floor_id, room_code, name, category, description, access_level, confidence, status.
- Facility: id, campus_id, building_id, floor_id nullable, room_id nullable, name, category, description, opening_hours, contact_details, confidence, status.
- Entrance: id, building_id, name, node_id, access_type, confidence, status.
- PathNode: id, campus_id, building_id nullable, floor_id nullable, x, y, z, node_type, confidence, status.
- PathEdge: id, from_node_id, to_node_id, distance_m, edge_type, accessible, directionality, access_rules, confidence, status.
- MediaAsset: id, file_path, mime_type, size_bytes, checksum, source, license, metadata.
- AuditLog: id, actor_id, action, entity_type, entity_id, before_json, after_json, created_at.

## Data integrity
- A room must belong to one floor.
- A floor must belong to one building.
- An indoor path node must be associated with its floor/building.
- A path edge must connect valid nodes and must not cross inaccessible geometry.
- Published routes may only use published, verified edges unless the owner explicitly approves another policy.
- Deleting a node referenced by edges must be restricted or handled transactionally.

## Deployment shape
Recommended: static frontend/CDN + Laravel API service + managed or backed-up MySQL + object storage for GLB/media. Use HTTPS everywhere. Keep database and object storage credentials server-side. Configure health checks, structured logs, backup retention, and rollback procedure.

## Architecture decisions to document
- React vs vanilla JS.
- React Three Fiber vs direct Three.js.
- API-hosted route calculation vs client-side calculation.
- Coordinate convention and world origin.
- Indoor coordinate mapping and floor elevation convention.
- Asset hosting and caching strategy.
