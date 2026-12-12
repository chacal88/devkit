<!-- devkit-stage evidence result=passed attempt=1 commit=74d1e47067cee64cfdefc9d8bea4e6fc4e6a17e8 -->
Commit: 74d1e47067cee64cfdefc9d8bea4e6fc4e6a17e8

# Evidence

Change: `board-run-index-nits` · Script: `devkit-lite`. Base: `origin/main` `fa8008fd` as held locally (not fetched), equal to the merge base of the branch.

## Verification

The gate ran at `a4fd1512`. `git diff --name-only a4fd1512 HEAD` lists only `proof/1.17-gate.txt` and `tasks.md` of this change, so the product tree at the commit above is the one the gate ran on. It was not run again here. The check and the validation were run again at the commit above.

### Gates

| Gate | Command | Result |
|---|---|---|
| Evidence gate (task 1.17) | `node scripts/test-suite.mjs --own-files` | pass: run at `a4fd1512` with `env TMPDIR=/var/tmp/r` and `--concurrency=3`, exit 0; the 85 `selected` lines are in `proof/1.17-gate.txt`; `suite: 85 files, 5635 tests, 5635 pass, 0 fail, 1576.5s, concurrency 3` |
| Repository check (task 1.15) | `python3 scripts/check.py` | pass: run at `74d1e470`, "all checks passed", exit 0 |
| Plan validation (task 1.16) | `openspec validate board-run-index-nits --type change --strict` | pass: run at `74d1e470`, "Change 'board-run-index-nits' is valid", exit 0 (one INFO line: `skip_specs` set, zero deltas accepted) |

### Acceptance criteria

The test runs named below are in `openspec/changes/board-run-index-nits/proof/`. All tests named are in `plugins/openspec/hooks/roadmap-named-readers.test.mjs`.

| AC | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | `collectRoadmap` with `stages` (and `outside`) reads the run files for the state facts from one `runIndexOf` index; the reads do not grow with the open lines that have an action; `stateFacts` and `outsideFacts` equal today's | `stages`: I1 compares the read counts with one and three open lines and the three `stateFacts` with the facts read without an index; red before the edit (`1.2-red.txt`, 3 tests, 3 fail), green after it (`1.3-green.txt`, 3 pass), red again under mutation M4 on the `stages` loop only (`1.4-m4.txt`). `outside`: I2 does the same for one and three unlisted changes and their `outsideFacts.stateFacts`; red in `1.2-red.txt`, green in `1.3-green.txt`, red under mutation M5 on the `outside` loop only (`1.5-m5.txt`). Both in one call: I3 reads each run file as often as `stages` alone; red in `1.2-red.txt`, green in `1.3-green.txt`. The other keys of `outsideFacts` are pinned by `roadmap-board.test.mjs`, selected by the gate. `1.3-hunks.txt`: the three hunks of `roadmap-loop.mjs` are all in `collectRoadmap` | pass |
| AC-2 | With an index, `runFileOfChange` for an id on a roadmap line and recorded in no run file returns that roadmap's run file and reads no run file | R3 asserts the file and a read count of 0 for both run files; green (`1.8-green.txt`). Returned file: red under mutation M1 (`1.9-m1.txt`). No read: red under mutation M2 (`1.10-m2.txt`). Run 1.8 was made on the branch, not on a checkout of the base; `run-file.mjs` has no diff against `origin/main` | pass |
| AC-3 | For a line with two malformed `after:` tokens the problem names the first | N10 asserts both tokens are kept and the problem carries the first; green (`1.8-green.txt`), red under mutation M3, which makes it name the last (`1.11-m3.txt`). Run 1.8 was made on the branch; `crossProblems` is not edited (the `guard.mjs` diff is comment lines only) | pass |
| AC-4 | The `stateFactsOf` fallback has a one-line comment; the `readRoadmap` header is shorter and keeps its facts | Fallback comment: `1.12-comments.txt`, the `grep -c` of the line prints 1 and `change-loop.mjs` has 1 line added, 0 removed. Header: 3 lines and 428 bytes (`1.12-comments.txt`) against 5 lines and 502 bytes on `origin/main`, counted here. Its facts were searched here with `grep -cF` in the three lines, each found once: rounds and checklist lines; read for the session report only; gates nothing; never written here; unrecognised line skipped; the returned shape; `afterMalformed` tokens as written; null when there is no roadmap | pass |
| AC-5 | No other behaviour changes | The diff of `plugins/` and `scripts/` against `origin/main` holds 4 files: `change-loop.mjs` (one comment line), `guard.mjs` (comment only), `roadmap-loop.mjs` (`collectRoadmap` only), `roadmap-named-readers.test.mjs` (`1.13-scope.txt`, and listed again at the commit above). The touched test file alone: 28 tests, 28 pass (`1.14-file.txt`). The evidence gate: 5635 tests, 0 fail (`1.17-gate.txt`) | pass |

Also checked here: no `indexOnce().slice` and no `afterMalformed.at(-1)` left from the mutations (both counts 0), `index: indexOnce()` appears 2 times, and no home path in the change folder.

Criteria with no proof: none. Defects found: none.
