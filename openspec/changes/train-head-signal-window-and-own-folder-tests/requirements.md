<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Two test-coverage nits of train-head-step-nits on `plugins/openspec/hooks/train-head.mjs`: (1) a signal arriving during the synchronous `rev-parse` or `numberedAt` of `onHead` is seen only after the command ran; test: an H case beside H13 of `train-head.test.mjs`. (2) no test pins that another change's `openspec/changes/<other>/evidence.md` counts as an `openspec/` path in `openspecOnlySince`, nor a row with unreadable recorded commits on that path; tests: AC-4 cases beside T1 of `train-head-gate.test.mjs`. Keep new tests free of platform-specific error codes.

## Assumptions

- The line is `train-head-signal-window-and-own-folder-tests` of `openspec/roadmaps/train.md`.
- Nit 1: `onHead` checks `signals.received` after the join's `setImmediate` turn, but not after the synchronous `rev-parse HEAD` and `numberedAt`; a signal in that window is dispatched only inside `runDeclared`, after the shell spawned. The owner's answer (given by the coordinator under the delegation): add a guard there, one event-loop turn and a `signals.received` check before `runDeclared`, so the command never starts; no new spec requirement.
- Nit 2: `openspecOnlySince` (`deliver-check.mjs`) drops only this change's own `evidence.md` and `proof/` paths; another change's `openspec/changes/<other>/evidence.md` is an `openspec/` path and counts. A row whose recorded commits do not resolve is never set aside.
- The new test of nit 1 reaches the window through a `git` wrapper first on `PATH` that signals the step on `rev-parse HEAD` and then runs the real git; no platform-specific error code is asserted.
- Nothing else changes: no behaviour of the step differs except that a signal in that window never starts the command.

## Acceptance criteria

- AC-1: a signal that arrives during the `rev-parse HEAD` of `onHead` ends the run `interrupted` with exit 143 before the declared command starts (its marker never exists), and leaves no worktree; red when the guard is removed.
- AC-2: a failing `train head` row is set aside as `openspec-only` when the branch also committed another change's `openspec/changes/<other>/evidence.md`, and the change's own evidence alone keeps the row (T3 stays).
- AC-3: a failing row whose recorded commits do not resolve is not set aside when only `openspec/` changed; it reads as written.
- Tests: an H case beside H13 of `train-head.test.mjs` for AC-1; AC-4 cases beside T1 of `train-head-gate.test.mjs` for AC-2 and AC-3.

## Out of scope

- PR 405's orphan registration cleanup in `dropHead`.
- Any other nit of `train-head-step-nits`, the specs and the ADRs.
