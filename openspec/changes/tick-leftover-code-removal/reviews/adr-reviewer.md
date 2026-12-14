Verdict: approved
Commit: 217bb0dff6546ab45a369bfff324b270e1a9fba4

## ADR review — tick-leftover-code-removal

### Findings
- [important] openspec/specs/roadmap-coordination/spec.md:545 — Canonical SHALLs still requiring the watch's delete-the-task line, the tick's prompt hook and the tick fetch (round 1) · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] openspec/specs/roadmap-coordination/spec.md:135 — Canonical requirements tying a run to its recorded task (stop, number change, coordinator stop) (round 1) · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] openspec/changes/tick-leftover-code-removal/specs/roadmap-coordination/spec.md:138 — Board scenario said the row goes on at the next tick (round 1) · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] docs/openspec-flow.md:317 — Owner-lines list named a scheduled task left by an earlier release (round 1) · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] plugins/openspec/skills/devkit/SKILL.md:320 — The drive passed a --lang value from the deleted tick note (round 1) · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [nit] openspec/changes/tick-leftover-code-removal/specs/coordination-locks/spec.md:157 — Stale wording in the delta's own MODIFIED blocks (round 1); the listed phrases are gone, two scenario titles remain (see F8) · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [nit] plugins/openspec/hooks/run-file.mjs:232 — readConductor still parses task.cron and task.at, which nothing reads; the proposal notes only that the task reading can go in the retro
- [nit] openspec/changes/tick-leftover-code-removal/specs/coordination-locks/spec.md:278 — Scenario title 'A run whose file records its task, its item sessions or its end' (and 'The typed session of a conducted run', line 254) still names the task the requirement no longer counts; reword the title

ADRs reviewed: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0051 (`docs/adr/0051-tick-firing-in-another-folder.md`), ADR 0008 (`docs/adr/0008-reviews-as-a-workflow.md`). No open-decisions log found.

### Re-review

All five round 1 important findings are closed by the round 1 fix commit: the requirements that still described the tick or the task-only run are in the deltas (MODIFIED or REMOVED+ADDED), the board scenario points at the row 'The row of a ready change says whether a session goes on with it', the flow page no longer lists a leftover task among the owner lines, and 'The drive' defines `<l>` as the language of the `--lang` flag in `<settings>`. The delegated-gate replacement matches ADR 0054's statement that the run's session records delegated answers in its sweep. The `ship-change` merge resolution (the `boarded` row now says the run's session departs the train) agrees with ADR 0054 decision 10. `hooks.json` holds no tick entry.

### Conformance

No locked ADR is contradicted. ADR 0054 decision 10 (delete the tick's leftover code) is what this change implements, and `run.task` is kept only so the typed run can clear and name it. The two open nits do not block.

### Checks run and depth

No test or suite was run (a train owns the machine). Specs, the flow page, the skill, the changed hook lines and the ADR were read by diff and grep, not line by line across the whole 151-file diff.

### Summary
- 8 findings (0 blocking, 5 important, 3 nit) + 0 praise; open: F7, F8; fixed: F1, F2, F3, F4, F5, F6; refuted: none
