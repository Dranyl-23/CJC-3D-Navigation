# Testing and QA

## Test layers
- Unit: data transforms, coordinate conversion, route algorithm, validation.
- Integration: API resources, permissions, publication workflow, graph persistence.
- End-to-end: search, select building, select destination, request route, read instructions.
- Visual: scene loading, camera transitions, responsive overlays, labels.
- Accessibility: keyboard flow, focus order, contrast, reduced motion.
- Performance: initial load, asset load, memory, frame rate, mobile fallback.
- Security: authorization, validation, upload handling, rate limits, dependency checks.

## Critical acceptance scenarios
1. Search returns only valid published destinations.
2. Selecting a building focuses the camera and opens correct metadata.
3. Selecting a room shows the correct building and floor.
4. A route is displayed only if the graph contains a valid path.
5. Floor changes use configured connectors.
6. A disconnected destination returns a clear no-route state.
7. Admin edits are permission-checked and audited.
8. Mobile users can search and obtain textual route instructions.
9. Provisional campus data is visibly distinguished from verified data.
10. A failed asset load does not crash search or text navigation.

## Reporting
Record test environment, browser/device, steps, expected result, actual result, evidence, severity, and status. Do not report a pass without execution.
