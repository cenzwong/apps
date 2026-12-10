# Catalogue concept review

Reviewed on 2026-12-10 against `design-concepts/catalogue-desktop.png` (1536 × 1024) and `design-concepts/catalogue-mobile.png` (1024 × 1536). The implementation screenshots came from the Playwright Chromium preview of the built static site: desktop at 1536 × 1024, mobile at 512 × 1536, plus the open drawer at 512 × 1536. The browser images were inspected with `view_image` alongside both concept images. They are captured in `/tmp/` during `pnpm test:browser` and are not shipped as product assets.

Chrome Canary was used for the initial interaction review. The in-app/ego browser did not provide a local screenshot artifact for this preview, so Playwright Chromium on the built static site supplied the repeatable screenshots and viewport checks.

| Comparison point | Concept evidence | Render evidence and result |
|---|---|---|
| Copy and hierarchy | Brand, Blog/GitHub links, “Discover”, “Useful things, built for the web.”, search, Featured and All Applications | Same catalogue copy and order on desktop. Mobile moves category chips between search and Featured, matching the mobile concept. No invented hero or heading copy. |
| Desktop layout | Fixed library rail, spacious content, two-column featured and app cards | Same layout at the concept's 1536 × 1024 viewport. The rail is 272px; the content is capped at 1460px. |
| Palette and controls | White canvas, graphite text, indigo accent, fine borders, sun-and-chevron theme control | `#fff`, `#181a23`, `#4f46e5`, and `#dce0e8` are used. The first render followed the machine's dark preference; it was fixed to start in Light while retaining Dark and System. The theme label is visually hidden to match the icon-and-chevron concept and exposed in the control's accessible name. |
| Type and icons | Bold compact heading, system-like sans serif, outline symbols on lavender squares | Uses the system sans stack, matching title scale and outline SVG treatment. Icons reflect actual app metadata, so the individual glyphs differ from illustrative mock icons. |
| Catalogue data | Concept illustrates five sample apps and two featured cards | The rendered page shows all 17 real packages and their actual names, summaries, categories and sources. Two real packages are featured; counts and card copy are data-driven. |
| Mobile behavior | Single-column app cards, horizontally browsable filters and a drawer | One-column cards and chips appear before Featured. The drawer contains the same library and categories as desktop so the mobile view retains all routes; the concept only sketches an Apps row. The drawer is keyboard operable, has focus return and Escape close, and is moved fully offscreen when closed. |

The above-the-fold copy check passed: brand, links, Discover heading, tagline, search label/placeholder, Featured and All Applications retain the concept's wording. The real app titles, descriptions, category labels and count replace the generated sample content by design.

Chromium checked portrait widths 320 × 568, 390 × 844 and 512 × 1536 and landscape 844 × 390 with no page-level horizontal overflow. Keyboard checks covered the search shortcut, drawer focus order and wrap, Escape close, return focus, selected category state and announced result count. Focus indicators and reduced-motion CSS are present. No screen-reader session or dedicated automated contrast audit was run; accessible naming and keyboard behavior were checked in the browser.

I consider the desktop and mobile implementation a faithful realization of the accepted concept's layout, copy, palette and component system. The visible differences are the real package content, metadata-based icons and the complete mobile library navigation described above; no material layout or palette mismatch remains.
