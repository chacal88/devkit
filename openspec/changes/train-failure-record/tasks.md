<!-- devkit-stage tasks result=passed attempt=2 commit=0c6a9fb5d8de41543c2e18b3d4f56f612d2de4b3 -->
# Tasks

Change: `train-failure-record` · Date: 2026-12-04 · Owner: Kaue (chacal88) · Base: the branch was cut
from `ab50de69` and merged `origin/main` at `02f69625` in `bad9a2a7` (three lines of
`openspec/roadmaps/coordinator.md` only, no code) · PRD / tech spec: n/a (`proposal.md`, `design.md`, `requirements.md`, `decisions.md`,
`release.md`). The record is `docs/adr/train-failure-record.md`, cited `ADR [train-failure-record]`;
no task numbers it, bumps a version, writes a `CHANGELOG.md` line or moves a CI pin: the delivery
writes them at the merge (`release.md`, ADR 0034).

Work only in this change's worktree, on its branch. Every name, text, field, rule and test is in
`design.md` (D-1 to D-14, the test table T-1 to T-21); the implementer copies them and makes no design
choice. Test first in every task that adds a test: write it, see it fail on the code before the task,
then make it pass. Before a test is changed, name its invariant, the layer that owns it and the suite
it lives in (CLAUDE.md; D-10 names them for T-14). Run test files through `node scripts/test-suite.mjs
<file>`, never a bare `node --test`; on the Avell set `TMPDIR=/var/tmp` for every run. A task that adds,
moves or removes a script or a test edits `scripts/test-map.json` in the same commit. Leave no scratch
file in the tree, and end every task with `git status --short`.

Every gate is one backticked command, run as written; each `&&` part is its own `pass` row in
`evidence.md`, the selective part with the run's `selected` lines and its `suite:` line (CLAUDE.md), and
its output saved under `proof/`. No gate runs the whole suite; the two whole-suite runs `CONTRIBUTING.md`
asks of a change to `scripts/test-suite.mjs` and to a fixtures module are conductor tasks of phase 5,
run in the background of the tool, never with a shell `&`, with no other suite on the machine and
`uptime` recorded beside each.

