Verdict: approved
Commit: 27101334974643b26ca6373c28ce8eec8a62754d

## Quality review — refused-commit-auto-merge-one-predicate (round 1)

### Findings
- [praise] plugins/openspec/hooks/change-loop.mjs:1167 — One exported predicate isRefusedCommitOff(step, why) is the sole home of the rule; both callers (passesBudgetHold, buildPart refusedOff) read it, and optional chaining keeps the missing-row edges safe with no behaviour change.
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs:724 — P-1 table covers each condition and negatives; P-2 pins both call sites by source and by behaviour, and mutations M1-M3 in proof/mutations.txt show each half going red, so the guard is mutation-proven.
- [nit] plugins/openspec/hooks/change-loop-next.test.mjs:748 — P-2's source half matches line-anchored regexes (^export const ..., ^\s+const refusedOff = ), so reformatting a site onto several lines fails the test for a non-defect; acceptable given the plan fixes this design, noted only.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
