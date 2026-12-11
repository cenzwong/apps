# Migration inventory and assessment

Historical source inventory recorded 2026-12-10 from clean clones of the source repositories' default `main` branches. It captures what was present before migration and is not current release status. The current implementation and verification evidence are in the [migration record](migration.md) and [legacy URL map](legacy-url-mapping.md).

| Repository | Inspected commit | Package form |
|---|---|---|
| `tools` | `5487ed01770847bbc539233598b17f754e32d5f9` | Ten single HTML files and one multi-file PWA under `tools/` |
| `invest-tools` | `5265e0ffe959de25408b32a0624099cf4d7fb85d` | Three `app/<name>/index.html` packages |
| `web` | `9994ff194e7fd70590569cc912579a1375002cf3` | Three website directories; EuroStay includes twelve JSON files |

The 17 application entry points matched the handoff inventory. The root `index.html` files were collection hubs rather than additional application packages. The following was the pre-migration mapping from paths on `cenzwong.github.io` to their planned `/apps/<id>/` routes; current redirect and live status is recorded in the linked migration documents.

| Old path | Proposed app ID |
|---|---|
| `/tools/tools/ev-petrol-price-converter.html` | `ev-petrol-price-converter` |
| `/tools/tools/fuel-economy-converter.html` | `fuel-economy-converter` |
| `/tools/tools/fuel-trip-cost-calculator.html` | `fuel-trip-cost-calculator` |
| `/tools/tools/google2applemap.html` | `google-to-apple-maps` |
| `/tools/tools/gps-speedometer/` | `gps-speedometer` |
| `/tools/tools/petrol-station-optimizer.html` | `petrol-station-optimizer` |
| `/tools/tools/uk-tax-salary-visualiser.html` | `uk-tax-salary-visualiser` |
| `/tools/tools/spark-sizing-calculator.html` | `spark-sizing-calculator` |
| `/tools/tools/iphone-grid-studio.html` | `iphone-grid-studio` |
| `/tools/tools/qr-code-generator.html` | `qr-code-generator` |
| `/tools/tools/wheel-of-names.html` | `wheel-of-names` |
| `/invest-tools/app/optionflow/` | `optionflow` |
| `/invest-tools/app/Range-Trading-Hub/` | `range-trading-hub` |
| `/invest-tools/app/Spread-Better-Risk-Advisor/` | `spread-betting-risk-advisor` |
| `/web/eurostay/` | `eurostay` |
| `/web/laksa-universe/` | `laksa-universe` |
| `/web/evergrate/` | `evergrate` |

## Initial source findings

The following findings describe the legacy implementations inspected before migration. Their current implementation or remaining limits are recorded in the per-app migration record.

- GPS Speedometer's original worker deleted caches outside its ownership. The migrated worker now uses the `cenz-apps-gps-speedometer-*` prefix and preserves `gps_speedometer_settings_v1`; physical sensor and permission behavior remains device-specific.
- EuroStay's twelve JSON records became local typed data, removing runtime fetches. Its stale source guidance was not carried into the feature.
- Legacy pages used external CDNs and fonts. The migrated routes use local styles, icons, data and charts; app-specific outbound links and browser APIs are listed in the [migration record](migration.md).
- Several tools encode state in query strings or fragments; Google to Apple Maps also accepts its legacy query modes. Sixteen legacy entries redirect while preserving query strings and fragments. The original GPS Speedometer route remains available for installed users. All these paths were checked live after deployment.
- The old `tools` and `invest-tools` root hubs used the GitHub API at runtime. They remain outside this application migration; the Cenz Apps catalogue itself uses its local validated registry. The source repositories and their Pages settings were not otherwise changed. Application redirect changes were merged in tools PR [#8](https://github.com/cenzwong/tools/pull/8), web PR [#3](https://github.com/cenzwong/web/pull/3), and invest-tools PR [#3](https://github.com/cenzwong/invest-tools/pull/3).
- The initial static scans did not establish exhaustive runtime network, storage, asset or business-logic behavior. Later browser evidence covered all entry routes and the listed app workflows, but it does not establish every possible input, physical-device behavior, assistive-technology acceptance or independent validation of source models.

## Migration verification evidence

Verified locally on 2026-12-10 against the source commits above:

- All 17 manifests validate and the built registry contains 17 unique routes. A Playwright Chromium pass loaded each direct `/apps/<id>/` route from the built preview and received HTTP 200.
- At migration time, the ten single-file tools and three investment app entries were byte-identical to their recorded source commit HTML. The old source entry files are now replaced by local compatibility pages; migrated package contents retain the original application HTML. The GPS Speedometer's app files and assets were copied; its worker is the deliberate exception and only changes the cache name and cleanup scope to `cenz-apps-gps-speedometer-*`. Its script, style, manifest and support files are present in the package.
- At migration time, all three `web` packages retained their source content in the test fixtures. EuroStay's original twelve `data/*.json` records were verified in the fixture; the migrated feature later consolidated them into local typed data. Chromium loaded the source-derived brand cards and its filters worked with remote CDNs blocked.
- A browser comparison loaded the original UK Tax Salary Visualiser file from the `tools` checkout and the migrated route at the same time. At £50,000, both displayed annual UK take-home `£39,520`, Scotland `£37,992`, and Scottish monthly `£3,166`. The repeatable browser suite records those source-derived values for future checks.
- The GPS Speedometer service-worker check created a cache owned by another app and an old cache with the GPS prefix. Activation retained the other app cache and its own `cenz-apps-gps-speedometer-v1` cache, while removing only the stale GPS-prefixed cache. The existing `gps_speedometer_settings_v1` storage key remains unchanged to preserve current settings.
- The catalogue browser test observed no external requests while opening and filtering the registry. The migrated feature apps no longer depend on the legacy CDNs and remote fonts; outbound links and browser APIs are listed in the current [migration inventory](migration.md).

The repeatable local check is `pnpm test`: 9 unit tests and 12 Chromium browser checks pass. It exercises search, tags, categories, the multi-category salary app, empty results, favourites, recent launches, themes, responsive navigation, EuroStay's data flow, GPS cache isolation, salary baselines, all direct routes and all 16 redirect mappings with query and fragment preservation. The original GPS Speedometer entry was verified unchanged against its source checkout. The browser suite does not cover device geolocation or motion permissions, every app's full business logic, assistive-technology output or live CDN availability. Those remain explicit release limitations rather than inferred passes.

## Legacy route compatibility

At the time of this initial inventory, redirects existed only in the local source clones and the new site was not live. The later release superseded that status: the redirect changes were merged into their source repositories, then all 17 new app routes and all 16 redirectable routes were checked live on 2026-12-11. The original GPS URL remains available. See the [current legacy URL map](legacy-url-mapping.md) and [completed verification ticket](../board/done/TASK-024-complete-migration-verification-cleanup.md).

## Tooling reference

The local blog uses Astro static output with an explicit Pages base, TypeScript, pnpm and mise; it separates validation from deployment and uses Vitest, Playwright and GitHub Pages artifacts. Reuse these conventions where useful, rather than blog-specific diagram, search indexing, content or performance infrastructure. Its local configuration pins Node 26.13.1 and pnpm 10.15.0; project-specific versions must be pinned and verified in the new lockfile.
