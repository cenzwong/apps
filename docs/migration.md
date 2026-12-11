# Technical Console migration record

The 17 application entry points are implemented as React features with TypeScript domain modules where appropriate. Each version 2 `src/features/<id>/app.json` is validated by `pnpm validate`; Astro generates its static `/apps/<id>/` route from the validated registry. Original source files are retained under `tests/fixtures/` for regression comparisons and are not part of deployed route generation.

## Application inventory

This inventory records the original entry point, migrated feature, key preservation or intentional changes, and regression evidence. Each linked feature README records its app-specific behavior and limitations. Storage, runtime requests, browser capabilities and offline boundaries for every app follow in the second table.

| Application | Original entry → migrated implementation → public route | Preserved behavior, intentional changes and regression evidence |
|---|---|---|
| Fuel Trip Cost Calculator | `tools/tools/fuel-trip-cost-calculator.html` → `src/features/fuel-trip-cost-calculator/` → `/apps/fuel-trip-cost-calculator/` ([notes](../src/features/fuel-trip-cost-calculator/README.md)) | Retains source constants, units, currency formatting, rounding and hash keys `d`, `du`, `ev`, `eu`, `pv`, `pu`, `c`, `dp`. Tests compare representative UK, US and metric cases, invalid inputs, formatting, clear/rounding and shared state. |
| UK Tax Salary Visualiser | `tools/tools/uk-tax-salary-visualiser.html` → `src/features/uk-tax-salary-visualiser/` → `/apps/uk-tax-salary-visualiser/` ([notes](../src/features/uk-tax-salary-visualiser/README.md)) | Retains 2026/27 assumptions, UK and Scotland, annual/monthly views, tax and NI breakdown, marginal rate and charts; adds keyboard chart selection. Regression checks compare six salary values in each region and period. Tax assumptions are not an independent legal review. |
| Spark Sizing Calculator | `tools/tools/spark-sizing-calculator.html` → `src/features/spark-sizing-calculator/` → `/apps/spark-sizing-calculator/` ([notes](../src/features/spark-sizing-calculator/README.md)) | Retains sizing inputs, YARN and theoretical modes, whiteboard/node display, estimates and generated command. Tests compare default and alternate allocation outputs. The 8 partitions/GB and 17 seconds/wave assumptions remain estimates, not measured performance. |
| QR Code Generator | `tools/tools/qr-code-generator.html` → `src/features/qr-code-generator/` → `/apps/qr-code-generator/` ([notes](../src/features/qr-code-generator/README.md)) | Retains the local MIT-licensed encoder, UTF-8 handling, 2,200-byte limit, URL fragment, edit/view modes and PNG export. Browser tests compare ASCII/Unicode output pixels and cover fragments, limits and downloads. Physical scanning and clipboard permission are device/browser dependent; shared links expose their contents. |
| Fuel Economy Converter | `tools/tools/fuel-economy-converter.html` → `src/features/fuel-economy-converter/` → `/apps/fuel-economy-converter/` ([notes](../src/features/fuel-economy-converter/README.md)) | Retains all four unit fields, source constants, precision, clear/share and `?l100=` state. Regression coverage compares conversions, both rounding modes, link restoration and clear behavior with the source. |
| Google to Apple Maps Converter | `tools/tools/google2applemap.html` → `src/features/google-to-apple-maps/` → `/apps/google-to-apple-maps/` ([notes](../src/features/google-to-apple-maps/README.md)) | Retains coordinate/query/place extraction, `q`, `ui`, `api` and `redirect` modes, help and copy. Tests cover supported input forms and all modes. Opening a result delegates to Apple Maps; that external service is outside this app's control. |
| EV vs Petrol Cost Comparison | `tools/tools/ev-petrol-price-converter.html` → `src/features/ev-petrol-price-converter/` → `/apps/ev-petrol-price-converter/` ([notes](../src/features/ev-petrol-price-converter/README.md)) | Retains annual comparisons, UK/US gallons, paired efficiency inputs, break-even prices, currencies, benchmarks and current query/legacy `s` share state. Tests compare representative inputs and conversions. Benchmark figures and original assumptions were not independently refreshed. |
| Petrol Station Break-even Calculator | `tools/tools/petrol-station-optimizer.html` → `src/features/petrol-station-optimizer/` → `/apps/petrol-station-optimizer/` ([notes](../src/features/petrol-station-optimizer/README.md)) | Retains station inputs, fuel-only formula, verdict, explanation, chart and hash state; numeric controls provide a keyboard alternative to chart dragging. Regression checks compare default, changed and shared-hash cases and chart interaction. Original assumptions remain. |
| Range Trading Hub | `invest-tools/app/Range-Trading-Hub/index.html` → `src/features/range-trading-hub/` → `/apps/range-trading-hub/` ([notes](../src/features/range-trading-hub/README.md)) | Retains pivot, expected-range and position-size formulas plus bilingual knowledge and strategy views. Incomplete values are reported and negative forecast days are rejected. Tests compare source-derived results. The trading methods are not independently validated as advice. |
| Wheel of Names | `tools/tools/wheel-of-names.html` → `src/features/wheel-of-names/` → `/apps/wheel-of-names/` ([notes](../src/features/wheel-of-names/README.md)) | Retains URL-driven names, 0–30 second spins, optional winner removal, shuffle/sort/sample, sound, dialog and pick history. The multicolour wheel remains; the shared Console shell replaces duplicated page chrome. Tests cover winner indexing and URL state. Randomness is not cryptographically guaranteed. |
| Spread Betting Risk Advisor | `invest-tools/app/Spread-Better-Risk-Advisor/index.html` → `src/features/spread-betting-risk-advisor/` → `/apps/spread-betting-risk-advisor/` ([notes](../src/features/spread-betting-risk-advisor/README.md)) | Retains naked short put, GSLO and vertical spread models, 30-day/30%/500-path simulation, controls, summary and 61-point payoff series. The remote chart is replaced with local SVG and a data table. Regression checks compare all three strategies. Financial assumptions are not independently validated. |
| iPhone Landscape Grid Studio | `tools/tools/iphone-grid-studio.html` → `src/features/iphone-grid-studio/` → `/apps/iphone-grid-studio/` ([notes](../src/features/iphone-grid-studio/README.md)) | Retains four presets, 12 × 6 grid, move/resize, keyboard nudging, inspector, widget editing, undo/reset, preview toggles and JSON export. Tests cover bounds, overlap, editing, undo, responsive layout and export. State is not persisted; a physical iPhone preview is unverified. |
| EuroStay | `web/eurostay/index.html` → `src/features/eurostay/` → `/apps/eurostay/` ([notes](../src/features/eurostay/README.md)) | Retains brand profiles, filters, comparisons, regional tips and booking notes. Twelve relative JSON requests become local typed data; tests cover the data inventory, filters, comparisons and responsive layout. Prices remain guidance, not live availability. |
| evergrate | `web/evergrate/index.html` → `src/features/evergrate/` → `/apps/evergrate/` ([notes](../src/features/evergrate/README.md)) | Retains recipe, technique, ingredient and coupon content with local SVG illustrations. The newsletter remains a clearly labeled demo; expired 2026 offers are marked and one duplicate instruction was removed. Tests cover content, responsive layout and demo form. |
| Laksa Universe | `web/laksa-universe/index.html` → `src/features/laksa-universe/` → `/apps/laksa-universe/` ([notes](../src/features/laksa-universe/README.md)) | Retains all 27 source dishes, family/region filters, comparison, map selection and taste ranking. Tests cover the inventory and workflows; unit checks preserve the original squared-distance recommendation formula. Content is not independently fact-checked. |
| OptionFlow | `invest-tools/app/optionflow/index.html` → `src/features/optionflow/` → `/apps/optionflow/` ([notes](../src/features/optionflow/README.md)) | Retains ten strategy choices, source-derived default payoff metrics, bilingual education views and chart. Chart.js/CDN styling becomes local SVG, text data and shared Console styles. Tests cover strategies and representative views. The model is theoretical at expiration; probability and live data are not provided. |
| GPS Speedometer and Telemetry | `tools/tools/gps-speedometer/` → `src/features/gps-speedometer/` → `/apps/gps-speedometer/` ([notes](../src/features/gps-speedometer/README.md)); the original `/tools/tools/gps-speedometer/` route remains live | Retains speed, trip, heading, settings, demo mode and `gps_speedometer_settings_v1`. Its service worker now cleans only caches owned by the app. Tests cover simulation, settings, conversions, geodesic distance, accuracy, headings, smoothing and cache isolation. Real sensors, permissions and physical-device offline startup remain unverified. |

