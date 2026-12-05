<!-- devkit-stage tasks result=passed attempt=6 commit=00a80403d978007ccc795146e1d4485bf6c252e4 -->
# Tasks

Change: `train-failure-record` · Date: 2026-12-04, revised 2026-12-05 and after review round 1 · Owner: Kaue (chacal88) · Base:
the branch was cut from `ab50de69`, merged `origin/main` at `02f69625` in `bad9a2a7` (no code), and
merges `origin/main` at `d2ca7f80` in task 3.1 (trains 41, 42 and 44: `train-ci-citation-allowlist`,
`train-draft-boarding` and `train-head-gate`, all three on `main`); the merge kept both sides of
`scripts/test-map.json` and of the pins in `test-suite.test.mjs` (the union) · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `requirements.md`, `decisions.md`, `release.md`). The record is
`docs/adr/train-failure-record.md`, cited `ADR [train-failure-record]`; no task numbers it, bumps a
version, writes a `CHANGELOG.md` line, moves a CI pin or edits the `ADRs:` list of `openspec/config.yaml`:
the delivery writes them at the merge (`release.md`, ADR 0034).

Work only in this change's worktree, on its branch. Every name, text, field, rule and test is in
`design.md` (D-1 to D-16, the test table of D-14); the implementer copies them and makes no design
choice. Test first in every task that adds a test: write it before the task's code and run it on the
code before the task, then make it pass; that run is the working order, not a recorded proof. The one
recorded red proof of every test of D-14's table, new or changed, is its mutation row (below); a test
D-14 marks as pinning landed behaviour passes on the code before its task. Before a test is changed, name its
invariant, the layer that owns it and the suite it lives in (CLAUDE.md; D-14 names them for T-14, T-27
and T-28), in the commit message too. Run test files through `node scripts/test-suite.mjs <file>`, a
name pattern with its file (`node scripts/test-suite.mjs --test-name-pattern="<pattern>" <file>`), never
a bare `node --test`; on the Avell set `TMPDIR=/var/tmp` for every run, and run nothing while a
whole-suite run is on the machine. A task that adds, moves or removes a script or a test edits
`scripts/test-map.json` in the same commit. Leave no scratch file in the tree, and end every task with
`git status --short`.

Rules of this round (D-14, "Proof rules of this round"):

- One test per guard and per label, with its negatives; every variant an acceptance criterion or a
  scenario names has its own test before review round 1.
- Each test of D-14's table, new or changed, of every phase (phases 1 and 2 in task 5.5), is proved by
  mutation: copy the file D-14's last column names (`<file>#<function>`) to the session's scratch
  folder (`cp <file> <scratch>/<name>.orig`), make that one edit in place, run the test alone by its
  name pattern and its file and see it fail, copy the file back (`cp <scratch>/<name>.orig <file>`),
  run it again and see it pass, and check with `git status --short` that the file is as before and no
  untracked file is outside `openspec/` (T-1's failing run leaves `test-suite-<pid>.json` and
  `test-suite-<pid>/` in the worktree root: remove them with `rm -r -- <those two names>` before the
  copy back, D-14). Never `git checkout`, `git restore`, `git stash`, `git reset` or `git clean`.
  `proof/mutations.md` holds one row per row of D-14's table, new and changed (80):
  `| <test name> | <file>#<function> | <the edit, one line> | <failing run's suite: line> | <passing
  run's suite: line> |`. No mutation is committed. A task's Check includes its tests' rows.
- Each test file a phase touches is also run alone before the phase gate, its output in
  `proof/alone-<phase>-<file name>.txt` with the `suite:` line.
- The real runs cover every case the plan declares (tasks 3.14, 4.9 and 5.2), each case its own
  section of its proof file, with what was run, the exit code and the files it left.

Every gate is one backticked command, run as written; each `&&` part is its own `pass` row in
`evidence.md`, the selective part with the run's `selected` lines and its `suite:` line (CLAUDE.md), and
its output saved under `proof/`. No gate runs the whole suite; the two whole-suite runs `CONTRIBUTING.md`
asks of a change to `scripts/test-suite.mjs` and to a fixtures module are conductor tasks of phase 5,
run in the background of the tool, never with a shell `&`, with no other suite on the machine and
`uptime` recorded beside each.

Order with the siblings and the base: the three siblings landed on `main` first (trains 41, 42 and 44,
`d2ca7f80`); this change lands after them. Phases 1 to 5 are done; phase 6 answers review round 1 and
starts once this revision of the plan is approved. In a
`/devkit change` run the conflicts of any later merge go to the tdd-implementer at once.

