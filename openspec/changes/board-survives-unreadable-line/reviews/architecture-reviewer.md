Verdict: approved
Commit: 3b125efde415d5623515bc9df9ba27d77b58bd67

## Architecture review: board-survives-unreadable-line

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:238 — New key line.unreadable nearly duplicates the existing blocked-why.unreadable; the entry's why:'unreadable' path via stateRow is bypassed by the board branch. Reuse one key if stateRow ever renders it.

Analyzed: owners (collectRoadmap is the single reader of each open line's nextAction; the new catch follows the precedent at roadmap-loop.mjs:800; entriesOf and boardPlaces consume f.unreadable; line.unreadable sits with the other line.* messages in both languages); boundaries (the catch is narrow, LoopUsageError and FlowUsageError only, and other errors still rethrow, so exit 3 is kept; an unreadable line gets no action, so no stage or start, and keeps its place; LoopRefusal extends LoopUsageError and is now also caught for open lines, but refusals do not come from nextAction); contract consumers (f.unreadable is an additive optional key, absent when no line failed; the board gains only a reason text in the stuck group; no field is removed or renamed); deletion tests (no new module or home, so none to apply); ADR (no new structural decision, none needed).

No blocking or important findings.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
