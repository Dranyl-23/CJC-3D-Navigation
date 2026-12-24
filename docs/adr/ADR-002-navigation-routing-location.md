# ADR-002: API-Hosted Navigation Routing Engine

- **Status:** `Accepted` (approved in Engineering Assessment)
- **Date:** 2026-12-24
- **Drivers:** [`engineering/architecture.md`](../../3d-smart-campus-navigation-skills/engineering/architecture.md), [`navigation/pathfinding.md`](../../3d-smart-campus-navigation-skills/navigation/pathfinding.md), [`quality/security.md`](../../3d-smart-campus-navigation-skills/quality/security.md)

## Context
Routing can run either client-side (shipping the full navigation graph to browsers) or server-side behind `POST /api/v1/routes`. The campus graph includes publication states, confidence policies, and potential `staff_restricted` edges that must not leak to unauthenticated clients.

## Decision
Host route calculation **server-side inside the Laravel API** within a dedicated, unit-testable `navigation-engine` domain module backed by cached published MySQL graph snapshots keyed by `graph_version`.

## Constraints
- Implement A* (admissible 3D meter heuristic) and Dijkstra (for small graphs and automated correctness cross-checks).
- Enforce `status = 'published'` and approved confidence rules on public route requests; enforce RBAC policies before allowing `staff_restricted` profiles.
- Rate-limit `POST /api/v1/routes` to prevent CPU abuse.
- Return typed error responses on disconnected/inaccessible/stale graphs; never return a fabricated straight-line fallback.

## Consequences
- **Positive:** Single authoritative graph version; zero exposure of draft or staff-only corridors to public clients; lightweight mobile client payload; centralized telemetry and testing.
- **Trade-offs:** Requires network connectivity for new route calculations (mitigated by clear offline/error states and preserving already-fetched text directions in client memory).
