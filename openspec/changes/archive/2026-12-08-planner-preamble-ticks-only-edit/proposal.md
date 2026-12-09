<!-- devkit-stage proposal result=passed attempt=1 commit=f9d22c7b42395c8d3420a2d06a4dda3523d5d471 -->
# Proposal

Change: `planner-preamble-ticks-only-edit` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Script: `devkit-lite` (no
`design.md`: the how is in `tasks.md`, H-1 to H-5).

## Why

The retro of `refused-marker-bare-repo-test` (2026-12-08) found that the planner's `tasks.md` preamble
said the file is not edited after the plan approval, while the loop reads the task ticks in that file
and keeps asking for the phase until they are made; a tick does not make the approval stale (ADR 0052
decision 3, `plugins/openspec/hooks/flow-check.mjs`). The implementation followed the preamble and the
loop kept asking. The `change-planner` agent says nothing about that preamble today, so each plan words
it its own way.

## What Changes

- `plugins/core/agents/change-planner.md`: one sentence appended to the `tasks.md` bullet of step 4
  telling the planner to write, in OpenSpec mode, in the `tasks.md` preamble that the plan files,
  `tasks.md` included, are not edited after the plan approval but for ticks, that the loop reads the
  ticks there and that a tick does not make the approval stale while any other plan edit does. No
  existing sentence is reworded.
- The generated CompozyOS copies carry the same text: `node plugins/compozy/kit/scripts/gen-agents.mjs`
  rewrites `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
  `.compozy/agents/change-planner/AGENT.md` and that agent's digest in `.compozy/kit-manifest.json`.
- One test in `plugins/openspec/hooks/deliver-check-records.test.mjs` pins the sentence in the agent
  and in both copies.
- One real run of the edited planner on a scratch sample change, its `tasks.md` preamble saved under
  `proof/`.

Non-goals: the loop's reading of ticks, the approval digest, the hooks, `deliver-check`, the schemas
and every other agent stay as they are (requirements.md, Out of scope).

## Acceptance criteria

- AC-1: the change-planner's tasks guidance says that the plan files, `tasks.md` included, are not edited after the plan approval but for ticks, and tells the planner to write that in the `tasks.md` preamble.
- AC-2: a planner run on a sample change writes a `tasks.md` preamble that says ticks are the only edit allowed after the approval.
- AC-3: no behaviour changes: the loop, the hooks and `deliver-check` behave as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stage-deliverables`: one ADDED requirement, "The plan's tasks preamble allows only ticks after the
  approval", beside the existing planner requirement "The plan names a proof for each variant a
  criterion names".

## Impact

- devkit-core: the `change-planner` agent's text (one sentence). Released as a patch (`release.md`).
- devkit-compozy: the generated `change-planner` seat carries the same text. Released as a patch.
- Repository: the installed `.compozy/` copy and its manifest digest, regenerated; one test in
  `deliver-check-records.test.mjs`. `scripts/test-map.json` is not edited: its key
  `plugins/core/agents/change-planner.md` already lists `deliver-check-records.test.mjs`, and no file is
  added or moved.
- Hooks, loop, `deliver-check`, schemas: none (AC-3).

Dependencies: none open. ADR 0052 decision 3 (an edit of a plan file stales the short script's approval;
a ticked task does not) and ADR 0024 (the CompozyOS seats generated from the Claude agents) state the
behaviour the sentence describes. Open decisions inherited: none.

Exit criteria: the evidence gate of `tasks.md` (task 1.7) passes:
`node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`,
`node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check` and
`openspec validate planner-preamble-ticks-only-edit --type change --strict`, each its own `pass` row in
`evidence.md`.
