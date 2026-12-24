# 3D Asset Pipeline — Cor Jesu College, Inc.

- **Governance Standard:** [`documentation/asset-pipeline.md`](../3d-smart-campus-navigation-skills/documentation/asset-pipeline.md), [`3d-development/blender-modeling.md`](../3d-smart-campus-navigation-skills/3d-development/blender-modeling.md), [`3d-development/threejs-engineering.md`](../3d-smart-campus-navigation-skills/3d-development/threejs-engineering.md), [`3d-development/environment-design.md`](../3d-smart-campus-navigation-skills/3d-development/environment-design.md)
- **Status:** `draft` (Phase 0 baseline; operationalized in Phase 2)

> [!NOTE]
> **Local Environment Note (2026-12-24):** During Phase 0 toolchain inspection, `blender` CLI was not found on the system `PATH`. Install Blender 4.x (and `gltf-transform` / KTX tooling) prior to starting Phase 2 exterior asset exports.

---

## 1. Directory & Source-of-Truth Convention
```text
3d-assets/
├── sources/          # Versioned editable .blend files (Git LFS or managed storage)
├── kits/             # Reusable modular facade kits, palm/tree instances, street furniture
├── textures/         # Source PBR textures, trim sheets, texture atlases
├── exports/          # Immutable versioned runtime .glb files (local dev mirror of object storage)
└── manifest.json     # Canonical mapping from domain UUIDs to runtime GLB URLs & provenance
```

---

## 2. Modeling & Environment Rules
1. **Reference Board First:** Create a reference board per building from owner-supplied images cataloged in `docs/campus-evidence-register.md`. Record knowns and `known_unknowns`.
2. **Progressive Fidelity:** Build an adjustable proportional blockout first (`confidence: "provisional"`), then refine into modular architectural components (windows, doors, balconies, columns, railings, red roofs/trim, walkways).
3. **Visual Direction:** Realistic architectural digital twin in daylight default. Keep facades, entrances, signage, and route overlays readable—avoid heavy bloom, depth-of-field, or overly dense foliage.
4. **Separate Proxies & LODs:** Author simplified collision/raycast proxy meshes separately from render meshes; export LOD variants (`lod0`, `lod1`, `lod2`) for exterior buildings and distant foliage.
5. **Instancing & Materials:** Use GPU instancing for repeated palms, trees, lamps, and benches. Use PBR materials with restrained roughness/metalness and shared trim sheets/atlases.
6. **Interior Separation:** Export building interiors as separate per-floor `.glb` files so the runtime client lazy-loads them only when a floor is opened and disposes them cleanly on unload.

---

## 3. Required Asset Manifest Schema
Campus metadata is **never** coupled exclusively to Blender mesh names. Every runtime asset entry in `manifest.json` (and `media_assets.metadata`) must provide:

| Field | Type | Description |
| :--- | :--- | :--- |
| `asset_id` | UUID | Stable asset identifier |
| `entity_id` | UUID | Stable domain ID (`Building`, `Floor`, `Campus`, etc.) |
| `source_file` | string | Path to editable `.blend` source |
| `runtime_file` | string | Immutable versioned URL/path (`<slug>.v<semver>.glb`) |
| `version` | string | Semver string (`0.1.0`, `1.0.0`, etc.) |
| `dimensions` | object | `{ width_m, depth_m, height_m, estimated: boolean }` |
| `coordinate_system` | string | `cjc-local-meters-v1` (see `ADR-003`) |
| `confidence` | enum | `provisional` \| `owner_confirmed` \| `survey_verified` |
| `source_references` | string[] | Evidence Register IDs (e.g., `["EV-002"]`) |
| `known_unknowns` | string[] | Explicit list of unverified architectural details |
| `lod_levels` | string[] | Available LOD tiers (e.g., `["lod0", "lod1"]`) |
| `texture_formats` | string[] | e.g., `["ktx2", "webp"]` |
| `file_size_bytes` | integer | Exact runtime `.glb` size in bytes |
| `reviewed_by` | string \| null | Reviewer name/ID |
| `reviewed_at` | ISO-8601 \| null | Review timestamp |

---

## 4. Pre-Export & Validation Checklist
- [ ] Scale verified (`1 unit = 1 meter`) or documented as estimated proportion (`estimated: true`).
- [ ] Correct orientation (`+Y` up, north aligned with `ADR-003`) and clean world/local pivots.
- [ ] Object transforms applied before export where appropriate.
- [ ] Face normals verified outward; clean non-overlapping UVs; no hidden/wasted interior geometry on exterior shells.
- [ ] No missing or unbundled textures; geometry compressed with Meshopt/Draco and textures with KTX2/Basis where supported.
- [ ] Reasonable draw-call, mesh, and material counts verified against baseline budgets.
- [ ] Exported `.glb` opens cleanly in a glTF validator and target desktop/mobile browsers.

---

## 5. Versioning & Rollback Policy
- Never overwrite a live `.glb` filename in place. Publish a new immutable versioned filename and update the manifest pointer.
- Retain the previous published `.glb` version in object storage until the new version passes browser and mobile QA, enabling instant manifest-only rollback.
