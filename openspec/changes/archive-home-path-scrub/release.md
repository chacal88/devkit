# Release note

packs: []

## check.py reads the archive for home paths, and the archive writes $HOME

- Repository: every home folder followed by a name (`/Users/<name>`, `/home/<name>`) written in a
  file under `openspec/changes/archive/` now reads `$HOME`; the rest of each line is unchanged. The
  home-path check of `python3 scripts/check.py` no longer skips `openspec/changes/archive/`: every
  file under `openspec/changes/` is read, so an archived change, its `retro.md` included, fails the
  check with its path and line when it names a home folder. The report line
  `<path>:<line>: absolute home path (write $HOME)` and the pattern are unchanged.
  `plugins/openspec/hooks/check-home-path.test.mjs` pins each form under the archive, and
  `CONTRIBUTING.md` states the rule. No pack changes.
