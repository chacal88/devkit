Verdict: approved
Commit: 0fe30e3e15f8cf2af162fa7fc130b291518c6d1b

## Quality review — board-run-index-nits (round 1)

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs:2349 — When a named roadmap's run file is not written yet, the index lacks it, so readRun(file) still runs once for each unrecorded line or change of that roadmap (a failed read each time), and the board tests always write both files; follow-up: treat a file the index lacks as an empty run without reading it, with one test for that case.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:837 — The comment's claim that the index is read only when a state fact is asked has no test (an eager runIndexOf would keep I1 to I3 green); fix: assert the run file read counts of a collectRoadmap call with neither stages nor outside.
- [nit] plugins/openspec/hooks/guard.mjs:2137 — The shortened header keeps 'read for the session report only (it gates nothing', which was already untrue at the base: hasRoadmapFile and compozyLines in roadmap-loop.mjs call readRoadmap and the latter refuses on null; follow-up: drop that clause.
- [praise] plugins/openspec/hooks/roadmap-named-readers.test.mjs:253 — I1 to I3 compare read counts at one and three changes instead of pinning a number, check the facts against the reader without an index, and each loop has its own mutation (M4, M5) proving its test can fail.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
