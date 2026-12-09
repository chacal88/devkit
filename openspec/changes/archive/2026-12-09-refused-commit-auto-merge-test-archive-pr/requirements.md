<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of refused-commit-auto-merge-on (2026-12-08): the test-branch archive pull request of a two-prs archive is read by the rule too.

Classification: domain=process type=bug flags=[] (confirmed by the coordinator, who holds the owner's delegation for routine questions)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The rule is R0 of `nextStep` in `plugins/openspec/hooks/deliver-check.mjs` (branch of `refused-commit-auto-merge-on`, ADR 0048 with its Note dated 2026-12-08): while `state.refused` is not empty it reads one pull request, `state.archive ? state.archive.pr : state.pr`, and returns `disable-auto-merge` when that pull request is `OPEN` with `autoMerge === true`, else `blocked`.
- In a `two-prs` archive the checker also reads the archive pull request to the test branch (`state.archive.testPr`, built by `testArchiveFacts` with the same `archivePrFacts`, so `state`, `number` and `autoMerge` are read the same way). That pull request is not read by R0 today, so an auto-merge on it stays on while a refused commit is held.
- The rule now reads the archive pull requests in order: the archive pull request to the default branch (`state.archive.pr`) when it is open with auto-merge on, else the test-branch archive pull request (`state.archive.testPr`) when it is open with auto-merge on; with neither, `blocked`, as today. The step is the existing `disable-auto-merge` with that pull request's `number` and the hold's `why`, `sha` and `refused`; no new step name, no second marker reader.
- Before the merge of the change (no `state.archive`), the rule reads `state.pr` alone, as today; the test-branch pull request of the change itself is not this line's.
- The loop (`change-loop.mjs`) is unchanged: it hands `disable-auto-merge` with `why` `refused-commit` to the session whatever the pull request number.
- The spec delta extends the requirement "A commit the commit agent refused holds the delivery checker" of `change-delivery`, where `refused-commit-auto-merge-on` put its scenarios (the archive pull request with auto-merge on).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `test-archive-disabled`: in a `two-prs` project whose change is merged, with a marked commit unpushed on `chore/archive-feat`, the archive pull request to the default branch not open with auto-merge on, and the test-branch archive pull request open with auto-merge on, `nextStep` returns `disable-auto-merge` with that pull request's number and `why` `refused-commit`.
- AC-2 `default-first`: with both archive pull requests open with auto-merge on, the step names the pull request to the default branch; once it is off, the next step names the test-branch one; once both are off, `blocked` with `why` `refused-commit`.
- AC-3 `test-archive-not-read`: a test-branch archive pull request that is not open, whose auto-merge is off, or that does not exist gives `blocked`, never `disable-auto-merge`.
- AC-4 `no-archive-same`: with no `state.archive` (the change not merged) the rule reads `state.pr` alone, and a project without a test branch is unchanged.

## Out of scope

- Reading the commits of the test-branch archive branch for the marker (the marker reader stays as it is).
- The `pr`-mode pull request without a train (the next roadmap line) and the token-budget hold (the previous one).
- Any change to `change-loop.mjs`.
