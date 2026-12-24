# Outdoor Navigation

## Campus graph
Build a walkable graph from verified paths, sidewalks, entrances, ramps, and crossings. Do not route directly through building footprints, planted areas, or restricted zones.

## Origin handling
Initial version: user chooses a known campus landmark, entrance, building, or map point. GPS can be an optional outdoor origin if browser permission is granted and accuracy is adequate. Explain when location is unavailable or imprecise.

## Route output
Return:
- ordered node/edge IDs
- route polyline in local 3D coordinates
- distance estimate based on configured edge lengths
- step-by-step instructions
- accessibility notes where verified
- floor/building transitions where applicable

## Validation
Walk each published route physically with a campus representative. Record date, reviewer, and exceptions. Never label an unwalked route as verified.
