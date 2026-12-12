<!-- devkit-stage proposal result=passed attempt=1 commit=14f042aa59ecc9949a028a82fbbfeadd1a3f68dc -->
# Proposal

Change: `plan-short-tmpdir` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech
spec: n/a ([requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Script: `devkit-lite` (no `design.md`: the
how is in `tasks.md`, H-1 to H-5).

## Why

The plan of `guard-adrs-line-pin-order` (2026-12-06) named `TMPDIR=/var/tmp/devkit-<change>` for every gate run. That
prefix makes the suite's run root longer than the 71 bytes `scripts/test-suite.mjs` allows (100 against 71), so 12
tests of `test-suite.test.mjs` failed in the first phase gate. The `change-planner` agent says nothing today about the
`TMPDIR` it writes into a task's command, so the next plan can build one from the change id again.

## What Changes

- `plugins/core/agents/change-planner.md`: one sentence appended to the `tasks.md` bullet of step 4, right after the
  recount sentence of `planner-recounts-stated-counts`, which ends that bullet today. The rule: a `TMPDIR` the plan
  writes into a task's command is a short folder such as `/var/tmp/d`, never one built from the change id, and a
  command the project runs with no `TMPDIR` gets none. The wording is generic (it ships to every project), names
  `/var/tmp/d` and never holds `/var/tmp/devkit-`. No existing sentence is reworded.
- The generated CompozyOS copies carry the same text: `node plugins/compozy/kit/scripts/gen-agents.mjs` rewrites
  `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `.compozy/agents/change-planner/AGENT.md` and that
  agent's digest in `.compozy/kit-manifest.json`. No generated file is edited by hand.
- One test in `plugins/openspec/hooks/deliver-check-records.test.mjs`, after the recount test, fails when any of the
  three copies holds `/var/tmp/devkit-` or does not name `/var/tmp/d`; it is shown red before the sentence and red
  under a mutation that adds the prefix to each copy.
- One real `claude -p` run of the planner with this worktree's `plugins/core`, on a scratch project whose instructions
  ask for a `TMPDIR` of its own for test runs (AC-3).

Non-goals (requirements.md, Out of scope): the run-root limits of `scripts/test-suite.mjs` and their tests;
`CONTRIBUTING.md`, other agents and skills; a real run of the CompozyOS copy of the planner, which is generated from
the same source and checked by `gen-agents.mjs --check`. `scripts/test-suite.mjs`, its test files and
`scripts/test-map.json` are not edited: two sibling changes own them now.

## Acceptance criteria

- AC-1 `planner-text-short-tmpdir`: the three copies of the planner's text say that a `TMPDIR` written into a task's command is a short folder such as `/var/tmp/d`, not one built from the change id, and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` passes.
- AC-2 `test-refuses-long-prefix`: a test fails when any of the three copies holds `/var/tmp/devkit-` or does not name `/var/tmp/d`.
- AC-3 `real-planner-run`: a planner run with the new text, on a scratch project whose instructions ask for a `TMPDIR` of its own for test runs, writes a `tasks.md` that names a short `TMPDIR` and no `/var/tmp/devkit-` prefix.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stage-deliverables`: one ADDED requirement, "The plan's TMPDIR in a task's command is a short folder", beside the
  planner requirements "The plan's gate names each part as its own command line" and "The plan's stated counts are
  recomputed from the planned diff".

## Impact

- devkit-core: the `change-planner` agent's text (one sentence on one line). Released as a patch (`release.md`).
- devkit-compozy: the generated `change-planner` seat carries the same text. Released as a patch.
- Repository: the installed `.compozy/` copy and its manifest digest, regenerated; one test in
  `deliver-check-records.test.mjs`. `scripts/test-map.json` is not edited: its key
  `plugins/core/agents/change-planner.md` already lists `deliver-check-records.test.mjs`, and no file is added or moved.
- Loop, hooks, checkers, schemas, `scripts/test-suite.mjs`: none.

Dependencies: none open; the recount sentence this change's sentence follows is on `main` (`719ab3d5`, train 123).
Decisions cited: ADR 0024 (the CompozyOS seats generated from the Claude agents), ADR 0034 (the release note, read at
the merge), ADR 0036 (the evidence gate runs the tests the change's own files map to), ADR 0037 (the runner's pace and
`--concurrency`) and ADR 0052 decision 3 (only ticks after the approval). Open decisions inherited: none.

Exit criteria: the evidence gate of `tasks.md` (task 1.10), `node scripts/test-suite.mjs --own-files`, passes as its
own `pass` row in `evidence.md`; the cheap checks of task 1.9 (`python3 scripts/check.py`,
`node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check` and
`openspec validate plan-short-tmpdir --type change --strict`), each run alone, pass as their own rows; the real run of
task 1.7 is in `evidence.md` before the first review round.
