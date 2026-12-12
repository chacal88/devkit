Verdict: rejected
Commit: 616b42fb4ed5e7d4539ab0553b70df8fbc58faf9

## ADR review — board-next-tick-wording

### Findings
- [important] plugins/openspec/hooks/change-loop.mjs:414 (and the pt-BR key `running.item-no-session`), printed by plugins/openspec/hooks/roadmap-loop.mjs:647 — Drifts from ADR 0039 decision 2 (`docs/adr/0039-multi-roadmaps.md`): for a change of a named roadmap the row (also reused under `status-roadmap-row`) says to type `/devkit roadmap`, which with no name runs the default roadmap, so it starts no session for that change (ADR 0054 decision 1); fix: name the roadmap in the command when it is not `default` (this changes the approved AC-2 text and spec delta, so it goes through a plan revision), noting that `roadmap-no-session-lost` already omits the name.
- [nit] docs/openspec-flow.md:327 — The edited paragraph now speaks of a run of item sessions while still opening with "A roadmap run has none any more" and "each change is driven by the tick that claims it", both reversed by ADR 0054 decisions 1, 5 and 9 (`docs/adr/0054-roadmap-run-preopens-sessions.md`); the stale sentences predate this change and the proposal leaves them as a non-goal, so fix them in a follow-up docs line.

ADRs reviewed: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`)

### Conformance

- ADR 0054 decisions 1 and 10: the row tells a run with a recorded task (next tick) apart from a run of item sessions (own session, or none); no order, wake, session start or claim changes.
- ADR 0017 decision 1 and ADR 0042 decisions 1 and 2: the state is still derived in one place; only the text board's row words change, and the JSON board keeps the `ready` reason.
- ADR 0034: no version, changelog line or ADR number is written; the change carries `release.md`.
- No new locked decision is introduced, so no ADR is owed; no `REQUIRES SUPERSEDER`; the repository keeps no open-decisions log.

### Checks run

`python3 scripts/check.py` passed. No test file was run; the gate outputs were read from `proof/`.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
