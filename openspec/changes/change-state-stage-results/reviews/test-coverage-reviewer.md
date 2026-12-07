Verdict: approved
Commit: fdb3300aecd72a7106c70a7083e63f4d422ac955

## Coverage analysis — change-state-stage-results

### Findings
- [praise] plugins/openspec/hooks/change-state-stages.test.mjs (AC-1) — State seam: stageResults per id is compared with flow-check --json run in the entry's own root and language, so a broken nextAction/stateEntryOf wiring, key order or language goes red.
- [praise] plugins/openspec/hooks/roadmap-board.test.mjs (B1, B2) — Board rows keep today's keys: stateEntryOf with and without the option, and the printed board holding no stageResults, are both asserted.
- [nit] plugins/panel/hooks/stage-detail.ts:100 — The reason on a non-implementation stage moved from flow.next.reason to the stage's own reason; the D-9 tests cover own-reason, English and empty, but none pins that a different stage's reason is not shown. The gap is low-value, since the lookup is by state.stage.
- [nit] plugins/openspec/hooks/change-state-stages.test.mjs — The stageResults lang goes through normalizeLang; only pt-BR and en are asserted, none for an unsupported --lang. Low risk.

In-scope surfaces: plugins/openspec (flow-check, change-loop state), plugins/panel (model, reads, change panel, stage detail, document screen).
Blocking gaps (8-10 without a plan): 0
Seams checked: nextAction stageResults flag -> change-state-stages AC-1/AC-3; stateEntryOf option -> roadmap-board B1; board rows without the key -> roadmap-board B2 and stateOfCmd; next prints none -> AC-4; listing entry equals --change entry -> AC-1 listing test; stageResultsOf mapping and appliedStages parity -> flow-check.test F1-F3; panel parse defaults -> model.test parseState tests; panel no flow-check read -> panel.test D-4 and AC-5; old-state fallback -> AC-6; documents label from state -> screens tests. No mutation runs.

### Well covered
- Ten-key shape, order after stages, null cases (archived, no folder, previous script), not-applicable header stage kept, language parity.
- Panel stops running flow-check on open, Refresh, turn end, timer and press; an older state with no stageResults draws by position.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F3, F4; fixed: none; refuted: none
