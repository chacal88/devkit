Verdict: approved
Commit: 3cf95762b03baf2055f1b6c571056920ffbdfea7

## Coverage analysis — review-round-route-wording

### Findings
- [praise] review-round.test.mjs AC-3 test — The new test pins the seam (the line right after the verdict path line equals routeLine(file), for reviews and reviews/resolution) plus structural checks, with no copy of the sentence.
- [praise] proof/ac1-bytes.txt — AC-1 byte equality is proven by hashes before and after for two inputs and three outcomes (6 of 6 equal), and the existing AC-2 workflow-versus-outcomes test still guards the route end to end.

In-scope surfaces: plugins/core review-change scripts (review-round workflow rules, CLI exports, test), the review-round spec delta.
Blocking gaps (8-10 without a plan): 0
Seams checked: writerPrompt calling routeLine(file) -> caught by the AC-3 test (assert.equal on the line after the path line); routeLine in NAMES and exports -> caught by the rules-section loader test and the test's import; workflow write stage and outcomes jobs carrying the same route -> caught by the existing review-writer-isolated-worktree AC-2 test (mutation runs: 0).

### Well covered
- writerPrompt embeds routeLine(file) at the right position for both verdict dirs (AC-3 test).
- AC-1 no behaviour change: byte hashes equal before and after.

Note: if routeLine were emptied, the structural asserts (cat > file heredoc, closing DEVKIT_VERDICT_EOF) would go red; a pure rewording of the sentence stays green by design.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 2 praise; open: none; fixed: none; refuted: none
