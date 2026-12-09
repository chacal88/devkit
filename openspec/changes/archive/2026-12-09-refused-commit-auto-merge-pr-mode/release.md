# Release note

packs:
- devkit-openspec: patch

## a refused commit held in pr mode turns off the auto-merge of the change pull request too

- **devkit-openspec**: in `pr` mode without a delivery train, while a commit the `commit-and-pr` agent
  refused is held on the branch `deliver-check` judges, the checker reads the change pull request's
  auto-merge, as it already did in `merge` mode and with a train: open with auto-merge on, it gives
  `disable-auto-merge` with that pull request's number, naming the refused commit, and once it is off it
  answers `blocked` with `why` `refused-commit` as before. With no refused commit held, a `pr`-mode
  change asks GitHub for the same fields as before; `plan` mode, `merge` mode and a train project read
  and answer as before, and the JSON report of a `pr`-mode change gains no field. No new step name, and
  `deliver-check.mjs` imports no new file.
- Repository: tests in `refused-commit.test.mjs` and `change-loop-next.test.mjs`.