## Per-app state, external access and offline behavior

| Application | Persisted state or share state | Runtime dependencies and capabilities | Offline boundary |
|---|---|---|---|
| Fuel Trip Cost Calculator | State in the existing URL hash; no app-local storage. | No external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| UK Tax Salary Visualiser | No app-local storage. | Local calculations; no external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| Spark Sizing Calculator | No app-local storage. | Local calculations; the Medium article is an optional outbound link, not a calculation dependency. | No app-specific service worker or offline guarantee. |
| QR Code Generator | QR content travels in the URL fragment, not local storage. | Local encoder; clipboard API is optional. A shared URL reveals its fragment content. | No app-specific service worker or offline guarantee. |
| Fuel Economy Converter | `?l100=` and legacy share parameters; no app-local storage. | Local conversions; no external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| Google to Apple Maps Converter | Query parameters; no app-local storage. | Local parsing; copy uses browser clipboard. Opening/redirecting to a result navigates externally to Apple Maps. | No app-specific service worker or offline guarantee. |
| EV vs Petrol Cost Comparison | Query parameters and legacy `s` share format; no app-local storage. | Local calculations; no external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| Petrol Station Break-even Calculator | Share state in the existing URL hash; no app-local storage. | Local calculation and chart; no external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| Range Trading Hub | No persisted app state or runtime network requests. | Local calculations; no device permissions. | No app-specific service worker or offline guarantee. |
| Wheel of Names | Names and settings in URL state; pick history is session state only. | Browser audio for the sound option; no remote runtime dependency. | No app-specific service worker or offline guarantee. |
| Spread Betting Risk Advisor | No persisted app state. | Local simulation and SVG chart; no external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| iPhone Landscape Grid Studio | Layout remains in page memory; not saved between visits. | Clipboard API for export, with visible manual-copy fallback; no runtime network requests. | No app-specific service worker or offline guarantee. |
| EuroStay | No persisted app state. | Local typed brand data; no external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| evergrate | Form and feedback state is transient; no stored email. | Local illustrations/content; optional clipboard API. The newsletter has no backend and submits no data. | No app-specific service worker or offline guarantee. |
| Laksa Universe | No persisted app state. | Local dish data and recommendation logic; no external runtime requests or device permissions. | No app-specific service worker or offline guarantee. |
| OptionFlow | Strategy, language and inputs remain in page memory. | Local payoff model and SVG; no live market data or external runtime requests. | No app-specific service worker or offline guarantee. |
| GPS Speedometer and Telemetry | Existing `gps_speedometer_settings_v1` local-storage key and format; app-scoped service-worker cache. | Browser location, motion and wake-lock APIs where supported; location permission and secure-context requirements apply. No third-party data service is used. | PWA caching is configured under the GPS app scope. The worker was verified in browser automation and live assets were checked; physical-device offline startup is not established. |

