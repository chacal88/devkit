<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-head-orphan-registration (after: train-head-step-nits) — found by the code-quality review of train-head-step-nits (2026-12-06), a nit: when `git worktree remove` fails in `dropHead` and `rmSync` then deletes the folder, the registration stays for good, because `sweepHeads` skips an entry whose `owner.pid` is gone; clean that one path, or sweep entries whose folder no longer exists, without a repository-wide prune; its test: an H case of `train-head.test.mjs` whose worktree removal fails leaves no registered worktree after the next run

## Assumptions

- The fix lives in `dropHead` of `plugins/openspec/hooks/train-head.mjs` (the one function both the step's `finally` and `sweepHeads` call): when `git worktree remove --force <wt>` fails and `rmSync` deletes the folder, the registration of that one worktree is removed too.
- The cleanup is scoped to the one worktree `dropHead` was given: it deletes that worktree's own administrative folder under `<git-common-dir>/worktrees/` (the one whose `gitdir` file names `<wt>/.git`). It never runs `git worktree prune`, and never touches another registered worktree.
- `sweepHeads` stays as it is: an entry whose `owner.pid` is a live process, a process this user may not signal, missing or unreadable keeps its registration even when its folder is gone (H17 pins this).
- The test is an H case of `plugins/openspec/hooks/train-head.test.mjs` on real git (`realGit(t)`): a worktree removal that fails leaves no registered worktree after the run, and a registered worktree of another run whose folder is gone stays.
- No new field in the step's JSON output and no new message key.

## Acceptance criteria

- AC-1: when `git worktree remove` of the step's own head worktree fails and the folder is then deleted, `git worktree list --porcelain` names no `devkit-train-head-` worktree after the run (verified by an H case of `train-head.test.mjs`).
- AC-2: the same holds for a worktree a dead run left, removed by `sweepHeads` when its `git worktree remove` fails.
- AC-3: another run's registered worktree whose folder is gone, with a live owner, stays registered (H17 stays green), and no `git worktree prune` is run.
- AC-4: when `git worktree remove` succeeds, `dropHead` behaves as before.

## Out of scope

- A repository-wide `git worktree prune`.
- Sweeping entries by "folder is gone" regardless of owner.
- The sibling line `train-head-signal-window-and-own-folder-tests`.
