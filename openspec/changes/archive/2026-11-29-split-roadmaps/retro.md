<!-- devkit-stage retro result=passed attempt=1 commit=21c444b4d951301c288bee16f55c2b27558795ed -->
## Retro: split-roadmaps

1. Went wrong: the change waited hours at phase 1 because `origin/multi-roadmaps` had not merged `origin/main` and the two conflicted in `plugins/openspec/hooks/change-loop.mjs`; the stacked change could only park and report, and every SendMessage from this machine to the coordinator came back undelivered, so each blocker reached it only through the turn's last message. `change-loop.mjs open` created a second worktree for the change although the session already had one, and the branch had to be moved into the session's worktree by removing the new one. Two plan statements were stale against the merged base: task 2.3 named `change-loop.test.mjs`, split on `main` into `change-loop-post-merge.test.mjs` before the merge, and the check of 2.2 (`grep -c 'Order of the remaining work'` prints 0) could never pass because the kept `split-roadmaps` line quotes that phrase. deliver-check read the quoted test name "jira-entry AC-10" inside AC-3 as a criterion with no proof row (the same defect fast-suite found), and gate 3.3 named no command in backticks after "Gate:", so the evidence went round twice. The final base merge brought the archive of multi-roadmaps with five new open lines in Round 29 and a conflict in `openspec/roadmap.md`, so the placement table was revised a second time.
2. Better next time: a stacked change opens its plan only after the branch it stacks on has merged the base, or the coordinator asks that branch's session to merge the base first. A plan's checks are run once on the plan base before the plan is handed on, and a grep check reads the lines it means (the note's own `> ` lines), not every line. A gate task always names its whole command in backticks right after "Gate:". New follow-up lines go to the named roadmap of their front now that the default roadmap keeps only the done rounds.
3. Remember: once `openspec/roadmaps/` exists, a retro's follow-up line is written to the roadmap file of its front (`coordinator`, `train`, `suite`, `setup`, `panels`, `compozy`, `loose`), never to `openspec/roadmap.md`, whose open lines are only the ones a test pins there.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Follow-up lines go to the named roadmap of their front, not to the default roadmap | process-friction | memory | user |
| 2 | A quoted test name with an AC id in a criterion is read as a criterion (already the roadmap line `acceptance-ids-from-list-items` in `openspec/roadmaps/suite.md`) | tooling | memory-only | project |
| 3 | The status board lists a change of a named roadmap as outside the roadmap (already the line `status-roadmap-of-open-change` in `openspec/roadmaps/panels.md`) | tooling | memory-only | project |
| 4 | A stacked change parks until the branch below merges the base; ask that session to merge the base before the plan is written | process-friction | memory-only | project |

## Proposed updates

### `user memory` (process-friction)
Add one memory for the sessions of this repository: once `openspec/roadmaps/` exists, a follow-up line found by a retro, a review or a gate is added to the named roadmap of its front (`coordinator`, `train`, `suite`, `setup`, `panels`, `compozy`, `loose`, a new file only when no front fits), under a round heading of that file; `openspec/roadmap.md` keeps the done rounds and only the open lines a test reads there (`jira-entry-live`).
- before: no memory for it
+ after: memory `follow-ups-go-to-named-roadmaps` with that rule, linked from MEMORY.md
Answered by the coordinator's session on the owner's delegation of 2026-11-28.
- Answer: approved
- Applied: yes
