<!-- devkit-stage evidence result=passed attempt=1 commit=6ecba8f7e3edbacaf185ade67a4b836dcfa0831d -->
Commit: 6ecba8f7e3edbacaf185ade67a4b836dcfa0831d

# Evidence: run-gate-saves-output

## Verification

This stage ran no test: the machine slot was the conducting session's. The test and gate runs below are the
ones it recorded under `proof/`. Gate 1.7 ran at `bff4e397` and gate 2.4 at `593bae36`; no file under
`plugins/` or `scripts/` differs between `2beb9280` (the product code and its tests) and the commit above.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 | `node scripts/test-suite.mjs --own-files` | pass: run by this worktree's `run-gate` with `env TMPDIR=/var/tmp/d DEVKIT_TEST_CONCURRENCY=3`; `suite: 61 files, 3776 tests, 3776 pass, 0 fail, 1069.0s, concurrency 3`, exit 0; the 61 `selected` lines are in `proof/gate-1.7.txt`, written by that run |
| 2.4 | `python3 scripts/check.py` | pass: run by this worktree's `run-gate` with `env TMPDIR=/var/tmp/d DEVKIT_TEST_CONCURRENCY=3`; `proof/gate-2.4.txt` holds its header and `# exit 0` and no other line; run again by this stage at `6ecba8f7`, `all checks passed`, exit 0. The train command also has this part; the row records the run the change made |

### Test runs of tasks 1.2, 1.4 and 1.5

| Task | What ran | Result |
|---|---|---|
| 1.2 | The 16 new tests at the base code (`ffaba184`), `proof/red-base.txt` | pass: red on the base as the plan expects: `ℹ tests 16`, `ℹ pass 1`, `ℹ fail 15`, exit 1, the 15 failing names listed; the one passing test is the guard "a refused run-gate writes no proof file" |
| 1.4 | The 16 new tests on the change's code (`2beb9280`), `proof/green-new.txt` | pass: `ℹ tests 16`, `ℹ pass 16`, `ℹ fail 0`, `suite: 1 files, 16 tests, 16 pass, 0 fail, 16.6s, concurrency 3`, exit 0 |
| 1.5 | Mutations M1 to M6, one at a time, `proof/mutations.txt` | pass: each mutation red on its named tests as the plan expects: M1 3 fail (P1, P3, H1), M2 2 (P7, H1), M3 2 (P8, H4), M4 2 (P8, H4; the plan allows P8), M5 1 (H5 only, as the plan states after its correction), M6 1 (P9); each run `ℹ tests 16`, exit 1 |

The conducting session also reports that the whole test file `change-loop-compozy-record.test.mjs` ran green
on the final code, `suite: 1 files, 61 tests, 61 pass, 0 fail, 129.4s, concurrency 3`. No proof file holds
that run.

### Checks of tasks 2.1 to 2.3, run again by this stage at `6ecba8f7`

| Task | What ran | Result |
|---|---|---|
| 2.1 | Reading `proof/gate-1.7.txt` | pass: first line names the command at `bff4e397`, an ancestor of HEAD; last line `# exit 0`; 0 lines other than `#`, `selected ` and `suite: `; 1 `suite:` line; 61 `selected` lines, the number of files that line counts; 0 lines with a home or temporary path |
| 2.2 | `git diff --name-only origin/main`, `git status`, the scope greps | pass: only `change-loop.mjs`, its record test and the change folder; no diff under `scripts/`, `plugins/compozy/`, `CLAUDE.md`, `openspec/standing-answers.md`, `openspec/specs/` or `docs/`; 0 `MESSAGES` lines changed; no home path in the change folder |
| 2.3 | `openspec validate run-gate-saves-output --type change --strict` | pass: `Change 'run-gate-saves-output' is valid` |

### Acceptance criteria

P1 to P10 run `run-gate` on a fixture and H1 to H6 call the exported helpers, as the test table of
`tasks.md` numbers them. All are in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, green in
`proof/green-new.txt`; the same file is among those selected by `proof/gate-1.7.txt`.

| AC | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | A green gate's `proof/gate-<task>.txt` holds, per part in order, the header, the `selected` and `suite:` lines and `# exit 0`, and nothing else | P1 compares the whole text for two parts that also print other lines on both streams, with the green reply and the tick; P2 covers a part with neither line; M1 turns P1 red. Real runs by the changed `run-gate`: `proof/gate-1.7.txt` (header, 61 `selected`, 1 `suite:`, `# exit 0`) and `proof/gate-2.4.txt` (header and `# exit 0`) | pass |
| AC-2 | A red gate's file holds the parts up to the red one with its exit code; no later part, no tick, the JSON body as before | P3 (red at a middle part, exit 3: whole file text, no `sh b.sh` line, `tasks.md` unchanged, whole reply object); P4 (red at the first part, `# exit 1`); P5 (a part ended by a signal, `# exit SIGTERM`) | pass |
| AC-3 | A second run of the same task leaves only its own content | P6 runs the task red then green and compares the whole file with the second run's lines | pass |
| AC-4 | `selected` and `suite:` lines between `=== <file>` and `=== <file>: <status>` are not in the file | P7 prints both kinds inside a block, with another file's closing line that does not close it, and a line after the block that is kept; H1 also covers a block that never closes; M2 turns P7 and H1 red | pass |
| AC-5 | A root path is written relative; a `selected` or `suite:` line with a home or temporary path outside the root is not written; no such absolute path in the file | Root path as the run sees it, in a `selected` and a `suite:` line: P8 and H3. Real path of the root: H3 (two forms) and H5 (`pathForms` through a symbolic link), M5 turns H5 red. Home path: P8 (a `selected` line), H3, H4; M3 red. Temporary path: P8 (a `suite:` line), H3, H4; M4 red. No absolute path: P8 asserts it, and `proof/gate-1.7.txt` has 0 matches | pass |

### Workflow follow-up

The Workflow follow-up of `tasks.md` holds no CI-only criterion.
