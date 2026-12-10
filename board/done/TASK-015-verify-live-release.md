---
id: TASK-015
title: "Verify live release and compatibility"
priority: high
created: 2026-12-10
depends_on: [TASK-012, TASK-013, TASK-014]
labels: [release, verification]
---

# TASK-015: Verify live release and compatibility

Verify the deployed platform and compatibility paths with evidence from the live sites.

- [x] Check the live catalogue, registry and all migrated direct application routes and assets under `/apps/`; exercise representative discovery and launch flows.
- [x] Verify old shared URLs reach the intended new destinations, including query strings and fragments, or record concrete unresolved exceptions.
- [x] Record deployment revisions, dates and evidence; keep the ticket blocked if required live access or compatibility is unavailable. Do not retire original repositories without separate approval.

## Evidence

Verified live on 2026-12-10 against `main` revision `2bae25215bb70ca7ff2112913071968528d71bd9`. Pages deployment run [#48611171091](https://github.com/cenzwong/apps/actions/runs/48611171091) succeeded on attempt 2; CI run [#48611171403](https://github.com/cenzwong/apps/actions/runs/48611171403) succeeded. In Ego Lite, the catalogue rendered 17 apps and `/apps/registry.json` returned 200 with 17 IDs. All 17 direct app routes rendered nonempty content and each package-local `cenz-apps-theme.css` returned 200. The shareable `?q=tax&category=finance` URL restored one UK Tax Salary Visualiser result; command-palette search for the unique `hotels` tag returned EuroStay, and Arrow Down then Enter opened it.

All 16 legacy mappings now reach their expected app routes with query parameters preserved. Valid serialized state fragments were preserved and restored for Fuel Trip Cost Calculator (`d=42`, `ev=6.5`) and Petrol Station Optimizer (`pa=139.9`, `mpg=45`). An intentionally unknown fragment on those apps normalized to their default serialized state. The retained GPS Speedometer URL `/tools/tools/gps-speedometer/` still served its legacy dashboard. The compatibility changes were merged in tools PR [#8](https://github.com/cenzwong/tools/pull/8), web PR [#3](https://github.com/cenzwong/web/pull/3), and invest-tools PR [#3](https://github.com/cenzwong/invest-tools/pull/3). Original source repositories were not retired.
