# ADR-005: Authentication, RBAC & Admin Strategy

- **Status:** `Proposed (Pending Owner Confirmation)`
- **Date:** 2026-12-24
- **Drivers:** [`engineering/backend-engineering.md`](../../3d-smart-campus-navigation-skills/engineering/backend-engineering.md), [`quality/security.md`](../../3d-smart-campus-navigation-skills/quality/security.md)

## Context
Public campus visitors must browse and navigate without authentication, while campus administrators require secure, audited tools to manage buildings, rooms, 3D uploads, and routing graph publication.

## Decision
1. **Authentication:** Use **Laravel Sanctum** cookie-based SPA authentication with `HttpOnly`, `Secure`, `SameSite=Lax` cookies and CSRF protection for the browser admin interface (with optional SSO adapter if requested later by CJC IT).
2. **Least-Privilege RBAC Roles:**
   - `Editor` — Create/update `draft` records and upload candidate assets; cannot publish directly or modify live routing graphs.
   - `Reviewer` — Review `in_review` entries, update `confidence` levels (`owner_confirmed` / `survey_verified`), confirm and publish content and graph changes.
   - `SuperAdmin` — Full system administration, role management, and audit log inspection.
3. **Authorization & Auditing:** Every admin endpoint uses Laravel Policies/Gates and records an immutable `AuditLog` (`actor_id`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, `created_at`).

## Consequences
- **Positive:** Zero exposed long-lived bearer tokens in `localStorage`; strong separation of drafting vs. publishing duties; complete accountability for navigation-critical edits.
- **Open Action:** Owner to confirm role structure and whether institutional SSO is needed for Phase 3.
