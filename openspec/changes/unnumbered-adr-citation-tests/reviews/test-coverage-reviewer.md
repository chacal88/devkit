Verdict: approved
Commit: c6489609a49fa1c1f0dc68851d42c48fac23e316

## Coverage analysis — unnumbered-adr-citation-tests (re-review, bf663bf6..HEAD)

### Findings
- [important] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:93 — Whole-file exemption on \d{4} or rewriteCitations( hid slug-only pins in unrelated-mention files · fixed in 15044868
- [important] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:68-102 — Document discovery sees only clean literal paths; join()/template reads unseen and undocumented · fixed in 15044868
- [nit] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:29-44,95 — No fixture for docs/decisions, README/index exclusion, escaped slug form · fixed in 15044868
- [nit] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:T6 — T6 vacuous on main (no unnumbered record); T1-T5 and T7-T10 carry the protection
- [praise] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:T1,T7,T8 — Exact-entry assertions; per-block scoping pinned both ways (T7 listed, T8 not listed)

In-scope surfaces: plugins/openspec/hooks (test only change since bf663bf6).
Blocking gaps (8-10 without a plan): 0
Seams checked: block scoping -> T7 (listed despite other block with \d{4}/rewriteCitations) and T8 (same-block alternative not listed); join/template unseen -> T9 (documented limit, accepted by coordinator); docs/decisions and escaped slug form -> T10; repo head -> T6 (vacuous by design). Mutation runs: 0.

Notes: F2 closed as a documented limit pinned by T9 (the limit itself remains). F3 closed for docs/decisions and the escaped form; the README/index exclusion still has no fixture (follow-up line, nit). A residual: blocksOf splits on `test(` only, so a slug pin in a shared helper outside any test block is grouped with the preamble; acceptable.

### Well covered
- Per-block narrowness of the numbered-form exemption -> T7, T8.
- Documented scan limit -> T9.
- docs/decisions and escaped form -> T10.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 1 praise; open: F4; fixed: F1, F2, F3; refuted: none
