<!-- devkit-stage retro result=passed attempt=1 commit=04e4baff14196148962221c49da9a31ba402b056 -->
## Retro: lite-plan-approval-loose-ends

1. Went wrong: the app put the session in a worktree other than the change's, so the first brief to a stage agent left it in the wrong folder; the brief had to name the change's worktree by its full path, and each agent reported the mismatch before working. The four reviewers were dispatched by hand, so `review.md` was written only at the archive.
2. Better next time: put the change's worktree path and "work only there" in the first line of every brief to a stage agent, and write `review.md` in the commit that holds the verdict files.
3. Remember: `collectState` now reads the release facts for every flow, and `readsByPlan` tells a by-plan answer by its `plan` key; both are safe today and are in the round 67 nits.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A stage agent started in a session whose worktree is not the change's works in the wrong folder unless the brief names the change's path first | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
Extend the memory `write-tool-other-worktree`: a session whose own worktree is not the change's names the change's worktree by its full path as the first line of every brief to a stage agent, with "work only there", and says it in the same line as the Bash-heredoc rule.
- Answer: approved
  - Memory-only: the coordinator records in the user memory that the first item of every stage-agent brief names the change's worktree by its full path and says to work only there; no file is written for it.
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
