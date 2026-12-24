# ADR-003: Coordinate System & Local World Origin

- **Status:** `Proposed (Provisional Origin — Pending Owner Confirmation)`
- **Date:** 2026-12-24
- **Drivers:** [`engineering/database-design.md`](../../3d-smart-campus-navigation-skills/engineering/database-design.md), [`documentation/navigation-graph-spec.md`](../../3d-smart-campus-navigation-skills/documentation/navigation-graph-spec.md), [`3d-development/threejs-engineering.md`](../../3d-smart-campus-navigation-skills/3d-development/threejs-engineering.md)

## Context
Geographic coordinates (WGS84 degrees) cannot be mixed directly with 3D meter meshes or Euclidean route distances without distortion. Blender defaults to Z-up while glTF/Three.js use Y-up right-handed coordinates.

## Decision
1. **Runtime Local Campus Coordinates (`cjc-local-meters-v1`):**
   - Units: `1.0 unit = 1.0 meter`.
   - Axes: **`X` = East, `Y` = Up, `Z` = North** *(documented explicitly in conversion module and verified against Blender glTF `+Y Up` export transform so compass north aligns without mirroring)*.
2. **Geographic Coordinates:**
   - Stored separately in WGS84 (`origin_lat`, `origin_lng`, `boundary_geojson`, `footprint_geojson`).
   - Provisional local origin `(0, 0, 0)` anchored near `6.7509844` lat, `125.3520969` lng (`EV-001`) until the owner designates a fixed physical campus benchmark/gate.
3. **Conversion Module:**
   - Implement one single, unit-tested tangent-plane projection utility converting WGS84 ↔ local meters (used for optional outdoor GPS snapping and footprint alignment).

## Consequences
- **Positive:** Consistent scale across Blender exports, Three.js raycasting, and pathfinding edge lengths (`distance_m`).
- **Open Action:** Owner must confirm whether a specific permanent campus landmark (e.g., main entrance gate center) should become `(0, 0, 0)` before Phase 2/Phase 4 coordinate entry begins.
