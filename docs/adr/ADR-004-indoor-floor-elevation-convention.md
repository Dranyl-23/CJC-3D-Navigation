# ADR-004: Indoor Floor Elevation & Numbering Convention

- **Status:** `Proposed (Pending Owner Confirmation)`
- **Date:** 2026-12-24
- **Drivers:** [`documentation/campus-data-dictionary.md`](../../3d-smart-campus-navigation-skills/documentation/campus-data-dictionary.md), [`navigation/indoor-navigation.md`](../../3d-smart-campus-navigation-skills/navigation/indoor-navigation.md)

## Context
Campus buildings in the Philippines commonly label ground levels either as "Ground Floor / 2nd Floor" or "1st Floor / 2nd Floor", and may include basements or mezzanines. Hard-coding assumptions risks confusing signage with digital directions.

## Decision
Separate internal ordering and geometry height from human-readable floor signage:
- `level_index` (`int`, required): monotonically increasing integer per building (`0` = primary ground/entrance level by default, `-1` = basement if any, `1, 2, ...` = upper levels).
- `elevation_m` (`decimal`, required): vertical elevation in meters relative to the campus ground datum (`Y = 0` at local origin).
- `name` (`string`, required): exact owner-confirmed display name shown in UI and directions (e.g., `"Ground Floor"` or `"1st Floor"`).

## Consequences
- **Positive:** Route engine and 3D floor-slicing work reliably regardless of local naming quirks; display labels always match physical CJC signage once confirmed.
- **Open Action:** Owner to confirm CJC's official floor naming convention in `docs/owner-intake-checklist.md`.
