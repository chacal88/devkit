<!-- devkit-stage retro result=passed attempt=1 commit=755a712643a865eedc06b8c4794b0db7ee1240ed -->
## Retro: lite-plan-approval-loose-ends-nits

1. Went wrong: the first gate run was piped through `tail -40`, so its `selected` lines were lost and a second start of the command had to be made only to list them; two proof files committed before the redaction pass carried a home path in stack traces.
2. Better next time: save the whole output of a gate run (or its `selected` and `suite:` lines) under `proof/`, and redact home paths in `proof/*.txt` before the first `git add`.
3. Remember: the by-plan reading of an approval is now the `kind` of `changeApproval`, not the presence of a `plan` key.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A gate run's output file keeps the `selected` and `suite:` lines, never a bare tail of the run | process-friction | memory-only | user |
| 2 | Red-run proof holds stack traces with the worktree path: redact `proof/*.txt` before the first `git add` | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
A gate run's output file keeps the `selected` and `suite:` lines, never a bare tail of the run; a second listing start costs a slot turn.
- Answer: approved
  - Memory-only: the coordinator keeps it in the coordinator memory, scope user; no file is written for it.
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Extend the memory `proof-grep-home-before-commit`: stack traces in red-run proof contain the worktree path, so run the redaction on `proof/*.txt` before the first `git add`, not after.
- Answer: approved
  - Memory-only: the coordinator keeps it in the coordinator memory, scope user; no file is written for it.
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
