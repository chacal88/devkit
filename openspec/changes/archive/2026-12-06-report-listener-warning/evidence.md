<!-- devkit-stage evidence result=passed attempt=1 commit=ae96d83cf8afc3acd625dfb75b14cc8aacba1d08 -->
Commit: ae96d83cf8afc3acd625dfb75b14cc8aacba1d08

# Evidence: report-listener-warning

The proof files under `proof/` were taken on the working tree of the edit at plan base `216c14c9`
(their headers); the edit was then committed as `ae96d83c`, the commit verified here. The three
`report-listener-warning` cases were run again at `ae96d83c` for this file (see AC rows).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run as `node scripts/test-suite.mjs --own-files --concurrency=3` (load 7.55 at start), `proof/gate.txt`; selected `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, `delivery-train-after.test.mjs`, `delivery-train-archives.test.mjs`, `delivery-train-boarding.test.mjs`, `delivery-train-depart.test.mjs`, `delivery-train-next.test.mjs`, `git-fake.test.mjs`, `git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` (all under `plugins/openspec/hooks/`); `suite: 11 files, 941 tests, 941 pass, 0 fail, 779.1s, concurrency 3`, `# exit 0` |
| 1.7 evidence gate | `python3 scripts/check.py` | train: proven by the train record |
| 1.5 whole suite, default environment | `node scripts/test-suite.mjs` | skipped: not run, by the coordinator's lean-gate order of 2026-12-06 (selective gate only); no `proof/whole-default.txt`; the train runs the whole suite on real git at the merge |
| 1.6 whole suite, leaked `DEVKIT_*` environment | `node scripts/test-suite.mjs` | skipped: not run, by the coordinator's lean-gate order of 2026-12-06; no `proof/whole-leaked-env.txt` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | With `DEVKIT_TRAIN_REPORT_DIR` set, a file's output holds no `MaxListenersExceededWarning` or `--trace-warnings` line, so the fallback error carries none | `proof/before.txt` (unedited code, standing-answers file with the report folder): line `MaxListenersExceededWarning: ... 11 end listeners added to [TestsStream]` and the `--trace-warnings` hint print. `proof/after.txt` (edited code, same command): neither line, `suite: 1 files, 11 tests, 11 pass, 0 fail`, `# exit 0`, one `test-suite-<pid>.json` report. The AC-1 case is red in `proof/red.txt` (the output assertion matched the warning) and green in `proof/green.txt`; rerun at `ae96d83c`: `suite: 1 files, 3 tests, 3 pass, 0 fail`, exit 0 | pass |
| AC-2 | Another warning (`OtherWarning: x`) still shows with the folder set | The AC-2 case: red at the base only on the `MaxListenersExceededWarning` assertion (`proof/red.txt`), green after the edit (`proof/green.txt`: 3 tests, 3 pass, `# exit 0`); rerun at `ae96d83c`: pass | pass |
| AC-3 | With no folder and no judged file the runner's arguments are as before (no `--disable-warning`); with either the option is present | The AC-3 case reads the file's `process.execArgv` for three runs; red at the base on the report run (`proof/red.txt`), green after (`proof/green.txt`); rerun at `ae96d83c`: pass | pass |
