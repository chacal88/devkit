<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> train-loop-worktree-guard (after: train-ci-citation-allowlist) — found by the session of train 41 (2026-12-04): in a session isolated to its worktree the app refuses the train loop's git commands that point at another folder (the push of the train branch and the removal of its worktree and branch), so they were run by hand in another form. Have the loop print commands that run from the session's own worktree, with a test.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The train loop (`plugins/openspec/hooks/train-loop.mjs`) prints three git commands that point at another folder with `-C`: `push-train` (`git -C <train worktree or root> push origin train/<n>`), and the two `clean-train` steps (`git -C <root> worktree remove <worktree>` and `git -C <root> branch -d train/<n>`).
- A session isolated to its own worktree refuses a git command that names another folder; the same three commands run without `-C`, from the session's own worktree, do the same work, because a push of a branch, a worktree removal and a branch deletion act on the repository, not on the folder git runs in.
- The loop already runs from the session's own folder (`next(start, ...)` takes the working directory it was started in), so the printed command needs no folder.
- Every other printed command (`gh ...`, `node <SELF> depart ...`) already names no other folder and stays as it is.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: the `push-train` command is `['git', 'push', 'origin', 'train/<n>']`, with no `-C`, whether the train has a worktree or not.
- AC-2: the two `clean-train` commands are `['git', 'worktree', 'remove', <worktree>]` and `['git', 'branch', '-d', 'train/<n>']`, with no `-C`.
- AC-3: run from the session's own worktree (not the main checkout), each printed command does its work: the push reaches `origin`, the worktree is removed, the branch is deleted; a test runs them from a second worktree of the project.
- AC-4: the train's spec and the skill text that name these commands say they run from the session's own worktree.

## Out of scope

- A session whose own folder is the train worktree being removed (git refuses removing the current worktree); it is not the case the found-by session met.
- Any change of the `depart` or `update-train` commands, which already name no other folder.
