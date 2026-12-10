# Architecture decisions

## Static package distribution

Use a build-time registry and copy each package to a stable public route. This removes runtime discovery's dependency on the GitHub API while retaining direct access to each app. The handoff's optional Application Graph interface is future work, not an execution contract.

## Source preservation and narrow safety fixes

Preserve application logic, content and assets during migration. A scoped change is needed to GPS Speedometer's cache cleanup because its current worker deletes unrelated origin caches; record and verify that change as part of migration. EuroStay's relative JSON fetches require its complete data directory; its agent guidance is stale and needs correction.

## Compatibility

The [inventory](migration-assessment.md) is the proposed mapping, not proof of a deployed redirect. Preserve query parameters and fragments and test live old URLs after deployment. Actual published revisions and any paths unsuitable for redirects remain open until checked. Source repositories cannot be deleted, archived or destructively modified without explicit approval.

## Open decisions and evidence

Pages configuration for the new repository and live hosting still need verification. Network dependencies and claimed offline capabilities require app-specific assessment. Runtime behaviour, visual accessibility, sensor behaviour and formula equivalence are not established by static inventory or a build. Record any further deviations here as evidence emerges.
