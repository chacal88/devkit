Verdict: approved
Commit: 0b734ffdcc8be99b49e3bd5965e6c4445ef4f0d8

## Coverage analysis — delivery-live-config-readers (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:LIVE_KEPT — The 9-file LIVE_KEPT list is a hand copy of the old command; it pins that nothing is dropped but must be edited by hand if a file is legitimately retired (intended, mutation M-2 shows it red).
- [praise] plugins/openspec/hooks/test-map-documents.test.mjs liveProblems/AC-1/AC-2 — The seam (config command vs map keys) is checked on the real tree and mutation-proven (M-1..M-3, M-5, M-6); units cover near words, odd whitespace, null/empty command and non-array key.

In-scope surfaces: openspec/config.yaml (devkit.delivery.live), scripts/test-map.json, hooks tests (test-map-documents, guard).
Blocking gaps (8-10 without a plan): 0
Seams checked: config command -> map keys config.yaml/roadmap.md reader list (caught by AC-1 on-tree test, red in M-1/M-2/M-3); the nine old files kept (caught by AC-2, red in M-2); AC-22 mapped-set widening in guard.test.mjs (caught by the existing AC-22 test, which would go red on the new files if reverted); word matching exactness (caught by u5, red in M-5) (mutation runs: 0 by me, proof files read).

### Well covered
- Each reader missing from the live command is named with its keys, by the on-tree test and its units.
- Previous nine files kept, by AC-2.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
