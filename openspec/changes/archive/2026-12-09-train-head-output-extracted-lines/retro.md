<!-- devkit-stage retro result=passed attempt=1 commit=2bd4ce7f2bbd4e6c3f1e1a429a61cd03a3542236 -->
## Retro: train-head-output-extracted-lines

1. Went wrong: round 1 of the review rejected the change for a stale `fix-train-head` sentence that pointed at the `--output` file for a failure detail the file no longer held; a fix of a nit in round 2 (a word boundary on `KEPT_LINE`) narrowed what the spec words as "lines that start with", which made the spec reviewer reject round 2 and cost an owner's word for a third round. The revert of that nit fix then made the review stale, so the loop restarted the review at round 1 with all four reviewers (the `declare` for round 3 was refused as "not waiting for your decision").
2. Better next time: before fixing a nit, read the spec scenario that words the behaviour; when the nit's fix changes what the scenario says, leave the nit or go to the plan first. A sentence a change rewrites in one place is searched for in the briefs the loop hands to agents (`change-loop.mjs`, `ship-change/SKILL.md`) and the pins that test them, in the same commit.
3. Remember: a reviewer's optional nit is not worth a round when its fix touches a literal the spec states.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A nit fix that narrows behaviour a spec words costs a review round | process-friction | remember | user memory |

## Proposed updates

### user memory (memory-only)
A review nit whose fix would narrow or widen behaviour a spec scenario words (a regex, a boundary, a "starts with") is left as a nit, or goes to the plan first: the fix in code alone made round 2 fail and needed an owner's word for round 3.
- Answer: approved
