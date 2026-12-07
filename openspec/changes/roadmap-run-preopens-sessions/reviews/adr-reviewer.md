Verdict: rejected
Commit: adbf983c9c1e581782bf2175439638967cafa4ac

## ADR review — roadmap-run-preopens-sessions

### Findings
- [important] docs/adr/roadmap-run-preopens-sessions.md:4 (Accepted by) and openspec/changes/roadmap-run-preopens-sessions/approval.md — The record says the owner accepted it in the plan approval, but approval.md records a delegated approval relayed by the coordinator, not the owner's own words; ADR 0052 treats a delegated approval as accepting no record. Only the `4 aceito` answer to the two grill questions is the owner's.
- [nit] plugins/openspec/skills/devkit/SKILL.md, part "An item's session", claim bullet (review step) — ADR decision 5 lets the review bench run as ADR 0008's Workflow where the host runs it in the item's session and leaves the choice to the live run; the skill fixes the Agent path. This is allowed by ADR 0008 decision 5 for a turn the owner did not type, but the ADR text should say the choice is pinned until the deferred live run shows otherwise.

ADRs reviewed: `docs/adr/roadmap-run-preopens-sessions.md` (the change's own, unnumbered per ADR 0034 decision 3), ADR 0006, 0008, 0011, 0013, 0014, 0017, 0020, 0022, 0023, 0034, 0039, 0044, 0052 (`docs/adr/`), read through the index of the folder (no README) and the ADR's own Amends and Supersedes lists.

### Findings
See the list above.

### Conformance checked, no finding
- ADR [roadmap-run-preopens-sessions] decisions 1 and 8: `run` prints one `start-session` action per item that needs one, no task is created, `--after task=` is gone, an item held by another machine goes to `noSession` and nothing starts over SSH (`plugins/openspec/hooks/roadmap-loop.mjs` runCmd, sessionNeed).
- Decision 2: `item-turn` writes only when it grants the claim; a waiting or replaced session writes nothing.
- Decisions 3 and 4: the `devkit` skill keeps its typed-only rule; the order is recorded in `orders` under the run file lock before it is printed, an item is ordered once, and `orderReady` applies after, places, load and the train as ADR 0044 decisions 9 and 13 read.
- Decision 6: `guard.mjs` reads an item's session by its marker line, refuses AskUserQuestion, gate-file and owner-file writes and the train pull request for it; `conductedOf` is a file-only copy of `isConducted`, pinned by a test.
- Decision 7: the run's session sweeps, hands delegated gates, dispatches the train first and wakes by file; nothing runs on a timer.
- Decision 9 and 10: ADR 0044's code, hook and text are left in place; ADR 0013 gets a Note only; citations use `ADR [roadmap-run-preopens-sessions]`, which the ADR 0034 renumbering rewrites, and a test accepts both link forms.
- ADR 0036: `scripts/test-map.json` lists the new test file and `run-file.mjs` in the same change.
- The Purpose edit in `openspec/specs/roadmap-conductor/spec.md` is planned in design.md and tasks.md.
- The partial live run is not raised, as instructed.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
