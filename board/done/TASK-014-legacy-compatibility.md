---
id: TASK-014
title: "Implement legacy URL compatibility"
priority: high
created: 2026-12-10
depends_on: [TASK-001, TASK-013]
labels: [migration, compatibility]
---

# TASK-014: Implement legacy URL compatibility

Prepare and implement practical old-to-new compatibility in the original repositories, following the inventory and migration assessment.

- [x] Maintain an explicit mapping for identified old URLs and document any paths that cannot be redirected.
- [x] Add suitable static redirect pages and fallback links where practical, preserving query parameters and fragments; retain original content where a redirect cannot safely replace it.
- [x] Verify redirects locally and document changes and deployment dependencies for each original repository. Do not delete or archive a source repository.

## Evidence

Mapped all 17 old application paths in `config/legacy-routes.json`; [`legacy-url-mapping.md`](../../docs/legacy-url-mapping.md) documents destinations, entry files, and live deployment ordering. Added a guarded generator that checks the expected GitHub origin before updating only mapped entry files. Sixteen routes redirect and preserve search and fragment in Chromium; a separate JavaScript-disabled case confirms a usable fallback link. The original GPS Speedometer entry remains in place because its cache-first service worker can continue serving cached content to installed users. `pnpm legacy:redirects:check` confirms the 16 generated pages match and that the retained GPS entry is unchanged from its source `HEAD`. Changes are in local sibling clones only; no commits or pushes were made. The old hubs and all other package assets remain in place.
