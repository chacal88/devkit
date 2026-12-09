<!-- devkit-stage proposal result=passed attempt=1 commit=ee01de1493d1869cd9d9d97ef229a644f62990d8 -->
# Proposal

Change: `plan-proof-files-extracted-lines` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Script: `devkit-lite` (no
`design.md`: the how is in `tasks.md`, H-1 to H-5).

## Why

The retro of `boarded-change-own-pr-path` (2026-12-08) found that a task saved a gate's raw output under
`proof/`, and the files had to be cut to their extracted lines afterwards: the repository is public, and a
raw log carries home paths and lines nobody reads. The `change-planner` agent says nothing about what a
task keeps under `proof/` today, so each plan words it its own way (the sibling change
`planner-preamble-ticks-only-edit` still wrote "each run's output is saved, as printed, under `proof/`").

## What Changes

- `plugins/core/agents/change-planner.md`: one sentence appended to the `tasks.md` bullet of step 4,
  after the sentence the sibling change `planner-preamble-ticks-only-edit` (PR 496) appends there,
  telling the planner that a task that saves a gate's output under `proof/` keeps the extracted lines only
  (the `selected` lines, the `suite:` line, the exit line), never the raw log, since a raw log carries paths and names the repository should not publish. No existing sentence is reworded.
- The generated CompozyOS copies carry the same text: `node plugins/compozy/kit/scripts/gen-agents.mjs`
  rewrites `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
  `.compozy/agents/change-planner/AGENT.md` and that agent's digest in `.compozy/kit-manifest.json`.
- One test in `plugins/openspec/hooks/deliver-check-records.test.mjs`, after the sibling's test, pins the
  sentence in the agent and in both copies.
- One real run of the edited planner on a scratch sample change, its extracted lines saved under `proof/`.

Non-goals: the loop, the hooks, `deliver-check` and its reading of `proof/`, the schemas, the
`pr-verifier` agent and every other agent stay as they are (requirements.md, Out of scope). The sibling's
sentence is not reworded.

## Acceptance criteria

- AC-1: the change-planner's tasks guidance says that a task saving a gate's output under `proof/` keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the raw log, since a raw log carries paths and names the repository should not publish.
- AC-2: a planner run on a sample change whose plan has a gate task saving output under `proof/` writes that wording in its `tasks.md`.
- AC-3: no behaviour changes: the loop, the hooks and `deliver-check` behave as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stage-deliverables`: one ADDED requirement, "The plan keeps a gate's extracted lines under proof",
  beside the existing planner requirement "The plan names a proof for each variant a criterion names" and
  the one the sibling change adds ("The plan's tasks preamble allows only ticks after the approval").

## Impact

- devkit-core: the `change-planner` agent's text (one sentence). Released as a patch (`release.md`).
- devkit-compozy: the generated `change-planner` seat carries the same text. Released as a patch.
- Repository: the installed `.compozy/` copy and its manifest digest, regenerated; one test in
  `deliver-check-records.test.mjs`. `scripts/test-map.json` is not edited: its key
  `plugins/core/agents/change-planner.md` already lists `deliver-check-records.test.mjs`, and no file is
  added or moved.
- Hooks, loop, `deliver-check`, schemas: none (AC-3).

Dependencies: the sibling change `planner-preamble-ticks-only-edit` (PR 496) edits the same line of the
agent and adds the test this change's test follows; it lands on `main` first, and this change merges
`origin/main` before task 1.1 (tasks.md, H-1 and the risk table). ADR 0024 (the CompozyOS seats generated
from the Claude agents) and ADR 0034 (the release note, read at the merge) constrain the regeneration and
the release. Open decisions inherited: none.

Exit criteria: the evidence gate of `tasks.md` (task 1.7), `node scripts/test-suite.mjs --own-files`,
passes as its own `pass` row in `evidence.md`; the cheap checks of task 1.8
(`python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`python3 scripts/gen-catalog.py --check` and
`openspec validate plan-proof-files-extracted-lines --type change --strict`) each pass as their own row.
