<!-- devkit-stage retro result=passed attempt=1 commit=39edbf3a89720d4e1a8c58d28a7c96fb91d19874 -->
## Retro: refused-marker-bare-repo-test

1. Went wrong: nothing blocked the change; two small costs. The plan said no task is ticked in `tasks.md` after the approval, but the loop reads its ticks there and kept asking for phase 1 until they were made (a tick did not stale the approval); and the first gate rows of `evidence.md` put `env TMPDIR=...` and `--concurrency=3` inside the command cell, so item 1 of `deliver-check` found no passing row until the cell held the literal command of `tasks.md`.
2. Better next time: the planner's `tasks.md` preamble says that ticks are the only edit allowed after the approval, and the conventions say that the command cell of a gate row is the literal command between backticks, the `env` prefix and the flags going in the result column.
3. Remember: a test-only change with one product edit ran red on the base, green after, and red again with the old call put back, on the fake and on real git, in one background script under one slot; the bare-repository case is pinned by T1 and the no-repository case by T2.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The planner's `tasks.md` preamble says the file is not edited after the approval, but the loop reads its ticks there | process-friction | roadmap line | project |
| 2 | The command cell of a gate row must be the literal command of `tasks.md`; the env prefix and the flags go in the result column | process-friction | docs sentence | project |
| 3 | The machine's `/tmp` can be out of quota; a scratch check goes under the session scratchpad | memory | coordinator memory | user |
| 4 | Red, fix, green, old-call red and the phase gate in one background script under one slot grant | confirmed-practice | none | project |

## Proposed updates

### `openspec/roadmaps/train.md` (process-friction)
A roadmap line `planner-preamble-ticks-only-edit (after: refused-marker-bare-repo-test)` under a new section `## Round 99: follow-ups of refused-marker-bare-repo-test`: the planner's `tasks.md` preamble says that ticks are the only edit allowed after the approval.
- before: (no line)
+ after: `- [ ] planner-preamble-ticks-only-edit (after: refused-marker-bare-repo-test)`
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### `docs/conventions.md` (process-friction)
One sentence next to the evidence rules: the command cell of a gate row is the literal command between backticks in `tasks.md`; the `env` prefix and the flags go in the result column.
- before: (no sentence)
+ after: a bullet in the evidence rules of `docs/conventions.md` saying so
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
The machine's `/tmp` can be out of disk quota (`git init` failed there): a scratch check goes under the session scratchpad.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
