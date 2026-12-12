# Review: rewrite-citations-wrapped-adr, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 858b698 |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | 858b698 |
| code-quality-reviewer | rejected | 0 | 2 | 2 | 0 | 858b698 |
| test-coverage-reviewer | rejected | 2 | 0 | 2 | 0 | 858b698 |

Consensus: FAIL (round 1/2)

## Open findings
- spec-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2981-2985 (citationsOf over addedLinesOf) — Partial: ADDED requirement 'A citation that wraps after the word ADR is read as one citation' (every reader reads it; scenario 'A wrapped citation of an ADR not landed' only covers both lines added): the scan reads added lines only, so a wrapped citation completed by adding or changing one of its two lines (base has a line ending in ADR, the branch changes the next one to the bracketed slug) is neither refused when unlanded nor numbered when landed, while the same edit of a one-line citation is; requirements.md leaves 'which lines citationsOf reads' out of scope, but the delta and release.md do not state this limit, so read the neighbouring line or write the limit into the delta.
- spec-reviewer — [important] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:107 — Gap: test-suite requirement 'A test pinning only an unnumbered ADR's slug citation fails on its branch' (scenario 'A test holds only the slug form of a document's citation') covers documents the delivery's rewrite reaches, and the rewrite now reaches wrapped citations, but this reader still finds documents with the one-line includes of the slug form, so a test pinning a document whose only citation is wrapped passes on its branch and can fail on the train's head (no unnumbered ADR is in the tree today); match with adrCitationRe(slug).
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2983 — A wrapped citation with only one of its two lines added by the branch is not read (`citationsOf` matches inside the `-U0` added lines only): changing `see ADR` / `TBD.` to `see ADR` / `[other].` gives cited [] (also when only the `ADR` line changes), and a real `--assign` with `other` already numbered 0002 on the base exits 0 leaving `[other]` unnumbered, against AC-4 ('as the one-line form is'), the spec delta ('every reader') and ADR 0034 decision 3 - fix: match on the head text and keep the matches whose line range holds an added line (from the `@@ +start,count` headers), with a test per half; it changes which lines are read, so it may need a plan revision
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2823 — The wrapped form of `sharedNumberMatch` has no test and no mutation: on a scratch copy with this hunk reverted, `releaseOnlyEdit` for a wrapped citation of the second of two records sharing a number turns from true to false, while every new test cites only the first record (`feat`) and one-line behaviour is identical - fix: add a `releaseOnlyEdit` case in release-note.test.mjs with `0002-feat` and `0002-other` and a wrapped citation of `other`
- test-coverage-reviewer — [blocking] plugins/openspec/hooks/deliver-check.mjs:2823 — [8] sharedNumberMatch with a wrapped citation has no assertion: write `ADR \u0001` instead of `ADR${sep}\u0001` and no test goes red (the shared-number tests, deliver-check-records.test.mjs:228-243, are one-line, and T7 asserts only text and plan digest), so after a merge by hand with two records numbered 0002 the step's renumbering of `ADR\n0002` would stale the evidence, against the spec scenario 'A wrapped number read back'; write in: release-note.test.mjs, T7 no-merge case, keep the head after mergeByHand and assert D.releaseOnlyEdit(root, thatHead, headOf(root), 'docs/z.md') is true.
- test-coverage-reviewer — [blocking] plugins/openspec/hooks/deliver-check.mjs:2888 — [8] citedAt's new text filter has no negative assertion: the grep now lists any file holding `[<slug>]`, and replacing the adrCitationRe test by `return hits.status === 0` leaves every test I found green (T11 is positive only; I found no fixture with a bare `[feat]`), so a numbered head with `See [feat] notes.` in docs would read `hand` ('still cited') and refuse the delivery; write in: release-note.test.mjs beside T11, noteRepo with docs/z.md 'See [feat] notes.\n', stepCommit, expect stateOf(root) kind 'assigned' and paths [].

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: rewrite-citations-wrapped-adr, round 2

Path: agents · range `858b698c617207ee87bb4034206442319d441ba9..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 59a14e9 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 59a14e9 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 59a14e9 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 59a14e9 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
