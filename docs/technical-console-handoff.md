# Engineering Handoff — Cenz Apps V2: Unified Technical Console

## 1. Mission

Refactor the existing Cenz Apps repository into a unified, maintainable, AI-development-friendly application suite with a consistent technology stack, shared application infrastructure, and a distinctive design system.

Repository:

https://github.com/cenzwong/apps

Production website:

https://cenzwong.github.io/apps/

This is a refactoring of the existing repository, not a new project.

The selected visual direction is **Technical Console**: a modern, professional, dark-first engineering interface inspired by technical workstations, instrumentation dashboards, developer tools and data analysis software.

Use shadcn/ui as the component foundation, but establish a custom Cenz visual identity rather than adopting the default shadcn appearance.

### Product vision

Cenz Apps should evolve from a collection of independently styled static HTML applications into a coherent personal tools workstation.

The platform should support:

- Financial calculators and analytical tools.
- Engineering calculators and technical instruments.
- Data dashboards and interactive visualisations.
- Productivity tools.
- Converters and generators.
- Interactive workspaces.
- Mobile-first utilities.
- Informational and exploratory applications.

All applications should feel like members of the same product family.

The long-term objective is:

**Build the platform once. Build applications continuously.**

---

## 2. Architectural Change and Rationale

The previous architecture intentionally supported independently executable HTML packages, framework-agnostic development, and isolated dependencies.

This decision originally prioritised:

- Simple deployment.
- Easy source-code inspection.
- Minimal build infrastructure.
- The ability to move individual HTML applications between repositories.
- Independent application execution.

These requirements are no longer the primary priority.

AI-assisted development reduces the friction of navigating modular code, working with modern frameworks, managing dependencies and operating automated build pipelines.

The new priorities are:

1. Consistent UI and UX.
2. A standardised programming language and framework.
3. Shared reusable components.
4. Reduced code duplication.
5. Centralised design rules.
6. Consistent responsive behaviour.
7. Automated verification.
8. Fast development of future applications.
9. Low long-term maintenance costs.

Application independence should remain a logical architecture boundary, rather than a requirement for each application to be an independently executable HTML package.

Do not introduce a backend or additional hosting infrastructure.

---

## 3. Existing Repository Context

The current repository already contains:

- Astro static site infrastructure.
- A pnpm-based build process.
- Application packages under `packages/`.
- Application metadata through `app.json`.
- JSON Schema validation.
- Build-time application registry generation.
- Static package staging.
- GitHub Pages deployment.
- Playwright browser testing.
- Legacy URL compatibility tooling.
- Existing design system documentation.
- A package-local theme synchronisation mechanism.
- AI development instructions in `AGENTS.md`.

Inspect all existing implementation, documentation, scripts, tests and configuration before making architectural changes.

The previous `handoff.md` and `AGENTS.md` contain assumptions about independent HTML packages and framework-agnostic application development.

This handoff supersedes those architectural assumptions where they conflict with the new requirements.

Existing compatibility, security, deployment and functional requirements remain in force.

Do not remove useful existing infrastructure merely because this is a major refactoring.

---

## 4. Target Technology Stack

Standardise the application platform around the following technologies.

| Layer | Technology |
|---|---|
| Application language | TypeScript |
| Application UI | React |
| Static site foundation | Astro |
| Bundler | Astro's Vite integration |
| Component foundation | shadcn/ui |
| Component styling | Tailwind CSS |
| Design tokens | CSS custom properties |
| Icons | Lucide React |
| Charts | Recharts, where suitable |
| Form validation | Native validation and Zod where necessary |
| Application state | React hooks and Context |
| Persistent preferences | localStorage |
| Unit tests | Vitest |
| Browser tests | Playwright |
| Component documentation | Integrated UI Playground |
| Package management | pnpm |
| Toolchain management | Existing mise configuration |
| Deployment | GitHub Actions |
| Hosting | GitHub Pages |

### Technology rules

- Use TypeScript strict mode.
- Use React functional components and hooks.
- Use Astro for static route generation, metadata, HTML document structure and deployment integration.
- Use React for application UI and interactive components.
- Use shadcn/ui components from a central shared component directory.
- Do not independently install or duplicate shadcn components for each application.
- Use Tailwind CSS and semantic design tokens for styling.
- Prefer standard browser APIs over unnecessary third-party libraries.
- Use the existing supported Node.js and pnpm versions unless an upgrade is required.
- Pin dependencies through the lockfile.
- Verify compatibility between Astro, React, Tailwind and shadcn before selecting versions.
- Keep dependencies minimal.

### Avoid introducing

- Next.js.
- A dedicated application backend.
- A database.
- Micro-frontends.
- Multiple independently maintained frontend frameworks.
- Nx or Turborepo.
- Redux unless a demonstrated application requirement justifies it.
- A separate build pipeline for every application.
- Authentication infrastructure without an explicit product requirement.

A single modular application repository is sufficient.

---

## 5. Target Architecture

Use a modular application architecture with one shared design system and one static deployment pipeline.

The conceptual architecture is:

    Cenz Apps
        |
        +-- Application Catalogue
        +-- Application Registry
        +-- Application Shell
        +-- Shared Design System
        +-- Shared Application Components
        +-- Shared Platform Services
        |
        +-- Feature: Fuel Calculator
        +-- Feature: Salary Visualiser
        +-- Feature: Spark Sizing
        +-- Feature: OptionFlow
        +-- Feature: QR Code Generator
        +-- Other application features

Applications should depend on shared platform infrastructure.

Shared platform infrastructure must not depend on individual application features, except through the application registration mechanism.

Individual applications should not directly depend on other applications.

### Dependency direction

    Feature modules
          |
          v
    Shared application components
          |
          v
    UI primitives and layouts
          |
          v
    Design tokens and platform utilities

Business logic must remain independent of React and presentation components wherever practical.

---

## 6. Recommended Repository Structure

