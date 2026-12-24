# ADR-006: 3D Asset Hosting, Compression & Caching Strategy

- **Status:** `Proposed (Pending Hosting Selection)`
- **Date:** 2026-12-24
- **Drivers:** [`documentation/asset-pipeline.md`](../../3d-smart-campus-navigation-skills/documentation/asset-pipeline.md), [`quality/performance.md`](../../3d-smart-campus-navigation-skills/quality/performance.md), [`engineering/backend-engineering.md`](../../3d-smart-campus-navigation-skills/engineering/backend-engineering.md)

## Context
3D `.glb` models and textures are the heaviest payloads in the application. Serving them directly from the Laravel application server creates bandwidth bottlenecks and security risks if uploads sit in executable web roots.

## Decision
1. **Storage Separation:** Store validated runtime `.glb` files, textures, and media assets in **S3-compatible object storage** (e.g., Cloudflare R2 or AWS S3; local MinIO/storage disk in local development only), never inside an executable web root.
2. **Immutable Versioning & Caching:** Every published export gets an immutable versioned filename (e.g., `<asset-id>.v<semver>.glb` or content-hash suffix) served through an HTTPS CDN with long-lived `Cache-Control: public, max-age=31536000, immutable`.
3. **Manifest Indirection:** The runtime asset manifest served by the API points domain entity UUIDs to active immutable URLs. Rollback consists of switching the manifest pointer back to the previous retained version.
4. **Compression & Splitting:** Separate lightweight campus overview exterior assets from per-floor lazy-loaded interior `.glb` bundles; compress geometry with Meshopt/Draco and textures with KTX2/Basis Universal where supported.

## Consequences
- **Positive:** Instant rollback without CDN purge races; zero stale browser cache bugs on asset updates; fast mobile initial load.
- **Open Action:** Owner to select the target S3-compatible object storage and CDN provider before staging deployment.
