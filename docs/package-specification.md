# Package specification

Each `packages/<id>/` contains `app.json` and an application entry, normally `index.html`. A package may include local assets, more HTML pages, documentation and tests. Single HTML files remain first-class; copy their content to `index.html` during migration. Keep original relative structure for multi-file packages. Packages remain directly accessible and independently executable.

Manifest schema version 1 requires `schemaVersion`, stable URL-safe `id`, `name`, `description`, `entry` and one or more `categories`. Optional fields are `tags`, `type`, `icon`, `language`, `status`, `featured`, `version`, `thumbnail`, `offline`, `createdAt`, `updatedAt`, `legacyPaths` and `sourceUrl`. Declare capabilities such as offline operation only after verification. The versioned schema is `schemas/app.schema.json`; categories are centrally configured in `config/categories.json`. The build validates each manifest, package directory and manifest-referenced entry or thumbnail.

Use unique lowercase URL-safe IDs matching the directory name. Reject absolute or escaping file paths, symlinks or traversal that could expose files outside a package, duplicate IDs and conflicts with generated or reserved platform paths such as `assets`, `search` and `registry`. Validate entry and thumbnail paths against actual files. Treat metadata as data, never executable markup. Preserve app source links and document external assets or APIs. Do not publish secrets or unreviewed code.

Initial centrally configured categories are transport, finance, property, engineering, utilities, travel, food-lifestyle, uk-living, productivity and experiments. An app may have multiple categories; display only populated categories unless configured otherwise. Category assignment must not affect its URL.

Changes to this contract should be recorded in [decisions](decisions.md) and reflected in validation, documentation and authoring guidance.
