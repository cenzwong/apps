---
id: TASK-021
title: "Implement shared shell and registry"
priority: high
created: 2026-12-11
depends_on: [TASK-020]
labels: [technical-console, migration]
---

# TASK-021: Implement shared shell and registry

Finish the registry-driven Cenz Technical Console shell and catalogue while retaining real static routes, browser history and existing catalogue behavior.

- [x] Move catalogue interactions into a typed React feature that consumes the generated registry rather than a second hand-maintained app list.
- [x] Consolidate top bar, desktop navigation, mobile navigation, search, theme and density controls into reusable platform components.
- [x] Add a collapsible desktop sidebar and keep category, favourites, recent, settings and Playground navigation synchronized with the URL.
- [x] Preserve search across names, descriptions, categories and tags; preserve keyboard command search, sort/view preferences, direct links and back/forward restoration.
- [x] Retain static Astro routes for all 17 current app IDs, GitHub Pages base-path correctness and all legacy redirects.
- [x] Verify the catalogue and shell at 320, 375, 390, 768, 1024, 1440 and 1920px with no unintended page overflow.
- [x] Record browser, unit, build and screenshot evidence with limitations.

## Progress

## Completion evidence

The shared shell and catalogue are now React components in `src/platform/`; `src/features/<id>/app.json` is the single source for all 17 routes and the generated registry. Desktop and mobile navigation, collapsible sidebar, quick launch, category filters, favourites, recents, sorting, view preference, theme, density and URL history behavior are implemented.

`pnpm validate` confirms 17 registered React applications. The 49-test Playwright suite covers the catalogue, keyboard search, all direct routes, legacy redirects, theme behavior and each migrated workflow. `tests/browser/responsive-all-apps.spec.mjs` checks all 17 apps at 320, 375, 390, 768, 1024, 1440 and 1920 pixels. Per-app desktop and mobile captures are in `docs/screenshots/technical-console/all-apps/`.

Real assistive-technology use and live Pages behavior are outside this ticket's browser evidence; live deployment verification remains tracked by TASK-024.
