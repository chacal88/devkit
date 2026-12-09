# Release note

packs:
- devkit-openspec: patch

## a refused commit held after the merge turns off the auto-merge of the test-branch archive pull request too

- **devkit-openspec**: in a `two-prs` project, while a commit the `commit-and-pr` agent refused is
  held after the change's merge, `deliver-check` reads both archive pull requests for auto-merge, the
  one to the default branch first and the one to the test branch second: the first of them open with
  auto-merge on gives `disable-auto-merge` with its number, naming the refused commit, and once both
  are off it answers `blocked` with `why` `refused-commit` as before. A test-branch archive pull
  request that is not open, whose auto-merge is off or unread, or that does not exist still gives
  `blocked`. Before the merge, and in a project without a test branch, nothing changes. No new step
  name, and `deliver-check.mjs` imports no new file.
- Repository: tests in `refused-commit.test.mjs`.
