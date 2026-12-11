# Architecture

Cenz Apps is a static Astro site. Astro generates the GitHub Pages documents and direct `/apps/<id>/` routes; React and strict TypeScript power each application and the shared interactive shell. The published site contains static HTML, CSS, JavaScript and local assets. It has no application server, database or private credentials.

## Toolchain versions

`mise.toml` pins Node.js 26.13.1 and pnpm 10.15.0. The lockfile pins Astro 5.18.2, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5, Biome 2.6.10, Vitest 5.1.2 and Playwright 1.65.2. CI uses the same project-pinned Node and pnpm versions.

## Registry and routing

Each application has one authoritative version 2 `app.json` beside its implementation in `src/features/<id>/`. `pnpm validate` checks that registry, and Astro builds each manifest into the catalogue metadata and a real static route. Category navigation, search, app details and route generation all consume the generated registry.

Astro mounts the registered feature at its stable `/apps/<id>/` route. Keep assets relative to the application or use `import.meta.env.BASE_URL` so GitHub Pages’ `/apps/` project base continues to work. Native links and static routes are the routing baseline; no client-side router or Pages SPA fallback is required.

Original application sources are preserved under `tests/fixtures/` for regression comparison. They are not read by route generation or deployment. Legacy redirects remain configured in `config/legacy-routes.json`. GPS Speedometer’s service worker and web app manifest are stored in `public/gps-speedometer/`; Astro publishes them at `/apps/gps-speedometer/manifest.json` and `/apps/gps-speedometer/service-worker.js` under the configured Pages base.

## Dependency direction

```text
Astro routes and platform services
              ↓
React application features
              ↓
Application patterns and standard layouts
              ↓
Shared UI primitives and semantic tokens
```

Business logic belongs in feature domain modules and should remain independent of React where practical. A feature must not import another feature. Shared platform code must not import application implementations except through validated registry metadata and route registration.

## Build and safety

`pnpm build` validates application manifests and writes the static site to `dist/`. Every app must have a real route that supports direct visits, refresh, bookmarks and browser history. Do not edit generated output by hand.

All apps share the `cenzwong.github.io` origin. Namespace local storage and caches, restrict service-worker scope and cleanup, validate paths and imported values, render user content as text, and document network and permission requirements. See the [Technical Console handoff](technical-console-handoff.md), [migration record](migration.md), [legacy URL map](legacy-url-mapping.md) and [deployment guide](deployment.md).
