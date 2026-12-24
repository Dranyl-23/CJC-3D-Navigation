# Architecture Decision Records (ADRs)

This directory documents key technical decisions for the Cor Jesu College 3D Smart Campus Navigation platform, as required by [`SKILL.md`](../../3d-smart-campus-navigation-skills/SKILL.md) and [`engineering/architecture.md`](../../3d-smart-campus-navigation-skills/engineering/architecture.md).

## Index

| ID | Title | Status | Summary |
| :--- | :--- | :--- | :--- |
| [ADR-001](ADR-001-frontend-and-3d-stack.md) | Frontend & 3D Rendering Stack | `Accepted` | Use React + TypeScript + Vite with React Three Fiber (Three.js), Tailwind CSS, Zustand, TanStack Query, and GSAP. |
| [ADR-002](ADR-002-navigation-routing-location.md) | API-Hosted Navigation Routing Engine | `Accepted` | Execute graph pathfinding server-side inside Laravel's isolated navigation domain for authoritative graph versioning and access control. |
| [ADR-003](ADR-003-coordinate-system-and-world-origin.md) | Coordinate System & Local World Origin | `Proposed (Provisional Origin)` | Use local campus meters (`X` East, `Y` Up, `Z` North) separated from WGS84 lat/lng, anchored provisionally near `6.7509844, 125.3520969`. |
| [ADR-004](ADR-004-indoor-floor-elevation-convention.md) | Indoor Floor Elevation & Numbering | `Proposed (Pending Owner Confirmation)` | Store `level_index` (integer) and `elevation_m` (meters above ground datum) separately from owner-confirmed display labels. |
| [ADR-005](ADR-005-authentication-and-admin-strategy.md) | Authentication, RBAC & Admin Strategy | `Proposed (Pending Owner Confirmation)` | Use Laravel Sanctum session/CSRF auth with least-privilege Policies/Gates (`SuperAdmin`, `Reviewer`, `Editor`) and full `AuditLog`. |
| [ADR-006](ADR-006-asset-hosting-and-caching-strategy.md) | 3D Asset Hosting & Caching Strategy | `Proposed (Pending Hosting Selection)` | Serve compressed, immutable versioned `.glb`/KTX2 assets from S3-compatible object storage behind HTTPS CDN, keyed via asset manifest. |
