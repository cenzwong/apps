# Catalogue design system

The catalogue follows the approved desktop and mobile concepts in `design-concepts/catalogue-desktop.png` and `design-concepts/catalogue-mobile.png`. The desktop screen uses a fixed library rail beside a spacious discovery area. On narrow screens the rail becomes a dismissible drawer, category chips scroll within their own row, and application cards use one column.

## Visual tokens

| Role | Value |
|---|---|
| Light page and surface | `#ffffff` |
| Light text | `#181a23` |
| Secondary text | `#5e6372` |
| Border | `#dce0e8` |
| Accent | `#4f46e5` |
| Accent soft | `#efefff` |
| Dark page | `#111218` |
| Dark surface | `#181a23` |
| Dark accent | `#a19bff` |

The type stack is the platform system sans-serif stack. Headings use tighter tracking and stronger weight than body text. Cards and controls use restrained borders, 8–12px corners, and minimal shadows. Icons are custom, consistent outline SVGs with `currentColor` strokes.

Light is the initial appearance to match the concept. The theme control cycles Light, Dark and System, with the choice saved under `cenz-apps:theme`. All page-level styles, state and local-storage keys use Cenz Apps names; applications remain independently styled.

## Interaction and responsive rules

- The sidebar contains All Apps, Favourites, Recent and configured categories. The mobile version uses an accessible drawer with focus return and an Escape close action.
- Search and category controls retain clear focus rings and announce the result count. Touch controls are at least 44px tall on mobile.
- Featured and regular cards preserve the same title, summary, icon and launch hierarchy. The all-apps grid uses two columns on desktop and one on mobile.
- `prefers-reduced-motion` disables transition animation. Light, dark and system colors retain semantic contrast roles.

The app cards and categories are generated from the validated package registry, so the concepts' sample counts and sample content are not treated as production data.
