# Backend Engineering — Laravel

## Responsibilities
- Manage campus content and publication lifecycle.
- Expose public read APIs for published campus data.
- Provide authenticated admin APIs for editing.
- Validate and authorize every mutation.
- Maintain audit logs for content and navigation changes.
- Serve route calculation inputs/outputs or coordinate a dedicated routing service.

## Security
- Use Laravel validation Form Requests.
- Use policies/gates for every admin resource.
- Apply authentication appropriate to deployment (session/Sanctum/token strategy).
- Rate-limit authentication, search, and route endpoints.
- Restrict upload MIME types, size, dimensions, and file storage paths.
- Never trust client-provided ownership, role, or publication status.
- Avoid mass assignment; define fillable/guarded fields carefully.
- Use parameterized queries / Eloquent; never concatenate raw SQL from user input.
- Keep secrets in environment variables or secret management.

## Content workflow
Recommended states: `draft`, `in_review`, `published`, `archived`.
Recommended confidence values: `provisional`, `owner_confirmed`, `survey_verified`.
Do not conflate publication with factual confidence. A provisional object may be published for an explicitly labeled prototype, but production navigation should require validated geometry and graph data.

## API examples
- `GET /api/v1/campuses/{slug}/map`
- `GET /api/v1/buildings?campus={slug}`
- `GET /api/v1/buildings/{id}`
- `GET /api/v1/buildings/{id}/floors`
- `GET /api/v1/search?q=library`
- `POST /api/v1/routes`
- `POST /api/v1/admin/buildings`
- `PATCH /api/v1/admin/buildings/{id}`
- `POST /api/v1/admin/assets`

## Upload pipeline
Validate file type and size, generate a safe server-side name, scan where infrastructure supports it, store outside executable web roots or in object storage, record checksum and provenance, and serve through controlled URLs. Do not accept arbitrary remote URLs as trusted asset paths.
