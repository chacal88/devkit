<!-- devkit-stage requirements result=passed attempt=1 commit=a70b223f64c73b6250afa51241d5257d8c7c6f9e -->
# Requirements

## Request

> declared by the retro of refused-commit-auto-merge-pr-mode (2026-12-09): the post-merge narrowing of two-prs runs refusedCommits' git scan a second time; one scan feeds both. Test: call count of the scan is one per run.

## Classification

domain=process type=feature flags=[] (confirmed by the coordinator's brief: small, reversible, no contract change).

## Assumptions

- The scan is the git work of `refusedCommits` in `plugins/openspec/hooks/deliver-check.mjs`: reading the refusal markers, the `for-each-ref refs/remotes` read and the `rev-list` of the unpushed commits. A run is one call of `collectState` (the state the delivery checker reads).
- Today the run calls `refusedCommits` once for the early read (`refusedEarly`, refs `HEAD` and, in `two-prs`, the support branch) and a second time after the delivery read when `two && postMerge && refusedEarly.length` (refs `HEAD` alone). After this change the run scans once; the narrowing reads that scan's result.
- The narrowed result is exactly what the second scan returned: the commits reachable from `HEAD` (oldest first, same `{ sha, lines }` shape). No behaviour changes: every existing test of `refusedCommits` and of the refused-commit state keeps passing unchanged.
- Where the one result is kept for the run (a parameter passed down or a per-run cache) and how the narrowing finds which commits `HEAD` reaches are the plan's decisions, stated with a reason in `design.md`.
- The test counts the scan's git calls in a run (a git shim that logs its arguments, as `plugins/openspec/hooks/git-seam.test.mjs` does) and lives in `plugins/openspec/hooks/refused-commit.test.mjs`; the plan names the test file and edits `scripts/test-map.json` only if a new test file is added.

## Acceptance criteria

- AC-1 `one-scan-per-run` — a `two-prs` run after the merge, with a refused commit held on `HEAD`, scans once: the count of the scan's git reads (`for-each-ref refs/remotes`) in the run is one, and the test is red when the second scan is back.
- AC-2 `same-narrowing` — the narrowed result is the one the second scan gave: a refused commit held on the support branch alone holds nothing after the merge, one held on `HEAD` still holds (the existing P-5 and its positive twin).
- AC-3 `no-narrowing-scans-once` — a run with no `two-prs` narrowing (pr or merge mode, or `two-prs` before the merge) still scans once.
- AC-4 `no-behaviour-change` — no behaviour changes: every existing test of `refusedCommits` (T1 of push-after-refused-commit and refused-marker-unwritable) and of the refused-commit state passes as before.

## Out of scope

- Any change to what a held refused commit does, to the markers, to `change-loop.mjs` or to the message tables.
