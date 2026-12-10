---
id: TASK-003
title: "Set up the platform foundation"
priority: high
created: 2026-12-10
depends_on: [TASK-001]
labels: [platform, tooling]
---

# TASK-003: Set up the platform foundation

Create the minimal Astro, TypeScript, pnpm and mise foundation, using suitable conventions identified in TASK-001.

- [x] Provide documented setup, development, build and preview commands and a reproducible dependency lockfile.
- [x] Render a functional static catalogue shell configured for GitHub Pages at `/apps/`; application packages remain framework independent.
- [x] Document any deviations and demonstrate a clean build under the intended base path.

## Evidence

Pinned Node 26.13.1, pnpm 10.15.0 and Astro 5.18.2; `pnpm install --frozen-lockfile` and `pnpm build` passed on 2026-12-10. Astro produced `dist/index.html` with the `/apps/` base configured. The catalogue shell is a placeholder pending TASK-009 and TASK-010. pnpm reported ignored esbuild and sharp install scripts; the static build nevertheless completed.
