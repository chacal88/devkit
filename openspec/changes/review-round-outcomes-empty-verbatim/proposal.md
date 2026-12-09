<!-- devkit-stage proposal result=passed attempt=1 commit=abeb23aa2660f7bc780331948b8289bb66d5df5e -->
# Proposal

Change: `review-round-outcomes-empty-verbatim` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/train.md`, declared by the
retro of `grill-answer-closes-requirements-header`; [release.md](release.md)). Script: `devkit-lite` (no
`design.md`: the how is in [tasks.md](tasks.md), H-1 to H-3). Plan base: the branch at `abeb23aa`, cut from
`origin/main` at `3784d582` (train 105).

## Why

`writerPrompt` in `plugins/core/skills/review-change/scripts/review-round.workflow.js` always asks the stage-3
writer for `then a blank line, then this text, verbatim:` followed by `withoutSummary(outcome.sections)`. When a
reviewer's `sections` hold only a `## Summary` or `### Summary` section, that text is empty, so the prompt
`review-round.mjs outcomes` prints (and the Workflow script's write stage sends) carries an instruction to copy
nothing, followed by an empty line: a writer reads a block with no content and may invent one.

## What Changes

- `writerPrompt` leaves out the two lines `then a blank line, then this text, verbatim:` and the text under them
  when `withoutSummary(outcome.sections)` is the empty string. The prompt then goes from the finding lines
  straight to `then a blank line, then the line: ### Summary`. No other line of the prompt changes.
- When `withoutSummary(outcome.sections)` holds any text, the block stays exactly as today.
- Both paths of the round carry the change at once: the `workflow` write stage and the `jobs` of
  `review-round.mjs outcomes` (the `agents` path) build their prompts with the same `writerPrompt` (ADR 0008,
  one rules section).
- `review-round.test.mjs` gains three tests: the empty block is dropped, the block with text is kept, and both
  paths follow the two rules.

Non-goals: any other line of the writer prompt; a remainder made only of spaces or blank lines (the requirement
names the empty string; such a remainder keeps the block as today); the stage-3 job files and the `agents` path
inputs (separate roadmap lines); the canonical spec (its requirement "The writer prompt leaves out the
reviewer's own summary" still holds: the rest of `sections`, here nothing, reaches the prompt verbatim; no spec
line names the block's wording, so no spec delta and `skip_specs: true`). No ADR: no decision changes.

## Acceptance criteria

- AC-1 `empty-block-dropped`: `writerPrompt` for an outcome whose `sections` hold only the Summary does not contain `then a blank line, then this text, verbatim:` and does not print an empty line after it.
- AC-2 `block-kept-with-text`: `writerPrompt` for an outcome whose `sections` hold text besides the Summary still contains the block with that text, as the existing test pins.
- AC-3 `both-paths`: the `outcomes` command's printed writer prompts follow AC-1 and AC-2 on the script path and on the workflow path (same `writerPrompt`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: `openspec/specs/review-round/spec.md` states that the rest of `sections` reaches the writer prompt
verbatim and that the round's `### Summary` is the last section; neither changes, and no requirement or
scenario names the `then this text, verbatim:` line. The change sets `skip_specs: true` in its
`.openspec.yaml`.

## Impact

- Surfaces: `plugins/core` only: `plugins/core/skills/review-change/scripts/review-round.workflow.js` (the
  block of `writerPrompt`, one condition) and `plugins/core/skills/review-change/scripts/review-round.test.mjs`
  (three tests added). `plugins/core/skills/review-change/SKILL.md` does not describe the block (it names only
  the left-out summary and the round's summary line), so it is not edited. No agent, schema or generated file
  changes.
- Tests: no test or script file is added or moved; `scripts/test-map.json` already maps
  `review-round.workflow.js` and `review-round.test.mjs` (its `files` entries; `direct` has no entry for
  either), so it is not edited.
- Dependencies: `review-writer-text` (archived 2026-11-28), which added `withoutSummary` and the summary
  line; `review-writer-isolated-worktree` (archived 2026-12-07), which added `PROMPT_BEFORE_ROUTE` and the
  both-paths route test. Decisions cited: ADR 0008 (reviews as one Workflow script whose rules both paths
  share), ADR 0034 (the release note), ADR 0036 and ADR 0037 (the selective gates and the direct tier),
  ADR 0041 (the fake git by default), ADR 0052 (the short script's plan approval).
- Open decisions inherited: none.

Exit criteria: the phase gate (`node scripts/test-suite.mjs --own-files --direct`) and the evidence gate
(`node scripts/test-suite.mjs --own-files`, then `python3 scripts/check.py`) of [tasks.md](tasks.md) green and saved
under `proof/`; the red run and the real run of `review-round.mjs outcomes` saved under `proof/`;
`openspec validate review-round-outcomes-empty-verbatim --type change --strict` passes.
