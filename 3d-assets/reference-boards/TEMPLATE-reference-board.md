# Building Reference Board Template (Stage 4 / Phase 2)

Copy this template to `3d-assets/reference-boards/<entity-id>.md` before creating a building `.blend` model (per `3d-development/blender-modeling.md`).

---

## 1. Identity & Evidence Links
- **Entity ID:** `bldg-...`
- **Official Building Name:** *(confirm with owner)*
- **Building Code / Aliases:**
- **Evidence Register Entries:** `EV-...`
- **Target Confidence After Modeling:** `provisional` / `owner_confirmed` / `survey_verified`

## 2. Supplied Visual & Spatial Sources
| Source ID | Angle / Type | File Path | Capture Date | Notes |
| :--- | :--- | :--- | :--- | :--- |
| | Front elevation / photo | | | |
| | Rear / side elevations | | | |
| | Aerial / site plan | | | |
| | Measurements / CAD | | | |

## 3. Architectural Breakdown (Known vs. Unknown)
- **Storey Count:** *(Known / Estimated)*
- **Primary Facade Materials & Palette:** *(e.g., white/gray stucco, campus red roof/trim)*
- **Roof Geometry:** *(hip, gable, flat, overhang depth)*
- **Openings & Modular Elements:** *(windows, balconies, doors, railings, columns, exterior stairs)*
- **Footprint & Cardinal Orientation:** *(degrees relative to local +Z North)*
- **Surrounding Features:** *(courtyard, walkways, ramps, palms, planting beds)*

## 4. Explicit Known Unknowns (Must Be Copied into `manifest.json`)
- [ ]
- [ ]

## 5. Blender Export & QA Sign-Off
- [ ] `1 unit = 1 meter` verified (`cjc-local-meters-v1`)
- [ ] Transforms applied; outward normals verified; clean UVs
- [ ] Separate `PROXY_COLLISION` / raycast proxy and `LOD0` / `LOD1` collections created
- [ ] Exported via `3d-assets/scripts/blender_export_building.py`
- [ ] Optimized via `3d-assets/scripts/optimize-glb.mjs` (Meshopt/Draco + WebP/KTX2)
- [ ] Manifest updated and passed `node 3d-assets/scripts/validate-manifest.mjs --check-files`
- [ ] Verified in desktop & mobile browsers (draw calls, triangles, frame time logged)
