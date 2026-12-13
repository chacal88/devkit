<!-- devkit-stage retro result=passed attempt=2 commit=31867954a62f2e82fbf21844c2af907ca164f5bc -->
## Retro: merge-unreadable-messages

1. Went wrong: `tasks.md` named its edits by line number, the merge of train 130 shifted those lines and the plan's own base rule made it follow them, which moved the plan digest and cost a second approval with no decision changed.
2. Better next time: a plan names an edit by `file#function`, message key or test name, never by line number.
3. Remember: a line number in an approved plan is a re-approval waiting for the next train.

The release tag `v0.72.2` was pushed by this session at the merge commit `31867954` (train 131, PR 644). The two nits of review round 1 (the release note's wording is broader than the code; gate row 1.6 reads `train:` where task 1.6 asks for `pass`) are not proposed: the note is already released and the row follows the delivery rule.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A plan that cites line numbers is re-approved after any base merge that shifts them | process-friction | followup | project |

## Proposed updates

Answered by the coordinator session: delegated to the coordinator session in openspec/standing-answers.md: "the coordinator answers every retro proposal of a coordinated change".

### `openspec/roadmaps/coordinator.md` (process-friction)
A plan names its edits by function, key or test name, so a base merge does not move its digest.
- before: no line.
+ after: `- [ ] plan-names-not-line-numbers (after: merge-unreadable-messages) — found by merge-unreadable-messages's retro (2026-12-12): its tasks.md named edits by line number, a train merged before the gate shifted them, and correcting the numbers moved the plan digest and cost a second approval with no decision changed; add to the tasks rules of openspec/config.yaml that a plan names an edit by file#function, message key or test name, never by line number.`
- Answer: approved
- Applied: yes
