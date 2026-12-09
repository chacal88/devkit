<!-- devkit-stage proposal result=passed attempt=1 commit=d11a3186184542dc1d28259eef7e748c04310c93 -->
# Proposal

Change: `join-number-item-nits` · Date: 2026-12-09 · Owner: the repository owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `join-number-item-nits` of
`openspec/roadmaps/train.md`, `after: train-join-passes-train-number`; [design.md](design.md);
[release.md](release.md)). Script: `devkit-lite`.
Plan base: the branch at `d11a3186`, opened on `main` at `9b2e752c` (train 108), with the branch of
`train-join-passes-train-number` merged into it (`64efce55`); no fetch was made for this plan.

## Why

The review of `train-join-number-item` left two nits, none blocking. The give-back of the join's Number
item (`itemBack` in `plugins/openspec/hooks/release-merge.mjs`) leaves a record as it is when its item names
another change than the joined one (`written.id !== id`), and no test pins that guard: dropping it keeps every
test green. And `itemGivenBack` in `plugins/openspec/hooks/deliver-check.mjs` compares the item's train with
`Number(ctx.numberItem.train)`, which is `Number(null)`, so 0, when the train record's file name holds no
digits: an item ending ` (train 0)` is then accepted as the train's own, where an explicit null check refuses it.

## What Changes

- A named test (`join-number-item-nits N1`, `release-merge.test.mjs`) pins the guard `written.id !== id`: a
  head whose numbered record holds a join item naming another change, same number, joins with that item left
  as it is. A scratch-edit red run proves the test reddens when the guard is dropped. `release-merge.mjs` is
  not edited.
- `itemGivenBack` (`deliver-check.mjs`) gets an explicit null check: an item that names a train is refused
  (the text returned as it is) when the record's train number is null. Its comment states the case. No other
  line of `deliver-check.mjs` is edited.
- A named test (`join-number-item-nits N2`, `delivery-train-after-citations.test.mjs`) pins the null case:
  an item ending ` (train 0)` over a record path with no digits is accepted by no item of `trainOwnAccepts`,
  and an item with no train suffix over the same path is accepted as before. It is red before the fix and red
  again when a scratch edit restores the `Number(null)` form.
- No change to the join's output, to `trainCheck` (which always passes `openspec/trains/<n>.md`, digits
  included), to ADR numbering or to `scripts/test-map.json`.

## Acceptance criteria

- AC-1: A named test shows that a record whose join item names another change than the joined one is left as it is by the give-back, and it is red when the `written.id !== id` check is dropped.
- AC-2: A named test shows that an item naming a train is refused by `itemGivenBack` when the record's file name has no digits, red when the explicit null check is replaced by `Number(null)`.
- AC-3: Every other behaviour of the join and of the own-commit rule is as before: the tests of `train-join-number-item` and of `train-join-passes-train-number` still pass.

## Non-goals

- The `digestPlan` edits and the refused-commit auto-merge rule of `deliver-check.mjs`, and `dropHead` and
  `sweepHeads` of `train-head.mjs`: other sessions edit them; this change keeps every hunk off them.
- Any change to the join's output, to what the train accepts besides the null case, or to `itemBack` itself.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Both behaviours are already stated by the canonical specs, and this change alters neither:
`delivery-train`'s requirement "A record that holds the join's item is given back before it is numbered
again" gives back only "the item the join wrote" for the joined change, which N1 pins; and `reviews-check`'s
requirement "The train's own-commit rule accepts the Number item the join wrote" accepts an item "with no
suffix or ` (train <n>)` of this train", which a record with no number does not have, so the null check
restores the specified reading in a corner `trainCheck` never reaches. `.openspec.yaml` sets
`skip_specs: true` rather than restating either requirement unchanged (design.md D-4).

## Impact

- `plugins/openspec/hooks/deliver-check.mjs` (devkit-openspec): `itemGivenBack` (its train comparison line)
  and the comment above it only.
- `plugins/openspec/hooks/release-merge.mjs`: not edited.
- Tests, in files `scripts/test-map.json` already maps: `plugins/openspec/hooks/release-merge.test.mjs`
  (a new section at the end) and `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (a new
  section at the end, after T38). The map needs no edit.
- Docs: none (no flow page states either case).
- Release: devkit-openspec patch, through [release.md](release.md).

## Dependencies

- `train-join-passes-train-number` (stacked: its branch is merged into this one, and it lands first). Its
  `--train` option and tests are present here; this change edits none of its lines.
- `train-join-number-item` (archived 2026-12-08): `itemBack`, `itemGivenBack`, `joinNumberItemOf` and the
  tests T18 to T21 and T30 to T38 this change pins beside.
- Parallel sessions edit `deliver-check.mjs` (`digestPlan`, the refused-commit auto-merge rule) and
  `train-head.mjs` (`dropHead`, `sweepHeads`): design.md R-1.

## Exit criteria

- Phase 1 and phase 2 gates: `node scripts/test-suite.mjs --own-files --direct` green.
- Evidence gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate join-number-item-nits --type change --strict` green.

## Decisions cited

- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 1: with a delivery train, the join writes the
  numbers; the give-back N1 pins is step 2 of that numbering. No ADR is amended.
- ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), decisions 1 and 6: a train is
  `train/<n>`, and `devkit-reviews` judges the train's pull request; the own-commit rule N2 pins is part of
  that judgement.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`) and ADR 0037
  (`docs/adr/0037-fast-suite.md`), decision 5: the own-files gates and their direct tier.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`), decision 5: the release's merges are tested on real git.
- ADR 0046 (`docs/adr/0046-train-head-gate.md`), decision 1: the branch adds no ADR, so no simulated-head run
  is asked.

## Open decisions inherited

None.
