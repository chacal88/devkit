<!-- devkit-stage retro result=passed attempt=1 commit=4408d772505a4402dee0884f7f97b7b64b604e21 -->
## Retro: grill-answer-closes-requirements-header

1. Went wrong: nothing in the delivery failed. Two reviewers found the same nit: `recordAnswer` writes `requirements.md` before `updateRunRecord`, so a failing record write leaves the header passed with no answer recorded. The loop also left `implementation` only when the phase tasks were ticked by hand in `tasks.md`, and its `run-gate` would have rerun a 10-minute gate already run and saved under `proof/`. The `review-round.mjs outcomes` stage-3 prompt had an empty "then this text, verbatim:" block for a reviewer whose sections hold only the Summary. Messages from the work machine to the coordinator were often dropped; pushing the branch and answering `pushed <sha>` worked.
2. Better next time: write the record first or roll the header back, with a test for the failing write. Pass `--close` from the CompozyOS `record_triage` node when the triage leaves no owner question. Drop an empty verbatim block from the stage-3 prompt. When a gate was already run and saved, tick its task by hand and cite `proof/` in `evidence.md`.
3. Remember: the loop reads ticks in `tasks.md` for the phase tasks; `--close` is passed only by a session whose triage settled every question.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `--close` writes the header before the run record | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 2 | The CompozyOS `record_triage` node does not pass `--close` | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 3 | The stage-3 prompt has an empty verbatim block | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 4 | Ticks of phase tasks and a saved gate run; dropped messages to the coordinator | lesson | coordinator memory | user |

## Proposed updates

### `openspec/roadmaps/train.md` (follow-up)
Three follow-ups of the change, each one line of a new section.
- before: the file ends with Round 97.
+ after: a section `## Round 98: follow-ups of grill-answer-closes-requirements-header` with the lines `record-answer-close-write-order`, `compozy-record-triage-close` and `review-round-outcomes-empty-verbatim`, each `(after: grill-answer-closes-requirements-header)`.
- Answer: approved
- Applied: yes

### Lessons without a file change (user memory)
The loop leaves `implementation` on ticked phase tasks; a gate run saved under `proof/` is ticked by hand with its proof cited; a dropped message is replaced by a pushed branch and `pushed <sha>`.
- Answer: approved
- Applied: yes