| AC | Tasks |
| --- | --- |
| AC-1 | 3.3, 3.4, 3.9, 3.14, 6.3 |
| AC-2 | 3.4, 3.9, 3.14, 6.1, 6.2, 6.6, 6.9 |
| AC-3 | 3.7, 3.14 |
| AC-4 | 3.8, 3.14 |
| AC-5 | 2.3, 3.3, 3.10, 3.14, 6.1, 6.3, 6.5, 6.9 |
| AC-6 | 4.2, 4.3, 4.4, 4.5, 4.6, 4.9 |
| AC-7 | 2.2, 3.5, 3.10, 6.4, 6.5, 6.7, 6.9 |
| AC-8 | 2.1, 2.2, 3.6, 6.2, 6.5, 6.9 |
| AC-9 | 1.1, 1.2, 1.3, 5.2, 6.6, 6.9 |
| AC-10 | 3.9, 3.14 |

## 1. The runner's report (phase 1)

- [x] 1.1 Add `scripts/test-suite-failed.mjs` (D-3), with T-6 in
  `plugins/openspec/hooks/test-suite.test.mjs` written first; in the same commit add the key
  `scripts/test-suite-failed.mjs` to `scripts/test-map.json` with the two test files of D-13, and make
  `tree()` of `test-suite.test.mjs` copy the new reporter beside `test-suite-ran.mjs`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-3"` green, and
  `node scripts/test-suite.mjs --own-files --direct` prints no map problem.
- [x] 1.2 In `scripts/test-suite.mjs#runFile` and `#main` (D-2): the two reporters per file when the
  variable is set, the deletion of `DEVKIT_TRAIN_REPORT_DIR` from every child, `result.failed` and
  `result.tap` in `finish` (the `FAIL` and `LEFT` entries with no test name), the report written after
  the summary, none on an interrupt or a usage error, the empty report for an `--own-files` run that
  selected nothing, and one header-comment line. Tests T-1 to T-5 in `test-suite.test.mjs`, written
  first. Check: `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-9"` green, and
  `node scripts/test-suite.mjs --test-name-pattern="^suite-speed env"` green.
- [x] 1.3 `CONTRIBUTING.md`, the suite's environment paragraph (D-12): the runner removes
  `DEVKIT_TRAIN_REPORT_DIR` from each file and, when it is set, writes the report with each failing
  file's TAP; no measured time is edited. Check: `python3 scripts/check.py` green and
  `node scripts/test-suite.mjs --test-name-pattern="^suite-speed AC-8"` green.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-9.

## 2. The departure's helpers (phase 2)

Only functions no sibling edits: `runSuite`, `findCulprit`, the constants and new helpers of
`plugins/openspec/hooks/train-loop.mjs`. Nothing calls the new helpers yet; `departTrain`,
`updateTrain` and `writeTrainRecord` are not touched.

- [x] 2.1 `runSuite(worktree, suite, env, reportDir = null)`: sets the variable after `cleanOf` only
  with a folder and answers `{ ok, output, report }` (`report` null without one); `readReport(dir)`
  with D-1's checks in their order, its fixed `why` texts and the real-path rule for `taps[].path`
  (D-1). T-17 in `delivery-train-archives.test.mjs`, written first, asserting every `why` as exact text. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-1"` green, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs` green with no test
  changed.
- [x] 2.2 The constants of D-5 and of D-9 (`ERROR_LINES`, `TESTS_NAMED`, `TAP_BYTES`, `TAP_FILES`,
  `TESTS_TEXT_CHARS = 40000`), `keepDetails`, `copyTaps`, `spanFor` and `renderDetails` with its
  per-record budget, each subsection written only when it has an item, the count line in its singular
  and plural forms and the unread names through `spanFor` (D-5, D-6, D-9, ADR [train-failure-record]
  decision 5). T-19 and T-21 in `delivery-train-archives.test.mjs`, written first. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-(5 D-9|6 renderDetails)"` green.
- [x] 2.3 `readFailureDetails(text)` (D-6). T-20 in `delivery-train-archives.test.mjs`, written first,
  on hand-written record texts holding fences, backticks and `## ` lines inside the tail. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-6 readFailureDetails"` green.
- [x] 2.4 `findCulprit(m, probe, redOutput, redRun = null)` answers `{ index, output, run }` (D-7); the
  three `delivery-train P8 bisect` tests unchanged and green. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^delivery-train P8 bisect"` green.
