<!-- devkit-stage proposal result=passed attempt=1 commit=aebc31a3a5811ff3c49bb4d866ff500e07ec8f85 -->
# Proposal

Change: `train-head-signal-window-and-own-folder-tests` · Date: 2026-12-07 · Owner: the devkit owner (decided by the
coordinator under the delegation) · PRD / tech spec: n/a · Roadmap: `openspec/roadmaps/train.md`, round 60.

## Why

The test-coverage review of `train-head-step-nits` (2026-12-06) left two nits on the simulated train head. `onHead` of
`plugins/openspec/hooks/train-head.mjs` checks `signals.received` after the join's `setImmediate` turn but not after the
synchronous `rev-parse HEAD` and `numberedAt` that follow it, so a signal in that window is dispatched only once
`runDeclared` has spawned the declared command. And no test pins two branches of `openspecOnlySince`
(`plugins/openspec/hooks/deliver-check.mjs`): another change's `openspec/changes/<other>/evidence.md` counts as an
`openspec/` path, and a row whose recorded commits do not resolve is never set aside.

## What Changes

- `plugins/openspec/hooks/train-head.mjs`, `onHead`: after `numberedAt` and before the `train-head: running` line, one
  `setImmediate` turn and `if (signals.received) return interrupted();`, so a signal in that window never starts the
  command. No other behaviour of the step changes.
- `plugins/openspec/hooks/train-head.test.mjs`: one H case beside H13 that signals the step during the `rev-parse HEAD`
  of the joined head through a `git` wrapper first on `PATH`.
- `plugins/openspec/hooks/train-head-gate.test.mjs`: cases beside `train-head-step-nits AC-4 T1` for another change's
  `evidence.md` and for recorded commits that do not resolve. `openspecOnlySince` itself is not edited.
- Non-goals: PR 405's orphan registration cleanup in `dropHead` (roadmap line `train-head-orphan-registration`), any
  other nit of `train-head-step-nits`, the specs and the ADRs.

## Acceptance criteria

- AC-1: a signal that arrives during the `rev-parse HEAD` of `onHead` ends the run `interrupted` with exit 143 before the declared command starts (its marker never exists), and leaves no worktree; red when the guard is removed.
- AC-2: a failing `train head` row is set aside as `openspec-only` when the branch also committed another change's `openspec/changes/<other>/evidence.md`, and the change's own evidence alone keeps the row (T3 stays).
- AC-3: a failing row whose recorded commits do not resolve is not set aside when only `openspec/` changed; it reads as written.

Variants and their proofs (tasks.md holds the table): AC-1 is one variant (SIGTERM during the `rev-parse HEAD` of the
joined head). AC-2 has three: another change's `evidence.md` alone, that file together with the change's own
`evidence.md` and `proof/`, and the change's own evidence alone (the existing T3, unedited). AC-3 has two: the recorded
base commit does not resolve, the recorded branch commit does not resolve.

## Capabilities

### New Capabilities

### Modified Capabilities

No spec-level behaviour changes: the guard extends to one more window what the H13 cases of `train-head.test.mjs`
already pin, that a signal received before the spawn skips the command and ends the run interrupted (ADR 0046,
`docs/adr/0046-train-head-gate.md`); the rest is tests. `skip_specs: true` is set in `.openspec.yaml`.

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/train-head.mjs`): two lines in `onHead`; a patch release (`release.md`).
- Tests: `plugins/openspec/hooks/train-head.test.mjs`, `plugins/openspec/hooks/train-head-gate.test.mjs`. No test file
  is added or moved, so `scripts/test-map.json` is not edited.
- Dependencies: `train-head-step-nits` (done, PR 366, train 75). No open decision is touched.
- Decisions cited: ADR 0046 (train-head-gate), ADR 0041 (git seam: the H cases run on real git through `realGit`).
- Exit criteria: `node scripts/test-suite.mjs --own-files --direct` green at the phase 1 gate,
  `node scripts/test-suite.mjs --own-files` green at the evidence gate, and
  `openspec validate train-head-signal-window-and-own-folder-tests --type change --strict` passes.
