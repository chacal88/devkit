Verdict: approved
Commit: 277fece775f43fedf9622510409ba65da7656448

## Coverage analysis — change-state-time (5cd90fd8..HEAD)

### Findings
- [nit] plugins/panel/hooks/screens.test.tsx:1276 — sinceLabel future-time boundary is only tested at +5 ms; a since several minutes ahead of the pane clock (clock skew) has no test pinning agora vs a negative label.
- [praise] plugins/openspec/hooks/change-state-since.test.mjs:55 — One test per branch of the changeState table, plus an AC-7 twin that strips the record's at and deep-compares every other field; since-last-key and no-clock asserted.
- [praise] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:1360 — The base-only and cannot-open declared ends assert at equals the hold's at, so the two non-reply recording seams go red if at is dropped or taken from a different clock read.

In-scope surfaces: plugins/openspec (change-loop, roadmap-loop), plugins/panel (change-panel, roadmap-panel, rows, text, model)
Blocking gaps (8-10 without a plan): 0
Seams checked: runFactsOf hands records with at -> change-state-since runFactsOf test; changeState branch -> since (S1..S13 table) -> change-state-since CASES; replyCmd records at -> change-state-since AC-3 and declared-ends T7/T8 (between start/end plus state command since equals at); recordNameInvalid and helperNext base-only at -> conductor AC-19 tests (at equals hold at); sessionDecide held action since -> change-state-since D-3; status line unaffected -> status-line AC-4 test; panel state.since -> sinceLabel -> card sub time and Now box heading time -> screens.test D-9 (null, unreadable, other machine, never read, who colour, pt-BR and en); rowsText/renderRows draw -> panel.test and screens rowsText test (mutation runs: 0)

### Well covered
- Derivation of since per state branch, including negatives (live claim S11, S12, run with no task, after-hidden in-flight) and the no-clock rule.
- Every writer of a declared end records at, with the time bounded by the command's own start and end.
- Panel labels at each unit boundary (59 s, 60 s, 59 min 59 s, 24 h) in both languages, and the places that must not draw a time (stage rows, band line, stage detail, remote cards).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
