Verdict: approved
Commit: 072a2968fca3c532a9d90be6a8fe049f14338119

## Quality review — test-map-named-roadmaps (round 1)

### Findings
- [nit] plugins/openspec/hooks/test-suite.test.mjs:2429 — ROADMAP_NAMED_SECONDS is a hardcoded constant, so the AC-3 pin guards the placement against the recorded measure, not a live one; a re-measure needs a manual edit (documented in the comment, acceptable)
- [praise] plugins/openspec/hooks/test-suite.test.mjs:2412 — The AC-1/AC-4 test checks the map against an independent scan of the suite for readers of the template (READS_TEMPLATE), so a fifth reader added later fails it; selection runs through the real selectTests/sharedUses, not a copy
- [praise] scripts/test-map.json:1683 — Keys in files and direct are added sorted, each with the same four readers; evidence shows red-before/green-after proofs and probe runs on a scratch clone for both tiers


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