- [x] 2.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-5, AC-7, AC-8 (helpers).

## 3. The departure keeps the failing tests (phase 3)

Files: `plugins/openspec/hooks/train-loop.mjs` (`departTrain`, `updateTrain`, `writeTrainRecord`,
`leftOf`, new `detailsOf`), `plugins/openspec/hooks/change-loop.mjs` (`MESSAGES`),
`plugins/openspec/hooks/delivery-train-fixtures.mjs`, the tests of `delivery-train-depart`,
`delivery-train-after` and `delivery-train-archives`, `scripts/test-map.json`, `docs/openspec-flow.md`.
`boardedSet`, `depart`, `parseDepart`, `leaveProblem` and `parseTrainRecord` are not touched.

- [x] 3.1 Conductor: the merge of `origin/main` at `d2ca7f80` is committed in `c6310389` with the plan
  revision of that round and `proof/sibling-shape.md` (CLAUDE.md: a merge that supersedes a plan
  decision edits the plan in the same commit), and each test file the base added or changed since
  `ab50de69` (`git diff ab50de69..d2ca7f80 --stat -- '*.test.mjs'`, sixteen files) ran alone, its
  `suite:` line in `proof/base-tests.txt`; the later revisions of the plan (`22f66643` and the answer to
  readiness attempt 5) are commits of their own under `openspec/changes/` only. What remains: the
  plan-readiness review and the owner's approval of the revised plan (ADR 0032) before 3.2. Check: `git log -1 --format=%P c6310389` shows two parents, one
  of them `d2ca7f80`; `proof/base-tests.txt` holds a `0 fail` `suite:` line per file; `approval.md` is
  current.
- [x] 3.2 Add `reportingSuite({ fail, tests, taps, counter, passRuns })` to
  `plugins/openspec/hooks/delivery-train-fixtures.mjs` (D-14). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs` and
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` green with no test
  changed yet.
- [x] 3.3 `writeTrainRecord`: writes `renderDetails`'s text after an owner's tail with one budget per
  record, takes a left entry's `details` and `kept` and the record's `runFailures` (D-6, D-9); `leftOf`
  copies `details` and `kept`, never `run` (D-6); new `detailsOf` (D-6). T-16 written first;
  `delivery-train record: the record the departure writes parses back ...` unchanged. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-6 the details|delivery-train record)" plugins/openspec/hooks/delivery-train-archives.test.mjs`
  green; T-16's row in `proof/mutations.md`.
- [x] 3.4 `departTrain`, the passed end (D-7): `reportDir()`, the `test` closure's runs,
  `findCulprit(..., r)`, the culprit's `run`, `detailed(dir, shownAs)`, the folder
  `openspec/trains/<n>/` and its `git add -f` only when it exists (D-4). T-7, T-8 and T-31 written
  first; `delivery-train AC-7: two changes that pass alone and fail together ...` and `delivery-train
  draft T17` and `T18` unchanged. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-1 |delivery-train AC-7|delivery-train draft T1[78])" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green; three rows in `proof/mutations.md`.
- [x] 3.5 The limits through the departure: T-9a to T-9e (D-5, D-9), each its own test, red by its
  mutation. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-7 " plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green with five tests; five rows in `proof/mutations.md`.
- [x] 3.6 What a report does not change: T-10a to T-10d (D-1, D-6), each its own test, red by its
  mutation. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-8 " plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green with four tests; four rows in `proof/mutations.md`.
- [x] 3.7 The emptied ends (D-4, D-7): `outside()`, `clearOutside()` at both calls of `emptied()`, the
  leavers' details copied into `<git common dir>/devkit-trains/<n>/` named by absolute path. T-11a,
  T-11b, T-11c, T-22, T-23, T-32 and T-30 written first, one per end and per case; `delivery-train P8:
  a train that empties ...`, `train-empty-failure-text AC-4: ...`, `delivery-train draft T20` and `T21`
  unchanged. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-3 |delivery-train P8: a train that empties|train-empty-failure-text|delivery-train draft T2[01])" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green; seven rows in `proof/mutations.md`; the fixture's root status unchanged in T-11a, T-22 and
  T-32.
