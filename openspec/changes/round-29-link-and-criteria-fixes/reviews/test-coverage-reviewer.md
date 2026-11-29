Verdict: rejected
Commit: 984a459c6853957057b8849208e6f7b68d41fa49

## Coverage analysis — round-29-link-and-criteria-fixes

### Findings
- [important] plugins/openspec/hooks/roadmap-loop.mjs:657-665 (boardRows) and :909-929 (collectRoadmap otherRuns); roadmap-named.test.mjs:1310 — [6] The seam that renders a named roadmap's change from that roadmap's own run file ({...f, ...f.otherRuns[name]}) is only pinned for a change waiting for the grill (block 'Waiting for you'). If it used the default roadmap's run, or ignored otherActions, an alpha change in flight or running would land in the wrong block and the test stays green; the skip branches (isPrevious action, no owning roadmap, LoopUsageError) have no test either. Write in: roadmap-named.test.mjs, a case with alpha's roadmap-run-alpha.json holding the change in flight or held, asserting the block, plus one for a previous-state action leaving the row out.
- [nit] plugins/openspec/hooks/deliver-check.mjs:785-797 (criteriaIds) — The id reader now accepts only '-' or '*' list items; a numbered item '1. AC-1' or a heading 'AC-1' that the old /\bAC-\d+/ matched now yields no ids (blocked 'no acceptance criteria ids found', loud not silent). No test names that narrowing, so it is an undocumented contract change. Write in: deliver-check-items.test.mjs next to the bold-form test.
- [nit] deliver-check-archive-summary.test.mjs (ship-change archive row test) — The row test regex-matches skill prose; it cannot go red if the session does not run next.command, so it is a prose pin only. The step's command shape is protected by the deepEqual test, and the real run is in proof/archive-links-real-run.txt.
- [praise] archive-links.test.mjs — 13 tests cover the rewrite seam: idempotence, fence and span blanking, an unterminated fence, the date-and-id folder match, two folders, missing and unknown arguments, and text and JSON output. All 13 pass in a single-file run.
- [praise] release-note.test.mjs, delivery-train-after.test.mjs — The numbering seams are covered: scope equality between ownCitationPathspec and holdsCitations, digest and readiness equality before and after numbering, a sentence edit that changes the digest, a renumber with and without a merge, and the train's own-commit rule with an own folder, an own sentence edit and a foreign folder.

In-scope surfaces: plugins/openspec hooks (archive-links, deliver-check, release-merge, roadmap-loop, change-loop), the ship-change skill, scripts/test-map.json.
Blocking gaps (8-10 without a plan): 0
Seams checked: archiveNext command -> caught by the deepEqual test in deliver-check-archive-summary.test.mjs; ownCitationPathspec and holdsCitations -> caught by the release-note scope test; planDigest and readiness masking -> caught by the digest equality tests; numberRelease own-folder rewrite and assignBlocking change param -> caught by the release-note renumber tests (with and without a merge); trainCheck changes list -> caught by delivery-train-after own-commit tests; join rewrite of own folder and another change's folder untouched -> caught by delivery-train-boarding.test.mjs; criteriaIds -> caught by the items 4 and 8 tests; board rows -> partial (F1). Mutation runs: 0.

### Well covered
- archive link rewrite: archive-links.test.mjs (13 pass).
- criterion id reader: deliver-check-items.test.mjs, including quoted ids, fences, tables, the bold form and an unterminated fence.
- own-folder numbering: the release-note renumber and digest tests.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 2 praise; open: F1, F2, F3; fixed: none; refuted: none
