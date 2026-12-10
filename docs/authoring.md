# Authoring an application

Each application is a static package in `packages/<id>/`. The ID is stable and URL-safe; changing it changes the published URL. Start by copying `templates/starter-app/` to a new package directory, then edit `app.json`, the entry file and its README.

## Manifest

`app.json` is the catalogue source of truth. Its required fields are `schemaVersion`, `id`, `name`, `description`, `entry` and `categories`. The ID must match the package directory. Choose category IDs from `config/categories.json`; an app can have several categories. Add tags that a user is likely to search for. Optional metadata is described by `schemas/app.schema.json`.

Keep the entry and all assets in the package. Use relative asset URLs so they resolve at `/apps/<id>/`. Single-file HTML, multi-page HTML, and applications compiled from browser-compatible frameworks are supported when the published package is static. Applications do not share a backend or runtime.

Document external APIs, CDNs, fonts, browser permissions, storage and any offline limitations in the package README. Do not claim offline support unless you have verified it. Shared-origin service workers and browser storage must use app-specific names and must not clear or overwrite another package's state.

## Local setup and commands

Install the Node and pnpm versions pinned in `mise.toml`, then run:

```sh
mise run setup
pnpm test:unit
pnpm build
pnpm test:browser
pnpm dev
pnpm preview
```

`pnpm dev` validates and stages packages before starting Astro. `pnpm build` validates, stages, and writes the static site to `dist/`. `pnpm preview` serves the generated output locally. New valid package manifests are discovered by the registry generator; no catalogue source edit is needed.

`pnpm test` runs unit checks, a fresh static build and Chromium checks for catalogue discovery, preferences, responsive navigation and all direct app routes. The separate commands above are available for focused work. On a new machine, install the Playwright Chromium browser with `pnpm exec playwright install chromium`.

Before proposing a package, open its direct route from the local server, exercise its principal workflow, check keyboard and mobile use, and review browser console/network errors. State which of these checks you actually performed. A passing schema check or build does not establish formula accuracy, accessibility, offline capability, device permission behavior or production deployment.
