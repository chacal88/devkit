<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: kit-manifest-agent-digests-2

1. Went wrong: the first `open` answered `claimed` because an abandoned open of the same id existed on a remote branch from a session that no longer exists, so the change was reopened under a `-2` name after the coordinator's word; and in an app-isolated worktree the shell refused every git command written as a chain or with a `--` path form, so several proof commands had to be split into plain separate commands. The review round on the agents path needed about ten hand-built input files (the verify, outcomes, check-file and consolidate inputs, and the writer prompts passed through a file).
2. Better next time: run git in an isolated worktree as one plain command (`git status --short -- <paths>` works); a helper that writes the agents path's round inputs from the stage-1 answer files would remove the hand-built JSON.
3. Remember: an abandoned remote branch with the change's id makes `open` answer `claimed`; the reopening takes a new name with the coordinator's word.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | In an isolated worktree git runs as one plain command | process-friction | memory-only | user |
| 2 | The review round's agents path needs a helper that builds its inputs from the stage-1 files | process-friction | roadmap-line | project |

## Proposed updates

### user memory (memory-only)
In an app-isolated worktree the shell refuses a git command written as a chain or with a `--` path form: run each git command on its own, and use `git status --short -- <paths>` to see a path set.
- Answer: rejected: coordinator memory covers it
- Scope: the coordinator's answer to this retro, given in a message while it held the owner's delegation for this batch: `P1 (one plain git command in an isolated worktree) -> rejected: coordinator memory covers it`.
- Applied: no

### `openspec/roadmaps/train.md` (process-friction)
A roadmap line `review-round-agents-path-input-helper`: a script of the review-change skill that writes the verify, outcomes, check-file and consolidate inputs and the stage-3 writer prompt files from the stage-1 answer files, so the agents path stops needing hand-built JSON.
- Answer: approved
- Scope: one roadmap line `review-round-agents-path-input-helper` under Round 95 of `openspec/roadmaps/train.md`; the coordinator's words: `P2 (helper writing the review-change agents-path inputs from the stage-1 files) -> approved, Scope: one roadmap line review-round-agents-path-input-helper under the next free Round section`.
- Applied: yes
