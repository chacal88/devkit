<!-- devkit-stage retro result=passed attempt=1 commit=4724a7ab1566188976fab94d505e53f7a974a5ba -->
# Retro: branch-numbering-line-rule

1. Went wrong: the planner escalated AC-1 because the approval and readiness digests (`approvalState`, `planRevision`, `planRevisedSince`) are not readers of the release predicate; the first draft claimed they were, and AC-1 was narrowed to the readers of the release predicate. Two timing tests of `status-line.test.mjs` failed under load 20 in the `--own-files` run.
2. Better next time: read each consumer of a predicate before an acceptance criterion names it; run a timing file alone before recording a gate row.
3. Remember: the release predicate's readers and the plan digests are two separate paths.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The approval and readiness digests still treat a numbered citation line as an edit | bug-class | followup | project |

## Proposed updates

Answered by delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".

### `openspec/roadmaps/train.md` (process-friction)
Round 53 line: the branch's numbering rules reach the plan digests.
- before: (no Round 53)
+ after: `## Round 53: follow-ups of branch-numbering-line-rule` with `- [ ] plan-digests-numbering-lines (after: branch-numbering-line-rule) — declared limit of branch-numbering-line-rule (2026-12-06): `approvalState`, `planRevision` and `planRevisedSince` still read a citation line the assign-release step rewrote as a plan edit; they judge it line by line as the train does. Needs a `change-stages` spec delta, probably the full `devkit` script. Test: a plan whose only change is the number in a citation line keeps its approval and readiness.`
- Answer: approved
- Applied: yes
