<!-- devkit-stage requirements result=passed attempt=1 commit=919244aec9926e02fc1487b46b0b51dd9159c0ab -->
# Requirements

## Request

> - [ ] own-pr-auto-merge-before-assign-release (after: coordination-cleanup) — found by coordination-cleanup (2026-12-06): an own (not boarded) pull request whose auto-merge is enabled before the loop hands `assign-release` merges unnumbered and unreleased (PR 270 left an unnumbered ADR on `main` and no version bump, and `check.py` failed there until PR 271); the loop or the guard should refuse enabling auto-merge until the release is assigned.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
Classification: domain=product type=bug flags=[] (confirmed by the coordinator, 2026-12-12). No `contract` flag: no signature, output, key or file format read by another part changes; this is one new refusal inside `plugins/openspec/hooks/guard.mjs` with its `change-delivery` spec delta. Script devkit-lite, no ADR. The answers come from the coordinator session standing in for the owner (messages to this session, 2026-12-12).

- A1: the refusal lives only in `plugins/openspec/hooks/guard.mjs#guardBash`; the change loop, the train loop and `deliver-check --ci` do not change.
- A2: it judges every `gh pr merge` of a change's pull request, `--auto` and direct; a segment with `--disable-auto` passes. It holds only while the change's release is unassigned or stale against the base; once assigned and current the guard's other rules decide as today.
- A3: `gh api` GraphQL calls, the GitHub web UI and sessions without the plugin are out of scope.
- A4: a change with no `openspec/changes/<id>/release.md`, and a project that names no `devkit.release_tag`, see no new refusal.
- A5: a release that is assigned while `origin/<base>` has moved since (not current) is refused, as the loop's row N6 does.
- A6: the release is judged at the pull request's head on GitHub (`headRefOid`), against the local `origin/<base>`; the guard fetches nothing.
- A7: a merge that names a pull request by number, URL or branch is judged from any checkout of the project, by the pull request's head branch.
- A8: an input the rule cannot read refuses the merge and names the reason, one label each: the pull request view failed, its head commit is not fetched, `release.md` cannot be parsed, `origin/<base>` is missing. This follows the direction of ADR 0058 (which itself decides only an uncaught crash) and the patch rule of `shell-writes`.
- A9: a train's pull request (head `train/<n>`) is no change's pull request and is not refused.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `unassigned-merge-refused` in a project that names `devkit.release_tag`, `gh pr merge` with and without `--auto` on the pull request of a change whose `release.md` release is unassigned at the pull request's head is blocked by the shell hook, and the reason names the change, the state and the release step's command (`release-merge.mjs --assign --base <base>`).
- AC-2: `stale-merge-refused` the same merge is blocked when the release is assigned but `origin/<base>` has moved since, and when the release lines were edited by hand.
- AC-3: `assigned-merge-passes` with the release assigned and current at the pull request's head the rule adds no refusal, even when the local HEAD differs; with the assignment only local and not pushed, the merge is blocked.
- AC-4: `untouched-merges-pass` `gh pr merge --disable-auto`, a change with no `release.md`, a project with no `devkit.release_tag`, a project that did not adopt devkit and a train's pull request (`train/<n>`, the train loop's `--auto --merge --match-head-commit` command) are not blocked by the rule.
- AC-5: `named-merge-judged` a merge naming the pull request by number or branch from another checkout of the project gets the same verdict as one run in the change's own worktree.
- AC-6: `unreadable-input-refused` each of the four unreadable inputs of A8 blocks the merge with its own reason, and `--disable-auto` still passes in each.

## Out of scope

- `gh api` GraphQL, the GitHub web UI, sessions without the plugin.
- Any change to the loop's rows, to the train, to the `devkit-reviews` check or to the old versioning rule of a change with no `release.md`.
- Writing or editing any ADR.
