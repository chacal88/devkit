<!-- devkit-stage evidence result=passed attempt=1 commit=2a9041ea76677f140edb17eb83c773eae1632713 -->
Commit: 2a9041ea76677f140edb17eb83c773eae1632713

# Evidence

Change: `adr-stale-number-lines`. Base: `origin/main` at `4cdd24e1` (not fetched in this verification).

## Verification

The surfaces touched are five records under `docs/adr/` and the change's own files under `openspec/`.
No API, UI, integration or deploy surface changes. No whole-suite run.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| own files | `node scripts/test-suite.mjs --own-files` | pass: selected no test file (12 own files); the run, with `env TMPDIR=/private/var/tmp/devkit-suite` before the command, as a background command with no `whole-suite.lock` present, exited 0 and printed `selected no test file: 12 own files, none maps to a test`; it printed no `suite:` line |
| check | `python3 scripts/check.py` | train: proven by the train record |
| change validation | `openspec validate adr-stale-number-lines --type change --strict` | pass: exit 0, `Change 'adr-stale-number-lines' is valid` (info: `skip_specs` is set, zero deltas accepted) |

### Acceptance criteria

| Id | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The `Number:` item of each of ADRs 0036, 0037, 0038, 0044 and 0045 states its number and how it was given, with a commit that is on `origin/main` and renamed that file | Read the five items: 0036 names the release step of selective-tests-by-map-2, pull request #158, commit `9c290e5a`; 0037 and 0038 the train's join of fast-suite, commit `435e69ed`; 0044 the hand exception, merge commit `0f954e38`; 0045 the train's join of train-draft-boarding, commit `95813ca9`. All 11 commands saved in `proof/number-commits.txt` were run again at this commit; each exited 0 and printed what the file holds: four `ancestor` lines, the cited dates, an `R` line to each numbered name (against the parent tasks.md names), `record train 28`, and #158 `MERGED` with the title of `9c290e5a`'s subject. `grep -l 'Number: none' docs/adr/*.md` printed no file | pass |
| AC-2 | ADR 0044 has one `Number:` item | `grep -c '^- Number:' docs/adr/0044-helper-conductor.md` printed `1` (line 5) | pass |
| AC-3 | No other line of any record under `docs/adr/` changes | `git diff --numstat origin/main -- docs/adr/` printed five files: `2 3` for 0036, 0037, 0038 and 0045, `1 4` for 0044. `git diff -U0 origin/main -- docs/adr/` shows six hunks, each removing and adding only lines of a `Number:` item, and its output is contained verbatim in `proof/adr-diff.txt`. The `git status --short` lines saved in that file date from before the commit; at this commit the worktree was clean before this file was written | pass |
| AC-4 | `python3 scripts/check.py` passes | Run in this verification at this commit: exit 0, `all checks passed` | pass |
