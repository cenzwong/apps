---
id: TASK-013
title: "Verify migrated applications"
priority: high
created: 2026-12-10
depends_on: [TASK-006, TASK-007, TASK-008, TASK-010]
labels: [verification, migration]
---

# TASK-013: Verify migrated applications

Compare migrated packages against the recorded inventory and original sources.

- [x] Account for every identified application, entry, relevant asset and internal link; document gaps or create follow-up tickets.
- [x] Exercise direct routes and representative user workflows in a browser, including financial calculation examples against the original application.
- [x] Review external dependencies, storage and service workers under the shared origin; record exact evidence and unresolved issues without equating build success with functional equivalence.

## Evidence

The 17 source applications, package assets and route mappings are accounted for in [migration-assessment.md](../../docs/migration-assessment.md). Chromium loaded every direct route and exercised salary calculation baselines against values compared with the original source, EuroStay's 12 relative JSON files and filtering, and GPS cache ownership cleanup. `pnpm test` passes 9 unit and 12 browser checks. Remaining limits are documented: device permissions, each app's full business logic, screen-reader output, offline support and live CDN availability are not established.
