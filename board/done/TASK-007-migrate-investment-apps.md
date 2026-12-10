---
id: TASK-007
title: "Migrate investment applications"
priority: high
created: 2026-12-10
depends_on: [TASK-001, TASK-005]
labels: [migration, finance]
---

# TASK-007: Migrate investment applications

Import all applications identified in the `invest-tools` inventory as independent packages.

- [x] Preserve financial formulas, logic, content and assets; record source revision and any necessary changes.
- [x] Add accurate manifests, categories, source links and legacy mappings; document external dependencies without asserting unverified capabilities.
- [x] Reconcile the package list with TASK-001 and validate builds, direct entries and relative assets; record behaviour still requiring TASK-013.

## Evidence

Migrated all three apps from source commit `5265e0ffe959de25408b32a0624099cf4d7fb85d`. At the migration comparison, the three entry HTML files matched the source commit byte-for-byte; the local legacy entries now contain TASK-014 redirects. Manifests provide categories, source links and legacy routes; external dependencies are recorded in [the migration assessment](../../docs/migration-assessment.md). `pnpm run validate` and `pnpm build` passed with 14 packages. Representative financial calculations and browser behavior are recorded in TASK-013.
