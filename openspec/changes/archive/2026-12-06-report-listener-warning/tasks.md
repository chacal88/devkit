<!-- devkit-stage tasks result=passed attempt=1 commit=216c14c935f97c57931101d9e965bec6f4db315f -->
# Tasks

Change: `report-listener-warning` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, `specs/test-suite/spec.md`). Plan base: `216c14c9` on
`main` `5cd90fd8`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: the edit is
fixed in H-2 and the three cases in H-3. The only edited files outside
`openspec/changes/report-listener-warning/` are `scripts/test-suite.mjs` and
`plugins/openspec/hooks/test-suite.test.mjs`. No file is added or moved under the suite's folders, so
`scripts/test-map.json` is not edited. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin,
or writes an ADR: `release.md` carries the release (`packs: []`). `CLAUDE.md` is never edited.

Every run of this plan is a background command of the tool (never with a shell `&`), on the fake git
(no `DEVKIT_SUITE_GIT`), through `node scripts/test-suite.mjs`, never a bare `node --test`. Before a run,
`df -h /` and `df -i /tmp` show free space and inodes, and while `/var/tmp/devkit-suite/whole-suite.lock`
exists no run starts (`while [ -e /var/tmp/devkit-suite/whole-suite.lock ]; do sleep 30; done` first);
on the Avell a run takes `--concurrency=3` at most and its proof records `uptime` next to it. A report
folder of a proof run is made with `mktemp -d` under the session's scratchpad and removed after the
run; it is never in the tree. Proof files are saved, as printed, under
`openspec/changes/report-listener-warning/proof/`, each headed `# <command> at <git rev-parse HEAD>` and
ended `# exit <code>`. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.4, 1.7 |
| AC-2 | 1.2, 1.3, 1.7 |
| AC-3 | 1.2, 1.3, 1.7 |

## The how

