<!-- devkit-stage retro result=passed attempt=1 commit=cdf89ab9acdb3a51ab58a13f66ccac28cc3968e8 -->
## Retro: train-record-body-bound

1. Went wrong: (a) The plan first read the request as a record-wide budget for the name lists, which amends ADR 0047 decision 5 and the delivery-train spec; the planner escalated, and the coordinator chose to keep the 4,000-character limits and bound only the body handed to `gh`, so the plan was redone. (b) `devkit-lite` has no approval step, so the coordinator's delegated approval is recorded only in `evidence.md`. (c) `deliver-check` required the full `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` row although the plan narrowed it to one file, so the gate was run in full afterwards (evidence attempt 2). (d) Reviewers' `Write` was refused in the change's worktree and three refused a Bash heredoc, so the verdicts were written from the session's own worktree. (e) The change's own new test failed in the train's whole-suite run on a Mac (train 72, concurrency 10): the fake `gh` of `test-fixtures.mjs` answered the contents of a record past 65,536 characters with `process.stdout.write` followed at once by `process.exit`, and a Mac pipe takes 64 KiB, so `next` read the record as unreadable. The test passed on Linux in three local runs; the PR was left red and needed a second round (fix, three gates, a stale-only review).
2. Better next time: a test whose fixture answers or writes past 64 KiB through a child process's pipe is checked for write-then-exit in the fixture, because a Linux pipe drains and the same code truncates on a Mac; a plan that adds a record or body past that size names the fixture path that carries it. A plan whose gate the delivery checker reads as a full gate row keeps the full row, not a narrowed one.
3. Remember: a fake that prints a large answer writes it whole before it exits (`fs.writeSync` in a loop), never `process.stdout.write(...); process.exit(...)`.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A fake `gh` that writes a large answer and exits at once is cut at a Mac pipe's 64 KiB, and no Linux run shows it | bug-class | followup | project |
| 2 | The record's name lists keep their per-owner limit of 4,000 characters; only the body handed to `gh` is bounded, so a record-wide budget for the lists is still open | doc-gap | followup | project |
| 3 | `devkit-lite` has no approval step, so a delegated plan approval has no loop record | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line so the other write-then-exit paths of the fake `gh` and the fake `claude` of `test-fixtures.mjs` write whole too.
- before: no line for it
+ after: ## Round 59: follow-ups of train-record-body-bound
+ - [ ] fake-gh-writes-whole (after: train-record-body-bound) — found by train-record-body-bound (2026-12-06): the simulated `gh` of `test-fixtures.mjs` wrote its contents answer with `process.stdout.write` and `process.exit` in one line, which a Mac pipe cut at 64 KiB (train 72); the same pattern stays in the plain fake `gh` (the `pr view`, merged-list and fixture answers) and the fake `claude`, with small answers today; give them one whole-write helper; its test: no fixture script of `test-fixtures.mjs` writes and exits in one line

Answered by the coordinator's session, delegated to it by `openspec/standing-answers.md`, 2026-12-06.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for the record-wide budget the first reading asked for, which the owner may take or drop.
- before: no line for it
+ after: - [ ] train-record-list-budget (after: train-record-body-bound) — found by train-record-body-bound (2026-12-06): ADR 0047 decision 5 bounds each name list to 4,000 characters per owner, so a record with many leavers still grows without a record-wide limit, and only the body handed to `gh` is cut; if a single budget for all the lists is wanted, it amends decision 5 and the delivery-train spec; its test: a record of ten leavers stays under one stated number of characters with every owner still named

Answered by the coordinator's session, delegated to it by `openspec/standing-answers.md`, 2026-12-06.
- Answer: approved
- Applied: yes
