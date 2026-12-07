<!-- devkit-stage retro result=passed attempt=1 commit=53aa6d8e9e648edc51dca99b9d7d0ef7b0e969ba -->
## Retro: review-writer-isolated-worktree

1. Went wrong: (a) The spec delta wrote "one quoted heredoc to that same path, written unquoted", which three reviewers read as self-contradicting (the heredoc delimiter is quoted, the redirection target is not); the plan's H-2 held the real meaning, the spec did not. (b) The real run of task 1.4 could not show the fix at work: the host did not refuse Write there, so the heredoc route was proven only by the byte-for-byte prompt test. The route was exercised for real later, inside review round 1, when two stage-3 writers were refused and wrote through it.
2. Better next time: a spec sentence about quoting says which token is quoted (the delimiter) and which is not (the target) in separate clauses; a real-run case that depends on the host refusing a tool is built so the refusal is certain (a writer whose target is the change worktree of a session isolated elsewhere), or the plan names the review round as the live proof.
3. Remember: the stage-3 writer prompt now carries the heredoc route itself, so a caller's `args.preamble` no longer has to; the guard's `bashWrites` skips a quoted redirection target, which is why the prompt leaves the path unquoted.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The spec wording of the quoting is ambiguous, and the test's `routeLine` repeats the production string | tooling | followup | project |
| 2 | The prompt carries the route, so the preamble fallback in the memory note is obsolete | memory | memory | user |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the spec wording and the duplicated route string, both nits of the review.
- before: the file holds no `## Round 63` section
+ after: `## Round 63: follow-ups of review-writer-isolated-worktree` then `- [ ] review-round-route-wording (after: review-writer-isolated-worktree) — review nits of review-writer-isolated-worktree (2026-12-07), none blocking: the `review-round` spec requirement says "one quoted heredoc to that same path, written unquoted", which reads as a contradiction (the delimiter is quoted, the redirection target is not); the test's `routeLine` repeats the production string, so a rewording needs two edits. Test: in `plugins/core/skills/review-change/scripts/review-round.test.mjs`, the route line is read from one shared constant.`
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Update `review-writers-other-worktree-heredoc.md`: the stage-3 writer prompt itself now says to write by a Bash heredoc when Write is refused (review-writer-isolated-worktree, 2026-12-07), so the `args.preamble` fallback sentence is no longer needed for the writers; keep it for the stage-1 reviewers and other agents.
- before: the note says to put the fallback sentence in `args.preamble` so the stage-3 writers carry it
+ after: the note says the stage-3 writer prompt carries the route itself; the preamble sentence stays for the other agents of the round
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
