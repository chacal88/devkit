# Release note

packs:
- devkit-openspec: patch

## a refused commit held by the loop turns off the auto-merge of its open pull request

- **devkit-openspec**: while a commit the `commit-and-pr` agent refused is held, `deliver-check` no
  longer leaves an auto-merge on: when the pull request it judges (the change's, or the archive's after
  the merge) is open with auto-merge on, its next step is `disable-auto-merge`, naming the refused
  commit, and once auto-merge is off it answers `blocked` with `why` `refused-commit` as before. A pull
  request that is not open, or whose auto-merge it does not read, still gives `blocked`. `/devkit change`
  hands that step to the session ahead of a test stage, and `ship-change` and the flow page say why
  auto-merge went off. No new step name, and `deliver-check.mjs` imports no new file.
- Repository: ADR 0048's known limit on an auto-merge already on is now mitigated, with an
  `Amended by` line and a dated Note; tests in `refused-commit.test.mjs` and
  `change-loop-next.test.mjs`.
