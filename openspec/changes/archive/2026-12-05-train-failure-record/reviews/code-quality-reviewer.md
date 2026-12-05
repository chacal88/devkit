Verdict: approved
Commit: 29fdc4fbd92bff1c5774e510c8695c4bec8162d5

## Quality review — train-failure-record (round 2)

### Findings
- [blocking] plugins/openspec/hooks/train-loop.mjs:164 (round 1 numbering) — A report can crash the run: tapName is unbounded, so a long failing test file path makes copyTaps throw ENAMETOOLONG (any read or write error there throws too), stopping depart and leaving depart --update half done; the name is now bounded to 200 bytes with a hash, each copy has its own try, and departure and update tests cover both. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [blocking] plugins/openspec/hooks/train-loop.mjs:246 (round 1 numbering) — An output tail with an indented fence line left the committed record unreadable and the train stuck; every tail fence is now sized with leading blanks removed (fenceAround), with a round-trip test and a two-update test. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [important] plugins/openspec/hooks/train-loop.mjs:164 (round 1 numbering) — Two failing files whose paths flatten alike got one TAP name and one TAP was lost; a taken name is now hashed and never overwritten, with tests for the collision, a pre-existing file and both names taken. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [important] plugins/openspec/hooks/train-loop.mjs:238 (round 1 numbering) — The TAP files not kept and the reports not read were named with no bound (84775 characters for 1500 files); each list now stops at 4000 characters per owner and counts the rest, the plan and spec are revised, and real run (i) gives a 46206-character record. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [nit] scripts/test-suite-failed.mjs:19 — A failing todo test was reported as a failing test; the reporter now skips events with data.todo, with a test and real run (i) in proof/report-run.txt. · fixed in 27dd34124154176efc8987b7c6540d4e33707a38
- [nit] scripts/test-suite.mjs:530 — With the report variable set every file prints MaxListenersExceededWarning, noise in each train run's output with no result changed; still present, recorded as a follow-up in tasks.md (Workflow follow-up).
- [nit] openspec/changes/train-failure-record/evidence.md:75 — delivery-train-after.test.mjs and delivery-train-depart.test.mjs pass the about 180 s of CONTRIBUTING.md in loaded runs (272.3/189.8 s in the phase 6 gate, 280.0/198.4 s in the train head run; 150.2/109.7 s alone); recorded as a split follow-up in tasks.md.
- [praise] plugins/openspec/hooks/delivery-train-depart.test.mjs:871 — The AC-10 test departs with a copy of devkit's own runner and reporters, so the writer and the reader of the report format are proven against each other.
- [praise] plugins/openspec/hooks/train-loop.mjs:101 — Report input is treated as untrusted: tapInside refuses absolute paths, .. segments and symlinks and checks the real path, and the unread reasons are fixed strings.
- [nit] plugins/openspec/hooks/train-loop.mjs:56 — The 4000-character list bounds are per owner and the record as a whole is not bounded: a synthetic writeTrainRecord with 1500 failing files per leaver gives 48888, 58235 and 67582 characters for 1, 2 and 3 leavers, past the 65536 of a pull request body; the plan and release.md claim no whole-record bound and the case is far-fetched; follow-up: one per-record budget for the two lists, or cut the body given to gh.
- [nit] plugins/openspec/hooks/train-loop.mjs:208 — A name is tested as taken with existsSync, which follows links, so a committed dangling symlink at a TAP name counts as free and the copy writes through it to its target (reproduced with a direct copyTaps call), although an entry of that name is in the folder; optional: test with lstatSync.
- [nit] docs/adr/0047-train-failure-record.md:65 — Decision 5 still says the TAP files past 20 are named ('the rest named') beside the new sentence that names them only up to 4,000 characters, and docs/openspec-flow.md:761 says 'per list' where the ADR and release.md say per list and owner; optional: align the three wordings.
- [praise] plugins/openspec/hooks/delivery-train-archives.test.mjs:1038 — The partial-copy test makes a real EFBIG write under a file size limit and first asserts its own premise (the error code and a partial file left), so it cannot pass vacuously.

### Phases

- Context: round 2, so the check is the round 1 findings and the lines changed in `ad5c29d3..HEAD` (31 paths). Phase 6 of `tasks.md` is ticked, and the code, tests, ADR draft and docs sentence match it. `git diff 27dd3412 HEAD -- . ':!openspec'` is empty and `dbc861cf` is an ancestor of HEAD. The new spec requirements and scenarios (name limit, uniqueness, copy errors, list bounds, todo test, indented fence, ignored TAP, no report) each have a test among those run below.
- Architecture: the fixes stay in `train-loop.mjs` and the failing-tests reporter; `fencedLines` and the record's parser are unchanged, and no cross-package contract moves. No locked ADR conflict found in the changed lines.
- Line by line: `tapName`, `copyTaps`, `namesWithin`, `renderDetails`, `fenceAround`, the `data.todo` skip and the new tests. Nothing blocking or important found. The symlink corner (F11) is for the security-reviewer if wanted.

### Observations, weighed

1. Test file times past about 180 s in the gate: true (`proof/gate-phase-6.txt`: 272.3 s and 189.8 s). Both are under 180 s alone, the split is recorded as a follow-up, and it stays a nit (F7). Phase 6 added tests to both files, so the follow-up should not wait long.
2. Bounds per owner, several large leavers not bounded as a whole: true, measured, F10. It needs about three leavers with some 1500 failing files each in this synthetic shape, and no claim of the revised plan is contradicted, so it is a nit.
3. `proof/gate-phase-6.txt` names no commit or exit code: true, and `evidence.md` says so. The row carries the `suite:` line and names the file with the `selected` lines, and the train head run at `27dd3412` records exit 0 with 65 files and 4679 tests, so no finding.
- MaxListenersExceededWarning, recorded follow-up: accepted as out of the plan's scope; it is output noise only (F6). It was not re-derived beyond the proof files and the reporter arguments at `scripts/test-suite.mjs:530`.

### Acceptance and runs

- `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^train-failure-record"` over `test-suite.test.mjs`, `delivery-train-archives.test.mjs`, `delivery-train-depart.test.mjs` and `delivery-train-after.test.mjs`: `suite: 4 files, 79 tests, 79 pass, 0 fail, 76.6s, concurrency 6` (load average about 3 to 5). `python3 scripts/check.py`: `all checks passed`. The whole suite and the own-files gate were not run.
- `proof/real-run-review-1.md`: its 11 cases read `Result: **pass**` and its defect table reads none; case (i) of `proof/report-run.txt` shows the report naming the failing test and not the todo one. `proof/mutations.md` holds 80 rows, each with a failing and a passing `suite:` line (checked by script); `proof/mutations-extra.md` holds 2. The mutations were not applied again.
- The large proof files (`gate-phase-6.txt`, `train-head.txt`, the four `alone-6-*.txt`, `real-run-review-1.md`, `report-run.txt`) were opened by their summary, selection, result and failure lines and by excerpts, not line by line.
- F10 and F11 were reproduced with two throwaway scripts in the session scratch folder, run with plain `node` and `TMPDIR=/var/tmp`; they import `train-loop.mjs` and are no test run. `git status --porcelain` of the worktree stayed empty.

### Summary
- 10 findings (2 blocking, 2 important, 6 nit) + 3 praise; open: F6, F7, F10, F11, F12; fixed: F1, F2, F3, F4, F5; refuted: none
