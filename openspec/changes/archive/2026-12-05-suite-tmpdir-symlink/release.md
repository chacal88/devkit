# Release note

packs: []

## A budget test passes under a symbolic-link TMPDIR

- Repository: the case `change-budget AC-1 next at the cap prints the run line and the end line and
  exits 1` of `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` compares the budget file
  the loop reports with the resolved path of the file its fixture made, so the file passes when run
  alone with a `TMPDIR` through a symbolic link (`/var/tmp/...` on macOS) as well as with a resolved one.
  The loop's output does not change. No pack changes.
