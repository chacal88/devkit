<!-- devkit-stage retro result=passed attempt=1 commit=bc03c9b4ddf613484a0f1b635f03f391a60b9320 -->
## Retro: test-map-adr-amendments

1. Went wrong: the planner left an absolute home path in `tasks.md`, which the public-repo rule forbids; removing it changed the plan hash, so the loop asked for approval a second time. Compound git commands were refused in the isolated worktree, and `--test-name-pattern` did not narrow a single-file run (the whole file ran).
2. Better next time: a home path in any file under `openspec/changes/` is refused by a checker before readiness, not found after approval; git runs one command at a time with files named.
3. Remember: the map gap was one document key. Other documents that tests read are still unmapped, so an edit of one of them selects no test (rule S6); a test of the map should list every `docs/**/*.md` path a test reads.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A home path in a change's files passes readiness and costs a second approval | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 2 | Documents that tests read can be missing from `scripts/test-map.json` | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 3 | Compound git refused in the isolated worktree | process-friction | lesson only, already in the coordinator's memory | session |

## Proposed updates

### `openspec/roadmaps/train.md` (follow-up)
A checker for a home path in a change's files, as one line of the next free round (79, after reading main at `bc03c9b4`).
- before: the file ends with `## Round 73: follow-ups of whole-write-eagain-test` and its lines.
+ after: a section `## Round 79: follow-ups of test-map-adr-amendments` with the line `check-py-home-path-in-changes (after: test-map-adr-amendments)`: `scripts/check.py` refuses a home path in any file under `openspec/changes/`; its test: a file there that holds a home path fails the check, red when the rule is removed.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (follow-up)
A test of the test map, as the second line of the same round.
- before: the round 79 section holds one line.
+ after: the section also holds `test-map-document-keys (after: test-map-adr-amendments)`: every `docs/**/*.md` path a test reads is a key in `scripts/test-map.json` or is listed as deliberately left out; its test: a document read by a test and absent from both is reported, red when the rule is removed.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
Proposal 3 is a lesson already held in the coordinator's memory; it changes no repository file.
- Answer: approved
- Applied: no (memory scope, no repository file)
