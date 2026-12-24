# Deployment Runbook — Cor Jesu College 3D Smart Campus Navigation

- **Governance Standard:** [`documentation/deployment-runbook.md`](../3d-smart-campus-navigation-skills/documentation/deployment-runbook.md), [`quality/security.md`](../3d-smart-campus-navigation-skills/quality/security.md)
- **Status:** `draft` (Phase 0 baseline; finalized with provider-specific commands before Phase 6 staging/production launch)

---

## 1. Environments
Maintain three strictly isolated environments:
- **Local:** Developer machine (`localhost` Vite dev server, local Laravel API, local MySQL 8, local/MinIO asset storage). Uses clearly labeled demo fixtures only—never unsanitized production data.
- **Staging:** Production-mirrored HTTPS environment for QA, UAT, performance testing, and restore drills.
- **Production:** Public HTTPS deployment serving Cor Jesu College students, visitors, faculty, and staff.

---

## 2. Required Configuration & Secrets
All secrets remain outside Git and outside frontend client bundles:
- **Frontend (Public Build Vars Only):** `VITE_API_BASE_URL`, `VITE_ASSET_CDN_BASE_URL`, `VITE_APP_ENV`.
- **Backend (Server Env / Secret Manager):**
  - `APP_KEY`, `APP_ENV`, `APP_DEBUG=false`, `APP_URL`
  - MySQL credentials (`DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, TLS config)
  - S3-compatible object storage credentials (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, bucket, endpoint)
  - CORS allowlist (`CORS_ALLOWED_ORIGINS`), Sanctum stateful domains, `SESSION_SECURE_COOKIE=true`, `SESSION_HTTP_ONLY=true`
  - Logging, error monitoring, rate-limit store, and automated backup credentials.

---

## 3. Release Procedure
1. **Pre-Flight Verification:** Run automated unit, integration, E2E, lint, type-check, dependency audit (`npm audit` / `composer audit`), and production frontend build. Confirm zero critical/high defects.
2. **Database Backup & Migration Review:** Inspect all pending Laravel migrations for reversibility and lock safety; take a timestamped verified backup of the production MySQL database before applying changes.
3. **Backend Deployment:** Deploy Laravel release artifact, run `php artisan migrate --force`, rebuild framework caches (`config:cache`, `route:cache`), and clear stale public API caches.
4. **Asset & Frontend Publish:** Upload new immutable versioned `.glb`/media assets to object storage first, update asset manifest pointer, and deploy the versioned static frontend bundle to CDN.
5. **Post-Deploy Smoke Tests:**
   - Health endpoint (`GET /api/v1/health`) returns `200 OK`.
   - Public campus map, building detail, and search endpoints return expected published data (zero drafts leaked).
   - Valid route request returns verified polyline + instructions; disconnected test case returns explicit no-route error.
   - Asset manifest resolves valid HTTPS `.glb` URLs cleanly.
6. **Security & HTTPS Verification:** Confirm HTTPS enforcement, valid TLS certificate, CSP/security headers, CORS allowlist, and `401`/`403` protection on admin endpoints.
7. **Observation:** Monitor structured application logs, error rates, API latency, and CDN asset load metrics.
8. **Rollback Readiness:** Keep previous backend release artifact, frontend bundle, prior `.glb` asset versions, and pre-release database snapshot retained.

---

## 4. Recovery & Rollback Procedures
- **Frontend Rollback:** Repoint CDN/static hosting to previous verified release build.
- **3D Asset Rollback:** Revert asset manifest pointer to the previously retained immutable `.glb` version URL (no file re-upload required).
- **Backend / Database Rollback:** Redeploy previous API release; run `php artisan migrate:rollback` only if schema changes are safely reversible, otherwise restore the pre-release MySQL snapshot per documented DBA procedure.
- **Restore Drills:** Perform periodic backup restoration tests in staging and record timestamp, duration, and verification outcome.
- **Incident Contacts:** *(To be filled with Cor Jesu College IT / Project Owner contacts prior to Phase 6.)*
