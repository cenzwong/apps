---
id: TASK-009
title: "Build catalogue discovery"
priority: high
created: 2026-12-10
depends_on: [TASK-004, TASK-005]
labels: [catalogue, discovery]
---

# TASK-009: Build catalogue discovery

Build the catalogue from generated metadata and static registry data.

- [x] Provide useful application cards, launch links, featured apps, application counts, populated category filters and secondary source links.
- [x] Search names, descriptions, categories and tags; support multiple categories per app and a useful empty state.
- [x] Confirm new valid packages appear without editing catalogue source and discovery makes no runtime GitHub API requests.

## Evidence

Implemented the catalogue from the generated registry and category configuration. `pnpm test` passed 9 unit tests, a successful static build with 17 staged packages, and 12 Chromium checks. Browser coverage verifies 17 cards, featured cards, counts, category combinations, search and empty-state recovery. The package-discovery unit test adds a valid fixture and verifies deterministic registry generation without editing catalogue code. The catalogue browser test observed zero external requests.
