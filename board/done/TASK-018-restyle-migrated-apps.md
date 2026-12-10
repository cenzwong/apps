---
id: TASK-018
title: "Restyle migrated apps to match the catalogue"
priority: high
created: 2026-12-10
depends_on: [TASK-010, TASK-013]
labels: [design, applications, modernization]
---

# TASK-018: Restyle migrated apps to match the catalogue

Apply the Cenz Apps catalogue visual system to all 17 migrated app interfaces while preserving each app's existing purpose, calculations, data, permissions and workflows.

- [x] Align page backgrounds, typography, surfaces, controls, focus states and responsive presentation with the catalogue tokens.
- [x] Keep each app independently deployable with only package-local runtime assets.
- [x] Exercise each app's main workflow and check desktop, narrow viewport and keyboard focus behavior.
- [x] Deploy the restyled apps and record live route evidence for all 17.

## Evidence

Implementation was merged in PR [#2](https://github.com/cenzwong/apps/pull/2) as `b3ff090f56a76d015746015ad71f5a706b583be3`; action runtime maintenance was merged in PR [#3](https://github.com/cenzwong/apps/pull/3) as `b10e566a0458773f4cb092d3dec626a8ab8dd531`. `pnpm test` passed locally: 10 unit tests, package validation/theme synchronization and a build staging all 17 packages, plus 20 Chromium tests. Browser coverage checks all 17 apps' main workflows, desktop and narrow layouts, theme assets and visible keyboard focus. The canonical theme lives in `templates/cenz-apps-theme.css`, is synchronized into each package with `pnpm theme:sync`, and is checked during validation with `pnpm theme:check`.

The latest Pages deployment, run [#48611171091](https://github.com/cenzwong/apps/actions/runs/48611171091), succeeded for current `main` revision `2bae25215bb70ca7ff2112913071968528d71bd9`; CI run [#48611171403](https://github.com/cenzwong/apps/actions/runs/48611171403) succeeded. Fresh live browser verification loaded all 17 direct app routes with nonempty content and returned HTTP 200 for all 17 package-local `cenz-apps-theme.css` files.
