Verdict: approved
Commit: 6e6e238f685eabfd1a2898dc3c6b420020d3e7df

## Coverage analysis — test-map-skill-files

### Findings
- [praise] plugins/openspec/hooks/test-map-skills.test.mjs:80 — AC-1 test walks the real tree and map, asserts no key/empty list and that each listed test is a suite test; an unmapped skill turns it red.
- [praise] plugins/openspec/hooks/test-map-skills.test.mjs:96 — AC-3 runs the real selectTests in both tiers and asserts the selection is exactly this file, so it catches the S4 whole-suite fallback (the seam of the change).
- [nit] scripts/test-map.json (20 skills mapped to test-map-skills.test.mjs alone) — If a later test starts reading one of these skills dynamically, the map is not refused; the new test checks presence, not that listed readers still read the file. Acceptable, inherited map-wide limitation.

In-scope surfaces: scripts/test-map.json data, plugins/openspec/hooks (new test)
Blocking gaps (8-10 without a plan): 0
Seams checked: skill file without key -> AC-1 (real tree) and AC-2 (fixture tree: no key, folder key, empty list, node_modules ignored, missing plugins/); empty-list S4 fallback -> AC-3 via selectTests full and direct; listed reader tests exist -> AC-1 suite membership check; reader mappings (e2e-testing, screen-mockup -> change-loop-compozy; retro -> deliver-check-archive-summary:293; design skills -> project-loop-rounds:375) verified by reading, they do read the files (mutation runs: 0)

### Well covered
- Every SKILL.md has an exact key (32 on disk, 32 tracked) — AC-1.
- Unread skill edit selects this file alone, never the whole suite — AC-3.
- Refusal naming the path, for each of three refusal causes — AC-2.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
