Verdict: approved
Commit: 5bfefb9a22505967d9aea727ba63f79d9e6f65d3

## Coverage analysis — test-map-documents-scanner

### Findings
- [praise] plugins/openspec/hooks/test-suite.test.mjs:2387 — The edited deepEqual pin goes red when the scanners entry is dropped; proof/red-pin.txt and proof/mutation.txt show it.
- [nit] scripts/test-suite.mjs:203 — The S8 selection of a scanner on a scanned path is covered by the existing AC-8 tests; this change adds none. The map entry is the only new data, and the pin covers it. No action.

In-scope surfaces: scripts/test-map.json (data), plugins/openspec/hooks/test-suite.test.mjs (pin)
Blocking gaps (8-10 without a plan): 0
Seams checked: map entry to S8 selection (scripts/test-suite.mjs:203) -> caught by the edited AC-8 pin and the existing S8 tests; the gate-direct selected line shows the documents test selected by scripts/test-map.json (mutation runs: 0, the author's own mutation is in proof/mutation.txt)

### Well covered
- The new scanners entry: the pin asserts the exact six names in order, and a dropped entry fails it (proof/mutation.txt).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
