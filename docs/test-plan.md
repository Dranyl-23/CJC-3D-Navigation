# Test Plan — Cor Jesu College 3D Smart Campus Navigation

- **Governance Standard:** [`documentation/test-plan.md`](../3d-smart-campus-navigation-skills/documentation/test-plan.md), [`quality/testing.md`](../3d-smart-campus-navigation-skills/quality/testing.md), [`quality/performance.md`](../3d-smart-campus-navigation-skills/quality/performance.md), [`quality/security.md`](../3d-smart-campus-navigation-skills/quality/security.md)
- **Status:** `draft` (Phase 0 baseline; automated suites implemented incrementally across Phases 1–6)

---

## 1. Test Matrix
- **Desktop Browsers:** Chrome, Edge, Firefox, Safari (where available).
- **Mobile Browsers:** Android Chrome, iOS Safari (where available).
- **Hardware Tiers:** Low-end / integrated GPU, mid-range mobile baseline, high-end desktop.
- **Network Profiles:** Normal broadband, throttled mobile (4G/slow 3G), offline / simulated failed `.glb` or API request.

---

## 2. Test Layers & Tooling
1. **Unit Tests (`Vitest` / `PHPUnit`):** Data transforms, WGS84 ↔ local-meter coordinate conversion, A*/Dijkstra pathfinding, input validation rules, confidence badge helpers.
2. **Integration Tests (`PHPUnit` / `Pest`):** Public & admin REST API endpoints, RBAC Policies/Gates, `draft`/`published` isolation, `AuditLog` capture, upload validation, MySQL graph FK/transactional persistence.
3. **End-to-End Tests (`Playwright`):** Search → select building → focus camera → inspect floor/room → request route → read text instructions → mobile bottom-sheet flow.
4. **Visual & Responsive Verification:** Scene loading, camera presets, desktop/tablet/mobile overlay legibility, provisional badge visibility.
5. **Accessibility Tests (`axe-core` + Manual Keyboard):** Full keyboard flow without 3D canvas, focus order, `Escape` panel closing, WCAG contrast, ARIA landmarks, `prefers-reduced-motion`.
6. **Performance & Memory Profiling:** Bundle size, initial asset bytes, `.glb` sizes, draw calls, triangle counts, texture memory, FPS/frame time, GPU disposal across building/floor switches, API and routing latency.
7. **Security Verification:** Unauthorized/forbidden access tests (`401`/`403`), mass-assignment & injection attempts, malicious upload/MIME/URL rejection, rate-limit checks (`429`), CSP/HTTPS headers, dependency audits (`npm audit`, `composer audit`).

---

## 3. Core Test Suites (10 Suites)
1. Search and entity resolution (names, codes, aliases, categories; published-only).
2. Building selection, raycast-to-UUID binding, and camera focus transitions.
3. Floor and room browsing (lazy-loaded interiors, room-to-floor context).
4. Outdoor route calculation (shortest path, one-way, blocked/unpublished edges, disconnected graph).
5. Indoor route calculation and multi-floor transitions (stairs, ramps, elevators, restricted areas).
6. Permissions, RBAC, publication workflow, and audit logging.
7. Asset loading, WebGL context loss, and 2D/text fallback behavior.
8. Responsive desktop/tablet/mobile layouts and WCAG accessibility behavior.
9. Security controls, upload pipeline validation, and rate limiting.
10. Performance budgets and GPU/heap memory stability.

---

## 4. Critical Acceptance Scenarios (All 10 Mandatory for Release)
1. Search returns **only** valid `published` destinations.
2. Selecting a building focuses the camera and opens matching domain metadata.
3. Selecting a room shows the correct building and floor context.
4. A route is displayed **only** if the graph contains a valid published path.
5. Floor changes use configured stairs, ramps, or elevator connectors.
6. A disconnected destination returns a clear no-route state (never a straight-line fallback).
7. Admin edits are strictly permission-checked and recorded in `AuditLog`.
8. Mobile users can search destinations and read complete textual route instructions.
9. `provisional` campus data is visibly distinguished from `owner_confirmed` / `survey_verified` data.
10. A failed 3D asset load does not crash search or textual navigation.

---

## 5. Reporting & Release Gate
- **Honest Execution Rule:** Never report a test or performance metric as passing unless executed and recorded with environment, browser/device, steps, expected result, actual result, evidence, severity, and status.
- **Release Gate:**
  - Zero open critical or high-severity defects.
  - All navigation routes in release scope have documented physical validation logs.
  - Backup, restore, and rollback procedures are executed and verified in staging.
  - No `provisional` route or model is misrepresented as verified.
