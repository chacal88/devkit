Verdict: rejected
Commit: 858b698c617207ee87bb4034206442319d441ba9

## Spec review — rewrite-citations-wrapped-adr

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2981-2985 (citationsOf over addedLinesOf) — Partial: ADDED requirement 'A citation that wraps after the word ADR is read as one citation' (every reader reads it; scenario 'A wrapped citation of an ADR not landed' only covers both lines added): the scan reads added lines only, so a wrapped citation completed by adding or changing one of its two lines (base has a line ending in ADR, the branch changes the next one to the bracketed slug) is neither refused when unlanded nor numbered when landed, while the same edit of a one-line citation is; requirements.md leaves 'which lines citationsOf reads' out of scope, but the delta and release.md do not state this limit, so read the neighbouring line or write the limit into the delta.
- [important] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:107 — Gap: test-suite requirement 'A test pinning only an unnumbered ADR's slug citation fails on its branch' (scenario 'A test holds only the slug form of a document's citation') covers documents the delivery's rewrite reaches, and the rewrite now reaches wrapped citations, but this reader still finds documents with the one-line includes of the slug form, so a test pinning a document whose only citation is wrapped passes on its branch and can fail on the train's head (no unnumbered ADR is in the tree today); match with adrCitationRe(slug).
- [nit] plugins/openspec/hooks/deliver-check.mjs:2955 (addedLinesOf) and :2983 — With diff.interHunkContext set, git diff -U0 merges near hunks and prints context lines, which addedLinesOf drops without a separator, so an added line ending in ADR and a later added line starting with a bracketed slug read as one wrapped citation (a false refusal); push an empty line for a context line too, or pass --inter-hunk-context=0.
- [nit] openspec/changes/rewrite-citations-wrapped-adr/tasks.md:194 (task 1.5) — Task 1.5 is ticked although its check names T2 among the tests that fail and T2 passed on the base, as the plan's own test table expects; evidence.md discloses the difference.

In-scope specs: openspec/changes/rewrite-citations-wrapped-adr/specs/change-delivery/spec.md, openspec/specs/change-delivery/spec.md (read end to end), and the sibling's active delta openspec/changes/train-citation-scan-added-lines/specs/change-delivery/spec.md. Cross-checked at their citation and numbering requirements only, not end to end: openspec/specs/delivery-train/spec.md, openspec/specs/change-stages/spec.md, openspec/specs/reviews-check/spec.md, openspec/specs/test-suite/spec.md.

### Coverage
| Requirement | Status |
|-------------|--------|
| A citation that wraps after the word ADR is read as one citation (ADDED): scenarios in a document, in a source comment, glued to a letter or a digit, a blank line, not landed (two added lines), still standing, a wrapped number read back | partial (F1) |
| An unnumbered ADR is numbered at the delivery (change-delivery) | covered |
| A citation lives in every text file but tests and fixtures (change-delivery, with the sibling's delta) | covered (F3) |
| The file form of a citation is rewritten only where it names an ADR folder's file | covered (unchanged) |
| The numbering refuses a slug taken and a citation not landed | covered (F1 for the wrapped half-added case) |
| The release step records what it wrote and numbers again after a merge by hand | covered |
| A change with a release note leaves the release lines as the base has them; a release edit leaves its records current | covered |
| A join numbers the release a boarded change's note states (delivery-train) | covered |
| The numbering of a change's own records is no plan edit (change-stages) | covered |
| The numbering of an ADR a train commit may hold (reviews-check) | covered |
| A test pinning only an unnumbered ADR's slug citation fails on its branch (test-suite) | partial (F2) |

Acceptance criteria AC-1 to AC-5 of proposal.md each have code and a test in the diff. No scope creep: the left boundary on `ADR` is stated in the delta, proposal.md and release.md; the empty line per hunk and the text read in citedAt serve the delta's requirement.

Recorded decisions: ADR 0034 decision 3, ADR 0040 decisions 1 and 2 and ADR 0035 are consistent with the change; no open decision is assumed.

No test was run in this stage; the runs cited are those saved under proof/ and in evidence.md. A scan of the tracked citation files with adrCitationRe found one wrapped unnumbered citation, the CHANGELOG.md one that proposal.md names as a non-goal; the delta's own lines hold none.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
