# Three.js Engineering

## Runtime requirements
- Load GLB/glTF assets with a managed loading pipeline.
- Use a scene graph with clear groups for terrain, buildings, vegetation, paths, labels, and navigation overlays.
- Keep campus metadata outside mesh names; map mesh/object IDs to stable domain IDs.
- Implement raycasting for selectable entities, with a non-3D accessible selection list.
- Use physically plausible lighting and restrained post-processing; prioritize clarity and frame rate.
- Provide camera presets: overview, building focus, floor view, route view.
- Support orbit/pan/zoom with sensible limits and a reset-view action.

## Performance
- Compress geometry with meshopt or Draco where appropriate.
- Use KTX2/Basis texture compression where supported.
- Use instancing for repeated trees, lamps, benches, and similar assets.
- Use LOD for distant buildings and foliage.
- Lazy-load detailed interior assets only after a building/floor is opened.
- Dispose geometries, materials, textures, and render targets when assets are unloaded.
- Avoid excessive real-time shadows and expensive post-processing on mobile.
- Monitor draw calls, triangles, texture memory, and frame time.

## Coordinate and asset rules
- Use meters and a documented world origin.
- Ensure Blender exports have correct scale, orientation, pivots, and transforms.
- Apply transforms before export when appropriate.
- Use stable asset IDs and a manifest mapping domain IDs to asset URLs.
- Do not use fragile object-name parsing as the only entity mapping.

## Quality
Test on integrated graphics and mobile hardware. If the scene becomes slow, reduce detail, shadow quality, draw calls, and texture resolution before removing core navigation functionality.
