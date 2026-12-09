<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of refused-commit-auto-merge-on (2026-12-08): a change pull request in `pr` mode without a train is read for auto-merge.

Classification: domain=process type=bug flags=[] (confirmed by the coordinator, who holds the owner's delegation for routine questions)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The rule is R0 of `nextStep` in `plugins/openspec/hooks/deliver-check.mjs` (branch of `refused-commit-auto-merge-on`, ADR 0048 with its Note dated 2026-12-08, and the `refused-commit-auto-merge-test-archive-pr` extension on PR 515): while `state.refused` is not empty it returns `disable-auto-merge` for the first judged pull request that is `OPEN` with `autoMerge === true`, else `blocked`.
- In `collectState`, the change pull request's `autoMerge` is read only when the delivery is `merge` or a train is on: `deliveryOf` fetches `MERGE_FIELDS` (`autoMergeRequest`, `mergeStateStatus`, `isDraft`) only with `mergeFields: merge || trainOn`, and `prFacts` adds `autoMerge` only under `merge || trainOn`. In `pr` mode without a train, `state.pr.autoMerge` is therefore `undefined`, so R0 returns `blocked` even when the owner turned auto-merge on for the change pull request.
- The fix: while a refused commit is held on the branch the checker judges (`refusedCommits` non-empty), the change pull request is read with the merge fields and `prFacts` carries `autoMerge`, in `pr` mode too. R0 then returns `disable-auto-merge` for it, with the pull request's number and the hold's `why`, `sha` and `refused`; no new step name, no second marker reader. With no refused commit, every read, field and output in `pr` mode stays what it is today (no `autoMerge` key in the state or in the report).
- The report fields (`pr.autoMerge` in the JSON report) keep their rule: they appear in `pr` mode only when the state carries them; the plan names whether the held read adds the key to the report and pins it with a test.
- The loop (`change-loop.mjs`) is unchanged: it hands `disable-auto-merge` with `why` `refused-commit` to the session whatever the ship mode.
- The spec delta extends the requirement "A commit the commit agent refused holds the delivery checker" of `change-delivery`, where `refused-commit-auto-merge-on` put its scenarios; its scenario "A pull request that is not open, or an auto-merge not read" names a change pull request in `pr` mode without a train as the not-read case and is amended.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `pr-mode-disabled`: in `pr` mode without a train, with a marked commit unpushed on the change's branch and the change pull request open with auto-merge on, `deliver-check` returns `disable-auto-merge` with that pull request's number and `why` `refused-commit`.
- AC-2 `pr-mode-off-blocked`: with the same commit and auto-merge off, or the pull request not open, it returns `blocked` with `why` `refused-commit`.
- AC-3 `pr-mode-no-refused-same`: with no refused commit in `pr` mode without a train, the state carries no `autoMerge` and the `gh` read asks for the same fields as before.
- AC-4 `merge-and-train-same`: `merge` mode and a train project read and answer as before.

## Out of scope

- Enabling auto-merge in `pr` mode, or any other row of `nextStep`.
- Reading `autoMergeRequest` for pull requests other than the change's own (the archive pull requests are already read).
- Any change to `change-loop.mjs`, to `digestPlan` or to the train-number read of a record file name.
