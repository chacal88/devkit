<!-- devkit-stage readiness result=failed attempt=3 commit=a395875b11bdb865c43b6e80555a447167a3f274 -->
# Readiness review: train-ci-citation-allowlist

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

Round 3, on the revision after code review round 1 ([review.md](review.md)): phases 1 and 2 are
committed; D-10, AC-6, AC-7 and phases 3 and 4 are new. The design of the two fixes holds against the
code. Two conditions of that design have no test that can fail (section 9). Paths outside this folder
are written in backticks.

## 2. Scope validation
Classification: correct. AC-6 and AC-7 follow question 6 of [requirements.md](requirements.md) and
answer the open findings of [review.md](review.md); no scope beyond them. Stage: needs rework before
phase 3.

| Review round 1 finding | Answered by |
| --- | --- |
| spec-reviewer, `- ADR:` sentence | D-10 (c), first requirement of the delta |
| spec-reviewer and code-quality, earlier-numbered record beside the new number | D-10 (a), AC-6, task 3.3 |
| code-quality, the renamed record that quoted its number | D-10 (b), AC-7, task 3.3 |
| test-coverage, rule 3 test that cannot fail | D-10 (e), first row |

## 3. Proposal review
One low note (section 10, the Impact line on `landedNumber`). [release.md](release.md) reads and
follows the new behaviour; no task bumps a version; [decisions.md](decisions.md) lists no record.
`HEAD..origin/main` (local ref, nothing fetched) brings 16 files, none of them code, test, flow page
or spec of this change.

## 4. Design review
No metadata or current-state artifact is required beyond the line in `openspec/roadmaps/train.md`.
D-10 claims re-derived at `a395875b`, and true:

- `citationLinesNumbered` (`plugins/openspec/hooks/deliver-check.mjs:2479`), `recordsNumbered`
  (`:2493-2501`, same folder only), `joinCitationEdit` (`:2504`), `releaseOnlyEdit` (`:2449`) and its
  acceptance of the deleted unnumbered record.
- `landedNumber` (`plugins/openspec/hooks/release-merge.mjs:342-348`), not exported today; the join
  rewrites the renamed record, then runs the citation pass with its own records and the cited slugs
  the target numbered, and in the change's folder its own records only, keeping `- ADR:` lines
  (`:597-640`).
- The renamed record can be read at `<dir>/<slug>.md` from the judged path's folder with
  `recordsNumbered` unchanged, as task 3.3 requires.

Failed claim: the Risks of [design.md](design.md) say each condition of the landed rule has "its own
refusing test" and the other-folder case guards the renamed record's path. Neither holds in full
(F-4, F-5).

## 5. Specs review
`openspec validate train-ci-citation-allowlist --type change --strict` passes. The second requirement
and its four scenarios cover AC-6 and AC-7 and match D-10 (a) and (b). No finding.

## 6. Tasks review
AC-6 and AC-7 have tasks and a verification; phases 3 and 4 end in a gate. `python3 scripts/check.py`
passes on the current tree. `plugins`, `docs` and `scripts` are unchanged since `6e1bc22a`, where the
selective gate parts are recorded as passing in [evidence.md](evidence.md); no suite was run in this
review. Findings F-4 and F-5 are in the tests of task 3.1; one low note on its red-run check.

## 7. Omission detection
No further findings. Rollback, the three-file consumer download and the sibling's list shape are
stated; no migration or permission concern applies.

## 8. Execution risks (top 5 failures)
1. Cause: the renamed record's text before is looked up by slug in any ADR folder. Impact: a numbered
   file added in a second folder passes the line rule. Prevention: F-4.
2. Cause: `landed` is built from the records at `after`. Impact: the check takes a number the commit
   itself introduced or moved as already landed. Prevention: F-5.
3. Cause: `landed` applied in a boarded change's folder. Impact: a rewrite the join never writes
   passes. Prevention: the unit and `--ci` refusals of D-10 (e).
4. Cause: `landed` alone satisfies rule 1. Impact: the line rule runs on commits that numbered
   nothing. Prevention: the "no record numbered" unit case of D-10 (e).
