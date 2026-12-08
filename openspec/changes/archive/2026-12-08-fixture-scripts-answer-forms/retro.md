<!-- devkit-stage retro result=passed attempt=1 commit=ae5b1b0a435e009fcd80e56e9550263ba8d0f970 -->
## Retro: fixture-scripts-answer-forms

1. Went wrong: the app-made worktree was behind `origin/main`, so `change-loop.mjs open` refused it ("flow.json is version 3 ... reads up to 2") until it was fast-forwarded; the comments above the new tests say a form is flagged "beside an exit" while the helper flags the form on any line, which both reviewers noted; the two new tests repeat one negative assertion.
2. Better next time: fast-forward a stale worktree to `origin/main` before `open`; word a guard's comment by what it checks, not by the failure it prevents.
3. Remember: both review nits changed no behaviour and went to a roadmap line, not to a second review round.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A stale worktree makes `open` refuse a newer flow version | process-friction | a note in the coordinator's memory, no repository file | session |
| 2 | The "beside an exit" comments overstate the T-1 guard, and the two form tests could be one table | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |

## Proposed updates

### `CLAUDE.md` (rule)
A working rule: fast-forward the worktree to `origin/main` before `change-loop.mjs open`.
- Answer: rejected
- Scope: CLAUDE.md stays a map (the owner's precedent); the note lives in the coordinator's memory, no repository file.

### `openspec/roadmaps/train.md` (follow-up)
The review nits of this change, as one line of the next free round (83, after reading main at `ae5b1b0a`).
- before: the file ends with the round of the last archive on main.
+ after: a section `## Round 83: follow-ups of fixture-scripts-answer-forms` with one line, `fixture-scripts-stdout-forms-tidy`, and the line of `fixture-scripts-answer-forms` ticked.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
Proposal 1 of the table is a note in the coordinator's memory; it changes no repository file.
- Answer: approved
- Applied: no (memory scope, no repository file)
