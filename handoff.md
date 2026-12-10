# Engineering Handoff — Cenz Apps

## 1. Project Overview

Build a unified static web application platform called **Cenz Apps**, consolidating the following existing GitHub repositories:

- https://github.com/cenzwong/tools
- https://github.com/cenzwong/invest-tools
- https://github.com/cenzwong/web

These repositories currently host different types of content, but fundamentally share the same architecture: independently executable HTML packages delivered through GitHub Pages.

The distinction between tools, investment applications, calculators, visualisations and informative websites should become a matter of metadata and categorisation, rather than separate repositories or hosting architectures.

The platform should provide a modern, consistent application discovery and publishing experience while preserving the independence of each HTML package.

**Core philosophy:**

- Static-first.
- Metadata-driven.
- Framework-agnostic.
- Self-contained applications.
- Minimal maintenance.
- Zero dedicated backend infrastructure.
- No recurring infrastructure costs beyond normal GitHub usage.
- Designed for human and AI-assisted development.

## 2. Repository Consolidation

### Current repositories

| Repository | Responsibility | Action |
|---|---|---|
| `cenzwong/tools` | General utilities and calculators | Migrate |
| `cenzwong/invest-tools` | Financial and investment applications | Migrate |
| `cenzwong/web` | Interactive websites and informative content | Migrate |
| `cenzwong/blog` | Technical articles and knowledge | Keep independent |
| `cenzwong/cenzwong.github.io` | Personal homepage | Keep independent |

### Target architecture

Create a new repository:

`https://github.com/cenzwong/apps`

The consolidated website should be hosted at:

`https://cenzwong.github.io/apps/`

The blog and personal homepage should remain independent.

Do not modify, delete or archive the original repositories until migration and backward compatibility have been verified.

## 3. Architectural Principles

### 3.1 Everything is an HTML package

An application may be:

- A calculator.
- A converter.
- An interactive visualisation.
- An informative website.
- A dashboard.
- A financial modelling tool.
- A multi-page web application.
- An experimental browser-based application.

All these content types should use the same packaging and distribution standard.

The platform must not impose a particular frontend framework on individual applications.

Applications may use Vanilla JavaScript, React, Svelte, Web Components, WASM or other browser-compatible technologies, provided they can be deployed as static files.

### 3.2 Categories are metadata, not directory structures

Do not organise application directories by category.

An application may belong to multiple categories, and its categorisation may change over time without changing its URL or filesystem location.

Application IDs should be stable, unique and URL-safe.

### 3.3 Separate the platform from applications

The platform is responsible for:

- Application discovery.
- Metadata validation.
- Catalogue generation.
- Search and filtering.
- Navigation.
- User preferences.
- Publishing.
- Shared design standards.

Individual applications are responsible for their own:

- Business logic.
- State management.
- Rendering.
- Dependencies.
- Input validation.
- Application-specific interactions.

An application must remain independently accessible without relying on the catalogue runtime.

## 4. Repository Structure

Use the following logical directory structure:

```text
apps/
├── packages/
│   ├── ev-petrol-price-converter/
│   │   ├── app.json
│   │   └── index.html
│   ├── fuel-trip-cost-calculator/
│   │   ├── app.json
│   │   └── index.html
│   ├── optionflow/
│   │   ├── app.json
│   │   ├── index.html
│   │   └── assets/
│   └── eurostay/
│       ├── app.json
│       └── index.html
├── src/
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   ├── styles/
│   └── lib/
├── schemas/
│   └── app.schema.json
├── scripts/
│   ├── generate-registry.ts
│   ├── validate-packages.ts
│   └── stage-packages.ts
├── templates/
│   └── starter-app/
├── tests/
├── docs/
│   ├── architecture.md
│   ├── package-specification.md
│   ├── authoring.md
│   ├── design-system.md
│   └── migration.md
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── AGENTS.md
├── README.md
├── mise.toml
├── astro.config.mjs
├── package.json
└── pnpm-lock.yaml
```

The repository structure is a proposed starting point. Avoid introducing unnecessary abstraction or infrastructure.

## 5. HTML Package Specification

Each application should be stored in its own directory.

### Required files

| File | Description |
|---|---|
| `index.html` | Default application entry point |
| `app.json` | Application metadata |

### Optional files

| File | Description |
|---|---|
| `assets/` | Images, JavaScript, CSS and other resources |
| `thumbnail.webp` | Application preview |
| `README.md` | Application documentation |
| `tests/` | Application-specific tests |
| `schema.json` | Future input/output interface |
| Additional HTML files | Multi-page application content |

