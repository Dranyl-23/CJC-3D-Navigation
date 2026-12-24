# ADR-001: Frontend & 3D Rendering Stack

- **Status:** `Accepted` (approved in Engineering Assessment)
- **Date:** 2026-12-24
- **Drivers:** [`SKILL.md`](../../3d-smart-campus-navigation-skills/SKILL.md), [`engineering/frontend-engineering.md`](../../3d-smart-campus-navigation-skills/engineering/frontend-engineering.md), [`3d-development/threejs-engineering.md`](../../3d-smart-campus-navigation-skills/3d-development/threejs-engineering.md)

## Context
The repository is greenfield, meaning there is no legacy vanilla JavaScript codebase or migration cost. The application requires a responsive, map-first UI, complex selection/search/routing state, WCAG accessibility equivalents alongside 3D raycasting, and strict lifecycle disposal for lazy-loaded interior 3D models.

## Decision
Use **React + TypeScript + Vite** with **React Three Fiber (`@react-three/fiber` + `@react-three/drei`)** on top of **Three.js**, styled with **Tailwind CSS** and accessible headless UI primitives, **Zustand** + **TanStack Query** for state/data fetching, and **GSAP** for restrained, interruptible camera and UI transitions.

## Constraints
- Do **not** mix imperative raw Three.js scene lifecycles with React Three Fiber without a separate ADR.
- Keep domain/UI state separated from per-frame 3D rendering loops to prevent React re-render thrashing.
- Respect `prefers-reduced-motion` across all GSAP and camera transitions.
- Provide a clean 2D/text fallback when WebGL is unavailable or context is lost.

## Consequences
- **Positive:** Strong TypeScript domain safety across API contracts and asset manifests; declarative resource cleanup for lazy-loaded floor meshes; rapid development of accessible overlays and bottom sheets.
- **Trade-offs:** Requires discipline to avoid React state updates inside `useFrame` and to bundle-split 3D chunks cleanly.
