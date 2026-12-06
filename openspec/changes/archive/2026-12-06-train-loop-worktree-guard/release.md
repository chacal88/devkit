# Release note

packs:
- devkit-openspec: patch

## the train's git steps run from the session's own worktree

- **devkit-openspec**: `/devkit train` hands the `push-train` and `clean-train` steps git commands that
  name no other folder: `git push origin train/<n>`, `git worktree remove <worktree>` and
  `git branch -d train/<n>`, with no `-C`. A Claude Code session isolated to its own worktree, which
  refuses a command pointing at another folder, now runs them as given, from its own worktree, where
  they push the train, remove its worktree and delete its local branch as before. The devkit skill's
  `## Train` section says to run them from the session's own folder, with no `cd`. The JSON action keeps
  its shape, and the CompozyOS driver, which runs the commands in the main checkout, is unchanged.
- Repository: the `delivery-train` spec gains the requirement "The train's git steps run from the
  session's own worktree"; tests in `delivery-train-next.test.mjs` run the commands from a second
  worktree of the project.
