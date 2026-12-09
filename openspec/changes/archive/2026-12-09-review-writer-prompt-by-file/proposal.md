<!-- devkit-stage proposal result=passed attempt=1 commit=bf5e3931065c05810f901f8e8a93a75a8cb9bf7c -->
# Proposal

Change: `review-writer-prompt-by-file` · Date: 2026-12-09 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/train.md`, declared by the
retro of `train-head-signal-window-and-own-folder-tests`; [release.md](release.md)). Script: `devkit-lite` (no
`design.md`: the how is in [tasks.md](tasks.md), H-1 to H-4). Plan base: the branch at `bf5e3931`, cut from
`origin/main` at `9b2e752c` (train 108).

## Why

On the `agents` path of `review-change` the session copies each prompt that `review-round.mjs stage1` and
`review-round.mjs outcomes` print into an `Agent` call by hand. A retyped word of a stage-3 writer prompt reached a
verdict file, and `check-file` accepted it (it checks line 1, line 2 and the blocking and important lines only). A
prompt the script writes to a file, handed to the agent by its path, leaves nothing to retype.

## What Changes

- `stage1Command` in `plugins/core/skills/review-change/scripts/review-round.mjs`, given `answerDir`, also writes
  each job's printed `prompt` (the reviewer prompt with its answer-file line) to
  `<answerDir>/<reviewer>.stage1.prompt.md`, byte for byte, and adds that path to the job as `promptFile`.
- `outcomesCommand` takes the same optional `answerDir` (input `{ args, stage1Files, votes, answerDir }`), refused
  as `stage1` refuses it (`review input invalid: answerDir must be an absolute folder`, exit 3). Given it, the
  command writes each writer job's `prompt` to `<answerDir>/<reviewer>.stage3.prompt.md` and adds `promptFile`.
- Both commands create `answerDir` when it is missing. Without `answerDir` neither command writes a file, and their
  output is the one they print today. `writeJobs`, `reviewerPrompt` and every prompt's text stay unchanged.
- The CLI's header comment in `review-round.mjs` states the new input and output of both commands.
- `plugins/core/skills/review-change/SKILL.md`, `agents` path: the session passes `answerDir` to `outcomes` too, and
  steps 1 and 3 hand each reviewer and each writer the line `Read this file and follow it exactly: <promptFile>`
  instead of the printed prompt. `docs/openspec-flow.md` says the same in its line on the `agents` path.
- `review-round.test.mjs` gains five tests: the stage-1 files, the stage-3 files, no file without `answerDir`, the
  relative `answerDir` refused on `outcomes`, and the skill's text.

Non-goals: the prompts of the `verify` jobs and the other hand-built inputs (the next roadmap line,
`review-round-agents-path-input-helper`); the Workflow path (it never copies a prompt); the CompozyOS
`devkit-review` loop, which passes no `answerDir` and writes its own prompt files; the verdict files and
`check-file`; a write error of a prompt file (it ends the command as any other file error does today). No ADR:
ADR 0008 decision 4 (each verdict file is written by its reviewer's agent type) and decision 5 (the same files on
both paths) hold, and the prompt files live in the round's scratch folder, beside the stage-1 answers.

## Acceptance criteria

- AC-1 `stage1-prompt-files`: `review-round.mjs stage1` with `answerDir` writes one file per job whose content equals that job's printed `prompt` exactly, and prints its path as `promptFile`.
- AC-2 `outcomes-prompt-files`: `review-round.mjs outcomes` with `answerDir` writes one file per stage-3 job whose content equals that job's printed `prompt` exactly, and prints its path as `promptFile`.
- AC-3 `no-answerdir-unchanged`: without `answerDir`, neither command writes a file or adds `promptFile`; a relative `answerDir` on `outcomes` is refused with exit 3.
- AC-4 `skill-names-the-path`: `SKILL.md` tells the session to hand the writer the `promptFile` path on the agents path, and the review-change skill tests that pin its text stay green.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review-round`: three ADDED requirements in [specs/review-round/spec.md](specs/review-round/spec.md): the
  `stage1` and `outcomes` commands write each job's prompt to its `promptFile` under `answerDir`; without
  `answerDir` they write no file, and a relative one is refused; the skill's `agents` path hands each agent that
  path. The existing requirements stay true as written ("Stage 1 without an answer folder"
  still gives the jobs of before; the third `agents` step still sends the `jobs` prompts of `outcomes`, now by
  file), so none is MODIFIED.

## Impact

- Surfaces: `plugins/core` and the docs: `plugins/core/skills/review-change/scripts/review-round.mjs` (two commands,
  one shared helper, the header comment), `plugins/core/skills/review-change/scripts/review-round.test.mjs` (five
  tests), `plugins/core/skills/review-change/SKILL.md` (the `agents` path paragraph and steps 1 and 3),
  `docs/openspec-flow.md` (one line). No agent, schema or generated file changes; the catalog and the CompozyOS
  agents stay as they are.
- Tests: no test or script file is added or moved, so `scripts/test-map.json` is not edited: its `files` entries map
  `review-round.mjs`, `SKILL.md` and `docs/openspec-flow.md` to `review-round.test.mjs` (among others), and `direct`
  has no entry for any of them. The tests that pin the edited texts (`review-round.test.mjs`,
  `validate-type.test.mjs`) keep their pinned strings (H-4 of [tasks.md](tasks.md)).
- Dependencies: `loop-place-and-evidence-followups` (archived 2026-11-28), which added `answerDir`, `answerFile` and
  `stage1Files`; `review-writer-prompt` (archived 2026-11-22), which added the `jobs` of `outcomes`. The sibling in
  flight `review-round-outcomes-empty-verbatim` edits `writerPrompt` and adds tests to the same test file; whichever
  merges second merges the base and runs its gates again. Decisions cited: ADR 0008 (reviews as one Workflow script
  whose rules both paths share), ADR 0034 (the release note), ADR 0036 and ADR 0037 (the selective gates and the
  direct tier), ADR 0041 (the fake git by default), ADR 0052 (the short script's plan approval).
- Open decisions inherited: none.

Exit criteria: the phase gate (`node scripts/test-suite.mjs --own-files --direct`) and the evidence gate
(`node scripts/test-suite.mjs --own-files`, then `python3 scripts/check.py`) of [tasks.md](tasks.md) green and saved
under `proof/`; the red run, the dropped-write mutation and the real run of both commands saved under `proof/`;
`openspec validate review-writer-prompt-by-file --type change --strict` passes.
