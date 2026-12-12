# Review: tick-skips-unreadable-line, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 2 | 2 | 0 | 0b4a6ad |
| spec-reviewer | approved | 0 | 0 | 1 | 1 | 0b4a6ad |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 0b4a6ad |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 0b4a6ad |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | 0b4a6ad |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] openspec/changes/tick-skips-unreadable-line/proposal.md:54 (Decisions cited) and release.md:8 — The plan rests on ADR 0044 decision 3 ("A tick claims one item and conducts it from its own session"), which ADR 0054 decision 9 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) reverses for a typed run, and never cites ADR 0054, whose decisions 1 and 10 say a typed run records no task and never reaches the tick; the release note still announces the fix as "a tick of a conducted roadmap run". Fix: cite ADR 0054 and say in the proposal and release note that the fix reaches only runs that still record a scheduled task.
- adr-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:1915-1920 (conductCmd) and 1802-1811 (itemTurnCmd); requirements.md:49 — The live path of a typed run still orders and claims an unreadable line (neither function reads its next step), so the tick's readiness and the order's readiness now differ, against the intent of ADR 0054 decision 4 (`docs/adr/0054-roadmap-run-preopens-sessions.md`, order when ready by the readiness the tick uses); requirements.md declares both out of scope without saying this is the only path a typed run takes, and I found no follow-up line for it in openspec/roadmaps/coordinator.md. Fix: record a follow-up roadmap line for `conduct` and `item-turn` to apply `readAction`, and tell the plan's approver (widening this change instead is a plan revision).

## Refuted by verification
- spec-reviewer — [important] openspec/specs/roadmap-conductor/spec.md, Requirement "A tick claims at most one item" (lines 61-66) — That requirement still says a tick SHALL claim "the first ready item in roadmap order with no claim or a stale one", while the delta of roadmap-coordination "A roadmap line whose change cannot be read is shown blocked" (scenarios "A tick that reaches such a line first" and "A tick with only such a line ready") has the tick pass such an item or claim nothing; the delta neither amends nor cross-references it, so the exception should be stated there or the human should say which text governs. · refuted: The 'first ready item' clause is already narrowed by other roadmap-conductor requirements with no cross-reference, and the delta's explicit SHALL NOT claim states which rule governs / openspec/specs/roadmap-coordination/spec.md already makes an unreadable line blocked with 'no run SHALL start anything on it'; a duplicate id is barred the same way with no amendment to the conductor requirement / The base requirement already puts an unreadable line in the blocked group, so it is not a ready item under roadmap-conductor, a rule other requirements already narrow without amending it (3 of 3)

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: tick-skips-unreadable-line, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | f2512f3 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
