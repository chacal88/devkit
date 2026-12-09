# Release note

packs: []

## check.py refuses a home path in an active change's files

- Repository: `python3 scripts/check.py` reads every file under `openspec/changes/` outside
  `openspec/changes/archive/` and reports each line that holds a home path naming a user (the forms
  `/Users/<name>/`, `/home/<name>/`, `C:\Users\<name>\` and `C:/Users/<name>/`) as
  `<path>:<line>: absolute home path (write $HOME)`, exiting 1; `$HOME`, `~` and a placeholder in
  angle brackets pass. The new suite file `plugins/openspec/hooks/check-home-path.test.mjs` pins it,
  and `scripts/test-map.json` gives `scripts/check.py` a `direct` entry naming that file.
  `CONTRIBUTING.md` states the rule beside the proof-file rule. No pack changes.
