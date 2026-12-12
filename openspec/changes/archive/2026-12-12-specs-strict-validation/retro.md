<!-- devkit-stage retro result=passed attempt=2 commit=fd90b2fca9d6acac9ae8ec08fda436231355f7dd -->
## Retro: specs-strict-validation

1. Went wrong: nothing blocked. Review round 1 passed at `6ac8128a` with 4 of 4 reviewers approving and no blocking or important finding. The roadmap line's count (36 warnings in 12 specs) was stale: 44 in 15 at the plan base, measured again by the plan. The new strict test is mapped to the 15 specs the change split, not to the other 14, so an edit of one of those runs it only in a whole-suite run (design R5). `review.md` was written without its stage header, so `flow-check` still reads step 11 as pending after the merge of PR 577.
2. Better next time: a test that guards a whole folder is mapped to every file of the folder, and a stage file starts with the header its template gives.
3. Remember: `openspec validate --specs --strict` now passes on all 29 canonical specs, and a delta must name the new requirement headers.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | 14 canonical specs do not select the strict test under `--own-files` | tooling | followup | project |
| 2 | A `review.md` with no stage header leaves `flow-check` reading the review as pending (126 of 199 archived review files hold no header) | process-friction | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (tooling)
A new line in a round of follow-ups of this change: an edit of any canonical spec selects the strict test.
- before: (no line)
+ after: `- [ ] specs-strict-map-every-spec (after: specs-strict-validation) — declared by the retro of specs-strict-validation (2026-12-12): scripts/test-map.json maps 15 of the 29 canonical specs to plugins/openspec/hooks/specs-strict.test.mjs, so a long requirement added to one of the other 14, or to a new spec, is caught only by a whole-suite run; map every spec under openspec/specs/ to that test and pin that none is left out.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (process-friction)
A new line in the same round: the review stage's file and the stage readout agree.
- before: (no line)
+ after: `- [ ] review-file-stage-header (after: specs-strict-validation) — declared by the retro of specs-strict-validation (2026-12-12): review.md was written without the devkit-stage review header its template and the stage instruction give, so flow-check read "review pending" while the loop went on to delivery and the retro; find why the header is left out (the review-change skill does not name it), and make the writer and the reader agree, with a test.`
- Answer: approved
- Applied: yes
