# Laksa Universe

The original `/web/laksa-universe/` site is migrated to the React feature `src/features/laksa-universe/`, served at `/apps/laksa-universe/`. Its 27 source dishes and their typed flavour data are local in `domain/data.ts`.

The feature preserves the flavour atlas, family and region filters, dish comparison, map selection and taste-based recommendation. Unit tests retain the original squared-distance recommendation formula. The data and UI are bundled locally; there is no application storage, device permission or runtime network request. It has no app-specific service worker, so offline availability is not guaranteed.

Browser tests cover the dish inventory, filters, comparison and map/taste interactions. Food descriptions and regional classifications were preserved from the source and have not been independently fact-checked.