Use the following logical structure. Adapt the exact file placement to the existing Astro conventions rather than forcing unnecessary directory changes.

    apps/
    ├── src/
    │   ├── pages/
    │   │   ├── index.astro
    │   │   ├── [id]/
    │   │   │   └── index.astro
    │   │   └── ui-playground/
    │   │       └── index.astro
    │   │
    │   ├── platform/
    │   │   ├── registry/
    │   │   ├── navigation/
    │   │   ├── preferences/
    │   │   ├── search/
    │   │   ├── storage/
    │   │   └── providers/
    │   │
    │   ├── components/
    │   │   ├── ui/
    │   │   ├── application/
    │   │   ├── charts/
    │   │   ├── data-display/
    │   │   ├── forms/
    │   │   ├── navigation/
    │   │   └── feedback/
    │   │
    │   ├── layouts/
    │   │   ├── RootLayout.astro
    │   │   ├── AppShell.tsx
    │   │   ├── CalculatorLayout.tsx
    │   │   ├── DashboardLayout.tsx
    │   │   ├── ExplorerLayout.tsx
    │   │   ├── WorkspaceLayout.tsx
    │   │   ├── UtilityLayout.tsx
    │   │   └── ContentLayout.tsx
    │   │
    │   ├── features/
    │   │   ├── fuel-trip-cost-calculator/
    │   │   ├── uk-tax-salary-visualiser/
    │   │   ├── spark-sizing-calculator/
    │   │   ├── optionflow/
    │   │   └── ...
    │   │
    │   ├── styles/
    │   │   ├── globals.css
    │   │   ├── tokens.css
    │   │   ├── typography.css
    │   │   └── themes.css
    │   │
    │   ├── hooks/
    │   ├── lib/
    │   └── types/
    │
    ├── packages/                 # Temporary legacy migration area
    ├── config/
    ├── schemas/
    ├── scripts/
    ├── tests/
    ├── public/
    ├── templates/
    ├── design-concepts/
    ├── docs/
    ├── board/
    ├── .github/workflows/
    ├── AGENTS.md
    ├── README.md
    ├── astro.config.mjs
    ├── components.json
    ├── tsconfig.json
    ├── package.json
    ├── pnpm-lock.yaml
    └── mise.toml

### Feature module structure

Each migrated application should use a structure similar to:

    features/fuel-trip-cost-calculator/
    ├── app.json
    ├── App.tsx
    ├── domain/
    │   ├── calculator.ts
    │   ├── calculator.test.ts
    │   ├── validation.ts
    │   └── types.ts
    ├── components/
    ├── hooks/
    ├── assets/
    └── README.md

Not every application requires every directory.

Prefer simple structures for small applications.

Do not create unnecessary abstractions, interfaces or empty directories merely to satisfy a template.

---

## 7. Application Registry

Preserve the existing metadata-driven discovery philosophy.

Every application must have exactly one authoritative manifest.

Retain the existing `app.json` approach where practical rather than unnecessarily converting all manifests into TypeScript files.

Extend the existing schema through an explicitly versioned migration.

Example manifest:

    {
      "schemaVersion": 2,
      "id": "fuel-trip-cost-calculator",
      "name": "Fuel Trip Cost Calculator",
      "description": "Estimate journey fuel consumption and cost.",
      "categories": ["transport"],
      "tags": ["fuel", "cost", "journey", "calculator"],
      "type": "calculator",
      "layout": "calculator",
      "icon": "fuel",
      "language": "en-GB",
      "status": "stable",
      "version": "1.0.0",
      "runtime": "react",
      "capabilities": {
        "requiresNetwork": false,
        "requiresLocation": false
      }
    }

The final schema should retain relevant existing metadata and legacy path information.

### Registry responsibilities

Generate the following from application manifests:

- Application catalogue.
- Category navigation.
- Search index.
- Application routes.
- App metadata.
- Breadcrumbs.
- Featured applications.
- Application counts.
- Application layout selection.
- Capability indicators, where verified.
- Existing `registry.json` output.

Retain a single source of truth.

Do not maintain separate manually curated lists for navigation, catalogue cards, routes and search.

### Discovery requirements

- Validate manifests at build time.
- Detect duplicate application IDs.
- Detect reserved route conflicts.
- Validate category IDs.
- Validate icon names against a shared icon registry.
- Validate that the application entry module exists.
- Fail the build on invalid metadata.
- Generate deterministic registry output.
- Support lazy or route-specific application loading.

While migration is in progress, discover both migrated React features and remaining legacy packages, but prohibit duplicate application IDs.

Do not publish incorrect offline or privacy claims based solely on manifest configuration.

---

## 8. Routing and Static Deployment

Preserve the public website structure.

Examples:

    /apps/
    /apps/fuel-trip-cost-calculator/
    /apps/uk-tax-salary-visualiser/
    /apps/spark-sizing-calculator/
    /apps/optionflow/
    /apps/registry.json

Use Astro static route generation to emit real HTML entry points for registered applications.

A visitor must be able to:

- Open any application directly.
- Bookmark an application.
- Refresh an application page.
- Share an application URL.
- Use normal browser Back and Forward navigation.
- Open multiple applications in separate tabs.

Do not require a GitHub Pages SPA fallback for ordinary application routes.

Use the existing `/apps/` base path.

Do not introduce hardcoded root-relative asset paths that break on GitHub Pages project hosting.

Use native link navigation between applications as the reliable baseline.

Client-side navigation enhancements may be introduced later if they do not compromise browser history, application cleanup, accessibility or deep-link reliability.

Do not introduce a second global router unless there is a concrete requirement.

### Compatibility

Preserve:

- Existing public application IDs.
- Existing application routes.
- Existing supported query parameters.
- Existing URL fragments.
- Existing legacy redirects.
- Existing public asset URLs where relied upon.
- Existing manifest registry compatibility where possible.

The current legacy mapping in `config/legacy-routes.json` is authoritative until deliberately migrated.

The existing GPS Speedometer service worker and retained legacy installation route require special attention.

Do not overwrite unrelated repositories, delete source repositories or alter their deployment settings.

---

# PART II — CENZ TECHNICAL CONSOLE DESIGN SYSTEM

## 9. Design Identity

Name the shared design language:

**Cenz Technical Console**

The visual identity should communicate:

- Precision.
- Reliability.
- Professionalism.
- Technical capability.
- Clarity.
- Efficiency.
- Confidence without unnecessary decoration.

The interface should feel like a modern instrumentation workstation, not a generic marketing website or consumer SaaS dashboard.

Use a dark-first design with cool charcoal surfaces and a restrained mint-teal accent.

### Design inspiration

Use the design principles of:

- Grafana.
- Bloomberg-style analytical interfaces.
- Linear.
- Modern developer tools.
- Engineering instrumentation software.
- Professional data analysis workstations.

These are references, not visual cloning targets.

### Avoid

- Excessive neon effects.
- Cyberpunk styling.
- Glowing borders.
- Terminal gimmicks.
- Excessive uppercase text.
- Glassmorphism.
- Decorative gradients.
- Large rounded consumer-style cards.
- Heavy shadows.
- Excessive animations.
- Decorative metrics that provide no useful information.
- Inconsistent application-specific branding.

Technical does not mean difficult to use.

---

## 10. Core Colour Palette

Use the following approved dark-theme starting palette.

