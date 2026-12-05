<!-- devkit-stage readiness result=passed attempt=6 commit=82204b3bdbf9df0fc2f601a1a5b5b181eb5f1eff -->
# Readiness review: train-head-gate

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

This round reviews the plan at `82204b3b`: phases 1 to 3 ticked, `origin/main` at `ed2bbf2a`
(train 41) merged at `fc9c66c7`, and the two text blockers of attempt 5 revised. Since `fc9c66c7`
only files of this change folder changed. No test suite or test file was run, on the caller's
instruction.

## 2. Scope validation
Classification: correct. Neither the merge nor the revision adds a behaviour, requirement,
acceptance criterion or task.

## 3. Proposal review
No findings. B2 of attempt 5 is fixed: `proposal.md:6-10` names both merges and no longer says
`train-ci-citation-allowlist` is absent from `main`, and `proposal.md:99-101` records the boarding
condition as met. `git merge-base --is-ancestor origin/main HEAD` holds.

## 4. Design review
No findings. B1 of attempt 5 is fixed: `design.md:10-12` states the exception to the `42460764`
baseline, and it covers every line reference `fc9c66c7` edited (`design.md:243`, `246`, the H5 row
and the D-15 "Why `pin.test.mjs`" text).

Re-derived against the tree:
- `plugins/openspec/hooks/release-merge.mjs:477`, `512`, `709`, `719`, `744`, `750`, `757`, `759`,
  `790`, `795` are exit 2 paths that carry an `error` (477 is the `refuse` return they go through),
  and `508`, `640`, `738`, `787` are the conflict shapes, as D-8 says.
- `rewriteCitations` is at `plugins/openspec/hooks/deliver-check.mjs:2477-2479` under its comment at
  `2475`; `CITATION_PATHSPEC` (`deliver-check.mjs:40`) and `holdsCitations`
  (`deliver-check.mjs:42-47`) are inside `29-47` and still exclude test files and fixtures.
- `release-merge.mjs:22` and `26` import and re-export `rewriteCitations` and `landedNumber`; the
  merge's diff of that file moves the two helpers and changes nothing else.
- `design.md:707-708`, "train 41 added none" (no new exit 2 shape): holds on that same diff.

## 5. Specs review
No findings. `openspec validate train-head-gate --type change --strict --no-interactive`: valid.

## 6. Tasks review
No findings. All tasks are ticked, AC-1 to AC-7 are each named in `tasks.md`, and `tasks.md:4-5`
and `128-130` now state the second merge and the met condition. `git diff origin/main --stat` over
the five `delivery-train-{depart,next,after,archives,boarding}` test files is empty (task 2.1's
second check). `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check` and
`node plugins/compozy/kit/scripts/gen-agents.mjs --check` pass. `release.md` reads, with its packs,
marketplace bump, title and body.

## 7. Omission detection
No findings. The merge `fc9c66c7` did not change `openspec/config.yaml`, so no planning rule was
added since the approval; `rules.readiness` asks only that this file come from the readiness
reviewer.

## 8. Execution risks (top 5 failures)
1. Cause: merged `main` changes a test or text a phase of this change pins. Impact: a red evidence
   gate. Prevention: the own-files gate on the merged tree before the verifier's row.
2. Cause: the installed plugins know no `trainHead`. Impact: no AC-7 row. Prevention: the
   worktree's loop and the D-15 addendum (`tasks.md`, Workflow follow-up).
3. Cause: the join numbers `docs/adr/train-head-gate.md` and a pin keeps the placeholder. Impact: a
   red simulated head. Prevention: D-13's patterns; a red run is the step working.
4. Cause: `train-draft-boarding` lands first on the shared files. Impact: stale evidence.
   Prevention: the coordinator's order and one merge of `main` before final evidence and review.
5. Cause: `main` moves after this review. Impact: the plan's baseline and the evidence age.
   Prevention: merge before the last verify and review.

## 9. Mandatory fixes before implementation
- no findings

## 10. Optional improvements (within scope)
- no findings

## 11. Explicitly out of scope
- [ ] A code review of phases 1 to 3 and of the merged `main`: the review bench's.
- [ ] `approval.md` records the plan hash of `42460764`; whether the text edits since then need a
  new approval is the flow's and the owner's decision.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`proposal.md`, "Why").
2. Is the result measurable? Yes, AC-1 to AC-7.
3. Are error behaviors defined? Yes (D-8, D-9, D-11).
4. Are edge cases covered? Yes (T1 to T15, H1 to H13).
5. Are dependencies clear? Yes; the sibling dependency is stated as met.
6. Are contracts defined? Yes: setting, row, JSON and exit codes.
7. Can two developers interpret this differently? Not in behaviour or scope.
8. Are any decisions implicit instead of written? None that blocks a task.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Whether the gates stay green on
    the merged tree, which this round did not run.

## 13. Final conclusion
- Can we start? Yes; what remains is the delivery's verify and review.
- What must be fixed? Nothing in the plan.
- Main risk if ignored? Evidence recorded without the own-files gate on the merged tree.
