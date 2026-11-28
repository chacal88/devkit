<!-- devkit-stage retro result=passed attempt=1 commit=d89e5f4c5c28175c2f76f34953158633f84e39fa -->
## Retro: loop-place-and-evidence-followups

1. Went wrong:
   - The AC-8 real run lost its first `claude -p` session to an expired login. Inside a tool's shell, `claude` is a shell function with an empty binary path, and a scratch folder does not match the path that selects the devkit config folder.
   - The proof run's own review found a real gap: the run rule ("a /devkit run writes no product code") had no test for `patch`, on either the readable or the unreadable path. The plan had listed tests for the readiness, several-changes and implementer rules, but not for the run rule, which the new write path reaches through the same `judge()`. The gap cost one more implementer hand-off before the real review.
   - Each `--own-files` gate selected the whole suite (about 20 minutes), because no entry of `scripts/test-map.json` covers the six reviewer agent files.
   - Both merges of the base conflicted in `review-round.test.mjs`, because the two sides had appended tests at the end of the file; a hand merge kept both sides.
2. Better next time:
   - Probe the login with the same `CLAUDE_CONFIG_DIR` and the same binary call as the real run.
   - When a change adds a new path into an existing rule set, the plan lists one test per rule that path reaches.
   - Map documents that no test reads to an empty selection only when a test really reads them; otherwise each gate pays for the whole suite.
3. Remember: a new path into an existing rule set needs one test per rule it reaches, not only the new rules.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `claude -p` in a tool's shell needs the real binary and the devkit config folder | environment | memory-only | user |
| 2 | A new write path into the guard needs a test for each rule it reaches, the run rule included | bug-class | memory-only | user |
| 3 | The reviewer agent files select the whole suite in `--own-files` | process-friction | followup | project |
| 4 | Two changes appending tests at the end of one test file conflict at every base merge | process-friction | memory-only | project |

## Proposed updates

### user memory (memory-only)
Inside a tool's Bash, call `command claude` with `CLAUDE_CONFIG_DIR` set by hand for a devkit `claude -p` run, and probe the login the same way.
- Answer: approved
- Applied: yes

### user memory (memory-only)
When a plan adds a new path into an existing rule set (a new writer the guard reads), its tasks name one test per rule that path reaches, the run rule included, not only the rules the change adds.
- Answer: approved
- Applied: yes

### `scripts/test-map.json` (process-friction)
Map the six reviewer agent files (`plugins/core/agents/*-reviewer.md`) to the test files that read them, so a change that edits them stops selecting the whole suite.
- before: no key for `plugins/core/agents/<name>-reviewer.md` (S7: the whole suite)
+ after: one key per reviewer agent file listing the fast test files that read it (such as `review-round.test.mjs`)
- Answer: rejected: a code change of its own, with its own gate; it goes to the coordinator as a roadmap follow-up

### user memory (memory-only)
Two changes appending tests at the end of one test file conflict at every base merge; resolve by keeping both blocks and closing the first one before the second.
- Answer: rejected: a nit; the hand merge already keeps both sides
