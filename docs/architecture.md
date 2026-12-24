# System Architecture — Cor Jesu College 3D Smart Campus Navigation

- **Governance Standard:** [`engineering/architecture.md`](../3d-smart-campus-navigation-skills/engineering/architecture.md)
- **Status:** `draft` (Phase 0 baseline; key decisions captured in [`docs/adr/`](adr/README.md))

---

## 1. System Boundaries & Subsystems

| Subsystem | Directory | Primary Technology | Responsibility |
| :--- | :--- | :--- | :--- |
| **Web Client** | `web-client/` | React + TypeScript + Vite + React Three Fiber (Three.js) + Tailwind CSS + GSAP | Map-first responsive UI, 3D scene rendering, camera controls, search/selection, route overlay, accessibility alternatives, and admin UI. |
| **API Service** | `api/` | Laravel 11+ (PHP 8.3+), Sanctum, Eloquent | Authoritative campus metadata, public read APIs (`/api/v1/*`), RBAC-protected admin APIs, upload validation, publication workflow, cache invalidation, and audit logs. |
| **Database** | `database/` | MySQL 8.0+ | Normalized relational storage for campus entities, navigation graph (`path_nodes`, `path_edges`, `graph_versions`), media provenance, users/roles, and audit trails. |
| **Navigation Engine** | `navigation-engine/` (integrated into API service) | Domain service (A* / Dijkstra) | Weighted graph validation, profile-filtered pathfinding, floor-transition sequencing, and human-readable instruction generation. |
| **3D Assets Pipeline** | `3d-assets/` | Blender (`.blend`) → glTF/GLB (`gltf-transform`, Meshopt/Draco, KTX2) | Editable source models, modular facade kits, LODs, collision proxies, versioned immutable `.glb` exports, and runtime asset manifest. |
| **Project Docs** | `docs/` | Markdown + OpenAPI 3.x | Requirements, architecture, ADRs, campus evidence register, data dictionary, graph spec, asset pipeline, test plan, and deployment runbook. |

### Verified Local Development Toolchain (Phase 0 Check)
- Git `2.53.0`
- Node.js `v25.8.0` / npm `11.11.0`
- PHP `8.5.13` / Composer `2.9.5`
- MySQL Server `8.0.46`

---

## 2. End-to-End Request & Data Flows

### Public Discovery & Rendering Flow
1. Web client requests published campus metadata and asset manifest (`GET /api/v1/campuses/{slug}/map`, `GET /api/v1/assets/manifest`).
2. Laravel API serves cached `published` metadata including entity `confidence` states; `draft`/`in_review`/`archived` entities are excluded.
3. Three.js / R3F scene loads overview exterior `.glb` assets from CDN/object storage using immutable manifest URLs; interior floor assets remain unloaded until requested.
4. User searches (`GET /api/v1/search?q=...`) or selects a building via 3D raycast or keyboard list; client highlights entity by stable domain UUID and smoothly transitions camera.

### Route Calculation Flow (Phases 4–5)
1. User specifies origin (manual landmark/entrance/room or optional permissioned outdoor GPS), destination entity, travel profile (`standard_walking` / `step_free`), and optional floor context.
2. Client submits `POST /api/v1/routes`.
3. Laravel validates payload, enforces rate limits and profile authorization, and delegates to the Navigation Engine using the latest published `graph_version`.
4. Navigation Engine computes the optimal path over `published` + approved/verified edges, returning ordered node/edge IDs, local-meter 3D polyline, distance, turn-by-turn steps, floor transitions, warnings, and confidence summary—or a typed error envelope if disconnected/inaccessible.
5. Client renders the 3D route overlay and equivalent accessible textual directions.

### Admin Content & Publishing Flow (Phase 3)
1. Authenticated admin submits validated edits via `/api/v1/admin/*` endpoints.
2. Laravel checks Form Request rules and Policy/Gate RBAC permissions.
3. Mutations execute inside MySQL transactions, capturing `before_json` and `after_json` in `audit_logs`.
4. Route-affecting graph edits require explicit confirmation and integrity validation before bumping `graph_versions` and publishing.
5. Publishing invalidates public API read caches.

---

## 3. Domain Organization

### Frontend Domains (`web-client/src/`)
- `campus-data/` — TypeScript domain models, manifest contracts, confidence helpers
- `scene/` — R3F scene graph (`terrain`, `buildings`, `vegetation`, `paths`, `labels`, `navigation`), GLB/KTX2/Meshopt loaders, LOD, instancing, disposal
- `camera/` — Orbit/pan/zoom bounds, presets (`overview`, `building`, `floor`, `route`), interruptible GSAP transitions
- `selection/` — Raycast-to-UUID binding, synchronized focus/highlight state
- `search/` — Debounced search, filters, alias matching, result context cards
- `navigation/` — Origin/destination state, profile switcher, route polyline renderer, text directions
- `indoor/` — Floor selector, lazy-loaded floor views, room entrance markers
- `ui/` — Map-first desktop panels, mobile bottom sheets, 11 core UI states
- `accessibility/` — Keyboard navigation, ARIA live announcements, focus management, non-WebGL 2D/text fallback
- `api/` — Typed `/api/v1` client, error normalization, TanStack Query hooks

### Backend Domains (`api/app/Domains/` or modular structure)
- `Campus`, `Building`, `Floor`, `Room`, `Facility`, `Entrance`
- `PathNode`, `PathEdge`, `GraphVersion`, `RouteProfile`, `NavigationEngine`
- `MediaAsset` (upload validation, checksums, provenance)
- `User`, `Role`, `AuditLog`

---

## 4. API Design Principles
- **Versioning:** Prefix all endpoints under `/api/v1/`.
- **Stable Identifiers:** External API references use immutable UUIDs (never exposing sequential internal IDs as sole asset keys).
- **Consistent Envelopes:** Standard JSON data/meta pagination on admin collections and structured error envelopes (`code`, `message`, `details`, `request_id`) with semantic HTTP status codes (`400`, `401`, `403`, `404`, `422`, `429`, `500`).
- **Public/Private Isolation:** Dedicated public Eloquent Resources strictly omit admin-only fields and non-published rows.
- **Caching:** Cache read-heavy published campus payloads and invalidate deterministically on publish events.

---

## 5. Deployment Topology (Target Production Shape)
- **Frontend:** Static SPA bundle served over HTTPS via CDN.
- **3D & Media Assets:** Object storage (S3-compatible) fronted by CDN using immutable versioned filenames (`Cache-Control: public, max-age=31536000, immutable`).
- **API:** Stateless Laravel application behind HTTPS load balancer / reverse proxy with health checks (`/api/v1/health`), structured logs, and rate limiting.
- **Database:** Managed or automated-backup MySQL 8 instance accessible only from the API tier (credentials server-side only).

---

## 6. Architecture Decision Records
See [`docs/adr/README.md`](adr/README.md) for all six foundational ADRs:
- `ADR-001` — Frontend & 3D Stack (React + TypeScript + R3F)
- `ADR-002` — API-Hosted Navigation Routing Engine
- `ADR-003` — Coordinate System & Local World Origin
- `ADR-004` — Indoor Floor Elevation & Numbering Convention
- `ADR-005` — Authentication, RBAC & Admin Architecture
- `ADR-006` — 3D Asset Hosting, Compression & Caching Strategy
