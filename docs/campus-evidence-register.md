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
| `EV-002` | Norbert Building (incl. Rear Gate 6) | `building` | photo + owner confirmation | **Yes** (5 archived photos in `docs/references/norbert-building/`) | `owner_confirmed` *(dimensions estimated)* | `yes` | `no` |
| `EV-003` | Unidentified Single-Storey Building (Ref 2) | `building` | photo | **No** (textual description in `SKILL.md` only) | `provisional` | `no` *(awaiting photo & name)* | `no` |
| `EV-004` | Partial Campus Aerial Layout (Norbert Front Zone, DTVET, Covered Court, Octagonal Pavilion) | `campus` / `building` | photo (drone aerial) | **Yes** (2 archived photos in `docs/references/campus-aerial/`) | `owner_confirmed` *(relative layout visible; building names & surveyed dims pending)* | `yes` *(labeled provisional where unnamed)* | `no` |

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

### Entry `EV-002` — Norbert Building (5 Owner-Supplied Reference Photos)

| Field | Value |
| :--- | :--- |
| **Entity ID** | `bldg-norbert` |
| **Entity name** | Norbert Building (`NRB`) |
| **Entity type** | building |
| **Evidence source** | photo + owner confirmation |
| **Source file/reference** | `docs/references/norbert-building/norbert-01-aerial-courtyard.jpg`, `norbert-02-side-oblique.jpg`, `norbert-03-front-elevation.jpg`, `norbert-04-entrance-portal.jpg`, `norbert-05-rear-gate6.webp` |
| **Date captured** | Supplied by project owner on 2026-12-24 |
| **Reviewer** | Project owner (initial visual confirmation) |
| **What the source supports** | Official name ("Norbert Building"), symmetrical 5-storey U-shaped massing, 2-storey projecting front podium with bold crimson top fascia and dark slate-gray overhanging sloped roof, 3 upper open-corridor storeys, central crimson-framed glass core tower with penthouse, grand front crimson ACP entrance portal with gray louvers and accessible ramp, right-side covered veranda canopy, front courtyard with paved axial plaza, timber gazebo and yellow-black bollards, PLUS full 5-storey rear elevation with projecting horizontal concrete sunshades, full-height dark-gray steel louver sunscreen bays, central crimson rear portal & glass bay, overhanging white top slab, black steel perimeter fence, and centered **Gate 6** rear entrance. |
| **What remains unknown** | Surveyed meter dimensions (currently visually proportioned estimates), exact campus cardinal bearing, official floor numbering convention (`ADR-004`), internal floor plans, room codes, office directories, and verified navigation graph edges. |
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

### Entry `EV-004` — Partial Campus Aerial Layout (2 Drone Photos)

| Field | Value |
| :--- | :--- |
| **Entity ID** | `campus-cjc-central-zone` |
| **Entity name** | Cor Jesu College — Norbert Building & Surrounding Central Campus Cluster |
| **Entity type** | campus / building |
| **Evidence source** | photo (drone aerial oblique) |
| **Source file/reference** | `docs/references/campus-aerial/cjc-aerial-01-front-corridor.jpg`, `cjc-aerial-02-east-oblique.jpg` |
| **Date captured** | Supplied by project owner on 2026-12-24 |
| **Reviewer** | Pending owner name confirmation for surrounding structures |
| **What the source supports** | Exact relative spatial layout in front of and beside the Norbert Building: front courtyard drive lane, connected continuous solar-roofed **Computer Laboratory** (`CLAB`, owner-confirmed facing the basketball court with an east entrance/exit passageway opening onto the central campus drive) running east-west along the north edge of the court and joining flush to the east gabled solar annex, silver barrel-vaulted covered basketball/multi-purpose court (with colorful court floor & end-wall panels), adjacent solar-roofed gabled annex, large octagonal/multi-sided crimson-roofed pavilion/gym in foreground with red perimeter columns and roof mast, `DTVET` red-roofed solar-paneled building on the right (east) side of the central drive, adjacent flat-roofed white/red-fascia solar building, long linear solar-covered crimson-roofed wing extending along the east-front side, orange/terracotta hipped-roof solar building in the southeast foreground, dense tropical tree corridors along the left (west) and campus perimeter, and exposed zigzag exterior stairwells on both front wing corners of the Norbert Building. |
| **What remains unknown** | Official CJC names for the octagonal crimson pavilion, barrel-vaulted covered court, solar annex, flat-roofed white/red building, long solar wing, and terracotta-roofed building; exact surveyed meter dimensions; exact compass north rotation; indoor floor plans; and verified walkable navigation edges. |
| **Confidence** | `provisional` *(spatial relationships visually confirmed; official names & surveyed coordinates pending)* |
| **Approved for public display** | `yes` *(unnamed structures must carry `provisional` labels)* |
| **Approved for navigation** | `no` |
| **Notes** | Aerial photos are approximate spatial guidance only per `3d-development/environment-design.md` — never infer verified walkways or entrances solely from aerial photos without owner confirmation. |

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
