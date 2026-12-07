Verdict: rejected
Commit: bf663bf61c536e0a98399b7cb79c69569c1f110d

## Coverage analysis — unnumbered-adr-citation-tests (04e4baff..bf663bf6)

### Findings
- [important] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:93 — Whole-file substring exemption on `\d{4}` or `rewriteCitations(` skips any test with an unrelated mention; no test pins that the exemption is narrow, so a slug-only pin in such a file stays unlisted.
- [important] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:68-102 — Document discovery sees only clean literal root-relative paths; join(...) and template-built reads of a citing document are never listed and no test shows or documents this limit.
- [nit] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:29-44,95 — No fixture for docs/decisions, the README/index exclusion, or the escaped `\[slug\]` detection form; breaking any leaves the suite green.
- [nit] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:174 — T6 is vacuous on main and on this branch (no unnumbered record); T1 to T5 carry all the protection.
- [praise] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:131-141 — T1 asserts the exact entry and the failure line and ties the hazard to the real rewriteCitations; fixtures use a real tmp folder with no git spawned.

In-scope surfaces: plugins/openspec/hooks (new suite test), scripts/test-map.json, test-suite.test.mjs (KEPT_HUB_READERS, scanners).
Blocking gaps (8-10 without a plan): 0
Seams checked: slug-only listed -> T1; both-forms exemption -> T2; numbered-only -> T3; no unnumbered record or no folder -> T4; fixture writer and out-of-scope document -> T5; repo head -> T6 (vacuous on main by design); map and scanner registration -> test-suite.test.mjs AC-8 deepEqual and KEPT_HUB_READERS. Mutation runs: 0.

### Well covered
- Slug-only pin listed with exact entry and message -> T1.
- Both-forms, numbered-only and empty-tree boundaries -> T2, T3, T4.
- Fixture-writer and out-of-scope false positives -> T5.
- Map and scanner registration -> AC-8 deepEqual in test-suite.test.mjs.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
