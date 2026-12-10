# Application package guidance

This repository publishes independent static web applications under `/apps/<id>/`. Before editing a package, read its README and manifest and preserve its existing behavior unless the task explicitly changes it.

## Naming and metadata

- Put each application in `packages/<id>/`; use a stable lowercase kebab-case ID that matches `app.json`.
- Include `app.json` and the manifest's `entry` file. Keep package assets inside that directory and use relative URLs.
- Choose one or more existing category IDs from `config/categories.json`. Categories describe the app; they do not determine its path.
- Write an accurate name, concise description and useful search tags. Include optional metadata only when it is correct. Set `offline: true` only after confirming all required functionality works without a network connection.
- Use `templates/starter-app/` as a starting point. Do not edit catalogue code merely to register a package.

## Technology and dependencies

- Any browser-compatible technology is welcome if the package builds to static files. Vanilla HTML/CSS/JavaScript is the simplest default; framework source must include its reproducible build output or a documented build step that emits static files into the package.
- There is no application server or shared runtime. Do not require server routes, private credentials, a database or a backend service.
- Prefer local, versioned dependencies. If a remote CDN, API or font is required, document the host, what fails offline and any privacy or availability consequences in the package README.
- Keep package storage, cookies, caches and service-worker cleanup scoped to the application's namespace. Applications share the `cenzwong.github.io` origin.

## Accessibility and security

- Use semantic landmarks, headings, labels and buttons. Make all actions keyboard usable, retain a visible focus indicator, provide text alternatives and verify readable contrast and narrow layouts.
- Validate and bound user input. Render user content as text unless it is safely sanitized. Avoid `eval`, inline event handlers and untrusted HTML injection.
- Never commit API keys, tokens, personal data or production credentials. Treat query parameters and imported files as untrusted input.
- Ask before changing an application's external network behavior, persisted data format, permissions or published route.

## Verification

From the repository root, run `pnpm validate`, `pnpm test:unit` and `pnpm build`. Use `pnpm dev` to inspect the catalogue and `pnpm preview` to inspect the static build. Open the app's direct `/apps/<id>/` route, exercise its main workflow, check keyboard use and review a narrow mobile viewport. Record exactly what was checked; a successful build alone does not prove application behavior, accessibility, offline support or device permissions.
