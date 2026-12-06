<!-- devkit-stage proposal result=passed attempt=1 commit=7f04f7fe076b43b35f2f9135c0f6ad2562d54437 -->
# Proposal

Change: `train-loop-worktree-guard` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the line of `openspec/roadmaps/train.md`, Round 36, found by the session of
train 41 on 2026-12-04; `release.md`). Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`,
H-1 to H-4). Plan base: `7f04f7f` (`main` at `5cd90fd`, which holds the archived
`train-ci-citation-allowlist` this line comes after).

## Why

`/devkit train` hands the session three git commands that point at another folder with `-C`: the push of
the train branch, and the removal of the merged train's worktree and of its local branch. A Claude Code
session isolated to its own worktree refuses a command that names another folder, so the session of
train 41 ran those three by hand in another form. A push of a branch, a worktree removal and a branch
deletion act on the repository, not on the folder git runs in, so the same commands with no `-C` do the
same work from the session's own worktree.

## What Changes

- `plugins/openspec/hooks/train-loop.mjs`, function `nextAction` only: the `push-train` command becomes
  `['git', 'push', 'origin', 'train/<n>']` (today `git -C <train worktree or main checkout> ...`), and
  the two `clean-train` commands become `['git', 'worktree', 'remove', <worktree>]` and
  `['git', 'branch', '-d', 'train/<n>']` (today each with `-C <main checkout>`). The local `wt` that
  only fed the push's `-C` goes. The step names, the `detail` fields other than `command`, the replies,
  the progress keys and the conditions that pick each step do not change.
- `openspec/specs/delivery-train/spec.md` (by the delta of this change): a new requirement says the
  train's git steps name no other folder and do their work from the session's own worktree.
- `plugins/openspec/skills/devkit/SKILL.md`, section `## Train`: the line of the other `session` steps
  says to run `detail.command` from the session's own folder, with no `cd` and no `-C` added.
- Tests in `plugins/openspec/hooks/delivery-train-next.test.mjs`: the five assertions that pin `-C`
  take the new commands, and two new tests run the printed commands from a second worktree of the
  project, one of them on a train with no worktree.
- Not changed: `depart`, `update-train`, `open-train-pr`, `enable-auto-merge`, `merge-train`,
  `close-boarded-pr` (they name no other folder), `branchDeletable`, the CompozyOS driver
  (`compozy-driver.mjs` runs `detail.command` in the main checkout, where the new commands work as the
  old ones did), and `docs/openspec-flow.md` (it names the steps, never a folder).

Non-goals (requirements, Out of scope): a session whose own folder is the train worktree being removed
(git refuses removing the current worktree); any change of `depart` or `update-train`.

## Acceptance criteria

- AC-1: the `push-train` command is `['git', 'push', 'origin', 'train/<n>']`, with no `-C`, whether the train has a worktree or not.
- AC-2: the two `clean-train` commands are `['git', 'worktree', 'remove', <worktree>]` and `['git', 'branch', '-d', 'train/<n>']`, with no `-C`.
- AC-3: run from the session's own worktree (not the main checkout), each printed command does its work: the push reaches `origin`, the worktree is removed, the branch is deleted; a test runs them from a second worktree of the project.
- AC-4: the train's spec and the skill text that name these commands say they run from the session's own worktree.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: an added requirement, "The train's git steps run from the session's own worktree":
  the `push-train` and `clean-train` commands name no other folder, and, run from any worktree of the
  project, they push the branch, remove the train's worktree and delete its local branch.

## Impact

- devkit-openspec (hook `train-loop.mjs`, skill `devkit`): a patch release, in `release.md`. The JSON
  action keeps its shape; only the `command` array of three steps loses two items.
- CompozyOS kit: no change; its train loop runs the same commands in the main checkout.
- Tests: `delivery-train-next.test.mjs` only; `scripts/test-map.json` already maps
  `plugins/openspec/hooks/train-loop.mjs` and `plugins/openspec/skills/devkit/SKILL.md`, and a suite
  test file selects itself, so the map is not edited.
- Decisions: ADR 0022 (the train and its session steps), ADR 0041 (the git seam; the new tests reach
  git through it and run once more on real git), ADR 0043 decision 3 (the CompozyOS driver runs the
  checker's command as given; unaffected). No ADR is added or superseded.
- Dependencies: `train-ci-citation-allowlist` (archived, on `main`). No open decision is touched.
- Known limit, unchanged in kind: `branchDeletable` judges a train branch with no upstream against the
  main checkout's `HEAD`, while `git branch -d` now runs against the session's `HEAD`. The departure
  gives every train branch it cuts the upstream `origin/<base>` (the `--set-upstream-to` call in
  `train-loop.mjs`), and git then judges against that upstream whatever the `HEAD`, so the fallback
  serves only a branch made by hand; it stays as is (the code change is limited to `nextAction`).