Order with the siblings (the coordinator's, `design.md` "Overlap with the siblings"):
`train-ci-citation-allowlist` lands first, `train-draft-boarding` second, this change third. Phases 1
and 2 touch nothing either sibling edits and run now. Phase 3 (`writeTrainRecord`, `leftOf`, `departTrain`,
`updateTrain`) and phase 4 (`trainCheck`) wait until both siblings have landed on `main`, and begin by
merging `origin/main`; in a `/devkit change` run the merge's conflicts go to the tdd-implementer at
once.

| AC | Tasks |
| --- | --- |
| AC-1 | 3.3, 3.4, 3.7 |
| AC-2 | 3.3, 3.4, 3.7 |
| AC-3 | 3.5 |
| AC-4 | 3.5, 3.6 |
| AC-5 | 2.3, 3.8 |
| AC-6 | 4.2, 4.3 |
| AC-7 | 2.2, 3.4 |
| AC-8 | 2.1, 2.2, 3.4 |
| AC-9 | 1.1, 1.2, 1.3 |
| AC-10 | 3.7, 5.2 |

## 1. The runner's report (phase 1)

- [ ] 1.1 Add `scripts/test-suite-failed.mjs` (D-3), with T-6 in
  `plugins/openspec/hooks/test-suite.test.mjs` written first; in the same commit add the key
  `scripts/test-suite-failed.mjs` to `scripts/test-map.json` with the two test files of D-13, and make
  `tree()` of `test-suite.test.mjs` copy the new reporter beside `test-suite-ran.mjs`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-3"` green, and
  `node scripts/test-suite.mjs --own-files --direct` prints no map problem.
- [ ] 1.2 In `scripts/test-suite.mjs#runFile` and `#main` (D-2): the two reporters per file when the
  variable is set, the deletion of `DEVKIT_TRAIN_REPORT_DIR` from every child, `result.failed` and
  `result.tap` in `finish` (the `FAIL` and `LEFT` entries with no test name), the report written after
  the summary, none on an interrupt or a usage error, the empty report for an `--own-files` run that
  selected nothing, and one header-comment line. Tests T-1 to T-5 in `test-suite.test.mjs`, written
  first. Check: `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-9"` green, and
  `node scripts/test-suite.mjs --test-name-pattern="^suite-speed env"` green.
- [ ] 1.3 `CONTRIBUTING.md`, the suite's environment paragraph (D-12): the runner removes
  `DEVKIT_TRAIN_REPORT_DIR` from each file and, when it is set, writes the report with each failing
  file's TAP; no measured time is edited. Check: `python3 scripts/check.py` green and
  `node scripts/test-suite.mjs --test-name-pattern="^suite-speed AC-8"` green.
- [ ] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-9.

## 2. The departure's helpers (phase 2)

Only functions no sibling edits: `runSuite`, `findCulprit`, the constants and new helpers of
`plugins/openspec/hooks/train-loop.mjs`. Nothing calls the new helpers yet; `departTrain`,
`updateTrain` and `writeTrainRecord` are not touched.

- [ ] 2.1 `runSuite(worktree, suite, env, reportDir = null)`: sets the variable after `cleanOf` only
  with a folder and answers `{ ok, output, report }` (`report` null without one); `readReport(dir)`
  with D-1's checks in their order, its fixed `why` texts and the real-path rule for `taps[].path`
  (D-1). T-17 in `delivery-train-archives.test.mjs`, written first, asserting every `why` as exact text. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-1"` green, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs` green with no test
  changed.
- [ ] 2.2 The constants of D-5 and of D-9 (`ERROR_LINES`, `TESTS_NAMED`, `TAP_BYTES`, `TAP_FILES`,
  `TESTS_TEXT_CHARS = 40000`), `keepDetails`, `copyTaps`, `spanFor` and `renderDetails` with its
  per-record budget, each subsection written only when it has an item, the count line in its singular
  and plural forms and the unread names through `spanFor` (D-5, D-6, D-9, ADR [train-failure-record]
  decision 5). T-19 and T-21 in `delivery-train-archives.test.mjs`, written first. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-(5 D-9|6 renderDetails)"` green.
- [ ] 2.3 `readFailureDetails(text)` (D-6). T-20 in `delivery-train-archives.test.mjs`, written first,
  on hand-written record texts holding fences, backticks and `## ` lines inside the tail. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record D-6 readFailureDetails"` green.
- [ ] 2.4 `findCulprit(m, probe, redOutput, redRun = null)` answers `{ index, output, run }` (D-7); the
  three `delivery-train P8 bisect` tests unchanged and green. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^delivery-train P8 bisect"` green.
- [ ] 2.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-5, AC-7, AC-8 (helpers).

## 3. The departure keeps the failing tests (phase 3)

This phase does not start until `train-ci-citation-allowlist` and then `train-draft-boarding` have both
landed on `main`; its first step merges `origin/main` into the branch.

- [ ] 3.1 Conductor: merge `origin/main` (both siblings landed) into the branch; record in
  `proof/sibling-shape.md` the merged base's commit and the shapes of `writeTrainRecord`,
  `departTrain` (with every end that writes `emptyRecordFile`), `updateTrain`, `parseTrainRecord` and `trainCheck`'s `trainOwnAccepts` and refusal
  message as they landed; when a name or a shape differs from `design.md` ("Overlap with the
  siblings", D-6, D-7, D-11), edit `proposal.md`, `design.md` and `tasks.md` in the merge's commit
  (CLAUDE.md), and run by name the tests the base added since `ab50de69`
  (`git diff ab50de69..origin/main --stat -- '*.test.mjs'`). Check: `proof/sibling-shape.md` names the
  merged commit, and those tests are green.
- [ ] 3.2 Add `reportingSuite({ fail, tests, taps })` to `plugins/openspec/hooks/delivery-train-fixtures.mjs`
  (D-14). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs`
  green with no test changed yet.
- [ ] 3.3 `writeTrainRecord`: writes `renderDetails`'s text after an owner's tail with one budget per
  record, takes a left entry's `details` and `kept` and the record's `runFailures` (D-6, D-9); `leftOf`
  copies `details` and `kept` (D-6). T-16 in
  `delivery-train-archives.test.mjs`, written first; `delivery-train record: the record the departure
  writes parses back to what was written ...` unchanged and green. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record D-6 the details|delivery-train record)"` green.
- [ ] 3.4 `departTrain`: the `test` closure's report folders and runs, a red leaver's `run` from
  `found.run`, and `detailsOf` (D-6), which turns it into the entry's `details` at the end (D-7), its TAP files copied into `openspec/trains/<n>/` and added in the record's commit
  with `git add -f` for the folder, made only when a TAP file is kept (D-4). T-7, T-8, T-9 (with the 40,000-character limit) and T-10 in `delivery-train-depart.test.mjs`,
  written first; `delivery-train AC-7: two changes that pass alone and fail together ...` unchanged and
  green. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-(1|2|7|8) |delivery-train AC-7)"` green.
- [ ] 3.5 `departTrain`'s ends that commit nothing: the emptied train's folder
  `<git common dir>/devkit-trains/<n>/` (removed at every such end, made only at the first copy, the
  empty ends 3.1 found from `train-draft-boarding` included) and the `base-red` record with its
  `runFailures` section, its `record` field and its folder (D-4, D-7), with `writeTrainRecord`'s Boarded
  section unchanged (heading, header and separator rows, no data row). T-11 (with the departure that
  keeps no TAP file) and T-13 written first; T-14 changed as D-10 says
  (invariant, layer and suite named in the commit message); `delivery-train P8: a train that empties
  ...` and `train-empty-failure-text AC-4: ...` unchanged and green. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-(3|4) |delivery-train P8|train-empty-failure-text)"` green, and
  the fixture's root checkout status unchanged in T-11 and T-13.
