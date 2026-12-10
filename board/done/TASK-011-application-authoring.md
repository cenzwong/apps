---
id: TASK-011
title: "Enable application authoring"
priority: medium
created: 2026-12-10
depends_on: [TASK-004, TASK-005, TASK-010]
labels: [authoring, documentation]
---

# TASK-011: Enable application authoring

Make it straightforward for people and coding agents to publish a new static package.

- [x] Provide a starter app with manifest, entry and README plus clear authoring and publishing instructions.
- [x] Add `AGENTS.md` covering naming, metadata, supported technologies, accessibility, dependencies, security and verification.
- [x] Demonstrate adding and validating a package without changing catalogue source, and document setup, validation, build, test and preview commands.

## Evidence

Added [`templates/starter-app/`](../../templates/starter-app/), [authoring instructions](../../docs/authoring.md), and root [`AGENTS.md`](../../AGENTS.md). Instructions cover package layout, manifests, categories, external dependencies, accessibility, security and verification commands. Unit tests create a valid package fixture, validate it, stage its assets and confirm deterministic registry discovery without editing catalogue source. `pnpm test` passes.
