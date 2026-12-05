<!-- devkit-stage retro result=passed attempt=1 commit=ecb7760ac24c65b0b343c44818d44d7450ff4711 -->
## Retro: train-ci-citation-allowlist

1. Went wrong: the first plan covered only part of what the join writes, so review round 1 found two refused shapes (a file outside the change folders that also carries an earlier record's rewrite, and the renamed record itself) and one test that could not fail. A condition added during implementation beyond the design (the renamed record keeps the other records and drops only its own number's namesake) had no design statement and no test per side, which cost a failed readiness, a failed round 2 and an extra round the owner had to authorize. A plan sentence that named the merge base commit forced a new readiness and approval after a base merge.
2. Better next time: a checker that mirrors a writer starts from the list of the writer's write passes, with one scenario per pass; a condition the implementer adds goes back to the design with a test for each side before the next gate; a plan names no base commit that a later merge moves.
3. Remember: when a checker mirrors a writer, enumerate every write pass of the writer before planning.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The line rule refuses a line the join writes when an earlier record's file path is quoted but never cited as a slug citation | bug-class | followup | project |
| 2 | A checker mirroring a writer enumerates every write pass of the writer; a condition added in implementation gets a design statement and a test per side | process-friction | doc-update | project |
| 3 | The branch rules still read a file that already quoted its record's number through the whole-file mask | bug-class | followup | project |
| 4 | The train loop's git commands that point at another folder are refused by the app's worktree isolation guard | tooling | followup | project |

## Proposed updates


### `openspec/roadmaps/train.md` (bug-class)
Follow-up of the open code-quality nit F5 (with F6, same function, and the spec review's wording notes).
- before: no line for it.
+ after: a new section `## Round 34: follow-ups of train-ci-citation-allowlist` with `- [ ] train-citation-either-rewrite (after: train-ci-citation-allowlist) — found by the code-quality review (2026-12-04): outside the change folders the train's line rule applies the rewrite of every record numbered before the commit to each changed line, while the join rewrites only foreign slugs cited as slug citations, so a line that also quotes an earlier record's file path is refused. Accept a changed line equal to either rewrite, build the earlier records only when a path needs them, and align the spec wording the spec review noted, with a test.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (bug-class)
Record the gap the plan left to a later change.
- before: no line for it.
+ after: in the same section, `- [ ] branch-numbering-line-rule (after: train-ci-citation-allowlist) — found by the adr review (2026-12-04): the branch's own rules (the assign-release step on a change with no train, and the staleness of its evidence, reviews, approval and readiness) still read a file that already quoted its record's number through the whole-file mask, so such a numbering reads as an edit there. Judge those files line by line as the train's check does, with a test.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (tooling)
Record the friction between the train loop and the app's worktree isolation guard.
- before: no line for it.
+ after: in the same section, `- [ ] train-loop-worktree-guard (after: train-ci-citation-allowlist) — found by the session of train 41 (2026-12-04): in a session isolated to its worktree the app refuses the train loop's git commands that point at another folder (the push of the train branch and the removal of its worktree and branch), so they were run by hand in another form. Have the loop print commands that run from the session's own worktree, with a test.`
- Answer: approved
- Applied: yes

### `CONTRIBUTING.md` (process-friction)
One rule for changes to a checker that mirrors a writer, under "How changes are made here".
- before: nothing about checkers that judge what a script writes.
+ after: "A change to a checker that judges what a script writes lists in its design every write pass of that script, with one scenario per pass; a condition added while implementing goes back to the design, with a test for each side, before the next gate."
- Answer: approved
- Applied: yes

## Who answered

The coordinator session answered the four proposals on the owner's standing delegation, quoted: `Você tem que responder. Eu não vou responder.`
