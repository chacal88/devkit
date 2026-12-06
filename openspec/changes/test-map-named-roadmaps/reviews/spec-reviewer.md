Verdict: approved
Commit: 072a2968fca3c532a9d90be6a8fe049f14338119

## Spec review — test-map-named-roadmaps

### Findings
- [praise] scripts/test-map.json — Template key added to files and direct with exactly the four reader tests; no scope creep (diff touches only the map and its own test).

In-scope specs: openspec/specs/test-suite/spec.md (no requirement covers map entries; the change's own requirements.md AC-1..AC-4 is the baseline; devkit-lite, no spec delta)

### Coverage
| Requirement | Status |
|---|---|
| AC-1 template selects exactly four tests, full and direct tier | covered (map entries plus test in test-suite.test.mjs) |
| AC-2 map passes mapProblems | covered (test-suite.test.mjs run: 143 pass, 0 fail) |
| AC-3 roadmap-named placed by measure (172.8 s > 120, stays slow, test pins placement) | covered |
| AC-4 own-files selections select only the four | covered (probe proofs listed in evidence.md) |

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none