Applications should preferably bundle their dependencies locally. Existing external dependencies may be preserved where necessary, but should be documented.

Single-file HTML applications must continue to be supported as first-class packages.

## 6. Application Metadata Schema

Every application must include an `app.json` manifest.

Example:

```json
{
  "schemaVersion": 1,
  "id": "uk-tax-salary-visualiser",
  "name": "UK Salary Visualiser",
  "description": "Calculate and visualise UK take-home pay.",
  "entry": "index.html",
  "categories": [
    "finance",
    "uk-living"
  ],
  "tags": [
    "tax",
    "salary",
    "calculator"
  ],
  "type": "calculator",
  "icon": "wallet",
  "language": "en-GB",
  "status": "stable",
  "featured": true,
  "version": "1.0.0",
  "offline": true,
  "legacyPaths": [
    "/tools/tools/uk-tax-salary-visualiser.html"
  ]
}
```

### Required metadata

- `schemaVersion`
- `id`
- `name`
- `description`
- `entry`
- `categories`

### Optional metadata

- `tags`
- `type`
- `icon`
- `language`
- `status`
- `featured`
- `version`
- `thumbnail`
- `offline`
- `createdAt`
- `updatedAt`
- `legacyPaths`
- `sourceUrl`

Optional capabilities should only be declared when verified. For example, do not mark an application as offline-capable if it requires a remote API.

Use a versioned JSON Schema or equivalent runtime validation.

The manifest is the source of truth for application discovery. Do not maintain a separate manually curated list of applications.

## 7. Application Categories

Initial categories should include:

| Category ID | Display name |
|---|---|
| `transport` | Transport |
| `finance` | Finance |
| `property` | Property |
| `engineering` | Engineering |
| `utilities` | Utilities |
| `travel` | Travel |
| `food-lifestyle` | Food & Lifestyle |
| `uk-living` | UK Living |
| `productivity` | Productivity |
| `experiments` | Experiments |

Categories must be extensible through a central configuration.

Only display categories containing applications, unless explicitly configured otherwise.

An application may appear under multiple categories without duplication of its source files.

Categories and application types are independent concepts. For example, a property application may have a type of calculator, dashboard or interactive guide.

## 8. Migration Inventory

The initial inventory identified from the three repositories contains 17 application packages.

### From `tools`

| Application | Primary category |
|---|---|
| EV Petrol Price Converter | Transport |
| Fuel Economy Converter | Transport |
| Fuel Trip Cost Calculator | Transport |
| Google to Apple Maps | Transport |
| GPS Speedometer | Transport |
| Petrol Station Optimizer | Transport |
| UK Tax Salary Visualiser | Finance |
| Spark Sizing Calculator | Engineering |
| iPhone Grid Studio | Utilities |
| QR Code Generator | Utilities |
| Wheel of Names | Utilities |

### From `invest-tools`

| Application | Primary category |
|---|---|
| OptionFlow | Finance |
| Range Trading Hub | Finance |
| Spread Betting Risk Advisor | Finance |

### From `web`

| Application | Primary category |
|---|---|
| EuroStay | Travel |
| Laksa Universe | Food & Lifestyle |
| evergrate | Food & Lifestyle |

Re-scan the repositories before migration to detect newly added or modified applications.

Preserve original source code, assets, language and functionality wherever possible.

Do not rewrite financial formulas, application business logic or user-facing content as part of the initial migration.

## 9. Build and Discovery Architecture

Replace the existing runtime GitHub API discovery mechanism with build-time application discovery.

The build process should:

1. Scan the `packages/` directory.
2. Discover all `app.json` manifests.
3. Validate each manifest against the schema.
4. Validate application IDs, entry files and referenced assets.
5. Detect duplicate IDs and conflicting routes.
6. Generate a deterministic application registry.
7. Stage application files into the final static deployment directory.
8. Generate catalogue pages.
9. Generate search data.
10. Validate the final deployment output.

The generated registry should be available as a static JSON file, for example:

`/apps/registry.json`

The registry is a derived artifact and should not require manual editing.

The website should not depend on GitHub API availability or rate limits when visitors load the catalogue.

## 10. Public URL Structure

Recommended public routes:

```text
/apps/
/apps/ev-petrol-price-converter/
/apps/uk-tax-salary-visualiser/
/apps/spark-sizing-calculator/
/apps/optionflow/
/apps/eurostay/
/apps/laksa-universe/
/apps/registry.json
```

