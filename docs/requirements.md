# Project Requirements — Cor Jesu College 3D Smart Campus Navigation

- **Institution:** Cor Jesu College, Inc., Digos City, Davao del Sur, Philippines
- **Approximate Geographic Reference:** `6.7509844` latitude, `125.3520969` longitude *(provisional point reference; official campus boundary pending)*
- **Governance Standard:** [`3d-smart-campus-navigation-skills/SKILL.md`](../3d-smart-campus-navigation-skills/SKILL.md)
- **Document Status:** `draft` (Phase 0 baseline — awaiting owner confirmation of inventory and operational specifics)

---

## 1. Product Mission & Scope
Deliver a responsive, web-based 3D campus digital twin and indoor/outdoor navigation platform enabling students, visitors, faculty, and staff to discover campus buildings, facilities, rooms, and verified walking routes.

### Core Experience Principles
- **Map-First Interface:** The 3D campus canvas is the primary interactive surface; UI panels are compact, floating, and unobtrusive.
- **Evidence Before Precision:** Campus entities, geometry, and paths must reflect verified sources. Uncertain items must be explicitly labeled `provisional` in both data models and UI.
- **Progressive Fidelity:** Deliver a clearly labeled provisional blockout in Phase 1, then replace assets and data incrementally as architectural references and on-site verifications arrive.
- **No Fabricated Navigation or Positioning:** Routes are displayed only when configured, valid graph edges exist; no live indoor "blue dot" positioning is displayed without a real, tested positioning system.

---

## 2. User Personas & Access Levels
1. **Public Visitors & Prospective Students:** Browse published buildings/facilities, search destinations, view verified outdoor/public indoor routes, and read text directions without logging in.
2. **Students, Faculty & Staff:** Discover classrooms, offices, laboratories, student services, and accessible paths across buildings and floors.
3. **Campus Content Editors (Authenticated Admin):** Draft and update building, floor, room, facility, entrance, media, and graph data within least-privilege RBAC permissions.
4. **Campus Reviewers / Publishers (Authenticated Admin):** Verify evidence provenance, update `confidence` levels, confirm route-affecting graph changes, and transition entities to `published`.

*(Exact institutional role names and SSO/password requirements are tracked in `docs/owner-intake-checklist.md`.)*

---

## 3. Functional Requirements

### FR-01: Interactive 3D Campus Exploration
- Render an interactive 3D campus scene with orbit, pan, zoom bounds, compass indicator, layer toggles, and a reset-view control.
- Provide camera presets: `overview`, `building focus`, `floor view`, and `route view`.
- Support smooth, interruptible camera transitions that honor `prefers-reduced-motion`.
- Maintain strict separation between 3D mesh assets and campus domain metadata via stable manifest IDs.

### FR-02: Destination Discovery & Search
- Search published entities by building name, building code, alias, room code, room name, office, department, or facility category.
- Return only `published` entities on public endpoints; surface building, floor, and confidence context (`provisional`, `owner_confirmed`, `survey_verified`) on each result.
- Support both 3D raycast selection and a synchronized keyboard-accessible list/search panel.

### FR-03: Entity Information & Floor Inspection
- Selecting a building focuses the camera and opens a concise information panel showing verified metadata, confidence badge, available entrances, and floors/facilities.
- Selecting a floor lazy-loads floor context/models and displays public vs. restricted room metadata without blocking initial app load.

### FR-04: Outdoor & Indoor Wayfinding (Phases 4–5)
- Compute routes exclusively over a configured weighted graph $G=(V,E)$ using A* (with admissible heuristic) or Dijkstra.
- Support route profiles:
  - `standard_walking`
  - `step_free` (accessible — enabled only where edge accessibility metadata is verified)
  - `staff_restricted` (authorized users only, if required by owner)
- Support manual origin selection (landmark, entrance, building, room) as default; allow optional permissioned browser GPS for outdoor origin only with explicit accuracy/denial messaging.
- Render 3D route overlays alongside equivalent step-by-step textual directions and floor-transition instructions through configured stairs, ramps, or elevators.
- Return an actionable **no-route** state whenever origin/destination is disconnected, unpublished, or inaccessible—never draw a straight-line fallback.

### FR-05: Content Governance & Admin Management (Phase 3)
- Provide RBAC-protected CRUD for campuses, buildings, floors, rooms, facilities, entrances, path nodes/edges, route profiles, and validated media/3D uploads.
- Enforce independent `status` (`draft`, `in_review`, `published`, `archived`) and `confidence` (`provisional`, `owner_confirmed`, `survey_verified`) states.
- Require explicit admin confirmation before publishing route-affecting graph changes.
- Record immutable `AuditLog` entries (`actor_id`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, `created_at`) for all admin mutations.

### FR-06: Mandatory System & UI States
The UI must implement all 11 core states defined in [`ui-ux/design-system.md`](../3d-smart-campus-navigation-skills/ui-ux/design-system.md):
1. Initial campus overview
2. Search suggestions/results
3. Building selected
4. Facility/room selected
5. Floor selected
6. Route preview
7. Route active/manual guidance
8. No route available
9. Loading assets (skeletons/progress)
10. Network/API error
11. Location permission denied/unavailable

---

## 4. Non-Functional Requirements

### NFR-01: Accessibility
- WCAG-oriented color contrast and visible keyboard focus indicators.
- Complete keyboard-only flow for search, entity selection, panel closing (`Escape`), and reading route instructions without requiring the 3D canvas.
- Semantic HTML landmarks, ARIA labels/live regions, mobile touch-target sizing, and `prefers-reduced-motion` support.
- Functional 2D/text fallback if WebGL is unsupported or lost, and graceful degradation if a 3D asset fails to load.

### NFR-02: Performance
- Load only overview exterior assets initially; lazy-load interiors on demand and dispose GPU resources on unload.
- Use Meshopt/Draco geometry compression, KTX2/Basis texture compression (where supported), LODs, and instancing for repeated props/foliage.
- Establish concrete numeric budgets (bundle size, initial asset bytes, draw calls, triangles, texture memory, FPS, API latency, route time) from Phase 1 baseline measurements on representative desktop and mid-range mobile devices.

### NFR-03: Security & Privacy
- Server-side validation (Laravel Form Requests) and authorization (Policies/Gates) on every mutation; CSRF protection for cookie auth; strict CORS allowlist; CSP and secure HTTP headers; HTTPS everywhere.
- Rate limits on authentication, search, and route endpoints.
- Strict upload validation (MIME, size, safe server filenames, non-executable object storage, SHA-256 checksums, no arbitrary untrusted remote URLs).
- Secrets stored solely in server environment variables; never exposed in frontend bundles or source control.
- Privacy-first geolocation: prompt only on explicit user action, no default location history retention.

### NFR-04: Maintainability & Verification
- Typed, domain-oriented modules, reversible database migrations, OpenAPI API documentation, and automated tests covering all 7 test layers (unit, integration, E2E, visual, accessibility, performance, security).
- Honest status reporting: no test, benchmark, or route may be claimed as passing/verified without executed evidence.

---

## 5. Out of Scope (Initial Release)
- Live indoor blue-dot user positioning (BLE, UWB, Wi-Fi RTT) — deferred pending hardware evaluation and field testing.
- QR-code indoor start-point scanning — candidate post-Phase 5 enhancement.
- Evening/night lighting mode — deferred until daylight rendering is stable and validated.
- Unverified room-level routing or guessed floor layouts.
