# 3D Assets Workspace (Stage 4 / Phase 2 Pipeline)

This directory contains the Blender authoring workspace, canonical asset manifest, export/compression tooling, and reference boards per [`docs/asset-pipeline.md`](../docs/asset-pipeline.md) and [`3d-development/blender-modeling.md`](../3d-smart-campus-navigation-skills/3d-development/blender-modeling.md).

## Directory Structure
- `sources/` — Editable Blender `.blend` source files (keep versioned)
- `kits/` — Reusable modular facade kits, palm/vegetation models, and site furniture
- `textures/` — Source PBR maps, trim sheets, and texture atlases
- `exports/` — Raw versioned `.glb` exports and JSON QA reports from Blender
- `reference-boards/` — Per-building visual reference boards and known-unknown checklists
- `scripts/` — Automation & validation scripts
- `manifest.json` — Canonical runtime manifest mapping domain UUIDs to assets

## Workflow: Upgrading a Building from Blockout to Verified `.glb`
1. **Create Reference Board:** Copy `reference-boards/TEMPLATE-reference-board.md` and attach owner-supplied photos/measurements cataloged in [`docs/campus-evidence-register.md`](../docs/campus-evidence-register.md).
2. **Model in Blender 4.x:** Author in `sources/<entity-id>.blend` using Metric `1 unit = 1 meter`, separating `LOD0`, `LOD1`, and `PROXY_*` collections.
3. **Export Versioned GLB:**
   ```bash
   blender --background 3d-assets/sources/bldg-ref-01.blend \
     --python 3d-assets/scripts/blender_export_building.py -- \
     --entity-id bldg-ref-01 --version 0.2.0 --out 3d-assets/exports --apply-transforms
   ```
4. **Compress for Web Runtime (Meshopt/Draco + WebP/KTX2):**
   ```bash
   node 3d-assets/scripts/optimize-glb.mjs \
     --in 3d-assets/exports/bldg-ref-01.v0.2.0.glb \
     --out web-client/public/assets/models/bldg-ref-01.v0.2.0.glb \
     --compression meshopt --textures webp
   ```
5. **Update Manifest & Validate:** Update `3d-assets/manifest.json` (and mirror to `web-client/public/assets/manifest.json` or Phase 3 API) with `render_mode: "glb"`, immutable `runtime_file`, `file_size_bytes`, `confidence`, and `known_unknowns`, then validate:
   ```bash
   node 3d-assets/scripts/validate-manifest.mjs --check-files
   ```

Swapping or rolling back a `.glb` version requires **only a manifest update**—zero frontend application code changes.
