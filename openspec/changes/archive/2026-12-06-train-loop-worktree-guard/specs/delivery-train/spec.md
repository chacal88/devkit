<!-- devkit-stage specs result=passed attempt=1 commit=7f04f7fe076b43b35f2f9135c0f6ad2562d54437 -->
# Spec Delta

## ADDED Requirements

### Requirement: The train's git steps run from the session's own worktree
The `push-train` step and the two `clean-train` steps SHALL hand the session a git command that names no other folder (no `-C`), so a session isolated to its own worktree of the project runs it there as given. Run from any worktree of the project other than the train's own, each command SHALL do the same work it does from the main checkout: the push reaches `origin`, the train's worktree is removed, its local branch is deleted.

#### Scenario: The push of a train with a worktree
- **WHEN** the local branch `train/4` holds its record in its worktree under `.claude/worktrees` and `origin` has no `train/4`
- **THEN** the next step is `push-train` with the command exactly `git push origin train/4`, and run from a change's worktree of the project it puts `train/4` on `origin` at the local branch's tip

#### Scenario: The push of a train with no worktree
- **WHEN** the local branch `train/4` holds its record, its worktree is gone, and `origin` has no `train/4`
- **THEN** the next step's command is exactly `git push origin train/4`, with no `-C`

#### Scenario: The removal of a merged train's worktree
- **WHEN** the pull request of `train/4` merged and its worktree is still there
- **THEN** the next step is `clean-train` with the command exactly `git worktree remove <the train's worktree>`, and run from a change's worktree it removes that worktree and leaves the change's worktree in place

#### Scenario: The deletion of a merged train's branch
- **WHEN** the pull request of `train/4` merged, its worktree is gone, and the base holds the train's branch
- **THEN** the next step is `clean-train` with the command exactly `git branch -d train/4`, and run from a change's worktree, whose `HEAD` is the change's branch, it deletes the local branch `train/4` and no other branch

#### Scenario: The main checkout still works
- **WHEN** the same three commands are run from the main checkout, as the CompozyOS driver runs them
- **THEN** each does the same work as from a change's worktree
