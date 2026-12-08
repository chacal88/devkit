<!-- devkit-stage retro result=passed attempt=1 commit=7545feecbbbd02d66cd678d43703327801827a7d -->
## Retro: plan-digests-numbering-lines

1. Went wrong: the finishing session was handed a worktree name (`-d5825d`) that held `main`, not the change, and found the real one (`.claude/worktrees/plan-digests-numbering-lines`) only by reading `git worktree list`. The first commit of the gate proofs, made before this session, kept home paths in `proof/gate-own.txt` (the output of `claude plugin validate`); they were redacted in the next commit, but the earlier commit stays in the public history. The merge of the base after the first gates staled them, so both selective gates ran again (about 25 minutes of suite time on a shared slot, plus about 25 minutes waiting for it).
2. Better next time: match a brief's worktree by branch and head with `git worktree list` before any write, and grep every proof file for `/home/` before its first commit, not after. Merge the base before the first gate that will be kept as evidence, so one run per gate part serves.
3. Remember: the numbering of a quoted record is no plan edit, so the approval and the readiness survive `assign-release` and the train's join (ADR 0040, decision 2).

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A brief's worktree name can name another worktree: check branch and head in `git worktree list` first | process-friction | memory-only | user |
| 2 | Grep proof files for home paths before the first commit; a later redaction does not clean the history | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
A coordinator brief may name a worktree that exists but holds another branch (the change's own worktree had a different suffix); match the branch and the head the brief gives against `git worktree list` before the first write.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Grep every proof file for `/home/` (a gate that ends with `claude plugin validate` prints the worktree path) before the first commit of it: a redaction in a later commit leaves the path in the public history.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
