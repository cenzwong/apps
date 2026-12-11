---
id: TASK-022
title: "Migrate representative applications"
priority: high
created: 2026-12-11
depends_on: [TASK-021]
labels: [technical-console, migration]
---

# TASK-022: Migrate representative applications

Migrate fuel trip cost, UK salary, Spark sizing and QR generator with source-based regression evidence.

- [x] Complete applicable requirements in [the Technical Console handoff](../../docs/technical-console-handoff.md).
- [x] Record verification evidence and limitations before marking complete.

## Progress

Fuel Trip Cost Calculator, UK Tax Salary Visualiser, Spark Sizing Calculator and QR Code Generator are implemented as React/TypeScript features at their existing app routes and use the shared shell. The original pages are retained as fixtures under `tests/fixtures/`.

`pnpm test:browser --workers=1` passed all 49 browser checks, including source-output comparisons for these four apps. QR coverage checks encoder output, Unicode, shared links, viewer mode and download; physical-device scanning is not covered. Salary coverage exercises both regions, six salary levels and annual/monthly views; chart keyboard selection is covered. The existing salary assumptions are not independently verified against current law. `pnpm test:unit` passed 57 tests, `pnpm typecheck` passed, and `pnpm build` generated 19 static routes. Desktop and mobile captures are in `docs/screenshots/technical-console/all-apps/`.

Clipboard permissions, assistive technology and physical-device behavior remain outside this verification.
