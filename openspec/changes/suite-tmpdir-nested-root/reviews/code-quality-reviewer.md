Verdict: approved
Commit: 2124ef48d91811c5863dd53145475f4f8d1a51b1

## Quality review — suite-tmpdir-nested-root (round 1, stale-only re-review)

### Findings
- [praise] scripts/test-suite.mjs:483-510 — placeBytes extracted from runRootLimit and nestedTmpLimit derived from it, so the nested limit cannot drift; T-1 pins the constants to the real tmpFolder name.
- [nit] openspec/changes/suite-tmpdir-nested-root/evidence.md (Notes) — The 16 failures in proof/long-nesting.txt are not each traced to the nested cause; AC-2 proves only the line, not the cause.
- [nit] scripts/test-suite.mjs:871 — NESTED_BASE_BYTES is a hard-coded 16 mirrored from the test file's start(); only T-1 guards the drift, acceptable.
- [praise] plugins/openspec/hooks/test-suite.test.mjs:900 — T-4 now uses exactTmp(30) with try/finally cleanup, so the base sits in the 12-51 byte window whatever the file's own TMPDIR is; proof/t4-deep-after.txt shows it passing under a 20-byte deep TMPDIR.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F2, F3; fixed: none; refuted: none
