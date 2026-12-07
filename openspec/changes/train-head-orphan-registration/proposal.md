<!-- devkit-stage proposal result=passed attempt=1 commit=1da9e21df3b3cd996eb8789cd591ddcc6e0e707c -->
# Proposal

Change: `train-head-orphan-registration` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `train-head-orphan-registration` of
`openspec/roadmaps/train.md`, from the code-quality review of `train-head-step-nits`, 2026-12-06;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
O-1 to O-3). Plan base: the branch at `442b5186`, which holds `origin/main` at `f02d154b` (train 85).

## Why

`dropHead` of `plugins/openspec/hooks/train-head.mjs` runs `git worktree remove --force <wt>`, ignores its
status, then deletes the folder. When the removal fails, the folder goes and the registration under
`<git common dir>/worktrees/` stays for good: the next run's `sweepHeads` skips it (its scratch folder,
with `owner.pid`, is gone too), and since `train-head-step-nits` nothing runs `git worktree prune`. The
canonical requirement "The step leaves no worktree behind" (`openspec/specs/delivery-train/spec.md`)
already says `git worktree list` shows no worktree the step created; this change restores it on the one
path that breaks it.

## What Changes

- `dropHead(root, env, wt)` in `plugins/openspec/hooks/train-head.mjs`: when `git worktree remove --force`
  exits non-zero, after the folder is deleted, if `git worktree list --porcelain` still names `wt`, it
  deletes that one worktree's administrative folder: the folder under
  `<git common dir>/worktrees/` whose `gitdir` file names `<wt>/.git`. A removal that succeeds runs no
  new git call and nothing else changes.
- No `git worktree prune`, no sweep by "folder is gone": `sweepHeads` keeps its owner rule, so a
  registration whose folder is gone and whose owner is live, unsignalable, missing or unreadable stays.
- The three callers get the fix with no edit: the step's `finally` and `sweepHeads` in `train-head.mjs`,
  and the train's `removeWorktree` (`plugins/openspec/hooks/train-loop.mjs`, which is `dropHead`).
- Tests: three new H cases in `plugins/openspec/hooks/train-head.test.mjs` on real git; H1, H10 and H17
  pass unedited.

Non-goals: a repository-wide `git worktree prune`; sweeping entries by "folder is gone" whatever their
owner; the sibling line `train-head-signal-window-and-own-folder-tests`; the train's own
`git worktree prune` calls in `train-loop.mjs`; any field of the step's JSON or message key.

## Acceptance criteria

- AC-1: when `git worktree remove` of the step's own head worktree fails and the folder is then deleted, `git worktree list --porcelain` names no `devkit-train-head-` worktree after the run (verified by an H case of `train-head.test.mjs`).
- AC-2: the same holds for a worktree a dead run left, removed by `sweepHeads` when its `git worktree remove` fails.
- AC-3: another run's registered worktree whose folder is gone, with a live owner, stays registered (H17 stays green), and no `git worktree prune` is run.
- AC-4: when `git worktree remove` succeeds, `dropHead` behaves as before.

## Capabilities

### New Capabilities

### Modified Capabilities

None: the fix restores the specified behaviour of the requirement "The step leaves no worktree behind"
of `delivery-train` (its scenarios "Pass, fail and conflict" and "A killed run's leftover"), so the
change sets `skip_specs: true`.

## Impact

- `devkit-openspec`: `plugins/openspec/hooks/train-head.mjs` (`dropHead` only, plus one helper beside it).
  The train's scratch worktrees (`train-loop.mjs`, boarding and builds) drop the same way, with no edit.
- Tests: `plugins/openspec/hooks/train-head.test.mjs` (new cases H20 to H22). No file is added or moved,
  so `scripts/test-map.json` is not edited: its `train-head.mjs` key already selects `train-head.test.mjs`
  (`files` and `direct`).
- Docs: none. ADR 0046 decision 3 and the flow page state the outcome this restores.
- Decisions cited: ADR 0046 (decision 3), ADR 0041 (decision 5). No new ADR, no open decision.
