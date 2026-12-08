Verdict: approved
Commit: 1df77a4773e893465161f23692a8220844156624

## Spec review — fake-gh-rethrow-and-partial-write-test

### Findings

In-scope specs: openspec/changes/fake-gh-rethrow-and-partial-write-test/requirements.md (AC-1..AC-4). No capability spec in openspec/specs/ covers the fixture scripts (grep for fixture-scripts/test-fixtures found none); the test-suite spec is not touched. Tests-only change.

### Coverage
| Requirement | Status |
|---|---|
| AC-1 non-EAGAIN (EPIPE) leaves non-zero, named on stderr, one write | covered |
| AC-2 half write then EAGAIN: whole answer, exit code, stderr | covered |
| AC-3 red proofs recorded for both branches | covered (proof/red-rethrow.txt, proof/red-resume-offset.txt) |
| AC-4 only fixture-scripts.test.mjs changes outside the change folder | covered (diff shows one file outside the folder) |

Spec review: full coverage; no scope creep. Out of scope items (test-fixtures.mjs, EAGAIN-once test) untouched. Release note has packs: [] consistent with tests-only.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
