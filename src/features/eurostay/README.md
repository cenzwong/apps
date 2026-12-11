# EuroStay

The original `/web/eurostay/` site loaded its hotel data from twelve relative JSON files. The migrated React feature is `src/features/eurostay/`; its typed `domain/brands.ts` data is bundled locally and the static route is `/apps/eurostay/`.

It preserves the hotel brand guide, experience filters, comparison table, regional recommendations and booking notes. The change from relative JSON requests to local typed data removes a runtime data fetch. Prices remain broad guidance, not live room availability or quotes.

The feature does not persist user data, request device permissions or make runtime network requests. It has no app-specific service worker, so offline availability is not guaranteed. Browser checks cover brand data, filters, comparisons and responsive layout; prices and brand details are not independently refreshed or verified.
