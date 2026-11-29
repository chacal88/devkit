Verdict: approved
Commit: 754e343dab9206a6a3a78907b5319f0c5a7a6bb6

## Coverage analysis — split-roadmaps (origin/main...HEAD)

### Findings
- [nit] openspec/changes/split-roadmaps/evidence.md (AC-1, AC-2, AC-4) — The byte-identical move, heading copy and order checks are one-off scripts whose output sits in proof/; no committed test would go red if a moved line later drifted. Acceptable for a one-time document move, so no test is requested.
- [praise] openspec/changes/split-roadmaps/proof/gate-3.3.txt — The tests that read the live roadmap (change-loop-remote-state, change-loop-compozy, change-loop-post-merge, guard, change-loop-declared) are the real seam for keeping Round 20b in openspec/roadmap.md, and they ran and passed. The roadmap-loop status and listRoadmaps checks cover the new files' validity.

In-scope surfaces: openspec/ documents only. `git diff origin/main...HEAD -- plugins scripts` is empty.
Blocking gaps (8-10 without a plan): 0
Seams checked: roadmap file layout read by listRoadmaps -> caught by the listRoadmaps check and `roadmap-loop.mjs status` (proof/); Round 20b live proof read by tests -> caught by the existing tests that read the roadmap, run in gate 3.3. Mutation runs: 0.

### Well covered
- Reading of the live roadmap by existing tests, run after the move.
- Validity of the named roadmaps (no invalid roadmap, no duplicate id).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