| Semantic token | Colour | Purpose |
|---|---|---|
| Background | #10141B | Main application canvas |
| Card | #191F29 | Panels and cards |
| Popover | #202936 | Menus and floating surfaces |
| Border | #333D4B | Structural boundaries |
| Input | #465365 | Input outlines and controls |
| Foreground | #E8EDF5 | Primary text |
| Muted foreground | #9DA9BA | Secondary text |
| Primary | #62DCC0 | Primary accent |
| Primary foreground | #10141B | Text on primary buttons |
| Accent | #233B39 | Selected and highlighted surfaces |
| Accent foreground | #62DCC0 | Text on accent surfaces |
| Secondary | #242D3A | Secondary controls |
| Focus ring | #62DCC0 | Keyboard focus |
| Success | #4ADE80 | Successful outcomes |
| Warning | #FBBF24 | Warnings |
| Destructive | #F87171 | Errors and destructive actions |
| Information | #60A5FA | Informational states |

### Light theme

Support a complete light variant using the same semantic colour roles.

Suggested initial values:

| Semantic token | Colour |
|---|---|
| Background | #F4F6F8 |
| Card | #FFFFFF |
| Popover | #FFFFFF |
| Border | #D3DAE3 |
| Input | #8693A4 |
| Foreground | #17212E |
| Muted foreground | #526174 |
| Primary | #0F766E |
| Primary foreground | #FFFFFF |
| Accent | #DDF3EC |
| Accent foreground | #115E59 |
| Secondary | #E8EDF3 |
| Focus ring | #0F766E |
| Success | #166534 |
| Warning | #92400E |
| Destructive | #B91C1C |
| Information | #1D4ED8 |

Validate the actual text, control and interactive-state combinations against WCAG 2.2 AA contrast requirements.

Adjust shades where necessary rather than treating these initial values as proof of accessibility compliance.

### Colour rules

- The default primary accent is mint-teal across all applications.
- Categories should not introduce competing application-wide primary colours.
- Use semantic status colours only for their intended meanings.
- Use separate chart-series tokens for categorical data.
- Do not communicate status through colour alone.
- Do not hardcode colour values inside application features.
- Do not use pure black or pure white as the default dark-theme canvas or text.
- Use colour sparingly to direct attention to results, active controls and important information.

---

## 11. shadcn/ui Theme Integration

Map the Cenz semantic design tokens to shadcn-compatible CSS variables.

The shared theme must be the single source of truth for colours, typography, spacing and component appearance.

Example token foundation:

    :root {
      --background: #f4f6f8;
      --foreground: #17212e;
      --card: #ffffff;
      --card-foreground: #17212e;
      --popover: #ffffff;
      --popover-foreground: #17212e;
      --primary: #0f766e;
      --primary-foreground: #ffffff;
      --secondary: #e8edf3;
      --secondary-foreground: #17212e;
      --muted: #e8edf3;
      --muted-foreground: #526174;
      --accent: #ddf3ec;
      --accent-foreground: #115e59;
      --destructive: #b91c1c;
      --border: #d3dae3;
      --input: #8693a4;
      --ring: #0f766e;
      --radius: 0.375rem;
    }

    .dark {
      --background: #10141b;
      --foreground: #e8edf5;
      --card: #191f29;
      --card-foreground: #e8edf5;
      --popover: #202936;
      --popover-foreground: #e8edf5;
      --primary: #62dcc0;
      --primary-foreground: #10141b;
      --secondary: #242d3a;
      --secondary-foreground: #e8edf5;
      --muted: #242d3a;
      --muted-foreground: #9da9ba;
      --accent: #233b39;
      --accent-foreground: #62dcc0;
      --destructive: #f87171;
      --border: #333d4b;
      --input: #465365;
      --ring: #62dcc0;
    }

Adapt the exact CSS and Tailwind integration to the compatible shadcn version selected during implementation.

Additional tokens should cover:

- Chart series.
- Grid lines.
- Surface elevations.
- Success and warning states.
- Sidebar backgrounds.
- Selected navigation items.
- Code backgrounds.
- Typography.
- Component sizing.
- Focus indicators.

Application components must use semantic classes such as:

    bg-background
    bg-card
    text-foreground
    text-muted-foreground
    border-border
    bg-primary
    text-primary-foreground

Do not use application-specific arbitrary colour literals for shared interface elements.

---

## 12. Typography

Use:

- **Inter** for general interface text.
- **JetBrains Mono** for technical values, code, identifiers and selected numerical output.

Prefer locally hosted, appropriately licensed font assets with system-font fallbacks.

### Typography scale

| Role | Size | Weight |
|---|---|---|
| Page title | 24–28px | 600 |
| Section heading | 18px | 600 |
| Panel heading | 14–16px | 600 |
| Body | 14px | 400 |
| Form label | 13px | 500 |
| Secondary information | 12–13px | 400 |
| Technical metadata | 11–12px | 500 |
| KPI value | 28–36px | 500–600 |
| Large primary result | 36–48px | 500–600 |

Mobile editable text inputs should generally use at least 16px text to avoid unwanted browser zoom behaviour.

Use tabular numerals for:

- Monetary amounts.
- Percentages.
- Measurements.
- Chart values.
- Financial data tables.
- Changing numerical results.

Monospaced typography should not be applied to every paragraph or navigation label.

The interface should resemble a professional graphical workstation rather than a command-line application.

Use uppercase text selectively for short technical metadata and section labels.

---

## 13. Spacing, Borders and Density

Use a 4px-based spacing system.

| Token | Value |
|---|---|
| Space 1 | 4px |
| Space 2 | 8px |
| Space 3 | 12px |
| Space 4 | 16px |
| Space 5 | 20px |
| Space 6 | 24px |
| Space 8 | 32px |
| Space 12 | 48px |
| Space 16 | 64px |

### Border radius

| Component | Default radius |
|---|---|
| Input | 4px |
| Button | 4px |
| Select | 4px |
| Badge | 4px |
| Card | 6px |
| Dialog | 8px |
| Tooltip | 4px |

Use pill-shaped controls only where semantically appropriate.

### Borders and shadows

- Standard structural borders: 1px.
- Use subtle borders to separate technical panels.
- Avoid shadows on ordinary cards.
- Reserve shadows for floating menus, popovers and dialogs.
- Avoid nesting cards inside cards when simple spacing or dividers are sufficient.

### Density

Provide two density modes:

**Compact**

- Optimised for desktop dashboards.
- Smaller row heights.
- Reduced panel padding.
- More visible information.

**Comfortable**

- Optimised for touch interfaces.
- Larger controls.
- More space between interactive elements.

Default to compact density on desktop and comfortable density on mobile.

Do not allow compact mode to make touch controls unusable.

---

## 14. Theme Management

Provide three theme options:

- Dark.
- Light.
- System.

Dark is the default for first-time visitors.

Preserve any existing explicitly saved user preference.

Reuse the existing `cenz-apps:theme` storage key where its stored format remains compatible.

Create one shared theme provider and one early document-level theme initialisation mechanism.

Requirements:

- Prevent noticeable light-theme flashing during dark-theme startup.
- Respect system theme changes when System is selected.
- Persist the selected theme.
- Apply the same theme to all application routes.
- Synchronise relevant preferences across tabs.
- Update chart colours when the theme changes.
- Set the browser `color-scheme` appropriately.
- Support native form controls consistently.

