Verdict: approved
Commit: 3b125efde415d5623515bc9df9ba27d77b58bd67

## Coverage analysis, board-survives-unreadable-line

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:539 — T18 does not assert the stub's call count, so an unreached failing stub would pass vacuously (other tests assert calls > 0)
- [nit] plugins/openspec/hooks/roadmap-loop.test.mjs:1405 — T13/T14 only check the blocked line is in lines (includes), not that it appears once or in the right place
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:entriesOf — no test exercises state or panel consumers of f.actions with unreadable set; the spec does not list them, so this is a follow-up only

In-scope surfaces: plugins/openspec/hooks (roadmap-loop.mjs, change-loop.mjs MESSAGES, roadmap-board, roadmap-loop and conductor tests and fixtures).
Blocking gaps (8-10 without a plan): 0
Seams checked (mutation runs: 0): the collectRoadmap catch filter (caught by the AC-1, AC-2 and AC-4 tests); the `unreadable` key only on failure (caught by the collectRoadmap key-set test); the entriesOf branch ahead of the 'has no action' throw (caught by the boardPlaces and decideRoadmap tests and the guard test); boardPlaces filing in blocked/stuck with the reason (caught by AC-1, AC-3 in en and pt-BR, AC-6); decideRoadmap and next with one and two places (caught by the AC-5 tests); tick and conducted run (caught by the conductor AC-5 test); stop lock (caught by the stop-lock tests, including the other-error allow/error guard). The openspecFailingFor fixture is guarded by calls > 0 in each test.

### Well covered
- Both error classes caught and any other error still exits 3: AC-1/AC-2 against the AC-4 tests.
- Text board in both languages with the count line: the AC-3 tests.
- Every other board unchanged: AC-6 compares alpha, and default minus x.
- Place kept and nothing started on the unreadable line: the roadmap-loop.test.mjs AC-5 tests.
- A line in flight stays under way: guard test.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
