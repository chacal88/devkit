Verdict: approved
Commit: 68ee035843cb5b74215c34de82763e1aca1f68b4

## Spec review — auto-merge-requirement-openspec-only

### Findings
- [nit] openspec/changes/auto-merge-requirement-openspec-only/specs/delivery-train/spec.md, scenario "An archive of openspec files only in a conducted run" — The new scenario says the next step enables auto-merge, but the requirement sentence only says the pull request is exempt and merges on its required checks; the enabling comes from the roadmap-conductor scenario "An archive in a conducted run". It is derived, not creep, and the two specs agree.

In-scope specs: openspec/specs/delivery-train/spec.md (MODIFIED delta in openspec/changes/auto-merge-requirement-openspec-only/specs/delivery-train/spec.md), openspec/specs/roadmap-conductor/spec.md (requirement "A pull request of openspec files only boards no train", read only; unchanged).

### Coverage
| Requirement | Status |
|---|---|
| delivery-train: Auto-merge is never enabled on a boarded pull request (exception added, 3 scenarios kept, 1 added) | covered |
| AC-1 delta states the exception and refers to roadmap-conductor | covered |
| AC-3 text pin at the end of delivery-train-next.test.mjs (reads delta while active, canonical spec after archive) | covered |
| AC-4 only the one test file changed under plugins/ | covered |
| AC-2 validation | not re-run (no suites by instruction); proof files present under proof/ |

The exception matches the conductor requirement and ADR 0044 decision 13 (openspec-only merge). It keeps the rule outside a conducted run and changes no behaviour. No scope creep, no gap, no ADR conflict.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
