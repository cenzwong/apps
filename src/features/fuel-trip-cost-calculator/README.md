# Fuel Trip Cost Calculator

This React feature replaces the former static package at `/apps/fuel-trip-cost-calculator/`; the previous `/tools/tools/fuel-trip-cost-calculator.html` URL redirects here. Its source-derived calculation constants, units, currency formatting, rounding choices and hash keys (`d`, `du`, `ev`, `eu`, `pv`, `pu`, `c`, `dp`) are retained. It has no application storage, device permissions or external network dependencies. The existing query string is preserved when the share hash changes.

`tests/fixtures/fuel-trip-cost-calculator.html` retains the pre-migration entry for browser comparison. The regression suite compares representative UK, US and metric conversions, invalid inputs, output formatting and share-link restoration. Clipboard permission and physical mobile-device behaviour still need manual verification.
