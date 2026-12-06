Verdict: approved
Commit: 277fece775f43fedf9622510409ba65da7656448

## Architecture review — change-state-time

### Findings
- [nit] plugins/panel/hooks/roadmap-panel.ts:46 — sinceLabel is shared by the change panel and the roadmap panel but lives in roadmap-panel.ts; it follows the existing precedent (change-panel already imports errorLine and footerLine from there), so it is context only, not a defect.

Analyzed: owners: the state derivation stays in changeState (the single owner of a change's state), and sinceOf is a pure helper beside it; the declared-end time is stamped where the record is written (the three writers in roadmap-loop.mjs: recordNameInvalid, the base-only stand-in and replyCmd); the label is built in the panel's own text and label code, with no clock read in the loop. Boundaries: the loop only emits an ISO or null field and the panel only renders it, so no seam leaks; the panel's PanelsState type and model.ts parse (strOrNull) the new field. Contract consumers enumerated: the state entry is read by the panel model (model.ts), the change and roadmap panels, status-line.mjs (reads state fields it already used; the new field is additive) and the roadmap board; the field is additive and nullable, and an older declared record without `at` gives null. Deletion tests: sinceOf (passes: it concentrates the parse-or-null rule used by four branches), sinceLabel (passes: it concentrates the unit thresholds and the unreadable case for two panels). No ADR is needed: no new home, boundary or sharing mechanism. No blocking or important finding.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
