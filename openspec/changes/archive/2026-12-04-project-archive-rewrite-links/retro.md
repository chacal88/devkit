<!-- devkit-stage retro result=passed attempt=1 commit=cfd408f03379f13616a1ed785bced2bb41987da2 -->
## Retro: project-archive-rewrite-links

1. Went wrong: the body of the pre-review commit `c78fc4fe` described a different change (release
   notes, ADR citations, a refusal that does not exist) and its type was `feat` for a fix: the
   `commit` hand-off gave only paths, and `devkit-core:commit-and-pr` wrote the message from the
   change id although its file says to derive it from the diff and `proposal.md`. History kept it (no
   amend). Also: the session's worktree was not the change's, so the Write tool refused the change
   folder; the stage-3 review brief did not name the heredoc route, one writer used it, the other
   refused and was run again.
2. Better next time: the commit agent reads the staged diff and `proposal.md` before it writes a
   message; the conductor puts the heredoc sentence in the review round's `preamble`, so every job of
   the round carries it.
3. Remember: a commit message written from a change's name is a guess; read the diff first.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The commit agent must read the diff and the proposal before writing a message | bug-class | followup | project |
| 2 | A review round run from another worktree needs the write fallback in its preamble | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Make the commit step read the diff and the proposal before any message, as a roadmap line; the answer
moved it there from an edit of the pack file `plugins/core/agents/commit-and-pr.md`.
- before: no line for it in the section `## Round 33: follow-ups of adr-0039-number-line`
+ after: - [ ] commit-message-from-diff (after: project-archive-rewrite-links) — found by project-archive-rewrite-links' commit `c78fc4fe` (2026-12-04): `devkit-core:commit-and-pr` wrote the body of a pre-review commit from the change id, describing release notes and ADR citations the change never touched. The commit step reads `git diff --cached` and the change's `proposal.md` before writing the message, never from the change id.

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04. Approved in substance, applied as that roadmap line, not as an edit in the archive pull request.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A /devkit change conducted from another worktree puts the Bash heredoc fallback for the change folder in the review round's `preamble`, so the stage-3 writers carry it.

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04.
- Answer: approved
- Applied: yes
