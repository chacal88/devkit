<!-- devkit-stage retro result=passed attempt=1 commit=60df7b2bcfcfe369b86c3e1b797badbcaac7ebf6 -->
## Retro: implementer-hand-off-end

1. Went wrong: the spec delta of round 1 named only the two hand-offs the roadmap line named
   (`fix-train-head`, `rejoin-train`), while the plan also edits the agent text that four other
   hand-offs read; the spec reviewer rejected that scope gap and the fix, a spec delta, went through
   a replan, readiness and a new plan approval. The first selective gate run was cut by a 1500 s
   limit of the session's own (six files read as interrupted) and was run again with 4200 s, about
   35 minutes lost. The real runs C13 and C14 showed a limit the change does not close: when the host
   refuses the base-merge commit, the merge stays staged and in progress, and the loop's next step
   `commit` could commit a conflict marker or be refused again.
2. Better next time: when a plan edits a text that several hand-offs share, the spec delta lists
   every hand-off that reads it before the first readiness. A selective gate on this machine takes
   27 to 37 minutes; its limit is set at 4200 s from the start.
3. Remember: a refused merge commit leaves the merge in progress, and the loop does not read it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | a refused base-merge commit leaves the merge staged; `commit` could commit a conflict marker | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (bug-class)
Add a round of follow-ups with the one limit this change declares.
- before: the file ends with the lines of Round 47 (`push-after-refused-commit`)
+ after: the file ends with `## Round 52: follow-ups of implementer-hand-off-end` and the line
  `- [ ] merge-refused-commit-in-progress (after: implementer-hand-off-end) — found by the real runs C13 and C14 of implementer-hand-off-end (2026-12-06): when the host refuses the commit of the base merge a hand-off asks for, the merge stays staged and in progress and the agent ends in \`Outcome: failure\`; the loop's next \`commit\` step does not read the merge in progress, so it could commit a conflict marker or be refused again. The loop reads the merge in progress (\`MERGE_HEAD\`, unmerged paths) before \`commit\` and holds the step, naming it. Test: in \`plugins/openspec/hooks/train-head-gate.test.mjs\`, a refused merge commit holds \`commit\` and a resolved one does not.`
- Answer: approved
- Applied: yes
