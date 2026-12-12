Verdict: approved
Commit: 59cb61e59efdf0d97a739427e3fabf5d0ff3f53a

## ADR review — board-next-tick-wording

### Findings
- [important] plugins/openspec/hooks/change-loop.mjs:414 (and the pt-BR key `running.item-no-session`), printed by plugins/openspec/hooks/roadmap-loop.mjs:650 — Drifts from ADR 0039 decision 2 (`docs/adr/0039-multi-roadmaps.md`): for a change of a named roadmap the row (also reused under `status-roadmap-row`) says to type `/devkit roadmap`, which with no name runs the default roadmap, so it starts no session for that change (ADR 0054 decision 1); fix: name the roadmap in the command when it is not `default` (this changes the approved AC-2 text and spec delta, so it goes through a plan revision), noting that `roadmap-no-session-lost` already omits the name. · fixed in 20aa2c41
- [nit] docs/openspec-flow.md:327 — The edited paragraph now speaks of a run of item sessions while still opening with "A roadmap run has none any more" and "each change is driven by the tick that claims it", both reversed by ADR 0054 decisions 1, 5 and 9 (`docs/adr/0054-roadmap-run-preopens-sessions.md`); the stale sentences predate this change and the proposal leaves them as a non-goal, so fix them in a follow-up docs line.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:635 — For a run typed with `round <k>` the no-session row's command carries no round, so typing it starts sessions for every pending item of the roadmap, not only that round's (ADR 0054 decision 1, ADR 0039 decision 3; `docs/adr/0039-multi-roadmaps.md`); the row's statement stays true and `run-file.mjs` records no round for the board to read, so at most add it to the follow-up on `roadmap-no-session-lost`.

ADRs reviewed: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`). ADR 0054 and ADR 0039 were read in full in this round; the others are checked as in round 1, since the fix touches none of their subjects.

### Conformance

- ADR 0039 decision 2: a change of a named roadmap now reads `/devkit roadmap <name>`, both on the default board (`boardPlaces` passes the listing roadmap's name) and on that roadmap's own facts; the default roadmap's row is unchanged byte for byte. The round 1 finding is closed, with tests in e24d9a62 and the plan revision approved after round 1.
- ADR 0054 decisions 1 and 10: only the row's words change; no order, wake, session start, claim or run-file field changes.
- ADR 0017 decision 1 and ADR 0042 decisions 1 and 2: the state is still derived in one place, and the JSON board keeps the `ready` reason.
- ADR 0034: the change's own diff (`origin/main...HEAD`) writes no version, changelog line or ADR number; it carries `release.md`.
- No new locked decision is introduced, so no ADR is owed; no `REQUIRES SUPERSEDER`; the repository keeps no open-decisions log.

### Checks run

`python3 scripts/check.py` passed. No test file was run; the gate outputs were read from `proof/`.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F2, F3; fixed: F1; refuted: none
