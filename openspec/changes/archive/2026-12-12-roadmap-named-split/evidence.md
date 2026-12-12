<!-- devkit-stage evidence result=passed attempt=1 commit=962f0d9eba150314b6fe2799b7b9cb9bead95030 -->
Commit: 962f0d9eba150314b6fe2799b7b9cb9bead95030

# Evidence: roadmap-named-split

## Verification

The test runs below were made by the session that holds the machine slot and saved under `proof/`; the verification ran no
test file. It read those files against the code at the commit above, ran `python3 scripts/check.py` again, and compared
`scripts/test-map.json` and the split files with `origin/main` (`5d51b1f9`). The suite runs were made at `d3a28dd9`;
`git diff d3a28dd9 HEAD -- plugins scripts` prints nothing.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.12 own files | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/d ... --concurrency=3`; its 13 `selected` lines are in `proof/gate-own-files.txt`; `suite: 13 files, 814 tests, 814 pass, 0 fail, 84.8s, concurrency 3`, exit 0 |
| 1.13 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/gate-check.txt`, and run again by the verification at the commit above) |

### Whole suite (task 1.10, not a gate row)

Both runs are on the fake git, after the merge of `origin/main`, concurrency 10.

| Run | `suite:` line | Proof |
|---|---|---|
| default environment, no `TMPDIR` override | `suite: 108 files, 6192 tests, 6188 pass, 0 fail, 635.8s, concurrency 10`, exit 0 | `proof/whole-suite-default-env.txt` |
| from a Claude Code session with its settings left set | `suite: 108 files, 6192 tests, 6188 pass, 0 fail, 582.8s, concurrency 10`, exit 0 | `proof/whole-suite-session-env.txt` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | The file is split by topic into several parts; the list of test names before and after is identical | Several parts: six `roadmap-named*.test.mjs` files and `roadmap-named-fixtures.mjs` (15 exports) are on disk. Same count: `proof/names-before.txt` and `proof/names-after.txt` hold 284 lines each; the part counts 114, 128, 8, 7, 4 and 23 add to 284. Same names: `cmp` of the two files run by the verification exits 0 (`proof/same-test-names.txt`). The names come from runs made before the base merge; the merge changed no line of the old file and no part changed after it. Against the old file at `origin/main`, the only non-blank lines not found in the new files are 6 import lines and header or `Layer:` comment lines, whose text changed with the imports and the suite names (`proof/moved-lines.txt`: 1456 of 1456 lines matched, 2 new heading lines) | pass |
| AC-2 | Each part runs in under 120 s alone at a load below the core count (14), with time and load pairs saved | `proof/parts-alone.txt`, one run per part, one-minute load before and after: `roadmap-named` 9.9 s (6.47, 6.24); `-command` 21.9 s (6.24, 6.35); `-status` 10.2 s (6.35, 6.31); `-status-runs` 36.4 s (6.31, 6.54); `-status-conducted` 21.1 s (6.54, 5.91); `-readers` 12.5 s (5.91, 6.53). Each run exits 0 with 0 fail. For reference, the unsplit file took 116.2 s at load 9.20 (`proof/base-alone.txt`) | pass |
| AC-3 | Every part appears in `scripts/test-map.json`, none in `slow`, and each `direct` entry lists exactly the parts written for its script | The verification read the map at `origin/main` and at this commit. Every part appears: all six are in the `files` lists. None in `slow`: `slow` goes from 57 to 56 entries and holds no `roadmap-named` file. `direct`, parts per entry: `change-loop.mjs` `roadmap-named`, `-command`, `-readers`; `deliver-check.mjs` `-readers`; `delivery-row.mjs` none; `guard.mjs` `roadmap-named`, `-readers`; `roadmap-loop.mjs` `roadmap-named`, `-command`, `-status`, `-status-runs`, `-status-conducted`; `run-file.mjs` `roadmap-named`, `-readers`; `status-line.mjs` `roadmap-named`. These match H-5. Test `roadmap-named-split AC-3 AC-4 the map places each part ...` is green (`proof/green-pin.txt`) | pass |
| AC-4 | The pin `test-map-named-roadmaps AC-3` is replaced by a pin of the new shape that tests the kept entries of each narrowed entry; the plan names the old invariant and its successor | Old pin gone: `grep -c "test-map-named-roadmaps AC-3"` on `test-suite.test.mjs` prints 0. New shape: two `roadmap-named-split` tests, the second of which, for each narrowed `files` and `direct` entry, removes each kept part and adds each left-out part and expects exactly one problem. Kept entries: red before the map edit (`proof/red-pin.txt`, 1 pass, 1 fail, exit 1), green after it and the base merge (`proof/green-pin.txt`, 30 tests, 30 pass, exit 0). Plan text: `tasks.md` H-6 names the old invariant and the successor of each clause, and the parts of it that have none | pass |

### Notes

- The list sizes in `tasks.md` H-5 are those of the plan base. After the base merge they read, from `origin/main` to
  this commit: `files` of `deliver-check.mjs` 66 to 67, of `delivery-row.mjs` 39 to 38; `direct` of `deliver-check.mjs`
  17 to 18. The placement decisions are unchanged.
- The part times in AC-2 were measured before the base merge.
