# Campus Data Dictionary

## Building
A physical campus structure. Required: stable ID, name, campus ID, status, confidence. Optional: code, description, footprint, model asset, entrances.

## Floor
A level within a building. Required: stable ID, building ID, level index, display name, confidence. Floor numbering must follow owner-confirmed conventions.

## Room
A named or numbered space on a floor. Required: stable ID, floor ID, name or room code, category, confidence. Include public/staff-only access metadata where relevant.

## Facility
A service or destination such as library, clinic, laboratory, office, or student service. May be linked to a room, floor, and building.

## Entrance
A verified access point connecting outdoor paths to a building or indoor graph.

## Path node and edge
A node is a walkable decision point. An edge is a traversable connection. Both require confidence and publication status. Edges must include distance and access constraints when known.

## Confidence vocabulary
- `provisional`: approximate or incomplete; not verified on site.
- `owner_confirmed`: explicitly confirmed by an authorized campus representative.
- `survey_verified`: supported by measurements, current plans, or documented on-site validation.

## Publication vocabulary
- `draft`: private editing.
- `in_review`: awaiting approval.
- `published`: visible to public users.
- `archived`: retained but not active.
