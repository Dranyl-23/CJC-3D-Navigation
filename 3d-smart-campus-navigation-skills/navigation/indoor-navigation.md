# Indoor Navigation

## Requirements
- Destination lookup by room code, room name, office, department, or facility.
- Floor selection and floor context.
- Route from a known entrance or configured indoor start point.
- Floor transition instructions through verified stairs, ramps, or elevators.
- Text instructions in addition to 3D route visualization.

## Indoor graph
Represent corridors, junctions, doorways, accessible connectors, and destination entrances as nodes/edges. A room destination should connect to a graph node representing its public entrance, not to an arbitrary point inside the room.

## Positioning limitation
Without a positioning system, the user must select a starting point or scan a known QR code. Do not display a live blue-dot location based on guesswork. QR-based positioning can be a later feature; BLE/UWB/Wi-Fi positioning requires hardware evaluation and field testing.

## Safety and access
Mark restricted areas and staff-only rooms. Routes must not cross walls, closed areas, or inaccessible stairs. Accessibility attributes must be based on verified information.
