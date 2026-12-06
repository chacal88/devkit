Verdict: rejected
Commit: 3b125efde415d5623515bc9df9ba27d77b58bd67

## Quality review — board-survives-unreadable-line (round 1)

### Findings
- [important] openspec/changes/board-survives-unreadable-line/requirements.md AC-5 vs specs/roadmap-coordination/spec.md 'A run with such a line' — AC-5 claims no behaviour changes in run/tick, but collectRoadmap now catches the usage errors for every caller, so next/stop lock go from exit 3 to exit 0 with a blocked line; the spec delta states the new behaviour. Plan claim contradicts the diff.
- [nit] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:539 — T18 does not assert the openspec stub call count, so the test could pass without reaching the unreadable line; the other tests assert calls > 0.
- [nit] plugins/openspec/hooks/roadmap-board.test.mjs (T13/T14) — The tests check only that the blocked line is in lines, not its full text or language.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:757-766 — Narrow catch (LoopUsageError and FlowUsageError only), rethrow of everything else, and the unreadable key added only when a line failed; guard tests cover the rethrow and the absent key. Reuses the existing blocked-why.unreadable message.
- [praise] plugins/openspec/hooks/roadmap-loop-fixtures.mjs:246 — openspecFailingFor counts calls so tests can prove the failing path was reached.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 2 praise; open: F1, F2, F3; fixed: none; refuted: none
