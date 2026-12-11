---
id: TASK-020
title: "Establish React and design system foundation"
priority: high
created: 2026-12-11
depends_on: [TASK-019]
labels: [technical-console, migration]
---

# TASK-020: Establish React and design system foundation

Configure the shared TypeScript, React, Tailwind, component and theme foundations while legacy applications remain available.

- [x] Integrate React into Astro and enable strict TypeScript.
- [x] Configure Tailwind and the central shadcn component registry.
- [x] Define semantic dark and light design tokens and the theme preference service.
- [x] Add Vitest and validate the shared feature build.
- [x] Complete the shared component layer and token documentation, including typography, spacing, density and responsive conventions.
- [x] Verify component behavior and token contrast in both themes and add living examples to the UI Playground.

## Evidence

- Shared React primitives are centrally exported from `src/components/ui/`; application patterns and six responsive layouts are in `src/components/application/` and `src/layouts/`.
- The UI Playground demonstrates semantic colours, typography, spacing, Lucide icons, control and feedback states, accessible dialogs and drawers, charts with an alternate data table, and every standard layout. It includes code examples for buttons and calculator composition.
- `tests/color-contrast.test.mjs` checks both theme token sets: text pairs at 4.5:1, and input outlines, focus rings and chart-series tokens at 3:1.
- `pnpm typecheck` passed; `pnpm test:unit` passed 14 Node and 34 Vitest tests; `pnpm build` passed and generated 14 pages; `pnpm test:browser` passed all 43 tests before the final loading/link/validation additions. The targeted Playground test is rerun after those additions; full suite evidence will be recorded in TASK-021 after its shell work.

## Limitations

Automated token contrast checks do not certify every rendered state or replace keyboard, screen-reader and assistive-technology review. Physical-device behavior and live deployment remain unverified; they are tracked by TASK-024.
