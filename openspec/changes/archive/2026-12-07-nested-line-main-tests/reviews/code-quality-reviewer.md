Verdict: approved
Commit: fe8d49fdea5c587d0a40febf6f9e272f21dced66

## Quality review — nested-line-main-tests (round 1)

### Findings
- [praise] plugins/openspec/hooks/test-suite.test.mjs:854-860 — T-1 pins the nested numbers (36, 71, 12/11) by literals instead of restating the runRootLimit formula, so a constant or formula change turns it red (AC-1).
- [praise] plugins/openspec/hooks/test-suite.test.mjs:924-994 — The two new main()-level tests assert the whole line, a negative case (no nesting file selected) and the short-folder fallback with preconditions asserted (base length, runParent, /tmp within 12 bytes), and the mutation proofs are recorded.
- [nit] plugins/openspec/hooks/test-suite.test.mjs:966 — The fallback test needs the real /tmp within 12 bytes and fails with a precondition message elsewhere; acceptable, but it would be a skip rather than a failure on an odd host.


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
