<!-- devkit-stage retro result=passed attempt=1 commit=ae5b1b0a435e009fcd80e56e9550263ba8d0f970 -->
## Retro: train-record-failures-first

1. Went wrong: the plan's check for task 2.1 expected only the `train-head.test.mjs` H11 test among the hits of a grep for "80 lines", while the change's own new test names matched it too; the only important review finding was that no test pinned the `^` anchor of `PASS_LINE`, which cost a second slot and a second review round; the gate row of `tasks.md` joined its parts with `&&`, so `deliver-check` found no row for the literal part until the verifier split it.
2. Better next time: a regex or predicate guard gets a test line that fails without its anchor, proven by removing the anchor once; a grep check names or excludes the change's own new test names; a gate row names each `&&` part as its own literal command line.
3. Remember: the filter sits in `tailOf`, the only caller of which is `runSuite`, so the record section, the `failure` field and the `depart --update` reply share one tail.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A guard's anchor or boundary needs a test line that fails without it | rule | one line in `docs/conventions.md` | project |
| 2 | A grep check of a plan must name or exclude the change's own new test names | process-friction | one line of a new round in `openspec/roadmaps/train.md` | project |
| 3 | A gate row of `tasks.md` names each `&&` part as its own literal command line | process-friction | the same line as 2 | project |
| 4 | Memory notes: mutation-proof the anchor of a new regex guard; own new test names can match a plan's grep check | process-friction | notes in the session's memory | session |

## Proposed updates

### `docs/conventions.md` (rule)
One bullet at the end of the list: a regex or predicate guard gets a test line that fails when its anchor or boundary is lost, proven once by removing the anchor on a scratch edit.
- Scope: not `CLAUDE.md`, which stays a map; the coordinator approved it as a line of the conventions page.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (follow-up)
One line, `planner-grep-checks-and-gate-rows`, of the next free round (81, after reading main at `ae5b1b0a`): a grep check names or excludes the change's own new test names, and a gate row names each `&&` part as its own literal command line.
- Scope: the planner brief is product code, so the edit is its own change.
- Answer: approved
- Applied: yes

### Brief notes (memory)
Proposal 4 is two notes in the session's memory; no repository file changes.
- Answer: approved
- Applied: no (memory scope, no repository file)
