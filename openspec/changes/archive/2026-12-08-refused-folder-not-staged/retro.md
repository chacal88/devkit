<!-- devkit-stage retro result=passed attempt=1 commit=14a2964c769c05786c7507f28f9b4f01e678bb45 -->
## Retro: refused-folder-not-staged

1. Went wrong: round 1 rejected the first rule (the index is read before the command runs, so a chained `git add -f <marker> && git commit`, `commit -a` and a pathspec commit passed); the plan had no list of the ways around the rule, so it was amended, approved again and both phases were redone under the slot. A grill answer also named "both language tables of the guard", which do not exist for refusals, and cost a planner round-trip. The first scratch run of seam S4 edited the wrong copy of a line that exists in two functions and passed.
2. Better next time: a plan that adds a guard predicate reading a command lists the ways around it (chained segments, flags such as `-a`, pathspecs, quoting) before approval; a mutation row names the function when its line exists twice; a grill answer that names a code mechanism is checked in the code first.
3. Remember: the marker rule lives in `stagedMarkerViolation` (`plugins/openspec/hooks/guard.mjs`) and judges a `git commit` by the index and by the command's own text; a variable, glob, `$(...)`, a partly quoted pathspec and `--no-pager`-style forms before the verb are declared limits.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A grill answer that names a table, helper or file is confirmed in the code, with its line, before it is recorded | process | none (coordinator memory) | user |
| 2 | A plan that adds a guard predicate reading a command lists the ways around the rule and covers each with a test or names it as a declared limit | process | doc sentence | project |
| 3 | When the mutated line exists in more than one function, the mutation row names the function and the test that must go red | process | doc sentence | project |
| 4 | The conductor ticks the last task the verifier cannot and redoes a defective scratch run under a short slot | process | none (coordinator memory) | user |

## Proposed updates

### rule for a grill answer that names a code mechanism (user memory)
Confirm the named table, helper or file in the code before recording the answer.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
  - Kept in the coordinator's memory, scope user; no file written

### sentence in `docs/conventions.md` (plan rule for a guard predicate)
A plan that adds a guard predicate reading a command lists the ways around the rule (chained segments, flags such as `-a`, pathspecs, quoting) and covers each with a test or names it as a declared limit.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### sentence in `docs/conventions.md` (mutation row)
When the mutated line exists in more than one function, the mutation row names the function and the test that must go red.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### rule for the evidence step (user memory)
The conductor ticks the last task the verifier cannot tick and redoes a defective scratch run under a short slot.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
  - Kept in the coordinator's memory, scope user; no file written
