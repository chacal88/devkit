<!-- devkit-stage evidence result=pending attempt=1 commit=6b7be273f6449c1a7e0e64bd3a512e9070509386 -->
Commit: 6b7be273f6449c1a7e0e64bd3a512e9070509386

# Evidence

Change: `fake-gh-writes-whole`. Partial file: only the rows that need no new run are written; rows marked `pending` wait for a run the avel slot has not granted yet. Nothing here is a pass until its run exists.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.1 red | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` (before the helper) | fail as intended: AC-4, AC-3 and AC-1 cases red, the AC-2 case green; `suite: 1 files, 4 tests, 1 pass, 3 fail, 0.7s, concurrency 3`; `proof/red-fixture-scripts.txt` (no `.load` file for this run) |
| 1.5 green | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs plugins/openspec/hooks/compozy-driver.test.mjs` | pass: `pass 4.4s compozy-driver`, `pass 1.5s fixture-scripts`; `suite: 2 files, 41 tests, 41 pass, 0 fail, 4.4s, concurrency 3`; `proof/green-fixture-scripts.txt`; load before 1.04 1.45 1.83 (`proof/green-fixture-scripts.load`) |
| 1.6 AC-5 named suites | `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs plugins/openspec/hooks/compozy-driver.test.mjs` | pass: each of the five files `pass` (105.2s, 95.2s, 57.5s, 6.9s, 65.9s); `suite: 5 files, 326 tests, 326 pass, 0 fail, 123.4s, concurrency 3`; `proof/ac5-named-suites.txt`; load before 1.02 1.44 1.82 (`proof/ac5-named-suites.load`) |
| 1.7 phase 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`; 23 `selected` lines (change-state-listing, change-state-since, change-state-stages, compozy-driver, fixture-scripts, git-seam, guard, merge-setup, refused-commit, roadmap-board, roadmap-loop-sessions, roadmap-overlaps, status-line, test-map-skills, test-slots, test-suite, test-tmp, tick-gate, train-head-gate, validate-type, changes-under-way, gh-version, project-settings); every file `pass`; `suite: 23 files, 1376 tests, 1376 pass, 0 fail, 213.5s, concurrency 3`; `selected` lines at the top of `proof/gate-1-own-files-direct.txt`; load before 4.60 2.63 2.21 (`proof/gate-1-own-files-direct.load`) |
| 1.7 phase 1 | `python3 scripts/check.py` | pass: `all checks passed` (run at 6b7be273) |
| 2.1 | `env TMPDIR=/var/tmp/ds DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/fixture-scripts.test.mjs` | pending: real-git run, will be `proof/real-git-fixture-scripts.txt` |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pending: evidence gate, will be `proof/gate-2-own-files.txt` with its `selected` and `suite:` lines |
| 2.2 | `python3 scripts/check.py` | pass: `all checks passed` (run at 6b7be273, read-only) |
| 2.2 | `openspec validate fake-gh-writes-whole --type change --strict` | pass: `Change 'fake-gh-writes-whole' is valid` (run at 6b7be273) |
| 2.3 | `node scripts/test-suite.mjs` (default environment) | pending: will be `proof/gate-whole-default-env.txt` |
| 2.3 | `node scripts/test-suite.mjs` (from a Claude Code session with its `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set) | pending: will be `proof/gate-whole-leaked-env.txt` |

Loads were read from the `.load` files next to each run; all five recorded runs started under a load of 4.6 or less (red run: none recorded).

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | node fake `gh` answers through the whole-write helper | case `fake-gh-writes-whole AC-1` of `fixture-scripts.test.mjs` (200 KiB through a slowly drained pipe, with its code): red in `proof/red-fixture-scripts.txt`, green in `proof/green-fixture-scripts.txt`; `grep -c "writeSync(1," plugins/openspec/hooks/test-fixtures.mjs` prints `1` | pass |
| AC-2 | fake `compozy` (`FAKE`) uses the same helper, answers and codes unchanged | case `fake-gh-writes-whole AC-2` green before and after (red file: green; green file: green); `compozy-driver` suite green in `proof/green-fixture-scripts.txt` | pass |
| AC-3 | `SIM_GH` shares the one helper, no second loop | case `fake-gh-writes-whole AC-3`: red then green; `grep -c "writeSync(1," plugins/openspec/hooks/test-fixtures.mjs` prints `1` | pass |
| AC-4 | a test fails on a stdout write outside the helper; red before, green after | case `fake-gh-writes-whole AC-4`: red in the red file, green in the green file; `grep -n "process.stdout.write" plugins/openspec/hooks/test-fixtures.mjs` prints nothing (not even the `FAKE` line) | pass |
| AC-5 | the suites that use the fakes pass unchanged | `proof/ac5-named-suites.txt` (326 tests, 0 fail) and the phase-1 gate (1376 tests, 0 fail); the final `--own-files` and whole-suite runs are rows 2.2 and 2.3 | pending: the named suites and the direct gate pass; the evidence gate and the whole suite (2.2, 2.3) have not run |