The 16 apps other than GPS have no dedicated service worker. Their bundles and data are local to the site, but that alone is not an offline-support guarantee. The shared platform stores theme, density and sidebar choices under namespaced `cenz-apps:*` keys. No other migrated feature reads or writes application-local storage.

## Shared platform and compatibility

Every app uses the Cenz Technical Console shell, shared semantic tokens and UI primitives, theme and density preferences, manifest-backed discovery and a direct Astro route. Feature modules do not import other features. The former staging, package-local theme synchronization and duplicate package-validation pipeline have been retired. The starter template now includes a React/TypeScript feature, a separate domain function and an adaptable unit-test example.

Legacy mappings are listed in [`config/legacy-routes.json`](../config/legacy-routes.json). Sixteen legacy entries redirect to the new routes while preserving query strings and fragments. The original GPS PWA URL remains available because replacing it with a redirect could break existing cached installs. The GPS worker uses a versioned app-owned cache prefix and never deletes caches owned by another application.

## Production size snapshot

Measured from a fresh `pnpm build` on 2026-12-11. The built `dist/` tree totals 1,960,153 uncompressed bytes (about 1.87 MiB) across 19 static routes and their assets. Gzip values below are compressed file sizes; they are not a network transfer measurement from GitHub Pages.

| Route/module | Uncompressed | Gzip | Scope |
|---|---:|---:|---|
| Catalogue HTML | 140.3 kB | 17.9 kB | Static catalogue document |
| Catalogue React module | 10.9 kB | 3.6 kB | Catalogue-specific client code; app implementations remain separate dynamic chunks |
| Shared Console shell | 16.7 kB | 4.6 kB | Shared navigation, preferences and app chrome |
| Shared React hydration runtime | 213.8 kB | 66.4 kB | Common React client runtime |
| Shared route loader | 4.5 kB | 1.8 kB | Selects the registered feature module after route load |
| Fuel Economy feature entry | 3.5 kB | 1.5 kB | Feature-specific entry chunk |
| EuroStay feature entry | 13.1 kB | 4.9 kB | Feature-specific entry chunk |
| OptionFlow feature entry | 20.3 kB | 6.9 kB | Feature-specific entry chunk |
| GPS Speedometer feature entry | 15.2 kB | 5.3 kB | Feature-specific entry chunk |
| App route HTML | 58.5–59.1 kB | 10.2–10.4 kB | Static markup range across the four representative routes above |

