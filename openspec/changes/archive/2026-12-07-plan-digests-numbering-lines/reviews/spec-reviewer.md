Verdict: approved
Commit: d36fc6479393e83b921e6fed79ba0b4bba53e319

## Spec review — plan-digests-numbering-lines

In-scope specs: openspec/changes/plan-digests-numbering-lines/specs/change-stages/spec.md (MODIFIED: The numbering of a change's own records is no plan edit), requirements.md AC-1..AC-5, openspec/specs/change-stages/spec.md (baseline of that requirement). Diff reviewed: plugins/openspec/hooks/deliver-check.mjs and release-note.test.mjs only; no script outside the hooks changed.

### Coverage
| Requirement / scenario | Status |
|---|---|
| A plan the delivery numbered | covered (R1, R2: digest and readiness hash current after the step) |
| A plan that already quoted the number | covered (R1-R3 through approvalState full and byPlan, planRevision, planRevisedSince via coveredPlan/coveredReadiness and the baseline in digestPlan) |
| A failed readiness and the numbering | covered through planRevisedSince (R3); the readiness-failure consumer is not tested end to end |
| A plan edited in the same commit | covered (R5, R6) |
| A quoted number with another change on the line | covered (R5, R7); the rule is the existing citationLinesNumbered, reused, so the `- ADR:` line case is inherited, not tested here |
| An approval recorded again after the numbering | covered (R4, uncommitted and committed) |
| An approval recorded before the numbering | covered (F1-F4 guards, no record numbered reads the bytes) |
| AC-1..AC-4 | covered |
| AC-5 one test per rule | covered (R1-R7, F1-F4); red/green proofs in proof/red-1.txt and green-1.txt |

### Findings
- [nit] The "failed readiness" scenario is pinned only at planRevisedSince level, and the `- ADR:` line change is not pinned by a test of its own in this change; both rest on shared code (planRevisedSince consumer, citationLinesNumbered) that has tests elsewhere.

No scope creep: the tasks.md checkbox normalisation was only moved into the `uncheckedTasks` helper (same regex) so the baseline path can reuse it; no new behaviour, field or output. Out-of-scope items (release predicate, train rule, ADRs, release-merge.mjs) untouched.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit); 0 scope creep, 0 gaps
