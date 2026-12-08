<!-- devkit-stage evidence result=passed attempt=1 commit=97baaa8f4d6435120aeb425d43341508d1c4fc07 -->
Commit: 97baaa8f4d6435120aeb425d43341508d1c4fc07

# Evidence

Change: `adr-stale-number-lines-2`. Base: `origin/main` at `39107512` (not fetched in this verification).

## Verification

The surfaces touched are five records under `docs/adr/` and the change's own files under `openspec/`.
No API, UI, integration or deploy surface changes. No whole-suite run. The edits are committed in
`97baaa8f`; the only uncommitted files are the change's own files under `openspec/`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| own files | `node scripts/test-suite.mjs --own-files` | pass: selected no test file (7 own files); the session ran it under the machine slot and it printed `selected no test file: 7 own files, none maps to a test` (saved in `proof/own-files.txt`); it printed no `suite:` line; not run again in this verification |
| check | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` holds this part; the change does not edit that key). Also run in this verification at this commit: exit 0, `all checks passed` |
| change validation | `openspec validate adr-stale-number-lines-2 --strict` | pass: exit 0, `Change 'adr-stale-number-lines-2' is valid` (info: `skip_specs` is set, zero deltas accepted) |

### Acceptance criteria

| Id | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The `Number:` item of each of the five records states its number and how it was given, with a commit that is on `origin/main` and numbered that file | Read the five items in `proof/adr-diff.txt`: 0049 names the release step of coordination-cleanup, commit `5692fc7e`; 0051, 0053, 0054 and 0055 name the delivery train's join of their change, commits `b0bcf61e`, `98e887b9`, `0b8ad7e3` and `61d38866`. The ancestor, date and rename commands saved in `proof/number-commits.txt` were run again at this commit: `git merge-base --is-ancestor <sha> origin/main` printed `ancestor` for all five; the dates are 2026-12-06 (four) and 2026-12-07 (`61d38866`); each rename check printed an `R` line from the unnumbered name to the numbered one (`R097` 0049, `R098` 0051, `R098` 0053, `R099` 0054, `R097` 0055). `grep -l 'Number: none' docs/adr/*.md` printed no file (exit 1) | pass |
| AC-2 | No other line of any record under `docs/adr/` changes | `git diff --numstat origin/main..HEAD -- docs/adr` printed five files only: `2 2` for 0049, `2 3` for 0051, 0053 and 0055, `2 5` for 0054. `git diff -U0 origin/main..HEAD -- docs/adr/` was compared with the diff saved in `proof/adr-diff.txt` (`diff` printed nothing): five hunks, each removing and adding only the lines of the `Number:` item. `git diff --name-only origin/main..HEAD` lists no file outside those five records except `.openspec.yaml` and `requirements.md` of this change. The `git status --short` lines at the end of `proof/adr-diff.txt` date from before the commit | pass |
| AC-3 | `python3 scripts/check.py` and `openspec validate --strict` pass | `python3 scripts/check.py`: exit 0, `all checks passed`. `openspec validate adr-stale-number-lines-2 --strict`: exit 0, `Change 'adr-stale-number-lines-2' is valid` | pass |
