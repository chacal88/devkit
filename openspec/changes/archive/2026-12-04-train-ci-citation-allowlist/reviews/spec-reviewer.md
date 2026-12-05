Verdict: approved
Commit: 0724183e5299200550e06f1d28c47c3562f895ca

## Spec review — train-ci-citation-allowlist

### Findings
- [important] openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md:10-11; plugins/openspec/hooks/deliver-check.mjs (trainOwnAccepts, release-edit item) — Partial coverage: requirement "The train's citation rewrites are judged line by line" says an `- ADR:` line of a boarded change's folder SHALL NOT change, but only the new `join-citations` item enforces it: the earlier `release-edit` item still accepts a train commit that rewrites `docs/adr/alpha.md` on the `- ADR:` line of `openspec/changes/alpha/decisions.md` when the file held no literal number (confirmed by calling `releaseOnlyEdit` with an in-memory reader: true), so scenario "An `- ADR:` line of the boarded change's folder" holds only in its crafted case (another line already holding the number); scope the sentence to this rule in the delta, or enforce it for the whole check. · fixed in e0cfe66c
- [important] openspec/changes/train-ci-citation-allowlist/design.md:77-83 and :297-322; plugins/openspec/hooks/deliver-check.mjs (citationLinesNumbered, joinCitationEdit) — Narrowed requirement with an uncovered case: requirements.md (assumption 2, AC-1) speaks of a record "the train numbered", the delta of a record "that commit numbered", and the design says nothing is lost because the mask accepts earlier-numbered records; that is not so for one file that already quotes the new record's number and also has a citation of an earlier-join record rewritten by the same join: `releaseOnlyEdit` and `citationLinesNumbered` both return false (checked with the exported functions), so the train still fails on a rewrite the join writes (scenario family "A file outside the change folders that already quoted the number"); accept it, or state the limit in the delta and the design and have the owner confirm. · fixed in e730de16
- [nit] docs/openspec-flow.md:759 — AC-5 wording: "passes when every changed line (an `- ADR:` line of a boarded change's folder excepted) is the line before with ... turned into its number" reads as if such a line were exempt and free to change, the opposite of the rule, under which a changed `- ADR:` line there is not accepted by it. · fixed in e730de16
- [nit] openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md:7-8; openspec/specs/reviews-check/spec.md:346-351 — The unchanged requirement "The train's own commits change only releases, the roadmap and its record" allows the numbering's citations in "that change's folder", while the added one says "a boarded change's folder", so a record numbered for `alpha` rewritten in boarded `beta`'s folder passes (`citationLinesNumbered` returns true), which the join never writes (delivery-train, scenario "Another boarded change's folder"); the mask already accepted this without a quoted literal, so only the wording of the two requirements needs aligning (design D-10 (d) now states the width as deliberate; the two texts still differ).
- [nit] openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md:57-62; openspec/specs/reviews-check/spec.md:346-351 — Requirement "The train's line rule follows every rewrite of the join" takes the rewrite of a record numbered before the commit, while the unchanged requirement "The train's own commits change only releases, the roadmap and its record" lists only the numbering of a boarded change's unnumbered ADR with citations that differ only by that number and says any other path SHALL fail; the join writes the landed rewrite and the whole-file mask already accepted it, so the main requirement's wording is worth aligning together with F4.

Round 2, re-review: the previous findings and what changed since a395875b11bdb865c43b6e80555a447167a3f274 (product code in e730de16; what the base merge d07d7fc4 brought is left out).

In-scope specs: openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md, openspec/specs/reviews-check/spec.md ("The train's own commits change only releases, the roadmap and its record"), openspec/specs/delivery-train/spec.md ("A join numbers the release a boarded change's note states"), openspec/specs/change-delivery/spec.md ("An unnumbered ADR is numbered at the delivery", "A citation lives in every text file but tests and fixtures", "The file form of a citation is rewritten only where it names an ADR folder's file", "The numbering refuses a slug taken and a citation not landed")

### Coverage
| Requirement | Status |
|-------------|--------|
| reviews-check (delta): The train's citation rewrites are judged line by line | covered |
| reviews-check (delta): The train's line rule follows every rewrite of the join | covered (all five scenarios have code and a test over revisions, at the unit layer or at `--ci`; wording note F5) |
| reviews-check: The train's own commits change only releases, the roadmap and its record | covered (the first five items of the list are unchanged; wording notes F4, F5) |
| delivery-train: A join numbers the release a boarded change's note states | covered (unchanged: `rewriteCitations` and `landedNumber` moved and re-exported, the join's writes are the same) |
| change-delivery: the numbering's citation rewrite, its scope, the file form and the refusals | covered (unchanged) |
| AC-1 literal-number-present-passes | covered |
| AC-2 other-edits-refused | covered |
| AC-3 train-32-replay | covered (replay run again in this review at HEAD: output identical to proof/train-32-replay.txt; new rule refuses nothing, base rule refuses the two files) |
| AC-4 refusal-message-names-citations | covered |
| AC-5 correction-recorded | covered (the flow page states both new rewrites; `git diff --stat 51b66da979e4b23585e0398c06d60fc8e9723144 HEAD -- docs/adr` prints nothing) |
| AC-6 landed-citation-beside-passes | covered (accepting and refusing cases, each condition with its test) |
| AC-7 renamed-record-quoting-number-passes | covered (accepting and refusing cases at `--ci` and over revisions) |

Scope creep: none found. The landed-record rewrite and the renamed-record comparison derive from requirements.md question 6, AC-6, AC-7 and the second added requirement; the `landedNumber` move changes no write of the join; `trainOwnAccepts` keeps its six items, and no path for `openspec/trains/<n>/` was added.

No test file, suite or gate was run in this review; the gate and red-run results are those saved under proof/.

### Summary
- 5 findings (0 blocking, 2 important, 3 nit) + 0 praise; open: F4, F5; fixed: F1, F2, F3; refuted: none
