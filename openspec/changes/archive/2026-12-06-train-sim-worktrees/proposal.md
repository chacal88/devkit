<!-- devkit-stage proposal result=passed attempt=1 commit=924928ac10b15fa63fb6ec8a8986ee8d244d28b5 -->
# Proposal

## Why

The roadmap line `train-sim-worktrees` asks to remove three leaked simulation worktrees on avel and to make a script remove its worktree at its end. Both halves are already true on `origin/main`: the three paths are gone, and `plugins/openspec/hooks/train-head.mjs` (train-head-gate, ADR 0046) removes its worktree however the run ends. The line only needs closing, with the checks on record.

## What Changes

- `openspec/roadmaps/coordinator.md`: the line `train-sim-worktrees` is ticked `[x]`.
- `proof/worktrees.txt` and `proof/train-head-tests.txt` of this change record the checks. No code, test, spec or release file changes.

## Acceptance criteria

- AC-1: `proof/worktrees.txt` records `ls -d /var/tmp/devkit-hc-train*` failing and `git worktree list` listing none of the three paths.
- AC-2: `proof/train-head-tests.txt` records the run of `train-head.test.mjs` through `scripts/test-suite.mjs`, green, and names the tests that cover the removal after a passed, a failed, a conflicting and an interrupted run.
- AC-3: the line `train-sim-worktrees` in `openspec/roadmaps/coordinator.md` is ticked `[x]` and `scripts/check.py` passes.

## Impact

Docs only: one roadmap line. No behaviour, spec or release changes (`skip_specs: true`).
