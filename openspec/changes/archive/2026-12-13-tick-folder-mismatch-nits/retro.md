<!-- devkit-stage retro result=passed attempt=1 commit=c828ceaacf99ba6ad1613654d6c6e87003060822 -->
## Retro: tick-folder-mismatch-nits

PR 660, landed by train 137 (merge af08db81). The release tag `v0.72.7` was pushed on that merge commit after the landing.

1. Went wrong:
   - The session was isolated in an app-made worktree while the change lived in another one. The Write tool refused the plan and verdict files; the shell route under the owner's permission served three verdict writers, the spec writer refused it twice, and its verdict came from a session opened in the change's folder.
   - A command that closes the grill ran in the same batch as a write that was refused, so `record-answer --close` marked the template `requirements.md` passed. The real content replaced it before any later stage read it.
   - The mutation the plan named for the no-run-file test did not turn it red for a git root, whose default run file is always listed. The test was widened to an opted-in root with no git folder.
   - The note added to the archived `proposal.md` contradicted a sentence beside it, which was reworded.
   - `review.md` needed its stage header added by hand (the known line `review-file-stage-header`).
   - Nit, noted and not fixed: the plan text still says the ADR 0051 heading waits for the owner's word, while `approval.md` records it; the text is under the approved plan hash.
2. Better next time: know the write route of an isolated session before the first write; run a command that records a gate only after the write it depends on has succeeded; try a planned mutation against every kind of root the test covers.
3. Remember: never batch a gate record with the write it depends on.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Writes from a session isolated in another worktree are refused | tooling | followup (the open line `evidence-writer-isolated-worktree` covers the evidence writer) | project |
| 2 | A gate record must follow the write it depends on | process-friction | memory-only | user |
| 3 | A planned mutation is checked for every kind of input | process-friction | memory-only | user |

## Proposed updates

None.
