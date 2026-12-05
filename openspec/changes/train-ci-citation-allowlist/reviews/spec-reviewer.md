Verdict: rejected
Commit: a395875b11bdb865c43b6e80555a447167a3f274

## Spec review — train-ci-citation-allowlist

### Findings
- [important] openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md:10-11; plugins/openspec/hooks/deliver-check.mjs:3917 — Partial coverage: requirement "The train's citation rewrites are judged line by line" says an `- ADR:` line of a boarded change's folder SHALL NOT change, but only the new `join-citations` item enforces it: the earlier `release-edit` item still accepts a train commit that rewrites `docs/adr/alpha.md` on the `- ADR:` line of `openspec/changes/alpha/decisions.md` when the file held no literal number (confirmed by calling `releaseOnlyEdit` with an in-memory reader: true), so scenario "An `- ADR:` line of the boarded change's folder" holds only in its crafted case (another line already holding the number); scope the sentence to this rule in the delta, or enforce it for the whole check.
- [important] openspec/changes/train-ci-citation-allowlist/design.md:77-81 and :316-321; plugins/openspec/hooks/deliver-check.mjs:2493 — Narrowed requirement with an uncovered case: requirements.md (assumption 2, AC-1) speaks of a record "the train numbered", the delta of a record "that commit numbered", and the design says nothing is lost because the mask accepts earlier-numbered records; that is not so for one file that already quotes the new record's number and also has a citation of an earlier-join record rewritten by the same join: `releaseOnlyEdit` and `citationLinesNumbered` both return false (checked with the exported functions), so the train still fails on a rewrite the join writes (scenario family "A file outside the change folders that already quoted the number"); accept it, or state the limit in the delta and the design and have the owner confirm.
- [nit] docs/openspec-flow.md:759 — AC-5 wording: "passes when every changed line (an `- ADR:` line of a boarded change's folder excepted) is the line before with ... turned into its number" reads as if such a line were exempt and free to change, the opposite of the rule, under which a changed `- ADR:` line there is not accepted by it.
- [nit] openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md:7-8; openspec/specs/reviews-check/spec.md:346-351 — The unchanged requirement "The train's own commits change only releases, the roadmap and its record" allows the numbering's citations in "that change's folder", while the added one says "a boarded change's folder", so a record numbered for `alpha` rewritten in boarded `beta`'s folder passes (`citationLinesNumbered` returns true), which the join never writes (delivery-train, scenario "Another boarded change's folder"); the mask already accepted this without a quoted literal, so only the wording of the two requirements needs aligning.

In-scope specs: openspec/changes/train-ci-citation-allowlist/specs/reviews-check/spec.md, openspec/specs/reviews-check/spec.md, openspec/specs/delivery-train/spec.md ("A join numbers the release a boarded change's note states"), openspec/specs/change-delivery/spec.md (the citation numbering and citation scope requirements)

### Coverage
| Requirement | Status |
|-------------|--------|
| reviews-check (delta): The train's citation rewrites are judged line by line | partial (F1; all ten scenarios have code and a test at the unit or `--ci` layer) |
| reviews-check: The train's own commits change only releases, the roadmap and its record | covered (the first five items of the list are the former rule, in order; wording note F4) |
| delivery-train: A join numbers the release a boarded change's note states | covered (unchanged: `rewriteCitations` moved as it was and re-exported) |
| change-delivery: the numbering's citation rewrite and "A citation lives in every text file but tests and fixtures" | covered (unchanged) |
| AC-1 literal-number-present-passes | covered (limit in F2) |
| AC-2 other-edits-refused | covered (one `--ci` test per condition) |
| AC-3 train-32-replay | covered (committed script and output: new rule refuses nothing, base rule refuses the two files; not re-run in this review) |
| AC-4 refusal-message-names-citations | covered (full line pinned) |
| AC-5 correction-recorded | covered (wording note F3; no file under docs/adr changed in the range) |

Scope creep: none found. `trainOwnAccepts`, `trainCommitOutside`, the exported `citationLinesNumbered` and the move of `rewriteCitations` are the shape requirements.md assumption 6 and the design ask for; no new accepted path for `openspec/trains/<n>/`, and the join's writes do not change.

No test or suite was run in this review; the gate results are those the conducting session saved under proof/. F1, F2 and F4 were checked by calling the exported functions with in-memory input, writing nothing to the tree.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
