<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> A defect of the change loop that two changes hit on 2026-11-28 (fast-suite and helper-conductor, both recorded it in their Workflow follow-up). Once work has started (tasks ticked, an approval recorded), a readiness review that FAILED followed by a revision of the plan is never counted as fixed while the approval is stale: `plugins/openspec/hooks/flow-check.mjs` around lines 563-581 (the plan-revised rule needs `approvalOk`), so `change-loop.mjs next` keeps offering the proposal stage and never hands the readiness stage again; both sessions had to dispatch the readiness reviewer by hand. Wanted: after a failed readiness, a commit that revises the plan files makes the loop hand the readiness stage again, whatever the approval's state, and after that readiness passes the loop asks the approval again; with a red test first that reproduces the stuck sequence (plan approved, work started, plan revised, readiness failed, plan revised again), and a test for each side of the rule. Read the two changes' notes for the exact sequence if their branches are on origin (`origin/fast-suite`, `origin/helper-conductor`: `openspec/changes/<id>/tasks.md`, section Workflow follow-up). Add the roadmap line for this change to `openspec/roadmap.md` in the change's own commits (a new round "Round 30: loop fixes found in round 29"), keeping every existing line.

## Assumptions

- Classification: domain `process`, type `bug`, no flags; script `devkit-lite`.
- The fix touches only a plan readiness whose result is `failed` once the work has started (a task of `tasks.md` ticked): the rule that marks a failed stage fixed in `artifactState` of `plugins/openspec/hooks/flow-check.mjs`. The before-start mtime rule (`staleAfter`) and the passed-readiness `plan-revised` rule (`approvalOk` and `planRevision().changed`) stay as they are (answered by the coordinator's session on the owner's delegation of 2026-11-28).
- "The plan revised" after a failed readiness means: the plan digest (`planDigest` of `plugins/openspec/hooks/deliver-check.mjs`: proposal, design, tasks with every checkbox blanked, spec deltas) of the plan files as committed at `HEAD` differs from the plan digest at the commit that last changed the failed `readiness.md`. A tick alone, or an uncommitted edit, is no revision (answered by the coordinator's session on the owner's delegation of 2026-11-28).
- The rule holds whatever the approval's state (no `approval.md`, an approval with or without a `- Plan:` line, an approval of an older readiness) and in every script that has a readiness stage (answered by the coordinator's session on the owner's delegation of 2026-11-28).
- When the rule marks the failed readiness fixed, `change-loop.mjs next` hands the readiness stage again (`rerun-after-fix`); once that readiness passes, a script with an approval stage asks the plan approval again (`stop-plan-approval`) because `approval.md` no longer matches the readiness, as the canonical scenario "The readiness ran again" states (answered by the coordinator's session on the owner's delegation of 2026-11-28).
- The tests live beside the existing `plan-revised` tests in `plugins/openspec/hooks/flow-check.test.mjs`, built on a temporary git repository made with `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs`; a test that fails on `main` reproduces the stuck sequence first (answered by the coordinator's session on the owner's delegation of 2026-11-28).
- The spec delta adds scenarios to the requirement "A plan revised after the work started goes back to its gates" of `openspec/specs/change-stages/spec.md`; the scenario "The short script" keeps holding for a passed readiness (answered by the coordinator's session on the owner's delegation of 2026-11-28).
- The change bumps `devkit-openspec` by a patch through its release note, as CONTRIBUTING.md step 5 states for a changed pack (answered by the coordinator's session on the owner's delegation of 2026-11-28).
- `openspec/roadmap.md` gains `## Round 30: loop fixes found in round 29` after Round 29 with one line for this change, in the change's own commits, every existing line kept (answered by the coordinator's session on the owner's delegation of 2026-11-28).

## Acceptance criteria

- AC-1: With a plan approved, a task ticked, the plan revised, the readiness re-run and `failed`, and then a commit that changes the plan digest, `flow-check` reports the readiness as fixed and `change-loop.mjs next` hands the readiness stage (`rerun-after-fix`), not the proposal stage. On `main` the same sequence hands the proposal stage (the red test).
- AC-2: In the AC-1 sequence, once the readiness that runs again is `passed`, the next step is `stop-plan-approval` (a script with an approval stage).
- AC-3: A failed readiness after the start with no commit that changes the plan digest since the failure (nothing changed, only a tick, or only an uncommitted plan edit) is not fixed: `next` keeps handing the planner, as today.
- AC-4: The rule holds with no `approval.md`, with an approval with no `- Plan:` line, and in a `devkit-lite` change with a readiness stage: a committed plan revision after a failed readiness hands the readiness again.
- AC-5: The existing behaviour stays: a passed readiness after the start goes stale with `plan-revised` only when the approval is current and the plan digest changed; before the start the mtime rule decides; every existing test of `flow-check.test.mjs` and `change-loop*.test.mjs` stays green.
- AC-6: `openspec/roadmap.md` holds `## Round 30: loop fixes found in round 29` with the line of `readiness-after-plan-fix`, and every line it held before is unchanged.

## Out of scope

- The passed-readiness `plan-revised` rule and the before-start mtime rule.
- Any other stage's failure path (proposal, design, review).
- The fast-suite and helper-conductor branches themselves.

### Answered by triage

1. [edges] A failed readiness with no plan revision since: does the loop keep handing the planner? → Yes, a failed result is fixed only when a staleness rule fires. (source: `plugins/openspec/hooks/flow-check.mjs:577-581`)
2. [end effect] Once the re-run readiness passes, is the approval asked again? → Yes, the readiness hash changes, `approvalOk` turns false and `nextStep` gives `stop-plan-approval`. (source: `openspec/changes/archive/2026-11-26-coordinator-loop-fixes/design.md:631-633`, `openspec/specs/change-stages/spec.md:801-803`)
3. [project rules] Which spec requirement covers readiness after the start? → "A plan revised after the work started goes back to its gates"; its scenarios cover a passed readiness only. (source: `openspec/specs/change-stages/spec.md:790-835`)
4. [project rules] Does a change to the hooks need a version bump? → Yes, every changed pack is bumped through the release note. (source: `CONTRIBUTING.md:60-64`)
5. [project rules] Which test file pins the `plan-revised` rule? → `flow-check.test.mjs`, test "AC-8 T57", with `tmpFolder` imported. (source: `plugins/openspec/hooks/flow-check.test.mjs:8`, `:2578`)
6. [scope] Where does the newest round sit in the roadmap? → `## Round 29: ...` is the last heading. (source: `openspec/roadmap.md:237`)

### Questions asked

1. [scope] Does the change touch only the failed-readiness path after the start, leaving the passed-readiness `plan-revised` rule and the before-start mtime rule as they are? → Yes, only the failed path (answered by the coordinator's session on the owner's delegation of 2026-11-28).
2. [end effect] What is the baseline of "the plan revised" after a failed readiness? → The plan digest at the commit that last changed the failed `readiness.md`, against the digest of the plan files committed at `HEAD`; ticks and uncommitted edits are no revision (answered by the coordinator's session on the owner's delegation of 2026-11-28).
3. [edges] Does the rule depend on the approval or the script? → No: any approval state, any script with a readiness stage (answered by the coordinator's session on the owner's delegation of 2026-11-28).
4. [project rules] Is a test with a temporary git repository enough proof? → Yes, the flow-check and change-loop tests on a temporary git repository, red first on `main` (answered by the coordinator's session on the owner's delegation of 2026-11-28).
