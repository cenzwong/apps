---
id: TASK-017
title: "Add discovery enhancements"
priority: low
created: 2026-12-10
depends_on: [TASK-015]
labels: [enhancement, catalogue]
---

# TASK-017: Add discovery enhancements

After release acceptance, improve fast and shareable discovery.

- [x] Provide a keyboard-accessible command palette, searchable tags and shareable category and search URLs.
- [x] Ensure URL state restores the intended results and works under the Pages base path.
- [x] Verify keyboard and browser navigation, empty results and responsive presentation.

## Evidence

Added a native modal quick-launch palette opened from the search control or Ctrl/Cmd+K. It searches each app's name, description and tags; Arrow Down/Up moves through results, Enter launches the focused app, Escape closes the modal, and focus returns to its trigger. Added user-search tags to all 17 package manifests. Catalogue search and category filters synchronize `q` and `category` query parameters under `/apps/`, preserve unrelated query/hash state, and restore results on reload and browser back/forward. Existing direct app URLs and launch links are unchanged.

Verification: `PLAYWRIGHT_BROWSERS_PATH=/private/tmp/cenz-apps-playwright pnpm test` passed (10 unit tests, static build with all 17 packages staged, and 20 Chromium browser tests). Browser coverage includes real manifest tag search in both catalogue and palette, keyboard launch and empty state, shared search/category URLs under `/apps/`, browser history navigation, responsive widths, all direct app routes, and the previously completed catalogue preferences flows.
