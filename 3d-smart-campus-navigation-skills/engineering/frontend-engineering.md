# Frontend Engineering

## Experience principles
- Map-first: the 3D scene is the main canvas.
- Minimal chrome: controls should be discoverable but not obscure buildings.
- Responsive: desktop gets expanded controls; mobile gets compact bottom sheets and touch-friendly controls.
- Progressive disclosure: show essential details first; reveal floor, room, and facility details on demand.
- Clear system state: loading, selected, searching, route preview, navigating, unavailable, and error states.

## Suggested screen layout
- Top: campus identity, destination search, account/admin entry where applicable.
- Left desktop panel: categories, search results, selected destination details.
- Main: 3D campus scene.
- Right/overlay controls: zoom, reset view, compass, layer toggles.
- Bottom route panel: origin, destination, distance, route steps, floor transitions.
- Mobile: full-screen scene with top search and bottom sheet; do not force a desktop sidebar onto mobile.

## Interaction requirements
- Search supports names, aliases, room codes, building names, and facility categories.
- Search results identify building and floor where applicable.
- Selecting a result highlights the entity and moves the camera smoothly.
- Escape closes transient panels and clears focus appropriately.
- Keyboard users can search and select results without using the 3D canvas.
- Every 3D-only action must have an accessible UI equivalent.

## Motion
Use restrained transitions. Camera fly-to should be interruptible and should not cause disorientation. Respect `prefers-reduced-motion`. Never use animation as the only way to communicate status.

## State management
Keep domain state separate from rendering state. Persist only appropriate preferences (e.g. selected layer or theme), not sensitive user location. Avoid duplicated sources of truth for selected building, floor, and destination.

## UI quality gate
Reject generic dashboard patterns that compete with the map. Use consistent spacing, typography, contrast, focus states, loading skeletons, empty states, and clear labels. Validate at common desktop, tablet, and mobile widths.
