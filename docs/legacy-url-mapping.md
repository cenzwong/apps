# Legacy URL compatibility

`config/legacy-routes.json` is the canonical old-path to application mapping. Run `pnpm legacy:redirects:write` from the apps checkout to generate the static pages in the sibling `tools`, `invest-tools` and `web` clones. The command checks each clone's GitHub origin before writing. Run `pnpm legacy:redirects:check` to confirm the generated pages match the mapping and template and that the retained GPS entry still matches its source `HEAD`.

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

The GPS Speedometer path is retained because its cache-first service worker can keep serving an installed app's cached entry offline. Replacing the entry with a redirect would not be reliable for existing installs; the original app remains available at that path.

The other 16 redirects assume GitHub Pages continues publishing the three source repositories at their current project paths. Deploying these redirects before the apps site is live would temporarily break app access. Do not push these source changes until the new site is deployed and the live destination routes have been checked. No source repository has been deleted, archived or pushed as part of this work.