- [x] 3.8 The `base-red` end (D-7) and the reply `train-base-red` in both languages of `MESSAGES` in
  `plugins/openspec/hooks/change-loop.mjs` (D-10): `clearOutside()`, the base run's report folder, the
  record with `left: []` and its `runFailures` section, the `record` field and the reply with `where`.
  T-13a, T-13b and T-13c written first; T-14 changed as D-14 says. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-4 |delivery-train P8: a culprit first with a red base)" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  and
  `node scripts/test-suite.mjs --test-name-pattern="^delivery-train loop: the new train replies" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green; four rows in `proof/mutations.md`.
- [x] 3.9 T-12 in `delivery-train-depart.test.mjs`: a departure whose command is a copy of devkit's own
  runner names the failing test of `plugins/openspec/hooks/red.test.mjs` and commits its TAP (D-14); in
  the same commit add `plugins/openspec/hooks/delivery-train-depart.test.mjs` to the key
  `scripts/test-suite-ran.mjs` of `scripts/test-map.json` (D-13). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-10" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green; its row in `proof/mutations.md`; `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs`
  run alone, its `=== ... pass <s>` line in `proof/depart-time.txt`.
- [x] 3.10 `updateTrain` (D-8): its scratch folder and `report-<k>`, the kept parts (`kept` from `byId`,
  the raw run sections), the `## Failure of run <k> after merging` section on a red run, the TAP files
  added with `git add -f` in the one commit. T-15, T-24, T-25 and T-41 (the rewrite at the 40,000-character
  bound, D-9) in `delivery-train-after.test.mjs` written first; the three `delivery-train P9 depart
  --update` tests unchanged. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-5 |train-failure-record D-8 |train-failure-record D-9 bound:|delivery-train P9 depart --update)" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green; four rows in `proof/mutations.md`.
- [x] 3.11 `docs/openspec-flow.md`, "The delivery train" (D-12): "The departure.", "The record." and "A
  red train." with no `**` added inside a paragraph; T-33 written first. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-12 |delivery-train docs: the documents follow)" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green, `python3 scripts/check.py` green; T-33's row in `proof/mutations.md`.
- [x] 3.12 Each test file phase 3 touched, alone: `delivery-train-depart.test.mjs`,
  `delivery-train-after.test.mjs` and `delivery-train-archives.test.mjs`, each through
  `node scripts/test-suite.mjs plugins/openspec/hooks/<file>`. Check: three files
  `proof/alone-3-<file>.txt`, each with a `0 fail` `suite:` line.
- [x] 3.13 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-1, AC-2, AC-3, AC-4, AC-5, AC-7, AC-8, AC-10.
- [x] 3.14 Conductor, the first real run, right after the phase that makes the departure go end to end
  (`CONTRIBUTING.md`): a node script kept in the session's scratch folder, never in the tree, builds
  scratch projects with `delivery-train-fixtures.mjs` (`project`, `addChange`, `reportingSuite`; git and
  the file system are real, GitHub is the fixtures' stand-in) and calls `depart` of this worktree's
  `plugins/openspec/hooks/train-loop.mjs`, one project per case: (a) a red leaver with a report on a
  train that departs; (b) a held entry beside a red leaver; (c) an emptied train with TAP files; (d) a
  train emptied by held entries only, with a stale `devkit-trains/<n>/`; (e) drafts only; (f) a red
  base with a report; (g) a red base after a held, a conflicted and an earlier red entry; (h) a suite
  that writes no report; (i) a red update of (b)'s train; (j) a green update of (b)'s train; (k) the
  command a copy of devkit's own runner. Each case's section in `proof/real-run-departure.md`: the
  output JSON, the record text, the listing of `openspec/trains/<n>/` or `devkit-trains/<n>/`, `git
  log --stat -1` of the train branch where one exists and `git status --porcelain` of the root before
  and after; then a defect table (none, or one row per defect), which goes to the planner as one
  revision before phase 4. Check: eleven sections and the defect table in the file; every scratch
  project removed afterwards.

## 4. devkit-reviews accepts the train's own folder (phase 4)

Files: `plugins/openspec/hooks/deliver-check.mjs` (`trainOwnAccepts` only),
`plugins/openspec/hooks/delivery-train-after.test.mjs`, `docs/openspec-flow.md` (the CI section). It
holds the implementation of this change's `reviews-check` delta.

- [x] 4.1 Grep `plugins/**/*.test.mjs`, `plugins/**/*-fixtures.mjs`, `docs/` and `.compozy/` of the
  branch for `trainOwnAccepts`, `commits change only`, `the citations of an ADR numbered at the join`
  and `the roadmap files and`, and list in `proof/sibling-shape.md` every test or file that asserts the
  list or the message. Check: the list is in the file and names T-27 and T-28 only (D-11); any other
  hit is a row added to D-14 by the planner before 4.2.
- [x] 4.2 `trainOwnAccepts` gains the `record-folder` item immediately after `record`, its `says`
  `its folder <folder>` and its folder derived from `record` (D-11), with the same signature. T-26
  written first; T-27 and T-28 changed as D-14 says, their invariant, layer and suite in the commit
  message. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-11 the record-folder|delivery-train citations D-1: trainOwnAccepts|delivery-train citations AC-4: the refusal line)" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green; three rows in `proof/mutations.md`.
