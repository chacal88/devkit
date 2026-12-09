<!-- devkit-stage proposal result=passed attempt=1 commit=c9c74e30f5aebf691ef73e5895ad21e2f36e3229 -->
# Proposal

Change: `planner-grep-checks-and-gate-rows` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Script: `devkit-lite` (no
`design.md`: the how is in `tasks.md`, H-1 to H-5).

## Why

The retro of `train-record-failures-first` (2026-12-08) found two plan defects. The check of its task 2.1
expected only one old test among the hits of a grep for "80 lines", while the change's own new test names
matched the same text; and its gate task joined its parts with `&&` in one command, so `deliver-check`,
which splits a gate's command on `&&` and looks for a passing `evidence.md` row holding each part, found
no row for the literal part until the verifier split it. The `change-planner` agent says nothing about
either today, so the next plan can repeat both.

## What Changes

- `plugins/core/agents/change-planner.md`: two sentences appended to the `tasks.md` bullet of step 4,
  after the sentences the sibling changes `planner-preamble-ticks-only-edit` (PR 496) and
  `plan-proof-files-extracted-lines` append there. Rule one: a check that greps for a text names, or
  excludes, the change's own new test names among its expected hits, since those names may match the same
  text. Rule two: a gate names each `&&` part of its command as its own literal command line, never two
  parts joined with `&&`, so that `deliver-check` finds an `evidence.md` row for each literal part. No
  existing sentence is reworded.
- The generated CompozyOS copies carry the same text: `node plugins/compozy/kit/scripts/gen-agents.mjs`
  rewrites `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
  `.compozy/agents/change-planner/AGENT.md` and that agent's digest in `.compozy/kit-manifest.json`.
- Two tests in `plugins/openspec/hooks/deliver-check-records.test.mjs`, one per rule, after the siblings'
  tests, pin each sentence in the agent and in both copies; each is shown red without its sentence.

No real `claude -p` run: the roadmap line's test is that the planner brief states both rules and
`python3 scripts/check.py` still passes (requirements.md, Assumptions).

Non-goals: `deliver-check` and how it matches a gate row, the loop, the hooks, the schemas, the
`pr-verifier` agent and every other agent stay as they are (requirements.md, Out of scope). The siblings'
sentences are not reworded.

## Acceptance criteria

- AC-1: the change-planner's tasks guidance says that a check which greps for a text names, or excludes, the change's own new test names among the expected hits, since they may match the same text.
- AC-2: the change-planner's tasks guidance says that a gate row names each `&&` part as its own literal command line, so that `deliver-check` finds a row for each literal part.
- AC-3: `python3 scripts/check.py` still passes, and no behaviour changes: the loop, the hooks and `deliver-check` behave as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stage-deliverables`: two ADDED requirements, "The plan's grep checks account for the change's own new
  tests" and "The plan's gate names each part as its own command line", beside the existing planner
  requirement "The plan names a proof for each variant a criterion names" and the ones the siblings add.

## Impact

- devkit-core: the `change-planner` agent's text (two sentences). Released as a patch (`release.md`).
- devkit-compozy: the generated `change-planner` seat carries the same text. Released as a patch.
- Repository: the installed `.compozy/` copy and its manifest digest, regenerated; two tests in
  `deliver-check-records.test.mjs`. `scripts/test-map.json` is not edited: its key
  `plugins/core/agents/change-planner.md` already lists `deliver-check-records.test.mjs`, and no file is
  added or moved.
- Loop, hooks, `deliver-check`, schemas: none (AC-3).

Dependencies: both sibling changes edit the same line of the agent and add the tests this change's tests
follow; they land on `main` first, and task 1.1 merges `origin/main` once both have (tasks.md, H-1 and the
risk table). ADR 0024 (the CompozyOS seats generated from the Claude agents), ADR 0034 (the release note,
read at the merge), ADR 0036 (the evidence gate runs the tests the change's own files map to) and ADR 0052
decision 3 (only ticks after the approval) constrain the regeneration, the gate and the release. Open
decisions inherited: none.

Exit criteria: the evidence gate of `tasks.md` (task 1.10), `node scripts/test-suite.mjs --own-files`,
passes as its own `pass` row in `evidence.md`; the cheap checks of task 1.9 (`python3 scripts/check.py`,
`node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check` and
`openspec validate planner-grep-checks-and-gate-rows --type change --strict`), each run alone, pass as
their own rows.
