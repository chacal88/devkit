<!-- devkit-stage retro result=passed attempt=1 commit=7545feecbbbd02d66cd678d43703327801827a7d -->
## Retro: nested-line-main-tests

1. Went wrong: `record-answer --gate grill` recorded the answer but left the `requirements` stage header at `result=pending`, so the loop stayed on "waiting for the owner" until the header was edited by hand to `result=passed` with the commit. The grill had been resolved from the project's files, with no open question. Separately, the delivery step `tag-release` asked for `v0.68.8` when a local tag already pointed at the merge commit and origin lacked it; the session only had to push it. A last small cost: a compound shell command that names git is refused in an isolated worktree, which took three attempts before the commands were split and the review scripts' JSON inputs were written with the Write tool.
2. Better next time: a grill resolved from the files closes the stage header through the loop, not by hand. The train creates the local release tag and the loop step publishes it, so a session checks `git rev-parse <tag>^{commit}` against the merge commit before it pushes. In an isolated worktree, run git one command at a time.
3. Remember: the fallback test of this change (`AC-3 T-2`) needs the real `/tmp` to be 12 bytes or fewer and fails loudly otherwise; the failure is intended, the same host would break the `suite-tmpdir-nested-root` tests.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The fallback test fails, not skips, on a host whose real `/tmp` is over 12 bytes | nit | none | project |
| 2 | `record-answer --gate grill` does not close the `requirements` stage header | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |
| 3 | The train creates the local release tag, the loop step publishes it | lesson | none | project |
| 4 | A compound shell command naming git is refused in an isolated worktree | lesson | none, a memory rule exists | project |

## Proposed updates

### `plugins/openspec/hooks/test-suite.test.mjs` (nit)
The fallback test (`nested-line-main-tests AC-3 T-2`) asserts that the real `/tmp` is 12 bytes or fewer and fails with that message elsewhere, where a skip would be gentler.
- before: the test asserts the precondition and fails on a host with a longer real `/tmp`.
+ after: unchanged.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (follow-up)
`record-answer --gate grill` of `change-loop.mjs` does not close the `requirements` stage header when the grill is resolved from the files; the same defect was seen by another change of train 90.
- before: `nested-line-main-tests` is `- [ ]` in Round 69 and the file ends with a later round.
+ after: `- [x]` on the Round 69 line, and a section `## Round 76: follow-ups of nested-line-main-tests` with `- [ ] grill-answer-closes-requirements-header (after: nested-line-main-tests) — found by the retro of nested-line-main-tests (2026-12-07): record-answer --gate grill records the answer but leaves the requirements stage header at result=pending when the grill is resolved from the project's files, so the loop stays on waiting-for-owner until the header is edited by hand; the fix closes the header from the answer; its tests: change-loop tests of record-answer, red when the header stays pending`.
- Answer: approved
- Applied: yes

### Lessons without a file change
The release tag the train creates locally is published by the `tag-release` step of the loop; and git commands are run one at a time in an isolated worktree (a memory rule exists).
- Answer: approved
- Applied: yes