- [x] 4.3 The write steps of D-11: T-18a (W1), T-18f (W2) and T-18g (W3), each its own test. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-6 W[123]:" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green with three tests; three rows in `proof/mutations.md`.
- [x] 4.4 The refused paths of D-11: T-18b (another number), T-18c (a name that only starts with the
  number), T-18d (`<n>.md.bak`) and T-18e (the folder without the record), each its own test. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-6 (other number|prefix|sibling|no record):" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green with four tests; four rows in `proof/mutations.md`.
- [x] 4.5 The citations of a committed TAP file (D-15): T-29a, T-29b and T-29c; no code changes.
  Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-15 " plugins/openspec/hooks/delivery-train-after.test.mjs`
  green with three tests; three rows in `proof/mutations.md`, T-29a's mutation removing both
  `release-edit` and `join-citations`.
- [x] 4.6 `docs/openspec-flow.md`, the CI section: the words of D-11 inserted after "and the record",
  every landed word kept; T-34 written first. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-11 docs|delivery-train docs: the documents follow)" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green and `python3 scripts/check.py` green; T-34's row in `proof/mutations.md`.
- [x] 4.7 The test file phase 4 touched, alone, and the trainCheck tests of the other file:
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` and
  `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs`. Check:
  `proof/alone-4-delivery-train-after.test.mjs.txt` and `proof/alone-4-release-note.test.mjs.txt`, each
  with a `0 fail` `suite:` line.
- [x] 4.8 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-6.
- [x] 4.9 Conductor, the real run of `devkit-reviews`: in the train worktree of case (a) of 3.14,
  rebuilt with this phase's code, `node plugins/openspec/hooks/deliver-check.mjs --ci --json` with
  `GITHUB_HEAD_REF=train/<n>` and `GITHUB_BASE_REF=main`, for (a) the record's commit as the departure
  made it, (b) one more commit adding `openspec/trains/<n-1>/x.tap`, (c) one adding
  `openspec/trains/<n>x/x.tap`, (d) one adding `openspec/trains/<n>.md.bak`, each on its own copy of
  the branch, and (e) the red update of 3.14 (i). Check: `proof/real-run-ci.md` holds the five outputs:
  (a) passes, (b) to (d) each fail with the line naming its commit and path and the list ending
  `openspec/trains/<n>.md, its folder openspec/trains/<n>/ and the citations of an ADR numbered at the
  join`, (e) fails only with `the train record did not pass (result failed)`.

## 5. Validation (phase 5)

- [x] 5.1 Conductor: the whole suite once with no `TMPDIR` override in the machine's default environment
  (`node scripts/test-suite.mjs`, on the Avell with `TMPDIR=/var/tmp` as the machine needs), and once
  from a Claude Code session with its own `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set and
  `DEVKIT_TRAIN_REPORT_DIR` set to a scratch folder, as `CONTRIBUTING.md` asks of a change to
  `scripts/test-suite.mjs` and to a fixtures module; each run's output under `proof/` with `uptime`,
  before the first review round. Check: both runs end `suite:` with `0 fail`, and the second's folder
  holds one report with no failing test.
