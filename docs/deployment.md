# GitHub Pages deployment

Astro outputs static files under the existing `/apps/` project base. The GitHub Actions workflow builds to `dist/`, tests the result and publishes it through GitHub Pages. Deployment runs on pushes to `main` and manual workflow dispatch; the current workflow uses Node 26 and GitHub Actions Node 24-compatible releases to avoid the Node 20 runtime deprecation notice.

## Checks before release

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm validate
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:browser
pnpm preview
```

The CI workflow performs validation, type checking, unit/browser tests and the production build before deployment. Keep the GitHub Pages permissions (`pages: write`, `id-token: write`) and the `github-pages` environment required by the deployment action. The source repositories and their deployment settings are not modified by this workflow.

## Local and live verification

Playwright serves the built site locally at `http://127.0.0.1:4323/apps/`. Local checks prove only the built revision and the paths and interactions exercised by tests. After a successful deployment, record the workflow run and deployed commit, then verify the live catalogue, direct app routes, query/fragment restoration and legacy redirects in the release ticket. Do not describe a pending workflow as deployed, and do not describe automated tests as physical-device or assistive-technology verification.
