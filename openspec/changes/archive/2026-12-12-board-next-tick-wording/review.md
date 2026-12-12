# Review: board-next-tick-wording, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 616b42f |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | 616b42f |
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 616b42f |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 616b42f |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] plugins/openspec/hooks/change-loop.mjs:414 (and the pt-BR key `running.item-no-session`), printed by plugins/openspec/hooks/roadmap-loop.mjs:647 — Drifts from ADR 0039 decision 2 (`docs/adr/0039-multi-roadmaps.md`): for a change of a named roadmap the row (also reused under `status-roadmap-row`) says to type `/devkit roadmap`, which with no name runs the default roadmap, so it starts no session for that change (ADR 0054 decision 1); fix: name the roadmap in the command when it is not `default` (this changes the approved AC-2 text and spec delta, so it goes through a plan revision), noting that `roadmap-no-session-lost` already omits the name.
- spec-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:647 (reached for named roadmaps through line 495); spec delta, requirement "The row of a ready change says how it goes on" — Spec ambiguity resolved silently: a ready change of a named roadmap's items run with no session prints "has no session: type /devkit roadmap again to start one - roadmap <name>", but bare /devkit roadmap runs only the default roadmap (roadmap-coordination, "A repository holds named roadmaps beside the default one", scenario "No name runs the default roadmap"), so the typed command does not start that session (/devkit roadmap <name> would); the delta writes the bare command, as the existing roadmap-no-session-lost line does, and no scenario or test covers a named roadmap. Say in the delta whether the row names the roadmap or the bare command is accepted (a delta edit is a plan revision).
- code-quality-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:647 — A named roadmap's change reaches this row through line 495 and reads `type /devkit roadmap again ... - roadmap <name>`, but the bare command runs openspec/roadmap.md (docs/openspec-flow.md:313), so it starts no session for that item; no test or real run covers this row, though tasks.md H-2 declares it. Fix: for a named run, say `/devkit roadmap {name}` (pass the name from line 495 as a parameter, default run unchanged), with a test of the named-roadmap row; this revises the spec delta, H-2 and H-3.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: board-next-tick-wording, round 2

Path: agents · range `616b42fb..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 59cb61e |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 59cb61e |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 59cb61e |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 59cb61e |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
