<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> train-head-step-nits

## Assumptions

- The line is `train-head-step-nits` of `openspec/roadmaps/train.md`: seven review nits of train-head-gate, none blocking. Its siblings `train-head-doc-nits` (verifier bullet, ADR 0046, delivery-train spec) and `train-head-selection-nits` (test map keys, `classifyJoin` copy, case H3) own other files; this change leaves them alone, and the owner orders overlaps at plan approval.
- Nit 1, the sweep: `runTrainHead` (`plugins/openspec/hooks/train-head.mjs`) calls `sweepHeads` only after `applies`, the dirty check and the fetch, so a refused run never sweeps the worktree a killed run left. The sweep moves before the dirty check and the fetch.
- Nit 2, the join: a signal during `joinHead` is seen only after `setImmediate`; the `conflicted` and error exits of `onHead` come first, so an interrupted join can end with exit 2 or 3. Every end after a recorded signal is `interrupted`, exit 128 + n.
- Nit 3, the prune: the `finally` of `runTrainHead` runs `git worktree prune`, which also drops other runs' registered paths. The cleanup removes only this run's worktree (`dropHead` already does).
- Nit 4, the red row not replaced: `judgedTrainHead` (`deliver-check.mjs`) sets a failing row aside only after a merge of the base (`mergedSince`). A fix confined to `openspec/` moves the branch head while the row stays red; the owner's answer (given by the coordinator under the delegation): a fix whose diff since the row's recorded `branchHead` touches only `openspec/` sets a red row aside as missing, so a new run is owed as after a base merge; any other diff keeps today's behaviour. The canonical rule is the requirement "A failing row is set aside once the branch merged its base" of `openspec/specs/delivery-train/spec.md`, so the change carries a spec delta.
- Nit 5, a command ignoring SIGTERM: `signals.stop` sends SIGTERM once; a command that traps it never ends. After a grace period the group gets SIGKILL.
- Nit 6, a signal the step did not receive: `runDeclared` resolves `exit` null when a signal ended the child; `onHead` records `end(1, 'failed')` for it. That case is an `error` (exit 3) naming the signal.
- Nit 7, `|` in the summary: `tableRows` splits a row on every `|`, so `at(-1)` is a fragment and the row reads as missing. A `\|` inside a cell stays in the cell.

## Acceptance criteria

- AC-1: a run refused by the dirty check or the fetch still removes the worktree of a dead run (`swept` lists it).
- AC-2: a signal during the join ends the run `interrupted` with exit 128 + n, whatever the join answered, and leaves no worktree.
- AC-3: the cleanup removes the run's own worktree and runs no repository-wide `git worktree prune`: another live run's registered worktree stays.
- AC-4: a failing `train head` row is set aside as missing when the diff since its recorded `branchHead` touches only `openspec/`, and kept when it touches any other path or nothing changed; one test per side.
- AC-5: a command that traps SIGTERM is killed after a grace period and the run ends `interrupted`, nothing left.
- AC-6: a command ended by a signal the step did not receive is recorded `error` (exit 3) naming the signal, not `failed`.
- AC-7: a `train head` row whose summary holds `\|` reads by its last cell (`pass`, `red`, `conflict`), not as missing.
- Tests: one `train-head-gate H` case of `train-head.test.mjs` per behaviour of AC-1 to AC-3, AC-5, AC-6; a T14 case of `train-head-gate.test.mjs` for AC-7; AC-4 in T cases of the same file.

## Out of scope

- The verifier bullet, ADR 0046, the delivery-train spec, `scripts/test-map.json` keys, `classifyJoin`'s copy and case H3 (the two sibling lines).
- The train's own build (`train-loop.mjs`).
