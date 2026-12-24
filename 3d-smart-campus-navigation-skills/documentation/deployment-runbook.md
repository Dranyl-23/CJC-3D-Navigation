# Deployment Runbook

## Environments
Maintain separate local, staging, and production environments. Never use production data for local test fixtures without authorization and sanitization.

## Configuration
- Frontend public API base URL.
- Laravel application key and environment secrets.
- MySQL credentials.
- Asset storage credentials.
- CORS allowlist.
- HTTPS and secure cookie settings.
- Logging, monitoring, and backup configuration.

## Release steps
1. Run tests, lint, type checks, and production build.
2. Review migrations and backup production database.
3. Deploy backend and run migrations.
4. Publish/version frontend and 3D assets.
5. Run smoke tests for search, building details, and route endpoints.
6. Verify access control and HTTPS.
7. Monitor logs and error rates.
8. Keep rollback artifacts available.

## Recovery
Document database restore steps, asset rollback, frontend rollback, and incident contacts. Perform periodic restore drills.
