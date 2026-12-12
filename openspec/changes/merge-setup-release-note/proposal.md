<!-- devkit-stage proposal result=passed attempt=1 commit=740c1dc82c2ef2188e10e3ecd445b8c15d49815f -->
# Proposal

Change: `merge-setup-release-note` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md); follow-up of the archived
`merge-setup-at-base`, its `tasks.md` D-3 and Workflow follow-up). Plan base: `740c1dc8` on branch
`merge-setup-release-note` (`main` at `d38f61f0`). Script: `devkit-lite` (no `design.md`: the how is in
`tasks.md`, H-1 to H-6, with the decisions D-1 to D-7).

## Why

Since `merge-setup-at-base`, a branch whose one missing merge setup fact is the reviews workflow, held by
the local `origin/<default branch>`, gets `update-branch` in place of `stop-merge-setup`. A change with a
release note was left out (that change's D-3): it still stops, and the owner merges the base by hand,
although the loop already merges the base for such a change through `assign-release` when its branch is
behind (row N5). The setup row should do the same.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`, the change-phase merge setup row of `nextStep`: for a change
  with a release note, in `merge` mode with no train, the workflow the one missing fact and on the local
  `origin/<default branch>` (`setup.atBase`), the step is `assign-release` (`number`, `base`, `branch`,
  `command`, as rows N5 and N6 give it) in place of `stop-merge-setup`, before any work, under the guards
  `update-branch` has there (pull request open, local head not ahead, nothing uncommitted in the change
  folder, item 5 not blocked) and two more: no file uncommitted outside `openspec/` (the release step's
  preflight refuses one) and no release state that rows N1, N3 or N4 block (`error`, `hand`, a cited ADR
  that has not landed). In each of those cases the stop stays, with its base-merge reason.
- The same file: `setupStep` takes the builder of that step from its caller; one module-level builder,
  `assignStep`, now serves rows N5, N6 and the setup row. No new step name, field or message key; the
  archive phase's call of `setupStep` is unchanged; no new import.
- `docs/openspec-flow.md`: the preflight table's workflow row, the merge-mode `**Steps**` bullet, row N5
  of "The release note" and the `assign-release` row of the step table state the new case.
- `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`: the test `merge-setup-at-base T9 a change
  with a release note keeps the stop with the base-merge reason (AC-4, D-3)`, which pins the old rule, is
  removed (its control moves to the new T5), and seven tests `merge-setup-release-note T1` to `T7` are added.
  No other test file is edited, no test or script file is added or moved, so `scripts/test-map.json` and
  the `DIRECT_ENTRIES` pin of `plugins/openspec/hooks/test-suite.test.mjs` need no edit.

Non-goals: an `assign-release` where the base conflicts with the branch while the workflow is missing
(the stop stays); `mergeSetup`, the other three setup facts, `release-merge.mjs` and the conflict
override of `delivery-row.mjs`; the archive phase; a train project (never `assign-release`, the requirement "With no train the release is assigned by one step before the merge").

## Acceptance criteria

- AC-1: `noted-only-at-base-assigns`: a change with a release note, no train, the workflow the one missing fact and on the local `origin/<default branch>`, its pull request open at the local head, nothing uncommitted and no conflict, gets `assign-release` with the pull request's `number`, the release `base`, the change's `branch` and the `release-merge.mjs --assign` command, before any work.
- AC-2: `noted-guards-keep-stop`: with any one of no open pull request, a delivery train, a local head ahead, an uncommitted file, a conflict, or a release state the release rows block, the same change gets `stop-merge-setup` with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`.
- AC-3: `no-note-unchanged`: a change with no release note still gets `update-branch`, and the archive phase is as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery` (`specs/change-delivery/spec.md`): two ADDED requirements, "A change with a release
  note assigns its release when only the base holds the reviews workflow" and "A change's held release
  keeps the merge setup stop"; two MODIFIED requirements, "A reviews workflow committed only on the base
  updates the branch" (now for the archive phase and a change with no release note) and "The merge setup
  stop names the base merge when the base alone holds the workflow" (a release note alone no longer keeps
  the stop; its scenario "A change with a release note" lists the cases that still do). "With no train the
  release is assigned by one step before the merge" is not edited: its rows still hold, and the first
  ADDED requirement states the one more place the step takes.

## Impact

- devkit-openspec: `deliver-check.mjs` (`release.md`: patch). It is one of the three files consumer CI
  downloads alone (`guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`) and gains no import (ADR 0048).
- Repository: `docs/openspec-flow.md`; `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`.
- Projects: a change with a release note, opened before `/devkit setup` committed the reviews workflow on
  the default branch, gets its release assigned (which merges the base and so brings the workflow) instead
  of stopping until the owner merges the base by hand.

Dependencies: none open. The sibling branch `train-citation-scan-added-lines` also edits
`deliver-check.mjs` (`stepRecord`, `releaseStateAt` and the citation scan, not the rows this change
edits): `origin/main` is merged into this branch right before the evidence gate (task 1.10), and T1 to T7
run again after it.

Exit criteria: the two gates of `tasks.md` (`python3 scripts/check.py` and `node scripts/test-suite.mjs
--own-files`), each its own `pass` row in `evidence.md`, after the merge of the base; the real run of
task 1.7 in `evidence.md` before the first review round; `openspec validate merge-setup-release-note --type
change --strict`.

Decisions cited: ADR 0002 (merge mode and its preflight), ADR 0022 decision 2 (a boarded train change is
not sent to `update-branch` when the base moves), ADR 0034 decision 1 (with no
train, `assign-release` is the one step that writes the release, and it runs again after every merge of
the base that moved it), ADR 0036 and ADR 0037 (the selective gate and the map), ADR 0041 (the fake git
and the real-git switch), ADR 0048 (the three files consumer CI downloads import nothing else), ADR 0052
(the short script's plan approval). No new ADR: the change answers one more case with an existing step.
Open decisions inherited: none.
