<!-- devkit-stage retro result=pending attempt=1 commit=44a4285e244308621e7351ea77cdf8a1723fba43 -->
## Retro: item-g

Source: change PR #4 (merged 2026-11-29), `evidence.md`, `review.md` (round 1, two reviewers approved, no findings), `requests/1-decision.md` and its answer.

1. Went wrong:
   - The first `tasks.md` put a task in phase 2 that could only run after a commit (`git diff origin/main...HEAD`), while the implementer never commits. The implementer returned `Outcome: failure`, the loop ended the change `blocked` / `no-progress`, and a decision request was needed to rewrite phase 2 against the working tree.
   - The answer to that request (`requests/1-decision.answer.md`) is marked as a stand-in, not typed by the owner. It took the request's own recommendation; the owner has not confirmed it in their own words.
   - `roadmap-loop.mjs test-run` split the quoted arguments of `sh -c '<gate>'` wrongly, so the verifier ran each `test ...` gate part as a script file instead. The gates still decided by exit code, but the commands in `evidence.md` are not the ones in `tasks.md` verbatim.
2. Better next time: write every implementation-phase task and gate so it passes on the uncommitted working tree (`git diff origin/main`, `git status --porcelain`); leave checks over `origin/main...HEAD` to pr-verifier, which runs after the commit. Check a sibling plan (`item-h`) for the same shape before it reaches that phase.
3. Remember: an implementation phase never depends on a commit; range checks (`...HEAD`) belong to the evidence stage.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Implementation tasks and gates must run on the uncommitted working tree; commit-range checks belong to pr-verifier | process-friction | rule | project |
| 2 | `test-run` mis-splits a quoted `sh -c` gate command; gates had to be run as script files | tooling | followup | user |
| 3 | A stand-in answer was recorded on a decision request; the owner should confirm or replace it | process-friction | followup | project |
| 4 | Check `item-h`'s `tasks.md` for a phase that depends on a commit before it is implemented | process-friction | followup | project |

## Proposed updates

### `openspec/config.yaml` (project-rule)
Add a tasks rule so no implementation phase depends on a commit.
- before: `    - Every acceptance criterion id appears in at least one task`
+ after: `    - Every acceptance criterion id appears in at least one task` followed by a new line `    - Every task and gate of an implementation phase runs on the uncommitted working tree; checks over a commit range (origin/main...HEAD) belong to pr-verifier`
