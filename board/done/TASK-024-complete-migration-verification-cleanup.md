---
id: TASK-024
title: "Complete migration verification and cleanup"
priority: high
created: 2026-12-11
depends_on: [TASK-023]
labels: [technical-console, migration]
---

# TASK-024: Complete migration verification and cleanup

Verify every app and compatibility route, capture screenshots, document limitations, retire obsolete infrastructure and verify deployment.

- [x] Validate all 17 React app manifests, routes and legacy redirects.
- [x] Capture desktop and mobile screenshots for every app, plus catalogue and UI Playground references.
- [x] Remove the obsolete package staging, theme-sync and package-validation pipeline while retaining legacy HTML under test fixtures.
- [x] Modernize GitHub Actions runners/actions and add lint to CI and deployment verification.
- [x] Pass lint, TypeScript, unit, production build and full browser verification on the merge candidate.
- [x] Merge to `main`, then verify the Pages deployment and live routes on that revision.

## Verification evidence

- `pnpm validate`: 17 React applications registered.
- `pnpm lint`: passed; 140 files checked with no diagnostics.
- `pnpm typecheck`: passed (`tsc --noEmit`).
- `pnpm test:unit`: 57 passed (8 Node checks and 49 Vitest tests).
- `pnpm build`: passed; 19 static routes generated.
- `pnpm test:browser --workers=1`: 49 passed. Coverage includes all app workflows, old routes, search/keyboard behavior and responsive checks at 320, 375, 390, 768, 1024, 1440 and 1920 pixels.
- GitHub Actions runs browser checks with one worker. Its static preview maps the `/apps/` repository prefix to the build output, so public asset paths and the GPS service worker are exercised at their Pages deployment URLs. Catalogue checks wait for shell hydration before interaction.
- Screenshots: `docs/screenshots/technical-console/all-apps/` contains 34 app captures (17 desktop and 17 mobile); the containing directory also includes catalogue and Playground captures.
- PR [#7](https://github.com/cenzwong/apps/pull/7) merged to `main` as `2769a31` on 2026-12-11. Main CI and the Pages deployment run both completed successfully.
- Live `https://cenzwong.github.io/apps/` shows the 17-app catalogue. All 17 registry routes returned HTTP 200. GPS Speedometer’s live demo opened; its manifest and service-worker files returned HTTP 200, and its worker activated and controlled the page at the expected app scope.

## Final audit update — 2026-12-11

- GitHub Actions on main revision `0523ddec767331a9922d3e33c5ea0d24d8810d14`: CI run [#20](https://github.com/cenzwong/apps/actions/runs/48854137213) and Pages deployment run [#8](https://github.com/cenzwong/apps/actions/runs/48854137165) both succeeded.
- A live browser pass confirmed all 17 new app routes rendered their expected titles and content, all 16 redirectable legacy URLs reached their mapped destinations, and the original GPS Speedometer URL remained available. The new GPS manifest and worker assets loaded; the browser console recorded no errors.
- A fresh local `pnpm build` after this audit generated 19 static routes from 17 validated app manifests, and `pnpm typecheck` passed. The build-size snapshot is recorded in `docs/migration.md`.
- Final local recheck: `pnpm lint` passed across 142 files; `pnpm test:unit` passed 60 checks (8 Node and 52 Vitest, including the starter test example); `pnpm test:browser --workers=1` passed all 49 browser checks.
- These results cover web routes and browser automation. They do not establish physical GPS/motion behavior, device permissions, assistive-technology acceptance, real QR scanning or independent validation of tax/investment assumptions.

## Verification boundary

Physical GPS and motion sensors, device permissions, wake lock and live-device offline startup; real QR scanning; assistive-technology use; clipboard permissions; and external-service behavior were not established by desktop browser automation. The salary and investment models retain source assumptions and were not independently reviewed as legal or financial advice.
