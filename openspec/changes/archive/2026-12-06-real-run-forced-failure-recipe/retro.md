<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: real-run-forced-failure-recipe

1. Went wrong: nothing blocked the change. One test-coverage writer agent could not write its verdict file in the change's worktree (the app's Write was refused outside its own worktree) and left it in the session's worktree; a second writer agent wrote it in the right place. Two review nits stayed open: the root copies of the `tasks.md` templates are not pinned by the new test, and a note in `evidence.md` still said task 2.2 was unticked after the coordinator ticked it (the guard lets only the pr-verifier write that file).
2. Better next time: brief every verdict writer with the exact worktree path and the shell fallback in the first prompt, so no second writer is needed.
3. Remember: a forced failure of an agent stage is a broken prerequisite (a second top-level `context:` key in the scratch config), never a file-permission block.

## Proposed updates

None.
