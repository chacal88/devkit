<!-- devkit-stage readiness result=passed attempt=10 commit=9b979b26003aa829836eca075ae1eb390d742896 -->
# Readiness review: train-head-gate

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes, tasks 4.7 and 4.8, once the plan approval is recorded again for the edited plan files

This round reviews the plan at `9b979b26`: phases 1 to 3 and tasks 4.1 to 4.6 ticked, 4.7 and 4.8
open. It judges the plan edits since `3cae0847` (the phase 4 ticks and the text edits of the merge of
`0fb5c481`; the spec delta is unchanged). No test suite or test file was run, on the caller's
instruction. Run here: `openspec validate train-head-gate --type change --strict --no-interactive`
(valid), `python3 scripts/check.py` (passed), `python3 scripts/gen-catalog.py --check` (exit 0),
`gen-agents.mjs --check` (21 up to date), `claude plugin validate .` (passed with warnings).

## 2. Scope validation
Classification: correct. The merge edits add no behaviour to the delta. They state how the rows of
`train-draft-boarding` join this change's rows (`design.md` D-6), which pin of the `ADRs:` line was
kept (D-12) and the tests J1 to J7 (D-13). The delta's requirements are all ADDED, so they overwrite
none of the requirements `train-draft-boarding` put in `openspec/specs/delivery-train/spec.md`.

## 3. Proposal review
No findings. The two edited sentences (the merged base, the `ADRs:` pin in `main`'s form) hold.

## 4. Design review
Claims of the merge edits re-derived and holding:
- Row order: `fix-train-head` (`deliver-check.mjs:3263-3267`) and `verify` (`:3269-3271`) come before
  the `held` reason of `rejoin-train` (`:3296-3298`) and before `draft-pr` (`:3397`).
- `boardedSet` lists a draft in `skipped` only on `draft-pr` (`train-loop.mjs:299`).
- `flow-check.mjs:278-279` answers `draft-pr` from the pull request, and the file imports neither
  `tasksItem` nor a gate row reader.
- `guard.test.mjs`: the 0044 pin is in `main`'s form, under the title the `tasks.md` table gives, and
  the `multi-roadmaps D-14 config` comment no longer says the line ends with the 0044 entry.
- J1, J2, J5, J6, J7 are in `train-head-gate.test.mjs` (from `:392`), J3 and J4 in
  `train-head.test.mjs` (`:554`, `:561`); `proof/mutations-round-1.txt` ends with their mutations,
  each of the seven red under at least one.
- H14 still holds on the merged `train-loop.mjs`: the first build is `train-<n>-run-<k>` (`:365`,
  `:383`).
- The `ADRs:` line of `openspec/config.yaml` holds 0045 and then the `[train-head-gate]` entry.
- The `verify` and `fix-train-head` rows of `ship-change` were not changed by the merge
  (`git diff e5f56ffa HEAD` over the skill shows `draft-pr` and `rejoin-train` only), so D-15's
  compositions still stand.
- `gatesSection`'s heading pattern is anchored at both ends, as attempt 9 suggested.

Line numbers cited in `design.md` are the pre-merge tree, which its header says.
No metadata, roadmap or current-state artifact is required by the project's rules.

## 5. Specs review
Valid and unchanged since the approved round. Beside `main`'s new draft requirements: a draft without
the row does not meet every boarding item, so it reads `verify`, which agrees with `main`'s "An
earlier step still comes first".

## 6. Tasks review
4.7 and 4.8 name their runs, files and checks; AC-1 to AC-7 appear in tasks and in a test or run; no
task bumps a version or numbers an ADR; `release.md` reads. The merge edits to the preamble and to
the pinned-tests table are true. `evidence.md` is at `82204b3b` and is recorded again by the verifier
run of the Workflow follow-up, after 4.8. No Mandatory finding.

## 7. Omission detection
- The two extra real runs named in `approval.md` have no row in `design.md` D-15 (section 10).
- Error handling, rollback, compatibility, permissions, idempotency: no findings in the edits.

## 8. Execution risks (top 5 failures)
1. Cause: 4.7 starts on the old approval, whose plan hash predates the merge edits. Impact: the loop
   stops at the plan approval, or the record names another plan. Prevention: record the approval
   again first.
2. Cause: the `fix-conflict` implementer commits its merge. Impact: check I (3) and (4) fail.
   Prevention: section 10, second item.
3. Cause: the two extra runs of `approval.md` are forgotten, since 4.7 counts seven. Impact: an
   approval condition unmet at review round 2. Prevention: section 10, first item.
4. Cause: another sibling lands on `deliver-check.mjs`, `change-loop.mjs` or the `ADRs:` line.
   Impact: evidence and reviews go stale. Prevention: merge before the final verify and review.
5. Cause: expired `claude -p` login or a host refusal. Impact: 4.7 stops. Prevention: the probe
   run, then the coordinator, as D-15 says.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Medium, fix during implementation: `approval.md:10` says two extra real runs the coordinator
  asked for (the base-caused half of the red brief, the conflict half of the `ship-change` row) are
  recorded in `evidence.md`; `tasks.md` 4.7 and D-15 name seven runs and neither of these, and
  `scratch-project.sh` has no base-caused case. They are not needed by any AC. The conductor runs
  them beside the seven and records in `evidence.md` how each was built and composed, or names them
  as not run and takes that to the coordinator.
- [ ] Medium, fix during implementation (carried from attempt 9): `design.md` D-15 check I (3) and
  (4) accepts only an implementer that leaves HEAD unmoved, while the conflict brief asks for a merge.
  If `fix-conflict` commits it, the conductor takes it to the coordinator and records it.
- [ ] Low: `tasks.md:138` (4.7) and D-15 still open with a `commit-and-pr` commit of 4.1 to 4.6;
  `e5f56ffa` already holds that work and `9b979b26` the merge. The runs read the committed texts;
  commit only what is uncommitted outside the proof, if anything.
- [ ] Low: `design.md:750` (check I (4)) cites `deliver-check.mjs:3195`; the dirty-path row has moved
  with the merge. Follow the row by its step, `commit`.
- [ ] Low: D-6, J6: an evidence-only commit moves a held change's head, which ends its `held` entry.
  It takes a held change with no row at the held head (boarded before the setting applied to it);
  `verify` before `rejoin-train` is `main`'s order for stale evidence too. No change asked here.

## 11. Explicitly out of scope
- [ ] `flow-check.mjs` reading the gate row (D-6 states it does not); the round 1 nits and the refuted
  finding; the three roadmap follow-ups of `tasks.md`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: AC-1 to AC-7, the tests, the mutations and D-15's runs.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes, the joins with the draft and held rows included (J1 to J7).
5. Are dependencies clear? Yes; `train-draft-boarding` landed and is merged.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not in product code.
8. Are any decisions implicit instead of written? The two extra runs live only in `approval.md`.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? At worst an implementer run that
    commits its merge, or an extra run asked at approval and left out.

## 13. Final conclusion
- Can we start? Yes, after the approval is recorded again.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? The two runs named in `approval.md` missing from `evidence.md`.
- `config.yaml` `rules.readiness` is met: only this reviewer wrote this file.
