# Cor Jesu College — 3D Smart Campus Navigation System

A web-based 3D campus digital twin and indoor/outdoor wayfinding platform for **Cor Jesu College, Inc.** (Digos City, Davao del Sur, Philippines).

> **Current Development Status:** **Active Prototype & 3D Asset Pipeline** — Phase 0 (Discovery & Governance), Phase 1 (Interactive 3D Web Prototype), Stage 4 Prep (GLB/Meshopt/Draco/KTX2 runtime loader & Blender tooling), and the initial 5-storey **Norbert Building** architectural 3D reconstruction are implemented in [`web-client/`](web-client) and [`3d-assets/`](3d-assets). The Laravel REST API ([`api/`](api)), MySQL database ([`database/`](database)), and verified pathfinding engine ([`navigation-engine/`](navigation-engine)) are currently reserved architectural boundaries scheduled for upcoming phases.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Project Description and Vision](#2-project-description-and-vision)
3. [Project Objectives](#3-project-objectives)
4. [Key Features and Functionalities](#4-key-features-and-functionalities)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture](#6-system-architecture)
7. [3D Environment and Modeling Approach](#7-3d-environment-and-modeling-approach)
8. [Indoor and Outdoor Navigation](#8-indoor-and-outdoor-navigation)
9. [Database Architecture](#9-database-architecture)
10. [Project Directory Structure](#10-project-directory-structure)
11. [Installation and Setup Instructions](#11-installation-and-setup-instructions)
12. [Environment Configuration](#12-environment-configuration)
13. [Development and Running Instructions](#13-development-and-running-instructions)
14. [Testing Instructions](#14-testing-instructions)
15. [Development Roadmap](#15-development-roadmap)
16. [Engineering Standards](#16-engineering-standards)
17. [Contribution Guidelines](#17-contribution-guidelines)
18. [License](#18-license)

---

## 1. Project Overview

The **Cor Jesu College 3D Smart Campus Navigation System** delivers an accessible, map-first web application where students, visitors, faculty, and staff can explore campus structures in 3D, search buildings and facilities, inspect floor/room metadata, and follow verified walking directions.

Every aspect of this repository follows the engineering specification package in [`3d-smart-campus-navigation-skills/SKILL.md`](3d-smart-campus-navigation-skills/SKILL.md), prioritizing **factual evidence before precision**, **strict separation of campus data from 3D geometry**, and **honest disclosure** of what is `provisional`, `owner_confirmed`, or `survey_verified`.

| Subsystem | Location | Current State |
| :--- | :--- | :--- |
| Engineering Skill Spec | [`3d-smart-campus-navigation-skills/`](3d-smart-campus-navigation-skills) | **Active** (24 specification files) |
| Governance, ADRs & Evidence | [`docs/`](docs) | **Implemented** (10 docs, 6 ADRs, 4 archived Norbert photos) |
| Interactive 3D Web Client | [`web-client/`](web-client) | **Implemented** (React 19 + R3F + Three.js + Vitest) |
| 3D Asset Pipeline & Scripts | [`3d-assets/`](3d-assets) | **Implemented (Tooling & Manifest)** — `.blend`/`.glb` exports pending Blender install |
| Navigation Engine | [`navigation-engine/`](navigation-engine) | **Planned** (Reserved directory; UI enforces honest no-route state) |
| Laravel API & Admin CMS | [`api/`](api) | **Planned** (Reserved directory; frontend abstracts via `CampusRepository`) |
| MySQL Database & Seeds | [`database/`](database) | **Planned** (Reserved directory; full schema specified in `docs/`) |

---

## 2. Project Description and Vision

Navigating an expanding college campus can be disorienting for first-year students, parents, visitors, and guests—especially when offices, classrooms, and student services span multi-storey wings and interconnected courtyards.

**Vision:** Build a realistic, calm, architectural digital twin of Cor Jesu College, Inc. (`~6.7509844° N, 125.3520969° E`) that feels grounded and trustworthy rather than like a decorative gimmick. The 3D campus is the primary canvas, paired with minimal floating controls, full keyboard and screen-reader accessibility, and a non-WebGL 2D/text fallback so every user can find destinations regardless of device capability.

---

## 3. Project Objectives

1. **Evidence-Backed Digital Twin:** Model campus buildings progressively from owner-confirmed reference photography, site plans, and measurements without inventing building names, room codes, dimensions, or walking paths.
2. **Data-Driven Decoupling:** Store campus metadata, provenance, and asset manifests independently of 3D meshes so buildings can be upgraded from blockouts to optimized `.glb` files without refactoring application logic.
3. **Verified Wayfinding:** Provide outdoor and multi-floor indoor routing computed strictly over configured, physically validated walkable graphs—never synthetic straight-line fallbacks.
4. **Universal Accessibility & Performance:** Support keyboard-only search and selection, `prefers-reduced-motion`, WCAG-oriented contrast, 2D/text fallback when WebGL is unavailable, lazy-loaded 3D chunks, and GPU resource disposal.
5. **Audited Administration & Security:** Enable authorized Cor Jesu College administrators to maintain buildings, rooms, assets, and route graphs through an RBAC-protected, audit-logged workflow.

---

## 4. Key Features and Functionalities

### Implemented (Available Today in `web-client/` & `3d-assets/`)
- **Map-First Responsive Web Shell:** Full-bleed interactive 3D viewport with a single adaptive panel (floating left side card on desktop `>= 1024px`, collapsible touch-friendly bottom sheet on mobile) and minimal right-side camera/layer controls.
- **Detailed Norbert Building (`NRB`) 3D Reconstruction:** 5-storey symmetrical U-shaped architectural model reconstructed from 4 archived owner photos (`docs/references/norbert-building/`), featuring the 2-storey projecting U-podium with crimson top fascia, continuous dark slate-gray sloped podium roof, 3 upper open-corridor storeys with blue-gray pilasters and slatted roof screen, central crimson-framed glass core tower and penthouse, grand crimson ACP entrance portal with 10-blade gray louver screen and accessible left ramp, right-side covered veranda canopy, instanced split-type AC condensers, front courtyard gardens with timber gazebo, and instanced black-and-yellow safety bollards.
- **Provisional Reference Blockout (`REF-02`):** Clearly badged `provisional` single-storey classroom wing with instanced palm landscaping derived from visual reference `EV-003`.
- **Interactive Camera Rig:** Bounded orbit/pan/zoom controls, zero-rerender compass bearing indicator, zoom in/out/reset overview actions, and interruptible GSAP camera focus transitions that honor `prefers-reduced-motion`.
- **Destination Search & Information Panel:** Keyboard-accessible search (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`) filtering strictly `status === 'published'` records (excluding drafts), entity details with `Owner Confirmed` / `Provisional` confidence badges, evidence references, and explicit `Pending Owner Verification` disclosures.
- **Scalable Indoor Floor Inspector:** Ready to render verified floor tabs, room codes, and public vs. restricted badges as soon as floor data is provided; displays an honest Phase 5 empty state in the current prototype.
- **Honest Directions & Geolocation Handling:** Manual landmark origin/destination selector, opt-in outdoor GPS permission check with explicit denial/unavailable states, and an explicit `No verified route available yet` response (`UNPUBLISHED_EDGES_ONLY`) rather than drawing fabricated lines.
- **Managed GLB/Meshopt/Draco/KTX2 Asset Pipeline:** Self-hosted Draco and Basis/KTX2 decoders (`web-client/public/decoders/`), URL allowlisting, camera-distance LOD selection, ref-counted GPU disposal, automatic fallback to blockout geometry if a `.glb` fails to load, and an opt-in QA Performance HUD (`FPS`, draw calls, triangles, geometries, textures).
- **Accessibility & WebGL Fallback:** Automatic and manual **2D / Text View** (`FallbackCampusView`), `SceneErrorBoundary`, `webglcontextlost` recovery, and ARIA `LiveAnnouncer`.
- **3D Authoring Tooling:** Canonical `3d-assets/manifest.json`, CLI manifest validator (`validate-manifest.mjs`), headless Blender export script (`blender_export_building.py`), Norbert Building Blender generator (`blender_build_norbert.py`), and `gltf-transform` compression wrapper (`optimize-glb.mjs`).

### Planned (Scheduled in Upcoming Phases)
- **Blender `.blend` → Compressed `.glb` Building Exports (Stage 4 / Phase 2):** Exporting versioned Meshopt/Draco + KTX2/WebP `.glb` exterior models and LODs once Blender 4.x and remaining building references are supplied.
- **Navigation Engine & Outdoor Routing (Stage 5 / Phase 4):** Weighted graph $G=(V,E)$, A*/Dijkstra pathfinder, `standard_walking` / `step_free` / `staff_restricted` profiles, 3D route polylines, step-by-step text directions, and physical campus walk validation.
- **Indoor Floor Plans & Multi-Floor Routing (Stage 5 / Phase 5):** Lazy-loaded per-floor `.glb` interiors, entrance-anchored room nodes (`room_access`), and verified stair/ramp/elevator floor transitions.
- **Laravel REST API, MySQL & Admin CMS (Stage 6 / Phase 3):** Versioned `/api/v1/*` endpoints, Sanctum auth, least-privilege RBAC (`Editor`, `Reviewer`, `SuperAdmin`), `draft`/`in_review`/`published`/`archived` workflow, validated media uploads, and immutable `AuditLog`.
- **Production QA, Security & Deployment (Stage 7 / Phase 6):** Playwright E2E, `axe-core` accessibility audits, cross-browser/mid-range mobile benchmarks, HTTPS/CSP/rate-limiting hardening, and backup/restore drills.

### Experimental / Explicitly Deferred (Out of Initial Core Scope)
- **QR-Code Indoor Start-Point Scanning:** Candidate post-Phase 5 enhancement for verified indoor origin selection.
- **Live Indoor Positioning (BLE, UWB, Wi-Fi RTT):** Explicitly deferred pending hardware evaluation and field testing; the platform will never show a guessed live indoor "blue dot."
- **Evening / Night Lighting Mode:** Deferred until daylight rendering and performance budgets are fully validated.

---

## 5. Technology Stack

### Implemented Today (`web-client/` & `3d-assets/`)
| Layer | Technology / Package | Version (Verified) | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React + React DOM | `^19.0.0` | Component architecture & accessible overlays |
| **Language** | TypeScript (strict mode) | `~5.7.3` | Typed campus domain contracts & scene safety |
| **Build & Dev Server** | Vite + `@vitejs/plugin-react` | `^6.2.0` / `^4.3.4` | Fast HMR, code-splitting, production builds |
| **3D Engine** | Three.js + `@react-three/fiber` + `@react-three/drei` | `^0.174.0` / `^9.1.0` / `^10.0.0` | WebGL rendering, scene graph, OrbitControls, glTF/Draco/KTX2/Meshopt loaders |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react` | `^4.0.9` / `^0.475.0` | Minimal architectural UI with restrained CJC crimson accent (`#9b1c2e`) |
| **State Management** | Zustand | `^5.0.3` | Domain/UI state separated from per-frame 3D loops |
| **Motion** | GSAP | `^3.12.7` | Interruptible camera focus & zoom transitions |
| **Testing & Linting** | Vitest, Testing Library (`react`, `dom`, `jest-dom`, `user-event`), `jsdom`, ESLint 9, `typescript-eslint` | `^3.0.7` / `^16.2.0` / `^9.20.0` | Unit, repository, asset pipeline, and component tests + static checks |
| **Pipeline Scripts** | Node.js ESM (`.mjs`) + Python (`bpy` scripts) | Node `20+` / Blender `4.x` *(optional)* | Manifest validation, `gltf-transform` compression, Blender exports |

### Planned / Target Stack (Phases 2–6 — Not Yet Scaffolded in Code)
| Layer | Planned Technology | Purpose |
| :--- | :--- | :--- |
| **Backend API** | Laravel 11+ (PHP 8.3+), Laravel Sanctum | REST API (`/api/v1/*`), RBAC Policies/Gates, upload pipeline, `AuditLog` |
| **Database** | MySQL 8.0+ | Relational persistence for campus entities, navigation graph, and audit trails |
| **3D Authoring** | Blender 4.x + `@gltf-transform/cli` + KTX-Software | `.blend` source models, LODs, Meshopt/Draco + KTX2/WebP `.glb` optimization |
| **Object Storage & CDN** | S3-compatible storage (e.g., Cloudflare R2 / AWS S3) + HTTPS CDN | Immutable versioned `.glb` and media hosting (`ADR-006`) |
| **Extended QA** | PHPUnit/Pest, Playwright, `axe-core`, Lighthouse | API integration, cross-browser E2E, WCAG, and performance verification |

---

## 6. System Architecture

Architecture decisions are formally documented in [`docs/architecture.md`](docs/architecture.md) and [`docs/adr/`](docs/adr/README.md) (`ADR-001` through `ADR-006`).

```mermaid
flowchart TD
    subgraph Active["Implemented Today (Phase 1 + Stage 4 Prep)"]
        UI["Map-First Web UI (React 19 + Tailwind + Zustand)"]
        Scene["3D Viewport (R3F + Three.js + GSAP CameraRig)"]
        Loader["Managed Asset Loader (GLTF + Meshopt + Draco + KTX2)"]
        Repo["CampusRepository Abstraction (Provisional Data + Validation)"]
        Fallback["Accessible 2D / Text View (WebGL Fallback)"]
        Assets["3d-assets/ Manifest, Validator CLI & Blender Scripts"]

        UI --> Repo
        UI --> Scene
        UI --> Fallback
        Scene --> Loader
        Assets -.->|"Versioned Manifest Contract"| Loader
    end

    subgraph Planned["Planned Subsystems (Phases 3–6)"]
        API["Laravel REST API (/api/v1/* + Sanctum RBAC)"]
        Nav["Server-Side Navigation Engine (A* / Dijkstra)"]
        DB[("MySQL 8 Database (Entities, Graph, AuditLog)")]
        CDN["Object Storage + HTTPS CDN (Versioned .glb)"]

        Repo -.->|"Phase 3 HTTP Binding"| API
        API -.-> Nav
        API -.-> DB
        Nav -.-> DB
        Loader -.->|"Phase 2/6 Immutable URLs"| CDN
    end
```

### Architectural Boundaries
- **Domain vs. Rendering Separation:** Campus entities, search filtering, coordinate math, and selection state live outside Three.js frame loops so UI updates never stall rendering and 3D failures never break search or metadata access.
- **Repository Abstraction:** `web-client/src/api/campusRepository.ts` defines the `CampusRepository` interface (`loadCampusBootstrap`, `requestRoute`). Phase 1 uses `ProvisionalCampusRepository`; Phase 3 swaps in an HTTP client targeting Laravel `/api/v1/*` without changing UI or 3D components.
- **Coordinate System (`ADR-003`):** Runtime 3D space uses local meters (`cjc-local-meters-v1`: `X` = East, `Y` = Up, `Z` = North) anchored provisionally to `6.7509844° N, 125.3520969° E` (`EV-001`), cleanly separated from WGS84 latitude/longitude via [`web-client/src/campus-data/coordinates.ts`](web-client/src/campus-data/coordinates.ts).

---

## 7. 3D Environment and Modeling Approach

Detailed specifications live in [`docs/asset-pipeline.md`](docs/asset-pipeline.md) and [`3d-assets/README.md`](3d-assets/README.md).

- **Progressive Fidelity:** Buildings begin as evidence-bounded blockouts or detailed procedural reconstructions (`NorbertBuildingModel.tsx`) mapped via stable `entity_id` entries in [`3d-assets/manifest.json`](3d-assets/manifest.json) — never fragile mesh-name parsing.
- **Zero-Code-Change `.glb` Upgrades:** [`BuildingAssetNode.tsx`](web-client/src/scene/BuildingAssetNode.tsx) reads each entity's `AssetManifestEntry`. Setting `render_mode: "glb"` with an immutable versioned filename (e.g., `/assets/models/bldg-norbert.v0.3.0.glb`) switches the building to a compressed Blender export automatically, while falling back cleanly to the procedural model with a non-blocking alert if loading fails.
- **Self-Hosted Compression & Memory Safety:** Draco (`/decoders/draco/`) and Basis/KTX2 (`/decoders/basis/`) WASM decoders are self-hosted inside `web-client/public/decoders/` alongside `MeshoptDecoder`. `CampusAssetLoader` enforces a strict URL allowlist, deduplicates in-flight fetches, hides `PROXY_*` collision meshes from render passes, and releases GPU buffers via ref-counted `disposeObject3D`.
- **Visual Hierarchy & Environment:** Calm daylight architectural lighting, GPU-instanced palm trees, AC condensers, and sidewalk bollards (`InstancedMesh`), with zero vision-obscuring bloom or depth-of-field.
- **Provenance & Honesty:** All 4 uploaded Norbert Building photos are archived in `docs/references/norbert-building/` and cataloged in [`docs/campus-evidence-register.md`](docs/campus-evidence-register.md) and [`3d-assets/reference-boards/bldg-norbert.md`](3d-assets/reference-boards/bldg-norbert.md). Because exact physical measurements have not yet been surveyed, `dimensions.estimated` remains `true` and `validate-manifest.mjs` actively blocks any asset from claiming `survey_verified` while dimensions remain estimated or unreviewed.

---

## 8. Indoor and Outdoor Navigation

Detailed graph and pathfinding rules are specified in [`docs/navigation-graph-spec.md`](docs/navigation-graph-spec.md) and [`3d-smart-campus-navigation-skills/navigation/`](3d-smart-campus-navigation-skills/navigation).

### Current Prototype Behavior (Implemented)
- [`DirectionsPanel.tsx`](web-client/src/navigation/DirectionsPanel.tsx) provides manual origin/destination selection, route profile switching (`Standard Walking`, `Step-Free`), and an opt-in **"Use Optional Outdoor GPS"** trigger that handles permission denial and unavailability gracefully.
- Submitting a route request calls `CampusRepository.requestRoute()`, which strictly returns `UNPUBLISHED_EDGES_ONLY` (**"No verified route available yet"**) so no synthetic straight-line route is ever drawn across buildings or lawns.
- [`FloorInspector.tsx`](web-client/src/indoor/FloorInspector.tsx) already supports rendering multi-floor tabs, room codes, and `Staff` / `Restricted` access badges once Phase 5 floor datasets arrive.

### Planned Navigation Engine (Stages 5 / Phases 4–5)
- **Weighted Graph $G=(V,E)$:** Local-meter nodes across 9 node types (`outdoor_junction`, `entrance`, `corridor_junction`, `room_access` at public doorways, `stair_bottom`/`stair_top`, `ramp_bottom`/`ramp_top`, `elevator_lobby`, `destination`) and 7 edge types (`walkway`, `corridor`, `doorway`, `stairs`, `ramp`, `elevator`, `crossing`).
- **Pathfinding:** Server-side **A\*** with an admissible 3D Euclidean meter heuristic (`distanceMeters3D`), cross-checked against **Dijkstra** in automated tests.
- **Route Profiles:** `standard_walking`, `step_free` (enabled only where `accessible = true` is verified), and `staff_restricted` (RBAC-gated).
- **Physical Verification Gate:** Every published outdoor and indoor route must be physically walked with a Cor Jesu College representative before publication. No live indoor "blue dot" positioning will be displayed without an evaluated, field-tested positioning system.

---

## 9. Database Architecture

> **Status:** **Planned for Stage 6 / Phase 3** (`database/` is currently a reserved boundary directory). Full entity definitions, indexes, and constraints are specified in [`docs/campus-data-dictionary.md`](docs/campus-data-dictionary.md).

### Planned Relational Entities (MySQL 8.0+)
- **Spatial Hierarchy:** `campuses` → `buildings` → `floors` → `rooms`, plus `facilities` (optionally linked to building/floor/room) and `entrances` (linked to `buildings` and `path_nodes`).
- **Navigation Graph:** `path_nodes` (local meters `x, y, z` + `building_id`/`floor_id`), `path_edges` (`distance_m`, `edge_type`, `directionality`, tri-state `accessible`, `access_rules`), `graph_versions`, and `route_profiles`.
- **Assets & Governance:** `media_assets` (file path, MIME, byte size, SHA-256 checksum, provenance metadata), `roles`, `users`, and immutable `audit_logs` (`actor_id`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, `created_at`).

### Controlled Vocabularies (Decoupled State Axes)
Every campus-specific record tracks factual accuracy independently of editorial visibility:
- **`confidence`:** `provisional` | `owner_confirmed` | `survey_verified`
- **`status`:** `draft` | `in_review` | `published` | `archived`

### Planned Key Indexes & Integrity Rules
- Composite indexes on `buildings(campus_id, status)`, `floors(building_id, level_index)`, `rooms(floor_id, room_code)`, `facilities(campus_id, category, status)`, `path_nodes(campus_id, building_id, floor_id)`, and `path_edges(from_node_id, to_node_id)`, plus full-text/alias search indexes.
- `ON DELETE RESTRICT` on path nodes referenced by active edges or entrances; graph mutations run transactionally and bump `graph_versions` only after confirmation.

---

## 10. Project Directory Structure

```text
CJC-3D/
├── .gitignore
├── README.md                                  # Primary repository documentation (this file)
├── 3d-smart-campus-navigation-skills/         # Primary engineering standard (24 skill docs)
│   ├── SKILL.md
│   ├── 3d-development/                        # Blender, environment design, Three.js standards
│   ├── documentation/                         # Templates, data dictionary, roadmap, test plan
│   ├── engineering/                           # Architecture, frontend, backend, database specs
│   ├── navigation/                            # Indoor, outdoor, pathfinding specs
│   ├── quality/                               # Performance, security, testing standards
│   ├── templates/                             # Bounded agent-task-template.md
│   └── ui-ux/                                 # Design system & accessibility rules
├── docs/                                      # Project-specific governance & provenance artifacts
│   ├── adr/                                   # ADR-001 through ADR-006 + index
│   ├── references/norbert-building/           # 4 archived Norbert Building reference photos
│   ├── architecture.md
│   ├── asset-pipeline.md
│   ├── campus-data-dictionary.md
│   ├── campus-evidence-register.md
│   ├── deployment-runbook.md
│   ├── navigation-graph-spec.md
│   ├── owner-intake-checklist.md
│   ├── phase-1-report.md
│   ├── requirements.md
│   └── test-plan.md
├── web-client/                                # Active Phase 1 / Stage 4 React + TS + R3F client
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── eslint.config.js
│   ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
│   ├── public/
│   │   ├── assets/manifest.json               # Runtime asset manifest mirror
│   │   ├── assets/models/                     # Local versioned .glb runtime directory
│   │   └── decoders/{basis,draco}/            # Self-hosted KTX2 & Draco WASM decoders
│   └── src/
│       ├── accessibility/                     # FallbackCampusView.tsx, LiveAnnouncer.tsx
│       ├── api/                               # campusRepository.ts (Provisional + validation)
│       ├── camera/                            # CameraRig.tsx (GSAP), presets.ts
│       ├── campus-data/                       # types.ts, coordinates.ts, provisionalCampus.ts, assetManifest.ts
│       ├── indoor/                            # FloorInspector.tsx (Phase 5 ready)
│       ├── navigation/                        # DirectionsPanel.tsx (honest no-route + GPS)
│       ├── scene/                             # CampusScene, BuildingAssetNode, BuildingBlockout,
│       │   ├── models/                        #   NorbertBuildingModel.tsx, architecturalTextures.ts
│       │   └── __tests__/                     #   assetPipeline.test.ts
│       ├── search/                            # SearchBar.tsx, searchEngine.ts, tests
│       ├── state/                             # useCampusStore.ts (Zustand)
│       ├── test/                              # setup.ts (jsdom & jest-dom)
│       └── ui/                                # AppShell, TopBar, BuildingInfoPanel, MapControls,
│                                              #   ExploreDirectory, StatusBanners, ConfidenceBadge, tests
├── 3d-assets/                                 # 3D authoring workspace & manifest tooling
│   ├── README.md
│   ├── manifest.json                          # Canonical 3D asset manifest
│   ├── reference-boards/                      # TEMPLATE-reference-board.md, bldg-norbert.md
│   ├── scripts/                               # validate-manifest.mjs, optimize-glb.mjs,
│   │                                          #   blender_export_building.py, blender_build_norbert.py
│   └── {sources,kits,textures,exports}/       # Versioned .blend, modular kits, textures, .glb exports
├── api/                                       # Reserved for Phase 3 Laravel 11+ REST API
├── database/                                  # Reserved for Phase 3 MySQL 8 schema & seeds
└── navigation-engine/                         # Reserved for Phase 4–5 weighted graph & routing engine
```

---

## 11. Installation and Setup Instructions

### Prerequisites
- **Required for current web client (`web-client/`):**
  - **Node.js** `20+` (verified locally on `v25.8.0`)
  - **npm** `10+` (verified locally on `11.11.0`)
  - **Git**
- **Optional — Required for Stage 4 Blender `.blend` → `.glb` exports:**
  - **Blender** `4.x` on `PATH`
  - **glTF-Transform CLI** (`npm install -g @gltf-transform/cli`) and KTX-Software (`toktx`) for KTX2 texture encoding
- **Planned — Required for Stage 6 / Phase 3 Backend:**
  - **PHP** `8.3+`, **Composer** `2.x`, and **MySQL** `8.0+`

### Clone and Install Dependencies
```bash
git clone <repository-url> CJC-3D
cd CJC-3D/web-client
npm install
```

### Verify Setup
```bash
npm run validate:manifest
npm run typecheck
npm run test
```

---

## 12. Environment Configuration

No `.env` file is required to run the Phase 1 prototype locally. Secrets must **never** be committed to Git (`.env` and `.env.*` are gitignored) or bundled into frontend `VITE_*` variables.

### Currently Supported Variables (`web-client/` & Manifest CLI)
| Variable | Scope | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_ASSET_CDN_BASE_URL` | Frontend & `validate-manifest.mjs` | *(unset — local `/assets/models/*.glb` only)* | Optional `https://` origin allowlisted for remote immutable `.glb` assets in `CampusAssetLoader` and manifest validation. |

### Planned Variables (Stages 6–7 / Phases 3–6 — See [`docs/deployment-runbook.md`](docs/deployment-runbook.md))
- **Frontend (Public Only):** `VITE_API_BASE_URL`, `VITE_APP_ENV`.
- **Backend (Server-Side Only, Laravel):** `APP_KEY`, `APP_ENV`, `APP_DEBUG`, `APP_URL`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, S3/R2 object-storage credentials, `CORS_ALLOWED_ORIGINS`, and secure session cookie flags (`SESSION_SECURE_COOKIE=true`, `SESSION_HTTP_ONLY=true`).

---

## 13. Development and Running Instructions

All frontend commands are executed from the `web-client/` directory:

```bash
cd web-client

# Start the local Vite development server with HMR
npm run dev

# Type-check both application and Vite/Node configs
npm run typecheck

# Run ESLint across all TypeScript and React files
npm run lint

# Build the production bundle into web-client/dist/
npm run build

# Preview the production bundle locally
npm run preview

# Validate 3d-assets/manifest.json schema, provenance rules, and local GLB files
npm run validate:manifest
```

### 3D Asset Pipeline Commands (Run From Repository Root)
Once **Blender 4.x** is installed on `PATH`:

```bash
# Generate an editable Norbert Building .blend file and raw .glb export
blender --background --python 3d-assets/scripts/blender_build_norbert.py -- \
  --save-blend 3d-assets/sources/bldg-norbert.blend \
  --export-glb 3d-assets/exports/bldg-norbert.v0.2.0.glb

# Export and QA-inspect any building .blend file (LOD0 / LOD1 / LOD2)
blender --background 3d-assets/sources/<entity-id>.blend \
  --python 3d-assets/scripts/blender_export_building.py -- \
  --entity-id <entity-id> --version 0.2.0 --out 3d-assets/exports --apply-transforms

# Compress raw GLB for web runtime (requires @gltf-transform/cli)
node 3d-assets/scripts/optimize-glb.mjs \
  --in 3d-assets/exports/bldg-norbert.v0.2.0.glb \
  --out web-client/public/assets/models/bldg-norbert.v0.2.0.glb \
  --compression meshopt --textures webp

# Validate updated manifest (including local file size checks)
node 3d-assets/scripts/validate-manifest.mjs 3d-assets/manifest.json --check-files
```

---

## 14. Testing Instructions

Run automated test suites and quality gates from `web-client/`:

```bash
cd web-client

# Run all unit and component tests once (Vitest + React Testing Library + jsdom)
npm run test

# Run tests in interactive watch mode
npm run test:watch

# Full local verification sequence (manifest, types, lint, tests, production build)
npm run validate:manifest && npm run typecheck && npm run lint && npm run test && npm run build
```

*(In Windows PowerShell 5.1, replace `&&` with `;` and check `$LASTEXITCODE`.)*

### Current Automated Test Coverage (4 Suites, 20 Tests)
1. [`src/campus-data/__tests__/coordinates.test.ts`](web-client/src/campus-data/__tests__/coordinates.test.ts) — WGS84 ↔ local-meter origin mapping, axis directions (`+X` East, `+Y` Up, `+Z` North), round-trip precision, and 3D Euclidean meter distance.
2. [`src/search/__tests__/searchAndRepository.test.ts`](web-client/src/search/__tests__/searchAndRepository.test.ts) — Public `status === 'published'` filtering (blocking draft leakage), search matching, simulated API failure, explicit no-route enforcement (`ORIGIN_MISSING`, `UNPUBLISHED_EDGES_ONLY`), and camera pose math.
3. [`src/scene/__tests__/assetPipeline.test.ts`](web-client/src/scene/__tests__/assetPipeline.test.ts) — Manifest validation, rejection of unreviewed/estimated `survey_verified` claims, immutable filename & HTTPS allowlist checks, LOD tier selection, `PROXY_*` hiding, and ref-counted GPU disposal.
4. [`src/ui/__tests__/AppShell.test.tsx`](web-client/src/ui/__tests__/AppShell.test.tsx) — Automatic WebGL-unavailable 2D/text fallback, visible `Owner Confirmed` / `Provisional` badges, keyboard-only search + `Escape` dismissal, honest no-route state in Directions, non-crashing 3D asset error banner, and Phase 5 indoor floor/room extensibility.

Planned integration (`PHPUnit`/`Pest`), end-to-end (`Playwright`), accessibility (`axe-core`), and cross-device performance test suites are defined in [`docs/test-plan.md`](docs/test-plan.md).

---

## 15. Development Roadmap

Aligned with [`docs/phase-1-report.md`](docs/phase-1-report.md) and [`3d-smart-campus-navigation-skills/documentation/implementation-roadmap.md`](3d-smart-campus-navigation-skills/documentation/implementation-roadmap.md):

| Stage | Roadmap Phase | Focus | Status |
| :---: | :--- | :--- | :---: |
| **1** | Discovery | Skill package audit (all 24 specifications) | **Completed** |
| **2** | Phase 0 | Engineering assessment, ADRs (`ADR-001`–`ADR-006`), Evidence Register, Data Dictionary, specs | **Completed** |
| **3** | Phase 1 | Interactive 3D web prototype, map-first UI, camera rig, search, 2D/text fallback, unit/component tests | **Completed** |
| **4** | Phase 2 | Runtime GLB/Meshopt/Draco/KTX2 pipeline, manifest validator, Blender tooling & detailed Norbert Building 3D model | **In Progress** *(Tooling & Norbert 3D model done; Blender `.glb` exports & additional buildings pending owner references)* |
| **5** | Phases 4–5 | Weighted walkable graph, A*/Dijkstra navigation engine, outdoor & multi-floor indoor routing, on-site walk verification | **Planned** |
| **6** | Phase 3 | Laravel REST API (`/api/v1/*`), MySQL 8 migrations, Sanctum RBAC, Admin CMS, upload pipeline, `AuditLog` | **Planned** |
| **7** | Phase 6 | Cross-browser/mobile QA, Playwright E2E, `axe-core` audit, security & dependency hardening, staging restore drill, production deployment | **Planned** |

---

## 16. Engineering Standards

All contributors and AI coding agents must treat [`3d-smart-campus-navigation-skills/SKILL.md`](3d-smart-campus-navigation-skills/SKILL.md) as the authoritative engineering specification:

1. **Evidence Before Precision:** Record every campus-specific source in [`docs/campus-evidence-register.md`](docs/campus-evidence-register.md) before modeling or publishing facts. Never guess room numbers, dimensions, entrances, or paths.
2. **No Fabricated Navigation:** Never display a route unless configured, validated graph edges connect origin and destination.
3. **Separate Content From Geometry:** Drive labels, metadata, and asset links through schemas and manifests—not hard-coded mesh names.
4. **Progressive Fidelity & Performance Budgets:** Lazy-load 3D chunks and interiors, compress `.glb`/textures, instance repeated props, dispose unused GPU resources, and verify budgets on real devices.
5. **Accessibility First:** Every 3D action must have a keyboard-accessible UI equivalent, clear focus styling, `prefers-reduced-motion` support, and a non-WebGL textual fallback.
6. **Security & Privacy:** Validate and authorize all server mutations, reject untrusted asset URLs, never commit secrets, and request browser geolocation only on explicit user action without retaining history.
7. **Honest Status Reporting:** Never claim tests passed, routes were verified, or assets are `survey_verified` without executed proof.

---

## 17. Contribution Guidelines

1. **Read First:** Review [`3d-smart-campus-navigation-skills/SKILL.md`](3d-smart-campus-navigation-skills/SKILL.md), [`docs/architecture.md`](docs/architecture.md), and the relevant ADRs in [`docs/adr/`](docs/adr/README.md) before modifying files.
2. **Scope Bounded Tasks:** Frame each change as a single bounded, reviewable increment using [`3d-smart-campus-navigation-skills/templates/agent-task-template.md`](3d-smart-campus-navigation-skills/templates/agent-task-template.md).
3. **Log New Campus Evidence:** Before adding a building, floor, room, or pathway, archive source references in `docs/references/`, add an entry to [`docs/campus-evidence-register.md`](docs/campus-evidence-register.md), and (for 3D buildings) create a reference board from [`3d-assets/reference-boards/TEMPLATE-reference-board.md`](3d-assets/reference-boards/TEMPLATE-reference-board.md).
4. **Preserve Working Behavior & Test Everything:** Add or update automated tests for every behavioral change and run the full check suite before submitting a PR:
   - `npm run validate:manifest`
   - `npm run typecheck`
   - `npm run lint`
   - `npm run test`
   - `npm run build`
5. **Document Decisions & Limitations:** Record significant architectural changes as a new ADR under `docs/adr/` and report actual command results, changed files, and known limitations honestly in your PR summary.

---

## 18. License

**No open-source license file (`LICENSE`) is currently present in this repository.**

All project documentation, source code, and archived Cor Jesu College campus visual references are currently treated as **All Rights Reserved — Cor Jesu College, Inc.** pending an explicit license decision by the project owner. Do not redistribute campus imagery or architectural assets outside authorized project scope without owner approval.
