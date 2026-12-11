# Legacy URL compatibility

`config/legacy-routes.json` is the canonical old-path to application mapping. The redirect pages were merged into the original repositories in tools PR [#8](https://github.com/cenzwong/tools/pull/8), web PR [#3](https://github.com/cenzwong/web/pull/3), and invest-tools PR [#3](https://github.com/cenzwong/invest-tools/pull/3). Use `pnpm legacy:redirects:write` only when the mapping needs a change and the sibling source clones are available; the generator checks each clone's GitHub origin before writing. `pnpm legacy:redirects:check` checks the generated entries and retained GPS source.

The pages use `location.replace()` to send visitors to the new `/apps/<id>/` URL and copy the old query string and fragment. Each page also has a direct destination link for browsers with JavaScript disabled; that fallback preserves basic access but cannot forward query or fragment state. The redirect pages replace only the old application entry files. Repository hubs, package assets, and all other source files remain in place. Git history retains the prior entry contents for recovery.

| Source repository | Old URL path | Destination | Redirect entry |
|---|---|---|---|
| `tools` | `/tools/tools/ev-petrol-price-converter.html` | `/apps/ev-petrol-price-converter/` | `tools/ev-petrol-price-converter.html` |
| `tools` | `/tools/tools/fuel-economy-converter.html` | `/apps/fuel-economy-converter/` | `tools/fuel-economy-converter.html` |
| `tools` | `/tools/tools/fuel-trip-cost-calculator.html` | `/apps/fuel-trip-cost-calculator/` | `tools/fuel-trip-cost-calculator.html` |
| `tools` | `/tools/tools/google2applemap.html` | `/apps/google-to-apple-maps/` | `tools/google2applemap.html` |
| `tools` | `/tools/tools/gps-speedometer/` | Retained at old URL | `tools/gps-speedometer/index.html` |
| `tools` | `/tools/tools/petrol-station-optimizer.html` | `/apps/petrol-station-optimizer/` | `tools/petrol-station-optimizer.html` |
| `tools` | `/tools/tools/uk-tax-salary-visualiser.html` | `/apps/uk-tax-salary-visualiser/` | `tools/uk-tax-salary-visualiser.html` |
| `tools` | `/tools/tools/spark-sizing-calculator.html` | `/apps/spark-sizing-calculator/` | `tools/spark-sizing-calculator.html` |
| `tools` | `/tools/tools/iphone-grid-studio.html` | `/apps/iphone-grid-studio/` | `tools/iphone-grid-studio.html` |
| `tools` | `/tools/tools/qr-code-generator.html` | `/apps/qr-code-generator/` | `tools/qr-code-generator.html` |
| `tools` | `/tools/tools/wheel-of-names.html` | `/apps/wheel-of-names/` | `tools/wheel-of-names.html` |
| `invest-tools` | `/invest-tools/app/optionflow/` | `/apps/optionflow/` | `app/optionflow/index.html` |
| `invest-tools` | `/invest-tools/app/Range-Trading-Hub/` | `/apps/range-trading-hub/` | `app/Range-Trading-Hub/index.html` |
| `invest-tools` | `/invest-tools/app/Spread-Better-Risk-Advisor/` | `/apps/spread-betting-risk-advisor/` | `app/Spread-Better-Risk-Advisor/index.html` |
| `web` | `/web/eurostay/` | `/apps/eurostay/` | `eurostay/index.html` |
| `web` | `/web/laksa-universe/` | `/apps/laksa-universe/` | `laksa-universe/index.html` |
| `web` | `/web/evergrate/` | `/apps/evergrate/` | `evergrate/index.html` |

The GPS Speedometer path is retained because its cache-first service worker can keep serving an installed app's cached entry offline. Replacing the entry with a redirect would not be reliable for existing installs; the original app remains available at that path. Its new React route has its own app-scoped PWA assets.

The other 16 redirects assume GitHub Pages continues publishing the three source repositories at their current project paths. That release dependency was met before the redirects were merged. On 2026-12-11, live browser checks confirmed all 16 old URLs reached their mapped `/apps/<id>/` destinations, and all 17 new routes rendered their expected content. The GPS legacy route also remained available. No source repository was deleted or archived.
