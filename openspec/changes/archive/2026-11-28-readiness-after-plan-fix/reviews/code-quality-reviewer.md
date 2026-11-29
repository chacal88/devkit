Verdict: approved
Commit: 7e827beba20180d017cdec2a5daa079aaecb1985

## Quality review — readiness-after-plan-fix (round 1)

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs:2745-2770 — planDigestAt and planRevisedSince each define the same local git helper; hoist one.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2771 — planRevisedSince returns false when no commit of the file is found; a comment saying that missing history keeps the planner would help.
- [praise] plugins/openspec/hooks/deliver-check.mjs:2733 — digestPlan(read, specs) is one digest core shared by the working-tree and committed-tree readers, so they cannot drift.
- [praise] plugins/openspec/hooks/change-loop-declared.test.mjs — The loop test covers the whole sequence (failure, planner, fix, readiness, owner asked again) on both the CLI view and nextStep.

### Summary
- 4 findings (0 blocking, 0 important, 2 nit) + 2 praise
- Justification: I read the diff of the two hooks, the new tests, the spec delta, the proposal and evidence.md. I re-ran the change's own tests in the foreground (7 of 7 pass). The scope matches the proposal, and every declared variant has a test. Edge cases fail safe: an uncommitted file, a tick alone, a git error or missing history all keep the planner. The evidence ties each AC to a rerun test, a red run and a real run that includes the failure path. I did not open proof/gate-1.6.txt, proof/real-run.txt or proof/red-1.txt, and I did not run the whole suite.
