<!-- devkit-stage retro result=passed attempt=1 commit=1f3414376660fe6015826ff9f41cdf277bf640a1 -->
## Retro: check-py-anchor-last-line

1. Went wrong: the plan stage ran before the session entered the change's worktree, so the change-planner agent could not write there (the Write hook refuses another worktree) and its drafts had to be copied in by hand; the first planner was also lost to an app restart, and a merge of `main` before the review staled the evidence and cost a second `--own-files` gate (6 minutes).
2. Better next time: enter the change's worktree right after `open`, before any writer agent runs; hold the evidence gate until the coordinator says the train ahead landed, then merge `main` once; pin every variant a guard names (the blank-lines-only tail) in the same test.
3. Remember: a compound command naming `DEVKIT_SUITE_GIT=real` is refused in an isolated worktree as compound git; run it as a single `env ...` command with its own redirect.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The guard also fires for an anchor followed only by blank lines, and no test pins that shape | regression-gate | roadmap follow-up line | roadmap |
| 2 | Writer agents need the change's worktree entered first | process-friction | memory | memory |
| 3 | `DEVKIT_SUITE_GIT=real` in a compound command is refused as compound git | process-friction | memory | memory |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (regression-gate)
Add a follow-up round with one line for the review nit.
- before: no line names the untested blank-lines-only tail of the `locateChange` anchor.
+ after: `## Round 64: follow-ups of check-py-anchor-last-line` with `- [ ] check-py-anchor-blank-tail-test (after: check-py-anchor-last-line) — review nit of check-py-anchor-last-line (2026-12-07): add a third edit to the loop of the anchor test in plugins/openspec/hooks/guard.test.mjs, the cut text plus two line breaks, to pin the named problem for an anchor followed only by blank lines.`
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Update the note enter-change-worktree-after-open: enter the change's worktree before the first writer agent (change-planner, tdd-implementer, pr-verifier, reviewers), not only before the first write of the conductor.
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
New note: in a worktree-isolated session a compound shell command that names `DEVKIT_SUITE_GIT=real` is refused as compound git; run the suite as one `env DEVKIT_SUITE_GIT=real TMPDIR=... node scripts/test-suite.mjs ...` command with a plain redirect, and append the exit code in a second command.
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
