Verdict: approved
Commit: 0b4a6add98b5247378367bade3dd5b9848bb742c

## Spec review — tick-skips-unreadable-line

### Findings
- [important] openspec/specs/roadmap-conductor/spec.md, Requirement "A tick claims at most one item" (lines 61-66) — That requirement still says a tick SHALL claim "the first ready item in roadmap order with no claim or a stale one", while the delta of roadmap-coordination "A roadmap line whose change cannot be read is shown blocked" (scenarios "A tick that reaches such a line first" and "A tick with only such a line ready") has the tick pass such an item or claim nothing; the delta neither amends nor cross-references it, so the exception should be stated there or the human should say which text governs. · refuted: The 'first ready item' clause is already narrowed by other roadmap-conductor requirements with no cross-reference, and the delta's explicit SHALL NOT claim states which rule governs / openspec/specs/roadmap-coordination/spec.md already makes an unreadable line blocked with 'no run SHALL start anything on it'; a duplicate id is barred the same way with no amendment to the conductor requirement / The base requirement already puts an unreadable line in the blocked group, so it is not a ready item under roadmap-conductor, a rule other requirements already narrow without amending it
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1776 (itemTurnCmd) — Follow-up, pre-existing and declared out of scope in requirements.md: item-turn still claims an item without reading its next step, although the same requirement says "no run SHALL start anything on it"; typed runs install no tick (roadmap-conductor "A typed run creates no scheduled task"), so the new skip reaches only runs of an earlier task and the typed `/devkit roadmap tick`.

In-scope specs: openspec/changes/tick-skips-unreadable-line/specs/roadmap-coordination/spec.md (delta), openspec/specs/roadmap-coordination/spec.md, openspec/specs/roadmap-conductor/spec.md

### Coverage

The one requirement the delta modifies is "A roadmap line whose change cannot be read is shown blocked"; its rows are listed per scenario.

| Requirement / scenario | Status |
|------------------------|--------|
| Tick rule: no claim, no new hold, next ready item, one `lines` entry per line left in the person's language | covered |
| Tick rule: the tick's session shows each entry (SKILL.md, step 1 of `### A tick`) | covered |
| A tick with such a line | covered |
| A tick that reaches such a line first | covered |
| A tick with only such a line ready | covered |
| Any other failure stops the tick | covered |
| A tick that leaves no line | covered |
| The eight scenarios kept from the base (boards, run without a task, stop lock) | covered (text unchanged in the delta; the shared read moved to `readNext`/`readAction` with the same error rule) |
| roadmap-conductor "A tick claims at most one item" | partial (spec text, see the findings) |

Scope creep: none found. The `readNext`/`readAction` extraction is the refactor the proposal states, and the SKILL.md wording (never translate, shorten or rephrase) stays within "show each entry" and AC-5.

Recorded decisions: ADR 0044 decision 3 (a tick claims only an unclaimed or stale item) is not contradicted; no open decision is presupposed.

No test was run in this review; coverage was judged from the code, the tests in the diff and the saved proof.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F2; fixed: none; refuted: F1
