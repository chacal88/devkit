# Release note

packs: []

## check.py matches a home path in any letter case and only at a path start

- Repository: the home-path check of `python3 scripts/check.py` (files under `openspec/changes/`
  outside `openspec/changes/archive/`) now refuses the forms `/Users/<name>/`, `/home/<name>/` and
  `C:\Users\<name>\` in any letter case (`/users/`, `/HOME/`, a lower-case drive letter), and only at a
  path start: the start of the line, a space, a tab, a quote, a backtick, `=`, a colon or `file://`
  right before the home folder or the drive. A home folder in the middle of a longer path is no longer
  refused. The report line `<path>:<line>: absolute home path (write $HOME)` and the files read are
  unchanged. `plugins/openspec/hooks/check-home-path.test.mjs` pins each spelling, each anchor and
  each mid-path case, and `CONTRIBUTING.md` states the rule. No pack changes.
