# Release note

packs:
- devkit-core: patch

## A refused review writer writes its verdict file through the shell, at the same path

- **devkit-core**: the stage-3 writer prompt of `review-change` (`writerPrompt`, shared by the Workflow
  script, the `jobs` of `review-round.mjs outcomes` and the CompozyOS `devkit-review` loop) now tells the
  writer, right after the verdict file's path, that when the Write tool refuses that path it writes the same
  file, with the same content, through one quoted Bash heredoc to that same path, and never to another
  folder. A session isolated in another worktree no longer leaves verdict files in its own worktree. The
  prompt's other lines and `check-file` are unchanged.
- Repository: two tests in `plugins/core/skills/review-change/scripts/review-round.test.mjs`.
