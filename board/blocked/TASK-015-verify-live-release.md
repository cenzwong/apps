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

Blocked: the app implementation is merged to `main` at `b3ff090f56a76d015746015ad71f5a706b583be3`, and GitHub Actions run `48584815097` is still `waiting` at the deploy job. Its build job completed successfully, including `pnpm validate` and `pnpm test`. The pending deployment API reports the `github-pages` environment with `wait_timer: 0`, no listed reviewers and `current_user_can_approve: false`. This matches a [GitHub Community report](https://github.com/orgs/community/discussions/210403) of an approval request that could not be approved or canceled; the report is community evidence, not a GitHub diagnosis. GitHub Status reports Actions and Pages operational on 2026-12-10, which does not rule out a single stuck run. The shared browser showed GitHub signed out, so its missing run controls do not establish whether the signed-in user can cancel; that check is pending. Live route evidence is still unavailable. Unblock by resolving the environment/run state (check repository Actions write access and `Settings > Environments > github-pages` protection rules, then get a deployment job to run), and recheck the catalogue, registry, all 17 direct routes/assets, and the 16 redirectable legacy URLs including query strings and fragments; confirm the GPS Speedometer retained path still serves its current legacy app. Do not merge the three legacy redirect PRs or retire source repositories before the destination is live.
