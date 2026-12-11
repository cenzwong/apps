---
id: TASK-019
title: "Audit and baseline Technical Console migration"
priority: high
created: 2026-12-11
depends_on: []
labels: [technical-console, migration]
---

# TASK-019: Audit and baseline Technical Console migration

Record current application behaviours, risks, routes and regression evidence before replacement.

- [x] Record the current repository revision and the 17 application routes.
- [x] Capture the existing build, unit and browser baseline.
- [x] Document URL compatibility, remote data, service worker, storage and device-sensor risks.
- [x] Preserve the prior migration assessment and test representative primary workflows before replacement.

## Baseline evidence

The starting repository revision is `1a3bb6a`. The registry contained 17 unique application routes. The [migration assessment](../../docs/migration-assessment.md) records source revisions and the GPS, external-dependency and URL compatibility risks. On 2026-12-11, before changing the platform, 10 Node unit tests and the production build passed; 20 Playwright Chromium checks passed after installing the matching browser. These checks covered all direct routes and one primary workflow per application. They did not establish every formula, input, external dependency, assistive technology result or physical-device permission behavior. Source fixtures and deeper app-specific tests are added with each migration in TASK-022 and TASK-023.
