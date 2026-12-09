<!-- devkit-stage proposal result=passed attempt=1 commit=3f87ee7d45b0b933292c3f13a9fb80d31b18de5b -->
# Proposal

Change: `review-round-agents-path-input-helper` · Date: 2026-12-09 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/train.md`, declared by the
retro of `kit-manifest-agent-digests-2`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how
is in [tasks.md](tasks.md), H-1 to H-4). Plan base: the branch at `3f87ee7d`, cut from `origin/main` at `9b2e752c`
(train 108). Order: the sibling change `review-writer-prompt-by-file` (plan approved, not merged at the plan base)
edits the same four files and lands first; task 1.1 merges `origin/main` once it has landed, and this plan
describes the code and the texts as that sibling leaves them.

## Why

A round of `review-change` on the `agents` path needs about ten JSON input files that the session builds by hand
from the stage-1 answer files: the `verify` and `outcomes` inputs, one `check-file` input per reviewer and the
`consolidate` input. Each is a copy of data the script already holds (the bench, the answer paths, the outcomes it
computes), so a hand-built copy can only drift; one subcommand of the skill's script writes them instead.

## What Changes

- `plugins/core/skills/review-change/scripts/review-round.mjs` gains the subcommand `inputs`:
  `node review-round.mjs inputs --input <json>` with `{ stage, args, answerDir, votes? }`, `answerDir` the round's
  absolute answer folder holding `<reviewer>.json` per bench reviewer (the files `stage1` names as `answerFile`).
  It writes under `<answerDir>/inputs/` and prints `{ files: { <name>: <absolute path> } }`:
  - `stage: "verify"`: `verify.json` = `{ args, stage1Files }`, `stage1Files` keyed by every bench reviewer to its
    answer file;
  - `stage: "outcomes"`: `outcomes.json` = `{ args, stage1Files, votes, answerDir }` (`votes` as given, `{}` when
    absent; `answerDir` because the sibling's `outcomes` writes each writer's `promptFile` there, so the file is
    the input the skill's step 3 names once the sibling has landed);
  - `stage: "finish"`: the computation of `outcomes` on the same input, with no prompt file written, then one
    `check-file-<reviewer>.json` = `{ file, outcome }` per reviewer with an outcome (`file` the verdict path the
    writer prompt names, `<args.changeDir>/<args.verdictDir or reviews>/<reviewer>.md`) and `consolidate.json` =
    `{ args, outcomes, failed, notes: [] }`.
- A bad call is refused with exit 3 before any file is written: an unknown `stage`, a missing, relative or empty
  `answerDir`, and every refusal `outcomes` already makes (bad `args`, bad `votes`).
- A bench reviewer whose answer file is missing is not refused: `inputs` mirrors `verify` and `outcomes`, which
  count such a reviewer as a failed review. It keeps that reviewer's path in `stage1Files`, writes every file as
  the hand-built input would, exits 0 and prints one warning line on stderr naming the reviewer
  (`review inputs warning: no stage-1 answer file for <reviewer> (<path>); verify and outcomes count it as a failed
  review`).
- The existing commands (`stage1`, `verify`, `outcomes`, `check-file`, `consolidate`), `review-round.workflow.js`
  and every prompt stay as they are: each written file is the input they take today.
- `plugins/core/skills/review-change/SKILL.md`, `agents` path: steps 2 and 3 and the check-and-consolidate sentence
  pass the files `inputs` writes; the session still builds `args`, the `stage1` input and the verifiers' `votes`.
  On the warning the session redoes that reviewer's stage 1 once if it wants its verdict, else runs `inputs` as
  is; no input is built by hand.
  `docs/openspec-flow.md` names `inputs` on its line on the `agents` path.
- `review-round.test.mjs` gains seven tests: one per written file kind (verify, outcomes, check-file, consolidate),
  each comparing the written file with the input `SKILL.md` describes and red when the write is dropped; the
  refusals; the missing answer file mirrored, red when the mirror is dropped; and the skill's text.

Non-goals: `args`, the verifiers' `votes`, the `stage1` and `tree` and `owner` inputs; the stage-3 writer prompts
(the sibling's `promptFile`: this change reads none and writes no second copy); the Workflow path; the CompozyOS
`devkit-review` loop (`plugins/compozy/kit/templates/loops/devkit-review/loop.yaml`, which writes its own files);
the `notes` of a round (`consolidate.json` holds `notes: []`, as the requirement says; a session with a note adds
it as it does today). No ADR: ADR 0008 decision 5 says that on any other turn "the session runs the same three
stages with the Agent tool, and the files have the same shape"; the stages, the agents and the verdict files do not
change, and the input files stay in the round's scratch folder, as decision 3 ("No state outside the repository
and GitHub") and the skill's "never in the repository" already require.

## Acceptance criteria

- AC-1 `inputs-verify-file`: `inputs` with `stage: "verify"` writes `inputs/verify.json` and the `verify` command run on it gives the same output as on the hand-built input.
- AC-2 `inputs-outcomes-file`: `stage: "outcomes"` writes `inputs/outcomes.json`, and `outcomes` run on it gives the same output as on the hand-built input, `votes` as given or `{}`.
- AC-3 `inputs-check-file-files`: `stage: "finish"` writes one `inputs/check-file-<reviewer>.json` per passed reviewer, and `check-file` run on it accepts a verdict file the writer wrote and refuses a mismatching one.
- AC-4 `inputs-consolidate-file`: `stage: "finish"` writes `inputs/consolidate.json`, and `consolidate` run on it gives the same text as on the hand-built input.
- AC-5 `inputs-refusals`: an unknown `stage` and a relative `answerDir` are each refused with exit 3 and no file written.
- AC-6 `skill-names-inputs`: `SKILL.md` names `inputs` and its three stages on the agents path, and the tests that pin its text stay green.
- AC-7 `inputs-mirrors-missing-answer`: with one bench reviewer's answer file absent, `inputs` exits 0, writes each file as the hand-built input would (that reviewer kept, so the existing command run on the written file gives the same output as on the hand-built input, the reviewer in `failed`), and prints one warning line on stderr naming the reviewer.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review-round`: six ADDED requirements in [specs/review-round/spec.md](specs/review-round/spec.md): `inputs`
  writes the `verify` input; `inputs` writes the `outcomes` input; `inputs` writes the `check-file` and
  `consolidate` inputs of a finished round; `inputs` refuses a bad call and writes nothing; `inputs` mirrors a
  missing answer file with a warning; the skill's `agents` path passes those files.
  The existing requirements stay true as written ("The verify and outcomes commands read the stage-1 answers from
  files" still makes a missing file a failed review on `verify` and `outcomes`; "The review skill fills the head
  and sends the writer jobs" still holds), so none is MODIFIED.

## Impact

- Surfaces: `plugins/core` and the docs: `plugins/core/skills/review-change/scripts/review-round.mjs` (one
  subcommand, one shared answer-path helper, the header comment), `review-round.test.mjs` (seven tests),
  `plugins/core/skills/review-change/SKILL.md` (the `agents` path paragraph, steps 2 and 3, the sentence after
  them, the two Output bullets), `docs/openspec-flow.md` (line 406). No agent, schema or generated file changes.
- Tests: no script or test file is added or moved, so `scripts/test-map.json` is not edited (H-4).
- Dependencies: `review-writer-prompt-by-file` (in flight; adds `answerDir` and `promptFile` to `outcomes`, the
  helper `checkAnswerDir`, and edits `SKILL.md` steps 1 and 3 and `docs/openspec-flow.md` line 406); it must be on
  `origin/main` before task 1.1. `loop-place-and-evidence-followups` (archived 2026-11-28: `answerDir`,
  `answerFile`, `stage1Files`). The sibling `review-round-outcomes-empty-verbatim` (in flight) adds tests to the
  same test file; whichever merges later merges the base and runs its gates again. Decisions cited: ADR 0008
  (reviews as a workflow, decisions 3 and 5), ADR 0034 (the release note), ADR 0036 and ADR 0037 (the selective
  gates), ADR 0041 (the fake git by default), ADR 0052 (the short script's plan approval).
- Open decisions inherited: none.

Exit criteria: the phase gate (`node scripts/test-suite.mjs --own-files --direct`) and the evidence gate
(`node scripts/test-suite.mjs --own-files`, then `python3 scripts/check.py`) of [tasks.md](tasks.md) green and saved
under `proof/`; the red run, the dropped-write and dropped-mirror mutations and the real run saved under `proof/`;
`openspec validate review-round-agents-path-input-helper --type change --strict` passes.
