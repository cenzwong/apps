---
id: TASK-015
title: "Verify live release and compatibility"
priority: high
created: 2026-12-10
depends_on: [TASK-012, TASK-013, TASK-014]
labels: [release, verification]
---

# TASK-015: Verify live release and compatibility

Verify the deployed platform and compatibility paths with evidence from the live sites.

- [ ] Check the live catalogue, registry and all migrated direct application routes and assets under `/apps/`; exercise representative discovery and launch flows.
- [ ] Verify old shared URLs reach the intended new destinations, including query strings and fragments, or record concrete unresolved exceptions.
- [ ] Record deployment revisions, dates and evidence; keep the ticket blocked if required live access or compatibility is unavailable. Do not retire original repositories without separate approval.

## Evidence

Blocked: the live `https://cenzwong.github.io/apps/` page returned GitHub Pages `404 File not found` on a fresh browser check on 2026-12-10. GitHub repository metadata reports `has_pages: false`, the remote `main` head remains `43decf1` (`feat: init handoff.md`), and Actions reports zero workflow runs. The deployment workflow is prepared locally, but Pages is not enabled and no deployment revision exists. The mapped legacy redirects remain local and unpushed so they cannot send visitors to a missing destination. Unblock by publishing the apps implementation and enabling GitHub Pages with source `GitHub Actions`, then recheck the catalogue, registry, all 17 direct routes/assets, and the 16 redirectable legacy URLs including query strings and fragments; confirm the GPS Speedometer retained path still serves its current legacy app. Do not retire the source repositories.
