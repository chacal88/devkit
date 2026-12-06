<!-- devkit-stage retro result=passed attempt=1 commit=2567ba5b1a1d42b492aec7e04aceb1c8bded1cfe -->
## Retro: train-head-step-nits

1. Went wrong: the stage-3 writers of three reviewers refused the Write tool because their session sat in another worktree and wrote nothing until they were told to use a Bash heredoc, a second dispatch each. A restart of the desktop app also lost the first `pr-verifier` run, which was dispatched again. The review's own nits left three small gaps open: a registration orphaned when `git worktree remove` fails and the folder is then deleted, a signal arriving between the join and the spawn, and no test that another change's `evidence.md` counts as an `openspec/` path.
2. Better next time: the stage-3 prompt of a review round, built in a worktree other than the session's, names the Bash heredoc from the first dispatch. A line that sets a row aside by a diff rule says in its plan what the rule leaves out (here the change's own `evidence.md` and `proof/`), which the planner found and the review confirmed.
3. Remember: `devkit-lite` never asks for a plan approval (`record-approval` is refused), so a delegated approval stays in the conversation only.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Stage-3 review writers in another worktree need the Bash heredoc named in their first prompt | process-friction | memory-only | user |
| 2 | Three review nits stay open as follow-up lines of the train roadmap | bug-class | followup | project |

## Proposed updates

### user memory (memory-only)
A review round's stage-3 writers (`devkit-core:*-reviewer`) in a worktree other than the session's are refused by the Write tool: say in their first prompt to write the verdict file with a Bash heredoc.
- Answer: approved
- Delegated to the coordinator session in `openspec/standing-answers.md:7`: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Round 60 holds the two follow-ups of the review's nits, and the line of this change is ticked.
- before: line `train-head-step-nits` unticked; no round 60
+ after: line `train-head-step-nits` ticked; Round 60 with `train-head-orphan-registration` and `train-head-signal-window-and-own-folder-tests`
- Answer: approved
- Delegated to the coordinator session in `openspec/standing-answers.md:7`: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
