---
id: TASK-001
title: "Inspect source repositories and assess migration"
priority: high
created: 2026-12-10
depends_on: []
labels: [inventory, migration]
---

# TASK-001: Inspect source repositories and assess migration

Inspect the current default branches of `cenzwong/tools`, `cenzwong/invest-tools`, and `cenzwong/web`, and relevant tooling conventions in `cenzwong/blog`. Record source revisions and produce a short migration assessment before structural implementation.

- [x] Inventory all applications and their entry points, internal files, legacy public URLs and deployment settings; reconcile the result with the handoff's initial 17.
- [x] Record external dependencies, relative and root-relative links, browser storage and service worker usage, and compatibility or security risks requiring follow-up.
- [x] Document a proposed old-to-new route mapping and identify unknowns or additional tickets; distinguish inspected evidence from assumptions.
- [x] Identify applicable blog tooling and deployment conventions without requiring its whole architecture.

## Evidence

Static inspection and source revisions are recorded in [the migration assessment](../../docs/migration-assessment.md). Pages settings were checked via the GitHub API; live URLs remain unverified and are assigned to TASK-014 and TASK-015; application runtime equivalence is assigned to TASK-013.