Retire the existing per-package theme-copying mechanism once every application has migrated.

During migration, adapt the existing theme synchronisation tooling to operate only on legacy packages.

Do not continue maintaining two permanent theme systems.

---

## 15. Shared Application Shell

Every application should use the common Cenz Application Shell, unless a verified interaction requirement justifies an immersive or specialised layout.

### Desktop structure

    ┌──────────────────────────────────────────────────┐
    │ CENZ / APPS      Global Search       Settings    │
    ├─────────────┬────────────────────────────────────┤
    │ Workspace   │ Breadcrumbs                        │
    │             │                                    │
    │ All Apps    │ Application Title                  │
    │ Favourites  │ Description             Actions    │
    │ Recent      │                                    │
    │             │ ┌────────────────────────────────┐ │
    │ Categories  │ │                                │ │
    │ Finance     │ │ Application-specific content   │ │
    │ Engineering │ │                                │ │
    │ Transport   │ └────────────────────────────────┘ │
    │ Utilities   │                                    │
    └─────────────┴────────────────────────────────────┘

### Top bar

Include:

- Cenz Apps identity.
- Home or catalogue navigation.
- Global application search.
- Command palette access.
- Theme and settings access.
- Application-specific actions where relevant.

Recommended desktop height: approximately 48px.

### Sidebar

Include:

- All Applications.
- Favourites.
- Recently Used.
- Categories generated from the registry.
- Settings.
- UI Playground.

Recommended expanded width: 224px.

Recommended collapsed width: approximately 56px.

Support collapsible navigation.

Allow applications requiring additional workspace, such as maps and graph editors, to use a collapsed navigation rail.

Do not duplicate an application-specific sidebar and the platform sidebar without considering available screen space.

### Status indicators

Display only truthful, useful status information.

Examples:

- Calculated locally.
- Location permission required.
- Network unavailable.
- Data updated at a specific time.
- Unsaved changes.

Do not display permanent decorative indicators such as "SYSTEM ONLINE" or "LOCAL MODE" when they do not reflect verified application behaviour.

---

## 16. Mobile Application Shell

Mobile is a first-class design target, not a reduced desktop experience.

    ┌──────────────────────────┐
    │ ‹ Apps      Tool name  ⋮ │
    ├──────────────────────────┤
    │ Application heading      │
    │                          │
    │ Primary result           │
    │                          │
    │ Input controls           │
    │                          │
    │ Supporting information   │
    │                          │
    ├──────────────────────────┤
    │ Relevant primary action  │
    └──────────────────────────┘

### Mobile rules

- Replace the permanent sidebar with an accessible navigation drawer.
- Provide a clear way to return to the application catalogue.
- Use an optional bottom navigation bar on catalogue-level pages.
- Do not permanently occupy application space with unnecessary global bottom navigation.
- Use sticky application actions only when they improve the workflow.
- Respect device safe areas.
- Make important touch targets at least 44 × 44px.
- Avoid hover-only interactions.
- Do not require horizontal scrolling for ordinary page content.
- Support landscape orientation where relevant.
- Support mobile browser keyboard interactions.
- Keep results and primary controls easy to reach.

Use shadcn Sheet, Drawer, Dialog and responsive component patterns as appropriate.

Do not simply scale the desktop interface down.

---

## 17. Responsive Layout System

Use standard responsive breakpoints.

| Breakpoint | Width |
|---|---|
| Small mobile | Below 640px |
| Large mobile | 640px and above |
| Tablet | 768px and above |
| Desktop | 1024px and above |
| Wide desktop | 1280px and above |
| Large workstation | 1536px and above |

Use content-driven and container-based responsiveness where practical.

Test at a minimum:

- 320px.
- 375px.
- 390px.
- 768px.
- 1024px.
- 1440px.
- 1920px.

Recommended page padding:

- Mobile: 16px.
- Tablet: 20–24px.
- Desktop: 24–32px.

Not every application should use the full available desktop width.

Simple calculators should have a constrained readable layout.

Dashboards, maps and workspaces may expand to the available width.

---

## 18. Standard Application Layouts

Build reusable application layouts.

### CalculatorLayout

Desktop:

- Input panel on the left.
- Result panel on the right.
- Supporting breakdowns beneath the result.
- Optional sticky result panel when useful.

Mobile:

- Prioritise immediate results.
- Stack inputs vertically.
- Keep the relationship between input and result clear.
- Avoid excessively large result cards.

    Desktop                    Mobile
    ┌────────┬────────┐        ┌───────────────┐
    │ Inputs │ Result │        │ Result        │
    │        ├────────┤        ├───────────────┤
    │        │ Detail │        │ Inputs        │
    └────────┴────────┘        ├───────────────┤
                              │ Breakdown     │
                              └───────────────┘

Suitable for fuel cost, salary, mortgage, risk and engineering calculators.

### DashboardLayout

Desktop:

- KPI cards.
- Chart grid.
- Filters or controls.
- Detailed data tables.

Mobile:

- Prioritised KPI cards.
- Vertically stacked charts.
- Responsive data tables.
- Filters accessible through a drawer.

### ExplorerLayout

Desktop:

- Filters.
- Searchable results.
- Optional detail panel.

Mobile:

- Search.
- Compact filter controls.
- List or grid results.
- Detail view when selected.

### WorkspaceLayout

Desktop:

- Main working area.
- Toolbars.
- Inspector or configuration panel.
- Optional fullscreen mode.

Mobile:

- Task-focused workspace.
- Collapsible inspectors.
- Accessible touch controls.
- Alternative workflows for operations that cannot fit in a narrow canvas.

### UtilityLayout

Use for focused utilities such as:

- QR Code Generator.
- Unit converters.
- URL converters.
- Small generators.

Avoid unnecessary panels or dashboard elements.

### ContentLayout

Use for informational, travel and lifestyle applications.

Preserve appropriate:

- Photography.
- Content hierarchy.
- Editorial typography.
- Reading width.
- Original application identity and storytelling.

Use the common Cenz navigation and design foundation without forcing informational content into dense dashboard cards.

---

## 19. Shared UI Primitives

Install and maintain shadcn components centrally.

Required foundational components should include:

- Button.
- Input.
- Textarea.
- Label.
- Select.
- Checkbox.
- Radio Group.
- Switch.
- Slider.
- Card.
- Tabs.
- Accordion.
- Separator.
- Badge.
- Tooltip.
- Popover.
- Dialog.
- Sheet.
- Drawer.
- Dropdown Menu.
- Command.
- Table.
- Alert.
- Alert Dialog.
- Skeleton.
- Scroll Area.
- Sonner or equivalent toast component.

Install components as needed rather than importing the entire library indiscriminately.

Customise the shared primitives once.

Applications must import the shared implementation.

