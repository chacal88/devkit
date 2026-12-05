Verdict: rejected
Commit: a395875b11bdb865c43b6e80555a447167a3f274

## Coverage analysis — train-ci-citation-allowlist (02f69625..a395875b)

### Findings
- [blocking] plugins/openspec/hooks/delivery-train-after.test.mjs:604 — [8] The no-line-added-or-removed guard (deliver-check.mjs:2485) has no test that can fail: both inputs of 'D-2 rule 3' are refused by the per-line comparison anyway; failure: with the guard removed, before 'See ADR [alpha].\n' and after 'See ADR 0001.\n\nunreviewed line\n' returns true, so a train join could append arbitrary content and pass devkit-reviews with no test red (confirmed by one mutation in a scratch copy: both rule 3 assertions stay false, the appended case flips to true) - write in: delivery-train-after.test.mjs, 'delivery-train citations D-2 rule 3', a judged(...) case whose after is the exact rewrite of every line of before (the trailing empty one included) followed by extra lines, e.g. judged(CITE, `${CITED}\nmore\n`) === false
- [nit] plugins/openspec/hooks/deliver-check.mjs:2488 — [4] No test depends on `path` reaching rewriteCitations from the line rule: every judged() and --ci case uses a folder-qualified file form or the ADR [slug] form; failure: if `path` were dropped, a file of docs/adr that quoted the number and has a bare '(alpha.md)' link rewritten to '(0001-alpha.md)' would be refused on the train and no test goes red - write in: delivery-train-after.test.mjs, D-2 rule 4, judged('(alpha.md)\n', '(0001-alpha.md)\n', 'docs/adr/other.md') === true
- [nit] plugins/openspec/hooks/deliver-check.mjs:2493 — [4] recordsNumbered is exercised only with docs/adr; failure: if it read only the first folder of ADR_DIRS, a join numbering docs/decisions/alpha.md would have its quoted-number file refused and no test goes red - write in: delivery-train-after.test.mjs, 'D-2 selection', one acceptsOver case with docs/decisions/alpha.md to docs/decisions/0001-alpha.md
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs:523 — The two AC-1 --ci tests guard the real seam (trainCheck to trainOwnAccepts to the join-citations item, boarded ids included) on a hand train with real git and are red in proof/red-1.txt; the AC-4 test pins the whole refusal line and the selection cases run the item over real revisions with a control

In-scope surfaces: devkit-openspec hooks (plugins/openspec/hooks/deliver-check.mjs, release-merge.mjs; tests delivery-train-after.test.mjs, release-note.test.mjs), docs/openspec-flow.md.

Blocking gaps (8-10 without a plan): 1 (F1).

### Seams checked
- trainCheck to trainOwnAccepts with the boarded change ids: caught by 'citations AC-1: a boarded change's file that already held ADR 0001 passes' (exit 0).
- join-citations item wired into the list, outside the change folders: caught by the second AC-1 --ci test.
- trainCommitOutside on the join commit: caught by the AC-1 tests and the three AC-2 --ci tests (refusal names commit and path).
- refusal text built from the items' says: caught by 'citations AC-4: the refusal line reads in full' and 'citations D-1'.
- record selection (recordsNumbered): control plus three refusals in 'D-2 selection'; second ADR folder: gap (F3).
- line rule guards: no records, added or deleted file, scope, NUL byte, per-line rewrite, '- ADR:' line each have a case that depends on it by reading; line count: gap (F1).
- path handed to rewriteCitations from the line rule: gap (F2).
- rewriteCitations moved and re-exported: caught by 'release-note train-ci-citation-allowlist D-4' (identity) and the existing release-note AC-5 rewrite tests.
- docs sentence: caught by the 'the line rule' pair of 'delivery-train docs: the documents follow'.

Mutation runs: 1 (the line-count guard removed in a scratch copy under the session scratchpad and probed by calling citationLinesNumbered directly; no suite file was run, since /var/tmp/devkit-suite/whole-suite.lock existed). The suite gates were not repeated; proof/gate-2.3.txt and proof/gate-1.7.txt were read.

The design's risk note (design.md, Risks) says the guard tests of D-2 fail if the new item accepts an edit the mask refused; F1 shows that this does not hold for rule 3. The production code is correct as written; the gap is in the test only, and closing it needs no contract change.

Not covered by a test and left to a real train, as the plan declares: a green pull request on a real train that carries an unnumbered ADR (tasks.md, Workflow follow-up).

### Summary
- 3 findings (1 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
