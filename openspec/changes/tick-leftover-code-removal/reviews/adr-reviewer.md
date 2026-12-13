Verdict: rejected
Commit: f4cde704c93ac58c6acb04c601dae08896532331

## ADR review — tick-leftover-code-removal

### Findings
- [important] openspec/specs/roadmap-coordination/spec.md:545 — Canonical SHALLs the delta leaves untouched still require deleted behaviour that the reading rule (tick as an actor) cannot reinterpret: the watch ends "after it has shown the line about deleting the task" (the `@run` line is gone), "the tick's prompt hook SHALL never fetch" with its scenario "The prompt hook" (lines 670-682), and "`run`, `next`, `tick`, `helper-next` and `wait` SHALL fetch" (line 632) (drifts from ADR 0054 decision 10, `docs/adr/0054-roadmap-run-preopens-sessions.md`; AC-6). Fix: add the three requirements to the delta (MODIFIED, or REMOVED+ADDED where a scenario goes).
- [important] openspec/specs/roadmap-coordination/spec.md:135 — Canonical requirements still tie a run to the recorded task, against the new "a task-only run file is no conducted run": "Stopping a run" says a run with an earlier task records its end as the removed requirement "A task an earlier run left is blocked and named once" says (in fact `endRun` records no end for it), "The number can change during a run" counts it as under way, and `coordination-locks` "The roadmap coordinator does not stop" (line 359) excludes a file that records a task, so a task-only file falls under no stop rule (ADR 0054 decision 10; the proposal says these task-based requirements were modified). Fix: modify the three in the delta to say what the code does.
- [important] openspec/changes/tick-leftover-code-removal/specs/roadmap-coordination/spec.md:138 — The MODIFIED "The board places each open change by its state" now sets its scenario in an item-sessions run but still says the row "says it goes on at the next tick"; that row and `running.next-tick` are deleted, and the same delta says "No row SHALL name a tick" (ADR 0054 decision 10; AC-6). Fix: say the row is the one "The row of a ready change says whether a session goes on with it" gives.
- [important] docs/openspec-flow.md:317 — The rewritten "Where you answer" paragraph says a scheduled task an earlier release left becomes a line of the run's file (`ownerWaits`) once the run ended; this change deletes the `@run` line, and only the typed `run`/`stop` reply names the task (ADR 0054 decision 10; AC-6). Fix: drop that item from the list of owner lines.
- [important] plugins/openspec/skills/devkit/SKILL.md:320 — "The drive" (also lines 323, 324, 329) still passes `--lang <the note's language>`; the note was the deleted tick hook's, and the new preamble defines `<pack>`, `<session>` and `<settings>` only, so the item and run sessions are told to read a value that does not exist (ADR 0054 decision 10). Fix: name the language of the `--lang` flag in `<settings>`.
- [nit] openspec/changes/tick-leftover-code-removal/specs/coordination-locks/spec.md:157 — The delta's own MODIFIED blocks keep stale wording: "records none of the three" after the list became two, a scenario titled "records its task, ...", a reference to "The typed session of a conducted run may stop", which this delta removes (lines 177, 182), and "the reason says the ticks drive each change" while the guard now says the item sessions do. Fix: reword these lines and point at "The typed session of a run of item sessions may stop".
- [nit] plugins/openspec/hooks/run-file.mjs:227 — ADR 0054 decision 10 deletes the task fields the typed run no longer uses, but `readConductor` still parses `task.cron` and `task.at`, which nothing reads, and the `task-left` gate id and its phrases (`standing-answers.mjs:10`) lose their only writer; H-2 and the proposal keep them on purpose. Fix: keep only `task.id`, or note the rest for the follow-up that removes the `task` reading.

ADRs reviewed: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0051 (`docs/adr/0051-tick-firing-in-another-folder.md`), ADR 0008 (`docs/adr/0008-reviews-as-a-workflow.md`), ADR 0004 (`docs/adr/0004-devkit-per-project.md`), ADR 0049 (`docs/adr/0049-coordination-cleanup.md`). No open-decisions log was found.

### Conformance

- ADR 0054 decision 10: the `tick` verb, `tick-gate.mjs` and its `UserPromptSubmit` entry are deleted; no code path of the pack reads the scheduler's envelope. Deleting the hook also ends what ADR 0051 and ADR 0044 decision 2 decided, which decision 9 and 10 of ADR 0054 cover; no superseding record is required. ADR 0051 stays `accepted` with no note, as the plan's "accepted ADRs are not edited" chooses.
- ADR 0054 decision 5 and ADR 0008 decision 5: removing the tick exception from `review-change` leaves item sessions on the Agent path, which decision 5 allows.
- No locked ADR is contradicted. The findings are specs, a document, a skill and a small code leftover that drift from the decision's intent.

### proof/modified-requirements.md

The eight rows match the eight MODIFIED requirements whose statement text differs from the main specs, and the `SHALL` count is unchanged in every MODIFIED requirement (checked by script). The rows saying no test drives the `Stop` hook with a task-only run state a test gap, not an ADR matter; the predicate is pinned by T6. The table judges only statements the change touched, so it does not show findings 1, 2 and 6.

### Checks run and depth

`gen-agents.mjs --check`, `gen-catalog.py --check` and `check.py` passed on this head. No test file or suite was run. Test files were inspected through their diffs for imports and process spawns (ADR 0041), not line by line. The raw outputs under `proof/` other than `modified-requirements.md` were not used: they are test evidence, outside the conformance remit.

### Summary
- 7 findings (0 blocking, 5 important, 2 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6, F7; fixed: none; refuted: none
