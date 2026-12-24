# Laravel REST API Service — Cor Jesu College 3D Smart Campus

Implemented in **Phase 3** using **Laravel 13**, **Laravel Sanctum 4**, and normalized **MySQL 8+ / SQLite-compatible migrations**, governed by [`3d-smart-campus-navigation-skills/engineering/backend-engineering.md`](../3d-smart-campus-navigation-skills/engineering/backend-engineering.md) and [`docs/openapi.yaml`](../docs/openapi.yaml).

## Implemented Capabilities

- **Public Read API (`/api/v1/*`)**:
  - `GET /api/v1/health`
  - `GET /api/v1/campuses/{slug}/map` (cached, invalidated on admin publish/update)
  - `GET /api/v1/buildings?campus={slug}` & `GET /api/v1/buildings/{id}`
  - `GET /api/v1/buildings/{id}/floors`
  - `GET /api/v1/search?q=...` (rate-limited `60/min`; searches published buildings, aliases, public rooms, and facilities)
  - `GET /api/v1/assets/manifest` & `GET /api/v1/assets/{id}/file` (controlled non-executable stream with `ETag` & `nosniff`)
- **Validated Graph Routing API**:
  - `POST /api/v1/routes` (rate-limited `30/min`; server-side A* pathfinding over local campus meters, strict `allow_provisional_preview` safety gate, `step_free` accessibility enforcement, `STALE_GRAPH_VERSION` checks, zero straight-line fallbacks).
- **Sanctum Auth & Least-Privilege RBAC**:
  - `POST /api/v1/auth/login` (`10/min`), `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`.
  - Roles: `super_admin`, `reviewer`, `editor`, `viewer`.
  - `editor` users can author `draft`/`in_review` records and upload draft assets, but are blocked (`403`) from directly publishing, archiving, or promoting records to `survey_verified`.
- **Admin CRUD, Route-Impact Confirmation & Immutable Audit Trail (`/api/v1/admin/*`)**:
  - Full paginated CRUD for `buildings`, `floors`, `rooms`, `facilities`, `entrances`, `path-nodes`, `path-edges`, and `assets`, plus read-only `graph-versions` and `audit-logs`.
  - Route-affecting mutations on published `entrances`, `path-nodes`, or `path-edges` require `confirm_route_impact: true` (`422` otherwise) and atomically bump `graph_versions`.
  - Every mutation writes an immutable `AuditLog` snapshot (`actor_id`, `before_json`, `after_json`, `ip_address`).
- **Hardened Upload Pipeline (`POST /api/v1/admin/assets`)**:
  - Rejects remote URL fields, validates extension + binary magic bytes (`.glb`, `.png`, `.webp`, `.jpg`, `.jpeg`, `.ktx2`, `.pdf`), enforces size limits, stores outside `public/` under random UUID filenames, and records SHA-256 checksums.

## Local Setup

```bash
cd api
cp .env.example .env
php artisan key:generate
```

### Database Configuration
- **MySQL 8+ (Staging / Production / Local MySQL):** Create database `cjc_campus_nav`, set `DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=cjc_campus_nav`, `DB_USERNAME=root`, and your `DB_PASSWORD` in `api/.env`, then run:
  ```bash
  php artisan migrate --seed
  ```
- **SQLite (Zero-Credential Dev / Automated Tests):** Set `DB_CONNECTION=sqlite` in `api/.env` (or rely on `phpunit.xml` `:memory:` for tests), ensure `database/database.sqlite` exists, and run `php artisan migrate --seed`.

## Running & Testing

```bash
# Start local API server
php artisan serve --host=127.0.0.1 --port=8000

# Run full automated PHPUnit suite (18 tests, 114+ assertions)
php vendor/bin/phpunit

# Check Laravel Pint code style
php vendor/bin/pint --test
```
