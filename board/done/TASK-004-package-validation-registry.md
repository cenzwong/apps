---
id: TASK-004
title: "Validate packages and generate the registry"
priority: high
created: 2026-12-10
depends_on: [TASK-002, TASK-003]
labels: [packages, registry]
---

# TASK-004: Validate packages and generate the registry

Implement manifest-driven discovery and a deterministic static registry.

- [x] Define and document a versioned schema with the required and optional handoff fields and centrally extensible categories.
- [x] Reject invalid manifests, duplicate or unsafe IDs, missing entries or referenced assets, path traversal and reserved or conflicting routes.
- [x] Discover manifests from packages without a manually maintained application list; produce deterministic registry JSON and safe catalogue data.
- [x] Verify representative valid and invalid packages, including duplicate IDs and missing entry points.

## Evidence

`pnpm run validate`, `pnpm run test:unit` (5 passing cases), and `pnpm build` passed on 2026-12-10. The validator uses `schemas/app.schema.json` and `config/categories.json`; it rejects invalid fields, duplicate and reserved IDs, directory mismatches, unknown categories, unsafe paths, missing entries and symlinks. It writes deterministic, ID-sorted `public/registry.json` and escapes HTML-sensitive characters in the serialized output. Tests use temporary package trees and cover invalid and empty catalogues.
