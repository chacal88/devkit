<!-- devkit-stage retro result=passed attempt=1 commit=64de228404db794c21cc23fc4ed3f7b58b7b1c37 -->
## Retro: conductor-real-run-direct-train-merge

1. Went wrong: the real run proved the direct train merge with no defect, but the item's grill came back five times. The conducting session answered it with `change-loop.mjs record-answer`, which writes only the CompozyOS record the tick never reads, instead of writing the answers into the item's `requirements.md` with `result=passed` and then calling `roadmap-loop.mjs answered`. Two smaller frictions: a gate task whose backticked command wrapped over two lines blocked `deliver-check` item 1, and the PR body had to name each AC for item 8.
2. Better next time: in a conducted run, answer a grill by editing `requirements.md` and running `answered`; keep a gate command on one line; list every AC in the first PR body.
3. Remember: `record-answer` does not answer a grill the tick reads; `requirements.md` does.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The tick reads grill answers from `requirements.md`, not from `record-answer`; the docs do not say so where a conducting session looks | doc-gap | doc-update | project |
| 2 | A gate command in backticks must stay on one line, and the PR body names each AC | process-friction | memory-only | user |

## Proposed updates

### `docs/openspec-flow.md` (doc-gap)
Say in the conducted-run section which file answers a grill.
- before: (no sentence on how a conducting session answers a grill)
+ after: In a conducted run an item's grill is answered by writing the answers into the change's `requirements.md` with `result=passed` and then running `roadmap-loop.mjs answered`, which clears the owner's wait line; `change-loop.mjs record-answer` writes only the run record, which the Claude Code tick does not read.
- Answer: approved
- Delegated to the coordinator session in `openspec/standing-answers.md`: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Write a gate task's backticked command on one line, and name every AC in the first PR body, so `deliver-check` items 1 and 8 pass at once.
- Answer: approved
- Delegated to the coordinator session in `openspec/standing-answers.md`: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