### Button rules

Define consistent variants:

- Primary.
- Secondary.
- Outline.
- Ghost.
- Destructive.
- Link.

Use primary buttons for the most important action.

Do not make every action visually primary.

Use icon-only buttons only where the meaning is clear, and provide accessible names.

Use consistent disabled, loading, hover, pressed and keyboard focus states.

---

## 20. Shared Application Components

Develop reusable components above the shadcn primitive layer.

### Application structure

- AppShell.
- AppHeader.
- AppSidebar.
- MobileNavigation.
- AppCard.
- AppGrid.
- CategoryFilter.
- Breadcrumbs.
- GlobalSearch.
- CommandPalette.
- ThemeSelector.
- SettingsPanel.

### Data display

- MetricCard.
- ResultCard.
- StatGrid.
- DataTable.
- KeyValueList.
- BreakdownPanel.
- ComparisonTable.
- ChartPanel.
- EmptyState.
- ErrorState.
- LoadingState.

### Inputs

- NumberInput.
- CurrencyInput.
- PercentageInput.
- UnitInput.
- InputWithSuffix.
- RangeInput.
- FormSection.
- UnitToggle.
- ResetButton.
- AdvancedSettings.

### Actions

- CopyButton.
- ExportButton.
- ShareButton.
- FavouriteButton.
- FullscreenButton.

### Example: ResultCard

A shared ResultCard should support:

- Label.
- Primary value.
- Unit.
- Secondary description.
- Optional comparison.
- Optional semantic status.
- Optional tooltip.
- Optional copy action.

Do not create a different ResultCard implementation for every calculator.

Introduce abstractions based on actual repeated requirements.

Do not create a complex generic component when two simple components are clearer.

---

## 21. Charts and Data Visualisation Rules

Use Recharts for ordinary:

- Line charts.
- Area charts.
- Bar charts.
- Stacked charts.
- Scatter charts.
- Simple pie or donut charts.

Retain specialised libraries when an existing application requires capabilities that Recharts cannot reasonably provide.

Do not reduce existing functionality merely to enforce library uniformity.

### Chart design

- Use the shared theme.
- Use restrained grid lines.
- Use readable axis labels.
- Use clear numerical units.
- Use tabular numerals.
- Provide consistent chart tooltips.
- Avoid excessive visual decoration.
- Avoid unnecessary legends for single-series charts.
- Distinguish series through labels, patterns or line styles as well as colour.
- Do not use misleading axis ranges or truncated bar-chart baselines without justification.
- Handle missing values explicitly.

Suggested dark chart palette:

| Series | Colour |
|---|---|
| Primary | #62DCC0 |
| Secondary | #60A5FA |
| Third | #A78BFA |
| Fourth | #FBBF24 |
| Fifth | #FB923C |
| Sixth | #F472B6 |

Define corresponding light-theme chart tokens.

### Data tables

- Align numerical values consistently.
- Use sticky headers where appropriate.
- Provide sorting only where meaningful.
- Support keyboard access.
- Use meaningful column headings.
- Use explicit units.
- Allow horizontal scrolling inside the table container when necessary.
- Prioritise important columns on mobile.
- Do not silently remove access to important data on smaller screens.

---

## 22. Interaction and UX Rules

### Calculators

- Prefer immediate calculation when computation is inexpensive.
- Avoid unnecessary Calculate buttons for simple deterministic calculations.
- Preserve explicit Calculate actions when computation is expensive or when users need deliberate execution.
- Validate input continuously where practical.
- Distinguish missing input from a valid zero.
- Clearly communicate invalid values.
- Handle division by zero, NaN, infinity and boundary conditions.
- Display units beside values.
- Use appropriate rounding only at the presentation layer.
- Avoid silently changing user inputs.

### Forms

- Every input must have an accessible label.
- Placeholder text must not replace labels.
- Use helper text for meaningful constraints.
- Display validation errors beside their associated inputs.
- Choose appropriate mobile keyboard input modes.
- Preserve entered values during ordinary theme changes.

### Feedback

Provide consistent patterns for:

- Loading.
- Empty results.
- Invalid input.
- Successful actions.
- Network failures.
- Permission failures.
- Unsupported browser capabilities.
- Unexpected runtime errors.

Use toast notifications for transient feedback, such as copying a value.

Do not use toast notifications as the sole location for important validation errors.

### Animation

- Keep ordinary transitions approximately 120–200ms.
- Avoid animations that delay access to functionality.
- Respect `prefers-reduced-motion`.
- Avoid looping decorative animations.
- Allow meaningful chart and application-specific animation where required.

---

## 23. Language and Formatting

Use English (United Kingdom) as the default language for the platform interface and new applications.

Use consistent British English spelling.

Examples:

- Favourites.
- Colour.
- Visualisation.
- Optimise.
- Centre.

Retain intentionally localised or multilingual application content.

Do not automatically translate existing Chinese or other language content where doing so would change the purpose of the application.

Use standard formatting utilities for:

- Currency.
- Percentages.
- Dates.
- Times.
- Numbers.
- Measurements.

Prefer `Intl.NumberFormat` and `Intl.DateTimeFormat`.

Keep calculations separate from locale-specific formatting.

Do not assume every application uses GBP or UK measurement units.

---

## 24. Application Catalogue Redesign

Redesign the landing page as the Cenz Application Console.

### Required elements

- Compact platform header.
- Workspace navigation.
- Application search.
- Category filters.
- Favourites.
- Recently used applications.
- Registry-generated application grid.
- Optional grid/list display toggle.
- Consistent application cards.
- Useful descriptions.
- Verified capability indicators where relevant.

### Application cards

Each card should show:

- Lucide icon.
- Application name.
- Short description.
- Relevant category or type.
- Favourite control.
- Clear launch interaction.

Use small corner radii, subtle borders and restrained accent colours.

Do not require decorative application thumbnails.

If a thumbnail is useful for a specific content-oriented application, use it consistently and without disrupting the grid.

### Application grid

Use responsive sizing:

- Mobile: one column by default.
- Wide mobile or small tablets: two columns when content remains readable.
- Desktop: two or three columns.
- Wide desktop: three or four columns.

Use a minimum practical card width rather than relying exclusively on fixed breakpoints.

Do not hardcode the application count.

Do not introduce artificial overview metrics merely to fill screen space.

### Command palette

Implement a shared application command palette using the shadcn Command component.

Support:

- Cmd+K on macOS.
- Ctrl+K on Windows and Linux.
- Application search.
- Category and tag matching.
- Recently used applications.
- Keyboard navigation.
- Enter to open the selected application.
- Escape to dismiss.

Always provide a visible search control for mobile and non-keyboard users.

---

## 25. UI Playground

Create a first-class platform UI Playground at:

    /apps/ui-playground/

The playground is the living documentation of the Cenz Design System.

