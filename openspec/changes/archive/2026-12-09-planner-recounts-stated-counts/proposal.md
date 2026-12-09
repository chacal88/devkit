<!-- devkit-stage proposal result=passed attempt=1 commit=9a05e001514081b442fcfd9aa45e341ed917e56a -->
# Proposal

Change: `planner-recounts-stated-counts` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Script: `devkit-lite` (no
`design.md`: the how is in `tasks.md`, H-1 to H-5).

## Why

Review round 1 of `plan-real-run-combined-outcomes` (2026-12-08) found a plan that said a map edit adds
two links while its diff adds three lines across two keys. The review read the stated figure as a claim
about the code and found it false. The `change-planner` agent says nothing today about checking a figure
it states against the diff it plans, so the next plan can repeat the slip.

## What Changes

- `plugins/core/agents/change-planner.md`: one sentence appended to the `tasks.md` bullet of step 4,
  after the sentences the sibling changes `planner-preamble-ticks-only-edit` (PR 496),
  `plan-proof-files-extracted-lines` and `planner-grep-checks-and-gate-rows` append there. The rule:
  before the plan goes to readiness, the planner recomputes from the planned diff every count the plan
  states about a file's lines or entries (lines added, links, keys, entries) and writes the recomputed
  figure. No existing sentence is reworded.
- The generated CompozyOS copies carry the same text: `node plugins/compozy/kit/scripts/gen-agents.mjs`
  rewrites `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
  `.compozy/agents/change-planner/AGENT.md` and that agent's digest in `.compozy/kit-manifest.json`.
- One test in `plugins/openspec/hooks/deliver-check-records.test.mjs`, after the siblings' tests, pins the
  sentence in the agent and in both copies; it is shown red without the sentence.

No real `claude -p` run: the roadmap line names none, and the requirements ask for a prose pin of the
agent text (requirements.md, Assumptions).

Non-goals: a checker that recounts the figures of a plan (requirements.md, Out of scope); the loop, the
hooks, `deliver-check`, the schemas, the readiness and review agents and every other agent stay as they
are. The siblings' sentences are not reworded.

## Acceptance criteria

- AC-1: the change-planner's guidance says that the planner recomputes, from the planned diff, any count the plan states about a file's lines or entries (lines added, links, keys, entries), before the plan goes to readiness, and writes the recomputed figure.
- AC-2: no behaviour changes: the loop, the hooks and the checkers behave as before, and `python3 scripts/check.py` still passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stage-deliverables`: one ADDED requirement, "The plan's stated counts are recomputed from the planned
  diff", beside the existing planner requirement "The plan names a proof for each variant a criterion
  names" and the ones the siblings add.

## Impact

- devkit-core: the `change-planner` agent's text (one sentence). Released as a patch (`release.md`).
- devkit-compozy: the generated `change-planner` seat carries the same text. Released as a patch.
- Repository: the installed `.compozy/` copy and its manifest digest, regenerated; one test in
  `deliver-check-records.test.mjs`. `scripts/test-map.json` is not edited: its key
  `plugins/core/agents/change-planner.md` already lists `deliver-check-records.test.mjs`, and no file is
  added or moved.
- Loop, hooks, checkers, schemas: none (AC-2).

Dependencies: the three sibling changes edit the same line of the agent and add the tests this change's
test follows; they land on `main` first, and task 1.1 merges `origin/main` once all three have (tasks.md,
H-1 and the risk table). ADR 0024 (the CompozyOS seats generated from the Claude agents), ADR 0034 (the
release note, read at the merge), ADR 0036 (the evidence gate runs the tests the change's own files map
to) and ADR 0052 decision 3 (only ticks after the approval) constrain the regeneration, the gate and the
release. Open decisions inherited: none.

Exit criteria: the evidence gate of `tasks.md` (task 1.8), `node scripts/test-suite.mjs --own-files`,
passes as its own `pass` row in `evidence.md`; the cheap checks of task 1.7 (`python3 scripts/check.py`,
`node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check` and
`openspec validate planner-recounts-stated-counts --type change --strict`), each run alone, pass as their
own rows.
