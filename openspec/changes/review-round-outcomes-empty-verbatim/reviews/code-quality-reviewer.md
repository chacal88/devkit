Verdict: rejected
Commit: 79f14566bb924307b2131fd73c66d1753f4228e7

## Quality review — review-round-outcomes-empty-verbatim (round 1)

### Findings
- [important] plugins/core/skills/review-change/scripts/review-round.workflow.js:379-392 — `rest === ''` misses whitespace-only text: sections like '\n\n### Summary\n- x' (or a Verdict: line, blank, then Summary, after withoutHeaderLines) leave rest '\n', so the empty verbatim block is still emitted; fix: test rest.trim() === '' and add a case to AC-1
- [praise] plugins/core/skills/review-change/scripts/review-round.workflow.js:379 — Single shared writerPrompt fix covers both the Workflow and outcomes paths; AC-1 asserts the prompt equals the with-text prompt minus the block, pinning the rest byte for byte
- [nit] plugins/core/skills/review-change/scripts/review-round.test.mjs:1884 — AC-1 cases cover empty, summary-only and nested-after-summary but no whitespace-only sections

### Summary notes

Diff is small: one conditional in writerPrompt plus three tests; scope matches the proposal (only the workflow script and its test changed in plugins/). Evidence rows carry real output for cases S and T on the outcomes CLI, and a red run on base. Did not re-run the suite; relied on proof files. Only gap found is whitespace-only sections (F1).

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F3; fixed: none; refuted: none