5. Cause: the approval and the evidence predate the revision. Impact: delivery blocks. Prevention:
   the plan goes back to approval, and phase 4 records the evidence again.

## 9. Mandatory fixes before implementation
- [ ] F-4 High — [design.md](design.md) D-10 (e), row "renamed record, refused: the numbered file in
  another ADR folder than the unnumbered one", and task 3.1 — the case cannot fail. With
  `docs/adr/alpha.md` at `before` and only `docs/decisions/0001-alpha.md` at `after`,
  `recordsNumbered` (`deliver-check.mjs:2493-2501`) returns no record, so rule 1 refuses whatever path
  the new lookup reads; the same-folder condition of D-10 (b) can be dropped with every test green.
  This is the defect class review round 1 rejected. Smallest correction: make the commit number the
  record legitimately and add the stray file beside it: `before` holds `docs/adr/alpha.md`; `after`
  holds `docs/adr/0001-alpha.md` and also `docs/decisions/0001-alpha.md` (no
  `docs/decisions/alpha.md` at `before`), whose text is the exact rewrite of `docs/adr/alpha.md`; the
  item refuses the `docs/decisions` path. Records are then non-empty and only the folder condition can
  refuse it.
- [ ] F-5 Medium — [design.md](design.md) D-10 (a) and (e), AC-6, the second requirement of the delta
  ("a record numbered before the commit") — no listed test fails when `landed` is read from the
  records of `after` in place of `before`: the accepted case holds beta on both sides, and the
  refusing cases either pass `landed` by hand or have no record numbered by the commit, so rule 1
  refuses first. Smallest correction: one case over revisions through the `join-citations` item:
  `before` holds `docs/adr/alpha.md` and no beta record; `after` holds `docs/adr/0001-alpha.md` and
  adds `docs/adr/0012-beta.md`; the file rewrites both citations; the item refuses it. Add it to the
  D-10 (e) table, and the Risks sentence becomes true.

## 10. Optional improvements (within scope)
- [ ] Low — [tasks.md](tasks.md) task 3.1: "every new test or case failing but the guards of today",
  yet the accepting `(alpha.md)` case in `docs/adr/other.md` and the accepting `docs/decisions`
  selection case already pass on the phase-1 code and are not in the list of guards. Name them.
- [ ] Low — [proposal.md](proposal.md) Impact says `release-merge.mjs` "imports `landedNumber`"; D-10
  (a) and task 3.2 also re-export it. D-9 of [design.md](design.md) says `release-note.test.mjs` gets
  one test; it gets two.

## 11. Explicitly out of scope
- [ ] The assign-release step and the staleness of a branch's own records (workflow follow-up).
- [ ] Narrowing `releaseOnlyEdit` across boarded folders or for `- ADR:` lines (D-10 (c), (d)).
- [ ] Accepting `openspec/trains/<n>/` (`train-failure-record`); editing accepted ADRs.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: two shapes reproduced by review round 1.
2. Is the result measurable? Yes: AC-1 to AC-7.
3. Are error behaviors defined? Yes: refusal naming commit and path.
4. Are edge cases covered? In the design, yes; two are not covered by a test that can fail (F-4, F-5).
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: the optional sixth parameter and the moved `landedNumber`.
7. Can two developers interpret this differently? Not on behaviour; the tests would not catch a
   looser reading (F-4, F-5).
8. Are any decisions implicit instead of written? None found; the widths are written in D-10 (a), (d).
9. Do the tasks fully deliver the intended outcome? Yes, once F-4 and F-5 are in task 3.1's table.
10. What will be discovered too late if implementation starts now? In review round 2, that a guard has
    no test that can fail.

## 13. Final conclusion
- Can we start? Not phase 3 yet.
- What must be fixed? F-4 and F-5. The revised plan then needs the owner's approval again:
  [approval.md](approval.md) covers two phases and AC-1 to AC-5.
- Main risk if ignored? A second review rejection on untested guards of a check that widens what a
  train may merge.
