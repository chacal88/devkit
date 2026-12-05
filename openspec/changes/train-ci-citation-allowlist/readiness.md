<!-- devkit-stage readiness result=passed attempt=4 commit=e0cfe66cd5a46a78a835c5522a6361e214b3680b -->
# Readiness review: train-ci-citation-allowlist

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, phases 3 and 4, once the revised plan has the owner's approval again

Round 4, on the revision that answers round 3. Phases 1 and 2 are committed; phases 3 and 4 are not
started. Both mandatory fixes of round 3 are in the plan. One Medium finding is left to the tests of
task 3.1 (section 9). Paths outside this folder are written in backticks.

## 2. Scope validation
Classification: correct. AC-6 and AC-7 follow question 6 of [requirements.md](requirements.md) and
answer the open findings of [review.md](review.md). Nothing goes beyond them. Stage:
ready for implementation.

## 3. Proposal review
One low note (section 10). [release.md](release.md) reads, matches the new behaviour and bumps
`devkit-openspec: patch`; no task bumps a version or numbers an ADR; [decisions.md](decisions.md)
lists no record.

## 4. Design review
No metadata or current-state artifact is required beyond the line in `openspec/roadmaps/train.md`.
Claims re-derived at HEAD (`plugins`, `docs` and `scripts` are unchanged since `6e1bc22a`):

- `citationLinesNumbered` (`plugins/openspec/hooks/deliver-check.mjs:2479-2489`) takes five
  parameters and refuses an empty `records`; `recordsNumbered` (`:2493-2501`) pairs the numbered and
  the unnumbered file in one folder only; `joinCitationEdit` (`:2504-2508`) reads the same path on
  both sides, so the renamed record is refused today.
- `ctx.adrsAt` (`:2528-2531`, `numberedAdrs` at `:2378-2383`) returns `{ number, slug }` for each
  numbered record of a revision, which is what `landed` needs. `esc` is at `:2131`.
- `landedNumber` (`plugins/openspec/hooks/release-merge.mjs:342-348`) is not exported. The join
  rewrites the renamed record (`:600`), adds the cited slugs the target numbered (`:603-608`), runs
  the pass outside the change folders (`:609-623`) and, in the change's folder, applies its own
  records only and keeps `- ADR:` lines (`:627-645`).
- `releaseOnlyEdit` accepts the deletion of the unnumbered record (`deliver-check.mjs:2465` onward).
- `trainCheck` builds `trainOwnAccepts` once and calls `trainCommitOutside` per commit; D-10 changes
  neither the list nor the refusal.

Round 3, F-4: fixed. In the new other-folder row of D-10 (e) the commit numbers `alpha` in
`docs/adr/`, so `records` is not empty, and only the folder condition can refuse the stray file in
`docs/decisions/`.

Round 3, F-5: fixed. The "landed read at `before`" row adds `docs/adr/0012-beta.md` in the commit
itself, so a `landed` read from `after` would accept it and turn the case red.

## 5. Specs review
`openspec validate train-ci-citation-allowlist --type change --strict` passes. The second requirement
and its four scenarios cover AC-6 and AC-7 and match D-10 (a) and (b). No finding.

## 6. Tasks review
AC-1 to AC-7 each have tasks and a verification. Phases 3 and 4 end in a gate. Run here on HEAD:
`python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`,
`node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `claude plugin validate .` (one warning,
unknown field `types`) pass. No suite or test was run; the selective parts are recorded as passing at
`6e1bc22a` in [evidence.md](evidence.md). Finding F-6 is in section 9.

## 7. Omission detection
No further findings. Rollback, the three-file consumer download and the sibling's list shape are
stated; no migration or permission concern applies.

## 8. Execution risks (top 5 failures)
1. Cause: the renamed record is looked up without checking that its folder is an ADR folder. Impact: a
   rename the join never writes passes the line rule. Prevention: F-6.
2. Cause: the renamed record is matched by slug and not by number and slug. Impact: a second numbered
   file of the same record passes. Prevention: F-6.
3. Cause: `landed` applied in a boarded change's folder. Impact: a rewrite the join never writes
   passes. Prevention: the unit and `--ci` refusals of D-10 (e).
4. Cause: `landed` alone satisfies rule 1. Impact: the line rule runs on commits that numbered
   nothing. Prevention: the "no record numbered" cases of D-10 (e).
5. Cause: the approval and the evidence predate the revision. Impact: delivery blocks. Prevention:
   the plan goes back to approval, and phase 4 records the evidence again.

## 9. Mandatory fixes before implementation
None.

Fix during implementation:
- [ ] F-6 Medium — [design.md](design.md) D-10 (b) and the table of D-10 (e). D-10 (b) states that the
  new lookup applies to a name `<number>-<slug>.md` of a record of `records` in a folder of
  `ADR_DIRS`. No listed case fails if the `ADR_DIRS` check or the number match is dropped, so the
  Risks sentence "each guard's refusing case is built so that only that guard can refuse it" does not
  yet hold for these two. Task 3.1 already asks for "one test or case per condition and label,
  negatives included", and the behaviour is unambiguous, so no plan edit is needed. Add two refusing
  cases over revisions, each beside a legitimate numbering of `alpha` in `docs/adr/`: (a)
  `docs/other/alpha.md` at `before` and `docs/other/0001-alpha.md` added with its exact rewrite; (b)
  `docs/adr/0002-alpha.md` added beside `docs/adr/0001-alpha.md`, its text the exact rewrite of
  `docs/adr/alpha.md` with number `0001`. Both pass on the phase-1 code, so they are guards of today.

## 10. Optional improvements (within scope)
- [ ] Low — [proposal.md](proposal.md) header says `origin/main` is at `02f69625`. The local
  `origin/main` is now `281e70bc` (trains 37 and 38: 16 files, `docs/adr/0039-multi-roadmaps.md`,
  `openspec/roadmaps/train.md`, two train records and an archived change; no code, test, flow page or
  spec this change edits). Date the sentence or update it at the next merge of the base.
- [ ] Low — [tasks.md](tasks.md) task 3.1: the other-folder case has an accepting control that fails on
  the phase-1 code. Keep the control and the refusing assertion in separate tests, or do not name the
  combined test as a guard of today.

## 11. Explicitly out of scope
- [ ] The assign-release step and the staleness of a branch's own records (workflow follow-up).
- [ ] Narrowing `releaseOnlyEdit` across boarded folders or for `- ADR:` lines (D-10 (c), (d)).
- [ ] Accepting `openspec/trains/<n>/` (`train-failure-record`); editing accepted ADRs.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: two shapes reproduced by review round 1.
2. Is the result measurable? Yes: AC-1 to AC-7.
3. Are error behaviors defined? Yes: a refusal naming the commit and the path.
4. Are edge cases covered? Yes in the design; two defensive conditions need their cases (F-6).
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: the optional sixth parameter and the moved `landedNumber`.
7. Can two developers interpret this differently? Not on behaviour.
8. Are any decisions implicit instead of written? None found; the widths are in D-10 (a) and (d).
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found, provided F-6 is
    carried into the tests of task 3.1.

## 13. Final conclusion
- Can we start? Yes for the plan's content. [approval.md](approval.md) covers two phases and AC-1 to
  AC-5, so the revised plan needs approval again before phase 3.
- What must be fixed? Nothing before implementation; F-6 during task 3.1.
- Main risk if ignored? A second code review rejection on a condition with no test that can fail.
