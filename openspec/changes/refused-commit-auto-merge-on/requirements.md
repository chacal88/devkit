<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Run the roadmap line refused-commit-auto-merge-on of openspec/roadmaps/train.md: the commit hold of push-after-refused-commit stops the push, but an auto-merge already enabled on the branch pull request still merges what the branch holds when next pushed; the hold must turn that auto-merge off, or report that it must be turned off.

Classification: domain=process type=bug flags=[] (confirmed)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The hold is rule R0 of `nextStep` in `plugins/openspec/hooks/deliver-check.mjs` (reads `state.refused`, built by `refusedCommits()`); it answers `blocked` with `why: refused-commit` before any `disable-auto-merge` rule. Source: ADR 0048, ADR 0055.
- The loop turns the auto-merge off: while a refused commit is held and the branch's pull request is open with `autoMerge` on, `nextStep` returns the existing `disable-auto-merge` step (its reason names the refused commit); once it is off, the next `next` returns `blocked` again. No new step name, no second marker reader.
- It applies to the change's pull request and to the archive pull request alike (R0 already covers the archive).
- A pull request that cannot be read keeps today's behaviour (`blocked`).
- ADR 0048 gets its declared limit on auto-merge changed to mitigated, with an `Amended by` line; no new ADR. The edit is provisional until the owner gives his own word.
- The line `refused-commit-auto-merge-on` of `openspec/roadmaps/train.md` is ticked on delivery.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `disable-when-held`: With a held refused commit and an open change pull request with auto-merge on, `nextStep` returns `disable-auto-merge` with that pull request's number.
- AC-2 `blocked-when-off`: With the same refused commit and auto-merge off (or no pull request), `nextStep` returns `blocked` with `why: refused-commit`, as before.
- AC-3 `archive-pr`: The same holds for an archive pull request.
- AC-4 `no-pr-no-step`: A pull request that is not open, or one whose auto-merge state is unreadable, does not produce `disable-auto-merge`.
- AC-5 `next-carries-it`: The loop's `next` reports the `disable-auto-merge` step in that state and carries it out as it does for the other reasons.

## Out of scope

- Rewriting or deleting the refused commit or its marker.
- Any new step name or a second marker reader.
