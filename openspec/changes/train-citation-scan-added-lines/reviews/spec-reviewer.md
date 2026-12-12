Verdict: rejected
Commit: 2265d4ddd12f404a9bb48c9b4ae2c5d9d13a3a82

## Spec review — train-citation-scan-added-lines

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2949 — Partial coverage of "The numbering refuses a slug taken and a citation not landed" (scenarios "A citation of another change's ADR", "A citation in a source comment", "The checker sees the citation first") and of the delta's "read on the lines a branch adds": the porcelain `git diff` runs without `--no-ext-diff --no-textconv`, so with `diff.external` or `GIT_EXTERNAL_DIFF` set the output is not a patch (reproduced: 0 bytes with `diff.external=true`), no added line is read and an unlanded citation passes the checker, the step and the join, where the previous blob read refused it (a textconv driver likewise rewrites the lines read, reproduced); tasks.md H-1 declares this as a limit, the spec delta does not, and adding the flags needs the fake git's table (scripts/git-fake.mjs) to hold them.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2952 — A text file marked `-diff` (or `binary`) in .gitattributes has a `-\t-` numstat row (reproduced) and is now skipped by the citation scan, where its blob was read before; the requirement says every tracked text file, and the delta does not say how "binary" is told (the `git grep -I` readers treat the attribute as binary too).

In-scope specs: openspec/specs/change-delivery/spec.md (with the delta openspec/changes/train-citation-scan-added-lines/specs/change-delivery/spec.md), openspec/specs/delivery-train/spec.md

### Coverage
| Requirement | Status |
|-------------|--------|
| change-delivery: A citation lives in every text file but tests and fixtures (MODIFIED; 4 scenarios kept word for word, 1 added) | partial (F1, F2); under a default git configuration every scenario is met, the added "An illustrative citation the base already holds" by the N4, assign and join AC-1 tests |
| change-delivery: The numbering refuses a slug taken and a citation not landed | partial (F1); covered under a default git configuration |
| change-delivery: An unnumbered ADR is numbered at the delivery | covered |
| change-delivery: The file form of a citation is rewritten only where it names an ADR folder's file | covered (unchanged) |
| change-delivery: The release step records what it wrote and numbers again after a merge by hand | covered (release-merge.mjs unchanged) |
| delivery-train: A join numbers the release a boarded change's note states ("A citation the train cannot resolve") | covered |

The other requirements of the two specs concern behaviour this diff does not touch.

Scope creep: none. The code change is `addedLinesOf`, `citationsOf` and its comment; the docs sentence and the ten tests follow the delta and AC-1 to AC-4. `citedAt`, `maskRelease`, the rewrite and the give-back are unchanged, as the delta says.

Recorded decisions: ADR 0034 decision 3 and ADR 0040 decision 1 are consistent with the delta (the slugs rewritten are the change's own and a foreign landed slug the change cites); no open decision is touched.

No test, suite or train head was run in this review; test results are the ones saved under proof/.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