It should demonstrate actual production components rather than isolated visual imitations.

Include sections for:

1. Colour palette.
2. Semantic colour roles.
3. Typography.
4. Spacing.
5. Icons.
6. Buttons.
7. Inputs and validation.
8. Selectors.
9. Tabs.
10. Cards.
11. Badges.
12. Dialogs.
13. Drawers.
14. Tooltips.
15. Toasts.
16. Metric cards.
17. Result cards.
18. Charts.
19. Data tables.
20. Empty states.
21. Error states.
22. Loading states.
23. Application layouts.
24. Responsive examples.

Provide interactive theme and density selectors.

Demonstrate component states, including:

- Default.
- Hover.
- Focus.
- Selected.
- Disabled.
- Loading.
- Invalid.
- Success.
- Warning.
- Error.

Include component usage examples for future development.

The playground should be useful to both human developers and AI coding agents.

Prefer this integrated playground over introducing a separate Storybook deployment initially.

---

# PART III — APPLICATION MIGRATION

## 26. Migration Inventory

The previous handoff identified the following 17 applications.

| Application | Recommended layout |
|---|---|
| EV Petrol Price Converter | Calculator |
| Fuel Economy Converter | Utility |
| Fuel Trip Cost Calculator | Calculator |
| Google to Apple Maps | Utility |
| GPS Speedometer | Workspace / specialised utility |
| Petrol Station Optimizer | Explorer / Workspace |
| UK Tax Salary Visualiser | Dashboard / Calculator |
| Spark Sizing Calculator | Calculator / Workspace |
| iPhone Grid Studio | Workspace |
| QR Code Generator | Utility |
| Wheel of Names | Workspace / Utility |
| OptionFlow | Dashboard |
| Range Trading Hub | Dashboard |
| Spread Betting Risk Advisor | Calculator / Dashboard |
| EuroStay | Explorer / Content |
| Laksa Universe | Content / Explorer |
| evergrate | Content |

Re-scan the current repository and registry.

Treat this list as a baseline, not a guaranteed complete current inventory.

Migrate every in-scope application. Do not stop after redesigning the catalogue and a few example applications.

---

## 27. Preserve Existing Application Behaviour

This is a refactoring, not a functional redesign of each application.

For each application:

1. Read the existing source code.
2. Read its manifest and documentation.
3. Identify user-visible features.
4. Identify business logic.
5. Identify supported inputs and outputs.
6. Identify external dependencies.
7. Identify browser permissions.
8. Identify storage keys and persisted data.
9. Identify query parameters and deep-link behaviour.
10. Identify offline or service-worker functionality.
11. Identify existing test coverage.
12. Capture representative existing workflows and results.
13. Migrate the implementation into React and TypeScript.
14. Replace duplicated UI with shared components.
15. Apply the appropriate standard layout.
16. Verify behaviour before removing the legacy implementation.

### Critical rule

Do not change business logic simply because the UI or programming framework is changing.

Financial formulas, engineering calculations, conversions, tax rules and risk models must remain equivalent unless an explicit defect is identified.

Document suspected existing defects separately.

Do not silently correct them as part of an unrelated presentation refactor.

The migration may improve visual hierarchy, interaction clarity, responsiveness and accessibility while preserving functional capabilities.

---

## 28. Business Logic Separation

Keep domain functions independent of React whenever possible.

For example:

    export interface FuelCostInput {
      distanceMiles: number;
      milesPerGallon: number;
      fuelPricePerLitre: number;
    }

    export interface FuelCostResult {
      litres: number;
      totalCost: number;
      costPerMile: number | null;
    }

The domain implementation should return structured results.

The React application should:

- Collect user input.
- Validate and normalise inputs.
- Invoke the domain function.
- Display the result using shared components.

Avoid embedding complex business formulas inside JSX, chart render callbacks or UI event handlers.

Keep display rounding separate from underlying calculation precision.

Use unit tests for critical domain logic.

---

## 29. Special Migration Cases

### Financial applications

Preserve:

- Calculation precision.
- Existing assumptions.
- Tax-year handling.
- Risk disclosures.
- Currency handling.
- Existing scenario comparisons.
- Financial chart semantics.

Do not update financial or tax assumptions merely because an application is being migrated.

### Maps and GPS

Preserve:

- Geolocation permissions.
- External map integrations.
- Browser compatibility.
- Existing measurement functionality.
- Existing offline requirements.
- Existing service-worker behaviour where applicable.

Test on real devices when browser emulation cannot reproduce the relevant hardware behaviour.

Do not allow route changes or a global service worker to break previously installed GPS applications.

### QR and image-generation utilities

Preserve:

- Download functionality.
- Image formats.
- Clipboard support.
- Canvas or SVG output.
- Existing input validation.
- Generated output quality.

### Informational applications

Preserve:

- Existing text.
- Images.
- Original content.
- Internal navigation.
- Relevant metadata.
- External links.
- Intentional multilingual content.

Use the shared design system without turning every content-oriented application into an engineering dashboard.

---

## 30. Migration Strategy

Perform the refactoring in controlled phases inside the existing repository.

### Phase 1 — Audit and baseline

- Inspect the full repository.
- Record the current commit.
- Run existing validation, build and test commands.
- Document existing failures.
- Capture existing application routes.
- Create a migration inventory.
- Capture representative behaviour and outputs.
- Identify dependencies and high-risk applications.

### Phase 2 — Platform foundation

- Add React integration to Astro.
- Configure TypeScript strict mode.
- Configure Tailwind CSS.
- Initialise shared shadcn/ui components.
- Create design tokens.
- Implement theme management.
- Add Vitest while preserving useful existing tests.
- Establish standard feature conventions.

### Phase 3 — Shared interface

- Build AppShell.
- Build responsive navigation.
- Build the registry-backed catalogue.
- Implement global search.
- Implement command palette.
- Implement favourites and recently used applications.
- Build standard application layouts.
- Establish shared application components.
- Implement UI Playground.

### Phase 4 — Representative migrations

Initially migrate one representative application from several complexity categories:

- Simple calculator: Fuel Trip Cost Calculator.
- Analytical application: UK Tax Salary Visualiser.
- Engineering application: Spark Sizing Calculator.
- Mobile utility: QR Code Generator.

Use these migrations to validate shared components and layout conventions.

Adjust the design system where actual application requirements demonstrate a need.

Do not introduce separate design languages for these applications.

### Phase 5 — Remaining applications

Migrate all remaining applications.

Prioritise:

- Simple utilities.
- Calculators.
- Dashboards.
- Complex workspaces.
- Applications with external APIs.
- Applications with browser permissions or service workers.
- Informational applications.

Keep the website buildable throughout migration.

### Phase 6 — Legacy cleanup

After each application's functional equivalence is verified:

- Remove its obsolete legacy implementation from the active build.
- Remove obsolete duplicated styles.
- Remove unused dependencies.
- Remove package-local theme copies.
- Update application documentation.

