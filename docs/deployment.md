# GitHub Pages deployment

Astro builds a static site with the `/apps/` base in `astro.config.mjs`. The deploy workflow builds and verifies the site, uploads `dist/` as a Pages artifact, then deploys it with the GitHub Pages OIDC actions. CI runs on pull requests and pushes to `main`; deployment runs on pushes to `main` and can also be started manually.

## Repository setup

In the `cenzwong/apps` repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Keep the workflow permissions for `pages: write` and `id-token: write`; GitHub supplies the deployment identity. No personal access token, API key, backend or custom build service is required.

The source repositories remain separate and are not changed by this workflow. Enabling this workflow does not establish that a run succeeded or that the live site and old URLs are correct. Record the deployed commit and live route checks in the release ticket after a successful deployment.

## Local rehearsal

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm validate
pnpm test:unit
pnpm build
pnpm test:browser
pnpm preview
```

The browser suite serves the built site at `http://127.0.0.1:4323/apps/`, verifies catalogue interactions and app routes, and captures desktop/mobile QA screenshots in `/tmp/`. Local checks do not replace CI or live release verification.
