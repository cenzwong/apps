# evergrate

The original `/web/evergrate/` site is migrated into the React feature at `src/features/evergrate/` and served at `/apps/evergrate/`. Its recipe and technique content lives in `domain/content.ts`; illustrations are generated as local inline SVG data, replacing remote image and font dependencies.

The migration preserves the ingredient guide, preparation steps, recipes, coupon display and copy action. The newsletter remains a clearly labeled demo because the original had no backend. Coupon dates are visibly marked expired and one duplicated instruction was removed.

The app does not save data or make runtime network requests. Copying uses the optional browser clipboard API with a manual-copy fallback. Its Instagram QR illustration is explicitly decorative and is not scannable. It has no app-specific service worker, so offline availability is not guaranteed. Browser coverage checks the content, local illustrations and demo form; clipboard behavior depends on browser permission. Recipe content is not an independently verified product guide.
