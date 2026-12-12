<!-- devkit-stage requirements result=passed attempt=1 commit=7226a12e -->
# Requirements

## Request

> merge-setup-release-note (after: merge-setup-at-base) — follow-up of merge-setup-at-base (2026-12-06): a branch that has a release note, lacks the workflow at HEAD and has it on the base still gets `stop-merge-setup`; give it `assign-release` as for a branch behind the base, by changing `setupStep` in `plugins/openspec/hooks/deliver-check.mjs`, with a case in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`.

## Assumptions

Settled from the project's files under the coordinator session's rule (2026-12-12: grill from the files, questions go to it); no question
was put to the owner.

- Classification: domain=process type=bug flags=[] (strict not needed: one row, no new field a consumer reads).
- Script `devkit-lite`, reason `small`.
- Revised for review round 1 (2026-12-12, the coordinator's design; `tasks.md` D-8 to D-11): the edit is in `nextStep`, not in
  `setupStep` (the request's "by changing `setupStep`" names a means); the setup row lets such a change go on, and the step comes at
  the place of row N5, after the work, commit and push rows; a head ahead and an uncommitted file no longer keep the stop. The
  assumption below is the first delivery's.
- `setupStep` in `plugins/openspec/hooks/deliver-check.mjs` answers `assign-release`, in place of `stop-merge-setup`, for a change with a
  release note whose one missing setup fact is the workflow held by the local `origin/<default branch>` (`setup.atBase`), in `merge` mode,
  with no delivery train, under the same guards `update-branch` has there: the pull request is open, the local head is not ahead of it,
  nothing is uncommitted and item 5 is not blocked. Its fields are those of the other `assign-release` rows: `number`, `base`, `branch`,
  `command`.
- A conflict with the base keeps the stop: the request says "as for a branch behind the base", and the requirement "The merge setup stop
  names the base merge when the base alone holds the workflow" keeps the stop for a conflict.
- A release state the release rows block (`error`, `hand`, or a cited record that has not landed) keeps the stop: `assign-release` is
  never given where the release step refuses to run.
- The archive phase is unchanged: an archive has no release note of its own to assign.

## Acceptance criteria

- AC-1: `noted-only-at-base-assigns`: a change with a release note, no train, the workflow the one missing fact and on the local `origin/<default branch>`, its pull request open, no conflict and no release row blocking, goes on past the merge setup row to its work, and gets `assign-release` with the pull request's `number`, the release `base`, the change's `branch` and the `release-merge.mjs --assign` command at the place of row N5, once its pull request is at the local head with nothing uncommitted, never a later step (`wait-checks`, `enable-auto-merge`) while the workflow is missing; the step's command, on a branch behind that base, exits 0 and commits the workflow at `HEAD`, and the next step is neither `assign-release` nor `stop-merge-setup`.
- AC-2: `noted-guards-keep-stop`: with any one of no open pull request, a delivery train, a conflict, or a release state the release rows block, the same change gets `stop-merge-setup` with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`; a local head ahead or an uncommitted file no longer keeps the stop: the change gets `push` or `commit` first.
- AC-3: `no-note-unchanged`: a change with no release note still gets `update-branch`, and the archive phase is as before.

## Out of scope

- Assigning a release where the base conflicts with the branch while the workflow is missing.
- `mergeSetup`, the other three setup facts, `release-merge.mjs` and the conflict override of `delivery-row.mjs`.
