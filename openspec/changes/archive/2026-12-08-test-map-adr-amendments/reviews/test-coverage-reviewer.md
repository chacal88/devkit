Verdict: approved
Commit: d9ecca13fe2ca78f4129d5ac39864e2a1bf27cd9

## Coverage analysis — test-map-adr-amendments

### Findings
- [praise] plugins/openspec/hooks/test-suite.test.mjs:2582 — The new case drives the real map through selectTests in both tiers, asserts the exact selection, and asserts a no-key control selects none, so removing or mistyping the key goes red.
- [nit] plugins/openspec/hooks/test-suite.test.mjs:2591 — The 'the listed test reads the ADR' includes() check is a loose substring match; it would pass if the filename only appeared in a comment (roadmap-board.test.mjs line 582 mentions ADR 0017 but the line 1095 reader does read the file), low risk.

In-scope surfaces: scripts/test-map.json, plugins/openspec/hooks (test-suite).
Blocking gaps (8-10 without a plan): 0
Seams checked: ADR 0017 key -> selectTests full tier -> caught by the new test-suite case; direct tier -> same case; key absent -> same case (none, count 1); key lists only roadmap-board and it is not slow -> same case (mutation runs: 0).

No home path found in the change folder or the map. The deliberate omission of change-loop-remote-state-locate.test.mjs (slow, forbidden under a document key by test-map-hub-links) is declared in requirements.md and is not a gap of this change.

### Well covered
- An edit of ADR 0017 selects roadmap-board.test.mjs in the full and direct tier; the test pins both the data and the absence control.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
