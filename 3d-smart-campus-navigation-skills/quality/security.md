# Security Engineering

## Threat model
Consider unauthorized content edits, privilege escalation, malicious uploads, injection, credential abuse, API scraping, exposed secrets, dependency vulnerabilities, and tampered 3D asset URLs.

## Controls
- Authentication and least-privilege role-based authorization.
- Server-side validation and authorization on every mutation.
- CSRF protection where cookie/session auth is used.
- Rate limits and abuse monitoring.
- Safe upload validation and storage.
- Content Security Policy and secure headers.
- HTTPS and secure cookie configuration.
- Secrets outside source control and frontend bundles.
- Dependency scanning and timely patching.
- Database backups and restore drills.
- Audit trails for administrative changes.

## Privacy
Do not collect precise user location unless necessary and clearly explained. Request browser geolocation only after user action. Do not retain location history by default. Provide a manual start-point option.
