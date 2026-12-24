# Implementation Roadmap

## Phase 0 — Discovery
Deliverables:
- Campus evidence register.
- Confirmed building/facility inventory.
- Known/unknown floor counts and entrances.
- Coordinate and scale convention.
- Product requirements and architecture decisions.

Exit criteria: project owner confirms the first building/facility list and the provisional nature of missing details.

## Phase 1 — Interactive prototype
Deliverables:
- Responsive map-first shell.
- Three.js scene and camera controls.
- Provisional campus blockout.
- Search/select building.
- Information panel.
- Asset loading and error states.

Exit criteria: user can explore the initial scene and select known provisional buildings.

## Phase 2 — 3D asset pipeline
Deliverables:
- Blender source project.
- First building exterior model.
- GLB export pipeline and manifest.
- LOD/performance baseline.
- Asset provenance metadata.

Exit criteria: model loads reliably and can be updated without changing application logic.

## Phase 3 — Campus content management
Deliverables:
- Laravel API and MySQL schema.
- Admin CRUD for buildings, floors, rooms, facilities, assets.
- Draft/review/publish workflow.
- Confidence/provenance labels and audit log.

Exit criteria: authorized admin can update campus data without editing code.

## Phase 4 — Outdoor routing
Deliverables:
- Verified path graph.
- Route API/engine.
- Route overlay and text directions.
- No-route and access-restriction states.

Exit criteria: representative outdoor routes are physically checked and approved.

## Phase 5 — Indoor routing
Deliverables:
- Floor models/floor plans.
- Indoor graph and connectors.
- Room destination search.
- Floor transition instructions.

Exit criteria: representative indoor routes are verified on site.

## Phase 6 — Production readiness
Deliverables:
- Security and accessibility review.
- Performance tuning.
- Automated test suite.
- Backup/restore and deployment runbook.
- User acceptance testing.

Exit criteria: release checklist signed off by project owner.
