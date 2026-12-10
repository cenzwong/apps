---
id: TASK-008
title: "Migrate interactive websites"
priority: high
created: 2026-12-10
depends_on: [TASK-001, TASK-005]
labels: [migration, web]
---

# TASK-008: Migrate interactive websites

Import all applications identified in the `web` inventory as independent packages.

- [x] Preserve content, language, assets and multi-page paths; record source revision and any necessary changes.
- [x] Add accurate manifests, categories, source links and legacy mappings; document external dependencies without asserting unverified capabilities.
- [x] Reconcile the package list with TASK-001 and validate builds, direct entries and internal links; record behaviour still requiring TASK-013.

## Evidence

Migrated EuroStay, Laksa Universe and evergrate from source commit `9994ff194e7fd70590569cc912579a1375002cf3`. At migration time, all three source trees compared recursively with their copied packages excluding only the added `app.json`; their local legacy `index.html` files now contain TASK-014 redirects. EuroStay retains all 12 relative JSON data files and its existing author notes. Manifests include categories, source links and legacy routes. `pnpm run validate` and `pnpm build` passed with 17 registry entries. Representative browser workflows are recorded in TASK-013; live routes remain for TASK-015.
