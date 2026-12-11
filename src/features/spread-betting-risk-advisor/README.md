# Spread Betting Risk Advisor

This React feature keeps the existing naked short put, GSLO and vertical put spread formulas; the 30-day, 30% volatility, 500-path probability simulation; synchronized live-price controls; four summary values; and the 61-point payoff series. The calculations live in `domain/risk.ts` and do not depend on React.

The original page is retained in `tests/fixtures/spread-betting-risk-advisor.html`. Its external Chart.js plot is replaced by a local SVG with an accessible data table, and the old theme stylesheet address remains available. No application state is saved and the migrated app makes no runtime network requests.

Regression checks compare the visible statistics and payoff data for all three strategies with the original page. The displayed risk model remains an educational estimate, not investment advice; its stochastic assumptions and the source formulas have not been independently validated.
