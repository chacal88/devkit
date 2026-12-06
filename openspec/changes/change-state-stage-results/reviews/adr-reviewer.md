Verdict: approved
Commit: fdb3300aecd72a7106c70a7083e63f4d422ac955

## ADR review — change-state-stage-results

### Findings
- [nit] docs/adr/0042-coordination-panels.md header — ADR 0042 carries no Amended by line for the change's record; the delivery that numbers the record adds it (as ADR 0017's header shows), so nothing to do now.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), the change's own record ADR [change-state-stage-results] (`docs/adr/change-state-stage-results.md`, accepted by the owner; unnumbered per ADR 0034, with a release note).

Conformance: the state is still derived in one place (ADR 0017 decision 1): `stageResultsOf` reuses `appliedStages` and `inLanguage`, and only the state command asks for it (`stageResults: true` at the state call sites in `plugins/openspec/hooks/change-loop.mjs`); `next` and the board rows do not. The panel pack no longer runs `flow-check` (grep over non-test panel sources finds none), as the record's decision 2 and ADR 0042 decision 4 (amended) require. ADR 0042's amended decisions 1 to 4 and its review trigger are all named by the record. No open decision is touched. No tension between ADRs.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