- [ ] 3.6 The reply `train-base-red` in both languages of `MESSAGES` in
  `plugins/openspec/hooks/change-loop.mjs` (D-10). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(delivery-train loop: the new train replies|delivery-train P8: a culprit first with a red base)"` green.
- [ ] 3.7 T-12 in `delivery-train-depart.test.mjs`: a departure whose command is a copy of devkit's own
  runner names the failing test of `plugins/openspec/hooks/red.test.mjs` and commits its TAP (D-14); in
  the same commit add `plugins/openspec/hooks/delivery-train-depart.test.mjs` to the key
  `scripts/test-suite-ran.mjs` of `scripts/test-map.json` (D-13). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^train-failure-record AC-10"` green, and the file's
  time on its `=== ... pass <s>` line recorded in `proof/depart-time.txt`.
- [ ] 3.8 `updateTrain` (D-8): its own report folder, the `## Failure of run <k> after merging` section,
  the kept parts of the record, the TAP files added (`git add -f` for the folder) in the update's one
  commit. T-15 in
  `delivery-train-after.test.mjs`, written first; the three `delivery-train P9 depart --update` tests
  unchanged and green. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-5|delivery-train P9 depart --update)"` green.
- [ ] 3.9 `docs/openspec-flow.md`, "The delivery train" (D-12): "The departure.", "The record." and "A
  red train." say the report folder, the failing tests, the TAP folder, the limits (the record's
  40,000-character limit included), the emptied train's folder and the `base-red` record and reply; the
  CI section is phase 4's. Check: `python3 scripts/check.py` green and
  `node scripts/test-suite.mjs --test-name-pattern="^delivery-train docs: the documents follow"` green.
- [ ] 3.10 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-1, AC-2, AC-3, AC-4, AC-5, AC-7, AC-8, AC-10.

## 4. devkit-reviews accepts the train's own folder (phase 4)

