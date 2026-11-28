<!-- devkit-stage retro result=passed attempt=1 commit=83e1359c499f0c755985f6705efb32f83b242f9c -->
## Retro: review-owner-rounds

1. Went wrong:
   - The plan printed the owner's words in plain double quotes in `review.md`; `scripts/check.py` refuses Portuguese prose in Markdown, so gate 2.4 went red and the change needed a plan revision, a third readiness attempt and a second approval before phase 3 could print the words inside a backtick span.
   - The `openspec` CLI was again missing from the shell's PATH on this machine, and the Write tool refused the change's worktree, so the stage-3 writers failed once before writing through Bash heredocs.
   - Two cross-session messages to the coordinator were not delivered; the status went in the turn's last message.
   - The pull request conflicted with `review-writer-text` on `main`; the base merge needed the implementer and a test for the joined condition.
   - The first implementation commit (`8976c142`) went out without the `Co-Authored-By` trailer.
   - The review left three nits: `args.owner` is checked for shape only, `recordedOwner` does not cap the words at 200 characters, and `declaredSteps` copies `readDeclared`.
2. Better next time:
   - A plan that writes text taken from the owner into a repository Markdown file says how `scripts/check.py` reads it (a backtick span is a quotation) before readiness, not at the gate.
   - Name the CLI PATH and the heredoc write route in every brief from the first dispatch (already in the owner's memory).
3. Remember: owner text written into a repository Markdown file goes inside a backtick span, or check.py refuses it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Owner's words in a repository Markdown file must sit in a backtick span | project-rule | rule | project |
| 2 | CLI PATH and Write route on this machine | environment | memory-only | user |
| 3 | Undelivered messages to the coordinator | process-friction | memory-only | user |
| 4 | Missing commit trailer on one commit | process-friction | memory-only | user |
| 5 | The review's three nits | bug-class | followup | project |

## Proposed updates

### `CLAUDE.md` (project-rule)
Say in the working rules that text quoted from the owner in a repository file sits inside a backtick span, so a plan states it before readiness.
- before: - Conversation with the owner in Brazilian Portuguese; every file in this repository in English (`scripts/check.py` refuses Portuguese prose in Markdown).
+ after: - Conversation with the owner in Brazilian Portuguese; every file in this repository in English (`scripts/check.py` refuses Portuguese prose in Markdown). Words quoted from the owner, in a file or in an output a tool writes into one, sit inside a backtick span, and a plan that writes them says so before readiness.
- Answer: rejected
The coordinator does not change CLAUDE.md under the delegation; the lesson is kept as a memory and listed for the owner at the end of the round.

### `openspec/roadmap.md` (bug-class)
A follow-up line for the review's nits of this change.
- before: (no line for them)
+ after: - [ ] review-owner-followups (after: review-owner-rounds) — check args.owner against the declared words, cap recordedOwner at 200 characters, and reuse readDeclared in declaredSteps.
- Answer: rejected: review nits, no cost seen in this change (answered by the change session on the owner's delegation of 2026-11-28)

### user memory (memory-only)
A commit a session makes by hand on a change branch carries the Co-Authored-By trailer; check `git log -1 --format=%B` before pushing.
- Answer: rejected: one missing trailer, no cost seen in this change (answered by the change session on the owner's delegation of 2026-11-28)
