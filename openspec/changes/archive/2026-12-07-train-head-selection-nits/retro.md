<!-- devkit-stage retro result=passed attempt=1 commit=6274bfa30cfdfc323a5adae57727ae52f180a4d9 -->
## Retro: train-head-selection-nits

1. Went wrong: the first PR failed `devkit-reviews` (evidence and the code-quality verdict were behind the test-only H3 fix of review round 1) and lacked a release note and the acceptance-criteria ids in its body, which `deliver-check <id>` reports before a PR opens and which cost two extra pushes. The review writers could not write `reviews/spec-reviewer.md` into the change worktree from a session isolated to another worktree: three spec writers were refused and the guard refused a copy, until the owner allowed shell writes by the reviewer agents; that took about ten messages. A merge of the base split three `delivery-train-*` tests out and made the new map pin (T-2) red at once, which is the pin working.
2. Better next time: run `node plugins/openspec/hooks/deliver-check.mjs <id>` locally after the last commit and before opening the PR, and write `release.md` and the AC ids in the body then; refresh evidence and the stale reviews in one pass after any fix to a test file. Put the owner's shell-write allowance in the first prompt of a review writer when the session is isolated to another worktree.
3. Remember: a superset pin on the test map (a key must hold what its caller's key holds) catches the next split of a test file without anyone remembering it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Run `deliver-check <id>` before opening the PR; a lite change on a pack needs `release.md` and the AC ids in the body | process-friction | memory-only | user |
| 2 | In a session isolated to another worktree, a review writer cannot write `reviews/<r>.md` into the change worktree; only the owner's own word allows its shell write, and the main session never copies the file | tooling | memory-only | user |

## Proposed updates

### user memory (memory-only)
Before opening a change's PR, run `node plugins/openspec/hooks/deliver-check.mjs <id>`: a change on a pack needs `release.md`, the body needs the AC ids, and a test-only fix after a review stales the evidence and the code-quality verdict.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
A review writer launched from a session isolated to another worktree is refused by Write; put the owner's own words allowing its shell write in the writer's first prompt (it refuses a peer's mid-run instruction), and never copy a verdict file from the main session: the guard refuses it.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
