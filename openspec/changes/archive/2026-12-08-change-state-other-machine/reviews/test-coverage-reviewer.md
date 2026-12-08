Verdict: approved
Commit: e9a2c035526a357b8beb48edb1703127c0ff85ef

## Coverage analysis — change-state-other-machine (ae7a7fb2..e9a2c035)

### Findings
- [nit] plugins/panel/hooks/screens.test.tsx:310-369 — No test pins the remote line's 'no error line' claim: a remote row whose id has an entry in v.errors.states is not asserted to draw no caption; moving the error lookup above the machine branch would stay green. Low risk, the branch returns before the lookup.
- [praise] plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs:342-449 — The probe seam (probeStates selection by claim or held place, all-null on one unreadable selected change, runIndex throw) has one test per guard condition, with the real state command as oracle and a setup assertion for the no-machine claim.
- [praise] plugins/panel/hooks/screens.test.tsx:322-388 — Remote line drawing is pinned per field (sub, right, marks, time, accent, tint, no press, no machine row), against the row's own state only, in both languages, plus a capture of a real run as fixture, so no impossible fixture.

In-scope surfaces: plugins/openspec (change-loop.mjs, roadmap-loop.mjs), plugins/panel (roadmap-panel.ts, types)
Blocking gaps (8-10 without a plan): 0
Seams checked: stateEntries ids selection → caught by roadmap-named 'stateEntries with ids' (order, single read per run file, throw, id wins, ids null); probeStates selection and failure → caught by upfront-check AC-1 tests (claimed here, placed here with other claim, unclaimed, other machine's claim, one unreadable makes all null, runIndex throw, no-machine claim); status --json key order and state key → caught by round-29 AC-4 and AC-1 tests; remoteStateOf / rowStateOf (less stageResults, root null, key order, bad shapes, silent machine, older probe) → caught by roadmap-board AC-2/AC-3 tests and upfront-check status --board tests; outside rows via rowStateOf → caught by upfront-check AC-2 AC-3 outside test; parseBoard of remote state → model.test; panel stateLine reuse and remote branch → screens.test; panel pane without a state read and no press → panel.test (mutation runs: 0, none needed; no suite run, per the brief)

### Well covered
- probe states of status --json: upfront-check.test.mjs AC-1 tests, one per selection condition and failure mode.
- Remote board row state (D-2): roadmap-board.test.mjs and upfront-check.test.mjs, including the ask-once count and the silent and older-probe cases.
- Panel remote line (D-4): screens.test.tsx and panel.test.tsx, including the owes line, Now box and band not counting the remote row.
- stateEntries ids: roadmap-named.test.mjs, with the read-once count.

No blocking or important gap. The refactor of the local line into stateLine is held by the existing local-line tests in screens.test.tsx, which this diff leaves unchanged.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
