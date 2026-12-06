Verdict: approved
Commit: a97aeba5699dd2d819dff191ccc9dcd9aadc6bc6

## Spec review — setup-pr-plan-only-seeds

### Findings
- [praise] plugins/openspec/hooks/deliver-check.mjs:4277-4296 — The sentence is appended only when several plan-only changes are all open (listed, unticked) roadmap lines; no pass path and same exit code, matching the delta and ADR 0012 decision 2.
- [nit] docs/openspec-flow.md:777 — The setup-commit-before-ruleset note is in the docs but in no spec scenario; it is guidance only, no behaviour, so it needs no spec change.

In-scope specs: openspec/specs/reviews-check/spec.md (requirement "A pull request that delivers no change still fails"), change delta openspec/changes/setup-pr-plan-only-seeds/specs/reviews-check/spec.md.

### Coverage
| Requirement | Status |
|-------------|--------|
| A pull request that delivers no change still fails: One plan-only change | covered (single path untouched, test AC-4) |
| ...: Several plan-only changes | covered (non-seed text unchanged, AC-2 tests) |
| ...: Only changes on other schemas | covered (unchanged) |
| ...: Several plan-only seeds (new) | covered (AC-1 default and named roadmap, --json) |

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
