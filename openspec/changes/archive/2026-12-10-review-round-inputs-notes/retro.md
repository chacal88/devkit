# Retro: review-round-inputs-notes

PR 556 merged through train 116 (tag v0.70.13). The change ran in one pass on the plan the coordinator approved: five tests (one green at the base), a red run of 4 failing tests, four mutations, a scratch CLI run with six cases, the `--own-files` gate green (11 files, 1020 tests) and review round 1 approved 2/2 with no verification stage. The round ran on the worktree's own `review-round.mjs`, and its `inputs` call was the first to be able to carry a note; the round had none.

## What went wrong

- The plan's mutation row for the `[]` default said "the `[]` default dropped" without the replacement text. The first run replaced `notes ?? []` by `[]`, which is a different mutation (T-A went red, not T-B); the plan's expected failures came out only after the run was redone with `notes: notes`.
- The plan asked for the failing assertion's case (`[""]`, `["  "]`) in two mutation proofs, but the extracted proof lines hold test names and the `suite:` line only; the evidence row had to say "case not shown" and the code-quality reviewer wrote a nit for it.
- The first planner agent was started before the session entered the change's worktree, and the hook refused its writes: the four plan files were written to the scratchpad and copied by hand.

## What to do better

- Word a mutation row of a plan by its literal replacement text, and ask of the proof only what the extracted lines carry.
- Enter the change's worktree before starting the planner (already a memory note; the plan stage is the first agent that writes there).

## Proposed updates

### docs/conventions.md (convention)

- Before: the Tests section says a mutation row names the function and the test that must go red when the mutated line exists in more than one function.
- After: a line: a mutation row of a plan names the literal replacement text of the scratch edit, and states its expected result only in what the extracted proof lines carry (test names and the `suite:` line), never the case inside an assertion.
- Answer: approved
- Applied: yes
