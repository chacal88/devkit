<!-- devkit-stage retro result=passed attempt=1 commit=fdc8897b989c65a8fb595deb6851e34cf4648138 -->
## Retro: unsent-wake-redo

1. Went wrong: an unsent `order` has the same record-before-send shape as the wake this change fixes and stays out of it; the Write tool refused `evidence.md` in the change's worktree from the session's own app worktree, and the run stopped until the coordinator relayed the owner's standing words; the plan counted 69 files for `--own-files` before the base merge, and the run selected 77.
2. Better next time: when the change's worktree is not the session's, give every gate-file writer the shell-write words in its first prompt; count `--own-files` again after the last merge of the base.
3. Remember: quote the owner's shell-write words to the evidence writer too, not only to the reviewers.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | An `order` recorded and never sent is never given again | bug-class | followup | project |
| 2 | Review nits of the wake bound: two untested variants and one spec wording | bug-class | followup | project |
| 3 | The verdict writers have a shell route for an isolated worktree; the evidence writer has none | tooling | followup | project |
| 4 | The shell-write words go in every writer's first prompt | process-friction | memory-only | user |

The roadmap lines of the approved proposals land with the archive PR of `plan-short-tmpdir`, which carries every round of this train (Round 78 for this change). This archive adds no round block.

## Proposed updates

### `openspec/roadmaps/coordinator.md` (bug-class)
Follow-up line: an order recorded and never sent.
- before: no line for it
+ after: - [ ] unsent-order-redo (after: unsent-wake-redo) — left out by unsent-wake-redo (2026-12-12): an `orders` entry that `conduct` recorded and the run's session did not send is never ordered again, and `wakeDue` gives it no wake while `claimedAt` is null and its session is the current one; give the order again after `WAKE_REDO_MS`, with a test for each side of the bound.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Handed to the archive PR of `plan-short-tmpdir`; the line is not in this branch.
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
Follow-up line: the review nits of the wake bound.
- before: no line for them
+ after: - [ ] wake-redo-review-nits (after: unsent-wake-redo) — review nits of unsent-wake-redo (2026-12-12), none blocking: in plugins/openspec/hooks/roadmap-loop-sessions.test.mjs no `sessions T-43` test holds a repeat with a ready-hold key or a record dated in the future; the requirement "A message carries only an order or a wake-up" says the run session's next call sends the repeat, though a `conduct` that returns before its wake-ups sends none.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Handed to the archive PR of `plan-short-tmpdir`; the line is not in this branch.
- Applied: yes

### `openspec/roadmaps/coordinator.md` (tooling)
Follow-up line: the evidence writer on an isolated worktree.
- before: no line for it
+ after: - [ ] evidence-writer-isolated-worktree (after: unsent-wake-redo) — found by unsent-wake-redo (2026-12-12): from a session isolated in another worktree the Write tool refused `pr-verifier`'s `evidence.md`, and only the verdict writers' prompt carries a shell route (review-writer-isolated-worktree); give the evidence writer's brief the same route to that one path, with a test.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Handed to the archive PR of `plan-short-tmpdir`; the line is not in this branch.
- Applied: yes

### user memory (memory-only)
When the change's worktree is not the session's, the first prompt of the evidence writer and of each verdict writer quotes the owner's shell-write words and names the one path.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Written in the user memory, outside this repository.
- Applied: yes
