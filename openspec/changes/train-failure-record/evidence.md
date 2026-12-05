<!-- devkit-stage evidence result=passed attempt=3 commit=275a6f03a732a65f01c53fb16d54ad8852ae03d1 -->
Commit: 275a6f03a732a65f01c53fb16d54ad8852ae03d1

# Evidence

Change: `train-failure-record`. Verified on branch `train-failure-record` at the commit above, with a clean tree before
this file was rewritten, after review round 1 and its fixes (phase 6). The last commit that changes a path outside
`openspec/` is `27dd3412` (`git diff 27dd3412 HEAD -- . ':!openspec'` lists nothing), and
`git merge-base --is-ancestor origin/main HEAD` exits 0 (no fetch). As `tasks.md` asks ("Evidence of phase 6"), only the
rows whose inputs phase 6 changed are rewritten; the others stand from the verification at `22689593`.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 phase 1 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run, exit 0 for the `&&` chain; its 11 `selected` lines are in `proof/gate-phase-1.txt`; `suite: 11 files, 759 tests, 759 pass, 0 fail, 178.5s, concurrency 6` |
| 2.5 phase 2 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run; its 11 `selected` lines are in `proof/gate-phase-2.txt`; `suite: 11 files, 765 tests, 765 pass, 0 fail, 197.8s, concurrency 6` |
| 3.13 phase 3 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run (the rerun, see the notes); its 32 `selected` lines are in `proof/gate-phase-3.txt`; `suite: 32 files, 2936 tests, 2936 pass, 0 fail, 488.9s, concurrency 6` |
| 4.8 phase 4 gate, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: recorded run; its 45 `selected` lines are in `proof/gate-phase-4.txt`; `suite: 45 files, 3860 tests, 3860 pass, 0 fail, 567.2s, concurrency 6` |
| 6.11 evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: recorded run, after phase 6; its 65 `selected` lines are in `proof/gate-phase-6.txt`; `suite: 65 files, 4679 tests, 4679 pass, 0 fail, 745.6s, concurrency 6` |
| repository check, every phase gate and the evidence gate | `python3 scripts/check.py` | train: proven by the train record |
| 5.1 whole suite, default environment | `node scripts/test-suite.mjs` | pass: recorded run at `b9ebc867`, `TMPDIR=/var/tmp`, `--concurrency=3`; `suite: 82 files, 5112 tests, 5108 pass, 0 fail, 1158.8s, concurrency 3`; exit 0; 82 per-file `pass` lines; `proof/whole-suite-default.txt` |
| 5.1 whole suite, from a Claude Code session with the report variable set | `node scripts/test-suite.mjs` | pass: recorded run at `b9ebc867`, `--concurrency=3`; `suite: 82 files, 5112 tests, 5108 pass, 0 fail, 1143.7s, concurrency 3`; exit 0; the report folder holds one report, `{"version":1,"tests":[],"taps":[]}`; `proof/whole-suite-session.txt` |
| 5.3 change validation | `openspec validate train-failure-record --type change --strict` | pass: run in this verification at `275a6f03`: `Change 'train-failure-record' is valid`, exit 0 |
| 5.3 marketplace validation | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/validate.txt`; not run again) |
| catalog, run at `22689593` | `python3 scripts/gen-catalog.py --check` | pass: exit 0 |
| CompozyOS agents, run at `22689593` | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `result: passed`, exit 0; `head` `590a7b879cc4bcfb8d3a33f003b19846c7dcd697`; `numbered` `docs/adr/0047-train-failure-record.md` to `docs/adr/0047-train-failure-record.md`; the `selected` lines and the `suite:` line in `proof/train-head.txt` (base dbc861cfe0a4815949fd3c5b9d3a77c6d7c2f853, branch 27dd34124154176efc8987b7c6540d4e33707a38) |

Notes on the gate runs:

- Except for the rows that say a command was run in a verification or at `22689593`, the gate rows record the conducting
  session's runs, read from the files under `proof/`. No selective gate, whole suite or train head was run by the
  verifier.
- `scripts/check.py` is a part of the train's command (`devkit.delivery.train` on the base), so its row is the train's.
  The saved gate files, `proof/gate-phase-6.txt` included, also show its `all checks passed`, and it printed the same
  with exit 0 in this verification.
- The conducting session reports that the gates of phases 1 to 5 ran with `TMPDIR=/var/tmp`. `proof/gate-evidence.txt` and the two
  whole-suite files state their environment. The files of phases 1 and 2 hold no `TMPDIR` line, so it cannot be read
  from them; the outputs of phases 3 and 4 show run roots under `/var/tmp/`.
- Phase 3, first run, with `TMPDIR=/var/tmp/devkit-suite`: `proof/gate-phase-3-first-red.txt` holds its excerpt, with 32
  selected lines counted in one line, two failing `train-failure-record AC-9` tests of `test-suite.test.mjs` and
  `suite: 32 files, 2936 tests, 2934 pass, 2 fail, 482.2s, concurrency 6`. `proof/gate-phase-3.txt` is the rerun. The
  cause, as the conducting session reports it, is that the inner runner fell back to `/tmp`, whose user quota is full on
  this host (write error -122); the excerpt does not show that error, and this verification did not reproduce it.
- The files of the phase gates name no commit; each was committed with its phase (`63d83c55`, `c9f01c0d`, `51aaf1fc`,
  `d6ce1a72`). `proof/gate-phase-6.txt` states no commit, command, `TMPDIR` or exit line either: it was committed in
  `275a6f03`, after `27dd3412`; its end reads the `suite:` line above and `all checks passed`, and its output shows a run
  root under `/var/tmp/`.
- The two whole-suite rows are of `b9ebc867`, before phase 6, which edits `train-loop.mjs`,
  `scripts/test-suite-failed.mjs`, four test files and two documents, and neither `scripts/test-suite.mjs` nor a
  fixtures module; `tasks.md` plans no new whole-suite run.
- The 4 skipped tests of the whole-suite runs are the four `compozy-loops ... compozy loop validate accepts the raw
  template` tests (`compozy is not on PATH`).
- Task 5.1's session run: the file's header says the session sets `CLAUDECODE` and holds no `DEVKIT_*` or
  `CLAUDE_PLUGIN_OPTION_*` variable of its own, so no such setting of its own was there to be left set; the one set was
  `DEVKIT_TRAIN_REPORT_DIR`.
- Train head: run again after phase 6 (task 6.10) and written from `proof/train-head-run.txt` (`result` `passed`,
  `exit` 0, `conflicts` empty, `removed` true). `proof/train-head.txt` holds 65 `selected` lines and
  `suite: 65 files, 4679 tests, 4679 pass, 0 fail, 739.4s, concurrency 6`.

### Time of `delivery-train-depart.test.mjs` (tasks 3.9, 5.6, 5.7)

The two readings task 5.6 names are under 160 s: 101.6 s alone (`proof/depart-time.txt`; 46 tests, load before 0.96) and
129.4 s inside the evidence gate (`--concurrency=3`, `proof/gate-evidence.txt`). No split, so task 5.7 does not apply
and there is no `proof/test-tmp.txt`.

Note on test file times after phase 6, against the "about 180 s" of `CONTRIBUTING.md` (the readings above are those
task 5.6 decided on, before phase 6):

| File | Alone | Phase 6 gate (concurrency 6) | Train head run (concurrency 6) |
| --- | --- | --- | --- |
| `delivery-train-after.test.mjs` | 150.2 s | 272.3 s | 280.0 s |
| `delivery-train-depart.test.mjs` | 109.7 s | 189.8 s | 198.4 s |

Alone figures are from `proof/alone-6-*.txt`. Both files are under 180 s alone and over it in both loaded runs. The
test files' times are a roadmap follow-up in `tasks.md`; for the human to weigh.

### Acceptance

Run in this verification at the commit above, with `TMPDIR=/var/tmp`, node v26.13.1:
`node scripts/test-suite.mjs --test-name-pattern="^train-failure-record"` over `test-suite.test.mjs`,
`delivery-train-depart.test.mjs`, `delivery-train-after.test.mjs` and `delivery-train-archives.test.mjs`
(`suite: 4 files, 79 tests, 79 pass, 0 fail, 64.3s, concurrency 6`, exit 0), and the three changed landed tests (T-14,
T-27, T-28) by their name patterns (`suite: 2 files, 3 tests, 3 pass, 0 fail, 2.8s, concurrency 6`, exit 0). The 80 test
names of `proof/mutations.md` and the 2 of `proof/mutations-extra.md` each appear as passing in these two runs. The
four `proof/alone-6-*.txt` runs read 107, 59, 49 and 118 tests with 0 fail (after, archives, depart, test-suite).

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | A red departure's record names, for the change taken off, the file, name and error of each failing test of the smallest red prefix's run | The `AC-1` tests and the phase 6 `D-6` fence tests passed here. `proof/real-run-departure.md` (a), (b), (k): the `Failure of` section for `beta` lists the file, `test:` name and error. `proof/real-run-review-1.md` (a) names a test with a 300-character file, (k) names the test and file for an archive taken off red | pass |
| AC-2 | The same departure keeps each failing file's TAP under `openspec/trains/<n>/`, committed with the record, which names each file | `AC-1 AC-2`, `AC-2 long path`, `AC-2 archive` and the `D-4` name and collision tests passed here. `proof/real-run-departure.md` (a): the TAP is committed with the record despite `*.tap` in `.gitignore` and named under `TAP files`. `proof/real-run-review-1.md` (a) a 200-byte hashed name, (c) two paths that flatten alike keep two files, (k) the `archive-gamma` TAP | pass |
| AC-3 | An emptied train keeps the same names, errors and TAP files beside its record under the git common dir, with no commit and the root status unchanged | The seven `AC-3` tests passed here. `proof/real-run-departure.md` (c): result `empty`, `.git/devkit-trains/1.md` and two TAP files in `devkit-trains/1/`, root status the same before and after; (d) held entries only: stale folder removed, none made; (e) drafts only: `nothing`, the planted folder untouched | pass |
| AC-4 | A `base-red` departure writes such a record outside the checkout, its reply names it, no train departs and no change is taken off | The three `AC-4` tests and the changed T-14 passed here. `proof/real-run-departure.md` (f) and (g): result `base-red`, exit 2, the reply names `.git/devkit-trains/1.md`, the record holds `Failure of the base` and the base's TAP file only, root status unchanged | pass |
| AC-5 | A red `depart --update` rewrites and commits the record with the names and errors, and commits the TAP files | The `AC-5` tests (red update, held row, long path, ignored `*.tap`, indented fence, no report), `D-8 green` and `D-9 bound` passed here. `proof/real-run-departure.md` (i), (j); `proof/real-run-review-1.md` (b) the hashed TAP committed, (f) a record with an indented fence line read by the next update, (g) no report, (h) `*.tap` ignored and still committed | pass |
| AC-6 | `deliver-check --ci` on a train accepts commits under its own `openspec/trains/<n>/` and refuses another train's folder | The seven `AC-6` tests, `D-11`, the three `D-15` tests, T-27 and T-28 passed here. `proof/real-run-ci.md`, five cases: (a) the record's commit passes (exit 0); (b) `openspec/trains/0/x.tap`, (c) `openspec/trains/1x/x.tap` and (d) `openspec/trains/1.md.bak` exit 1 naming commit and path; (e) the red update exits 1 only with `the train record did not pass (result failed)` | pass |
| AC-7 | Past each limit the record says what was left out | The `AC-7` tests, `D-5 D-9`, `D-5 not kept list`, `D-5 reports list`, `D-9 bound`, `D-9 kept runs` and `D-4 names` passed here. `proof/real-run-review-1.md` (i), 1,500 failing files: record of 46206 characters, 1450 tests counted as not named, 20 TAP files committed, the not-kept list within 4,000 characters with named plus counted 1480; (j) a record of 41357 characters whose new section counts its test and says the size limit left it out | pass |
| AC-8 | A suite command that writes no report leaves the record as today and the result unchanged | The `AC-8` tests, the two `AC-8 copy error` and `AC-5 no report` among them, and the `D-4` copy-error tests passed here. `proof/real-run-departure.md` (h): result `passed`, output tail only, no folder. `proof/real-run-review-1.md` (g) a red update with no report writes heading and tail alone; (d), (e) a TAP folder path held by a file: named as not kept, the departure passes and the red update records | pass |
| AC-9 | The runner writes the report only when `DEVKIT_TRAIN_REPORT_DIR` is set, and its test files do not inherit it | The `AC-9` tests and the `D-3` tests, `D-3 todo` among them, passed here. `proof/report-run.txt` (second run), eight cases: (a) a failing nested test, (b) a load error, (c) a left file, (d) a green run, (e) `--own-files` selecting nothing (`selected no test file: 1 own files, none maps to a test`, exit 0, the empty report), (f) the variable unset in the test file, (g) a missing folder (`report: ENOENT` line), (h) no report without the variable; (i), run at `27dd3412` on node v22.23.5: a failing todo test beside a failing test, the report names the second only, exit 1 | pass |
| AC-10 | A test shows a red departure whose record names the failing tests and keeps their files' TAP | `train-failure-record AC-10 a departure on devkit's own runner names the failing test and keeps its file's TAP` passed here. `proof/real-run-departure.md` (k) shows the same with a copy of the runner | pass |

### Real runs and mutation proofs

- `proof/real-run-departure.md`: 11 cases, (a) to (k), run at `029e5c1c` plus the then uncommitted work of phase 3; its
  defect table reads none, with two readings it names as not defects of this change.
- `proof/real-run-ci.md`: 5 cases, (a) to (e), run at `51aaf1fc` plus the then uncommitted work of phase 4.
- `proof/real-run-review-1.md` (task 6.9): 11 cases, (a) to (k), at `27dd3412` on node v22.23.5; every case reads `pass`
  and its defect table reads none, case (i) of the runner's report included.
- `proof/report-run.txt`: (a) to (h) at `22689593`, (i) at `27dd3412`. One reading: with the report variable set, Node
  prints one `MaxListenersExceededWarning` per file; no result and no exit code changes. 82 lines naming it in
  `proof/whole-suite-session.txt` (variable set), 0 in `proof/whole-suite-default.txt`. The warning lines are a roadmap
  follow-up in `tasks.md`.
- `proof/mutations.md`: 80 rows, 80 distinct test names. Read by script: every row has a failing `suite:` line with at
  least 1 fail and a passing one with 0 fail. `proof/mutations-extra.md`: 2 more tests, for two guards of `copyTaps`,
  each with a failing and a passing line. The mutations were not applied again.

### Findings

- Review round 1 failed and phase 6 fixes its findings, all but the warning lines and the test files' times, which
  `tasks.md` leaves as roadmap follow-ups; review round 2 judges the fixes.
- Closed earlier: case (e) of `proof/report-run.txt`, run again so that it selects no test file.
- This verification found no product defect.
