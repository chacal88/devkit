Verdict: rejected
Commit: ad5c29d3ea1b8a238b83c25fb91057ea727b1780

## Coverage analysis — train-failure-record, round 1

### Findings
- [important] plugins/openspec/hooks/train-loop.mjs:272 (writeTrainRecord tail fence) via :723 — [7] new red-update section with an output tail holding an odd number of indented ``` lines - failure: the tail 'actual:\n ```\nsuite: 1 fail' writes a record parseTrainRecord rejects ('a fenced block ... never closes', reproduced), so the next depart --update after the base is fixed stops on an unreadable record; at the fork point a red update wrote no tail of its own (the departure's leaver tails carry the same flaw as inherited debt), and no test feeds an indented fence in a tail - write in: plugins/openspec/hooks/delivery-train-after.test.mjs (realGit, openTrain + updateWith with a suite printing one indented fence, assert recordOn parses and a second update runs), or a writeTrainRecord/parseTrainRecord round trip beside 'D-6 the details parse away' in delivery-train-archives.test.mjs
- [important] plugins/openspec/hooks/train-loop.mjs:723 — [6] red depart --update with a suite that writes no report - failure: if the run section were added only when r.report is set, the rewritten record would hold no '## Failure of run <k>' section and lose the output tail (spec 'A red update records its failing tests', design D-8) and no test goes red: every AC-5/D-9 update uses a reporting suite, and the P9 test (delivery-train-after.test.mjs:60-77) asserts the exit, reply, error text, recorded result and that '## Runs' exists, never the new section - write in: delivery-train-after.test.mjs, extend that P9 test to assert the section starts with the heading and the fenced 'base-broke-it' tail and that no openspec/trains/1/ folder is committed
- [important] plugins/openspec/hooks/train-loop.mjs:726 — [5] forced add of the TAP folder in updateTrain - failure: with a project .gitignore of '*.tap', dropping '-f' here leaves the run-<k>__*.tap file out of the record commit while the record names it, and no test goes red: IGNORES_TAPS is used only by the departure test (delivery-train-depart.test.mjs AC-1 AC-2); openTrain in delivery-train-after.test.mjs has no ignore rule - write in: delivery-train-after.test.mjs, give one AC-5 openTrain project a '.gitignore' of '*.tap' and keep the lastCommit assertion
- [important] plugins/openspec/hooks/train-loop.mjs:269 — [5] D-9 budget over kept run sections - failure: removing the runFailures strings from the spent characters lets a second red update name tests past 40000 characters of failing-test text per record (the pull request body bound) and no test goes red: 'D-9 bound' (delivery-train-after.test.mjs:177) fills the budget from the leaver's kept text only, with no earlier run section; D-6 and D-8 green rewrite run sections far below the bound - write in: delivery-train-after.test.mjs, or a writeTrainRecord case in delivery-train-archives.test.mjs with a kept runFailures string holding a 40000-character entry and a new red owner that must name none
- [important] plugins/openspec/hooks/train-loop.mjs:164-186 (tapName, copyTaps) — [5] long test file path in a readable report - failure: a taps[].file of about 270 characters makes copyTaps throw ENAMETOOLONG (reproduced), which neither departTrain nor updateTrain catches, so the departure aborts although the spec says a report never changes the run's result; no test goes red (devkit's own paths are far shorter; a consumer's own report writer can send one) - write in: delivery-train-archives.test.mjs beside the D-5 D-9 copyTaps cases, plus one departure case in delivery-train-depart.test.mjs with reportingSuite taps
- [nit] scripts/test-suite-failed.mjs:18 — [4] failing todo test - failure: a test:fail event of a todo test is not skipped, so a { todo: true } test that throws is reported as a failing test (reproduced on Node 22.23.5, not only Node 26), and in a red file it spends the 50-test and 40000-character limits; no test goes red - write in: test-suite.test.mjs, the 'D-3 the failed reporter' case with a todo probe
- [nit] plugins/openspec/hooks/train-loop.mjs:164 — [3] two test paths flattening to one TAP name ('a/b.test.mjs' and 'a.b.test.mjs' both give base__a.b.test.mjs.tap, reproduced): the second copy overwrites the first and the record names the same file twice; no test covers a collision - write in: delivery-train-archives.test.mjs, copyTaps case
- [nit] plugins/openspec/hooks/train-loop.mjs:606 — [3] the owner prefix <kind>-<id> for an archive leaver is not pinned: the departure TAP assertions read use change leavers, so a hard-coded 'change-' prefix stays green - write in: delivery-train-depart.test.mjs with addArchive and reportingSuite
- [nit] scripts/test-suite.mjs (runFile reporters); openspec/changes/train-failure-record/proof/report-run.txt:27 — [2] with DEVKIT_TRAIN_REPORT_DIR set Node prints MaxListenersExceededWarning in each file's output (recorded in evidence.md, 82 lines in the whole suite with the variable set); no AC-9 test pins the file's output against it, and the line can enter the 20-line fallback error of a file with short output
- [nit] openspec/changes/train-failure-record/evidence.md (note on test file times) — slow test files: delivery-train-after.test.mjs (245.0 s) and delivery-train-depart.test.mjs (186.9 s) pass the about-180 s of CONTRIBUTING.md in the concurrency-6 train head run while under it alone (139.6 s, 101.6 s); not a coverage gap, split at section headings if the train run confirms it
- [praise] plugins/openspec/hooks/delivery-train-depart.test.mjs (AC-10, AC-1 smallest red prefix) — the runner-to-departure seam is protected end to end by a copy of devkit's own runner, and '{run}' in the reported name pins that the kept details come from the smallest red prefix's run
- [praise] plugins/openspec/hooks/delivery-train-archives.test.mjs (D-1 readReport) — readReport's refusals (version, shape, '..', absolute, symlink, through a symlinked folder, a folder, missing) are each asserted with their fixed reason, and a refused report is shown to contribute nothing

