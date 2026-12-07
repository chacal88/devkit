Verdict: approved
Commit: 36c2bc1ac0cbacc6a759ea8794fced5c7892a522

## Coverage analysis: lite-plan-approval-loose-ends (origin/main...HEAD, non-change files)

In-scope surfaces: plugins/openspec hooks (deliver-check.mjs, change-loop.mjs, guard tests, compozy view tests), devkit-lite schema.yaml (two copies, version bump).
Blocking gaps (8-10 without a plan): 0
Seams checked (mutation runs: 0, read only):
- `changeApproval` exported helper in deliver-check.mjs:3160, the one all four sites call (change-loop.mjs:1805 nextAction, :2122 acceptDecisions, :3396 recordApproval; deliver-check.mjs:3708 collectState) -> caught by `deliver-check-records.test.mjs` AC-3 tests (flow 3 lite by plan, full script by readiness, flow 1/2 lite never by plan, `askedOnly`, explicit `flow` over the pin). A grep shows no other `byPlan:` caller.
- nextAction site, `approval` fed to the loop -> caught by the compozy-view AC-5 test (none, stale, current) and the existing flow 3 tests in change-loop-guard-modes.test.mjs.
- acceptDecisions site, `readsByPlan(approval) ? planApprovalReason : ...` -> caught by change-loop-compozy-record.test.mjs:135 (no approval and stale refuse with the plan's reason).
- recordApproval site, `readsByPlan` writes `readiness: null` and the plan digest -> caught by change-loop-compozy-record.test.mjs:103 and :116.
- collectState site, `approval` and `plan: approval ? planRevision : null` -> caught by deliver-check-records.test.mjs:56 (flow 3 plan equals the digest) and :572 (flow 1/2 lite plan is null), deliver-check-items.test.mjs:1714.
- Guard reads only Status -> caught by the new guard.test.mjs AC-4 test.

### Findings
- [nit] [4] recordApproval refusal branch `!readsByPlan(approval) && !hash` (change-loop.mjs:3398) — failure: a full-script or flow 1/2 lite change with no readiness.md would get an approval.md written instead of the refusal, and no test pins the refusal ("no readiness.md to approve" appears in no test). Inherited: the condition was untested before this diff, only its operand changed, so it goes to the backlog, not the verdict · write in: change-loop-compozy-record.test.mjs beside the T9 record-approval tests.
- [nit] impossible-to-fail half: guard.test.mjs:3403 AC-4, stale-digest case — the existing `liteApproved` fixture (guard.test.mjs:3360) already carries a non-matching `Plan: sha256:0123456789ab` and the T7 test at :3398 asserts code open, so the stale half is already pinned; only the missing-`Plan:` half is new. The "current Plan" negative is not in the new test, but the guard never reads the digest, so it adds nothing to the guard's contract.
- [nit] the flow-passing wire at change-loop.mjs:1805 (`flow` into `changeApproval`) is covered only at the helper (the "flow the caller passes decides over the pin" test). Dropping `flow` there would fall back to the pin and give the same answer in every real state, so no test can or needs to go red. Informational.
- [nit] AC-5 and AC-4 tests are declared as pinning existing behaviour with no red half (stated in their comments). That is acceptable for a tests-only AC, and the tests would fail if the guard started reading the digest, or if the compozy view gave an agent without a current approval.

### Well covered
- Helper selection logic (flow 3 lite, full script, flow 1 and 2 lite, `askedOnly` null, `readsByPlan(null)`), with key-shape assertions that a by-plan answer and a by-readiness answer cannot be mixed up.
- Compozy view on a flow 3 lite change: none -> `kind: approval`, empty agent and the `short-plan-written` question; stale -> `waiting-approval-again`; current -> `tdd-implementer`; and no run record written between the steps.
- Guard keeps code open for main session, `tdd-implementer`, `e2e-tester` and a shell redirect when `approval.md` has a stale or a missing `Plan:` line.
