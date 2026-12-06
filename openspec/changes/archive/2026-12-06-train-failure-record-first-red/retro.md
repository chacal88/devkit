<!-- devkit-stage retro result=passed attempt=1 commit=none -->
# Retro: train-failure-record-first-red

PR #343 reached `main` through train 71 (PR #350, 2026-12-06).

1. Went wrong: nothing blocked. The PR body lacked the `AC-<n>` ids and the evidence path, so the first train (70) did not board it; `next` named the step (`edit-pr-body`) and one body edit fixed it. The evidence agent's first file carried `(uncommitted changes)` on its `Commit:` line, which the checker read as stale; the verifier had to rewrite it, because only that agent may write `evidence.md`.
2. Better next time: write the PR body with the `AC-<n>` ids and the `evidence.md` path when the PR opens; commit the work before dispatching the verifier.
3. Remember: train 67's record, with its TAP file, was enough to name each failing test and its error without rebuilding the head; its one gap (79 `pass` lines before the failures) is the roadmap line `train-record-failures-first`.

## Proposed updates

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A roadmap line that reads a record is a docs-only change: no code, no map entry, and the own-files gates select no test file | process-friction | memory | user |

### user memory (memory-only)
A roadmap line that only reads a record and writes a proof is delivered as a docs-only change (proof file, roadmap tick, a follow-up line for each gap); its own-files gates select no test file, so plan the evidence rows as `pass: selected no test file (<n> own files)` and open the PR body with the `AC-<n>` ids and the evidence path.
- Answer: approved
Answered by the coordinator for the owner, delegated in `openspec/standing-answers.md` (Delegations, retro): `P1: approved.`
- Applied: yes
