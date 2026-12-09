## Retro: guard-no-active-change-sibling-worktree

1. Went wrong: the first draft of the "two changes" test collided with the branch name `feat`, which resolves to a change of the same name, so the sibling looked unambiguous; the plan's red-run count said 8 refused cases while the first mutation turned 9 red (the AC-4 refuses-code case too); `record-approval` of the compozy kit was unusable in the app worktree, so `approval.md` was written by hand in the archived format.
2. Better next time: name fixture branches and changes apart so no branch resolves a change; count the cases a mutation turns red from the predicate's callers, not from the AC list; probe `record-approval` in the worktree before the plan approval is due.
3. Remember: `siblingApprovalViolation` reads each sibling's approval through `liteApprovalViolation`, the single reader; it skips the checkout itself, bare and prunable entries, siblings with no `openspec/changes` and ambiguous ones, and `docs/*.md` counts as code.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The sibling guard has no test that `docs/*.md` is code beside an unapproved sibling | test gap | follow-up line `sibling-guard-tests-gaps` | project |
| 2 | No test lists an approved or skipped sibling before an unapproved one (`continue` to `return null` stays green) | test gap | the same line as 1 | project |
| 3 | Defensive branches and the patch/redirect paths of the guard are untested | test gap | the same line as 1 | project |
| 4 | A predicate that scans sibling worktrees gets one negative test per skip condition in its first plan | process-friction | notes in the coordinator's memory | session |

## Proposed updates

### `openspec/roadmaps/train.md` (follow-up)
One line, `sibling-guard-tests-gaps`, under `## Round 100: follow-ups of guard-no-active-change-sibling-worktree`, tests only: `docs/*.md` as code with an unapproved sibling; an approved or skipped sibling before an unapproved one, so `continue` to `return null` goes red; the defensive branches and the patch/redirect paths.
- Scope: proposals 1, 2 and 3 are one line, not three.
- Answer: approved
- Applied: yes

### Brief notes (memory)
Proposal 4 is a note in the coordinator's `plan-one-test-per-guard` memory; no repository file changes.
- Answer: approved
- Applied: yes
