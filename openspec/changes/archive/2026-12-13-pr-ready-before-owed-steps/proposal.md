<!-- devkit-stage proposal result=passed attempt=1 commit=e5acb28e12825261247948cd5f7f5a3cfd075de0 -->
# Proposal

Change: `pr-ready-before-owed-steps` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/coordinator.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md)).

## Why

In `request-file-write-race` the session reported its pull request ready when the commit agent
returned, before `next` had reached an `end`. The step still owed, `edit-pr-body` (the body lacked
AC-1 to AC-6), surfaced only afterwards, and the train's departure found nothing boarded. The brief of
the delivery hand-off says nothing about what "ready" is, and the dispatch sentence of `open-pr` does
not ask for the criterion ids the delivery contract checks in the body.

## What Changes

- The brief `plugins/openspec/hooks/change-loop.mjs` writes for the `open-pr` and `push` hand-offs
  says the change is not ready when the agent returns, and that only an `end` of `next` says where it
  stands.
- The `open-pr`, `push` row of the `ship-change` skill's table asks for each `AC-<n>` id in the body
  of a pull request the agent opens; an open one's body is left alone.
- The `ship-change` Report section and the `devkit` skill's Loop section say the same about "ready".
- No step, order or check changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: two added requirements, on what the `open-pr` and `push` hand-offs say.

## Impact

- `plugins/openspec/hooks/change-loop.mjs` (the delivery brief), its test
  `plugins/openspec/hooks/change-loop-next.test.mjs`, the two skills' `SKILL.md`,
  `scripts/test-map.json`, and the release note of `devkit-openspec`.
- Not covered: the project loop's briefs and the `two-prs` steps.
