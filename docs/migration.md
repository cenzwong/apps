# Technical Console migration record

The migration uses one React feature module per registered application. `src/features/*/app.json` is the single metadata source, `scripts/package-registry.mjs` validates the registry, and Astro emits the static `/apps/<id>/` routes. No legacy HTML application is staged into the deployed site. Original entries are retained under `tests/fixtures/` for regression checks.

## Applications

| Application | Route | Regression coverage |
|---|---|---|
| Fuel Trip Cost Calculator | `/apps/fuel-trip-cost-calculator/` | `fuel-trip-regression.spec.mjs`: source-output comparisons, input conversion, clear/rounding and share state. |
| UK Tax Salary Visualiser | `/apps/uk-tax-salary-visualiser/` | `salary-regression.spec.mjs`: region and salary comparisons, annual/monthly views and keyboard chart selection. The preserved tax assumptions are not independently verified against legislation. |
| Spark Sizing Calculator | `/apps/spark-sizing-calculator/` | `spark-regression.spec.mjs`: sizing outputs, alternative allocation and generated command. |
| QR Code Generator | `/apps/qr-code-generator/` | `qr-regression.spec.mjs`: original encoder output, Unicode, share state, viewer mode, size limit and download. Device scanning and clipboard permissions remain device/browser dependent. |
| Fuel Economy Converter | `/apps/fuel-economy-converter/` | `fuel-economy-regression.spec.mjs`: four unit fields, rounding, clear and share link. |
| Google to Apple Maps Converter | `/apps/google-to-apple-maps/` | `maps-regression.spec.mjs`: coordinate, query, place, UI, API, redirect and help modes. External Maps behavior is not controlled by this app. |
| EV vs Petrol Cost Comparison | `/apps/ev-petrol-price-converter/` | `ev-regression.spec.mjs`: default and changed costs, unit conversion, shared links and comparison table. |
| Petrol Station Break-even Calculator | `/apps/petrol-station-optimizer/` | `petrol-station-regression.spec.mjs`: output/verdict cases, scenario link and chart interaction. |
| Range Trading Hub | `/apps/range-trading-hub/` | `range-regression.spec.mjs`: pivot, range and position calculations and bilingual reference views. Model assumptions are not independently validated. |
| Wheel of Names | `/apps/wheel-of-names/` | `wheel-regression.spec.mjs`: URL state, result selection, removal, history, presets, sorting and sound toggle. |
| Spread Betting Risk Advisor | `/apps/spread-betting-risk-advisor/` | `spread-betting-risk-regression.spec.mjs`: naked/GSLO/spread statistics, payoff samples and simulation controls. Financial assumptions and the stochastic model are not independently validated. |
| iPhone Landscape Grid Studio | `/apps/iphone-grid-studio/` | `iphone-grid-regression.spec.mjs`: presets, editing, bounds, undo, export, keyboard controls and mobile layout. Device-specific previews remain unverified. |
| EuroStay | `/apps/eurostay/` | `eurostay.spec.mjs`: source brand data, filters, comparisons and responsive layout. Prices are presented as guidance, not live availability. |
| evergrate | `/apps/evergrate/` | `evergrate.spec.mjs`: Cantonese recipe/technique content, local illustrations and demo form. The old email form had no backend; the replacement says so. Dated 2026 coupon offers are visibly expired, and one duplicated instruction was removed. |
| Laksa Universe | `/apps/laksa-universe/` | `laksa-universe.spec.mjs`: all 27 source dishes, family/region filters, comparison, map selection and taste ranking. Unit tests verify the original squared-distance recommendation formula. |
| OptionFlow | `/apps/optionflow/` | `optionflow.spec.mjs`: ten strategy choices, source-derived default payoff metrics, SVG graph and bilingual education pages. Calculations are theoretical at expiration; probability remains unestimated and live market data is not fetched. |
| GPS Speedometer and Telemetry | `/apps/gps-speedometer/` | `gps-speedometer.spec.mjs`: `?demo=true`, simulation, trip controls, settings storage and route manifest. Unit tests cover geodesic distance, conversions, accuracy, headings and smoothing. Real device sensors and physical-device offline startup still require device verification. |

## Shared platform and compatibility

All routes use the Cenz Console shell, semantic colour tokens, shared UI components, theme and density controls, direct Astro routes and registry-backed catalogue metadata. Legacy URL mappings remain in `config/legacy-routes.json`; GPS Speedometer keeps its app-scoped manifest and service worker. Its service worker uses a versioned cache namespace and deletes only older caches with the same GPS prefix.

The option payoff chart and previous chart assets are local SVG; the migrated app has no Chart.js, Tailwind CDN or remote font dependency. Evergrate illustrations are inline SVG, so the recipe page does not require remote image downloads. The newsletter controls remain explicitly demonstrative and do not submit data. Existing stable IDs, query/hash behavior, named storage keys and conversion/payoff rules are retained where applicable.

## Verification boundaries

The current verification run and exact test totals are recorded in TASK-024 after the final build and browser suite. Browser viewport emulation and the GPS demo do not prove physical sensor accuracy, iOS permission handling, accessibility certification, real-world QR scanning, assistive-technology behavior or external service correctness. The salary and investment tools retain their original model assumptions and are not independent legal or financial reviews. GitHub Pages status must be checked on the merged revision before reporting live deployment as verified.
