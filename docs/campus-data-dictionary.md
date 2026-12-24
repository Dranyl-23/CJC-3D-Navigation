# Campus Data Dictionary — Cor Jesu College, Inc.

- **Governance Standard:** [`documentation/campus-data-dictionary.md`](../3d-smart-campus-navigation-skills/documentation/campus-data-dictionary.md), [`engineering/database-design.md`](../3d-smart-campus-navigation-skills/engineering/database-design.md)
- **Status:** `draft` (Phase 0 baseline)

---

## 1. Canonical Controlled Vocabularies

### Confidence Vocabulary (`confidence`)
Tracks factual verification independently of publication status:
- `provisional` — Approximate, prototype, or incomplete; not verified on site.
- `owner_confirmed` — Explicitly confirmed by an authorized Cor Jesu College representative.
- `survey_verified` — Supported by physical measurements, current scaled architectural plans, or documented on-site walk validation.

### Publication Vocabulary (`status`)
Tracks editorial visibility independently of factual confidence:
- `draft` — Private admin work-in-progress; never returned on public endpoints.
- `in_review` — Submitted for reviewer verification and approval.
- `published` — Visible to public users (must display confidence badge if `provisional`).
- `archived` — Retained for history/audit; excluded from active search and routing.

---

## 2. Core Domain Entities

### `Campus`
Represents the institutional campus site (`Cor Jesu College, Inc.`).
- **Required:** `id` (UUID), `name`, `slug` (unique), `origin_lat` (WGS84), `origin_lng` (WGS84), `status`.
- **Optional:** `boundary_geojson` (GeoJSON Polygon), `coordinate_system_version`, `metadata_json`.

### `Building`
A physical campus structure.
- **Required:** `id` (UUID), `campus_id` (FK → `campuses.id`), `name`, `status`, `confidence`.
- **Optional:** `code`, `aliases_json`, `description`, `model_asset_id` (FK → `media_assets.id`), `footprint_geojson`, `source_references_json`, `known_unknowns_json`.
- **Indexes:** `(campus_id, status)`, full-text / alias search index.

### `Floor`
A horizontal level within a single building.
- **Required:** `id` (UUID), `building_id` (FK → `buildings.id`), `level_index` (integer), `name` (owner-confirmed label per `ADR-004`), `elevation_m` (meters above campus datum), `confidence`, `status`.
- **Optional:** `floorplan_asset_id` (FK → `media_assets.id`).
- **Constraints & Indexes:** Must belong to exactly one building; unique/indexed `(building_id, level_index)`.

### `Room`
A named or numbered interior space on a single floor.
- **Required:** `id` (UUID), `floor_id` (FK → `floors.id`), `name` or `room_code`, `category`, `access_level` (`public` | `staff_only` | `restricted`), `confidence`, `status`.
- **Optional:** `description`, `access_node_id` (FK → `path_nodes.id`, pointing to the room's public doorway).
- **Constraints & Indexes:** Must belong to one floor; indexed `(floor_id, room_code)`.

### `Facility`
A campus service or destination (e.g., library, clinic, laboratory, office, student service, restroom).
- **Required:** `id` (UUID), `campus_id` (FK), `name`, `category`, `confidence`, `status`.
- **Optional:** `building_id` (FK), `floor_id` (FK nullable), `room_id` (FK nullable), `description`, `opening_hours_json`, `contact_details_json`.
- **Indexes:** `(campus_id, category, status)`.

### `Entrance`
A verified access point connecting outdoor paths to a building or indoor graph.
- **Required:** `id` (UUID), `building_id` (FK), `name`, `node_id` (FK → `path_nodes.id`), `access_type` (`main` | `secondary` | `accessible` | `service` | `emergency`), `confidence`, `status`.

### `PathNode` & `PathEdge`
Represent walkable navigation graph vertices and traversable connections (see [`docs/navigation-graph-spec.md`](navigation-graph-spec.md) for complete enum and validation rules).
- **Indexes:** `path_nodes(campus_id, building_id, floor_id)`, `path_edges(from_node_id, to_node_id)`.
- **Integrity:** Deleting a `PathNode` referenced by `PathEdge` or `Entrance` is blocked (`RESTRICT`) unless handled transactionally.

### `RouteProfile`
Configures allowed edge filters and profile weights (`standard_walking`, `step_free`, `staff_restricted`).

### `MediaAsset`
Versioned 3D `.glb` models, textures, floor plan visuals, and provenance photos.
- **Required:** `id` (UUID), `file_path`, `mime_type`, `size_bytes`, `checksum` (SHA-256), `source`, `license`, `metadata_json` (manifest fields, provenance, reviewer).

### `User`, `Role` & `AuditLog`
- `Role`: `id`, `name` (`SuperAdmin` | `Reviewer` | `Editor`), `permissions_json`.
- `User`: `id`, `role_id`, `name`, `email` (unique), password hash.
- `AuditLog`: immutable record (`id`, `actor_id`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, `created_at`).
