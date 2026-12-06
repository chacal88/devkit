<!-- devkit-stage evidence result=passed attempt=2 commit=5048b09afb3b6082cbd14ce50dc3cbf5e7bb7421 -->
Commit: 5048b09afb3b6082cbd14ce50dc3cbf5e7bb7421

# Evidence

Change: `roadmap-named-nits` (devkit-lite). Verified at `5048b09a`, the merge of `origin/main`
(`32566282`) into the branch. The code commit is `d3152582`. `git diff --name-only d3152582 HEAD -- plugins scripts docs/openspec-flow.md`
prints nothing: no file of code, scripts or the flow page differs from the code commit, so the proofs
recorded at the code commit (the red run, the alone runs, the mutations, the message tables) hold at
this head. The proof files named below are under `openspec/changes/roadmap-named-nits/proof/` and were
read to confirm each claim.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate (1.12) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` | pass: at `5048b09a`, `proof/gate-own-files-after-merge.txt` holds 72 `selected` lines (identical to the 72 of `proof/gate-own-files.txt` at the code commit, same checksum) and no `selected the whole suite` line; `suite: 72 files, 4708 tests, 4708 pass, 0 fail, 1256.5s, concurrency 10`, exit 0 |
| evidence gate (1.12) | `python3 scripts/check.py` | pass: `all checks passed` (`check exit 0`) in `proof/gate-own-files-after-merge.txt`; run again at HEAD: `all checks passed`, exit 0 |
| catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0 at `5048b09a` |
| agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 at `5048b09a` |
| openspec | `openspec validate roadmap-named-nits --type change --strict` | pass: `Change 'roadmap-named-nits' is valid`, exit 0 at `5048b09a` |
| plugin | `claude plugin validate .` | pass: `Validation passed with warnings`, exit 0 at `5048b09a`; the one warning is the known `plugins[5]` `types` field (panel) |
| base join (1.1) | `git merge-base --is-ancestor origin/main HEAD` | pass: exit 0 at `5048b09a` (local `origin/main` `32566282`, no fetch made) |

The earlier own-files run at the code commit (`proof/gate-own-files.txt`: `suite: 72 files, 4708 tests,
4708 pass, 0 fail, 494.7s`, exit 0, `all checks passed`) is kept as the proof of that commit. No suite
file and no whole-suite run was made by this verification.

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | A line whose `after:` list holds a malformed token (`Alpha/x`) is reported with `after-malformed` and stays blocked; a line with only well-formed tokens never gets that key | Red run before the code (`proof/red.txt`): 11 tests, 3 pass, 8 fail. `roadmap-named.test.mjs` alone (`proof/roadmap-named-alone.txt`): `suite: 1 files, 283 tests, 283 pass, 0 fail`, which holds N1 to N9. Message tables (`proof/message-tables.txt`): `change-loop-next` and `project-loop-rounds`, `138 tests, 138 pass`. Mutation M-AC1 on `guard.mjs` (`proof/mutations.txt`): `9 tests, 6 pass, 3 fail`, the three failing are N4, N6, N7 as expected, file restored (sha256 MATCH). The own-files gate at the merge head selects and passes the same tests | pass |
| AC-2 | `stateEntries` reads each run file once per call whatever the number of ids; the entries are the same as before | R1 (counts exactly 1 and 1, entries equal to the base's) and R2 (`RUN.runIndexOf`) are in the 283 passing tests of `proof/roadmap-named-alone.txt`; the red run had R1 failing on the counts and R2 failing on `RUN.runIndexOf` not a function. Mutation M-AC2 on `change-loop.mjs` (`proof/mutations.txt`): `2 tests, 1 pass, 1 fail`, R1 fails on the counts and R2 passes, file restored (MATCH) | pass |
| AC-3 | The reworded D-13 and D-14 pins pass on today's text, name their invariant in `tasks.md`, and each group goes red under one mutation of its invariant | `guard.test.mjs` alone on today's text (`proof/guard-alone.txt`): `suite: 1 files, 213 tests, 213 pass, 0 fail`. `tasks.md` H-6 names an invariant per row (D13-1 to D13-3, D14-1 to D14-4). `proof/mutations.txt`: the seven mutations G13-1, G13-2, G13-3, G14-1, G14-2, G14-3, G14-4 each end `7 tests, 6 pass, 1 fail`, exit 1, with the expected pin red and the file restored (MATCH); the two rewords C13 (`templates/config.yaml`) and C14 (`devkit/SKILL.md`) end `7 tests, 7 pass, 0 fail`, exit 0, so a reword stays green | pass |
| AC-4 | `DEFAULT_RUN_FILE` is derived from `emptyRun()`; the default-run AC-14 assertion still holds | The AC-14 test `AC-14 a default run prints, returns and writes what it did before this change` is in the 283 passing tests of `proof/roadmap-named-alone.txt`. Mutation M-AC4 (`places: 2` to `places: 3` in `DEFAULT_RUN_FILE`, `proof/mutations.txt`): `1 tests, 0 pass, 1 fail`, the assertion shows `places` 2 against 3, file restored (MATCH) | pass |
| AC-5 | No other behaviour changes | `git diff --stat d3152582~1 d3152582` names 7 files: `docs/openspec-flow.md`, `change-loop.mjs`, `guard.mjs`, `guard.test.mjs`, `roadmap-named.test.mjs`, `run-file.mjs`, `scripts/test-map.json`; `git diff --stat d3152582~1 d3152582 -- plugins/openspec/hooks/roadmap-loop.mjs docs/adr` is empty. The own-files gate passes 4708 of 4708 at the merge head | pass |

## Defects

None. The base join defect of attempt 1 is closed: the branch merged `origin/main` (`32566282`) and
`git merge-base --is-ancestor origin/main HEAD` exits 0.
