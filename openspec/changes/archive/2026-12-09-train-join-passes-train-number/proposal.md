<!-- devkit-stage proposal result=passed attempt=1 commit=a35bfd12e4d79b254c7763a0e2e4e41d52a2ff15 -->
# Proposal

Change: `train-join-passes-train-number` · Date: 2026-12-09 · Owner: the repository owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `train-join-passes-train-number` of
`openspec/roadmaps/train.md` (round 85), declared by
`openspec/changes/archive/2026-12-08-train-join-number-item/retro.md`; [design.md](design.md);
[release.md](release.md); [specs/delivery-train/spec.md](specs/delivery-train/spec.md)). Script: `devkit-lite`.
Plan base: the branch at `a35bfd12`, opened on `main` at `9b2e752c` (train 108); no fetch was made for this plan.

## Why

The join (`release-merge.mjs --merge <rev>`) ends the `- Number:` item it writes with ` (train <n>)` only when
the checkout's own branch is `train/<n>`. A departure joins in a detached scratch worktree
(`joinHead` in `plugins/openspec/hooks/train-head.mjs`, called by `build` in
`plugins/openspec/hooks/train-loop.mjs`), so no real departure ever writes the suffix, though the departure
knows the number of the train it builds and `trainOwnAccepts` (`plugins/openspec/hooks/deliver-check.mjs`)
reads the same number from the record's file name.

## What Changes

- `release-merge.mjs --merge <rev>` takes one more option, `--train <digits>`. Given, the Number item the join
  writes ends ` (train <digits>)` from it, whatever the branch. Not given, the join reads the digits of the
  checkout's own `train/<digits>` branch as today. A `--train` value that is not digits, a `--train` with no
  value and a `--train` without `--merge` are usage errors (exit 3, nothing written). No environment variable
  is read.
- `joinHead` takes an optional `train`; set, each join it runs gets `--train <n>`; unset, the joins run as
  today. The departure's `build` passes the number of the train it builds; the simulated train head
  (`onHead`) passes none, so its item carries no suffix, as before.
- The `--merge` bullet of `docs/openspec-flow.md` and the comments of the three scripts state the new rule.
- The departure test that pinned "no suffix" (`train-join-number-item T30`) now pins the suffix of its train.
- No change to how the item is parsed (`joinNumberItemOf`), to `trainOwnAccepts`, to ADR numbering or to the
  JSON the join prints.

## Acceptance criteria

- AC-1: A real departure (`train-loop.mjs` run on a sample repository whose boarded change numbers an ADR at the join) leaves the join's Number item ending ` (train <n>)` with the number of the train it departed, though the join ran in a detached-HEAD worktree.
- AC-2: `release-merge.mjs --merge <rev> --train <n>` run on a detached HEAD writes ` (train <n>)`; with no `--train` on a detached HEAD it writes no suffix; with no `--train` on a `train/<n>` branch it writes the suffix of the branch as before; `--train` with a value that is not digits is refused.
- AC-3: `joinHead` called with a train number runs each join with `--train <n>`; called with none it runs it without the option (a simulated head leaves no suffix).
- AC-4: The number the departure passes and the number `trainOwnAccepts` reads from the record agree: the item the departure wrote is accepted as the train's own commit.
- AC-5: The test of AC-1 is red when the departure stops passing the flag.

## Non-goals

- The `join-number-item-nits` line: the `written.id !== id` guard of `release-merge.mjs` and the `Number(null)`
  read in `deliver-check.mjs` stay as they are (a later change).
- A number for the simulated head; any change to `joinNumberItemOf`, to `trainOwnAccepts` or to ADR numbering.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: the requirement "A join that numbers an ADR states the number in the record's header"
  takes the suffix from the train number the join is given, the branch read staying as the fallback; a
  departure gives its number, the simulated head gives none, and a number that is not digits is refused. The
  scenario "A departure in a detached worktree" now states the suffix of the departure's train, and "A join on
  a train branch" applies when no number is given. `reviews-check`'s requirement "The train's
  own-commit rule accepts the Number item the join wrote" already accepts ` (train <n>)` of the train and is
  only cited (design.md D-6).

## Impact

- `plugins/openspec/hooks/release-merge.mjs` (devkit-openspec): the header comment, `USAGE`, `parseArgs`,
  `numberRelease` (one option, and the `train` read with its comment) and the one call of `numberRelease` in
  `main` that joins (`merging: true`).
- `plugins/openspec/hooks/train-head.mjs`: `joinHead` and its comment only. `onHead` is not edited (it already
  passes no `train`); `dropHead` and `sweepHeads` are not touched (another session edits them).
- `plugins/openspec/hooks/train-loop.mjs`: `build`, its comment, and `make` in `departTrain`.
- `plugins/openspec/hooks/deliver-check.mjs`: not edited (another session edits `digestPlan` and the
  refused-commit auto-merge rule).
- Tests, in files `scripts/test-map.json` already maps: `plugins/openspec/hooks/release-merge.test.mjs`,
  `plugins/openspec/hooks/train-head.test.mjs`, `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`.
  The map needs no edit.
- `docs/openspec-flow.md`: the `--merge <rev>` bullet (line 297).
- Release: devkit-openspec patch, through [release.md](release.md).

## Dependencies

- `train-join-number-item` (archived 2026-12-08): the item, `writeNumberItem`, `joinNumberItemOf` and the
  train-number check of the train's own-commit rule that this change feeds.
- A parallel session edits `deliver-check.mjs` (`digestPlan`, the refused-commit auto-merge rule) and
  `train-head.mjs` (`dropHead`, `sweepHeads`): this change keeps its hunks to the functions named above
  (design.md R-1).

## Exit criteria

- Phase 1 and phase 2 gates: `node scripts/test-suite.mjs --own-files --direct` green.
- Evidence gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-join-passes-train-number --type change --strict` green.

## Decisions cited

- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 1: with a delivery train, the join
  (`release-merge.mjs --merge <rev>`) writes the numbers; decision 3: the unnumbered ADR and its numbering. The
  suffix is part of the item that numbering writes; no ADR is amended.
- ADR 0046 (`docs/adr/0046-train-head-gate.md`), decision 2: the simulated head and the train's `build()` share
  one join helper; the ADR is numbered there as the train would number it (design.md D-5).
- ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), decision 1: a train is the
  integration branch `train/<n>`, whose number this change passes.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`): the own-files gates.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`): the join and departure tests run on real git.

## Open decisions inherited

None.
