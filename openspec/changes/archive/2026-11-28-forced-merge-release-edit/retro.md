<!-- devkit-stage retro result=passed attempt=1 commit=b4753d56bc704670af8740551314cdc4bf25787c -->
## Retro: forced-merge-release-edit

1. Went wrong: review round 1 failed because no test had a declined review cross the release step's commit. `approved()` counts DECLINED as approved, so the `exempt = !open` condition had three verdict sides and the plan tested two (fixed test-only in bf2df1fe). The second evidence run failed on `jira-entry AC-10` because `origin/main` had moved since the last base merge (3a35838a restored a roadmap line that test pins), and the run waited about 90 minutes for a gate slot before it failed. The round-2 review arguments were copied from round 1 and still named the old base and the old test count; the session caught it before dispatch.
2. Better next time: list every value a predicate's input can take (here the three verdicts) in the plan's test table; fetch and merge the base right before dispatching the verifier when slots are scarce; rebuild the review preamble from the current base and evidence for each round.
3. Remember: a review round's preamble is rebuilt each round, never copied from the last.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A guard on a verdict reads three values (approved, declined, rejected); test each | bug-class | memory-only | user |
| 2 | Merge the moved base right before the verifier's gate | process-friction | memory-only | user |
| 3 | Rebuild the review preamble (base, evidence counts) each round | process-friction | memory-only | user |

Learnings 1 and 2 are already in the user memory ("Plan one test per guard", "Merge base before final review"), so they get no proposal.

## Proposed updates

### user memory (memory-only)
A review round's preamble (diff base, evidence counts, test rules) is rebuilt from the current base and evidence each round, never copied from the previous round's args.
Answered by the coordinator's session on the owner's delegation of 2026-11-28.
- Answer: approved
- Applied: yes
