Verdict: approved
Commit: 4976e7e0c84dce3e0774eb0c5ff04385b6c2d3a0

## Spec review — train-citation-scan-added-lines

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2949 — Partial coverage of "The numbering refuses a slug taken and a citation not landed" and of the delta's "read on the lines a branch adds": the porcelain `git diff` of the scan ran without `--no-ext-diff --no-textconv`, so `diff.external`, `GIT_EXTERNAL_DIFF` or a textconv driver let an unlanded citation pass the checker, the step and the join. · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2960 — A text file marked `-diff` or `binary` in .gitattributes was skipped by the citation scan because of its `-` numstat row, although the requirement says every tracked text file. · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2960 — The new head-text filter drops a file whose `git show` fails (a head text over the 64 MiB buffer makes `reader.file` return null), so an added citation there is silently unread although the requirement says every tracked text file; the whole-file read of the base did the same and evidence.md records it as a follow-up (read from the code, not reproduced).

In-scope specs: openspec/specs/change-delivery/spec.md (with the delta openspec/changes/train-citation-scan-added-lines/specs/change-delivery/spec.md), openspec/specs/delivery-train/spec.md

Round 2: only the previous findings and the lines changed since 2265d4ddd12f404a9bb48c9b4ae2c5d9d13a3a82 were checked (the fix is 546056f9; the merges of main are not part of the change).

### Coverage
| Requirement | Status |
|-------------|--------|
| change-delivery: A citation lives in every text file but tests and fixtures (MODIFIED; 4 scenarios kept word for word, 3 added) | covered (F3 is a limit the base already had) |
| change-delivery: ... scenario "An added citation read whatever git's diff settings say" | covered: the five settings it names each have a test on `releaseState`, which the checker, the step and the join share |
| change-delivery: ... scenario "A diff of the added lines that fails" | covered: tests on the state, the checker (with and without a train), the step and the join |
| change-delivery: The numbering refuses a slug taken and a citation not landed | covered |
| change-delivery: An unnumbered ADR is numbered at the delivery | covered (unchanged since round 1) |
| change-delivery: The file form of a citation is rewritten only where it names an ADR folder's file | covered (unchanged) |
| change-delivery: The release step records what it wrote and numbers again after a merge by hand | covered (release-merge.mjs unchanged) |
| delivery-train: A join numbers the release a boarded change's note states | covered |

Scope creep: none. The new behaviour (the diff flags, `--literal-pathspecs`, the head-text binary rule, the failing diff as an error of the release state) follows the delta's requirement and its two new scenarios; the fake git's new forms serve the tests only. The plan revision was approved (approval.md).

Recorded decisions: no conflict found with the decisions the proposal cites; the two ADRs the merge of main brought (0057, 0058) belong to other changes.

No test, suite or train head was run in this review; test results are the ones recorded in evidence.md and proof/. One scratch-repository probe of the guarded `git diff` under `diff.external`, `GIT_EXTERNAL_DIFF`, `color.ui=always` and a `-diff` attribute printed the added line.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F3; fixed: F1, F2; refuted: none
