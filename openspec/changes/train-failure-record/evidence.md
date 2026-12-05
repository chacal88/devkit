<!-- devkit-stage evidence result=passed attempt=2 commit=22689593f54c2bde41265d60d3947e60d2e758ed -->
Commit: 22689593f54c2bde41265d60d3947e60d2e758ed

# Evidence

Change: `train-failure-record`. Verified on branch `train-failure-record` at the commit above, with a clean tree before
this file was written. The last commit that changes a path outside `openspec/` comes before `1a2d7ef1`
(`git diff 7328224c HEAD -- . ':!openspec'` lists nothing), and `git merge-base --is-ancestor origin/main HEAD` exits 0
(no fetch in this verification).

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 phase 1 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run, exit 0 for the `&&` chain; its 11 `selected` lines are in `proof/gate-phase-1.txt`; `suite: 11 files, 759 tests, 759 pass, 0 fail, 178.5s, concurrency 6` |
| 2.5 phase 2 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run; its 11 `selected` lines are in `proof/gate-phase-2.txt`; `suite: 11 files, 765 tests, 765 pass, 0 fail, 197.8s, concurrency 6` |
| 3.13 phase 3 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run (the rerun, see the notes); its 32 `selected` lines are in `proof/gate-phase-3.txt`; `suite: 32 files, 2936 tests, 2936 pass, 0 fail, 488.9s, concurrency 6` |
| 4.8 phase 4 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run; its 45 `selected` lines are in `proof/gate-phase-4.txt`; `suite: 45 files, 3860 tests, 3860 pass, 0 fail, 567.2s, concurrency 6` |
| 5.9 evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: recorded run at `7328224c`, with `--concurrency=3`, after the base merge `b9ebc867`; its 65 `selected` lines are in `proof/gate-evidence.txt`; `suite: 65 files, 4657 tests, 4657 pass, 0 fail, 1090.3s, concurrency 3`; exit 0 |
| repository check, every phase gate and the evidence gate | `python3 scripts/check.py` | train: proven by the train record |
| 5.1 whole suite, default environment | `node scripts/test-suite.mjs` | pass: recorded run at `b9ebc867`, `TMPDIR=/var/tmp`, `--concurrency=3`; `suite: 82 files, 5112 tests, 5108 pass, 0 fail, 1158.8s, concurrency 3`; exit 0; 82 per-file `pass` lines; `proof/whole-suite-default.txt` |
| 5.1 whole suite, from a Claude Code session with the report variable set | `node scripts/test-suite.mjs` | pass: recorded run at `b9ebc867`, `--concurrency=3`; `suite: 82 files, 5112 tests, 5108 pass, 0 fail, 1143.7s, concurrency 3`; exit 0; the report folder holds one report, `{"version":1,"tests":[],"taps":[]}`; `proof/whole-suite-session.txt` |
| 5.3 change validation | `openspec validate train-failure-record --type change --strict` | pass: `Change 'train-failure-record' is valid`, exit 0 (`proof/validate.txt`, and run again in this verification) |
| 5.3 marketplace validation | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/validate.txt`; not run again) |
| catalog, run in this verification | `python3 scripts/gen-catalog.py --check` | pass: exit 0 |
| CompozyOS agents, run in this verification | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `result: passed`, exit 0; `head` `5840ee7a19a3ffda61fa6a7b91f33298c040456e`; `numbered` `docs/adr/train-failure-record.md` to `docs/adr/0047-train-failure-record.md`; the `selected` lines and the `suite:` line in `proof/train-head.txt` (base dbc861cfe0a4815949fd3c5b9d3a77c6d7c2f853, branch 1a2d7ef1d5a8edb16388e182c9f2b1ca24c3c471) |

Notes on the gate runs:

- Except for the rows marked "run in this verification", the gate rows record the conducting session's runs, read here
  from the files under `proof/`. No selective gate and no whole suite was run again in this verification.
- `scripts/check.py` is a part of the train's command (`devkit.delivery.train` on the base), so its row is the train's.
  The saved gate files also show its `all checks passed`.
- The conducting session reports that the gates ran with `TMPDIR=/var/tmp`. `proof/gate-evidence.txt` and the two
  whole-suite files state their environment. The files of phases 1 and 2 hold no `TMPDIR` line, so it cannot be read
  from them; the outputs of phases 3 and 4 show run roots under `/var/tmp/`.
- Phase 3, first run, with `TMPDIR=/var/tmp/devkit-suite`: `proof/gate-phase-3-first-red.txt` holds its excerpt, with 32
  selected lines counted in one line, two failing `train-failure-record AC-9` tests of `test-suite.test.mjs` and
  `suite: 32 files, 2936 tests, 2934 pass, 2 fail, 482.2s, concurrency 6`. `proof/gate-phase-3.txt` is the rerun. The
  cause, as the conducting session reports it, is that the inner runner fell back to `/tmp`, whose user quota is full on
  this host (write error -122); the excerpt does not show that error, and this verification did not reproduce it.
- The files of the phase gates name no commit; each was committed with its phase (`63d83c55`, `c9f01c0d`, `51aaf1fc`,
  `d6ce1a72`).
- The 4 skipped tests of the whole-suite runs are the four `compozy-loops ... compozy loop validate accepts the raw
  template` tests (`compozy is not on PATH`).
- Task 5.1's session run: the file's header says the session sets `CLAUDECODE` and holds no `DEVKIT_*` or
  `CLAUDE_PLUGIN_OPTION_*` variable of its own, so no such setting of its own was there to be left set; the one set was
  `DEVKIT_TRAIN_REPORT_DIR`.
- Train head: written from `proof/train-head-run.txt` (`result` `passed`, `exit` 0, `conflicts` empty, `removed` true).
  `proof/train-head.txt` holds 65 `selected` lines and `suite: 65 files, 4657 tests, 4657 pass, 0 fail, 724.1s,
  concurrency 6`.

### Time of `delivery-train-depart.test.mjs` (tasks 3.9, 5.6, 5.7)

The two readings task 5.6 names are under 160 s: 101.6 s alone (`proof/depart-time.txt`; 46 tests, load before 0.96) and
129.4 s inside the evidence gate (`--concurrency=3`, `proof/gate-evidence.txt`). No split, so task 5.7 does not apply
and there is no `proof/test-tmp.txt`.

Note on test file times, against the "about 180 s" of `CONTRIBUTING.md`:

| File | Alone | Inside the train head run (concurrency 6, `proof/train-head.txt`) |
| --- | --- | --- |
| `delivery-train-after.test.mjs` | 139.6 s (`proof/alone-4-delivery-train-after.test.mjs.txt`) | 245.0 s |
| `delivery-train-depart.test.mjs` | 101.6 s (`proof/depart-time.txt`) | 186.9 s |

Both are under 180 s alone and over it in the train head run, for the human to weigh. Other saved runs:
`delivery-train-depart.test.mjs` reads 177.3 s in `proof/gate-phase-3.txt`, 183.9 s in `proof/gate-phase-4.txt`, and
124.4 s and 125.5 s in the whole-suite runs (concurrency 3); `delivery-train-after.test.mjs` reads 166.9 s in the
evidence gate and 244.4 s in `proof/gate-phase-4.txt`.

### Acceptance

Run in this verification at the commit above, with `TMPDIR=/var/tmp`: `node scripts/test-suite.mjs
--test-name-pattern="^train-failure-record"` over `test-suite.test.mjs`, `delivery-train-depart.test.mjs`,
`delivery-train-after.test.mjs` and `delivery-train-archives.test.mjs` (`suite: 4 files, 57 tests, 57 pass, 0 fail,
55.8s, concurrency 6`, exit 0), and the three changed landed tests (T-14, T-27, T-28) by their name patterns over
`delivery-train-depart.test.mjs` and `delivery-train-after.test.mjs` (`suite: 2 files, 3 tests, 3 pass, 0 fail, 2.2s,
concurrency 6`, exit 0). The 60 test names of `proof/mutations.md` each appear as passing in these two runs.

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | A red departure's record names, for the change taken off, the file, name and error of each failing test of the smallest red prefix's run | The `AC-1` tests passed here (record names the failing tests; the smallest red prefix's run; held entry beside a red leaver; `findCulprit` keeps that run). `proof/real-run-departure.md` (a), (b), (k): the record's `Failure of` section for `beta` lists the file, `test:` name and error | pass |
| AC-2 | The same departure keeps each failing file's TAP under `openspec/trains/<n>/`, committed with the record, which names each file | The `AC-1 AC-2` test passed here. `proof/real-run-departure.md` (a), with `*.tap` ignored by `.gitignore`: `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap` is on `train/1` in the record's commit and named under `TAP files` | pass |
| AC-3 | An emptied train keeps the same names, errors and TAP files beside its record under the git common dir, with no commit and the root status unchanged | The seven `AC-3` tests passed here. `proof/real-run-departure.md` (c): result `empty`, `.git/devkit-trains/1.md` and two TAP files in `devkit-trains/1/`, root status the same before and after; (d) held entries only: stale folder removed, none made; (e) drafts only: `nothing`, the planted folder untouched | pass |
| AC-4 | A `base-red` departure writes such a record outside the checkout, its reply names it, no train departs and no change is taken off | The three `AC-4` tests and the changed T-14 passed here. `proof/real-run-departure.md` (f) and (g): result `base-red`, exit 2, the reply names `.git/devkit-trains/1.md`, the record holds `Failure of the base` and the base's TAP file only, root status unchanged | pass |
| AC-5 | A red `depart --update` rewrites and commits the record with the names and errors, and commits the TAP files | The two `AC-5` tests, `D-8 green` and `D-9 bound` passed here. `proof/real-run-departure.md` (i): `Failure of run 5 after merging main` with `run-5__plugins.x.hooks.x.test.mjs.tap` committed, the earlier details and the held row kept; (j) a green update keeps them | pass |
| AC-6 | `deliver-check --ci` on a train accepts commits under its own `openspec/trains/<n>/` and refuses another train's folder | The seven `AC-6` tests, `D-11`, the three `D-15` tests, T-27 and T-28 passed here. `proof/real-run-ci.md`, five cases: (a) the record's commit passes (exit 0); (b) `openspec/trains/0/x.tap`, (c) `openspec/trains/1x/x.tap` and (d) `openspec/trains/1.md.bak` exit 1 naming commit and path; (e) the red update exits 1 only with `the train record did not pass (result failed)` | pass |
| AC-7 | Past each limit the record says what was left out | The five `AC-7` tests (error lines, tests named, TAP bytes, TAP files, 40000 characters) and `D-5 D-9` and `D-9 bound` passed here | pass |
| AC-8 | A suite command that writes no report leaves the record as today and the result unchanged | The four `AC-8` tests passed here. `proof/real-run-departure.md` (h): result `passed`, the red leaver's section holds the output tail only, no `openspec/trains/1/` folder | pass |
| AC-9 | The runner writes the report only when `DEVKIT_TRAIN_REPORT_DIR` is set, and its test files do not inherit it | The `AC-9` tests and `D-3` passed here. `proof/report-run.txt` (second run), eight cases: (a) a failing nested test, (b) a load error, (c) a left file, (d) a green run, (e) `--own-files` selecting nothing (`selected no test file: 1 own files, none maps to a test`, exit 0, the empty report), (f) the variable unset in the test file, (g) a missing folder (`report: ENOENT` line), (h) no report without the variable | pass |
| AC-10 | A test shows a red departure whose record names the failing tests and keeps their files' TAP | `train-failure-record AC-10 a departure on devkit's own runner names the failing test and keeps its file's TAP` passed here. `proof/real-run-departure.md` (k) shows the same with a copy of the runner | pass |

### Real runs and mutation proofs

- `proof/real-run-departure.md`: 11 cases, (a) to (k), run at `029e5c1c` plus the then uncommitted work of phase 3; its
  defect table reads none, with two readings it names as not defects of this change.
- `proof/real-run-ci.md`: 5 cases, (a) to (e), run at `51aaf1fc` plus the then uncommitted work of phase 4.
- `proof/report-run.txt`: 8 cases, (a) to (h), all of the second run, at `22689593`. One reading: with the report
  variable set, Node prints one `MaxListenersExceededWarning` per file; no result and no exit code changes. Counted
  here: 82 lines naming it in `proof/whole-suite-session.txt` (variable set), 0 in `proof/whole-suite-default.txt`. Left
  as it is and named to the review.
- `proof/mutations.md`: 60 rows, 60 distinct test names. Read here by script: every row has a failing `suite:` line with
  at least 1 fail and a passing one with 0 fail. The mutations were not applied again.

### Findings

- Closed: in the first run of `proof/report-run.txt`, case (e) selected the whole suite instead of nothing (its scratch
  map covered no entry for the changed path). The file was run again; every section is of the second run, (e) selects no
  test file, and its `Reading` section says so. A run of this verification on a local clone of `22689593`, before that
  rerun, printed the same line, exit 0 and the empty report. No open finding.