The internal `packages/` directory should not appear in public application URLs.

The build pipeline should copy each package into its corresponding public route.

Preserve the package's internal relative directory structure.

Configure the platform for the GitHub Pages `/apps/` base path. Avoid assumptions that the application is hosted at the domain root.

Reserve platform-specific paths such as `registry.json`, `assets` and `search` to prevent application ID collisions.

## 11. UI and UX Redesign

### Design objective

Replace the existing file-explorer-style interface with a polished personal application catalogue.

Visual inspiration:

- Apple App Store.
- Raycast.
- Linear.
- Modern application launchers.
- Minimal, editorial-style websites.

The interface should feel like a coherent product, not a generated list of HTML files.

### Branding

Working product name: **Cenz Apps**

Suggested tagline:

**Useful things, built for the web.**

Use restrained branding and avoid excessive decorative elements.

### Desktop layout

```text
┌──────────────────────────────────────────────────┐
│ cenz. / Apps       Search       Blog GitHub Theme │
├───────────────┬──────────────────────────────────┤
│               │                                  │
│ LIBRARY       │ Discover                         │
│               │ Useful things, built for the web. │
│ All Apps      │                                  │
│ Favourites    │ Search applications...           │
│ Recent        │                                  │
│               │ Featured                         │
│ CATEGORIES    │ ┌───────────┐ ┌───────────┐      │
│               │ │ App       │ │ App       │      │
│ Transport     │ └───────────┘ └───────────┘      │
│ Finance       │                                  │
│ Property      │ All Applications                 │
│ Engineering   │ ┌───────────┐ ┌───────────┐      │
│ Utilities     │ │ App       │ │ App       │      │
│ Travel        │ └───────────┘ └───────────┘      │
│ Lifestyle     │                                  │
│               │                                  │
└───────────────┴──────────────────────────────────┘
```

### Mobile layout

- Replace the persistent sidebar with a collapsible navigation panel or horizontal category selector.
- Keep search readily accessible.
- Use responsive application cards.
- Ensure touch-friendly interactions.
- Avoid horizontal overflow.
- Support both portrait and landscape orientations.

### Application cards

Each card should contain:

- Application icon or thumbnail.
- Human-readable application name.
- Short description.
- Relevant category.
- Optional favourite control.
- Clear launch affordance.

Clicking the card should open the application.

Do not prominently display implementation details such as filenames or package directory paths.

Move source code links and raw HTML links into a secondary action menu.

Remove the current checkbox-based selection interface, Select All, Clear and Open Selected controls unless a genuine user requirement justifies them.

### Design system

Implement a lightweight design system using CSS custom properties.

Define reusable tokens for:

- Colour palette.
- Typography.
- Spacing.
- Border radius.
- Elevation.
- Borders.
- Focus indicators.
- Responsive breakpoints.
- Light and dark themes.

Use Lucide or another consistent icon library, bundled locally or at build time.

Prefer system fonts or locally hosted fonts.

Support:

- Light mode.
- Dark mode.
- System preference.

Avoid excessive gradients, glassmorphism, decorative shadows and oversized cards.

## 12. Catalogue Features

### MVP requirements

- Browse all applications.
- Category filtering.
- Search by name, description, category and tags.
- Featured applications.
- Application counts.
- Responsive layouts.
- Application launching.
- Dark/light/system theme.
- GitHub source links.

### Additional features

Implement these after the core migration is stable:

- Favourites.
- Recently opened applications.
- Grid and list views.
- Sorting by name or recently updated.
- Keyboard navigation.
- Command palette.
- Searchable application tags.
- Shareable category and search URLs.

Use browser-local storage for preferences where appropriate.

Namespace platform storage keys to avoid collisions with applications.

No authentication, database or server-side user profile is required.

## 13. Application UI Independence

The catalogue should have a consistent design system, but individual applications do not need to be immediately restyled.

Do not automatically inject global CSS or JavaScript into existing application HTML.

Do not introduce an iframe-based runtime merely to enforce consistent navigation.

Applications should remain directly accessible, bookmarkable and independently executable.

For future applications, provide an optional shared UI template and reusable design tokens.

Applications may opt into the design system without becoming dependent on the catalogue runtime.

## 14. Technology Stack

Recommended stack:

