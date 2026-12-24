# Navigation Graph Specification

## Coordinate model
Use local campus coordinates in meters for graph geometry. Store the transform to WGS84 separately. Recommended axes: X east, Y up, Z north. Document origin and conversion source.

## Node types
- outdoor_junction
- entrance
- corridor_junction
- room_access
- stair_bottom / stair_top
- ramp_bottom / ramp_top
- elevator_lobby
- destination

## Edge types
- walkway
- corridor
- doorway
- stairs
- ramp
- elevator
- crossing

## Required edge properties
- id
- from_node_id
- to_node_id
- distance_m
- edge_type
- directionality
- accessible (true / false / unknown)
- access_rules
- confidence
- status

## Route response
Return route ID/version, ordered node IDs, ordered edge IDs, local-coordinate polyline, distance, instructions, floor transitions, warnings, and confidence summary.

## Validation checklist
- Edge geometry matches a real traversable path.
- No edge crosses walls or restricted areas.
- Connectors join the correct floors.
- Distance is measured or clearly estimated.
- Accessible route claims are verified.
- Graph version changes when nodes/edges change.
