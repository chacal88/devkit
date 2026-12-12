# Release note

packs: []

## check.py refuses a dashed home folder name, and the archive writes $HOME

- Repository: every dashed Claude project-folder name of a home path (`-Users-<name>`,
  `-home-<name>`) written in a file under `openspec/changes/archive/` now reads `$HOME`, an `ls -l`
  owner or group column holding the owner's login reads `user`, and two retro lines and one quoted
  search pattern no longer name an account; the rest of each line is unchanged. The home-path check
  of `python3 scripts/check.py` refuses the dashed form too, at a name start or inside another slug,
  with the same report line `<path>:<line>: absolute home path (write $HOME)`; a word such as
  `archive-home-path-scrub`, a flag such as `--home-dir` and `$HOME-repos` pass.
  `plugins/openspec/hooks/check-home-path.test.mjs` pins each boundary, and `CONTRIBUTING.md` states
  the rule. No pack changes.
