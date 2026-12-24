# Campus Evidence Register — Cor Jesu College, Inc.

- **Template Source:** [`documentation/campus-evidence-register-template.md`](../3d-smart-campus-navigation-skills/documentation/campus-evidence-register-template.md)
- **Last Updated:** 2026-12-24
- **Governance Rules:**
  - A photo supports visible appearance only; it does **not** prove exact dimensions or hidden interior layout.
  - An aerial/map reference supports approximate placement only; it does **not** prove room locations or safe walkable routes.
  - A floor plan supports layout only when its version and scale are documented.
  - `survey_verified` requires actual physical measurements or a reliable surveyed plan.
  - Never invent building names, floor counts, room numbers, entrances, or paths to fill register gaps.

---

## Summary Index

| Evidence ID | Entity Name | Entity Type | Source Type | Binary / Link in Repo? | Confidence | Public Display | Navigation Approved |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EV-001` | Cor Jesu College Campus Point Reference | `campus` / `path` | map | Pending raw URL (`6.7509844, 125.3520969` text only) | `provisional` | `yes` *(labeled provisional)* | `no` |
| `EV-002` | Norbert Building | `building` | photo + owner confirmation | **Yes** (4 archived photos in `docs/references/norbert-building/`) | `owner_confirmed` *(dimensions estimated)* | `yes` | `no` |
| `EV-003` | Unidentified Single-Storey Building (Ref 2) | `building` | photo | **No** (textual description in `SKILL.md` only) | `provisional` | `no` *(awaiting photo & name)* | `no` |

---

## Detailed Evidence Entries

### Entry `EV-001` — Campus Approximate Geographic Location

| Field | Value |
| :--- | :--- |
| **Entity ID** | `campus-cjc-main` *(provisional slug/ID)* |
| **Entity name** | Cor Jesu College, Inc. (Digos City, Davao del Sur, Philippines) |
| **Entity type** | campus |
| **Evidence source** | map |
| **Source file/reference** | Supplied Google Maps coordinate summary in `3d-smart-campus-navigation-skills/SKILL.md` (`6.7509844` lat, `125.3520969` lng). Raw Google Maps URL not yet archived in repo. |
| **Date captured** | Unknown (referenced during project initialization, 2026-12-24) |
| **Reviewer** | Pending owner review |
| **What the source supports** | General geographic location of Cor Jesu College, Inc. in Digos City, Davao del Sur for anchoring a provisional local coordinate origin. |
| **What remains unknown** | Official campus perimeter boundary GeoJSON, exact local origin landmark `(0,0,0)`, north-aligned site map, exact building footprints, gates, and verified pedestrian paths. |
| **Confidence** | `provisional` |
| **Approved for public display** | `yes` *(only when clearly labeled provisional in prototype)* |
| **Approved for navigation** | `no` |
| **Notes** | Must not be used to infer walkways, gates, or dimensions without owner-confirmed site map or on-site survey. |

---

### Entry `EV-002` — Norbert Building (4 Owner-Supplied Reference Photos)

| Field | Value |
| :--- | :--- |
| **Entity ID** | `bldg-norbert` |
| **Entity name** | Norbert Building (`NRB`) |
| **Entity type** | building |
| **Evidence source** | photo + owner confirmation |
| **Source file/reference** | `docs/references/norbert-building/norbert-01-aerial-courtyard.jpg`, `norbert-02-side-oblique.jpg`, `norbert-03-front-elevation.jpg`, `norbert-04-entrance-portal.jpg` |
| **Date captured** | Supplied by project owner on 2026-12-24 |
| **Reviewer** | Project owner (initial visual confirmation) |
| **What the source supports** | Official name ("Norbert Building"), symmetrical 5-storey U-shaped massing, 2-storey projecting front podium with bold crimson top fascia and dark slate-gray overhanging sloped roof, 3 upper open-corridor storeys (4 bays left & right of central red-framed glass core tower; 3 bays on each return wing), central crimson ACP entrance portal with gray louvers, glass atrium lobby, accessible ramp, right-side white covered veranda canopy, slatted roof parapet, red pitched roof, and front courtyard with paved axial plaza, curved left garden, right timber gazebo, and yellow-black safety bollards. |
| **What remains unknown** | Surveyed meter dimensions (currently visually proportioned estimates), rear exterior facade elevation, exact campus cardinal bearing, official floor numbering convention (`ADR-004`), internal floor plans, room codes, office directories, and verified navigation graph edges. |
| **Confidence** | `owner_confirmed` *(dimensions & placement remain estimated; not `survey_verified`)* |
| **Approved for public display** | `yes` |
| **Approved for navigation** | `no` *(awaiting verified outdoor/indoor graph edges in Phases 4–5)* |
| **Notes** | Full architectural breakdown recorded in `3d-assets/reference-boards/bldg-norbert.md`. |

---

### Entry `EV-003` — Long Single-Storey Building Visual Reference (Reference 2)

| Field | Value |
| :--- | :--- |
| **Entity ID** | `bldg-ref-02` *(provisional placeholder ID)* |
| **Entity name** | Unknown — Long single-storey light-colored building with red roof/trim |
| **Entity type** | building |
| **Evidence source** | photo *(textual summary only; image binary pending)* |
| **Source file/reference** | Described in `3d-smart-campus-navigation-skills/SKILL.md` & `3d-development/blender-modeling.md`. Actual photo file not yet present in workspace. |
| **Date captured** | Unknown |
| **Reviewer** | Pending owner review |
| **What the source supports** | High-level visual direction: long single-storey light-colored exterior, red roof/trim, classroom-style windows, landscaped planting, palm trees, and an adjacent paved walkway. |
| **What remains unknown** | Official building name & code, exact length/width/height, number of classroom bays, relative position to `bldg-ref-01`, all entrance coordinates, room codes/assignments, and whether the adjacent walkway connects to verified campus paths. |
| **Confidence** | `provisional` |
| **Approved for public display** | `no` *(prototype blockout only once photo binary and owner confirmation are added)* |
| **Approved for navigation** | `no` |
| **Notes** | Store original photo file under `docs/references/` and link filename here once supplied by owner. |

---

## Template for New Evidence Entries
Copy this block for every new building, floor, room, facility, entrance, or path verified by the owner:

```markdown
### Entry `EV-XXX` — [Entity Display Title]

| Field | Value |
| :--- | :--- |
| **Entity ID** | |
| **Entity name** | |
| **Entity type** | building / floor / room / facility / entrance / path |
| **Evidence source** | photo / floor plan / measurement / owner confirmation / map |
| **Source file/reference** | |
| **Date captured** | |
| **Reviewer** | |
| **What the source supports** | |
| **What remains unknown** | |
| **Confidence** | provisional / owner_confirmed / survey_verified |
| **Approved for public display** | yes / no |
| **Approved for navigation** | yes / no |
| **Notes** | |
```
