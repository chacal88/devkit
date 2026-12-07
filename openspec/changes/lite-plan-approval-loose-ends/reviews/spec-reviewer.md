Verdict: approved
Commit: 36c2bc1ac0cbacc6a759ea8794fced5c7892a522

## Spec review — lite-plan-approval-loose-ends

In-scope specs: openspec/changes/lite-plan-approval-loose-ends/requirements.md (AC-1..AC-5, no spec delta by design); canonical capability specs under openspec/specs/ for the short script's plan approval and the delivery checker's approval reading (read as baseline; the change adds no requirement and alters no scenario); ADR 0052 decisions 1 to 4 (cited by the requirements).

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 schema.yaml version 3, both copies byte-identical (flow.json untouched) | covered |
| AC-2 one exported helper decides byPlan; four sites call it; no hand-computed byPlan | covered (`changeApproval`, deliver-check.mjs; sites: change-loop.mjs facts, acceptDecisions, recordApproval, deliver-check.mjs collectState; `byPlan:` appears only in the helper and in approvalState's destructuring) |
| AC-3 behaviour unchanged; helper test covers flow 3 lite, full script, flow 1/2 lite | covered (deliver-check-records.test.mjs additive only; the four sites keep their old results, including the needsReadiness guard and the null approval) |
| AC-4 guard test: APPROVED with stale or no Plan keeps code open | covered (guard.test.mjs, beside the T7 tests; main session, tdd-implementer, e2e-tester, shell redirect) |
| AC-5 compozy view: no approval and stale approval ask with the short question and no agent; a current approval hands the implementer | covered (change-loop-compozy.test.mjs) |
| Canonical plan-approval and approval-reading requirements (no delta) | covered: no scenario altered; the guard still reads only Status, staleness stays with the loop and checkers (ADR 0052 decisions 2 and 3) |

### Findings
- [nit] Scope beyond AC-2's wording: AC-2 names "one exported helper", and the change exports two, `changeApproval` and `readsByPlan` (plugins/openspec/hooks/deliver-check.mjs:3167). `readsByPlan` replaces the local `byPlan` booleans in `acceptDecisions` and `recordApproval` (change-loop.mjs:2123, 3398, 3402) by inferring the reading from the presence of the `plan` key. It adds no behaviour and serves the same refactor, so it is not scope creep, but the requirements and the proposal do not name it; either name it in AC-2/proposal.md or accept it as part of "the helper".
- [nit] `changeApproval` also takes an `askedOnly` option and a `flow` option; both are described in the requirements' assumptions ("and the flow where the caller already holds it", the null approval of a flow that asks none), so they are covered. No action.

### Summary
- 2 findings (0 scope creep, 0 gaps); both nits. Spec review — pass. Full coverage; no scope creep.
