---
id: TASK-005
title: "Stage independent packages into public routes"
priority: high
created: 2026-12-10
depends_on: [TASK-004]
labels: [build, packages]
---

# TASK-005: Stage independent packages into public routes

Stage each validated package at its public `/apps/<id>/` route as part of the static build.

- [x] Preserve package files and relative structure without injecting catalogue code or making applications depend on the catalogue runtime.
- [x] Prevent collisions with platform routes and unsafe paths, and validate the final output including entries, referenced assets and registry.
- [x] Demonstrate direct access to a staged single-file package and a multi-file package under the configured base path.

## Evidence

`pnpm run test:unit` passed 9 cases on 2026-12-10, covering staging, preserved relative assets, non-index entry URLs, stale route cleanup, public route conflicts and registry generation. `pnpm build` passed and emitted `dist/registry.json` under the configured `/apps/` base. Source package symlinks are rejected by validation before copying. The build stages into ignored `public/` and tracks generated route ownership outside the deploy artifact.
