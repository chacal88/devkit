Verdict: approved
Commit: 3cf95762b03baf2055f1b6c571056920ffbdfea7

## Quality review — review-round-route-wording (round 1)

### Findings
- [praise] plugins/core/skills/review-change/scripts/review-round.workflow.js:372 — One routeLine(file) in the rules section, called by writerPrompt, exported through NAMES; the string is moved verbatim, and proof/ac1-bytes.txt shows 6 of 6 prompts byte-equal before and after.
- [nit] plugins/core/skills/review-change/scripts/review-round.test.mjs:1000 — assert.equal(routeLine(f), loadRules().routeLine(f)) compares the function with itself; it only proves the export wiring, not the wording.
- [nit] plugins/core/skills/review-change/scripts/review-round.workflow.js:374 — The production string still says 'one quoted heredoc to that same path', the phrasing the spec dropped; accepted by plan (AC-1, prompt unchanged), but the prompt and spec now word the same route differently.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F2, F3; fixed: none; refuted: none
