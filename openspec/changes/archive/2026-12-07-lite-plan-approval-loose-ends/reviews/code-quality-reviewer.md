Verdict: approved
Commit: 36c2bc1ac0cbacc6a759ea8794fced5c7892a522

## Quality review — lite-plan-approval-loose-ends (round 1)

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs:3166 — `readsByPlan` is duck-typed on the presence of a `plan` key. It is correct today (the readiness branch of `approvalState` never returns `plan`, and the helper test pins both key sets), but a later field named `plan` on the readiness answer would flip all three call sites silently. · fix: leave it, or have `approvalState` return an explicit `byPlan` flag.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3708 — `releaseFacts(...).applies` is now evaluated for flows that ask no approval, and `asksPlan` is tested before `needsReadiness`. The evidence's behaviour note argues both are harmless: the call is memoized, line 3726 already makes it for every flow, and no `devkit-lite` flow declares `readiness`. I agree. A guard test for "a flow that declares both" would pin the precedence, but no flow has it, so this is optional.
- [nit] plugins/openspec/hooks/change-loop-compozy.test.mjs:1788 — the AC-5 test and the AC-4 guard test pin existing behaviour and have no red half. Both say so in their comments, which is acceptable for coverage added after the fact.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3160 — `changeApproval` removes the hand-threaded `byPlan` from four sites (`nextAction`, `acceptDecisions`, `recordApproval`, `collectState`) into one helper. `{ flow }` and `{ askedOnly }` keep each site's old semantics, and `nextAction` still passes its own flow rather than re-reading the pin.
- [praise] plugins/openspec/hooks/deliver-check-records.test.mjs:1005 — the helper test covers every variant the plan declares: flow 3 lite, a full script, lite flows 1 and 2 with and without `askedOnly`, a passed `flow` overriding the pin, and `readsByPlan(null)`. Each case is deep-equal to the old direct `approvalState` call, which proves behaviour is unchanged.
- [praise] plugins/openspec/hooks/guard.test.mjs (AC-4) — the stale and the absent `Plan:` line are checked for the main session, two actor roles and a shell redirect.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 3 praise
- Justification: I read the full non-openspec diff (7 files). The claims in the plan (`proposal.md`, `tasks.md`) and the evidence match the code. Both `schema.yaml` copies are byte-identical at `version: 3`, equal to `flow.json`. `grep` shows `byPlan:` in one place only. The four call sites keep their old behaviour. The diff stays inside the declared scope, and the base (`f02d154b`) is an ancestor of HEAD. The two commits after the evidence commit (`a053f1d6`) touch only `openspec/changes` (the evidence and the merge-check record), so the gate proofs still cover the code. I ran no tests, as instructed. The acceptance rows rely on the saved gate output under `proof/` that the evidence cites. I did not re-run it.
