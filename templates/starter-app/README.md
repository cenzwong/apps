# New Cenz App

Describe the application's purpose, inputs, outputs, storage, network requests, permissions and offline behavior.

## Start here

Copy this directory to `src/features/<app-id>/`, then update `app.json`, the component title, labels and description. The example adds two numbers so the UI, domain-module boundary and unit-test pattern are all visible without adding a package dependency.

Copy `domain/add-values.test.ts` to `tests/unit/<app-id>.test.ts` and change its import to `../../src/features/<app-id>/domain/add-values`. Tests run from `tests/unit/` through `pnpm test:unit`.

The build discovers manifests under `src/features/` and creates the static `/apps/<app-id>/` route. Use the shared controls and semantic tokens. Do not add a feature-local `index.html`; Astro owns the document and route.