| Layer | Technology |
|---|---|
| Static site generator | Astro |
| Language | TypeScript |
| Package manager | pnpm |
| Development environment | mise |
| Styling | CSS custom properties |
| Icons | Lucide |
| Metadata | JSON |
| Validation | JSON Schema or Zod |
| Catalogue search | Client-side registry search |
| Unit testing | Vitest |
| Browser testing | Playwright |
| CI/CD | GitHub Actions |
| Hosting | GitHub Pages |
| User preferences | localStorage |
| Backend | None |
| Database | None |

Astro should be used to generate the platform shell and catalogue, not to impose a framework on individual packages.

Reuse appropriate conventions from the existing `cenzwong/blog` repository, particularly development tooling, testing and deployment practices.

Do not copy the blog's entire architecture or introduce dependencies that are unnecessary for an application catalogue.

For a catalogue of this size, simple client-side search over the generated registry is sufficient. Do not introduce a dedicated search engine prematurely.

## 15. AI-Assisted Application Publishing

The platform should make it extremely easy to add applications generated by ChatGPT, Codex, Claude, Gemini or other coding agents.

Provide a starter application template containing:

```text
starter-app/
├── app.json
├── index.html
└── README.md
```

Create an `AGENTS.md` document describing:

- Package structure.
- Naming conventions.
- Metadata requirements.
- Supported technologies.
- Design guidelines.
- Accessibility requirements.
- Dependency policies.
- Testing expectations.
- Publishing workflow.

The standard authoring workflow should be:

```text
Describe application idea
         ↓
LLM generates HTML package
         ↓
Place package into packages/<app-id>/
         ↓
Validate package
         ↓
Commit / Pull Request
         ↓
GitHub Actions
         ↓
Automatically publish application
         ↓
Application appears in catalogue
```

Adding a new application must not require modifying catalogue source code.

Provide developer commands such as:

```bash
mise run setup
mise run dev
mise run validate
mise run build
mise run test
mise run preview
```

An optional package scaffolding command may be introduced:

```bash
pnpm run create-app -- mortgage-calculator
```

Do not build a complex CLI framework unless necessary.

## 16. Security and Isolation

All applications share the `cenzwong.github.io` origin. Different URL paths do not provide browser security isolation.

Therefore:

- Treat published application code as trusted code.
- Review AI-generated applications before deployment.
- Do not execute arbitrary user-submitted HTML.
- Never publish API keys, credentials or secrets.
- Namespace application storage keys.
- Review Service Worker scopes carefully.
- Avoid root-scoped Service Workers.
- Document external API dependencies.
- Prevent catalogue metadata from injecting executable HTML.
- Validate application paths to prevent traversal or unexpected file exposure.

Do not assume that moving applications into separate directories isolates localStorage, IndexedDB or other origin-level resources.

If untrusted third-party applications are supported in the future, introduce a separate security architecture.

## 17. Backward Compatibility

Existing application links should remain functional during and after migration.

Maintain a migration mapping from old paths to new paths.

Example:

```text
/tools/tools/spark-sizing-calculator.html
    → /apps/spark-sizing-calculator/

/invest-tools/app/optionflow/
    → /apps/optionflow/

/web/eurostay/
    → /apps/eurostay/
```

Where practical, add lightweight compatibility pages to the original repositories.

Redirects should preserve query parameters and URL fragments, especially for applications that encode state into shareable URLs.

GitHub Pages does not provide arbitrary server-side redirect configuration, so compatibility may require static HTML redirect pages with JavaScript and a fallback link.

The original repositories may need to remain published indefinitely to preserve old URLs.

Do not archive them until the effect on GitHub Pages deployment and backward compatibility has been verified.

## 18. Future Integration — Application Graph

Cenz Apps should remain independent from the proposed Malleable Software / Application Graph platform.

However, the HTML package specification should allow future integration.

The future Application Graph platform may support:

- Visual Build Mode.
- Developer Mode.
- Responsive Display Mode.
- Reusable components.
- Typed inputs and outputs.
- Data-flow connections.
- LLM-generated components.
- Exportable static applications.

A future package may optionally expose structured interfaces:

```json
{
  "inputs": {
    "annual_salary": "number",
    "pension_percent": "number"
  },
  "outputs": {
    "monthly_net_income": "number",
    "annual_tax": "number"
  }
}
```

This is an illustrative future interface, not an implemented execution contract.

The intended relationship is:

```text
Application Graph Studio
          ↓
Build and compose application
          ↓
Export HTML package
          ↓
Cenz Apps
          ↓
Validate, catalogue and publish
```

Cenz Apps should become a distribution platform for both manually authored and graph-generated applications.

Do not implement the Application Graph runtime in the current project.

