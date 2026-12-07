<!-- devkit-stage retro result=passed attempt=1 commit=f02d154b98ea1079b3040858b37cb81c1439167a -->
## Retro: boarded-pr-body-ac-ids

1. Went wrong: the cause of PR 347's stop was not in the line; reading `boardedSet` showed the train dropped any pull request whose next step was not `boarded` without a word, so the real gap was the missing readout, not the body writer. The review round was run by dispatching the four reviewers by hand, so `review.md` (the consensus table) was not written and the retro stage reported it as a missing dependency.
2. Better next time: run the `review-change` skill (or write `review.md` with the round table) before the delivery, and read the code that consumes the step before accepting a roadmap line's wording of the cause.
3. Remember: a draft with an incomplete body was listed nowhere before this change; it now has one `skipped` entry, with the draft reason.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Reviewers dispatched by hand leave no `review.md`; the retro stage then lacks its dependency | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
When the four reviewers are dispatched by hand, write `review.md` (round table and consensus) in the same commit as their verdict files; the retro stage needs it.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