Range: dbc861cfe0a4815949fd3c5b9d3a77c6d7c2f853..HEAD

In-scope surfaces: scripts/test-suite.mjs, scripts/test-suite-failed.mjs, scripts/test-map.json, plugins/openspec/hooks (train-loop.mjs, deliver-check.mjs, change-loop.mjs messages), their tests and fixtures, docs/openspec-flow.md, CONTRIBUTING.md.
Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 0):
- runner env -> reporters -> report file: caught by test-suite.test.mjs AC-9 tests (failing test, load/left file, green, selected none, usage error, missing folder, interrupted, variable hidden) and by depart AC-10
- departTrain report folder per run -> smallest red prefix -> left details -> TAP commit: caught by depart AC-1 AC-2, AC-1 smallest red prefix, AC-1 held, the five AC-7 tests
- emptied and base-red ends, outside folder cleared: caught by the depart AC-3 and AC-4 tests
- updateTrain run section, kept details, commit: caught by after AC-5 (two tests), D-8 green, D-9 bound; gaps F1, F2, F3, F4
- report -> TAP names and record rendering/rewrite: caught by the archives D-1, D-5 D-9 and D-6 tests; gaps F5, F7
- trainOwnAccepts record-folder -> --ci: caught by after D-11, AC-6 W1-W3, other number, prefix, sibling, no record, the three D-15 tests
- train-base-red reply with {where}: caught by depart P8 base-red and AC-4 report (English)

Test run: `TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 --test-name-pattern=train-failure-record` over test-suite, delivery-train-depart, delivery-train-after and delivery-train-archives test files: `suite: 4 files, 57 tests, 57 pass, 0 fail, 56.2s, concurrency 3` (load before 1.04).

Reproductions (F1, F5, F6, F7): scratch scripts under the session scratchpad importing the worktree's modules, and for F6 one scratch probe file run with plain `node` and the failed reporter's flags (no `--test`), outside scripts/test-suite.mjs. One temporary folder those scripts made under /var/tmp was removed. The tree stayed clean.

Earlier observations weighed: (1) F9; (2) F1 (the departure side is inherited, the red update's new section is not); indented fences in a test's name or error are covered by the D-6 hostile cases; (3) F10; (4) F6; (5) not a finding: the AC-9 interrupted test pins that no .json is written, and the departure reads no TAP without one; (6) F7; (7) F5.

The raw gate and whole-suite logs under proof/ not listed in read were treated as outside this remit.

### Well covered
- a report never changes a run's result: depart AC-8 (no report, other part, unread, green) and the test-suite AC-9 exit-code cases
- limits through a real departure: the five AC-7 tests plus the archives D-5 D-9 boundary cases (exact fit, one short)
- the record-folder rule: accepted and refused paths through --ci on trains a real departure and update made

### Summary
- 10 findings (0 blocking, 5 important, 5 nit) + 2 praise; open: F1, F2, F3, F4, F5, F6, F7, F8, F9, F10; fixed: none; refuted: none
