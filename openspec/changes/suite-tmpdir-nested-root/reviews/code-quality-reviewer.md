Verdict: approved
Commit: 256642647631f5c906dc27b748c8938d107b2fcd

## Quality review — suite-tmpdir-nested-root (round 1)

### Findings
- [praise] scripts/test-suite.mjs:483-510 — placeBytes extracted from runRootLimit and nestedTmpLimit derived from it, so the nested limit cannot drift from the run root limit; T-1 pins the constants to the real tmpFolder name.
- [nit] openspec/changes/suite-tmpdir-nested-root/evidence.md (Notes) — The 16 failures in proof/long-nesting.txt are not each traced to the nested cause; the note says so honestly, but AC-2 proves only the line, not the cause.
- [nit] scripts/test-suite.mjs:871 — NESTED_BASE_BYTES is a hard-coded 16 mirrored from the test file's start(); only the T-1 test guards the drift, which is acceptable.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F2, F3; fixed: none; refuted: none