- [x] 5.2 Conductor: the real run of the runner's report, on a scratch copy of the three scripts in the
  session's scratch folder, one case per section of `proof/report-run.txt`, each with the command, its
  exit code, the report and the folder's listing: (a) a failing nested test beside a passing file (the
  report names `outer > inner` with its error and one `.tap`, none for the passing file); (b) a file
  that throws at load (`name: null`, the end of its output, its TAP); (c) a file that leaves a file in
  its TMPDIR (`name: null`, `left in its TMPDIR: ...`); (d) a green run (the empty report, exit 0); (e)
  `--own-files` selecting nothing (the empty report, exit 0); (f) a test file that prints its
  environment (no `DEVKIT_TRAIN_REPORT_DIR`); (g) the variable naming a missing folder (`report: ...`
  on stderr, exit code that of the run); (h) the same run as (a) without the variable (no report, the
  folder empty, output and exit code as (a)'s apart from the report). Check: eight sections, each as
  stated.
- [x] 5.3 `openspec validate train-failure-record --type change --strict` and `claude plugin validate .`
  pass. Check: both exit 0, outputs in `proof/validate.txt`.
- [x] 5.4 Conductor: when `origin/main` moved since `d2ca7f80`, merge it, its conflicts handed to the
  tdd-implementer at once (the run's edit lock refuses the conducting session a product or test file);
  a moved name or shape edits `proposal.md`, `design.md` and `tasks.md` in the merge's commit, and a
  rule of the base joined with a rule of the branch gets a test of each side, written by the
  tdd-implementer, before the next review round (CLAUDE.md). Check:
  `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 5.5 The mutation proofs of phases 1 and 2, then the whole table: each of the sixteen tests of
  phases 1 and 2 in D-14 (T-1 to T-6 and T-35 to T-38 in `plugins/openspec/hooks/test-suite.test.mjs`;
  T-17, T-19, T-20, T-21, T-39 and T-40 in `plugins/openspec/hooks/delivery-train-archives.test.mjs`)
  proved with the edit D-14 names, applied and undone by copying the file to the scratch folder and
  back as the rules of this round say, one row each in `proof/mutations.md`; right after T-1's failing
  run, `test-suite-<pid>.json` and `test-suite-<pid>/` removed from the worktree root (D-14). Check:
  each of the sixteen rows has a failing and a passing `suite:` line; `git status --short` shows
  `scripts/test-suite.mjs`, `scripts/test-suite-failed.mjs` and `plugins/openspec/hooks/train-loop.mjs`
  unmodified and no untracked file outside `openspec/`; and `proof/mutations.md` holds one row per row
  of D-14's table, new and changed: 60 (16 of phases 1 and 2; 44 of phases 3 and 4, the 30 of tasks
  3.3 to 3.11 and the 14 of tasks 4.2 to 4.6, T-14, T-27 and T-28 included).
- [x] 5.6 Conductor: `proof/depart-time.txt` (3.9) and the evidence gate's line for
  `delivery-train-depart.test.mjs` read against the 180 s of `CONTRIBUTING.md`; past 160 s the
  conducting session hands the split to the tdd-implementer (the run's edit lock refuses it a test file
  or `scripts/test-map.json`): the new `train-failure-record` tests move to
  `plugins/openspec/hooks/delivery-train-report.test.mjs` (no test renamed), with the map edit in the
  same commit, and 5.7 applies. Check: the time is in `evidence.md`,
  under 160 s or with the split done.
- [x] 5.7 Only when 5.6 split the file: `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs`
  green, its output in `proof/test-tmp.txt` (a pull request that adds a test file under `plugins/` runs it
  by name; `--own-files` does not select it). Check: the file's line is `pass`.
- [x] 5.8 Conductor, the simulated train head (D-16): after the last commit outside `openspec/` and with
  no uncommitted file outside `openspec/`, run
  `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/train-failure-record/proof/train-head.txt`
  from the worktree (its own script), as a background command of the tool, never with a shell `&`, its
  JSON saved in `proof/train-head-run.txt`; the pr-verifier writes the `train head` row of the `### Gates`
  table of `evidence.md` from that JSON in the shape of D-16, `(base <baseSha>, branch <branchHead>)` at
  its end. Run it again after any later commit outside `openspec/`. Check: the JSON's `result` is
  `passed` with exit 0, `numbered` names `docs/adr/train-failure-record.md`, and
  `node plugins/openspec/hooks/deliver-check.mjs train-failure-record` reports item 1 without a missing
  train head row.
- [x] 5.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; AC-1 to AC-10.

## 6. Review round 1 fixes (phase 6)

Files: `plugins/openspec/hooks/train-loop.mjs` (`TAP_NAME_BYTES`, `tapName`, `copyTaps`, `NAMES_LIST_CHARS`,
`namesWithin`, `renderDetails`, `writeTrainRecord`), `scripts/test-suite-failed.mjs` (`failed`), the
tests of `delivery-train-archives`, `delivery-train-depart`, `delivery-train-after` and `test-suite`.
No other file: `delivery-train-fixtures.mjs` and `scripts/test-suite.mjs` are not edited (the tests use
`reportingSuite` as it is), no test file is added (`scripts/test-map.json` unchanged). Task 6.7 amends
`docs/adr/train-failure-record.md` (decisions 3 and 5) and `docs/openspec-flow.md` ("A red train."), the
files outside `openspec/` that state the limits and the TAP rules (D-12). Each test below is written first and proved by its mutation row (D-14); T-52, T-53, T-54,
T-56 and T-59 pin landed behaviour and pass on the code before their task. The scope is the open
findings of review round 1 (`review.md`) but the warning lines and the test files' times, which are
roadmap follow-ups (`## Workflow follow-up`).

- [x] 6.1 TAP names (D-4): `TAP_NAME_BYTES = 200`, `tapName(prefix, file, taken)` with the hashed name,
  and `copyTaps` naming each file when its turn comes, a name taken when an entry of it is in `dir`.
  T-42, T-45 and T-46 written first, then T-43 and T-44. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-4 (names|collision|in the folder):|train-failure-record D-5 D-9)" plugins/openspec/hooks/delivery-train-archives.test.mjs`,
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-2 long path:" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  and
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-5 long path:" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green; five rows in `proof/mutations.md`.
- [x] 6.2 Copy errors (D-4, D-6): the per-file `try` of `copyTaps`, the `{ file, shown: null, cut: null }`
  answer with its partial file removed, and the `(not kept: the copy failed)` item of `### TAP files`.
  and the removal of a `dir` this call created when no file was copied into it (D-4). T-47, T-48, T-49,
  T-60 and T-61 written first. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-4 (copy error|none copied|folder kept):|train-failure-record D-6 renderDetails)" plugins/openspec/hooks/delivery-train-archives.test.mjs`,
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-8 copy error:" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  and
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-8 copy error:" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green; five rows in `proof/mutations.md`.
- [x] 6.3 The tail fence (D-6): `writeTrainRecord` sizes each tail's fence on the tail with leading
  blanks removed; `fencedLines` (`deliver-check.mjs`) unchanged. T-55 and T-57 written first, then T-56.
  Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-6 (indented fence|fence at line start):|train-failure-record D-6 the details|delivery-train record)" plugins/openspec/hooks/delivery-train-archives.test.mjs`
  and
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-5 indented fence:" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green; three rows in `proof/mutations.md`.
- [x] 6.4 The two name lists (D-5): `NAMES_LIST_CHARS = 4000` and `namesWithin(items, joiner)` for the
  TAP files not kept and the reports not read. T-50 and T-51 written first. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-5 (not kept|reports) list:|train-failure-record D-5 D-9|train-failure-record D-6 renderDetails)" plugins/openspec/hooks/delivery-train-archives.test.mjs`
  and
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-7 tap files:" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green; two rows in `proof/mutations.md`.
- [x] 6.5 The update and budget tests (D-8, D-9), no code change: T-52, T-53 and T-54. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-5 (no report|ignored):|delivery-train P9 depart --update)" plugins/openspec/hooks/delivery-train-after.test.mjs`
  and
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-9 kept runs:" plugins/openspec/hooks/delivery-train-archives.test.mjs`
  green; three rows in `proof/mutations.md`.
