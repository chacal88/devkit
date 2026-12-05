<!-- devkit-stage readiness result=failed attempt=5 commit=fc9c66c70460dc0d38248480daf162df1a129cab -->
# Readiness review: train-head-gate

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

This round reviews the plan after the merge of `origin/main` at `ed2bbf2a` (train 41,
`train-ci-citation-allowlist`) in `fc9c66c7`, with phases 1 to 3 ticked. The only plan edit of that
commit is the line references in `design.md`. Those new numbers are right. Two statements that the
merge made false were not edited with them. Neither changes behaviour, scope or a task, and both are
fixed by editing a few sentences.

## 2. Scope validation
Classification: correct. The merge adds no behaviour, requirement or acceptance criterion to this
change.

## 3. Proposal review
One finding (B2 in section 9): the base statement still says the sibling change is not on `main`.

## 4. Design review
Re-derived at `fc9c66c7`.

- D-8, the `release-merge.mjs` exit 2 shapes with an `error` (lines 477, 512, 709, 719, 744, 750,
  757, 759, 790, 795) and the conflict-only shapes (508, 640, 738, 787): each line holds what the
  design says. The merge's change to `release-merge.mjs` moves `rewriteCitations` and `landedNumber`
  out and re-exports them. It adds no exit 2 shape, so D-8's `classifyJoin` list still stands.
- H5 and D-15: `rewriteCitations` is at `plugins/openspec/hooks/deliver-check.mjs:2475-2480`, and
  `CITATION_PATHSPEC` and `holdsCitations` are inside `deliver-check.mjs:29-47`. The test files and
  fixtures are still excluded, so the reason for `pin.test.mjs` holds.
- Failed re-derivation (B1): the header of `design.md` says every line named in it is the tree at
  `42460764`. The numbers edited by `fc9c66c7` are not: at `42460764` `rewriteCitations` was in
  `release-merge.mjs`, and the `release-merge.mjs` lines were the ones the merge commit replaced.
  The other references stay in the `42460764` tree. For example, `nextStep` is at line 2974 there,
  line 3048 at `ed2bbf2a` and line 3118 at `fc9c66c7`.
- `train-ci-citation-allowlist` adds `citationLinesNumbered`, `trainOwnAccepts` and
  `trainCommitOutside` to `deliver-check.mjs` and moves the two helpers there. No decision of this
  design depends on the replaced inline check in `trainCheck`.

## 5. Specs review
No findings. `openspec validate train-head-gate --type change --strict --no-interactive`: valid.

## 6. Tasks review
No blocking finding. All tasks are ticked and AC-1 to AC-7 keep their tasks and ways to be
verified. `git diff origin/main --stat` over the five `delivery-train-{depart,next,after,archives,boarding}`
test files is empty, so task 2.1's second check still holds after the merge. `python3 scripts/check.py`
passes. No test suite or test file was run in this round, on the caller's instruction, so no phase
gate is confirmed on the merged tree; the evidence gate has to do that.

## 7. Omission detection
No findings. `openspec/config.yaml` was not changed by the merge, so no rule was added since the
approval.

## 8. Execution risks (top 5 failures)
1. Cause: the merged `main` changes a test or a text that a phase of this change pins. Impact: a red
   evidence gate. Prevention: the own-files gate on the merged tree before the verifier's row.
2. Cause: the installed plugins know no `trainHead`. Impact: no AC-7 row. Prevention: the worktree's
   loop and the D-15 addendum (Workflow follow-up).
3. Cause: the plan keeps statements the merge made false. Impact: the spec review reads them as
   claims about the code and a late edit costs another round. Prevention: fix B1 and B2 now.
4. Cause: `train-draft-boarding` lands first on the shared functions. Impact: another merge and stale
   evidence. Prevention: the coordinator's order.
5. Cause: the own simulated head is red because the join numbers `docs/adr/train-head-gate.md`.
   Impact: the delivery is held. Prevention: the two-form patterns of D-13; a red run is the step
   working.

## 9. Mandatory fixes before implementation
- [ ] B1. Critical (the skill's grade for a generalization that fails for some members; no behaviour
  effect). `openspec/changes/train-head-gate/design.md:6-10`: "Every path, function and line named
  here is the tree at `42460764`" is false for the references `fc9c66c7` edited (lines 241 and 244,
  461, 522). A reader cannot tell which tree a given number belongs to. Smallest correction: say in
  the header that the lines are at `42460764` except the `release-merge.mjs` lines of D-8 and the
  `rewriteCitations` references of H5 and D-15, which are read at `fc9c66c7`, after `main`
  (`ed2bbf2a`, train 41) was merged. No other number needs to move.
- [ ] B2. High. `openspec/changes/train-head-gate/proposal.md:6-9`: "`train-ci-citation-allowlist`
  is not on `main` yet" is false since `fc9c66c7`, which brought it. `openspec/config.yaml`
  (`rules.proposal`) asks every sentence stating a fact about the repository to be true at the
  commit that ships it. Smallest correction: add that `origin/main` at `ed2bbf2a` (train 41,
  `train-ci-citation-allowlist`) was merged at `fc9c66c7`, and drop "is not on `main` yet".

## 10. Optional improvements (within scope)
- [ ] Low. `tasks.md:4-5` (base line): name the second merge, `fc9c66c7`, in the same edit.
- [ ] Low. `proposal.md:98-100`, `design.md:710-711` and `tasks.md:128-130`: the condition "must be
  on `main` before the pull request" is now met; a short note saves the conductor the question.
- [ ] Low. `design.md:704-706`: "`release-merge.mjs` at this commit; a new shape the sibling changes
  add" can say that train 41 added none.

## 11. Explicitly out of scope
- [ ] A code review of phases 1 to 3 and of the merged `main`: that is the review bench's.
- [ ] Whether the edited plan needs a new approval (`approval.md` records an earlier plan hash): the
  flow's and the owner's.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`proposal.md`, "Why").
2. Is the result measurable? Yes, AC-1 to AC-7.
3. Are error behaviors defined? Yes (D-8, D-9, D-11).
4. Are edge cases covered? Yes (T1 to T15, H1 to H13).
5. Are dependencies clear? Yes in substance; the sibling's state is stated wrongly (B2).
6. Are contracts defined? Yes: setting, row, JSON and exit codes.
7. Can two developers interpret this differently? Not in behaviour or scope.
8. Are any decisions implicit instead of written? None that blocks a task.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Whether the gates stay green on
    the merged tree, which this round did not run.

## 13. Final conclusion
- Can we start? Not yet: two statements of the plan are false after the merge.
- What must be fixed? B1 and B2, text only.
- Main risk if ignored? The review bench rejects the plan's claims after the evidence is recorded.
