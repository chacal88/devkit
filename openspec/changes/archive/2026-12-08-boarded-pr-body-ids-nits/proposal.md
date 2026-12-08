<!-- devkit-stage proposal result=passed attempt=1 commit=5aa4b7c664ed994b36a87188fdce753dd0aa4eb6 -->
# Proposal

Change: `boarded-pr-body-ids-nits` · Date: 2026-12-07 · Owner: the devkit owner · Script: `devkit-lite` (no `design.md`) ·
PRD / tech spec: n/a · Requirements: [requirements.md](requirements.md) · Plan base: `main` at 9d6ed0cc (merge of #413) ·
Tasks: [tasks.md](tasks.md) · Release note: [release.md](release.md).

## Why

Two review nits left by `boarded-pr-body-ac-ids` (roadmap line `boarded-pr-body-ids-nits` of `openspec/roadmaps/train.md`).
`boardedSet` (`plugins/openspec/hooks/train-loop.mjs`) builds its `edit-pr-body` reason with `next.missing.join(', ')`,
with no guard, while `deliver-check.mjs` renders the same field as `(n.missing || []).join(', ')`. And no test says what
the train does with an archive pull request whose body is incomplete.

## What Changes

- `plugins/openspec/hooks/train-loop.mjs`, the `edit-pr-body` line of `boardedSet` only: `next.missing.join(', ')`
  becomes `(next.missing || []).join(', ')`. No other line of the file changes; a sibling change edits its record
  functions. No change to `deliver-check.mjs`.
- `plugins/openspec/hooks/delivery-train-next.test.mjs`: two new tests, `boarded-pr-body-ids-nits T1` (AC-1) and
  `T2` (AC-2), after `boarded-pr-body-ac-ids T2`, plus one import of `registerHooks` from `node:module`.
- Node floor: T1 needs `module.registerHooks`, which exists from Node 22.15 (CI runs Node 22); T1 asserts it up front and fails naming that floor, never skipping.
- No behaviour changes for a step that carries `missing`: the reason stays
  `its next step is edit-pr-body: its body is missing <items>`, as `boarded-pr-body-ac-ids T1` and `T2` pin.

**Today no step reaches `edit-pr-body` without `missing`.** `bodyItem` (`deliver-check.mjs`) leaves `missing` out
only when there is no pull request (`fetched.none`), and `nextStep` gives `open-pr` for that before it reaches item 8.
The guard is defensive, as the one in `deliver-check.mjs` is. Without it, such a step would throw a `TypeError`
inside `boardedSet`'s `try`, and the pull request would show as `cannot read its state: ...` instead of naming the
body. So T1 needs a step with no `missing` that the fixtures cannot produce. T1 loads `train-loop.mjs` a second time
as `train-loop.mjs?no-missing`, through a `registerHooks` resolve hook. The hook gives that copy a `deliver-check.mjs`
wrapper whose `nextStep` drops `missing` from an `edit-pr-body` step. No product seam is added. The hook was tried on
Node 24.22 on two scratch modules: the copy saw the wrapper and the first load did not. Its `edit-pr-body` step with
no `missing` gave `missing ` with the guard and a `TypeError` (`reading 'join'`) without it.

**The archive question, settled from the code: an archive pull request never reaches `edit-pr-body`.** For a
`chore/archive-<id>` head, `boardedSet` calls `collectState` on a worktree where the folder is under
`openspec/changes/archive/`. `deliveryOf` then reads the change as `delivered`, and `collectState` takes its post-merge
branch, where item 8 is `checked(8, 'body', { missing: [] })`: met, and the body is never read. `archivePrList`'s
`--json` fields hold no `body`. `nextStep` returns `archiveNext(state)` (`if (state.archive)`) before its
`edit-pr-body` row. In a train project, `archiveNext` returns `boarded` for a ready, non-draft archive and has no
`edit-pr-body` step. So the fixture `addArchive` (body `Archive <id>.\n`) boards in `delivery-train P9 N15` and in the
`train AC-22 openspec-only` tests. This matches ADR 0022 decision 2: a ready archive boards like a change, with its
retro answered, and no body item. It also matches the delivery-train spec requirement "A departure lists a pull
request with an incomplete body as skipped", which speaks of a change pull request only. AC-2 is reworded in
`requirements.md`, as the recorded answer 1 asked. It now pins the archive staying in `boarded` and out of
`skipped`, with that reason, and adds no rule for archive bodies (out of scope).

## Acceptance criteria

- AC-1: a pull request whose next step is `edit-pr-body` with no `missing` field is listed in `boardedSet`'s `skipped` with the reason `its next step is edit-pr-body: its body is missing ` and does not throw; red when the `|| []` guard is removed.
- AC-2: an archive pull request (`chore/archive-<id>`) whose body names neither an acceptance criterion id nor the `evidence.md` link never reaches `edit-pr-body`: it is in `boardedSet`'s `boarded` and not in its `skipped`, beside a change pull request whose body gap is in `skipped`, because the delivery check never judges an archive's body (item 8 of the archive's state is met with no missing item and its next step is `boarded`); red when an archive's body is judged, in `boardedSet` or in the archive's state.

## Capabilities

### New Capabilities

### Modified Capabilities

None: no requirement changes, so `.openspec.yaml` sets `skip_specs: true`. The behaviour T2 pins is already the
delivery-train spec's (`openspec/specs/delivery-train/spec.md`, requirement "A departure lists a pull request with
an incomplete body as skipped", which names change pull requests).

## Impact

- devkit-openspec: `train-loop.mjs` `boardedSet`, one expression. Its callers, `depart` and `next`, pass `skipped`
  on unchanged. `collectState`, `nextStep`, `archiveNext` and `bodyItem` (`deliver-check.mjs`) are only read.
- Tests: `delivery-train-next.test.mjs`, two new tests and one import. No test file is added or moved, so
  `scripts/test-map.json` needs no edit: the file is already listed under `train-loop.mjs` in `files` and `direct`.
- Tests that pin the reason text: only `delivery-train-next.test.mjs` (`boarded-pr-body-ac-ids T1` and `T2`), found
  by a search of every `*.test.mjs` and `scripts/` for `its next step is edit-pr-body` and `its body is missing`. Both
  stay green unedited. Docs and spec that hold the text (`docs/openspec-flow.md`, `openspec/specs/delivery-train/spec.md`)
  stay as they are.
- Overlap: a sibling change edits the record functions of `train-loop.mjs`. This change touches only line 646
  (`boardedSet`), so a base merge joins cleanly unless that sibling moves this line.
- Decisions cited: ADR 0022 decision 2 (what boards; an archive boards like a change), ADR 0045 decision 1 (the
  `skipped` list), ADR 0041 (the suite's fake git, which T1 and T2 run on), ADR 0036 and ADR 0037 decision 5 (the
  selective gates). No new ADR. Open decisions inherited: none.
- Exit: `openspec validate boarded-pr-body-ids-nits --type change --strict`; `node scripts/test-suite.mjs --own-files --direct`;
  `node scripts/test-suite.mjs --own-files`; `python3 scripts/check.py`.
