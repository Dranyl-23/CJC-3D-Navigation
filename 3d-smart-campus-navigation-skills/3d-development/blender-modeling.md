# Blender Modeling

## Modeling objective
Create recognizable, efficient, maintainable campus assets based on evidence. The first available reference shows a multi-storey white/gray building with red accents and roof; the second shows a long single-storey light building with red trim/roof, windows, walkway, palms, and landscaping. These are visual references, not dimensioned architectural plans.

## Workflow
1. Create a reference board per building using owner-provided images.
2. Record what is known and unknown: storey count, facade, roof, openings, footprint, orientation, and surrounding features.
3. Build a blockout first. Keep proportions adjustable.
4. Add modular facade components: windows, doors, columns, railings, roof sections, stairs, and trim.
5. Use reusable materials and geometry for repeated elements.
6. Create simplified collision/navigation proxy meshes separately from render meshes.
7. Add LOD variants where useful.
8. Name objects consistently and attach stable IDs through a manifest.
9. Apply transforms, check normals, UVs, scale, and pivots.
10. Export GLB and validate in the browser.

## Modeling standards
- Prefer modular assets over one giant uneditable mesh.
- Keep topology appropriate to visible detail; avoid hidden geometry.
- Use texture atlases or trim sheets for repeated facade details.
- Use physically based materials with restrained roughness/metalness.
- Avoid excessive realism effects that make wayfinding labels hard to read.
- Keep source `.blend` files and exported `.glb` files versioned.

## Accuracy labels
Every building asset must have metadata:
- `confidence`: provisional / owner_confirmed / survey_verified
- `sources`: list of reference asset IDs
- `known_unknowns`: unresolved details
- `last_reviewed_at`
Do not claim survey accuracy without actual measurements or plans.
