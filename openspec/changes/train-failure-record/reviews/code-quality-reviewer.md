Verdict: rejected
Commit: ad5c29d3ea1b8a238b83c25fb91057ea727b1780

## Quality review — train-failure-record (round 1)

### Findings
- [blocking] plugins/openspec/hooks/train-loop.mjs:164 — A report can crash the run: tapName is unbounded, so a failing test file path of about 230+ characters makes copyTaps (line 181) throw ENAMETOOLONG (any read or write error there throws too), against "A report there SHALL never change the run's result"; reproduced with a 248-character path: depart throws and no train is made, and depart --update throws after the merge commit, leaving the record at result=passed with the suite red, the next update answers "current" without running it, next says push-train and only devkit-reviews then refuses it as not current; fix: bound the TAP name (truncate plus a short hash of the path), catch per-file copy errors and name the file as not kept, and test both depart and update.
- [blocking] plugins/openspec/hooks/train-loop.mjs:246 — The new run section of a red update (line 723) puts the output tail in a fence that fenceFor sizes only against unindented backticks, while the parser reads indented fences: a tail with one indented ``` line (reproduced end to end) leaves the committed record "a fenced block ... never closes", the next depart --update refuses it and the train is stuck, whereas before this change an update wrote no output into the record; fix: size the tail fence as namedWithin does (strip leading blanks before fenceFor) and add an update test with an indented fence in the output (a pair of such lines also truncates the parsed failure, which the same fix closes).
- [important] plugins/openspec/hooks/train-loop.mjs:164 — Two failing files whose paths flatten alike (a.b.test.mjs and a/b.test.mjs, or two names differing only in non-ASCII characters) get one TAP name: reproduced, the second copy overwrites the first, the record lists the same file twice and one TAP is silently lost, against "SHALL keep each failing file's TAP"; fix: add a suffix when a name is already taken in this copy (or a short path hash) and test it, in the same change as F1.
- [important] plugins/openspec/hooks/train-loop.mjs:238 — The "TAP files not kept" list (and "Reports not read", line 240) names every item with no bound and outside the 40000-character budget: renderDetails on a report of 1500 failing files gives an 84775-character section (one 80371-character line), past the 65536 limit of the pull request body that is the record, so open-train-pr would fail, while release.md says the bounds keep the record a valid body; fix: cap the names listed and count the rest, which needs the D-5/D-9 text and spec revised with it.
- [nit] scripts/test-suite-failed.mjs:18 — A failing todo test emits test:fail and is reported as a failing test (reproduced on Node 22.23.5), and in a file that crashes for another reason it would also suppress the output-tail fallback; devkit's own suite refuses todo tests (check.py), so only synthetic or foreign files reach it; optional: skip events with data.todo.
- [nit] scripts/test-suite.mjs:530 — With the report variable set every file prints MaxListenersExceededWarning (82 lines in proof/whole-suite-session.txt), noise in each file's output of every train run; no result changes; optional: pass the child --disable-warning=MaxListenersExceededWarning when the report reporters are added.
- [nit] openspec/changes/train-failure-record/evidence.md:62 — delivery-train-after.test.mjs (245.0 s) and delivery-train-depart.test.mjs (186.9 s) pass the about-180 s of CONTRIBUTING.md in the concurrency-6 train head run, while the whole-suite runs read 167 s and 125 s and the evidence discloses it; follow-up: split delivery-train-after.test.mjs at a section heading before it grows further.
- [praise] plugins/openspec/hooks/delivery-train-depart.test.mjs — The AC-10 test departs with a copy of devkit's own runner and reporters, so the writer and the reader of the report format are proven against each other rather than only against the hand-built reportingSuite fixture.
- [praise] plugins/openspec/hooks/train-loop.mjs:74 — Report input is treated as untrusted: tapInside refuses absolute paths, .. segments and symlinks and checks the real path, and the unread reasons are fixed strings so no report text reaches the record outside a fence or code span.

### Phases

- Context: the proposal, design, tasks, deltas, ADR draft and evidence were set against the diff. The scope matches the proposal. release.md's "the report never changes a run's result" and "so the record stays a valid pull request body" are contradicted by F1 and F4.
- Architecture: the report folder contract sits with the departure and the runner writes it only when asked; trainOwnAccepts gains one item derived from the record path and its consumers (refusal line, two pinned tests) moved in the same diff. No locked ADR conflict found.
- Line by line: findings below. Deeper security questions (TAP files and error stacks, with machine paths and whatever a test prints, committed to the base branch and put in the pull request body) are accepted by the ADR draft in part and belong to the security-reviewer.

### Observations of earlier stages, weighed

1. MaxListenersExceededWarning: true, F6.
2. Indented fences in the output tail: true, and worse through the new update section, F2. The departure's left-entry tail had the same weakness before this change.
3. Test file times past about 180 s: true only in the train head run, F7.
4. Failing todo test named in the report: true, also on Node 22, F5.
5. Interrupted run leaving a .tap file: no finding. The departure reads only *.json, the folder is under its scratch folder, and the test states it.
6. Two paths flattening to one TAP name: reproduced, F3.
7. Long test path makes the TAP copy throw: reproduced on depart and on depart --update, F1.

### Acceptance and runs

- `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^train-failure-record"` over test-suite, delivery-train-archives, delivery-train-depart and delivery-train-after test files: `suite: 4 files, 57 tests, 57 pass, 0 fail, 55.6s, concurrency 6`. `python3 scripts/check.py`: `all checks passed`. The whole suite was not run.
- The acceptance criteria have real-run output in proof/ (departure, CI, runner) and a train head row; the saved gate, whole-suite and mutation files were sampled (headers, suite and failure lines), not read line by line, and the mutations were not applied again.
- F1 to F4 were reproduced with throwaway scripts in the session scratch folder that import this worktree's fixtures and train-loop.mjs (run with plain node, TMPDIR=/var/tmp). For F5 one bare `node --test` was run on a scratch todo file outside the tree; that departs from the machine rule on how tests are run. `git status --porcelain` of the worktree stayed empty.

### Summary
- 7 findings (2 blocking, 2 important, 3 nit) + 2 praise; open: F1, F2, F3, F4, F5, F6, F7; fixed: none; refuted: none
