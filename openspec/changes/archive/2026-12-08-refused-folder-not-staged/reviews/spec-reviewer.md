Verdict: approved
Commit: c5e9ff78c9f514498c8f9773e32b291752ddfd68

## Spec review — refused-folder-not-staged (round 2)

### Findings
- [nit] plugins/openspec/hooks/guard.mjs:stagedMarkerViolation — Round 1 nit: the reason adds the hint 'unstage it with git restore --staged -- <path>' that the delta spec does not ask for; T6 pins it; extend the spec wording or accept.
- [important] openspec/changes/refused-folder-not-staged/specs/commit-attribution/spec.md (requirement 'The guard refuses a commit that would take a refusal marker') — Partial: the amended requirement SHALL-covers a git add or commit pathspec naming a marker, the folder or .claude, and git commit -a on a tracked marker (code T7-T10, T12-T14), but the delta has no scenario for any of them, only the 7 index-based ones; add scenarios or the behaviour is specified by prose alone. · refuted: spec.md in the change delta has 15 `#### Scenario:` headings; lines 45, 49, 53, 57, 61, 65, 69 cover add/commit pathspec naming a marker, folder or .claude, and commit -a on a tracked marker / spec.md in the change delta has 15 `#### Scenario:` headings; lines 45, 49, 53, 57, 61, 65, 69 cover add/commit pathspec naming a marker, folder or .claude, and commit -a on a tracked marker / spec.md in the change delta has 15 `#### Scenario:` headings; lines 45, 49, 53, 57, 61, 65, 69 cover add/commit pathspec naming a marker, folder or .claude, and commit -a on a tracked marker

In-scope specs: openspec/changes/refused-folder-not-staged/specs/commit-attribution/spec.md (ADDED requirement), openspec/specs/commit-attribution/spec.md (sibling marker requirement), ADR 0055 decision 1, ADR 0004.

### Coverage
| Requirement / scenario | Status |
|---|---|
| Staged marker (plain, cd, -C) | covered (T1) |
| Two staged markers | covered (T6) |
| Marker present but not staged | covered (T2) |
| Another command | covered (T1) |
| Project not opted in | covered (T3) |
| The bypass | covered (T4) |
| Nothing to read | covered (T5, T13) |
| Requirement text: git add / commit pathspec naming marker, folder or .claude | covered in code and tests T7-T9, T12, T14; no scenario in the delta (F2) |
| Requirement text: git commit -a with a tracked marker | covered in code and test T10; no scenario in the delta (F2) |

No scope creep: the added rules (same-command add, pathspec, -a, plain quotes) all derive from the amended requirement text. No gaps in implementation. Round 1 spec finding F1 stays as a nit. Two docs rows (README, docs/openspec-flow.md) were checked in round 1 and not changed in a way that disagrees.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: F2
