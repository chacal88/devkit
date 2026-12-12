Verdict: approved
Commit: 5a3b2f796cdb4f0bd0d2d6124b1472c62048bf0d

## Spec review — hold-since-keeps-first-at

### Findings
- [nit] openspec/changes/hold-since-keeps-first-at/specs/change-state/spec.md, requirement "Each entry carries the time its state began" — The delta says the hold keeps its first time "while the same hold is recorded again" with no limit, but a claim dropped before the drive records (stale sweep, or helper-release) starts a new time: recorded in requirements.md, tasks.md and test C-7, not in the delta, release.md or docs/openspec-flow.md.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2184-2195 (helperNext, held action); proposal.md Non-goals — The held action helper-next prints keeps state.since as this record's time while state --change now gives the first time; declared a non-goal and outside "The command and next agree" (which is scoped to next outside a roadmap run), so no requirement is broken.

In-scope specs: openspec/specs/change-state/spec.md, openspec/changes/hold-since-keeps-first-at/specs/change-state/spec.md; cross-cutting, the claim and wake-up requirements of openspec/specs/roadmap-conductor/spec.md ("A tick claims at most one item", "A helper drives its item to its next wait and releases it", "The repeats of a wake-up end with a new state or with the wait"). Recorded decisions cross-checked: ADR 0017, ADR 0044 decision 3, ADR 0054 decisions 4 and 5; none is contradicted (a kept time is a record in the run file, not a stored state).

No test file or suite was run in this review, as the round asks; the results below are read from proof/ and evidence.md.

### Coverage
| Requirement / scenario (Each entry carries the time its state began) | Status |
|---|---|
| Requirement: a place, load or after hold keeps the time it began while the same hold is recorded again | covered (see F1 for the dropped-claim limit) |
| The same hold recorded again (tick and item turn; at and wake-up unchanged) | covered |
| Another hold, or work in between | covered |
| The change's opening is work handed | covered |
| A hold that does not say when it began | covered |
| A held change; A record with no readable time; No record decides the state | covered |
| A stage in flight; A wait on GitHub in flight; A line for the owner; A declared end | covered (branches not edited) |
| The rest of the entry; The board and next | covered (the board reads the same changeState) |
| The time changes no text output (baseline) | covered (no message key or output field added) |

### Scope
No scope creep found: the product diff is the two helpers, the claim writes of tickCmd and itemTurnCmd, helperEnd, one line of helperNext, the two optional run-file keys, the one line of changeState and two sentences of docs/openspec-flow.md, each derived from the requirement. The two tick-join tests added at the base merge go beyond the plan's count of sixteen and are stated in evidence.md.

Process note, outside the spec remit: evidence.md discloses that the scratch edit of task 1.8 was undone with git checkout on one file instead of editing the line back.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
