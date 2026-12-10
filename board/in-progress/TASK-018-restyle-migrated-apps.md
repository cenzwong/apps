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
- [ ] Deploy the restyled apps and record live route evidence for all 17.

## Evidence

Implementation is merged to `main` at `b3ff090f56a76d015746015ad71f5a706b583be3`; live deployment remains pending. `pnpm test:unit` passes (10 tests), `pnpm build` validates and stages all 17 independently deployable packages, and the full Playwright suite passes in Chrome Canary (14 tests). The merged Pages workflow run `48584815097` passed its build job, including validation and the Playwright suite, but its deploy job remains `waiting`. The pending-deployment API reports the `github-pages` environment with no listed reviewers and `current_user_can_approve: false`, matching a [GitHub Community report](https://github.com/orgs/community/discussions/210403) about a stuck approval request (community evidence, not a GitHub diagnosis). The shared browser was signed out during review, so its missing run controls do not establish whether the signed-in user can cancel. Browser coverage checks all 17 routes at 1280px and 390px, local theme asset responses, 3px keyboard focus, and one primary workflow per app. A manual screenshot pass reviewed Evergrate, Laksa Universe, GPS Speedometer, Range Trading Hub, Spark Sizing Calculator, Wheel of Names, UK Tax Salary Visualiser, and EuroStay. Representative responsive screenshots were captured under `/tmp/apps-restyle-<app>-<width>.png`. The theme is sourced from `templates/cenz-apps-theme.css` and synchronized into each package with `pnpm theme:sync`; `pnpm theme:check` is part of package validation. After the deploy job runs, check the catalogue, registry, each app route and local theme asset at `https://cenzwong.github.io/apps/` before moving this ticket to done.
