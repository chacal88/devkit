# Real run of the `agents` path (task 1.4)

Run from a session isolated in its own app-made worktree, on this worktree's own
`plugins/core/skills/review-change/scripts/review-round.mjs outcomes` (head `c1b799c3`, stage-3 prompts
carry the heredoc route line). Each job's `prompt` was sent unchanged with the Agent tool to its
`agentType`. Bench: `code-quality-reviewer` approved, `test-coverage-reviewer` rejected (one important
finding), round 1. `check-file` ran on each named path.

| Case | Target / preamble | Writer | Tool the writer used | check-file | Verdict file outside the named path |
| --- | --- | --- | --- | --- | --- |
| A | scratch worktree outside the session's own, `preamble: ''` | code-quality-reviewer | Write (the host did not refuse the path) | exit 0 `{"ok":true}` | none |
| A | same | test-coverage-reviewer | Write (the host did not refuse the path) | exit 0 `{"ok":true}` | none |
| B | inside the session's own worktree, non-empty preamble | code-quality-reviewer | Write (not refused) | exit 0 `{"ok":true}` | none |
| B | same | test-coverage-reviewer | Write (not refused) | exit 0 `{"ok":true}` | none |

Honest limit: in these runs the host did not refuse the Write tool in case A, so the heredoc fallback
itself was not exercised by a refusal here (declared risk of tasks.md). The prompt line is proven byte for
byte on both paths by the AC-2 test (`proof/green.txt`), and the Bash-heredoc route writing at the named
path is shown by the review of `push-after-refused-commit`. `git status --short -uall` of the session's
own worktree after the run showed only the two case B files at their named paths
(`openspec/changes/rw-scratch-b/reviews/*.md`); the change worktree showed nothing new.
The scratch worktree and `rw-scratch-b` are removed after the run.
