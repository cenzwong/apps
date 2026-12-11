---
id: TASK-023
title: "Migrate remaining applications"
priority: high
created: 2026-12-11
depends_on: [TASK-022]
labels: [technical-console, migration]
---

# TASK-023: Migrate remaining applications

Migrate all remaining applications, preserving business rules, device features, storage, URL state and content.

- [x] Complete applicable requirements in [the Technical Console handoff](../../docs/technical-console-handoff.md).
- [x] Record verification evidence and limitations before marking complete.

## Progress

The remaining 13 apps (including EuroStay, evergrate, GPS Speedometer, Laksa Universe and OptionFlow) now use React/TypeScript feature modules and the shared Cenz Console shell. All 17 app features are registered by their `app.json`; the original pages remain under `tests/fixtures/` for source-based checks.

The 49-test browser suite covers each app's source-derived behavior, direct routes, old URL redirects, theme persistence and responsive layouts. Representative coverage includes map modes, EV sharing, station break-even calculations, wheel URL state and result history, risk payoff series and grid keyboard editing/export. `pnpm test:unit` passed 57 tests, `pnpm typecheck` passed, and `pnpm build` generated 19 static routes. The 34 per-app desktop/mobile screenshots are in `docs/screenshots/technical-console/all-apps/`.

Real GPS sensors, wake lock and device-offline startup need physical-device verification. Real QR scanning, assistive-technology use, clipboard permissions and third-party service behavior are not covered by browser automation.