Once all applications are migrated:

- Retire the legacy staging pipeline if no longer required.
- Retire independent HTML package authoring.
- Retire old theme synchronisation scripts.
- Remove obsolete templates.
- Update registry and schema tooling.
- Update repository documentation.

Do not delete source history or unrelated repositories.

### Phase 7 — Release verification

- Run the full test suite.
- Build the static website.
- Verify every published application route.
- Verify legacy URL compatibility.
- Verify responsive behaviour.
- Verify theme switching.
- Verify storage compatibility.
- Verify GitHub Pages deployment configuration.
- Produce a release and migration report.

The task is to deliver the entire refactoring, not merely a proposal or design prototype.

---

# PART IV — ENGINEERING QUALITY

## 31. State and Persistence

Use local component state for application-specific interaction state.

Use React Context or small shared services for:

- Theme.
- Density.
- Favourites.
- Recently used applications.
- Shared platform preferences.

Do not introduce global application state merely for convenience.

Namespace new application-specific storage keys.

Recommended convention:

    cenz-apps:preferences
    cenz-apps:theme
    cenz-apps:favourites
    cenz-apps:recent
    cenz-apps:app:<app-id>:<key>

Preserve or safely migrate existing storage formats.

Requirements:

- Handle malformed stored values.
- Handle storage access failures.
- Handle version upgrades.
- Avoid overwriting unrelated applications' state.
- Avoid clearing all localStorage.
- Do not store sensitive information unnecessarily.

---

## 32. Performance

The unified repository must not result in every application being downloaded when a visitor opens a single tool.

Use:

- Route-specific application bundles.
- Tree shaking.
- Lazy loading where appropriate.
- Shared dependency chunks.
- Local assets.
- Responsive images.
- Efficient chart rendering.

Do not eagerly import all application implementations into the catalogue's browser bundle.

Use the registry metadata independently from application UI modules.

Record bundle sizes for the catalogue and representative applications.

Investigate significant regressions against the existing site.

Prefer a usable, lightweight experience over unnecessary architectural sophistication.

---

## 33. Accessibility

Target WCAG 2.2 AA.

Requirements include:

- Semantic HTML.
- Logical heading hierarchy.
- Accessible form labels.
- Visible keyboard focus.
- Keyboard-operable controls.
- Accessible names for icons.
- Dialog focus management.
- Focus return when dialogs close.
- Appropriate contrast.
- Reduced-motion support.
- Screen-reader-compatible feedback.
- Status information that does not depend on colour alone.
- Responsive layouts at increased text size.
- Accessible navigation.
- Meaningful chart and image alternatives.

Use shadcn's accessible component foundations correctly.

Do not assume that using shadcn automatically guarantees accessibility.

Add automated accessibility checks where practical, alongside manual keyboard and usability testing.

---

## 34. Security and Privacy

Retain the platform's static-first, browser-based philosophy.

Requirements:

- Never commit secrets or API keys.
- Never expose private credentials in frontend bundles.
- Validate user input.
- Treat URL parameters and imported files as untrusted.
- Avoid `eval`.
- Avoid unsanitised HTML injection.
- Scope local storage and service workers appropriately.
- Document external network requests.
- Request browser permissions only where required.
- Preserve user control over device permissions.
- Avoid unnecessary analytics or tracking.
- Do not add advertising, telemetry or external data collection without explicit approval.

Only claim that an application runs locally when its actual processing and network behaviour support that statement.

---

## 35. Testing

### Unit testing

Test:

- Calculation functions.
- Unit conversions.
- Boundary conditions.
- Invalid inputs.
- Numeric precision.
- Financial formulas.
- Registry validation.
- Storage migrations.
- Shared formatting utilities.

Use existing Node-based tests where they remain useful.

Use Vitest for new TypeScript domain and component-oriented tests.

### Functional regression testing

For every application:

- Establish representative pre-migration input/output fixtures.
- Compare migrated results against the original implementation.
- Verify important user workflows.
- Verify exports and clipboard operations where relevant.
- Verify query parameters.
- Verify persisted state.
- Verify external dependency behaviour.

Use explicit tolerances for numerical comparisons where appropriate.

### Browser testing

Use Playwright to test:

- Catalogue discovery.
- Global search.
- Command palette.
- Favourites.
- Recently used applications.
- Theme persistence.
- Direct application routes.
- Browser refresh.
- Back and Forward navigation.
- Mobile navigation.
- Form interactions.
- Representative calculation workflows.
- Console errors.
- Missing assets.
- Legacy compatibility.

Capture desktop and mobile screenshots for the catalogue and every migrated application.

### Responsive acceptance

No application should have:

- Overlapping controls.
- Clipped text.
- Unintended page-level horizontal scrolling.
- Unreachable primary actions.
- Broken chart layouts.
- Unreadable tables.
- Inaccessible mobile drawers.

Specialised canvas and data-table scrolling is permitted inside intentionally bounded containers.

Clearly distinguish automated test coverage from manually verified or unverified device-specific functionality.

---

## 36. CI/CD

Preserve the existing GitHub Pages deployment infrastructure.

Recommended pipeline:

    Push or Pull Request
              |
              v
    Install pinned dependencies
              |
              v
    Manifest validation
              |
              v
    Type checking
              |
              v
    Lint and formatting checks
              |
              v
    Unit and regression tests
              |
              v
    Static production build
              |
              v
    Browser tests
              |
              v
    Deployment on main

Provide consistent root-level commands:

    pnpm dev
    pnpm validate
    pnpm typecheck
    pnpm lint
    pnpm test:unit
    pnpm test:browser
    pnpm test
    pnpm build
    pnpm preview

Preserve existing mise commands where practical.

The final build must output static HTML, CSS, JavaScript and assets.

Use the existing `dist/` deployment contract unless the repository has a justified alternative.

GitHub Actions should deploy the production build to GitHub Pages.

The normal development workflow should remain:

**Implement → Open PR → Merge → Automatic deployment.**

Do not introduce a separate manual deployment process.

Do not modify production GitHub settings or deploy an unverified build without appropriate authorisation.

---

# PART V — AI-NATIVE DEVELOPMENT

## 37. Update AGENTS.md

Rewrite the repository-level `AGENTS.md` to reflect the new architecture.

Remove outdated instructions requiring independent HTML packages or framework-agnostic application development once migration is complete.

The new instructions must establish the following rules.

### Technology

- All new application logic must use TypeScript.
- All new application UI must use React.
- Use Astro for static route generation and platform integration.
- Use shared shadcn/ui components.
- Use the existing dependency and toolchain configuration.
- Do not introduce a second frontend framework.

### Design

