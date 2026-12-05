<!-- devkit-stage review result=passed attempt=3 commit=e9b8c210b0618702e5646f96f25026226cabf0bc -->
# Review: train-ci-citation-allowlist, round 1

Path: agents · range `02f69625547aeae0a96a9c2bc5771c1f72782092..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | a395875 |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | a395875 |
| code-quality-reviewer | rejected | 1 | 1 | 2 | 0 | a395875 |
| test-coverage-reviewer | rejected | 1 | 0 | 1 | 0 | a395875 |

Consensus: FAIL (round 1/2)

## Open findings
- spec-reviewer — [important] openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md:10-11; plugins/openspec/hooks/deliver-check.mjs:3917 — Partial coverage: requirement "The train's citation rewrites are judged line by line" says an `- ADR:` line of a boarded change's folder SHALL NOT change, but only the new `join-citations` item enforces it: the earlier `release-edit` item still accepts a train commit that rewrites `docs/adr/alpha.md` on the `- ADR:` line of `openspec/changes/alpha/decisions.md` when the file held no literal number (confirmed by calling `releaseOnlyEdit` with an in-memory reader: true), so scenario "An `- ADR:` line of the boarded change's folder" holds only in its crafted case (another line already holding the number); scope the sentence to this rule in the delta, or enforce it for the whole check.
- spec-reviewer — [important] openspec/changes/train-ci-citation-allowlist/design.md:77-81 and :316-321; plugins/openspec/hooks/deliver-check.mjs:2493 — Narrowed requirement with an uncovered case: requirements.md (assumption 2, AC-1) speaks of a record "the train numbered", the delta of a record "that commit numbered", and the design says nothing is lost because the mask accepts earlier-numbered records; that is not so for one file that already quotes the new record's number and also has a citation of an earlier-join record rewritten by the same join: `releaseOnlyEdit` and `citationLinesNumbered` both return false (checked with the exported functions), so the train still fails on a rewrite the join writes (scenario family "A file outside the change folders that already quoted the number"); accept it, or state the limit in the delta and the design and have the owner confirm.
- code-quality-reviewer — [blocking] openspec/changes/train-ci-citation-allowlist/design.md (Non-Goals, second bullet, and Risks); plugins/openspec/hooks/deliver-check.mjs recordsNumbered / joinCitationEdit — The claim that a record numbered by the base or by an earlier join of the train needs no place in the new rule is false when one file also needs it: reproduced over two commits through trainOwnAccepts, docs/x.md holding `ADR 0002` before, with `ADR [alpha]` (numbered by this commit) and `ADR [beta]` (already 0001) both rewritten as release-merge.mjs rewrites them, is `refused` (release-edit fails on the quoted own number, join-citations does not apply beta), while the same file without the beta line is accepted by join-citations and without the quoted number by release-edit; an earlier join's record is also `a record the train numbered` in confirmed assumption 2 of requirements.md, so such a train still blocks. - fix: for files outside openspec/changes/, let citationLinesNumbered also apply the rewrite of records already numbered at `before` (still requiring a record this commit numbered), with a test of the mixed file and the spec, design and docs sentences following; or, if the limit is kept, replace the false claim in design.md with it and record the owner's acceptance.
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs citationLinesNumbered rule 1, with joinCitationEdit — The renamed ADR record itself still blocks the train when it already quoted its number: reproduced, `docs/adr/alpha.md` holding `A train failed quoting ADR 0001.` renamed by the join to `docs/adr/0001-alpha.md` with only the heading citation rewritten is `refused` (release-edit masks the old literal only on the new side; join-citations rejects a path absent at `before`), although the proposal's Why names any file the join rewrites that already quoted the number, and no test or non-goal names this case. - fix: for a record this commit numbered, compare the text of `<dir>/<slug>.md` at `before` with `<dir>/<NNNN>-<slug>.md` at `after` through the same line rule and add that test, or state the exclusion in proposal.md, the spec delta and docs/openspec-flow.md.
- test-coverage-reviewer — [blocking] plugins/openspec/hooks/delivery-train-after.test.mjs:604 — [8] The no-line-added-or-removed guard (deliver-check.mjs:2485) has no test that can fail: both inputs of 'D-2 rule 3' are refused by the per-line comparison anyway; failure: with the guard removed, before 'See ADR [alpha].\n' and after 'See ADR 0001.\n\nunreviewed line\n' returns true, so a train join could append arbitrary content and pass devkit-reviews with no test red (confirmed by one mutation in a scratch copy: both rule 3 assertions stay false, the appended case flips to true) - write in: delivery-train-after.test.mjs, 'delivery-train citations D-2 rule 3', a judged(...) case whose after is the exact rewrite of every line of before (the trailing empty one included) followed by extra lines, e.g. judged(CITE, `${CITED}\nmore\n`) === false

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-ci-citation-allowlist, round 2

Path: agents · range `51b66da979e4b23585e0398c06d60fc8e9723144..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 0724183 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 0724183 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 0724183 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 0724183 |

Consensus: FAIL (round 2/2)

## Open findings
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2534 — [5] The `r.slug !== renamed.slug` side of the renamed-record filter has no test: if it read `records = [renamed]`, a renamed record that quoted its number and cites a second ADR numbered by the same join (docs/adr/alpha.md with ADR [gamma], gamma numbered too) would be refused on the train and no test goes red, since every renamed-record case holds records of slug alpha only - write in: delivery-train-after.test.mjs, 'D-10 renamed record', an acceptsFiles case over { alpha.md (RECORD plus 'Builds on ADR [gamma].'), gamma.md } to { 0001-alpha.md (RENAMED plus 'Builds on ADR 0002.'), 0002-gamma.md } expecting true on 0001-alpha.md

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 2: the owner decides.

# Review: train-ci-citation-allowlist, round 3

Path: agents · range `51b66da979e4b23585e0398c06d60fc8e9723144..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | e9b8c21 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | e9b8c21 |

Consensus: PASS (round 3/3)

Owner's words for round 3: "`autorizo mais uma rodada de revisão`"

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
