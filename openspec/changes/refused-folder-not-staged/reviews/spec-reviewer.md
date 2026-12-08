Verdict: approved
Commit: 649da1587cf8b0a7005262d15b2792fa2200bd80

## Spec review — refused-folder-not-staged

### Findings
- [nit] plugins/openspec/hooks/guard.mjs:stagedMarkerViolation — The reason adds the hint 'unstage it with git restore --staged -- <path>', which the delta spec does not ask for; harmless, and T6 pins it exactly, so extend the spec wording or accept.

In-scope specs: openspec/changes/refused-folder-not-staged/specs/commit-attribution/spec.md (ADDED requirement), openspec/specs/commit-attribution/spec.md (sibling requirement 'The commit agent never stages a refusal marker'); ADR 0055 decision 1, ADR 0004.

### Coverage
| Requirement / scenario | Status |
|---|---|
| Guard refuses a commit whose index holds a refusal marker: A staged marker (plain, cd, -C) | covered (T1) |
| Two staged markers | covered (T6) |
| A marker present but not staged | covered (T2) |
| Another command (status, commit-graph) | covered (T1) |
| A project not opted in | covered (T3) |
| The bypass | covered (T4, guardBash env path) |
| Nothing to read | covered (T5) |

No scope creep beyond the nit; no gaps. Docs rows in README and docs/openspec-flow.md updated. Known limits (unparsed commit forms, staged deletion) are declared in the proposal as accepted.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
