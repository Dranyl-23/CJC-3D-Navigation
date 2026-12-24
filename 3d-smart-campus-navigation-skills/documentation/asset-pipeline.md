# 3D Asset Pipeline

## Source of truth
Keep editable `.blend` source files in version control or managed asset storage. Export optimized `.glb` files for runtime.

## Asset manifest fields
- asset_id
- entity_id
- source_file
- runtime_file
- version
- dimensions
- coordinate_system
- confidence
- source_references
- lod_levels
- texture_formats
- file_size_bytes
- reviewed_by
- reviewed_at

## Export checklist
- Correct real-world scale or documented approximation.
- Correct orientation and origin.
- Applied transforms where appropriate.
- Clean normals and UVs.
- No missing textures.
- Reasonable mesh/material count.
- Stable object/entity mapping.
- GLB opens in a validation viewer and target browser.
- Mobile performance checked.

## Updating an asset
Use versioned filenames or immutable asset URLs. Update the manifest and cache version. Keep the previous asset available for rollback until the new one is validated.