**H-1 The defect, measured at the plan base (`216c14c9`, Node v22.23.5).** `runFile` of
`scripts/test-suite.mjs` builds `added`: `scripts/test-suite-ran.mjs` for a judged file, and `tap` plus
`scripts/test-suite-failed.mjs` when the report folder is set; with `added` not empty the run's own
reporter is also given with `--test-reporter-destination=stdout`. With three or more reporters the
`node --test` runner process (not the file's child) prints
`(node:<pid>) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. 11 end listeners added to [TestsStream]. ...`
and `(Use \`node --trace-warnings ...\` to show where the warning was created)` on its stderr, which
`runFile` gathers into the file's output. Measured: `DEVKIT_TRAIN_REPORT_DIR=<folder> node
scripts/test-suite.mjs plugins/openspec/hooks/standing-answers.test.mjs` prints both lines; the runner
alone, or with two reporters (a judged file with no report folder), prints neither. A `--import`
preload runs only in the file's child, so it cannot reach the runner's warning (requirements,
assumption 1). With `--disable-warning=MaxListenersExceededWarning` on the runner, the warning and its
hint are gone, a file's own `process.emitWarning('x', 'OtherWarning')` still prints `OtherWarning: x`
with its own hint line, and the file's `process.execArgv` is
`["--disable-warning=MaxListenersExceededWarning"]` (the child inherits the option; requirements,
assumption 3).

**H-2 The edit.** In `runFile` of `scripts/test-suite.mjs`, the line
`const args = ['--test', ...reporters, ...options.patterns, file];` becomes:

```js
  // Three or more reporters raise Node's MaxListenersExceededWarning in the runner process itself, where a --import preload never runs; silence that one type.
  const quiet = added.length ? ['--disable-warning=MaxListenersExceededWarning'] : [];
  const args = [...quiet, '--test', ...reporters, ...options.patterns, file];
```

Nothing else in the script changes: `added`, `reporters`, the environment, `fileReport` and
`FAIL_OUTPUT_LINES` stay as they are.

**H-3 The three cases.** In `plugins/openspec/hooks/test-suite.test.mjs`, right after the case
`train-failure-record AC-9 a test file does not see DEVKIT_TRAIN_REPORT_DIR` and before the
`own-files-deleted-path` section, with one invariant comment above them: "a report run's output holds no
listener-limit warning and still holds every other warning; a run with the run's reporter alone is
started as before (report-listener-warning). Layer: `runFile` of `scripts/test-suite.mjs`, through a
copy of the script (`tree`, `run`, `reportRun`). Suite: test-suite." They use the file's helpers
`tree`, `probe`, `run`, `reportRun`, `either`, `tmpFolder`, `R_GOOD`, `HOOKS` and `TEST_EXT`; a shared
`const LISTENER_WARNING = /MaxListenersExceededWarning|--trace-warnings/;` sits above them.

- `train-failure-record AC-9 report-listener-warning AC-1 with the folder set, a failing file's output and its fallback error hold no listener warning`:
  a tree with `${HOOKS}/load${TEST_EXT}` holding `throw new Error('broke at load');` and `R_GOOD` holding
  `probe({ name: 'report probe passes quietly' })`; `reportRun(root)`; asserts exit 1, no match of
  `LISTENER_WARNING` in `either(out)`, `report.tests` naming only the load file with no test name, and
  no match of `LISTENER_WARNING` in its `error`. Red at the plan base on the output assertion.
- `train-failure-record AC-9 report-listener-warning AC-2 with the folder set, another warning still shows`:
  `R_GOOD` holding `probe({ name: 'report probe warns', body: "process.emitWarning('x', 'OtherWarning');" })`;
  `reportRun(root)`; asserts exit 0, `either(out)` matching `/OtherWarning: x/` and not matching
  `/MaxListenersExceededWarning/`. The `OtherWarning` assertion holds before and after the edit; the
  second is red at the plan base.
- `train-failure-record AC-9 report-listener-warning AC-3 with no folder and no judged file the runner's arguments are as before; with either the warning is off`:
  `R_GOOD` holding a probe named `report probe records its arguments` whose body writes
  `JSON.stringify(process.execArgv)` to `join(process.env.PROBE_MARKS, 'argv.json')`, with `marks =
  tmpFolder('devkit-suite-marks-')`. Three runs, each read back after it: `run(root, [], { env: {
  PROBE_MARKS: marks } })` gives no entry starting `--disable-warning`; `reportRun(root, [], { env: {
  PROBE_MARKS: marks } })` gives an entry `--disable-warning=MaxListenersExceededWarning`; `run(root,
  ['--test-name-pattern=^report probe'], { env: { PROBE_MARKS: marks } })` (a judged file, no folder)
  gives the same entry. Each run exits 0. Red at the plan base on the second run.

**H-4 Tests that pin the edited text.** At the plan base, `git grep -n "execArgv\|Warning" --
'plugins/**/*.test.mjs'` finds nothing and `git grep -n "emitWarning" -- plugins scripts` finds nothing,
so no test asserts a warning or a file's arguments. `git grep -n "'--test', \.\.\.reporters"` finds only
the edited line. The case `train-failure-record AC-9 D-2 ...` asserts no `--test-reporter-destination`
in the output, which the edit does not print; the case `train-failure-record AC-9 a file that throws at
load ...` compares the fallback error with the last 20 lines of the printed output, both taken from the
same run, so it holds with or without the warning lines. The four `scanners` read the edited test file:
H-3 adds no raw `mkdtempSync` or `tmpdir()` call and no todo-form test.

**H-5 Estimate, risks, assumptions.** Estimate: optimistic 1.5 h, likely 3 h, pessimistic 5 h, of which
most is runs (the two whole-suite runs of 1.5 and 1.6, about 6 minutes each on the fake git of an idle
14-core machine as `CLAUDE.md` states and longer under load, and the gate).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| before proof (1.1) | 0.1 | Testing | LOW |
| the three cases and their red run (1.2) | 0.6 | Testing | LOW |
| the edit and the green run (1.3) | 0.2 | Core | LOW |
| after proof (1.4) | 0.1 | Testing | LOW |
| two whole-suite runs (1.5, 1.6) | 1.2 | Testing | MEDIUM |
| gate and evidence row (1.7) | 0.8 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A Node without `--disable-warning` (before 21.3) refuses the runner's arguments, so every report run fails | LOW × HIGH | CI pins Node 22 (`.github/workflows/ci.yml`); the AC-1 and AC-3 cases fail loudly on such a Node, in the gate and in CI |
| A later Node stops forwarding the runner's options to the file's child, so AC-3's `execArgv` read sees nothing | LOW × MEDIUM | The case fails naming the missing entry; the plan's AC-1 case still proves the output, and the fix stays correct |
| The whole-suite runs of 1.5 and 1.6 collide with a train's run on the same machine | MEDIUM × MEDIUM | Wait on the whole-suite lock, cap concurrency on the Avell, record the load; the owner's Mac may take them on a pushed SHA |
| A test file's own `MaxListenersExceededWarning` is now hidden in its child too | LOW × LOW | Accepted in requirements (assumption 3); no test asserts that warning (H-4) |

Assumptions: the warning comes from the runner process and an option on it reaches the child (measured,
H-1; requirements, assumptions 1 and 3); two reporters raise no warning (measured, H-1); no test pins a
warning or a file's arguments (H-4). Dependencies: `train-failure-record`, archived 2026-12-05 (the
report reporters); ADR 0047 (the report and its fallback error).

