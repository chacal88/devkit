<!-- devkit-stage retro result=pending attempt=1 commit=none -->
## Retro: fixture-scripts-stdout-forms-tidy

1. Went wrong: the session that drove the change ran from a sibling worktree whose name differs from the change's worktree by a suffix, and that sibling sits at `origin/main`; a reviewer that read the sibling first saw an empty diff before it found the change worktree. The slot was released after the gate that ran before the review, so the coordinator read it as free; no test run was owed, so no cost followed.
2. Better next time: a reviewer brief names the change worktree and its HEAD sha, and says the sibling worktree holds no change; a session that releases its slot says what runs it still owes (review fixes re-run nothing when no finding is blocking).
3. Remember: a test-only change with a table-driven test proves itself with one scratch mutation per row (drop the form, run the one file, restore by copy), saved as extracted lines under `proof/`.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A reviewer brief names the change worktree and its HEAD sha, because the driving session's own worktree can sit at `origin/main` | process-friction | memory-only | project |
| 2 | Table-driven test proof: one scratch mutation per row, restore by copy, extracted lines under `proof/` | project-rule | memory-only | project |

## Proposed updates

None.
