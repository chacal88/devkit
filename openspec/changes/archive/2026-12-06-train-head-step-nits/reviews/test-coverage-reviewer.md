Verdict: approved
Commit: 0b9cb6743fd5c023f03686592e2010983677c74f

## Coverage analysis — train-head-step-nits (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/train-head-gate.test.mjs:356-378 — openspecOnlySince: no test pins the own-folder exclusion by id (another change's openspec/changes/<other>/evidence.md must count as an openspec path, not be excluded) nor a row with unreadable ranOn on the openspec-only path; both are guarded by shared code but unasserted.
- [nit] plugins/openspec/hooks/train-head.mjs:227 — The removed setImmediate/received check before the spawn leaves a signal arriving during the synchronous rev-parse/numberedAt to be seen only after the command runs; H13 tests cover only a signal during the join or recorded before the call.
- [praise] train-head-gate.test.mjs T14, AC-4 T1-T3; train-head.test.mjs H17-H19 — Seams are asserted at the contract: item.details.trainHead setAside plus next-step reason, escaped-pipe row reading, grace-period kill of a SIGTERM-trapping group with pid liveness check, signal-ended command error text, sweep retained on refusal.

In-scope surfaces: plugins/openspec hooks (deliver-check, train-head).
Blocking gaps (8-10 without a plan): 0
Seams checked: judgedTrainHead -> openspecOnlySince call (id argument) -> caught by AC-4 T1/T2/T3 (the own-evidence exclusion would break T3); tableRows escaped pipe -> caught by AC-7 T14; sweepHeads moved before refusals -> caught by H15; worktree prune removal -> H17; kill grace -> H18; run.signal error -> H19 (mutation runs: 0).

### Well covered
- Set-aside by openspec-only diff, its negative (mixed paths) and its own-evidence-only negative.
- Kill escalation to SIGKILL with real process liveness assertion.
- Signal-ended command reported as an error with the signal name, nothing left behind.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
