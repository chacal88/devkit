Verdict: approved
Commit: 59a14e97ff3f3840991f133cf967c302650261e9

## Spec review — rewrite-citations-wrapped-adr

### Findings
- [important] openspec/changes/rewrite-citations-wrapped-adr/specs/change-delivery/spec.md (requirement and scenario 'A wrapped citation of which the branch adds one line') — Previous F1: a wrapped citation of which the branch adds only one line was not read and no spec or release text stated it; the delta, release.md and proposal.md now declare the limit, the statement matches citationsOf over addedLinesOf and the whole-file rewrite, and test T20 pins it. · fixed in 13425482
- [important] plugins/openspec/hooks/unnumbered-adr-citations.test.mjs:107 — Previous F2: the pin check found citing documents by the one-line text only; slugOnlyCitations now tests with adrCitationRe(slug) and test U1 lists a slug-only pin of a document whose only citation is wrapped. · fixed in 67ac63c7
- [nit] plugins/openspec/hooks/deliver-check.mjs:2955 (addedLinesOf) — Stands: with diff.interHunkContext set, git diff -U0 merges near hunks and addedLinesOf drops the context lines without a separator, so two added lines that are not adjacent can read as one wrapped citation (a false refusal); push an empty line for a context line or pass --inter-hunk-context=0 (the approval leaves it to a roadmap line).
- [nit] openspec/changes/rewrite-citations-wrapped-adr/tasks.md (task 1.5) — Previous F4: task 1.5 named T2 among the tests red on the base although T2 passed there; the list no longer names T2. · fixed in 13425482

In-scope specs: openspec/changes/rewrite-citations-wrapped-adr/specs/change-delivery/spec.md, openspec/specs/change-delivery/spec.md (its citation and numbering requirements, the sibling's 'A citation lives in every text file but tests and fixtures' now among them after the merge of main), openspec/specs/test-suite/spec.md (the requirement 'A test pinning only an unnumbered ADR's slug citation fails on its branch').

### Coverage
| Requirement | Status |
|-------------|--------|
| A citation that wraps after the word ADR is read as one citation (ADDED), its eight scenarios, the declared limit included | covered |
| A citation lives in every text file but tests and fixtures (change-delivery) | covered (F3) |
| An unnumbered ADR is numbered at the delivery (change-delivery) | covered |
| The numbering refuses a slug taken and a citation not landed (change-delivery) | covered, within the limit the delta declares |
| A test pinning only an unnumbered ADR's slug citation fails on its branch (test-suite) | covered |

The declared limit, judged against the code: citationsOf matches only inside the added lines of each hunk, so a wrapped citation of which one line is added does not count, in either half; the rewrite reads whole files, so the change's own ADR is numbered either way. The delta, release.md, proposal.md (AC-4) and requirements.md say the same, and approval.md records the owner's delegated approval of the revised plan.

The round 1 code fix in releaseStateAt (the note's title and body joined with a blank line) serves the delta's blank-line rule and is pinned by T18 and T19. No scope creep: the merge 503fac14 aside, the code changes since round 1 are that line and the pin check's document filter.

Recorded decisions: ADR 0034 decision 3 refuses a citation of another change's ADR that has not landed; the limit keeps that refusal on the lines the branch adds, where the merged requirement on citation files puts the reading, and proposal.md states it. No open decision is assumed.

No test was run in this stage; the runs cited are those saved under proof/ and in evidence.md.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 0 praise; open: F3; fixed: F1, F2, F4; refuted: none
