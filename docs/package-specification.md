# Application manifest and route specification

The platform uses one manifest format for all deployed applications. Each version 2 `app.json` lives in `src/features/<id>/` and is validated against `schemas/app.schema.json`.

## Manifest

The manifest requires a stable `id`, `name`, `description`, `entry: "App.tsx"`, one or more configured categories, a registered Lucide `icon`, `runtime: "react"` and a standard `layout`. Optional metadata includes tags, type, language, status, featured state, version, dates, legacy paths, source URL and verified capabilities.

```json
{
  "schemaVersion": 2,
  "id": "example-tool",
  "name": "Example Tool",
  "description": "A concise description of the tool.",
  "entry": "App.tsx",
  "categories": ["engineering"],
  "tags": ["calculator", "measurement"],
  "type": "calculator",
  "icon": "gauge",
  "runtime": "react",
  "layout": "calculator"
}
```

## Registry and validation

The registry validates manifest shape, schema version, configured categories, icon names, reserved routes, entry and optional thumbnail paths, duplicate IDs, symlinks and path traversal. Its deterministic output powers catalogue data and Astro static route generation. Categories are metadata rather than filesystem structure, and an application may have multiple categories.

Original HTML is kept only under `tests/fixtures/`. It is not accepted as an application entry, copied to public routes or used to generate the deployed registry. Use only capability claims supported by implementation evidence. Preserve stable app IDs and legacy URL mappings. Record contract changes in [decisions](decisions.md) and update validation, tests and authoring guidance together.
