<!-- devkit-stage proposal result=passed attempt=1 commit=241371d8e44db81832f99ec1da9d75b1373763c4 -->
# Proposal

Change: `train-head-step-nits` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `train-head-step-nits` of
`openspec/roadmaps/train.md`, from the review of `train-head-gate`, 2026-12-05; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-7). Plan base: the
branch at `241371d8`, cut from `origin/main` at `d644faa0` (train 72), which holds every file this change
touches as `train-head-gate` and `train-head-ci-refused-value` left them.

## Why

The simulated train head step (`plugins/openspec/hooks/train-head.mjs`, ADR 0046) and the delivery
checker's reading of its row (`plugins/openspec/hooks/deliver-check.mjs`) carry seven review nits of
`train-head-gate`: a refused run never sweeps a dead run's worktree, a signal during the join can end
with exit 2 or 3, the cleanup prunes every run's registrations, a command that traps `SIGTERM` is never
killed, a command a stray signal ended reads `failed`, a red row stays red after a fix confined to
`openspec/`, and a `\|` in a summary makes the row read as missing. Each one either leaves a worktree
behind, misreports the run, or holds a change on `fix-train-head` it cannot leave.

## What Changes

- **Nit 1, the sweep.** `runTrainHead` sweeps a dead run's worktree before its dirty check and its
  fetch; the refusals of those two checks carry `swept`.
- **Nit 2, the join.** Every end after a recorded signal is `interrupted`, exit 128 + n, whatever the
  join answered (joined, conflicted, an error, a worktree that could not be added).
- **Nit 3, the prune.** The cleanup runs no `git worktree prune`; `dropHead` removes the run's own
  worktree, and every other registration stays.
- **Nit 4, the red row.** A failing `train head` row (`fail:` or `conflict:`) is set aside as missing
  when the diff from its recorded branch head to the branch head touches only paths under `openspec/`,
  the change's own `evidence.md` and `proof/` files apart, and at least one such path: the step is asked
  again, as after a merge of the base. A diff touching any other path, or nothing but those evidence
  files, keeps the row as written. The canonical requirement changes (spec delta).
- **Nit 5, the kill.** The stop of a running command sends `SIGTERM` to its process group and, after a
  grace period, `SIGKILL`; the run ends `interrupted` with nothing left.
- **Nit 6, a stray signal.** A command ended by a signal the step did not receive is `error`, exit 3,
  naming the signal, not `failed`.
- **Nit 7, the escaped pipe.** The evidence table reader keeps a `\|` inside its cell, as `|`, so a
  row whose summary holds one reads by its last cell.
- The flow page's simulated train head paragraphs (`docs/openspec-flow.md`) state nits 4 and 6.
- Tests: five H cases in `plugins/openspec/hooks/train-head.test.mjs`, four T cases in
  `plugins/openspec/hooks/train-head-gate.test.mjs`, and the H8 case extended by `swept`.

Non-goals: the verifier bullet, ADR 0046 and any `delivery-train` spec text but the nit 4 requirement
(sibling line `train-head-doc-nits`); `scripts/test-map.json` keys, `classifyJoin`'s copy and case H3
(sibling line `train-head-selection-nits`); the train's own build (`train-loop.mjs`).

## Acceptance criteria

- AC-1: a run refused by the dirty check or the fetch still removes the worktree of a dead run (`swept` lists it).
- AC-2: a signal during the join ends the run `interrupted` with exit 128 + n, whatever the join answered, and leaves no worktree.
- AC-3: the cleanup removes the run's own worktree and runs no repository-wide `git worktree prune`: another live run's registered worktree stays.
- AC-4: a failing `train head` row is set aside as missing when the diff since its recorded `branchHead` touches only `openspec/`, and kept when it touches any other path or nothing changed; one test per side.
- AC-5: a command that traps SIGTERM is killed after a grace period and the run ends `interrupted`, nothing left.
- AC-6: a command ended by a signal the step did not receive is recorded `error` (exit 3) naming the signal, not `failed`.
- AC-7: a `train head` row whose summary holds `\|` reads by its last cell (`pass`, `red`, `conflict`), not as missing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: the requirement "A failing row is set aside once the branch merged its base" also
  sets a failing row aside after a diff confined to `openspec/` (nit 4). Nits 1, 2, 3 and 5 restore what
  the requirement "The step leaves no worktree behind" already states (a killed run's leftover removed
  by the next run, a worktree of anything else kept, interrupted during the join exits 143, the
  command's processes stop); nits 6 and 7 are below the spec's level, so no other requirement changes.

## Impact

- Surface: `plugins/openspec` only. `plugins/openspec/hooks/train-head.mjs` (`runTrainHead`, `onHead`,
  `runDeclared`), `plugins/openspec/hooks/deliver-check.mjs` (`tableRows`, `judgedTrainHead`, a new
  helper beside `mergedSince`), `docs/openspec-flow.md` (two sentences), the two test files. No agent,
  skill, schema, message key or manifest changes.
- Contracts: the step's JSON gains `swept` on the dirty and fetch refusals; its exit 3 covers one more
  case (nit 6); item 1's `details.trainHead.setAside` gains the value `openspec-only` beside
  `merged-base` (no reader outside `deliver-check.mjs` and its tests, by grep). `tableRows` is read by
  the gate rows, the train head rows and the criterion rows alike: a `\|` stays in its cell for all.
- Tests: no file is added or moved, so `scripts/test-map.json` is not edited; its `files` and `direct`
  entries for `train-head.mjs` and `deliver-check.mjs` already list both test files (`direct` of
  `deliver-check.mjs` lists `train-head-gate.test.mjs`), and `docs/openspec-flow.md` maps to
  `train-head-gate.test.mjs` among five.
- This change adds no decision record, so its own simulated train head step answers `not-needed`.
- Dependencies: `train-head-gate` (archived 2026-12-05), which brought the step and the row.
- Decisions cited: ADR 0046 (the step, its cleanup, the row), ADR 0022 (the train), ADR 0034 (the
  release note), ADR 0036 and ADR 0037 (the selective gates), ADR 0041 (fake git by default, real git
  for the step's tests).
- Open decisions inherited: none. Plan decision for the owner's approval: nit 4 leaves out the change's
  own `evidence.md` and `proof/` from the diff, because the verifier commits them after every run; with
  them in, every red row would be set aside by its own evidence commit and `fix-train-head` could never
  be reached.

Exit criteria: the gates of tasks 1.8 and 2.6 green, each part its own row with its `selected` and
`suite:` lines, outputs under `proof/`; `openspec validate train-head-step-nits --type change --strict`
passes.
