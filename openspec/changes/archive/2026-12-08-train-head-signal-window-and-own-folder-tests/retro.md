<!-- devkit-stage retro result=passed attempt=1 commit=ae5b1b0a435e009fcd80e56e9550263ba8d0f970 -->
## Retro: train-head-signal-window-and-own-folder-tests

1. Went wrong: the stage-3 prompt of a review writer was copied by hand from the output of `review-round.mjs outcomes`, and one word slipped into a verdict line (`as worked as written`); `check-file` accepted the file, so only a grep found it and the writer ran a second time. The planner learned only at `openspec validate --strict` that a change with no spec delta needs `skip_specs: true` in `.openspec.yaml`.
2. Better next time: the writer prompts reach the `Agent` calls as files the script wrote, not as retyped text. A plan whose requirements settle "no new spec requirement" sets `skip_specs: true` when it is written.
3. Remember: a signal that arrives during a synchronous call of `onHead` is dispatched only when the event loop turns, so every synchronous stretch before the spawn needs its own turn and check.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Review writer prompts are retyped by hand and a typo reaches a verdict file unseen | process-friction | followup | project |
| 2 | A change without a spec delta needs `skip_specs: true`, found only by the validator | process-friction | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
Round 82 holds the two follow-ups of this retro, and the line of this change is ticked.
- before: line `train-head-signal-window-and-own-folder-tests` unticked; no round 82
+ after: line `train-head-signal-window-and-own-folder-tests` ticked; Round 82 with `review-writer-prompt-by-file` and `lite-skip-specs-upfront`
- Answer: approved
- Scope: delegated to the coordinator session in `openspec/standing-answers.md:7`; the coordinator approved both lines on 2026-12-08.
- Applied: yes
