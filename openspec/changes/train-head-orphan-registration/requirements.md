<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-head-orphan-registration (after: train-head-step-nits) — found by the code-quality review of train-head-step-nits (2026-12-06), a nit: when `git worktree remove` fails in `dropHead` and `rmSync` then deletes the folder, the registration stays for good, because `sweepHeads` skips an entry whose `owner.pid` is gone; clean that one path, or sweep entries whose folder no longer exists, without a repository-wide prune; its test: an H case of `train-head.test.mjs` whose worktree removal fails leaves no registered worktree after the next run

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
