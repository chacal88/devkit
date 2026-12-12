<!-- devkit-stage retro result=passed attempt=1 commit=2eb8c2a0a3779d96b7c04fdea71b6175542d4536 -->
## Retro: rewrite-citations-wrapped-adr

1. Went wrong: the first plan widened a citation pattern to span two lines without saying what happens where the
   branch adds only one of them, and missed a second reader of the one-line form (the pin test's helper) and two
   wrapped paths with no test, so review round 1 failed and cost a plan revision, a second gate and a second round.
   Two checks in the task list did not read as written (the second grep of task 2.6 prints 9, not 0; task 1.5 named
   a test that was green on the base), and both tasks were ticked.
2. Better next time: when a pattern starts to span lines, the plan lists every reader of the old form, tests'
   helpers included, and states the behaviour where the diff holds one half; a task's check command is run at the
   base before the plan approval, and a task whose check does not read as written is revised, not ticked.
3. Remember: a pattern that spans lines meets diffs that hold half of it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A pattern that spans lines needs every old-form reader listed and the half-in-the-diff case stated in the plan | process-friction | memory-only | user |
| 2 | A task whose check command does not read as written is revised, not ticked | process-friction | memory-only | user |
| 3 | A wrapped citation with one added line is not read by the scan of a change's citations | bug-class | followup | project |
| 4 | `diff.interHunkContext` can join two added lines into a false wrapped citation | bug-class | followup | project |

## Proposed updates

### user memory (memory-only)
A plan that makes a text pattern span lines lists every reader of the one-line form (test helpers included) and states the behaviour where a diff adds only one half.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes

### user memory (memory-only)
Run a task's check command at the base before the plan approval; a task whose check does not read as written goes back to the plan instead of being ticked.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes

## Follow-up lines

For `openspec/roadmaps/coordinator.md`, Round 77. This archive adds no round block: the lines land with the
archive PR of `plan-short-tmpdir`, which carries every round of this train.

- [ ] wrapped-citation-one-added-line (after: rewrite-citations-wrapped-adr) — declared by the retro of rewrite-citations-wrapped-adr (2026-12-12): `citationsOf` in plugins/openspec/hooks/deliver-check.mjs reads only the added lines, so a citation of another change's ADR that wraps after `ADR` with only one of its two lines added is neither refused nor numbered (when the branch cites that ADR nowhere else); read the neighbouring line, or keep the limit and state it that narrowly in the spec, with a test for the half that adds only the `ADR` line.

Approved by the coordinator session; handed to the archive PR of `plan-short-tmpdir`, not in this branch.
- Applied: yes

- [ ] citation-scan-inter-hunk-context (after: rewrite-citations-wrapped-adr) — declared by the retro of rewrite-citations-wrapped-adr (2026-12-12): with the git setting `diff.interHunkContext`, `git diff -U0` joins nearby hunks and `addedLinesOf` in plugins/openspec/hooks/deliver-check.mjs drops the context lines with no separator, so two added lines can read as one wrapped citation and refuse the change; pin `--inter-hunk-context=0` on that diff, with a test that sets the config.

Approved by the coordinator session; handed to the archive PR of `plan-short-tmpdir`, not in this branch.
- Applied: yes
