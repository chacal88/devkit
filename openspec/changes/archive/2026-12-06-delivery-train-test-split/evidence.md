<!-- devkit-stage evidence result=passed attempt=1 commit=d2aa097e2dcfd838baf08658ec5a8c25cc5f6ad7 -->
Commit: d2aa097e2dcfd838baf08658ec5a8c25cc5f6ad7

# Evidence

Change: `delivery-train-test-split` · Date: 2026-12-06. Base: `bae38cbf` (`git merge-base origin/main HEAD`; no fetch was made).

## Verification

The suite runs below were made by the implementer and the conducting session; this verification ran no suite or test
file. It read every file under `proof/` and re-ran at `d2aa097e` the AC-2 name comparison
(`proof/same-tests.sh`, base `70494e10`) and the AC-5 cross-use check (`proof/cross-use.py`, no output).
`git diff --stat origin/main...HEAD -- plugins scripts` lists 8 files: the five `delivery-train-*` test files,
`delivery-train-fixtures.mjs`, `plugins/openspec/hooks/test-suite.test.mjs` and `scripts/test-map.json`; no product script.
No UI, API or deploy surface is touched.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase gate (task 1.5) | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0 (run with `--concurrency=3`, `env TMPDIR=/var/tmp/ds`); `suite: 17 files, 1578 tests, 1578 pass, 0 fail, 517.1s, concurrency 3`; the 17 `selected` lines are in `proof/gate-1.txt` (the same 17 files as the evidence gate) |
| check (tasks 1.5 and 2.3) | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate (task 2.3) | `node scripts/test-suite.mjs --own-files` | pass: exit 0 (run with `--concurrency=3`, `env TMPDIR=/var/tmp/ds`); `suite: 17 files, 1578 tests, 1578 pass, 0 fail, 343.8s, concurrency 3`; the 17 `selected` lines are in `proof/gate-2.txt`: deliver-check-archive-review-fix.test.mjs, delivery-train-after-citations.test.mjs, delivery-train-after-real-run.test.mjs, delivery-train-after.test.mjs, delivery-train-archives.test.mjs, delivery-train-boarding.test.mjs, delivery-train-depart-failures.test.mjs, delivery-train-depart.test.mjs, delivery-train-next.test.mjs, flow-check.test.mjs, git-seam.test.mjs, guard.test.mjs, roadmap-loop-conductor.test.mjs, roadmap-named.test.mjs, test-map-skills.test.mjs, test-suite.test.mjs, test-tmp.test.mjs |
| evidence gate after the merge of `origin/main` at `4594b23f` (task 2.3) | `node scripts/test-suite.mjs --own-files` | pass: exit 0 (`--concurrency=3`, load 6.73 9.90 8.65 before, 6.54 7.50 8.08 after); `suite: 17 files, 1580 tests, 1580 pass, 0 fail, 488.7s, concurrency 3`; the 17 `selected` lines are in `proof/gate-3-after-merge.txt`, the same 17 files as `proof/gate-2.txt`; the file ends with `all checks passed` (`python3 scripts/check.py`); the `gen-catalog.py --check` green is the coordinator's report, not in the file |

- `python3 scripts/check.py` is a part of `devkit.delivery.train` on `main` (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`) and this change does not edit that key, so the verification did not run it. Both gate proof files end with its output, `all checks passed`.

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `parts-under-the-limit`: every part alone on the fake git takes at most 90 s | Each of the five parts run alone (`proof/parts.txt`, load 1.85 to 2.99 before each run, 3.35 at most after): `delivery-train-after` 48.6 s (34 tests), `delivery-train-after-citations` 57.9 s (87), `delivery-train-after-real-run` 53.8 s (3), `delivery-train-depart` 53.6 s (23), `delivery-train-depart-failures` 63.2 s (26); all pass, largest 63.2 s. The 90 s limit is judged on this quiet run. `proof/parts-loaded.txt` is the first run, at load 7 to 9: 84.7, 86.6, 78.6, 80.5 and 110.7 s; kept for context only, the depart-failures part passing 90 s there under load that was not the plan's | pass |
| AC-2 | `same-tests-per-file`: per original, the sorted test names of its parts equal those of the base, one row each | Row `after`: base `delivery-train-after.test.mjs` 124 names, its three parts 124, sorted names equal. Re-run at `d2aa097e`: same output. Proof: `proof/same-tests.txt`, `proof/same-tests.sh` | pass |
| AC-2 | (second original) | Row `depart`: base `delivery-train-depart.test.mjs` 49 names, its two parts 49, sorted names equal. Re-run at `d2aa097e`: same output. Proof: `proof/same-tests.txt` | pass |
| AC-3 | `map-names-the-parts`: the map and the stem lists name the parts and `--own-files` passes | `scripts/test-map.json` (+73 lines) and `test-suite.test.mjs` (14 lines) are in the diff against `bae38cbf`. The evidence gate `node scripts/test-suite.mjs --own-files` exits 0: 17 files, 1578 tests, 1578 pass, 0 fail, 343.8 s; every part and `delivery-train-fixtures.mjs` appears in the `selected` lines. Proof: `proof/gate-2.txt` | pass |
| AC-4 | `none-past-180`: in one recorded concurrency-6 run of the five parts, none passes 180 s | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=6` on the five parts: after 136.2 s, after-citations 155.0 s, after-real-run 145.0 s, depart 146.0 s, depart-failures 160.5 s; `suite: 5 files, 173 tests, 173 pass, 0 fail, 160.5s, concurrency 6`. Largest 160.5 s, under 180. It was taken under other sessions' load: 7.54 8.38 7.54 before and 12.30 10.64 8.57 after, so the figure is an upper bound for a quiet machine. Proof: `proof/concurrency-6.txt` | pass |
| AC-5 | `no-behaviour-change`: no product script changes; no test renamed, removed or with a changed body | Diff against `bae38cbf`: 8 files under `plugins` and `scripts`, all test files, the fixtures module and the map. Test names equal per original (AC-2). The cross-use check (`proof/cross-use.py`, output `proof/cross-use.txt` empty, re-run at `d2aa097e`: no output) finds no helper defined in one part and used in another. Two whole-suite runs, CONTRIBUTING.md:56 (`delivery-train-fixtures.mjs` is edited): run 1, environment as it is, load before 7.91 9.73 8.39, `suite: 93 files, 5379 tests, 5375 pass, 0 fail, 1220.8s, concurrency 6`, exit 0 (`proof/whole-1.txt`); run 2, the session's `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set, load before 3.85 5.11 6.54, same counts, 1055.4s, exit 0 (`proof/whole-2.txt`). Every file line in both is `pass`. 0 fail; the 4 tests that are not pass are not failures (their skip reason is not in the proof files) | pass |

### Open items

- Merge check after the merge of `origin/main` (`4594b23f`): `merge-check.json` reads `result: green` (merge `4594b23f84bc425d888db82343b7277653a5ef4d`, 2026-12-06T20:04:30Z); reds 0 is the coordinator's report, the file holds no count. The merge brought non-change files (catalog, roles, flow docs); the rows above other than this one were measured at `d2aa097e`, before it.
- The 1220.8 s and 1055.4 s of the two whole runs were taken with the machine loaded by other sessions; they are not timings of the suite.
- `proof/gate-1.txt` records 517.1 s for the phase gate, longer than the evidence gate's 343.8 s for the same 17 files; both ran at concurrency 3 under shared load.