- Follow the Cenz Technical Console design system.
- Use semantic design tokens.
- Never duplicate shared UI components.
- Never hardcode application-specific theme colours.
- Support dark and light themes.
- Support desktop and mobile.
- Use standard layout components where appropriate.
- Use the shared Lucide icon system.
- Add reusable components to the UI Playground.

### Architecture

- Keep application-specific logic inside its feature module.
- Keep business logic separate from presentation.
- Register every application through its manifest.
- Do not manually maintain duplicate catalogue lists.
- Preserve existing application IDs and public URLs.
- Avoid unnecessary dependencies.
- Do not introduce backend requirements.
- Avoid cross-feature coupling.

### Quality

- Test critical business logic.
- Validate inputs.
- Handle loading, empty and error states.
- Preserve accessible interactions.
- Verify mobile behaviour.
- Run required checks before claiming completion.
- Clearly report unverified behaviour.

### Development scope

- Do not modify unrelated applications unnecessarily.
- Do not redesign unrelated components during feature work.
- Do not change existing formulas without explicit justification.
- Do not create new application-specific design systems.
- Do not manually edit generated deployment artifacts.

---

## 38. Future Application Development Workflow

The standard workflow for adding a new application should become:

1. Create a new feature module.
2. Add an application manifest.
3. Select the appropriate standard layout.
4. Implement TypeScript business logic.
5. Add unit tests.
6. Compose the UI from shared components.
7. Add any required feature-specific components.
8. Verify desktop and mobile behaviour.
9. Run automated checks.
10. Merge.

The following should happen automatically:

- Application discovery.
- Route generation.
- Catalogue listing.
- Category registration for existing categories.
- Search indexing.
- Navigation integration.
- Theme integration.
- Build and deployment.

Create a new React/TypeScript application template.

Optionally implement a simple scaffold command:

    pnpm create:app <application-id>

The scaffold should generate:

- Manifest.
- Application component.
- Basic domain module where appropriate.
- Test example.
- Application README.

Avoid building a complicated code-generation framework.

---

## 39. Documentation Deliverables

Update or create:

    README.md
    AGENTS.md
    docs/architecture.md
    docs/design-system.md
    docs/authoring.md
    docs/component-guidelines.md
    docs/application-layouts.md
    docs/deployment.md
    docs/migration.md
    docs/legacy-url-mapping.md

### Design system documentation

Document:

- Colour tokens.
- Typography.
- Spacing.
- Border radii.
- Density.
- Theme behaviour.
- Component conventions.
- Responsive rules.
- Standard layouts.
- Chart design.
- Accessibility requirements.
- Component examples.

### Migration documentation

For each application, record:

- Original implementation.
- Migrated implementation.
- Preserved functionality.
- Intentional changes.
- Known limitations.
- Test evidence.
- Public route.
- Storage compatibility.
- External dependencies.
- Offline capability where relevant.

Update the existing delivery plan and work board rather than creating conflicting tracking systems.

Retain the original handoff as historical context or explicitly mark its superseded sections.

---

## 40. Definition of Done

The refactoring is complete only when all applicable acceptance criteria are satisfied.

**Status reconciled 2026-12-11:** The implementation criteria below are complete. Evidence is recorded in [TASK-024](../board/done/TASK-024-complete-migration-verification-cleanup.md) and the [migration record](migration.md). This status does not claim complete WCAG certification, screen-reader acceptance, physical-device sensor or offline verification, or independent legal and financial validation.

### Architecture

- [x] All in-scope application features use React and TypeScript.
- [x] Astro static deployment remains functional.
- [x] Shared shadcn/ui components are centrally maintained.
- [x] Application business logic is appropriately isolated.
- [x] No unnecessary cross-application dependencies exist.
- [x] Application routes are generated from validated manifests.
- [x] No unnecessary permanent legacy architecture remains.

### Design

- [x] Technical Console visual identity is consistently applied.
- [x] Dark theme is the default for new visitors.
- [x] Light and System themes work.
- [x] Existing theme preferences are respected.
- [x] Shared semantic design tokens are used.
- [x] Typography is consistent.
- [x] Shared spacing and component sizing are consistent.
- [x] Desktop navigation works.
- [x] Mobile navigation works.
- [x] Standard application layouts are implemented.
- [x] Charts and tables follow shared conventions.
- [x] UI Playground is available and functional.

### Functionality

- [x] Every existing application is accounted for.
- [x] Existing user-facing features are preserved.
- [x] Critical calculation outputs remain equivalent.
- [x] Existing application URLs remain accessible.
- [x] Legacy redirects remain compatible.
- [x] Supported query parameters and fragments remain functional.
- [x] Storage compatibility is verified.
- [x] External dependencies are documented.
- [x] Specialised browser and offline behaviour is preserved or limitations are explicitly reported.

### Quality

- [x] Type checking passes.
- [x] Lint checks pass.
- [x] Unit tests pass.
- [x] Regression tests pass.
- [x] Production build passes.
- [x] Browser tests pass.
- [x] Desktop screenshots are captured.
- [x] Mobile screenshots are captured.
- [x] Accessibility issues are addressed or documented.
- [x] No unexplained runtime errors remain.
- [x] No known broken application routes remain.

### Documentation

- [x] AGENTS.md is updated.
- [x] Architecture documentation is updated.
- [x] Design system documentation is updated.
- [x] Application authoring documentation is updated.
- [x] Migration inventory is complete.
- [x] Deployment documentation is accurate.
- [x] Known limitations are documented.
- [x] Existing delivery tracking is updated.

---

## 41. Final Engineering Report

After implementation, provide a concise but complete report containing:

1. Architecture implemented.
2. Technology stack and selected versions.
3. Applications migrated.
4. Applications not fully migrated, if any.
5. Shared components created.
6. Design system implemented.
7. Important architectural decisions.
8. Dependencies added or removed.
9. Legacy infrastructure removed.
10. Preserved and changed application behaviour.
11. Test results.
12. Desktop and mobile screenshot locations.
13. Build and deployment status.
14. Known issues.
15. Outstanding device-specific verification.
16. Recommended future improvements.

Do not claim successful deployment, complete migration, accessibility compliance or functional equivalence unless supported by actual verification.

If a blocker prevents completing an application, preserve the existing working application and document the blocker rather than silently removing or degrading it.

---

## 42. Final Instruction to the Coding Agent

Execute this refactoring comprehensively within the existing `cenzwong/apps` repository.

Do not stop after implementing a new catalogue, visual mockup, shared theme or representative calculator.

The objective is a fully unified application suite.

Retain useful existing architecture and deployment mechanisms. Replace unnecessary duplication and obsolete application packaging requirements.

Make sensible implementation decisions where details are unspecified, document material deviations and avoid unnecessary infrastructure.

Prioritise maintainability, functionality, consistency, accessibility and reliable static deployment.

The completed platform should make future application development significantly easier for both human developers and AI coding agents.

**One repository. One technology stack. One design system. Many independent application features.**