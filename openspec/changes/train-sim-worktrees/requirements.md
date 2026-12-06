<!-- devkit-stage requirements result=passed attempt=1 commit=924928ac10b15fa63fb6ec8a8986ee8d244d28b5 -->
# Requirements

## Request

> train-sim-worktrees (after: helper-conductor) — found by helper-conductor's retro (2026-11-30): the train-head simulations of tasks 7.24 and 7.25 left three registered worktrees on avel, `/var/tmp/devkit-hc-train`, `/var/tmp/devkit-hc-train2` and `/var/tmp/devkit-hc-train3`. Remove them once the owner authorizes it, and let the simulated train head be made by a script that removes its worktree at its end, passed or failed, with a test.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The coordinator agreed (2026-12-06) to close the line through this small change; the owner's approval of the plan is delegated and recorded as such.
- The three worktrees are already gone on avel: they are neither on disk nor registered in `git worktree list`.
- `plugins/openspec/hooks/train-head.mjs` (train-head-gate, ADR 0046) is the script the line asks for: it removes its worktree however the run ends, and `plugins/openspec/hooks/train-head.test.mjs` pins it.
- The change edits no code: it ticks the line in `openspec/roadmaps/coordinator.md` and records its checks in `proof/`.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `proof/worktrees.txt` records `ls -d /var/tmp/devkit-hc-train*` failing and `git worktree list` listing none of the three paths.
- AC-2: `proof/train-head-tests.txt` records the run of `train-head.test.mjs` through `scripts/test-suite.mjs`, green, and names the tests that cover the removal after a passed, a failed, a conflicting and an interrupted run.
- AC-3: the line `train-sim-worktrees` in `openspec/roadmaps/coordinator.md` is ticked `[x]` and `scripts/check.py` passes.

## Out of scope

- Any change to `train-head.mjs`, its tests or the specs.
