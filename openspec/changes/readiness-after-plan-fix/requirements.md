<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> A defect of the change loop that two changes hit on 2026-11-28 (fast-suite and helper-conductor, both recorded it in their Workflow follow-up). Once work has started (tasks ticked, an approval recorded), a readiness review that FAILED followed by a revision of the plan is never counted as fixed while the approval is stale: `plugins/openspec/hooks/flow-check.mjs` around lines 563-581 (the plan-revised rule needs `approvalOk`), so `change-loop.mjs next` keeps offering the proposal stage and never hands the readiness stage again; both sessions had to dispatch the readiness reviewer by hand. Wanted: after a failed readiness, a commit that revises the plan files makes the loop hand the readiness stage again, whatever the approval's state, and after that readiness passes the loop asks the approval again; with a red test first that reproduces the stuck sequence (plan approved, work started, plan revised, readiness failed, plan revised again), and a test for each side of the rule. Read the two changes' notes for the exact sequence if their branches are on origin (`origin/fast-suite`, `origin/helper-conductor`: `openspec/changes/<id>/tasks.md`, section Workflow follow-up). Add the roadmap line for this change to `openspec/roadmap.md` in the change's own commits (a new round "Round 30: loop fixes found in round 29"), keeping every existing line.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
