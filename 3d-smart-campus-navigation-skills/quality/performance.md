# Performance Engineering

## Goals
Set measurable budgets after a baseline prototype. Suggested initial targets:
- First meaningful UI visible quickly on a typical mobile connection.
- Load only overview assets initially; defer interiors.
- Keep interaction responsive on mid-range phones.
- Avoid large monolithic GLB files and uncompressed textures.
- Provide a 2D/text fallback if WebGL is unavailable.

## Techniques
- GLB compression and texture compression.
- LOD and instancing.
- Lazy loading and asset streaming.
- CDN/object storage caching with versioned filenames.
- API pagination and caching for published content.
- Debounced search with server-side limits.
- Avoid unnecessary React re-renders and repeated scene reconstruction.
- Dispose unused GPU resources.

## Measurement
Track bundle size, initial asset bytes, GLB sizes, texture memory, draw calls, triangles, FPS/frame time, API latency, and route calculation time. Measure on representative low/mid/high devices. Never claim a performance target was met without measurement.
