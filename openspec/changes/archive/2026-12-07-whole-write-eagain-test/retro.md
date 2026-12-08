<!-- devkit-stage retro result=passed attempt=1 commit=7545feecbbbd02d66cd678d43703327801827a7d -->
## Retro: whole-write-eagain-test

1. Went wrong: the start brief's `open <id>` lacked `--script`, `--why` and the request on standard input, so `open` failed twice; `record-answer --gate grill` left the `requirements.md` header at `result=pending` and `next` stayed on the grill until the header was set to `passed` by hand; the guard refused `evidence.md` written by the main session and refused `git add -A` and compound git in the isolated worktree, which cost a few attempts.
2. Better next time: briefs of child sessions spell `open <id> --script devkit-lite --why small` with the request on standard input; the `pr-verifier` writes `evidence.md` after the gates and `proof/` are committed; git goes step by step with files named; gate proofs are trimmed to the `tier:`, `selected` and `suite:` lines.
3. Remember: both review nits that ask for behaviour the plan did not have go to a roadmap round: the rethrow of a non-`EAGAIN` error in the whole-write loop is pinned by no test, and the resume offset after a partial write is pinned by no test.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The rethrow branch and the partial-write offset of the whole-write loop have no test | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 2 | The `open` call of a child brief needs `--script`, `--why` and the request on standard input | process-friction | a note in the coordinator's briefs | session |
| 3 | `record-answer --gate grill` does not close the `requirements` header (the same defect is written up by the archive of `nested-line-main-tests`) | process-friction | lesson only, no second roadmap line | session |
| 4 | `evidence.md` by the `pr-verifier` after committed gates; git one step at a time | process-friction | a note in the coordinator's briefs | session |
| 5 | Gate proofs hold extracted lines only | process-friction | lesson only | session |

## Proposed updates

### `openspec/roadmaps/train.md` (follow-up)
The two test gaps found by the test-coverage review of `whole-write-eagain-test`, as one line of the next free round (73, after reading main at `7545feec`).
- before: the file ends with `## Round 72: follow-ups of train-head-orphan-registration` and its lines.
+ after: a section `## Round 73: follow-ups of whole-write-eagain-test` with one line, `fake-gh-rethrow-and-partial-write-test (after: fake-gh-merged-list-exit-test)`, a nit: no test pins the rethrow of a non-`EAGAIN` error of the whole-write loop, nor the resume offset after a partial write; its test: a preload that throws another error code is exited non-zero with that error and no loop, and a preload that returns half the bytes and then throws `EAGAIN` still gets the whole answer, each red when its branch is dropped.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
Proposals 2, 4 and 5 of the retro are notes in the coordinator's memory, and proposal 3 is a lesson that cites `nested-line-main-tests`; none changes a repository file.
- Answer: approved
- Applied: no (memory scope, no repository file)
