Verdict: approved
Commit: 8240912452a49571a67ba95f09eadb40d341a118

## Quality review — train-head-output-extracted-lines (round 3, stale-commit re-review)

### Findings
- [important] plugins/openspec/skills/ship-change/SKILL.md:102 — fix-train-head brief pointed at proof/train-head.txt for failure detail that the file no longer holds · fixed in 5d248183
- [nit] plugins/openspec/hooks/train-head.mjs:30 — KEPT_LINE bare prefix match keeps 'passport'/'selectedX'; the revert to a plain prefix match restores it on purpose, because the spec says lines that start with the words · refuted: the spec states the kept lines as those that start with selected, pass, suite:, FAIL, LEFT; the plain prefix match is the spec's wording and the reviewer's own nit was optional
- [praise] plugins/openspec/hooks/train-head.mjs:171 — summaryLines per-stream decoder handles chunk cuts and multibyte splits, exported and tested


### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: none; fixed: F1; refuted: F2
