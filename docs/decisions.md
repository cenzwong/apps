# Architecture decisions and current status

## Static package distribution

Use a build-time registry and copy each package to a stable public route. This removes the new catalogue's runtime discovery dependency on the GitHub API while retaining direct access to each app. The handoff's optional Application Graph interface is future work, not an execution contract. Implemented through the validated version 2 manifests and Astro routes.

## Source preservation and narrow safety fixes

Preserve application logic, content and assets during migration. GPS Speedometer's worker was changed to clean only its own cache namespace; activation was verified in browser automation. EuroStay's twelve relative JSON files were consolidated into local typed data, and stale source guidance was not carried into the feature. Per-app preservation, deliberate changes and remaining limits are recorded in the [migration inventory](migration.md).

## Compatibility

The initial [source inventory](migration-assessment.md) captured proposed mappings, not deployment proof. The mappings are now in `config/legacy-routes.json`; 16 redirects were merged to the source repositories and live-checked with query/fragment preservation. The GPS legacy route remains in place for installed PWA users. No source repository was deleted or archived.

## Current verification boundary

The new Pages deployment is live and was checked after the merged revision. CI and the Pages workflow succeeded on main. The app inventory documents runtime requests, storage and offline claims. Automated regressions cover the listed representative workflows, but do not prove every possible input or independently validate the source's tax and investment assumptions. Catalogue keyboard and responsive behavior plus semantic-token contrast are checked; there was no screen-reader session or complete WCAG certification. GPS/motion sensors, device permissions, wake lock, real QR scanning, mobile clipboard behavior and physical-device offline startup still need device verification. These are known boundaries, not unrecorded release blockers.
