<!-- devkit-stage retro result=passed attempt=1 commit=ae7a7fb263ad3a174dc88a46fa8a60f4dd636f9a -->
## Retro: fake-gh-merged-list-exit-test

1. Went wrong: the worktree the app made for the session was behind `origin/main`, so `open` read an old `flow.json` and refused (`version 3 ... reads up to 2`); a fast-forward fixed it. Later `evidence.md` went stale because the commit that ticked task 1.1 moved HEAD after the header `commit=` was written, and the verifier had to correct the header.
2. Better next time: the coordinator's standard brief tells a child to fetch and fast-forward the app worktree to `origin/main` before `open`; tick every task of `tasks.md` before writing `evidence.md`, so its commit line does not age.
3. Remember: the code-quality nit (the new test runs `gh-node.cjs` directly and does not cover the bash `gh` wrapper) needs no roadmap line: the line's invariant is the node script's.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A child of a coordinated change syncs the app worktree with `origin/main` before `open` | process-friction | memory-only | user |
| 2 | Tick every task before writing `evidence.md` so its commit line does not go stale | process-friction | memory-only | user |

## Proposed updates

### user memory (memory-only)
Before `change-loop.mjs open`, a session started in an app-made worktree runs `git fetch origin` and `git merge --ff-only origin/main`: an old worktree carries an old `flow.json` that the loop refuses; the coordinator's standard brief says so.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Tick every task of `tasks.md` (the conductor's 1.1 included) before `evidence.md` is written: a later tick commit moves HEAD and the evidence header `commit=` reads as stale.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
