# Owner Intake Checklist — Phase 0 Discovery

Use this checklist to collect the missing Cor Jesu College campus facts, reference files, and operational decisions required to exit Phase 0 cleanly and unlock verified modeling (Phase 2) and routing (Phases 4–5).

---

## 1. Visual & Spatial Reference Files (Needed for Phase 1–2)
- [ ] Upload the binary photo files for **Reference 1** (`EV-002`: multi-storey white/gray building with red roof/courtyard) and **Reference 2** (`EV-003`: long single-storey building with red roof/trim and palms) with capture dates if known.
- [ ] Provide the full Google Maps URL and/or campus site plan (PDF, CAD, image with scale bar, or GeoJSON boundary).
- [ ] Identify a physical landmark to serve as the local 3D world origin `(0, 0, 0)` (or confirm using the approximate centroid `6.7509844, 125.3520969` provisionally).
- [ ] Supply additional exterior photos (front, back, left, right, main entrances) for each priority building to be modeled in Phase 2.

## 2. Initial Building & Facility Inventory (Needed to Exit Phase 0)
- [ ] Confirm official names and short codes/aliases for `EV-002` and `EV-003`.
- [ ] Provide the priority list of campus buildings to include in the initial release (official name, code, storey count, approximate or measured dimensions if known).
- [ ] Confirm CJC's official **floor numbering convention** (e.g., `Ground Floor = 0, 2nd Floor = 1` vs. `1st Floor = 1, 2nd Floor = 2`) for `ADR-004`.
- [ ] Provide official Cor Jesu College branding references (official red accent hex value, logo file, typography preferences if any).

## 3. Navigation & Indoor Data (Needed Before Phases 4–5)
- [ ] Confirm campus gates, building entrances, and verified walkable outdoor paths (marking restricted lawns, locked gates, or closed zones).
- [ ] Confirm which entrances, ramps, pathways, and elevators are genuinely step-free / wheelchair-accessible.
- [ ] Provide dated, scaled floor plans and official room/facility directories (room codes, names, categories, opening hours, contact info, public vs. staff-only rules) for buildings entering Phase 5.
- [ ] Designate campus representative(s) responsible for on-site walk verification of outdoor and indoor routes prior to publication.

## 4. Technical & Operational Preferences (Needed Before Phase 3 / Phase 6)
- [ ] Confirm Admin RBAC role model (recommended default in `ADR-005`: `SuperAdmin`, `Reviewer`, `Editor`) and whether standard Sanctum login or institutional SSO is required.
- [ ] Confirm target staging/production hosting environment, domain name, and S3-compatible object storage / CDN provider (`ADR-006`).
- [ ] Confirm baseline target mobile device and network profile for Phase 6 performance testing (default recommendation: mid-range Android Chrome over throttled 4G).
- [ ] Confirm whether Phase 1 prototype may proceed using clearly badged `provisional` placeholder massing while the above site data is being gathered.
