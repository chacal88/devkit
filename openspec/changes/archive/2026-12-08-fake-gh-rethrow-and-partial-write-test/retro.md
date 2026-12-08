<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: fake-gh-rethrow-and-partial-write-test

1. Went wrong: the stage-3 writers of two reviewers, dispatched from a session in another worktree, were refused by the Write tool on the change worktree's path; they refused a shell heredoc on a permission I relayed, and one of them wrote its verdict into the session's own worktree instead. Two writers were dispatched again with the owner's rule quoted in their first prompt, and the stray copy was removed.
2. Better next time: when a session works from another worktree, every stage-3 writer's first prompt quotes the owner's shell-write words from the brief verbatim and names the one path it may write, and says to write nowhere else. The main session cannot write evidence.md either (the guard allows only the pr-verifier agent): hand that agent the proof files and the slot results, and tell it to run no suite.
3. Remember: the coordinator-side nit of the test-coverage review (a claim that requirements.md described another change) was a stale read and needed no roadmap line.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Quote the owner's shell-write words and the one allowed path in every stage-3 writer's first prompt | process-friction | memory-only | user |
| 2 | evidence.md is written only by the pr-verifier agent: give it the proof files, no suite | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
A stage-3 review writer started from a session in another worktree gets the owner's shell-write words quoted verbatim in its first prompt and the one path it may write; a relayed permission is refused and the Write tool refusal can end in a copy in the session's own worktree.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
evidence.md is written only by the pr-verifier agent, not by the main session, even through the shell: dispatch it with the proof files named and a no-suite instruction.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
