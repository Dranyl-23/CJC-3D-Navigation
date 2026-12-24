# Database Schema & Controlled Seeds (Phase 3)

Aligned with [`docs/campus-data-dictionary.md`](../docs/campus-data-dictionary.md), [`3d-smart-campus-navigation-skills/engineering/database-design.md`](../3d-smart-campus-navigation-skills/engineering/database-design.md), and the executable Laravel migrations in [`api/database/migrations/`](../api/database/migrations/).

## Contents

- [`schema.mysql.sql`](schema.mysql.sql) — Reference MySQL 8+ DDL (`InnoDB`, `utf8mb4_unicode_ci`) mirroring all Laravel migrations, foreign keys, unique constraints, and composite indexes.
- Executable reversible migrations: [`api/database/migrations/`](../api/database/migrations/).
- Controlled seeders: [`api/database/seeders/RolesAndAdminSeeder.php`](../api/database/seeders/RolesAndAdminSeeder.php) and [`api/database/seeders/CorJesuCampusSeeder.php`](../api/database/seeders/CorJesuCampusSeeder.php).

## Data Governance Rules Enforced

1. **Decoupled Status vs. Confidence:** Every domain entity tracks `status` (`draft`, `in_review`, `published`, `archived`) independently of `confidence` (`provisional`, `owner_confirmed`, `survey_verified`).
2. **Evidence-Only Seeding:** Seeders populate only confirmed & explicitly labeled provisional Cor Jesu College records (`EV-001`, `EV-002a–e`, `EV-003`, `EV-004`). Zero real room numbers, floor plans, or unverified offices are invented.
3. **Referential Integrity:** Deleting a `path_nodes` row referenced by `path_edges` or `entrances` is restricted (`ON DELETE RESTRICT`).
4. **Required Indexes:**
   - `buildings(campus_id, status)`
   - `floors(building_id, level_index)` *(unique)*
   - `rooms(floor_id, room_code)`
   - `facilities(campus_id, category, status)`
   - `path_nodes(campus_id, building_id, floor_id)`
   - `path_edges(from_node_id, to_node_id)`
5. **Immutable Audit Trail:** `audit_logs` records append-only actor + `before_json` + `after_json` snapshots on every administrative mutation.
