<!-- devkit-stage retro result=passed attempt=1 commit=2cd35a578b781e3b3d2438623bfd4a3788ca4bee -->
## Retro: merge-setup-release-note

1. Went wrong: round 1 rejected a plan and tests that placed `assign-release` before the work and never ran it on a branch really behind its base; round 2 rejected again because no test pinned where the new row sits among the rows, so a third round needed the owner's word; the test commits after round 2 put the loop back at round 1, so that word has no `declare review-round` record and was written by hand in `evidence.md`; real run R-2 was made before the last base merge and was not rerun.
2. Better next time: when a step is placed among ordered rows, the first implementation carries a test that goes red if the row moves, and a real run walks on a history of the shape the step is for; after the last base merge, rerun the real run or say in the PR that it was not.
3. Remember: a new row in an ordered decision needs a test of its position, not only of its condition.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Review nits left open: one spec wording, one untested stop case, one vacuous assertion | bug-class | followup | project |
| 2 | A new row in an ordered decision needs a test of its position | process-friction | memory-only | user |
| 3 | A real run made before the last base merge is rerun or declared as not rerun | process-friction | memory-only | user |

The loop reopening at round 1 after a failed round 2 already has a roadmap line, `review-round-limit-record`; no new line for it.

## Proposed updates

### `openspec/roadmaps/coordinator.md` (bug-class)
Follow-up line: the known limit and the nits left by the reviews.
- before: no line for them
+ after: - [ ] merge-setup-release-note-nits (after: merge-setup-release-note) — known limit and review nits of merge-setup-release-note (2026-12-12), none blocking: a noted change whose pull request head is not in local history keeps `stop-merge-setup` (plugins/openspec/hooks/deliver-check.mjs, item 5 blocked), and neither the change-delivery spec, which says only "without a conflict", nor any test holds that case; say "item 5 not blocked" in the spec and add the test; in plugins/openspec/hooks/deliver-check-merge-mode.test.mjs T10 asserts `first.taken.indexOf('assign-release') === first.taken.length - 1`, which cannot fail after `walkTo`; drop it.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Handed to the archive PR of `hold-since-keeps-first-at`; the line is not in this branch.
- Applied: yes

### user memory (memory-only)
A step added to an ordered decision gets, in its first implementation, a test that goes red when the row is moved.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Written in the user memory, outside this repository.
- Applied: yes

### user memory (memory-only)
After the last base merge, rerun the change's real run or write in the PR body that it was not rerun.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
Written in the user memory, outside this repository.
- Applied: yes