## 19. Implementation Roadmap

### Phase 1 — Foundation

- Inspect all existing repositories.
- Inventory applications and dependencies.
- Create the new repository structure.
- Configure Astro, pnpm and mise.
- Define the package metadata schema.
- Implement build-time registry generation.
- Configure GitHub Pages deployment.

### Phase 2 — Migration

- Import all existing applications.
- Convert single-file applications into package directories.
- Preserve multi-file application structures.
- Generate metadata.
- Verify relative assets and links.
- Inspect browser storage and Service Workers.
- Test existing application functionality.

### Phase 3 — Catalogue Redesign

- Implement the responsive platform layout.
- Implement application cards.
- Add search and category filtering.
- Add featured applications.
- Implement the shared design system.
- Add light, dark and system themes.
- Test accessibility and mobile layouts.

### Phase 4 — Publishing Automation

- Implement automated validation.
- Implement package staging.
- Add CI checks.
- Add GitHub Pages deployment.
- Add package authoring documentation.
- Add the starter template and `AGENTS.md`.

### Phase 5 — Compatibility and Consolidation

- Verify all new application URLs.
- Generate legacy URL mappings.
- Add compatibility pages to the original repositories.
- Update relevant links and documentation.
- Confirm that old shared URLs remain functional.
- Consider retiring the old repositories only after verification.

### Phase 6 — Enhancements

- Favourites and recently used applications.
- Keyboard-driven command palette.
- Optional shared application components.
- Optional package export and download.
- Future Application Graph integration.

## 20. Acceptance Criteria

### Architecture

- [ ] All existing applications are consolidated into a single repository.
- [ ] Each application is represented by an independent HTML package.
- [ ] Application categorisation is metadata-driven.
- [ ] Adding an application does not require editing catalogue code.
- [ ] No dedicated backend or database is required.
- [ ] The blog remains independent.

### Functionality

- [ ] All migrated applications retain their original functionality.
- [ ] Application entry points work directly.
- [ ] Multi-file applications retain their assets and internal links.
- [ ] Search works across the application registry.
- [ ] Category filtering supports multiple categories per application.
- [ ] No runtime GitHub API requests are required for discovery.

### User experience

- [ ] The catalogue has a modern and consistent visual design.
- [ ] Desktop and mobile layouts are responsive.
- [ ] Light, dark and system themes work correctly.
- [ ] Application cards prioritise useful descriptions over filenames.
- [ ] Keyboard navigation and focus states are accessible.
- [ ] Source code links remain available without cluttering the interface.

### Engineering

- [ ] Metadata validation detects invalid packages.
- [ ] Duplicate application IDs fail validation.
- [ ] Missing entry points fail validation.
- [ ] Static builds are reproducible.
- [ ] GitHub Actions validates and deploys the platform.
- [ ] Browser tests verify catalogue and application routes.
- [ ] Documentation explains how to add new packages.
- [ ] Existing URL compatibility is verified before old repositories are retired.

## 21. Non-Goals

Do not introduce the following during the initial implementation:

- Backend API server.
- Authentication system.
- Cloud database.
- User account synchronisation.
- Container orchestration.
- Server-side application execution.
- Plugin marketplace.
- Arbitrary third-party code execution.
- Mandatory frontend framework migration.
- Full visual application builder.
- Application Graph execution runtime.
- Complex microfrontend architecture.

The project should remain easy for one person to maintain.

Prefer straightforward, explicit implementations over speculative abstractions.

## 22. Instructions to the Implementing Agent

Begin by inspecting the existing repositories and identifying actual application structures, deployment settings, dependencies and compatibility risks.

Produce a short migration assessment before making structural changes.

Implement the platform incrementally, keeping the application catalogue functional throughout development.

Preserve existing application behaviour. Avoid unrelated refactoring.

When making architectural decisions, prioritise:

1. Simplicity.
2. Maintainability.
3. Portability.
4. Backward compatibility.
5. User experience.
6. Extensibility.

Document significant architectural decisions and any deviations from this handoff.

Do not delete, archive or destructively modify existing repositories without explicit approval.

## Final Product Vision

**Cenz Apps is a static-first, metadata-driven platform for publishing, discovering and running self-contained HTML application packages.**

It should provide the convenience of an application store, the portability of static HTML, the flexibility of framework-independent development and the operational simplicity of GitHub Pages.

The long-term goal is to maintain one publishing standard, one application catalogue, one design system and one deployment pipeline, regardless of how many applications are created or which tools are used to create them.