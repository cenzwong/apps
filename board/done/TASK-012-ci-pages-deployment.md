---
id: TASK-012
title: "Add CI and Pages deployment"
priority: high
created: 2026-12-10
depends_on: [TASK-005, TASK-009]
labels: [ci, deployment]
---

# TASK-012: Add CI and Pages deployment

Automate verification and GitHub Pages publishing for the platform.

- [x] Configure CI to validate packages, build the static output and run appropriate automated and browser checks.
- [x] Configure Pages deployment for `/apps/` with required permissions and record any repository settings or external access needed.
- [x] Verify workflow configuration and build artifacts; distinguish a successful workflow from a verified live deployment.

## Evidence

Added pull-request/main CI and GitHub Pages deployment workflows. Ruby's YAML parser accepts both workflow files. CI validates, builds and runs unit/browser checks; the deployment workflow grants only `pages: write` and `id-token: write`, uploads the static artifact and deploys it. `pnpm test` passed locally and generated the static output with 17 package routes. [Deployment documentation](../../docs/deployment.md) records the required repository setting: Pages source must be GitHub Actions. No remote workflow run or Pages setting change is claimed; live release verification remains in TASK-015.
