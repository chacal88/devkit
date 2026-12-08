<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: conventions-fs-error-codes

1. Went wrong: the merge of the base (the sibling's `## Tests` section) forced the plan edit the plan itself foresaw (H-2), which moved the plan digest and made the loop ask for the owner's approval a second time; and the evidence gate row 2.2 was never ticked in `tasks.md`, so the first `devkit-reviews` run on the pull request failed on `unticked tasks: 2.2` (a code-quality nit had named it, and the fix cost a push and a second CI run).
2. Better next time: when a plan states a join with a sibling's change (H-2), say in the same plan that the merge commit's plan edit needs a second approval and ask the coordinator for it in the same message that reports the merge; tick every task, the last gate rows included, as soon as its evidence row exists and before the review round.
3. Remember: a merge that edits plan files re-asks for approval; tick every gate row before the review round.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A merge of the base that edits plan files moves the plan digest: ask for the second approval in the merge report | process-friction | memory-only | user |
| 2 | Tick every task, gate rows included, before the review round, or the first `devkit-reviews` run fails | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
A merge of the base that edits `proposal.md` or `tasks.md` moves the lite plan digest and the loop asks for approval again: send the new digest to the coordinator with the merge report instead of waiting for the loop to ask.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Tick every task of `tasks.md`, the evidence-gate rows included, right after its evidence row is written and before the review round: an unticked row fails the first `devkit-reviews` run on the pull request.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
