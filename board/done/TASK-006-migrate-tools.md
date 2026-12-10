---
id: TASK-006
title: "Migrate general tools"
priority: high
created: 2026-12-10
depends_on: [TASK-001, TASK-005]
labels: [migration, tools]
---

# TASK-006: Migrate general tools

Import all applications identified in the `tools` inventory as independent packages.

- [x] Preserve original logic, content, assets and language; record source revision and any necessary changes.
- [x] Add accurate manifests, categories, source links and legacy mappings; document external dependencies without asserting unverified capabilities.
- [x] Reconcile the package list with TASK-001 and validate builds, direct entries and relative assets; record behaviour still requiring TASK-013.

## Evidence

Migrated all 11 inventoried tools packages from source commit `5487ed01770847bbc539233598b17f754e32d5f9`. At the migration comparison, ten single-file HTML sources were byte-for-byte unchanged; the 10 old entry files now contain local compatibility redirects per TASK-014. GPS Speedometer retains its directory structure, assets and original legacy entry. All packages have manifests, source links, categories and legacy paths. `pnpm run validate` and `pnpm build` passed with 11 staged packages. The migrated GPS service worker cleanup and reads are scoped to `cenz-apps-gps-speedometer-*`; representative browser behavior is documented in TASK-013.
