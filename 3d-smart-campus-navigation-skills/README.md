# 3D Smart Campus Navigation — Engineering Skills

This package defines the engineering standards for a realistic, web-based 3D campus digital twin and indoor/outdoor navigation platform for Cor Jesu College, Inc.

## Recommended stack
- Frontend: React + TypeScript (or vanilla JS if the repository already uses it)
- 3D: Three.js / React Three Fiber
- 3D authoring: Blender → GLB/glTF
- Backend: Laravel API
- Database: MySQL
- Routing: graph-based A* or Dijkstra
- Motion: GSAP where appropriate

Do not introduce a framework into an existing repository without first inspecting its current architecture and explaining the migration cost.

## How to use
1. Give the entire package to the coding agent.
2. Ask the agent to read `SKILL.md` first.
3. Ask it to inspect the repository before changing files.
4. Give it one bounded task at a time using `templates/agent-task-template.md`.
5. Require test results and a change report after each task.

## Important campus-data limitation
The current supplied references support an initial visual direction only:
- A multi-storey white/gray building with red accents and a courtyard.
- A long single-storey building with red roof/trim, windows, palms, and landscaping.
- Approximate campus map coordinates from the supplied Google Maps link.

They do not establish exact dimensions, all building locations, floor plans, room names, or verified paths. Initial models and data must be labeled provisional until confirmed.

## Package contents
- `engineering/`: architecture, frontend, backend, database.
- `3d-development/`: Three.js, Blender, environment design.
- `navigation/`: indoor, outdoor, pathfinding.
- `ui-ux/`: design system and interaction requirements.
- `quality/`: testing, security, performance.
- `documentation/`: roadmap, data dictionary, evidence register, navigation graph, asset pipeline, testing, deployment.
- `templates/`: reusable task prompt for agents.
