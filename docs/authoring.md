# Authoring an application

Applications use strict TypeScript and React. Put a feature in `src/features/<id>/` with a version 2 manifest, `App.tsx`, domain logic, focused tests and documentation where the feature needs it. Compose the interface from shared components and semantic tokens.

## Create a feature

1. Copy `templates/starter-app/` into `src/features/<id>/` and use the matching kebab-case ID. The template includes a typed domain example and a small unit-test example.
2. Update `app.json` with a unique ID, an existing category, a registered Lucide icon, accurate tags, `runtime: "react"` and a standard `layout`.
3. Export the application from `App.tsx`; keep calculations and business rules in a domain module.
4. Put unit tests under `tests/unit/` so `pnpm test:unit` runs them. Copy the starter's `domain/add-values.test.ts` example into that directory and update its import. Add browser coverage for the main workflow, URL state and any storage or browser API behavior.
5. Document external requests, fonts, permissions, storage and offline behavior accurately.
6. Verify the direct route on desktop and mobile and record anything that still needs a real device or assistive technology.

```text
src/features/example-tool/
├── app.json
├── App.tsx
├── styles.css
├── domain/
│   └── add-values.ts
└── components/   # Add only when focused UI modules improve the feature

tests/unit/example-tool.test.ts   # Copy and adapt the template test example
```

The registry discovers manifests automatically and Astro emits `/apps/<id>/` as a static route. Do not add entries to a second manually maintained application list or use root-relative asset paths that fail under the `/apps/` base. The original hand-written implementations under `tests/fixtures/` are test inputs, not places to author deployed applications.

## Local setup and checks

Use the Node and pnpm versions pinned in `mise.toml`, then run:

```sh
mise run setup
pnpm validate
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:browser
pnpm dev
pnpm preview
```

`pnpm dev` validates the application registry before starting Astro. `pnpm build` creates the static site in `dist/`; `pnpm preview` serves that build. Browser checks use a local preview and Chromium. Automated checks do not establish physical-device sensor behavior, assistive-technology acceptance, legislation accuracy or a live deployment.

For shared controls, layouts, tokens and responsive conventions, see the [design system](design-system.md), [component guidelines](component-guidelines.md) and [application layouts](application-layouts.md). The integrated `/apps/ui-playground/` demonstrates production components and copyable examples.
