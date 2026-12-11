# OptionFlow

The original `/invest-tools/app/optionflow/` implementation is migrated to `src/features/optionflow/` at `/apps/optionflow/`. Strategy definitions and payoff calculations are in `domain/options.ts`.

It preserves ten strategy choices, source-derived default payoff metrics, an interactive payoff chart, bilingual English and Traditional Chinese labels, and the basics, strategy and Greeks guides. Chart.js and CDN styling/font dependencies were replaced with a local SVG chart, a visible payoff data table and shared Console styles. This is an intentional implementation change; the calculations remain theoretical at expiration.

The app stores no data and makes no runtime network requests. It has no app-specific service worker, so offline availability is not guaranteed. Browser tests cover all ten strategies, default payoff metrics, the graph and education views. Probability of profit is not estimated, no live market data is fetched, and the model has not been independently validated as financial advice.
