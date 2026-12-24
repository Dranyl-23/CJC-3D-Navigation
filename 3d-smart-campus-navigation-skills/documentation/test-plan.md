# Test Plan

## Test matrix
- Desktop: Chrome, Edge, Firefox, Safari where available.
- Mobile: Android Chrome and iOS Safari where available.
- Hardware: low/mid/high capability.
- Network: normal, throttled, offline/failed asset request.

## Test suites
1. Search and entity resolution.
2. Building selection and camera focus.
3. Floor and room browsing.
4. Outdoor route calculation.
5. Indoor route calculation and floor transitions.
6. Permissions and admin content workflow.
7. Asset loading and fallback behavior.
8. Responsive and accessibility behavior.
9. Security and upload validation.
10. Performance and memory.

## Release gate
No critical/high severity defect open. All navigation paths in the release scope have documented validation. Backup and rollback are tested. No provisional route is represented as verified.