## 1. The runner and its tests

- [x] 1.1 Before proof (AC-1): at the unedited code, `DEVKIT_TRAIN_REPORT_DIR=<scratch folder> node
  scripts/test-suite.mjs plugins/openspec/hooks/standing-answers.test.mjs`, saved as `proof/before.txt`.
  Check: the file holds a `MaxListenersExceededWarning` line and a `--trace-warnings` line, and the run
  ends `# exit 0`.
- [x] 1.2 The three cases of H-3 in `plugins/openspec/hooks/test-suite.test.mjs` (AC-1, AC-2, AC-3),
  then, before the edit, `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs
  --test-name-pattern="report-listener-warning"`, saved as `proof/red.txt`. Check: the run selects the
  three cases, the AC-1, AC-2 and AC-3 cases each fail on the assertion H-3 names as red, and it ends
  `# exit 1`.
- [x] 1.3 The edit of H-2 in `scripts/test-suite.mjs` (AC-1, AC-2, AC-3), then the same command as 1.2,
  saved as `proof/green.txt`. Check: three tests, three pass, `# exit 0`; `git diff origin/main --
  scripts/test-suite.mjs` shows only the comment, the `quiet` line and the `args` line.
- [x] 1.4 After proof (AC-1): the command of 1.1 on the edited code, saved as `proof/after.txt`. Check:
  no line holds `MaxListenersExceededWarning` or `--trace-warnings`, the report folder held one
  `test-suite-<pid>.json`, and the run ends `# exit 0`.
- [x] 1.5 Conductor (skipped: the coordinator ordered lean gates, selective gate only, 2026-12-06): the whole suite once with no `TMPDIR` override, in the machine's default
  environment (`CONTRIBUTING.md`, a change to `scripts/test-suite.mjs`): `node scripts/test-suite.mjs`,
  saved as `proof/whole-default.txt`. Check: its `suite:` line shows 0 fail and the run ends `# exit 0`.
- [x] 1.6 Conductor (skipped: the coordinator ordered lean gates, selective gate only, 2026-12-06): the whole suite once from a developer's Claude Code session with its own `DEVKIT_*`
  and `CLAUDE_PLUGIN_OPTION_*` settings left set (`CONTRIBUTING.md`): `node scripts/test-suite.mjs`,
  saved as `proof/whole-leaked-env.txt` with the names (not the values) of the variables that were set.
  Check: its `suite:` line shows 0 fail and the run ends `# exit 0`.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1,
  AC-2, AC-3), saved as `proof/gate.txt`; its `selected` lines and `suite:` line are its own `pass` row
  in `evidence.md` (the selection is the `files` list of `scripts/test-suite.mjs` and, for the test file,
  itself and the four `scanners`).

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan); a
  merge that touches `runFile` of `scripts/test-suite.mjs` or the `train-failure-record AC-9` block
  redoes 1.2 to 1.4 and the gate on the merged head.
- The pr-verifier writes `evidence.md`: AC-1 from `proof/before.txt`, `proof/after.txt` and the AC-1
  case, AC-2 and AC-3 from `proof/red.txt`, `proof/green.txt` and their cases, the two whole-suite runs
  as their own rows, and the gate as its own `pass` row with its `selected` and `suite:` lines.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
