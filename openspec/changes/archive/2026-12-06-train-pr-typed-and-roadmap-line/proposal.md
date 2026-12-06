<!-- devkit-stage proposal result=passed attempt=1 commit=ada0164984dcc45b0b378545120a5d4570f01c50 -->
# Proposal

Change: `train-pr-typed-and-roadmap-line` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), the roadmap line
`train-pr-typed-and-roadmap-line` of `openspec/roadmaps/coordinator.md`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base: the
branch at `ada01649`, opened on `main` at `5cd90fd8` (train 66); no fetch was made for this plan.

## Why

The `gh pr create` hook judges every head that is not a slice or a `train/<n>` branch by the change
the checkout resolves (`plugins/openspec/hooks/guard.mjs`, `guardBash`, `changeAt` then
`prViolation`). So the owner's pull request that only adds or edits a roadmap line, on a branch named
after no change, is refused with `several active OpenSpec changes (...)` while several change folders
are active, or is asked for the one active change's reviews. Helper-conductor design D-39 point 4 left
this case, and the typed `/devkit train`, as a follow-up; the typed train is already judged by its
record (`judgeTrainHeads`, delivered by `train-pr-guard-several-changes`), so only the roadmap-line
pull request is left.

A draft of the guard code, its tests and the doc sentence was written before this plan existed; the
implementer checks each of them against the plan and shows each test red without the guard code
before it goes green.

## What Changes

- In `guardBash`'s `gh pr create` loop, after the slice and `train/<n>` cases and before `changeAt`, a
  head whose changed files against the default branch (`defaultRef(root)`, read through the git seam)
  are all roadmap files is the owner's roadmap-line pull request: the hook lets it through, whatever
  changes are active. A roadmap file is what the roadmap reader already counts: `openspec/roadmap.md`
  or `openspec/roadmaps/<name>.md` with a valid roadmap name (`isRoadmapFile`, unchanged).
- An empty diff, any other changed file, no default ref, or a comparison git cannot make (a head that
  does not exist locally) keeps today's judgement: the several-changes refusal, or the one active
  change's reviews. No error makes a pull request more permitted.
- `docs/openspec-flow.md` states the rule in the "Review and evidence before the PR" row of the gate
  table (one clause appended).
- `release.md` releases `devkit-openspec` as a patch.

Non-goals: the typed `/devkit train` (already delivered, requirements.md triage answer 1); the CI check
`devkit-reviews` and `deliver-check` (the roadmap line `setup-pr-plan-only-seeds` owns plan-only
seeds); any change to `isRoadmapFile`, `prHead`, `defaultRef` or the train and slice rules.

## Acceptance criteria

- AC-1 `roadmap-line-pr-passes`: with several active change folders and a branch named after no change, `gh pr create` for a head whose only differences from the default branch are files under `openspec/roadmaps/` is allowed by the guard.
- AC-2 `roadmap-line-pr-mixed-refused`: the same head with one more changed file outside `openspec/roadmaps/` is refused as before (the several-changes message), and with a single active change it is judged by that change's reviews as before.
- AC-3 `roadmap-line-pr-unreadable`: when the head cannot be compared with the default branch, the pull request is judged as before.
- AC-4 `roadmap-line-pr-doc`: `docs/openspec-flow.md` states, in the "Review and evidence before the PR" row, that a pull request that changes only roadmap files is judged by that, whatever changes are active.
- AC-5 `no-behaviour-change`: no behaviour changes for train heads, slice heads and change-branch pull requests.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: one ADDED requirement, "The owner's roadmap-line pull request is judged by
  its files", beside the requirement on the train's pull request that D-39 added; no existing
  requirement's text changes.

## Impact

- Surfaces: `plugins/openspec` only. `plugins/openspec/hooks/guard.mjs` (one new function
  `roadmapOnlyHead` and one line in the `gh pr create` loop), `plugins/openspec/hooks/guard.test.mjs`
  (nine new tests at the end of the file, no existing test edited) and `docs/openspec-flow.md` (one
  clause in line 370). No skill, agent, schema, template or manifest is edited.
- Tests: no test file is added or moved, so `scripts/test-map.json` is not edited; its entries for
  `plugins/openspec/hooks/guard.mjs` and `docs/openspec-flow.md` select the gate's files.
- Dependencies: `helper-conductor` (archived, `openspec/changes/archive/2026-11-30-helper-conductor/`,
  design D-39) and `train-pr-guard-several-changes` (merged on `main` by train 66; its folder is not
  archived yet, and its spec delta adds a different requirement to `roadmap-conductor`, so the two
  deltas do not overlap).
- Decisions cited: helper-conductor design D-39 point 4 (this follow-up); ADR 0039 decision 1 (the
  roadmap files: `openspec/roadmap.md` and `openspec/roadmaps/<name>.md`); ADR 0041 decision 1 (git
  through the seam: the new read uses `gitRead`); ADR 0034 (the release note); ADR 0036 (the selective
  gate). No decision changes, so no new ADR, and no accepted ADR is edited.
- Open decisions inherited: none.

Exit criteria: the gate of tasks.md (`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs
--own-files && python3 scripts/check.py`) green; `openspec validate train-pr-typed-and-roadmap-line
--type change --strict` passes.
