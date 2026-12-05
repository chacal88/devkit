Verdict: approved
Commit: 0724183e5299200550e06f1d28c47c3562f895ca

## ADR review — train-ci-citation-allowlist

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs (joinCitationEdit, recordsNumbered); openspec/changes/train-ci-citation-allowlist/design.md D-10 (d) — Round 1: the records a commit numbered apply in every boarded change's folder, wider than the join's own-folder write of ADR 0040 decision 1 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), and the design did not say so; D-10 (d) now declares the width deliberate and says why, and the spec delta words it as a boarded change's folder. · fixed in e0cfe66cd5a46a78a835c5522a6361e214b3680b
- [nit] openspec/changes/train-ci-citation-allowlist/tasks.md, Workflow follow-up — Round 1: no follow-up recorded that the assign-release numbering and the branch's own staleness rules still read a file that quoted its record's number through the whole-file mask, against the intent of ADR 0040 decision 2 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`); the follow-up line now records it, and design Non-Goals declares it. · fixed in e0cfe66cd5a46a78a835c5522a6361e214b3680b

ADRs reviewed: ADR 0012 (`docs/adr/0012-the-reviews-check-follows-the-change-script.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`); the Number lines of ADR 0042 (`docs/adr/0042-coordination-panels.md`) and ADR 0044 (`docs/adr/0044-helper-conductor.md`). No open-decisions log was found.

### Conformance (round 2: the previous findings and what changed since)

- AC-6 (design D-10 (a)): the line rule takes a record numbered earlier only outside `openspec/changes/` and only beside a record the commit numbered; in a boarded change's folder only the numbered records apply. This follows the split of ADR 0040 decision 1 and ADR 0034 decision 5.
- AC-7 (design D-10 (b)): the renamed record is judged against its own unnumbered text, only for a rename in the same ADR folder, so any other edit of it is still refused, within the rename ADR 0034 decision 5 allows.
- `landedNumber` and `rewriteCitations` moved into `deliver-check.mjs` and are re-exported by `release-merge.mjs`; the join's writes, the step record of ADR 0035, the staleness rules of ADR 0025 and the masks are not edited, and `deliver-check.mjs` gains no import.
- ADR 0022 decision 6 and ADR 0012: the judgement of boarded changes, containment and the train record is unchanged.
- ADR 0034 decisions 1 and 2: the change carries a release note whose hash the approval records, and no hand-written version, changelog line, pin or ADR number; the diff against the merged base touches no file under `docs/adr`.
- ADR 0041: the new tests that run git over a scratch repository call `realGit(t)`.
- The revised plan needs no new record: both additions mirror what the join already writes under ADR 0034 and ADR 0040, and no accepted ADR is edited. The hand-numbering exception in the Number lines of ADR 0042 and ADR 0044 ends by the roadmap line, as the proposal records.

No suite or test file was run in this review; the recorded gate outputs were read. No new finding.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: none; fixed: F1, F2; refuted: none