- [x] 6.6 The reporter's todo test (D-3) and the archive prefix: the `data.todo` skip of
  `scripts/test-suite-failed.mjs#failed`, T-58 written first (its `todo` option built from pieces);
  T-59. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-3 " plugins/openspec/hooks/test-suite.test.mjs`
  and
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-2 archive:" plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green, `python3 scripts/check.py` green; two rows in `proof/mutations.md`.
- [x] 6.7 The record and the docs that state the limits (D-12): in `docs/adr/train-failure-record.md`,
  decision 3 gains the sentence of D-12 on a TAP file that cannot be copied and decision 5 the sentence
  on the two name lists and the TAP name; in `docs/openspec-flow.md`, "A red train.", the sentence of
  D-12 goes after "and past each limit it says what was left out.", every landed word kept and no `**`
  added. Check: `python3 scripts/check.py` green and
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-12 |delivery-train docs: the documents follow)" plugins/openspec/hooks/delivery-train-after.test.mjs`
  green.
- [x] 6.8 Each test file phase 6 touched, alone: `delivery-train-archives.test.mjs`,
  `delivery-train-depart.test.mjs`, `delivery-train-after.test.mjs` and `test-suite.test.mjs`, each
  through `node scripts/test-suite.mjs plugins/openspec/hooks/<file>`. Check: four files
  `proof/alone-6-<file>.txt`, each with a `0 fail` `suite:` line; `proof/mutations.md` holds 80 rows
  (D-14), each with a failing and a passing `suite:` line; `git status --short` shows no untracked file
  outside `openspec/`.
