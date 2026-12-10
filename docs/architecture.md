# Architecture

Cenz Apps is a static catalogue and distribution site for independent browser applications. Each `packages/<id>/` directory owns its application; the platform owns discovery, validation, staging, navigation and publishing. Apps do not require the catalogue runtime and may use any browser-compatible technology.

At build time the platform scans package manifests, validates them and their files, creates deterministic registry data, renders the catalogue and stages each package at `/apps/<id>/`. `packages/` is not part of the public URL. Registry JSON is derived, never a manually maintained list. Category configuration is central and categories are independent of application types. The platform uses static client-side search; no backend, database or GitHub API is needed for catalogue discovery.

Astro generates the shell under the GitHub Pages `/apps/` base. Package-relative assets and multipage links must remain intact. Paths such as `assets`, `search` and `registry.json` are reserved against package collisions. The platform supplies a design system without injecting code or CSS into packages.

All applications share the `cenzwong.github.io` origin. Published code is trusted and must be reviewed; directory paths do not isolate local storage, IndexedDB, caches or service workers. Namespace new storage and caches, constrain worker scope and deletion, validate paths, render metadata as text, document network dependencies, and never publish credentials. TASK-001 identified an existing worker that deletes unrelated caches; fix that narrowly before deployment.

See [package specification](package-specification.md), [migration assessment](migration-assessment.md), [delivery plan](delivery-plan.md), and the [original handoff](../handoff.md).
