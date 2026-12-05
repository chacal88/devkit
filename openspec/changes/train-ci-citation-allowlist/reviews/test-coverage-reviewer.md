Verdict: rejected
Commit: 0724183e5299200550e06f1d28c47c3562f895ca

## Coverage analysis — train-ci-citation-allowlist (a395875b..0724183e)

### Findings
- [blocking] plugins/openspec/hooks/delivery-train-after.test.mjs:608 — [8] The no-line-added-or-removed guard (deliver-check.mjs:2495) had no test that could fail; the new assertion judged(CITE, `${CITED}\nmore\n`) === false rewrites every line of before and appends more, so only the line count can refuse it · fixed in e730de16096188343eb4d0728bc9d66e083a94c9
- [nit] plugins/openspec/hooks/delivery-train-after.test.mjs:619 — [4] No test depended on `path` reaching rewriteCitations from the line rule; D-2 rule 4 now accepts the bare (alpha.md) form in docs/adr/other.md and refuses it in docs/x.md · fixed in e730de16096188343eb4d0728bc9d66e083a94c9
- [nit] plugins/openspec/hooks/delivery-train-after.test.mjs:656 — [4] recordsNumbered was exercised only with docs/adr; the D-2 selection control now also accepts a record numbered in docs/decisions · fixed in e730de16096188343eb4d0728bc9d66e083a94c9
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs:523 — The two AC-1 --ci tests guard the real seam (trainCheck to trainOwnAccepts to the join-citations item, boarded ids included) on a hand train with real git and are red in proof/red-1.txt; the AC-4 test pins the whole refusal line and the selection cases run the item over real revisions with a control
- [important] plugins/openspec/hooks/deliver-check.mjs:2534 — [5] The `r.slug !== renamed.slug` side of the renamed-record filter has no test: if it read `records = [renamed]`, a renamed record that quoted its number and cites a second ADR numbered by the same join (docs/adr/alpha.md with ADR [gamma], gamma numbered too) would be refused on the train and no test goes red, since every renamed-record case holds records of slug alpha only - write in: delivery-train-after.test.mjs, 'D-10 renamed record', an acceptsFiles case over { alpha.md (RECORD plus 'Builds on ADR [gamma].'), gamma.md } to { 0001-alpha.md (RENAMED plus 'Builds on ADR 0002.'), 0002-gamma.md } expecting true on 0001-alpha.md

In-scope surfaces: devkit-openspec hooks (plugins/openspec/hooks/deliver-check.mjs, release-merge.mjs; tests delivery-train-after.test.mjs, release-note.test.mjs), docs/openspec-flow.md.

Blocking gaps (8-10 without a plan): 0.

### Seams checked
- landed applied only outside the change folders: caught by 'D-10 landed (guard of today): in a boarded change's folder the rewrite is refused' and the AC-6 --ci refusal on openspec/changes/alpha/notes.md.
- landed needs a record numbered by the commit: caught by the unit case with records [] and by 'over revisions: a commit that numbers no record is refused'.
- joinCitationEdit builds landed and hands it to the line rule: caught by 'D-10 landed over revisions: a record numbered before the commit is rewritten beside the one it numbered' and the AC-6 --ci pass.
- landed read at the revision before the commit: guarded by 'a record the commit itself adds already numbered is refused'.
- renamed record read at its unnumbered path: caught by 'D-10 renamed record: a record that quoted its number passes' and the AC-7 --ci pass.
- renamed lookup only for a rename (unnumbered file gone after): caught by 'a numbered copy beside the kept record is refused' (red in proof/red-3b.txt).
- renamed lookup only in an ADR folder, reading the unnumbered file of that same folder: caught by the 'outside the ADR folders' and 'another ADR folder than the unnumbered one' refusals.
- renamed slug takes its own number only: caught by 'a second numbered file holding the rewrite under the first number is refused'.
- renamed record keeps the other records the same commit numbered: gap (F5).
- landedNumber moved and re-exported: caught by 'release-note train-ci-citation-allowlist D-10' (identity, first folder of ADR_DIRS, unknown slug).
- docs sentence: caught by the 'the earlier record' and 'the renamed record' patterns of 'delivery-train docs: the documents follow'.

Mutation runs: 0 in this round; the seams were judged by reading. No suite or test file was run; proof/red-3.txt, proof/red-3b.txt, proof/gate-4.1.txt and proof/gate-4.4.txt were read.

Not covered by a test and left to a real train, as the plan declares: a green pull request on a real train that carries an unnumbered ADR (tasks.md, Workflow follow-up).

### Well covered
- The D-10 refusals are each built beside a legitimate rewrite, so the named condition is what refuses them, and the AC-6 and AC-7 behaviour is also proven through --ci on a hand train with real git.

### Summary
- 4 findings (1 blocking, 1 important, 2 nit) + 1 praise; open: F5; fixed: F1, F2, F3; refuted: none
