<!-- devkit-stage proposal result=passed attempt=2 commit=8b13d6672f006b072c85514187751b146ecb2597 -->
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
  exits non-zero and the folder is really gone afterwards (its `rmSync` returned and `wt` no longer
  exists), if `git worktree list --porcelain` still names `wt`, it deletes that one worktree's
  administrative folder: a real folder directly inside `<git common dir>/worktrees/` whose `gitdir` file
  points at `<wt>/.git`, the head folder `dropHead` itself just removed. Anything else (an entry that
  resolves outside that folder, a `gitdir` that points elsewhere, no entry at all) is left. When `wt` stays
  registered, `dropHead` returns one line saying why, and the step and its sweep write it to stderr; no
  JSON field is added. A failed `rmSync` deletes nothing. A removal that succeeds runs no new git call and
  nothing else changes.
- No `git worktree prune`, no sweep by "folder is gone": `sweepHeads` keeps its owner rule, so a
  registration whose folder is gone and whose owner is live, unsignalable, missing or unreadable stays.
- The three callers get the fix through `dropHead`: the step's `finally` and `sweepHeads` in
  `train-head.mjs` (each edited only to write `dropHead`'s returned line to stderr), and the train's
  `removeWorktree` (`plugins/openspec/hooks/train-loop.mjs`, which is `dropHead`; not edited, the line
  is ignored there).
- Tests: six new H cases (H20 to H25) in `plugins/openspec/hooks/train-head.test.mjs` on real git; H1, H3,
  H10, H11, H15 and H17 pass unedited.

Non-goals: a repository-wide `git worktree prune`; sweeping entries by "folder is gone" whatever their
owner; the sibling line `train-head-signal-window-and-own-folder-tests`; the train's own
`git worktree prune` calls in `train-loop.mjs`; any field of the step's JSON or message key.

## Acceptance criteria

- AC-1: when `git worktree remove` of the step's own head worktree fails and the folder is then deleted, `git worktree list --porcelain` names no `devkit-train-head-` worktree after the run (verified by an H case of `train-head.test.mjs`).
- AC-2: the same holds for a worktree a dead run left, removed by `sweepHeads` when its `git worktree remove` fails.
- AC-3: another run's registered worktree whose folder is gone, with a live owner, stays registered (H17 stays green), and no `git worktree prune` is run.
- AC-4: when `git worktree remove` succeeds, `dropHead` behaves as before.
- AC-5: `dropHead` deletes an administrative folder only when it is a real folder directly inside `<git common dir>/worktrees/` and its `gitdir` file points at the head folder `dropHead` just removed; an entry that resolves outside that folder, or whose `gitdir` points elsewhere, is left untouched, and when `wt` stays registered `dropHead` returns why and the step writes it to stderr (one test per side of each condition).
- AC-6: the cleanup of AC-5 runs only after the head folder is really gone; when deleting the folder fails, the helper deletes no administrative folder (the product adds nothing on that path).

AC-1 to AC-4 are those of requirements.md; AC-5 and AC-6 are the two conditions the coordinator set on the
plan (2026-12-07).

## Known limit

On an unlocked worktree whose folder cannot be emptied, git itself drops the registration and the folder stays (not this change's doing); only a locked worktree keeps its registration there.

## Capabilities

### New Capabilities

### Modified Capabilities

None: the fix restores the specified behaviour of the requirement "The step leaves no worktree behind"
of `delivery-train` (its scenarios "Pass, fail and conflict" and "A killed run's leftover"), so the
change sets `skip_specs: true`.

## Impact

- `devkit-openspec`: `plugins/openspec/hooks/train-head.mjs` (`dropHead` and one helper beside it; the stderr line in `runTrainHead`'s `finally` and in `sweepHeads`).
  The train's scratch worktrees (`train-loop.mjs`, boarding and builds) drop the same way, with no edit.
- Tests: `plugins/openspec/hooks/train-head.test.mjs` (new cases H20 to H25). No file is added or moved,
  so `scripts/test-map.json` is not edited: its `train-head.mjs` key already selects `train-head.test.mjs`
  (`files` and `direct`).
- Docs: none. ADR 0046 decision 3 and the flow page state the outcome this restores.
- Decisions cited: ADR 0046 (decision 3), ADR 0041 (decision 5). No new ADR, no open decision.
