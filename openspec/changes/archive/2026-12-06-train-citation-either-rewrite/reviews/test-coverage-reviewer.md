Verdict: approved
Commit: cd699804009118bf07581c106619764242e22e6e

## Coverage analysis — train-citation-either-rewrite (round 1)

### Findings
- [nit] plugins/openspec/hooks/delivery-train-after.test.mjs:T13 — implementation-coupled: counts ls-tree calls on docs/adr|decisions and asserts needed >= 3; a legitimate caching or listing refactor changes the count without changing the contract (landed built only on demand), which T11 already pins.
- [nit] plugins/openspec/hooks/deliver-check.mjs:citationLinesNumbered (chosen filter) — no test where an earlier record is dropped from a changed line by a hand edit (both forms vanish without a number); the filter would treat it as rewritten and only the pure-text comparison against through(chosen, byRecords) refuses it. T5/T6 cover changed word and wrong number, not a removed citation.
- [praise] T1-T13, J1 — Seams covered: join-citations item over revisions (T9, T10a/b), the real join through trainCheck --ci (J1), lazy landed (T11, T13), boarded folder refusal (T7b, J1 design.md assertion).

In-scope surfaces: plugins/openspec/hooks (deliver-check.mjs, delivery-train-after.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: citationLinesNumbered either-rewrite rule -> caught by T1/T2/T3/T4/T5/T6; joinCitationEdit landed as function -> T9, T10a/b, T11 (call count), T13 (listing count); real join output accepted by trainCheck -> J1; boarded-folder refusal -> T7b and J1; no record numbered -> T8 (mutation runs: 0)
Test run: node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs: 122 tests, 122 pass, 0 fail.

### Well covered
- Both-forms-or-neither rule: T3 (one form refused) against T1/T2/T4/T12 (accepted).
- Lazy landed: T11 asserts zero calls in five cases and exactly one for two needy lines, and function/list verdict parity.
- Real join cross-process flow: J1 asserts written bytes in the file, the renamed record and the change folder, then runs ciIn.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
