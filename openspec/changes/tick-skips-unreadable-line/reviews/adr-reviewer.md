Verdict: rejected
Commit: 0b4a6add98b5247378367bade3dd5b9848bb742c

## ADR review — tick-skips-unreadable-line

### Findings
- [important] openspec/changes/tick-skips-unreadable-line/proposal.md:54 (Decisions cited) and release.md:8 — The plan rests on ADR 0044 decision 3 ("A tick claims one item and conducts it from its own session"), which ADR 0054 decision 9 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) reverses for a typed run, and never cites ADR 0054, whose decisions 1 and 10 say a typed run records no task and never reaches the tick; the release note still announces the fix as "a tick of a conducted roadmap run". Fix: cite ADR 0054 and say in the proposal and release note that the fix reaches only runs that still record a scheduled task.
- [important] plugins/openspec/hooks/roadmap-loop.mjs:1915-1920 (conductCmd) and 1802-1811 (itemTurnCmd); requirements.md:49 — The live path of a typed run still orders and claims an unreadable line (neither function reads its next step), so the tick's readiness and the order's readiness now differ, against the intent of ADR 0054 decision 4 (`docs/adr/0054-roadmap-run-preopens-sessions.md`, order when ready by the readiness the tick uses); requirements.md declares both out of scope without saying this is the only path a typed run takes, and I found no follow-up line for it in openspec/roadmaps/coordinator.md. Fix: record a follow-up roadmap line for `conduct` and `item-turn` to apply `readAction`, and tell the plan's approver (widening this change instead is a plan revision).
- [nit] openspec/changes/tick-skips-unreadable-line/proposal.md:39 (Limit) — A run whose only ready item is unreadable now lets every five-minute firing reach the model and print the same entry, which drifts from ADR 0044 decision 2's cost-free empty tick (`docs/adr/0044-helper-conductor.md`, Consequences and Review trigger); it is declared as a limit but cites no record. Fix: name ADR 0044 decision 2 in the Limit bullet, or carry it to the tick-code deletion line of ADR 0054 decision 10.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0020 (`docs/adr/0020-a-change-can-run-on-another-machine.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 decision 5 (`docs/adr/0037-fast-suite.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0051 (`docs/adr/0051-tick-firing-in-another-folder.md`, context only), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`).

Conformance checked: the tick derives the next step through `unplacedAction` and `nextAction` and stores no new state (ADR 0017 decision 1); a line left gets no claim and no hold, and the tick's session asks the owner nothing (ADR 0044 decisions 3 and 5, kept by ADR 0054); `takeOver` records no claim (ADR 0020 decision 1); the change carries a release note and writes no version or ADR number (ADR 0034); the gate is the own-files selection with no whole suite (ADR 0036, ADR 0037). No locked ADR is violated, no new ADR is needed for the diff, and I found no open-decisions log. No tests were run.

### Notes

- An edit of release.md or proposal.md to close F1 makes the recorded plan approval stale (ADR 0052 decision 3).
- Outside the ADR remit, not counted as a finding: tasks.md task 1.6 joins two gate commands with `&&`, while docs/conventions.md (the devkit-lite gate rule) asks for one literal command per gate row.

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
