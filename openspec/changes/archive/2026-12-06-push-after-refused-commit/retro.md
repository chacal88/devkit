<!-- devkit-stage retro result=passed attempt=1 commit=ef7f420d5b258f116cbe23efa13b80f01280e763 -->
## Retro: push-after-refused-commit

1. Went wrong: (a) The selective gate (`node scripts/test-suite.mjs --own-files`) did not select `roadmap-board.test.mjs` for this change's own files, although the change's ADR amendment of ADR 0017 broke its T-21 line-order test; it surfaced only on the simulated train head, and the plan had to be revised and reapproved. (b) T14 of `refused-commit.test.mjs` pinned the flow page's closing citation as the slug form and went red only on the train head, where the join numbers the ADR and rewrites its citations; one train-head run (about 13 minutes) was spent to learn it. (c) The two declared limits stayed limits: a commit refused while the common git folder is not writable leaves no marker (the reply says `marker not written`), and an auto-merge that is already on is not turned off by the hold. (d) The Write tool refused the change worktree to the stage-3 writers of the review, and their files landed in the session's own worktree.
2. Better next time: map the ADR a change amends to the tests that read that ADR's line order; write a test that pins a citation of an unnumbered ADR to accept the slug form and the numbered form from the start; the review stage's writers need a plan of their own for a session isolated in another worktree.
3. Remember: a test that reads a document citing the change's own unnumbered ADR must hold both forms, because only the train head numbers it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The hold writes no marker when the common git folder is not writable | tooling | followup | project |
| 2 | The hold does not turn off an auto-merge that is already on | process-friction | followup | project |
| 3 | The selective gate did not select `roadmap-board.test.mjs` (T-21) for this change's own files | tooling | followup | project |
| 4 | T14 broke only on the train head, where the join numbers the ADR | bug-class | followup | project |
| 5 | Review-stage verdict writers' Write is refused for the change's worktree on an isolated session | process-friction | followup | project |
| 6 | The train pull request guard's verdict depends on the folder (coordinator's line) | tooling | followup | project |

## Proposed updates

The answers below were given by the coordinator session on 2026-12-06 under the owner's standing delegation (a message to this session, not typed by the owner); proposal 5 was approved with the coordinator's changed wording and name, and proposal 6 is a line the coordinator added.

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the marker-not-written limit.
- before: the Round 47 section does not exist
+ after: `- [ ] refused-marker-unwritable (after: push-after-refused-commit) — declared limit of push-after-refused-commit (2026-12-06): when the git common folder is not writable the commit agent answers `refused` with `marker not written`, and the loop's next `push` is not held; the hold is made to survive an unwritable folder, by a fact the loop reads that the agent can always leave.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the auto-merge limit.
- before: no line
+ after: `- [ ] refused-commit-auto-merge-on (after: push-after-refused-commit) — declared limit of push-after-refused-commit (2026-12-06): the hold stops the push, but an auto-merge already enabled on the branch's pull request still merges what the branch holds when it is next pushed; the hold turns that auto-merge off, or reports that it must be turned off.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the gate that did not select T-21.
- before: no line
+ after: `- [ ] test-map-adr-amendments (after: push-after-refused-commit) — found by push-after-refused-commit (2026-12-06): `node scripts/test-suite.mjs --own-files` did not select `plugins/openspec/hooks/roadmap-board.test.mjs` (T-21, the order of the `Amended by` lines of ADR 0017) for a change whose own files amend that ADR; it failed on the train head. Map an amended ADR to the tests that read its lines, in `scripts/test-map.json`, with a test that a change editing `docs/adr/0017-*.md` selects it.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the test that broke only on the train head.
- before: no line
+ after: `- [ ] unnumbered-adr-citation-tests (after: push-after-refused-commit) — found by push-after-refused-commit (2026-12-06): T14 of `refused-commit.test.mjs` held the citation `(ADR [push-after-refused-commit])` and went red only on the simulated train head, where the join numbers the ADR and rewrites its citations in documents. A test that reads a document citing the change's own unnumbered ADR holds the slug form and the numbered form; a suite test lists the tests that read such a citation and fails one that holds only the slug.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the review writers in an isolated worktree.
- before: no line
+ after: `- [ ] review-writer-isolated-worktree (after: push-after-refused-commit) — found by push-after-refused-commit (2026-12-06): on a session isolated in an app-made worktree, the Write tool of the stage-3 verdict writers is refused for the change's worktree and the files land in the session's own worktree. The plan of that change decides the fix.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Roadmap line from the coordinator for the train pull request guard.
- before: no line
+ after: `- [ ] train-pr-guard-several-changes (after: push-after-refused-commit) — found by the coordinator while delivering push-after-refused-commit (2026-12-06): with no live train claim and two active changes on main, both waiting for their archive, guard.mjs refuses the loop's own open-train-pr command run at the root checkout (several active OpenSpec changes), while the same command passes in the train's worktree; the verdict does not depend on the folder.`
- Answer: approved
- Applied: yes
