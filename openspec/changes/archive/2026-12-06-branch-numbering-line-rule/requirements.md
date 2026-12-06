<!-- devkit-stage requirements result=passed attempt=1 commit=c74689a726dfbb4277d7907a93ee7ea177bf59b8 -->
# Requirements

## Request

> branch-numbering-line-rule (after: train-ci-citation-allowlist) — found by the adr review (2026-12-04): the branch's own rules (the assign-release step on a change with no train, and the staleness of its evidence, reviews, approval and readiness) still read a file that already quoted its record's number through the whole-file mask, so such a numbering reads as an edit there. Judge those files line by line as the train's check does, with a test.

## Classification

domain=process type=bug flags=[] (confirmed; no screen, no contract, no new ADR)

## Assumptions

- The coordinator answered every grill question "as you recommend" on 2026-12-06 (the owner's coordinator relays; recorded here as that answer).
- Scope: `releaseOnlyEdit` in `plugins/openspec/hooks/deliver-check.mjs` (read by `releaseEdit`, the `edit` of the assign-release step on a change with no train, and by the staleness of the evidence, reviews, approval and readiness through `staleness(..., { release })`) judges a file that holds citations (`holdsCitationText`) line by line, as the train's `citationLinesNumbered` does. CHANGELOG.md, the manifests and the CI pins keep the whole-file mask of `maskRelease`.
- Line rule: reuse `citationLinesNumbered` unchanged: a line equal, or equal to the line before through `rewriteCitations` for each record the step numbered; no line added or removed; in the change's own folder a changed `- ADR:` line is not accepted (ADR 0040 decision 1). Sibling `train-citation-either-rewrite` edits that function, so this change does not.
- Tests: one per rule (assign-release on a change with no train; staleness), each with a positive and a negative case, in the existing `plugins/openspec/hooks/*.test.mjs` files; `scripts/test-map.json` edited if a test file is added.

## Acceptance criteria

- AC-1 `numbering-not-an-edit`: a citation file that already quoted the numbered record's number, with another citation the step numbered, reads as no edit in the assign-release step and in the staleness of the evidence and the reviews (the readers of the release predicate); the approval's and the readiness's digests are a follow-up roadmap line (the coordinator narrowed AC-1 on 2026-12-06).
- AC-2 `real-edit-still-an-edit`: a changed line that is not the rewrite of the line before (same file) still reads as an edit in both rules.
- AC-3 `release-files-unchanged`: CHANGELOG.md, manifests and pins are judged as before.
- AC-4 `tests`: one test per rule, red before the change and green after.

## Out of scope

- The train's own rule (`citationLinesNumbered`, `train-citation-either-rewrite`), the join, any ADR or spec of another capability.
