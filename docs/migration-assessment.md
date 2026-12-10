# Migration inventory and assessment

Static inventory recorded 2026-12-10 from clean clones of the default `main` branches. This records source evidence, not runtime or live deployment verification. Recheck revisions before importing.

| Repository | Inspected commit | Package form |
|---|---|---|
| `tools` | `5487ed01770847bbc539233598b17f754e32d5f9` | Ten single HTML files and one multi-file PWA under `tools/` |
| `invest-tools` | `5265e0ffe959de25408b32a0624099cf4d7fb85d` | Three `app/<name>/index.html` packages |
| `web` | `9994ff194e7fd70590569cc912579a1375002cf3` | Three website directories; EuroStay includes twelve JSON files |

The 17 application entry points match the handoff inventory. The root `index.html` files are existing collection hubs rather than additional packages. The following maps paths on `cenzwong.github.io` to proposed `/apps/<id>/` routes; old routes and live hosting are not yet verified.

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

## Findings for migration

- GPS Speedometer includes scripts, styles, a manifest and a service worker registered relative to its entry. Its worker's activation deletes every cache whose name differs from `gps-speedometer-v1`, affecting other applications on the shared origin. Correct cache ownership before publishing the migrated worker and test upgrades; its `gps_speedometer_settings_v1` local storage key is shared across paths. Geolocation and motion require device and permission checks.
- EuroStay loads twelve `data/*.json` files with relative fetches. Preserve those files and serve over HTTP. Its checked-in `AGENTS.md` describes an `isLocal` branch absent from the current code; reconcile those instructions on migration. EuroStay loads Tailwind, Lucide and Google Fonts remotely.
- OptionFlow and Spread Betting Risk Advisor load Tailwind and Chart.js remotely. Range Trading Hub uses Tailwind, KaTeX and Google Fonts. Spark Sizing Calculator loads Tailwind, Font Awesome and Google Fonts; Wheel of Names loads Tailwind and Google Fonts; evergrate uses Google Fonts. Preserve and document these dependencies and do not assume offline capability.
- Several tools encode state in query strings or fragments; Google to Apple Maps also documents specific legacy query URLs. Sixteen local compatibility pages preserve both query strings and fragments and are browser-tested. The GPS Speedometer legacy route is retained because its offline service worker can keep serving its cached entry; live behavior awaits release verification.
- The `tools` and `invest-tools` root hubs use the GitHub API at runtime; replace hub discovery at build time, while leaving package logic independent. No tracked `.github` workflow was found in these three source trees. The GitHub Pages API reports all three sites built from the root of `main` using the legacy branch-based build, with the expected `/tools/`, `/invest-tools/` and `/web/` site URLs. Published revisions and old URL behaviour still require live verification.
- The initial static scans did not establish exhaustive runtime network, storage, asset or business-logic behaviour. The browser evidence below covers all entry routes and representative workflows, but it does not establish every app's complete behavior, offline support, device behavior or every formula.

## Migration verification evidence

Verified locally on 2026-12-10 against the source commits above:

- All 17 manifests validate and the built registry contains 17 unique routes. A Playwright Chromium pass loaded each direct `/apps/<id>/` route from the built preview and received HTTP 200.
- At migration time, the ten single-file tools and three investment app entries were byte-identical to their recorded source commit HTML. The old source entry files are now replaced by local compatibility pages; migrated package contents retain the original application HTML. The GPS Speedometer's app files and assets were copied; its worker is the deliberate exception and only changes the cache name and cleanup scope to `cenz-apps-gps-speedometer-*`. Its script, style, manifest and support files are present in the package.
- All three `web` packages preserve their source files. EuroStay includes all twelve `data/*.json` files; Chromium loaded twelve brand cards at the package-relative route and its filters worked with remote CDNs blocked.
- A browser comparison loaded the original UK Tax Salary Visualiser file from the `tools` checkout and the migrated route at the same time. At £50,000, both displayed annual UK take-home `£39,520`, Scotland `£37,992`, and Scottish monthly `£3,166`. The repeatable browser suite records those source-derived values for future checks.
- The GPS Speedometer service-worker check created a cache owned by another app and an old cache with the GPS prefix. Activation retained the other app cache and its own `cenz-apps-gps-speedometer-v1` cache, while removing only the stale GPS-prefixed cache. The existing `gps_speedometer_settings_v1` storage key remains unchanged to preserve current settings.
- The catalogue browser test observed no external requests while opening and filtering the registry. App packages still have the external CDN/API/font dependencies listed above; no offline claim is made.

The repeatable local check is `pnpm test`: 9 unit tests and 12 Chromium browser checks pass. It exercises search, tags, categories, the multi-category salary app, empty results, favourites, recent launches, themes, responsive navigation, EuroStay's data flow, GPS cache isolation, salary baselines, all direct routes and all 16 redirect mappings with query and fragment preservation. The original GPS Speedometer entry was verified unchanged against its source checkout. The browser suite does not cover device geolocation or motion permissions, every app's full business logic, assistive-technology output or live CDN availability. Those remain explicit release limitations rather than inferred passes.

## Legacy route compatibility

Sixteen mapped application entry files in the local `tools`, `invest-tools` and `web` clones contain static redirects to their `/apps/<id>/` destinations. The generated redirects preserve query strings and fragments when JavaScript is enabled and provide a direct fallback link otherwise. Browser coverage exercised all 16 redirect mappings with query and fragment state. The original GPS Speedometer entry remains unchanged because its cache-first service worker can keep serving an installed app's cached entry offline. The redirect generator verifies each clone's GitHub origin, and `pnpm legacy:redirects:check` passed for all redirectable routes. The source changes are uncommitted and unpushed; no hub, package asset, repository or unrelated source file was changed. See [the full legacy URL map](legacy-url-mapping.md).

Live release acceptance remains blocked. The live `/apps/` URL returned GitHub Pages 404 on 2026-12-10. The redirects must not be published until the new site and its direct routes are live and checked. No original repository was pushed, deleted or archived.

## Tooling reference

The local blog uses Astro static output with an explicit Pages base, TypeScript, pnpm and mise; it separates validation from deployment and uses Vitest, Playwright and GitHub Pages artifacts. Reuse these conventions where useful, rather than blog-specific diagram, search indexing, content or performance infrastructure. Its local configuration pins Node 26.13.1 and pnpm 10.15.0; project-specific versions must be pinned and verified in the new lockfile.
