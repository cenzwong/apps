# Cenz Apps

Cenz Apps is a static application suite built with Astro, React and strict TypeScript. The Cenz Technical Console provides a registry-backed catalogue, shared navigation, semantic themes, common controls and responsive layouts. Application routes are static and work directly beneath GitHub Pages’ `/apps/` base path; no application backend is required.

All 17 applications now use version 2 React feature modules. Astro reads each `app.json` under `src/features/` to generate the catalogue and direct routes. The previous HTML implementations are retained as test fixtures, not as deployed routes. GPS Speedometer keeps its app-scoped service worker and the project’s legacy URL map remains in place.

Use the versions pinned in `mise.toml`, then run `mise run setup`, `pnpm validate`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build` and `pnpm test:browser`. Start local development with `pnpm dev`; inspect the built site with `pnpm preview`.

Read [application authoring](docs/authoring.md), the [architecture](docs/architecture.md), [design system](docs/design-system.md), [deployment guide](docs/deployment.md), [migration record](docs/migration.md) and [legacy URL map](docs/legacy-url-mapping.md) before changing platform behavior.
