# Cenz Apps engineering guidance

Cenz Apps is a shared static platform built with Astro, React and TypeScript. All 17 deployed applications use version 2 manifests under `src/features/`; the validated registry powers the catalogue and static routes. Historical HTML sources live under `tests/fixtures/` and must not be used for deployed route generation.

## Application architecture

- New application UI and business logic use strict TypeScript and React in `src/features/<id>/`.
- Astro owns static document structure, metadata, route generation and GitHub Pages integration. Do not add another router or backend.
- Register features through one version 2 `app.json` manifest. The manifest and generated registry are the source of truth for routes and catalogue data.
- Keep business logic independent of React where practical. Keep features isolated from other features and compose shared platform code downward through `src/components/application/`, `src/components/ui/`, `src/layouts/` and `src/platform/`.
- Use shared components and Cenz Technical Console tokens. Do not duplicate shared controls or hardcode feature theme colours.
- Use Lucide icons and the shared theme and density preferences. Support dark, light and system themes and narrow layouts.
- Do not add an application backend, credentials, another frontend framework or a dependency without a concrete need.

## Migration and compatibility

- Before changing an application, inspect its manifest, README, source and tests. Preserve formulas, content, query parameters, URL fragments, storage formats and browser capabilities unless the migration record documents an intentional change.
- Preserve stable application IDs, `config/legacy-routes.json` compatibility and GPS Speedometer’s service-worker route.
- Do not create independent HTML packages or restore the retired package-staging and package-theme pipelines.
- Keep storage, caches and service workers scoped to the owning application. Treat URLs and imported data as untrusted; do not use `eval` or unsafe HTML injection.
- Document external requests, fonts, permissions, offline limits and storage compatibility accurately. Never commit secrets or private data.

## Design and accessibility

- Follow `docs/design-system.md`, `docs/component-guidelines.md` and `docs/application-layouts.md`.
- Use semantic tokens for colours, type, spacing and density. Use standard layouts where they fit; do not force editors or content tools into generic cards.
- Use semantic HTML, associated labels, visible keyboard focus, keyboard-accessible dialogs and menus, readable contrast, reduced-motion support and text alternatives for charts.
- Keep touch controls usable at mobile sizes and prevent page-level horizontal overflow.

## Verification

Run the relevant checks before claiming completion:

```sh
pnpm validate
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:browser
```

Open the direct `/apps/<id>/` route and exercise its main workflow. Check desktop and narrow mobile layouts, keyboard interactions and browser errors. Record what was checked and what remains unverified. Builds and automated tests do not prove live deployment, assistive-technology acceptance, physical-device sensor behavior, offline behavior or external-service correctness.

Keep tickets and migration evidence current. Do not edit generated deployment output under `dist/` by hand.