Feature entry sizes exclude shared UI imports, the shared Console shell and React hydration runtime; the build loads application code on demand by route. The complete static tree is the useful deployment-size figure when shared assets and all route pages are counted.

## Verification and release evidence

The migration implementation PR [#7](https://github.com/cenzwong/apps/pull/7) merged on 2026-12-11 as `2769a31e022a8b44ff11cbc36e332dd05c0bf79f`. The live-verification record PR [#8](https://github.com/cenzwong/apps/pull/8) merged as `0523ddec767331a9922d3e33c5ea0d24d8810d14`.

At that main revision, GitHub Actions CI run [#20](https://github.com/cenzwong/apps/actions/runs/48854137213) and Pages deployment run [#8](https://github.com/cenzwong/apps/actions/runs/48854137165) both succeeded. TASK-024 records the pre-merge candidate totals: 17 valid app manifests, lint clean across 140 files, TypeScript check passed, 57 unit checks passed, 19 static routes built, and 49 Playwright browser checks passed. Browser widths included 320, 375, 390, 768, 1024, 1440 and 1920 pixels.

The final local recheck on 2026-12-11 passed `pnpm lint` across 142 files, `pnpm typecheck`, `pnpm test:unit` with 60 checks (8 Node and 52 Vitest, including the starter example), `pnpm build` with 19 routes, and `pnpm test:browser --workers=1` with 49 checks. The template is now included in lint and unit-test commands.

The browser suite covers the registered routes, app workflows, source-derived outputs, compatibility URLs, global discovery/preferences, GPS cache isolation and responsive layouts. Local browser automation does not establish screen-reader acceptance, physical GPS/motion sensors, real QR scanning, browser permission behavior or correctness of external services and source models.

The screenshot set is [`docs/screenshots/technical-console/`](screenshots/technical-console/): 17 desktop and 17 mobile app captures, plus catalogue and UI Playground captures at both viewport sizes.

On 2026-12-11, live browser verification found the catalogue with all 17 apps, all 17 new app routes loading their expected content, and all 16 redirectable legacy routes reaching their expected app. The retained GPS legacy route remained available; the new GPS manifest and service-worker assets loaded successfully. No browser console errors were observed. The previous live check also verified GPS worker activation and page control at the app scope; this is not physical-device verification.

## Known limitations

- Real GPS/motion sensor measurements, device permission prompts, wake lock and offline startup on a physical device still need a device check.
- QR scanning by a second physical device and clipboard behavior on target mobile browsers are not established by browser automation.
- The migration has keyboard and responsive checks plus automated semantic-token contrast tests, but no screen-reader session or complete WCAG 2.2 AA certification.
- Tax thresholds and investment/sizing models retain their source assumptions and have not been independently reviewed as legal, financial or performance advice.
- EuroStay price information and food/recipe content are not live or independently fact-checked.
- External destinations such as Apple Maps are outside the migrated apps' control.
