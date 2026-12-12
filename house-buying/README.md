# House Buying Planner

A local-first planning workspace for residential purchases in **England**. The initial scenario is fictional, remains in research mode until activated and uses an illustrative £449,995 price, £50,000 deposit and 4% rate. Rates, fees and estimates are inputs, not market quotes. The app does not submit applications, reserve homes, transfer money or contact anyone.

## Run and deploy

Use the versions in `apps/mise.toml`. From the repository's `apps/` directory:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:4321/apps/house-buying/`. `pnpm build` generates the static route `/apps/house-buying/` for the suite's existing GitHub Pages deployment. Sections use fragments such as `#journey?task=E2` so direct links work under static hosting. The feature manifest and adapter live in `src/features/house-buying/`; the app's domain and UI live here. No separate service is needed.

Verification commands: `pnpm validate`, `pnpm typecheck`, `pnpm lint`, `pnpm test:unit`, `pnpm build`, and `pnpm test:browser`. Planner-specific browser tests are in `tests/browser/house-buying.spec.mjs`. Browser tests need local loopback access for the preview server.

## Data, privacy and offline use

Data is stored immediately in browser localStorage under `house-buying-planner-v1`; the name remains stable for compatibility while the data schema is now version 2. Version 1 plans are migrated on load, with old notes and summary inputs retained; migrated sources are unconfirmed until reviewed. Unknown or invalid saved data is not automatically overwritten. Use Settings to export a JSON backup, validate and preview an import, then merge or replace. Merge keeps existing data, renames colliding IDs and remaps imported property snapshots. `sample-plan.json` is a fictional example for testing import. Export backups before clearing browser data or moving devices.

Local storage is **not encrypted**, is accessible to other users of the browser profile and is not synchronised. Record readiness and non-sensitive references only; do not enter identity documents, share codes, bank account numbers or photos. No analytics, external API, automatic messaging or remote storage is used. Official links open only when selected. The app-scoped service worker caches the visited app shell and same-origin build assets for offline reload; it does not cache planner data or other applications. Open the app online first and wait for the offline status message. Browser storage eviction, private browsing and browser policy can prevent persistence or offline use.

CSV exports include amortisation, viewing questions and snags; spreadsheet-formula-like user text is escaped. Calendar export is opt-in, includes only generic recorded dates and does not create background reminders. Importing the calendar into another service is subject to that service's privacy practices.

## Calculation and policy assumptions

Amounts are stored in integer GBP pence where monetary data is structured. Amortisation uses monthly compounding, payment in arrears and unrounded intermediate values; the final payment is capped at the balance. Constant-rate charts and sensitivities are hypothetical. Financed mortgage fees increase debt and LTV; fees paid upfront appear in cash. Lender daily-interest and rounding methods may differ. The overpayment simulator uses a user-specified fixed allowance and reset anniversary; it leaves charges unknown if terms are missing. Product and equity-loan comparisons use user-entered assumptions and do not rank real offers or claim scheme eligibility.

Simple residential SDLT estimates use the versioned England rules effective 1 April 2025. The UI requires an effective date and explicit surcharge status before providing a scenario estimate; higher rates and complex cases are flagged as unsupported. It displays exact pre-return values and a whole-pound amount rounded down, following the land transaction return instructions in [the relevant regulations](https://www.legislation.gov.uk/uksi/2021/13/pdfs/uksi_20210013_en.pdf). The return and payment are normally due within 14 days of the effective date, which is not always completion; check [HMRC payment guidance](https://www.gov.uk/guidance/pay-stamp-duty-land-tax).

LISA calculations are separate for each buyer, require the user to confirm the other qualifying conditions and exclude cash purchases. They use the ordinary 25% charge or the 20% charge from 29 October 2026 for an otherwise qualifying first-home purchase above £450,000. Provider timing and eligibility must be confirmed. A first payment on 29 February has an ambiguous anniversary on 28 February of the following year; the app asks for provider confirmation and uses 1 March as the conservative calculation boundary. Future policy may change. [HMRC's LISA guidance](https://www.gov.uk/lifetime-isa/withdrawing-money-from-your-lifetime-isa) and [charge notice](https://www.gov.uk/government/publications/lifetime-isa-withdrawal-charge) were checked 11 December 2026.

The journey uses illustrative durations and dependencies, not service-level promises or contractual dates. Research has no required duration. Day 0 is reservation for a new build or accepted offer for resale. Off-plan completion remains unknown until a readiness or completion date is entered. Target, actual and contractual dates remain separate; recorded deadlines are never moved by forecasts. NHQB guidance is conditional on confirmed code coverage and is not universal law. The linked source registry records dates and official references. Date-only arithmetic uses UTC calendar values; month-end additions clamp to the last day of the target month.

The new-build premium comparison uses the shared scenario price, less the user-entered usable developer contribution and equipment value, against a user-entered resale baseline. The adjusted figure is an illustrative comparison, not a contract price, valuation or tax basis. The baseline and incentives are never inferred.

The heating comparison estimates annual boiler and heat-pump running costs from a shared heat demand, user-entered unit prices and boiler efficiency or heat-pump seasonal performance. A removable gas standing charge assumes the heat-pump home has no gas supply. The example prices are not current tariff quotes. Ten-year differences assume constant prices and exclude equipment, servicing, inflation and discounting; these estimates are separate from other energy and ownership totals.

The wastewater heat recovery calculator estimates annual shower heat savings using daily shower volume, the difference between shower and cold-water temperatures, water heat capacity (4.186 kJ per litre per °C), and a user-entered effective recovery percentage. Energy cost savings divide the recovered heat by the chosen heating efficiency or COP and apply the entered tariff. Twenty- and thirty-year totals assume unchanged usage and prices, and exclude installation, maintenance, replacement, inflation and discounting. Preset tariffs and efficiencies are examples, not current quotes; the estimate remains separate from other energy options and ownership totals.

Ownership totals require a complete user-confirmed cash ledger and monthly housing costs. They separate mortgage principal cash outflow from economic cost, use a shared equity horizon and display nominal and discounted figures. Energy comparisons are separate to avoid counting hypothetical savings twice. Growth, energy savings, fees and charges are assumptions, not predictions or guarantees.

## Known boundaries

This app is a planning aid, not financial, mortgage, tax or legal advice. It does not establish eligibility, verify documents, obtain current prices or rates, or give external notifications. SDLT surcharge, lease rent NPV, linked purchase, shared ownership, company and complex residency calculations are not supported. The generic equity-loan model does not implement a particular scheme. Detailed energy estimates, withdrawal rights, code applicability, actual contract dates and lender treatment need professional confirmation. Rent-versus-buy, other UK jurisdictions, live feeds, map integrations, cloud sync and multiplayer are deferred. Optional Traditional Chinese translation is not yet implemented.