- [ ] 6.9 Conductor, the real runs of the fix, before review round 2: a node script kept in the
  session's scratch folder, never in the tree, as in 3.14 (`project`, `addChange`, `addArchive`,
  `reportingSuite`; real git and file system), one project per case, each case its section of
  `proof/real-run-review-1.md` with what was run, the exit code, the record text, the listing of
  `openspec/trains/<n>/`, `git log --stat -1` of the train branch and `git status --porcelain` of the
  root before and after: (a) a departure whose leaver's TAP path holds 300 characters; (b) the same on a
  red update; (c) a departure keeping `a.b.test.mjs` and `a/b.test.mjs`; (d) a departure whose TAP folder
  path is held by a file; (e) the same on a red update; (f) a red update whose output holds an indented
  fence line, then a second update after the base is fixed; (g) a red update whose suite writes no
  report; (h) a red update in a project whose `.gitignore` holds `*.tap`; (i) a departure whose report
  names 1,500 failing files, the record's length under 65,536 characters; (j) a red update of a record
  holding a kept run section of 40,000 characters of named tests; (k) an archive taken off red. And
  case (i) of `proof/report-run.txt`, on a scratch copy of the three scripts as in 5.2: a failing todo
  test beside a failing test (the report names the second only). The earlier real runs are kept: the
  inputs of 3.14 (a) to (k), 4.9 (a) to (e) and 5.2 (a) to (h) hold no TAP name past 200 bytes, no two
  paths that flatten alike, no copy error, no indented fence line, no name list past 4,000 characters
  and no todo test, so phase 6 gives them the same output. Check: eleven sections and a defect table in
  `proof/real-run-review-1.md`, case (i) in `proof/report-run.txt`, every scratch project removed.
- [ ] 6.10 Conductor, the simulated train head again (D-16; a commit outside `openspec/` came after the
  last one): after the last commit outside `openspec/` (6.7's at the latest), the command of 5.8 from
  the worktree, as a background command of the tool, its JSON in `proof/train-head-run.txt` and its
  output in `proof/train-head.txt`. Check: the JSON's `result` is `passed` with exit 0 and `numbered`
  names `docs/adr/train-failure-record.md`.
- [ ] 6.11 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, the output in
  `proof/gate-phase-6.txt`; AC-1, AC-2, AC-5, AC-7, AC-8, AC-9.

Evidence of phase 6, for the evidence stage after the gate (the pr-verifier writes `evidence.md`; this is
no task of the implementer): rewrite only the rows whose inputs phase 6 changed, that is the evidence
gate row (6.11 in place of 5.9), the train head row (6.10), the change validation row (`openspec validate
train-failure-record --type change --strict`, the plan changed), the AC-1, AC-2, AC-5, AC-7, AC-8 and
AC-9 rows (their new tests and real runs) and the real runs and mutation proofs section (6.8, 6.9); keep
the phase gate rows 1.4 to 4.8, the two whole-suite rows of 5.1 (phase 6 edits neither
`scripts/test-suite.mjs` nor a fixtures module, the two changes for which `CONTRIBUTING.md` asks a
whole-suite run, so none is planned), the marketplace validation, catalog and agents rows (no manifest,
catalog or agent change) and the AC-3, AC-4, AC-6 and AC-10 rows. The evidence goes in before review
round 2.

## Workflow follow-up

- The delivery numbers ADR [train-failure-record] and writes the release of `release.md` at the merge.
- After the first red train that carries a report, read its record and `openspec/trains/<n>/` and
  record in the retro whether the failing test and its error were found without rebuilding the head.
- Archive the change after the project's review requirements are satisfied.
- Roadmap follow-up, out of this change (review round 1): with `DEVKIT_TRAIN_REPORT_DIR` set, every test
  file's output carries Node's `MaxListenersExceededWarning` lines (`scripts/test-suite.mjs`, the added
  reporters).
- Roadmap follow-up, out of this change (review round 1): `delivery-train-after.test.mjs` and
  `delivery-train-depart.test.mjs` pass the about 180 s of `CONTRIBUTING.md` inside a concurrency-6 run;
  split them at a section heading.
