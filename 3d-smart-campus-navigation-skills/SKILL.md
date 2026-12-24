# 3D Smart Campus Navigation — Engineering Skill

## Mission
Build a professional, web-based 3D campus digital twin and navigation platform for Cor Jesu College, Inc. in Digos City, Davao del Sur, Philippines. The platform must help students, visitors, faculty, and staff discover campus buildings, facilities, rooms, and routes through a realistic 3D environment.

This is an engineering specification for AI coding agents and human developers. Follow it as the project's source of truth. Do not silently invent campus facts, room names, floor counts, dimensions, entrances, or routes.

## Product direction
- Platform: responsive web application.
- 3D: Three.js, preferably integrated through React Three Fiber if the project uses React. If the implementation is vanilla JavaScript, use Three.js directly. Do not mix both approaches without a documented reason.
- 3D authoring: Blender; export optimized GLB/glTF assets.
- Backend: Laravel API.
- Database: MySQL.
- Navigation: graph-based routing (A* or Dijkstra) over explicitly defined walkable paths and indoor connections.
- UI: modern, premium, minimal, map-first interface. The 3D campus is the primary experience, not a decorative background.
- GSAP may be used for polished camera transitions and UI motion, but motion must never interfere with navigation or accessibility.

## Available reference information
The initial references supplied by the project owner include:
1. A multi-storey white/gray building with red roof and red architectural accents, balconies/windows, and a central courtyard/entrance area.
2. A long, single-storey light-colored building with red roof/trim, classroom-style windows, landscaped planting, palm trees, and a paved walkway.
3. A Google Maps link identifying the campus at approximately 6.7509844 latitude, 125.3520969 longitude.

These references are insufficient to establish exact building dimensions, internal floor layouts, room labels, entrances, or the complete campus footprint. Treat early models as approximate prototypes. Mark uncertain geometry and data as `provisional` in the content model and admin interface. Do not present approximate models as surveyed/verified.

## Non-negotiable engineering rules
1. **Evidence before precision:** use only supplied photos, verified maps, plans, measurements, and owner-confirmed information for campus-specific facts.
2. **No fabricated navigation:** a route may only be shown when its graph edges and access constraints are configured and validated.
3. **Separate content from geometry:** buildings, floors, rooms, facilities, paths, and labels must be data-driven; do not hard-code campus facts into rendering components.
4. **Progressive fidelity:** start with a useful low/medium-detail blockout, then replace it with accurate assets as references become available.
5. **Performance budgets:** use optimized GLB assets, texture compression where supported, instancing, LOD, lazy loading, and code splitting.
6. **Accessibility:** provide keyboard-accessible search and controls, adequate contrast, reduced-motion support, and a non-3D textual route description.
7. **Security:** validate all API input, enforce role-based access, protect admin endpoints, rate-limit sensitive endpoints, and never expose secrets in frontend code.
8. **Maintainability:** typed/domain-oriented modules, clear naming, tests, API documentation, and migration discipline.
9. **No false positioning:** do not imply live indoor user positioning unless a real positioning method (QR, BLE, Wi-Fi RTT, UWB, etc.) has been implemented and tested.
10. **Honest status:** distinguish implemented, mocked, provisional, and verified functionality in documentation and UI.

## Recommended architecture
- `web-client`: responsive application, search, 3D scene, route UI, accessibility alternatives.
- `api`: Laravel REST API, authentication, authorization, validation, admin operations.
- `database`: MySQL schema and seed data.
- `3d-assets`: Blender source files, exported GLB files, texture assets, asset metadata.
- `navigation-engine`: graph model, route calculation, access rules, floor transitions.
- `docs`: requirements, decisions, data provenance, test plans, deployment guide.

Suggested frontend domains:
- `campus-data/`
- `scene/`
- `camera/`
- `selection/`
- `search/`
- `navigation/`
- `indoor/`
- `ui/`
- `accessibility/`
- `api/`

Suggested backend domains:
- Campus, Building, Floor, Room, Facility, Entrance, PathNode, PathEdge, RouteProfile, MediaAsset, User, Role, AuditLog.

## Development workflow
### Stage 0 — Discovery and evidence register
- Confirm campus boundary, buildings, building names, floor counts, entrances, public access areas, and facility inventory with the project owner.
- Create an evidence register for each building: source image/plan, capture date if known, confidence, and unresolved questions.
- Record all unknowns. Never fill gaps by guessing.

### Stage 1 — Functional prototype
- Establish app shell, map-first layout, search, selection state, 3D camera controls, and sample data clearly marked as provisional.
- Create a simple campus blockout with correct relative placement only where supported by map/reference evidence.
- Implement building selection and information panel.
- Do not claim navigable indoor routes until the graph is configured.

### Stage 2 — 3D campus reconstruction
- Model buildings in Blender from available reference material.
- Maintain real-world scale when dimensions are known; otherwise use clearly documented estimated proportions.
- Use modular materials and reusable assets.
- Export GLB/glTF and validate normals, pivots, scale, textures, and mesh complexity.
- Add LOD and collision/navigation metadata where needed.

### Stage 3 — Campus content and admin
- Implement CRUD for buildings, floors, rooms, facilities, entrances, and media.
- Add draft/published states and `provisional` / `verified` confidence states.
- Require confirmation before publishing route-affecting changes.
- Log admin changes.

### Stage 4 — Outdoor and indoor navigation
- Define graph nodes and edges from verified walkable paths.
- Support accessible route profiles where access data exists.
- Support floor changes only through configured stairs, ramps, elevators, or other connectors.
- Return route geometry and human-readable instructions.
- Validate routes against the real environment before publishing.

### Stage 5 — QA, performance, security, deployment
- Run unit, integration, end-to-end, accessibility, security, and performance tests.
- Test desktop, tablet, and mobile layouts.
- Test on mid-range hardware and constrained network conditions.
- Configure HTTPS, backups, monitoring, error reporting, and rollback.

## Definition of done
A feature is complete only when:
- Acceptance criteria are met.
- Loading, empty, error, and success states exist.
- Permissions and validation are implemented where relevant.
- Tests cover critical behavior.
- Keyboard and mobile behavior are checked.
- Documentation is updated.
- Campus-specific data is sourced and its confidence is recorded.
- No mocked behavior is represented as production functionality.

## Agent operating instructions
Before coding:
1. Inspect the existing repository and report its stack, structure, and current state.
2. Read this skill and relevant module files.
3. Propose a concise implementation plan and identify unknown campus data.
4. Preserve existing working behavior unless a change is explicitly required.
5. Implement in small, reviewable increments.

After coding:
1. Run relevant tests, linting, type checks, and production build.
2. Report changed files, commands run, results, known limitations, and next steps.
3. Do not claim tests passed unless they were actually run.
4. Do not fabricate screenshots, metrics, deployment URLs, or test results.

## Required project artifacts
- `docs/requirements.md`
- `docs/architecture.md`
- `docs/adr/` for important technical decisions
- `docs/campus-evidence-register.md`
- `docs/campus-data-dictionary.md`
- `docs/navigation-graph-spec.md`
- `docs/asset-pipeline.md`
- `docs/test-plan.md`
- `docs/deployment-runbook.md`
- OpenAPI/API documentation
- Automated test suite
