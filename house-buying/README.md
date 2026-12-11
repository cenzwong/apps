# House Buying Planner

Experimental local-first England purchase planning workspace integrated with Cenz Apps. From `apps/`, run `pnpm dev` and open `http://localhost:4321/apps/house-buying/`; `pnpm build` produces the static `/apps/house-buying/` route for the existing GitHub Pages deployment. Internal sections use URL fragments to work on static hosting.

The scenario uses integer pence and is saved immediately in browser localStorage under `house-buying-planner-v1`. Export JSON regularly: local storage is unencrypted, browser-specific, and can be cleared. Import validates the supported format before replacing current state. The example is fictional. No backend, analytics or external requests are used in calculations; source links open only on request.

Mortgage figures assume a constant annual rate compounded monthly and payment in arrears. SDLT estimates use simple England residential rates from 1 April 2025, without surcharges or complex transactions. LISA estimates require confirmation of all other conditions and use the 29 October 2026 charge change. The official SDLT and LISA pages were checked 11 December 2026; future policy may change. Estimates are not advice. Date arithmetic uses UTC date-only values; leap-day LISA anniversaries currently follow JavaScript's 1 March rollover and must be checked with the provider.

This is an incomplete experimental implementation: the agenda is not a dependency-scheduled swimlane, and the financial workspace does not cover full cash-flow, product comparison, all eligibility or policy cases. It does not yet meet the handoff's full P0/P1 acceptance criteria. Do not rely on it for a purchase decision. See the implementation report for verification and outstanding work.
