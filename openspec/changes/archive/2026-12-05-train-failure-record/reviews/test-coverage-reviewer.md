Verdict: approved
Commit: 29fdc4fbd92bff1c5774e510c8695c4bec8162d5

## Coverage analysis — train-failure-record, round 2

### Findings
- [important] plugins/openspec/hooks/train-loop.mjs:336 (writeTrainRecord tail fence) via :787 — [7] a red-update tail holding an indented ``` line wrote a record parseTrainRecord rejected and no test fed one; now fenced with fenceAround and covered by 'D-6 indented fence' (left and run sections) and 'AC-5 indented fence' (a second update reads the record). · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [important] plugins/openspec/hooks/train-loop.mjs:787 — [6] no test would go red if a red update with no report lost its run section; 'AC-5 no report' in delivery-train-after.test.mjs now asserts the whole section (heading and fenced tail), the record-only commit and no TAP folder. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [important] plugins/openspec/hooks/train-loop.mjs:790 — [5] the forced add of the TAP folder in updateTrain was unpinned; 'AC-5 ignored' runs a red update under a '*.tap' .gitignore and asserts the commit holds the run's TAP (mutation row: -f removed fails it). · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [important] plugins/openspec/hooks/train-loop.mjs:333 — [5] the budget spent by kept run sections was unpinned; 'D-9 kept runs' writes a kept section holding a 40000-character entry and asserts the new run names no test and counts it. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [important] plugins/openspec/hooks/train-loop.mjs:179-220 (tapName, copyTaps) — [5] a long test file path made copyTaps throw with no test red; names are now bounded and copy errors per file, covered by 'D-4 names', 'AC-2 long path', 'AC-5 long path', the 'D-4 copy error', 'none copied', 'folder kept', 'both taken' and 'partial' cases and the two 'AC-8 copy error' end-to-end tests. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [nit] scripts/test-suite-failed.mjs:19 — [4] a failing todo test was reported as a failing test; the data.todo skip is in and 'D-3 todo' runs the reporter on a failing todo test beside a failing one. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [nit] plugins/openspec/hooks/train-loop.mjs:179 (tapName) — [3] two paths flattening to one TAP name overwrote each other untested; 'D-4 collision' and 'D-4 in the folder' assert both files and their contents. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [nit] plugins/openspec/hooks/train-loop.mjs:670 — [3] the <kind>-<id> prefix of an archive leaver was unpinned; 'AC-2 archive' in delivery-train-depart.test.mjs asserts the committed archive-gamma__ TAP file. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [nit] scripts/test-suite.mjs (runFile reporters); openspec/changes/train-failure-record/proof/report-run.txt:27 — [2] with DEVKIT_TRAIN_REPORT_DIR set each file's output still carries Node's MaxListenersExceededWarning, no AC-9 test pins the output against it and it can enter the 20-line fallback error; recorded as a follow-up in tasks.md '## Workflow follow-up' (no line found under openspec/roadmaps/), changes no result or exit code.
- [nit] openspec/changes/train-failure-record/evidence.md (note on test file times) — slow test files: delivery-train-after.test.mjs and delivery-train-depart.test.mjs read 272.3 s and 189.8 s in proof/gate-phase-6.txt and 280.0 s and 198.4 s in the train head run, past the about 180 s of CONTRIBUTING.md (150.2 s and 109.7 s alone); recorded as a follow-up in tasks.md '## Workflow follow-up' (no line found under openspec/roadmaps/), not a coverage gap.
- [praise] plugins/openspec/hooks/delivery-train-depart.test.mjs (AC-10, AC-1 smallest red prefix) — the runner-to-departure seam is protected end to end by a copy of devkit's own runner, and '{run}' in the reported name pins that the kept details come from the smallest red prefix's run.
- [praise] plugins/openspec/hooks/delivery-train-archives.test.mjs (D-1 readReport) — readReport's refusals (version, shape, '..', absolute, symlink, through a symlinked folder, a folder, missing) are each asserted with their fixed reason, and a refused report is shown to contribute nothing.

Range: ad5c29d3ea1b8a238b83c25fb91057ea727b1780..HEAD (re-review: the round 1 findings and the lines changed since).

In-scope surfaces: plugins/openspec/hooks/train-loop.mjs, scripts/test-suite-failed.mjs, the delivery-train-after, delivery-train-archives, delivery-train-depart and test-suite test files, docs/openspec-flow.md, docs/adr/0047-train-failure-record.md and the change folder.
Blocking gaps (8-10 without a plan): 0. No new coverage finding on the changed lines.

Seams checked (mutation runs by this review: 0; the author's rows in proof/mutations.md and proof/mutations-extra.md were read, not applied again):
- tapName length limit and hashed name: caught by archives 'D-4 names', depart 'AC-2 long path', after 'AC-5 long path'
- taken names (same call, earlier file in the folder, both taken): caught by 'D-4 collision', 'D-4 in the folder', 'D-4 both taken'
- per-file copy error, partial file removal, removal of a folder made for nothing: caught by 'D-4 copy error', 'D-4 partial', 'D-4 none copied', 'D-4 folder kept', and the departure and update 'AC-8 copy error' tests
- tail fence in left and run sections: caught by 'D-6 indented fence', 'D-6 fence at line start', 'AC-5 indented fence'
- the two bounded name lists: caught by 'D-5 not kept list' and 'D-5 reports list' (3999, 4000, 4001 and a single name over)
- kept run sections spending the budget: caught by 'D-9 kept runs'
- updateTrain with no report and with an ignore rule: caught by 'AC-5 no report', 'AC-5 ignored'
- todo skip in the failed reporter: caught by 'D-3 todo'
- archive prefix: caught by 'AC-2 archive'

Test run: `TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 --test-name-pattern=train-failure-record` over test-suite, delivery-train-depart, delivery-train-after and delivery-train-archives test files, node v22.23.5: `suite: 4 files, 79 tests, 79 pass, 0 fail, 78.2s, concurrency 3`, exit 0. `git status --porcelain` stayed empty.

Observations weighed: (1) the test files' times are F10; the follow-up is acceptable out of this change's scope, since no behaviour goes unprotected by it. The MaxListenersExceededWarning is F9, same judgement; both follow-ups are written in tasks.md only, so they need a roadmap line to outlive the archive. (2) The 40,000 characters are one budget per record in writeTrainRecord, the 4,000 are per list and owner, and output tails and TAP lists are uncounted, as proposal.md states; the tests pin the bounds as specified, so this is not a coverage gap. (3) proof/gate-phase-6.txt ends with `suite: 65 files, 4679 tests, 4679 pass, 0 fail, 745.6s, concurrency 6` and `all checks passed`, and evidence.md says it names no commit or exit line; not a coverage finding.

The long raw logs (proof/gate-phase-6.txt, proof/train-head.txt, proof/alone-6-*.txt) were read by their suite, failure and file-time lines, not line by line; proof/real-run-review-1.md was sampled (header, section list, case (f), defect table).

### Well covered
- a copy that fails halfway: 'D-4 partial' provokes a real EFBIG in its own process and asserts its premise before the behaviour
- a record stays readable across updates: 'AC-5 indented fence' runs a second update on the record the first wrote
- the list limits: asserted under, at and over the bound with the written text compared exactly

### Summary
- 10 findings (0 blocking, 5 important, 5 nit) + 2 praise; open: F9, F10; fixed: F1, F2, F3, F4, F5, F6, F7, F8; refuted: none
