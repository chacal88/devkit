<!-- devkit-stage proposal result=passed attempt=1 commit=740c1dc82c2ef2188e10e3ecd445b8c15d49815f -->
# Proposal

Change: `merge-setup-release-note` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md); follow-up of the archived
`merge-setup-at-base`, its `tasks.md` D-3 and Workflow follow-up). Plan base: `740c1dc8` on branch
`merge-setup-release-note` (`main` at `d38f61f0`). Script: `devkit-lite` (no `design.md`: the how is in
`tasks.md`, H-1 to H-10, with the decisions D-1 to D-11). Revised for review round 1 (`review.md`): H-7 to H-10 and D-8 to
D-11 in `tasks.md`, decided by the coordinator.

## Why

Since `merge-setup-at-base`, a branch whose one missing merge setup fact is the reviews workflow, held by
the local `origin/<default branch>`, gets `update-branch` in place of `stop-merge-setup`. A change with a
release note was left out (that change's D-3): it still stops, and the owner merges the base by hand,
although the loop already merges the base for such a change through `assign-release` when its branch is
behind (row N5). The setup row should do the same.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`, `nextStep`: for a change with a release note, in `merge` mode with no train,
  whose one missing merge setup fact is the workflow, held by the local `origin/<default branch>` (`setup.atBase`), the
  change-phase merge setup row lets the change go on to its work, in place of `stop-merge-setup`, when its pull request is
  open, item 5 is not blocked (no conflict) and no release row blocks the release (`error`, `hand`, a cited ADR that has not
  landed: rows N1, N3, N4). Each of those states keeps the stop, with its base-merge reason. The work, commit and push rows
  then answer as for any change, and a new line at the place of row N5 answers `assign-release` (`number`, `base`, `branch`,
  `command`, as rows N5 and N6 give it) once the pull request is at the local head and nothing in the change folder is
  uncommitted (a head ahead or such a file gets `push` first; a file outside `openspec/` gets `commit`, which comes earlier).
  The step merges the base, which brings the workflow. No state whose setup is not `ok` reaches a row after that place
  (`wait-checks`, `enable-auto-merge`, `ready`).
- The same file: `setupStep` is as on `main` (`setupStep(setup, update)`); the edit is in `nextStep`, since the setup row
  comes before the work, commit and push rows the step must follow (the roadmap line's "by changing `setupStep`" names a
  means; `tasks.md` D-8). One module-level builder, `assignStep`, serves rows N5 and N6. No new step name, field or message
  key; the archive phase is unchanged; no new import.
- `docs/openspec-flow.md`: the preflight table's workflow row, the merge-mode `**Steps**` bullet, row N5 of "The release
  note" and the `assign-release` row of the step table state the new case.
- `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`: the test `merge-setup-at-base T9 a change with a release note
  keeps the stop with the base-merge reason (AC-4, D-3)`, which pins the old rule, is removed (its control moves to the new
  T5), and ten tests `merge-setup-release-note T1` to `T10` are added, with the file's own helpers `behindRepo` (a branch
  really behind a base that holds the workflow) and `walkTo`. No other test file is edited, no test or script file is added
  or moved, and the test file imports no new module, so `scripts/test-map.json` and the `DIRECT_ENTRIES` pin of
  `plugins/openspec/hooks/test-suite.test.mjs` need no edit.

Non-goals: an `assign-release` where the base conflicts with the branch while the workflow is missing
(the stop stays); a guard for a branch that holds `origin/<base>` and removed the workflow itself (`tasks.md`, the last risk
row of the revision); `mergeSetup`, the other three setup facts, `release-merge.mjs` and the conflict
override of `delivery-row.mjs`; the archive phase; a train project (never `assign-release`, the requirement "With no train the release is assigned by one step before the merge").

## Acceptance criteria

- AC-1: `noted-only-at-base-assigns`: a change with a release note, no train, the workflow the one missing fact and on the local `origin/<default branch>`, its pull request open, no conflict and no release row blocking, goes on past the merge setup row to its work, and gets `assign-release` with the pull request's `number`, the release `base`, the change's `branch` and the `release-merge.mjs --assign` command at the place of row N5, once its pull request is at the local head with nothing uncommitted, never a later step (`wait-checks`, `enable-auto-merge`) while the workflow is missing; the step's command, on a branch behind that base, exits 0 and commits the workflow at `HEAD`, and the next step is neither `assign-release` nor `stop-merge-setup`.
- AC-2: `noted-guards-keep-stop`: with any one of no open pull request, a delivery train, a conflict, or a release state the release rows block, the same change gets `stop-merge-setup` with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`; a local head ahead or an uncommitted file no longer keeps the stop: the change gets `push` or `commit` first.
- AC-3: `no-note-unchanged`: a change with no release note still gets `update-branch`, and the archive phase is as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery` (`specs/change-delivery/spec.md`): two ADDED requirements, "A change with a release
  note assigns its release when only the base holds the reviews workflow" (the setup row lets the change go on;
  the step comes at the place of row N5) and "A change's held release keeps the merge setup stop"; two MODIFIED
  requirements, "A reviews workflow committed only on the base updates the branch" (now for the archive phase and
  a change with no release note) and "The merge setup stop names the base merge when the base alone holds the
  workflow" (a release note alone no longer keeps the stop, nor, for such a change, a head ahead or an uncommitted
  file; its scenario "A change with a release note" lists the cases that still do). "With no train the
  release is assigned by one step before the merge" is not edited: its rows still hold, and the first
  ADDED requirement states the one more place the step takes.

## Impact

- devkit-openspec: `deliver-check.mjs` (`release.md`: patch). It is one of the three files consumer CI
  downloads alone (`guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`) and gains no import (ADR 0048).
- Repository: `docs/openspec-flow.md`; `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`.
- Projects: a change with a release note, opened before `/devkit setup` committed the reviews workflow on
  the default branch, does its work and gets its release assigned at the place of row N5 (which merges the base and so
  brings the workflow) instead of stopping until the owner merges the base by hand.

Dependencies: none open. The sibling branch `train-citation-scan-added-lines` also edits
`deliver-check.mjs` (`stepRecord`, `releaseStateAt` and the citation scan, not the rows this change
edits): `origin/main` is merged into this branch right before the evidence gate (task 1.10), and T1 to T7
run again after it.

Exit criteria: the gates of `tasks.md` (`python3 scripts/check.py` and `node scripts/test-suite.mjs
--own-files`; for the revision, 2.7 and 2.8, the base merged only when the coordinator says), each its own `pass`
row in `evidence.md`; the real runs of tasks 1.7 and 2.6 and the real-git run of 2.5 in `evidence.md` before the
review round that reads them; `openspec validate merge-setup-release-note --type change --strict`.

Decisions cited: ADR 0002 (merge mode and its preflight), ADR 0022 decision 2 (a boarded train change is
not sent to `update-branch` when the base moves), ADR 0034 decision 1 ("With no train, one delivery step, `assign-release`, writes them on the change's own
branch as the last step before `enable-auto-merge`, and runs again after every merge of the base that moved the release."):
row N5, on `main` before this change, already gives `assign-release` earlier than that last place, for a branch behind its
base or in conflict with it, and row N6 gives it again before `enable-auto-merge` whenever the release is not current; this
change adds one case to N5's place, after the work, the verification and the reviews, and N6 still assigns last, so ADR 0034
is not edited (`tasks.md` D-10), ADR 0036 and ADR 0037 (the selective gate and the map), ADR 0041 (the fake git
and the real-git switch), ADR 0048 (the three files consumer CI downloads import nothing else), ADR 0052
(the short script's plan approval). No new ADR: the change answers one more case with an existing step.
Open decisions inherited: none.
