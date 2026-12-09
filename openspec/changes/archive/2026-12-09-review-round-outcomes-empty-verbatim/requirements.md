<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of grill-answer-closes-requirements-header (2026-12-08): the stage-3 prompt `review-round.mjs outcomes` builds has an empty "then this text, verbatim:" block for a reviewer whose sections hold only the Summary; drop the block from the prompt when it is empty

## Classification

domain=process type=bug flags=[] (confirmed by the request: a prompt defect in a skill script)

## Assumptions

- The prompt builder is `writerPrompt` in `plugins/core/skills/review-change/scripts/review-round.workflow.js`; `review-round.mjs` re-exports it. (answered by the code)
- The block to drop is the two lines `then a blank line, then this text, verbatim:` and the `withoutSummary(outcome.sections)` text under them; it is dropped when `withoutSummary(outcome.sections)` is empty or holds only whitespace (round 1 review F1 widened it from exactly the empty string).
- With the block dropped the prompt still reads in order: heading, `### Findings`, the finding lines, then `then a blank line, then the line: ### Summary`, the summary line. No other line changes.
- A reviewer whose sections hold other text keeps the block exactly as today.

## Acceptance criteria

- AC-1 `empty-block-dropped`: `writerPrompt` for an outcome whose `sections` hold only the Summary does not contain `then a blank line, then this text, verbatim:` and does not print an empty line after it.
- AC-2 `block-kept-with-text`: `writerPrompt` for an outcome whose `sections` hold text besides the Summary still contains the block with that text, as the existing test pins.
- AC-3 `both-paths`: the `outcomes` command's printed writer prompts follow AC-1 and AC-2 on the script path and on the workflow path (same `writerPrompt`).

## Out of scope

- Any other line of the writer prompt, the stage-3 job files, and the `agents` path inputs (separate roadmap lines).
