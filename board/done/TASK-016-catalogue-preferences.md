---
id: TASK-016
title: "Add catalogue preferences"
priority: low
created: 2026-12-10
depends_on: [TASK-015]
labels: [enhancement, catalogue]
---

# TASK-016: Add catalogue preferences

After release acceptance, add optional personal catalogue controls.

- [x] Provide favourites, recently opened apps, grid and list views, and sorting by name or available update date.
- [x] Store preferences locally with namespaced keys and handle missing or unavailable storage gracefully.
- [x] Verify persistence, controls and keyboard access without changing direct application access.

## Evidence

The catalogue now supports catalogue order, name and most-recently-updated sorting, plus persistent grid/list selection. No apps currently publish `updatedAt`, so that sort option is visibly marked unavailable and disabled; a browser fixture verified descending date sorting and deterministic placement of undated apps when dates exist. Preferences use `cenz-apps:sort` and `cenz-apps:view`; existing favourites and recent launch data remain namespaced and malformed, unknown, or unavailable local storage is handled without breaking the catalogue.

Verification: `pnpm run test:unit` passed (10 tests); `pnpm build` passed and staged all 17 packages; `PLAYWRIGHT_BROWSERS_PATH=/private/tmp/cenz-apps-playwright pnpm run test:browser` passed (18 tests), covering preference persistence, keyboard controls, unavailable storage, update-date sorting, mobile widths, and all direct application routes. The mobile suite caught an initial sort-control overflow, which was corrected before the passing run. Direct application links and launch behavior remain unchanged.
