<!-- devkit-stage requirements result=passed attempt=1 commit=ada0164984dcc45b0b378545120a5d4570f01c50 -->
# Requirements

## Request

> train-pr-typed-and-roadmap-line (after: helper-conductor): the guard judges `gh pr create` for the owner's roadmap-line pull request (a branch named after no change, several change folders active) by the one active change's reviews or refuses it with several active change folders. The typed `/devkit train` with no live train claim is already judged by its train record (guard.test.mjs "conductor train pr", docs/openspec-flow.md line 370); give the owner's roadmap-line pull request the same treatment, with a guard.test.mjs row and the doc sentence in docs/openspec-flow.md.

## Answered by triage

1. [scope] Is the typed `/devkit train` with no live train claim still in scope? -> No: `plugins/openspec/hooks/guard.mjs` `judgeTrainHeads` judges it by its train record, pinned by the tests `conductor train pr: with no live train claim, a session that is no tick's opens train/<n>'s pull request on its record...` in `plugins/openspec/hooks/guard.test.mjs`, and the sentence is in `docs/openspec-flow.md` (the "Review and evidence before the PR" row). (source: `plugins/openspec/hooks/guard.mjs:1850`)

## Answered by standing delegation

2. [scope] What is a "roadmap-line pull request"? -> A `gh pr create` whose head branch differs from the default branch only by files under `openspec/roadmaps/` or `openspec/roadmap.md` (the owner adds or edits a roadmap line and nothing else). Most conservative reading: it needs no change, so no change's reviews are asked of it. Delegated by the coordinator's go message (the owner types nothing in this session).

## Assumptions

- The check lives in `plugins/openspec/hooks/guard.mjs`, in the `gh pr create` loop next to the `train/<n>` branch, before `changeAt(root)` / `prViolation` are called.
- The head is judged by the files it changes against the default branch (`defaultRef(root)`), read with the same git reader the train record uses; a head that cannot be compared (no default ref, git error) falls through to the existing rule, so no pull request becomes more permitted by an error.
- A pull request that changes any file outside `openspec/roadmaps/` keeps today's judgement unchanged (one active change's reviews, or the several-changes refusal).
- No ADR is added or edited; no new file is added under `plugins/openspec/hooks/` (`scripts/test-map.json` stays as is).

## Acceptance criteria

- AC-1 `roadmap-line-pr-passes`: with several active change folders and a branch named after no change, `gh pr create` for a head whose only differences from the default branch are files under `openspec/roadmaps/` is allowed by the guard.
- AC-2 `roadmap-line-pr-mixed-refused`: the same head with one more changed file outside `openspec/roadmaps/` is refused as before (the several-changes message), and with a single active change it is judged by that change's reviews as before.
- AC-3 `roadmap-line-pr-unreadable`: when the head cannot be compared with the default branch, the pull request is judged as before.
- AC-4 `roadmap-line-pr-doc`: `docs/openspec-flow.md` states, in the "Review and evidence before the PR" row, that a pull request that changes only roadmap files is judged by that, whatever changes are active.
- AC-5 `no-behaviour-change`: no behaviour changes for train heads, slice heads and change-branch pull requests.

## Out of scope

- The typed `/devkit train` (already delivered, see the triage answer).
- `deliver-check` and the `devkit-reviews` workflow (the line `setup-pr-plan-only-seeds` owns plan-only seeds).
