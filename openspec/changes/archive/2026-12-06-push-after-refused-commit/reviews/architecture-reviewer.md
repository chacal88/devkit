Verdict: approved
Commit: fbd1eadbb9e871c607aa5950f26e9d66633bb360

## Architecture review — push-after-refused-commit

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs:1485 — Refusal is read from both facts.row.next and facts.row.delivered.next because an override can replace the checker's step; two read paths for one fact.
- [nit] plugins/openspec/hooks/deliver-check.mjs:356 — Marker path and format are duplicated between the agent prose and the loop code; accepted in the ADR and pinned by tests, keep the review trigger.

Analyzed: owners (deliver-check.mjs derives state per ADR 0017, change-loop.mjs only maps the step); boundaries (no new imports in deliver-check.mjs, marker in the git common dir, existing blocked step reused); contract consumers enumerated (conduct-check.mjs STOP list, train-loop.mjs boarding, ship-change skill, change-loop.mjs; optional state.refused field); deletion tests: no new module, not applicable. The ADR is unnumbered as expected and records the cross-pack marker contract and its known limits.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
