<!-- devkit-stage retro result=passed attempt=1 commit=f40d5f4ce63e6ba80c0da188a461a133d80c19b5 -->
## Retro: board-roadmap-lines-outside-block

1. Went wrong: the roadmap line asked for the three kinds of line on the panels, which changes a screen, and the run stopped before the open for the owner to narrow it to the JSON board; task 1.6 gave the scratch mutations to the conducting session, and the guard lets only the `tdd-implementer` edit product code; the first English board pair of the real run differed because another session opened a branch in the shared repository, which was the scratch clone's remote; AC-5 rests on the panel run's count, with no proof file naming its two tests.
2. Better next time: decide screen or data before the open; write a mutation task as the implementer's edit and the session's run; give the real run's clone a remote that does not move, or run each pair back to back; keep the named test lines of a panel run under `proof/`.
3. Remember: a mutation of product code in a `devkit` change is applied and restored by the implementer.

After the merge: the release tag `v0.72.0` was pushed on the train's merge commit `f40d5f4c` (the loop's `tag-release` step).

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The panel draws none of the new `outsideLines` | project-rule | followup | project |
| 2 | A panel criterion demonstrated by a count alone (the review's nit) | process-friction | memory-only | user |
| 3 | Scratch mutations of product code are the implementer's to apply | process-friction | memory-only | user |
| 4 | A real run that compares two board outputs needs a remote that does not move | environment | memory-only | user |

The roadmap line of the approved proposal lands with the archive PR of `session-titles-show-stage`, which carries the round blocks of this train. This archive adds no round block.

## Proposed updates

### `openspec/roadmaps/panels.md` (project-rule)
Follow-up line: draw the new rows on the roadmap panel.
- before: no line for it
+ after: - [ ] roadmap-panel-outside-lines (after: board-roadmap-lines-outside-block) — left out of board-roadmap-lines-outside-block by the owner's choice (2026-12-12): `status --board` gives each roadmap its `outsideLines` (ticked but not archived, archived but not ticked, begun under the previous script) and the roadmap panel draws none of them; draw them on the panel from that key, with a mock of the screen that the owner approves before the plan.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Handed to the archive PR of `session-titles-show-stage`; the line is not in this branch.
- Applied: yes

### user memory (memory-only)
A criterion that a panel test demonstrates keeps the run's lines naming that test under `proof/`, not the count alone.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Written in the user memory, outside this repository.
- Applied: yes

### user memory (memory-only)
In a `devkit` change a scratch mutation of product code is applied and restored by the `tdd-implementer`; the session only runs the test.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Written in the user memory, outside this repository.
- Applied: yes

### user memory (memory-only)
A real run that compares two board outputs on a scratch clone removes or freezes the clone's remote, or runs each pair back to back.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Written in the user memory, outside this repository.
- Applied: yes
