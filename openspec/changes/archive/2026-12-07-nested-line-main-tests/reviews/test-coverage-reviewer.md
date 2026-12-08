Verdict: approved
Commit: fe8d49fdea5c587d0a40febf6f9e272f21dced66

## Coverage analysis — nested-line-main-tests

### Findings
- [nit] plugins/openspec/hooks/test-suite.test.mjs:974 — T-2 (fallback) depends on the real /tmp being 12 bytes or fewer; it asserts this explicitly, so on a host with a longer real /tmp it fails loudly instead of skipping.
- [praise] plugins/openspec/hooks/test-suite.test.mjs:924 — --own-files test over 101 files asserts the whole line (limit 11 from the file count) and the no-nesting-file selection; mutation proof shows red on chosen/fileCount changes.
- [praise] plugins/openspec/hooks/test-suite.test.mjs:974 — Fallback test pins the run root under the short folder and no line; M6 (TMPDIR instead of made.runRoot) goes red in proof/phase-2-mutations.txt.

In-scope surfaces: plugins/openspec/hooks (test-suite.test.mjs); scripts/test-suite.mjs diff is empty (AC-5 holds).
Blocking gaps (8-10 without a plan): 0
Seams checked: main() --own-files chosen/fileCount -> nestedRunRootLine (caught by AC-2 T-1, exact-line equality with limit 11); main() made.runRoot -> nestedRunRootLine (caught by AC-3 T-2, mutation M6 red); whole line and file count in T-4 (caught by the new assert.equal on the full line); T-1 literals 36 and 71 pin the constants instead of restating the formula. Mutation runs: none by me, proof read. No personal path or other project name found in the diff or change folder.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