This phase does not start until `train-ci-citation-allowlist` and `train-draft-boarding` have landed on
`main` and phase 3's merge of `origin/main` holds them (merge the base again first when `main` moved
since 3.1). It holds every edit of `trainCheck` and the implementation of this change's
`reviews-check` delta.

- [ ] 4.1 Grep `plugins/**/*.test.mjs` of the merged base for `own commits change only`, `the roadmap
  files and`, `trainOwnAccepts` and the sibling's refusal message, and list in `proof/sibling-shape.md`
  every test that asserts the message or the accepted paths (D-11). Check: the list is in the file, and
  each listed test is a row added to `design.md` D-14 when 4.2 changes what it asserts.
- [ ] 4.2 `plugins/openspec/hooks/deliver-check.mjs#trainOwnAccepts` gains the entry for
  `openspec/trains/<n>/` of the pull request's own number, and `trainCheck`'s refusal message names
  the folder after the record (D-11). T-18 in `delivery-train-after.test.mjs`, written first;
  `delivery-train AC-6: devkit-reviews judges each boarded change ...`, the three `release-note AC-3
  trainCheck` tests and the sibling's tests in `delivery-train-after.test.mjs` and
  `release-note.test.mjs` unchanged and green. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(train-failure-record AC-6|delivery-train AC-6|release-note AC-3 trainCheck)"` green, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs` green.
- [ ] 4.3 `docs/openspec-flow.md`, the CI section (D-11): the train's own commits may also change the
  folder `openspec/trains/<n>/` of the same number, written after the words the sibling left for the
  record. Check: `node scripts/test-suite.mjs --test-name-pattern="^delivery-train docs: the documents follow"`
  green and `python3 scripts/check.py` green.
- [ ] 4.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; AC-6.

## 5. Validation (phase 5)

- [ ] 5.1 Conductor: the whole suite once with no `TMPDIR` override in the machine's default environment
  (`node scripts/test-suite.mjs`, on the Avell with `TMPDIR=/var/tmp` as the machine needs), and once
  from a Claude Code session with its own `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set and
  `DEVKIT_TRAIN_REPORT_DIR` set to a scratch folder, as `CONTRIBUTING.md` asks of a change to
  `scripts/test-suite.mjs` and to a fixtures module; each run's output under `proof/` with `uptime`,
  before the first review round. Check: both runs end `suite:` with `0 fail`, and the second's folder
  holds one report with no failing test.
- [ ] 5.2 Conductor: a real run of the runner's report: on a scratch copy of the three scripts and one
  failing and one passing test file, `DEVKIT_TRAIN_REPORT_DIR=<scratch folder> node scripts/test-suite.mjs`
  and the same without the variable; the report, the folder's listing and both exit codes saved in
  `proof/report-run.txt`. Check: the report names the failing test with its error and one `.tap`, and
  the run without the variable leaves the folder empty.
- [ ] 5.3 Conductor: `proof/depart-time.txt` (3.7) and the evidence gate's line for
  `delivery-train-depart.test.mjs` read against the 180 s of `CONTRIBUTING.md`; past 160 s the new
  `train-failure-record` tests move to `plugins/openspec/hooks/delivery-train-report.test.mjs` (no test
  renamed), with the map edit in the same commit, and 5.4 applies. Check: the time is in `evidence.md`,
  under 160 s or with the split done.
- [ ] 5.4 Only when 5.3 split the file: `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs`
  green, its output in `proof/test-tmp.txt` (a pull request that adds a test file under `plugins/` runs it
  by name; `--own-files` does not select it). Check: the file's line is `pass`.
- [ ] 5.5 `openspec validate train-failure-record --type change --strict` and `claude plugin validate .`
  pass. Check: both exit 0, outputs in `proof/validate.txt`.
- [ ] 5.6 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; AC-1 to AC-10.

## Workflow follow-up

- The delivery numbers ADR [train-failure-record] and writes the release of `release.md` at the merge.
- After the first red train that carries a report, read its record and `openspec/trains/<n>/` and
  record in the retro whether the failing test and its error were found without rebuilding the head.
- Archive the change after the project's review requirements are satisfied.
