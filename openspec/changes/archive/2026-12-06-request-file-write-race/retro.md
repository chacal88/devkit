<!-- devkit-stage retro result=passed attempt=1 commit=8dd395784dd6124c38160da27708e6c2d7beef27 -->
## Retro: request-file-write-race

1. Went wrong: the session reported the PR ready to the coordinator before running `next` to its end, so the owed `edit-pr-body` step (the PR body lacked AC-1 to AC-6) surfaced only afterwards, and the train's `depart` answered "nothing boarded" in the meantime. A stray `cat > /tmp/x` in a compound command waited on standard input and hung a shell for two minutes, and the worktree guard refuses compound git and shell commands, which forced splitting them. The evidence step waited about 15 minutes for the train's whole-suite lock.
2. Better next time: run `next` until it ends (`waiting-train`, `end`) before saying a PR is ready; keep each shell command single-purpose; start the evidence run when the lock is known to be free, or ask the coordinator for a pause first.
3. Remember: "ready" is what the loop's `end` says, not what the last green gate says.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The owed `edit-pr-body` step was found by the train, not by the session that opened the PR | process-friction | followup | project |
| 2 | The race test's barrier child spins with no ceiling when its sibling dies | bug-class | followup | project |
| 3 | A PR is reported ready only after `next` ends | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (process-friction)
Add a roadmap line so that the loop never lets a session report a PR ready while a delivery step (`edit-pr-body`, `assign-release`, board) is still owed: the ship step that opens the PR should print the owed steps, or the session brief should say to run `next` to its `end` first.
- before: the file ends with the Round 48 section
+ after: a `## Round 49: follow-ups of request-file-write-race` section with the line `- [ ] pr-ready-before-owed-steps (after: request-file-write-race) — found by request-file-write-race's retro (2026-12-06): the session reported PR 274 ready before running `next` to its end, so the owed `edit-pr-body` step (the body lacked AC-1 to AC-6) surfaced afterwards and the train's `depart` saw nothing boarded; make the open-pr step print every step still owed, or have the delivery brief name `next` to the `end` as the only "ready".`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (process-friction)
Answered by the coordinator as a roadmap line only, not a test edit now: add the line `request-file-test-barrier-bound` to the same Round 49 section, so a later change bounds the barrier child's busy-wait.
- before: the Round 49 section holds one line
+ after: the Round 49 section also holds `- [ ] request-file-test-barrier-bound (after: request-file-write-race) — review nit of request-file-write-race (2026-12-06): the race tests' barrier child spins on `existsSync(theirs)` with no ceiling; add a 10 second bound so a sibling that dies before writing its ready file fails the test at once, and assert both exit codes.`
- Answer: approved
- Applied: yes

### user memory (memory-only)
Report a change's PR as ready to the coordinator only after `next` has run to its `end`: the loop's `end` is the readiness, not the last green gate.
- Answer: approved
- Applied: yes
