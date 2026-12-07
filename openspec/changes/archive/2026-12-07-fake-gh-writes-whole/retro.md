<!-- devkit-stage retro result=passed attempt=1 commit=f02d154b98ea1079b3040858b37cb81c1439167a -->
## Retro: fake-gh-writes-whole

1. Went wrong: the plan said the new T-3 and T-4 would be green on Linux because "a Linux pipe drains"; nobody ran the test at the base before the plan was approved, and the first red run showed T-3 red on the Avell (the node fake `gh` handed over 146176 of 204800 bytes). The plan text, a task check and the evidence needed a correction and a second plan approval. The `1.1 red` evidence row, written as `fail as intended`, was read by `deliver-check` as an open defect for AC-1 to AC-4 and sent the loop to `fix-defect` until the row was reworded as `pass: ... red as planned`.
2. Better next time: a plan that states a test's color at the base runs the test there first (one run of the test file alone, saved), and a red run of the TDD red half is written as a `pass` row that says "red on the base as the plan expects", with the measured numbers kept in the result.
3. Remember: the three review nits that ask for behaviour the plan did not have go to a roadmap round, not into this change: the `EAGAIN` retry of the whole-write loop is exercised by no test on Linux, the exit code of the merged-list answer of the node fake `gh` is pinned by no test, and T-1 matches only the literal `process.stdout.write`.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A plan states a test's color at the base only after running it there; a red-half evidence row is `pass: ... red as planned` | process-friction | one line of context in `openspec/config.yaml` | project |
| 2 | Three test gaps of the whole-write helper found by the review | follow-up | three lines of a new round in `openspec/roadmaps/train.md` | project |

## Proposed updates

### `openspec/config.yaml` (process-friction)
A plan that says a new test is red or green at the base must have run it there; a red-half evidence row reads as a pass, or `deliver-check` counts it as an open defect.
- before: `  Base renames: After a merge of the base that renames or splits a file ...` is the last rule before `Conventions:`, and no rule says when a plan may state a test's color at the base.
+ after: a new line `  Red at the base: A plan that states a test is red or green at the base has run that test file alone at the base, output saved under proof/; an evidence row of that red run reads "pass: red on the base as the plan expects" with the measured numbers, never "fail", which deliver-check counts as an open defect.` is added right before `  Conventions:`.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (follow-up)
Three nits of the review round of `fake-gh-writes-whole` that ask for a behaviour the plan lacked, as new lines of the next free round (65, after reading main at `f02d154b`).
- before: the file ends with `## Round 63: follow-ups of review-writer-isolated-worktree` and its line.
+ after: a section `## Round 65: follow-ups of fake-gh-writes-whole` with three lines, each `- [ ] <id> (after: fake-gh-writes-whole) — found by the test-coverage and code-quality reviews of fake-gh-writes-whole (2026-12-07), a nit: ...`: `whole-write-eagain-test` (a test that makes `writeSync` throw `EAGAIN` once and checks the answer still arrives whole; test: that case red when the retry is removed), `fake-gh-merged-list-exit-test` (a test pinning the exit code of the merged-list answer of the node fake `gh`, `fx.exit` with an array stdout; test: red when `fx.exit` is dropped), `fixture-scripts-answer-forms` (T-1 also flags `console.log(` and `process.stdout.end(` next to an exit; test: red on a scratch script with `console.log` then `process.exit`).
- Answer: approved
- Applied: yes
