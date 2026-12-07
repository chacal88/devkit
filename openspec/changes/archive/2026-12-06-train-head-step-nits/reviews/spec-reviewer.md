Verdict: approved
Commit: 0b9cb6743fd5c023f03686592e2010983677c74f

## Spec review — train-head-step-nits

### Findings

In-scope specs: openspec/specs/delivery-train/spec.md (requirement "A failing row is set aside once the branch merged its base"), openspec/changes/train-head-step-nits/specs/delivery-train/spec.md, requirements.md ACs.

### Coverage
| Requirement | Status |
|---|---|
| A failing row is set aside once the branch merged its base (MODIFIED): openspec-only fix scenario | covered (openspecOnlySince, judgedTrainHead) |
| Scenario: fix reaching past openspec/ | covered (every path must start with openspec/) |
| Scenario: only the run's own evidence since the run | covered (own evidence.md and proof/ filtered; empty set is false) |
| Unreadable recorded commits acted on as written | covered (resolvesAll) |
| AC-1 sweep first, AC-2 interrupted join, AC-3 no prune, AC-5 kill grace, AC-6 signal is error exit 3, AC-7 escaped pipe | covered in train-head.mjs, docs/openspec-flow.md and tests |

No scope creep found: the kill grace env override and exit-3 signal case are documented in docs/openspec-flow.md and stem from requirements.md nits 5 and 6.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
