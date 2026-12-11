# Application layouts

The shared React layouts live in `src/layouts/standard-layouts.tsx`. They provide responsive structure; a feature should still choose its own meaningful sections and order.

## CalculatorLayout

Use when a calculation has a clear input group, a primary result and optional details.

```tsx
<CalculatorLayout
  inputs={<InputPanel />}
  result={<ResultCard label="Estimated cost" value="£42.80" />}
  breakdown={<BreakdownPanel title="Calculation" items={rows} />}
/>
```

Desktop places inputs beside the result and details below it. Mobile places the result first, then inputs and supporting detail.

## DashboardLayout

Use for KPI cards, charts and detailed records. Pass optional filters and the sections actually present. Metrics and filters use the full row; chart panels can sit side by side on desktop and stack on small screens.

## ExplorerLayout

Use for searchable or filterable collections with results and an optional selected-item detail panel. Mobile keeps filters, results and details in a clear vertical sequence.

## WorkspaceLayout

Use for editors and canvases that need tools or an inspector alongside a central work area. Keep canvas controls reachable at narrow widths and make the mobile order explicit.

## UtilityLayout

Use for a focused input/conversion task with an optional output area. Keep the action next to its related controls and make output easy to select or copy.

## ContentLayout

Use for guides and informational features. It constrains reading width and sets a consistent editorial hierarchy; it does not turn article sections into dashboard cards.

All layout CSS uses semantic theme tokens and the density variables. For content-specific ordering or a specialized full-screen interaction, create a small documented variant rather than overriding global layout behavior silently.
