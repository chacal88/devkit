Verdict: approved
Commit: 0e6cbe0ab89f93a1f318d6582d0995469674bbe5

## Spec review — evidence-variant-needs-test

### Findings
- [important] plugins/core/agents/change-planner.md:37 — Scenario 'One test for two variants': planner now told the shared test's row says it asserts each variant; copies match. · fixed in 6384069b31c939156f45c8b144a215184aadfd7d
- [important] plugins/core/agents/pr-verifier.md:47 and :65 — Last cell now reads `fail: <variant>: proven only by reading`, never a bare fail; no-proof likewise. · fixed in 6384069b31c939156f45c8b144a215184aadfd7d
- [nit] plugins/core/agents/change-planner.md:47 — Step 5 cross-check no longer says 'its own' only; allows a shared test whose row says it asserts each variant. · fixed in 6384069b31c939156f45c8b144a215184aadfd7d

In-scope specs: openspec/changes/evidence-variant-needs-test/specs/stage-deliverables/spec.md, openspec/specs/stage-deliverables/spec.md, openspec/specs/compozy-kit-setup/spec.md.

### Coverage
| Requirement | Status |
|---|---|
| The verifier proves each variant a criterion names on its own | covered |
| The verifier keeps one row per criterion with the worst result | covered |
| The plan names a proof for each variant a criterion names | covered |
| The demonstration is recorded as text (existing) | covered |
| The kit's agents are generated from the Claude agents | covered (gen-agents --check: 21 agents up to date) |

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 0 praise; open: none; fixed: F1, F2, F3; refuted: none
