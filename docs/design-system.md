# Cenz Technical Console design system

Cenz Technical Console is the shared visual language for the application suite. It uses dark charcoal surfaces, a restrained mint-teal accent, clear numerical hierarchy and compact desktop panels. Informational apps keep editorial structure while sharing the same shell, typography, spacing and controls.

## Source files

- `src/styles/tokens.css` defines semantic theme, chart, spacing, typography and density values.
- `src/styles/globals.css` maps those values into Tailwind CSS utilities.
- `src/styles/console.css` contains platform, layout and component styles.
- `src/components/ui/` is the shared shadcn-style primitive layer.
- `src/components/application/` contains shared patterns for forms and data display.
- `src/layouts/standard-layouts.tsx` defines standard React application layouts.
- `/apps/ui-playground/` demonstrates production components and interactive preferences.

## Semantic colours

| Token | Dark | Light | Use |
|---|---|---|---|
| `background` | `#10141b` | `#f4f6f8` | Page canvas |
| `foreground` | `#e8edf5` | `#17212e` | Primary text |
| `card` | `#191f29` | `#ffffff` | Panels and cards |
| `popover` | `#202936` | `#ffffff` | Floating surfaces |
| `border` | `#333d4b` | `#d3dae3` | Structural boundaries |
| `input` | `#697588` | `#657487` | Control outline |
| `muted` | `#242d3a` | `#e8edf3` | Secondary surfaces |
| `muted-foreground` | `#9da9ba` | `#526174` | Supporting text |
| `primary` | `#62dcc0` | `#0f766e` | Main action and focus |
| `accent` | `#233b39` | `#ddf3ec` | Selected surfaces |
| `success` | `#4ade80` | `#166534` | Successful outcome |
| `warning` | `#fbbf24` | `#92400e` | Caution |
| `destructive` | `#f87171` | `#b91c1c` | Errors and destructive actions |
| `information` | `#60a5fa` | `#1d4ed8` | Neutral data emphasis |

Additional series tokens `chart-1` through `chart-5`, plus `grid-line`, `sidebar` and `code`, are available for visualisations and shell surfaces. Use token utilities such as `bg-card`, `text-muted-foreground`, `border-border` and `text-primary`; feature styles should not introduce product-wide colour literals.

The shared token pairs are checked by `tests/color-contrast.test.mjs`: text pairs must meet 4.5:1 and input outlines, focus rings and chart series must meet 3:1 in both themes. This automated check covers the listed semantic pairs; it is not a complete WCAG audit or assistive-technology certification. The completed browser review covered responsive layouts, keyboard operation, focus handling and accessible names for the catalogue, with additional app-specific workflow checks recorded in the [migration record](migration.md). No screen-reader session or full WCAG 2.2 AA certification was performed; see the [visual review](visual-review.md) for its exact scope.

## Type and spacing

Use the sans stack (`Inter` with system fallbacks) for interface text and the mono stack (`JetBrains Mono` with system fallbacks) for code and selected technical values. Fonts are not bundled yet, so installed fallbacks may render. Use page titles at 24–28px, section headings around 18px, panel headings at 14–16px, body text at 14px, and helper text at 12–13px. Use tabular numerals for values that update or need alignment.

Spacing tokens follow a 4px base: 4, 8, 12, 16, 20, 24, 32, 48 and 64px. Structural borders are 1px. Inputs and buttons use 4px corners, cards 6px, dialogs 8px. Avoid ordinary card shadows and nested panels when spacing or dividers make the hierarchy clear.

## Density and responsive behavior

Compact density uses 36px controls, 16px panel padding and 12px gaps. Comfortable density uses 44px controls, 20px panel padding and 16px gaps. First visits default to compact on desktop and comfortable on viewports below 640px. Buttons retain a 44px minimum on mobile, including when compact density is selected. User choice is stored under `cenz-apps:density` and is applied across routes; the selector is exposed in the integrated UI Playground and shared shell.

Use 44px minimum touch targets in comfortable mode. Avoid horizontal page scrolling. Test feature layouts at 320, 375, 390, 768, 1024, 1440 and 1920px, with the content order chosen for the task rather than mechanically scaling the desktop view.

## Themes

Dark is the first-visit theme. Dark, Light and System use `cenz-apps:theme`, set `color-scheme`, update the root `data-theme-resolved` attribute and synchronize through browser storage events. System tracks operating-system preference changes. Keep both theme variants readable and update chart colors from semantic tokens.

## Component conventions

Import shared primitives from `src/components/ui/` or their focused modules. Use Button variants for primary, secondary, outline, ghost, destructive and link actions. Keep native control semantics, associated labels, visible focus, keyboard interaction and validation state. Prefer semantic HTML and browser primitives where they provide a simpler accessible pattern; wrappers centralize styling and consistent behavior.

Charts use `ChartPanel` for shared title, description and summary framing. They need labeled axes, semantic series colors and non-color distinctions, with a visible text summary or data table. Tables need headers and a responsive overflow region. Status must be conveyed with text or shape as well as color. Respect reduced-motion preferences. Buttons support semantic anchors through `href`, native disabled behavior and an `aria-busy` loading state.

## Layout choices

Use `CalculatorLayout`, `DashboardLayout`, `ExplorerLayout`, `WorkspaceLayout`, `UtilityLayout` or `ContentLayout` from `src/layouts/standard-layouts.tsx` when the information architecture fits. See [application layouts](application-layouts.md) and [component guidelines](component-guidelines.md) for composition and example usage.
