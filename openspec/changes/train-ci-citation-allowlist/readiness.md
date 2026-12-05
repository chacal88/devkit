<!-- devkit-stage readiness result=failed attempt=5 commit=f126de7eb09963c082888bf1d430bc222eb4303d -->
# Readiness review: train-ci-citation-allowlist

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, one narrow fix before the gate of task 3.5

Round 5. Reviewed: HEAD `f126de7e` plus the uncommitted work of tasks 3.1 to 3.4, with the new
paragraph of design D-10 (b). The new paragraph is sound and the diff follows D-10. One condition is
missing from D-10 (b) and from the code (F-7): it lets a train commit add a file the spec refuses.
Attempt 4 approved the same condition list and missed it. Paths outside this folder are written in
backticks.

## 2. Scope validation
Classification: correct. The new paragraph narrows the line rule for the renamed record; it adds no
scope.

## 3. Proposal review
Unchanged since attempt 4. The low note on the dated `origin/main` sentence stays (section 10).

## 4. Design review
Read in the uncommitted diff of `plugins/openspec/hooks/deliver-check.mjs` and
`plugins/openspec/hooks/release-merge.mjs`:

- New paragraph of D-10 (b), the renamed record's own slug: implemented in `joinCitationEdit`
  (`records.filter((r) => r === renamed || r.slug !== renamed.slug)`). It is needed: with a second
  `docs/adr/0002-alpha.md` holding the `0001` rewrite, both numbers are in `records` and the first
  would otherwise be applied. `landed` still leaves the slug out, because `numbering` is built from
  the filtered records. The case is in the test file ("a second numbered file holding the rewrite
  under the first number is refused").
- "Two numbered copies, each holding its own number, would both pass": true of this item. Such a
  commit still fails when it deletes `docs/adr/alpha.md`, since `releaseOnlyEdit` asks for exactly one
  added numbered form. It does not fail when it keeps that file (F-7).
- D-10 (a): `landedNumber` moved with `esc`, exported and re-exported; `landed` is read from
  `ctx.adrsAt(before)`; `citationLinesNumbered` takes the optional sixth parameter and applies it only
  outside the change folders; rule 1 is unchanged.
- D-10 (b), the rest: `renamedRecord` requires a folder of `ADR_DIRS` and the exact
  `<number>-<slug>.md` name, and the unnumbered file is read from that folder.
- D-10 (f): the sentence in `docs/openspec-flow.md` follows the design.
- F-6 of attempt 4: both cases are in `plugins/openspec/hooks/delivery-train-after.test.mjs`.

Failed claim: D-10 (b) is about the record the commit renamed, but neither its conditions nor the code
require the unnumbered file to be gone after the commit (F-7).

## 5. Specs review
`openspec validate train-ci-citation-allowlist --type change --strict` passes. The delta speaks of
"the record the commit renamed", and the unchanged requirement "The train's own commits change only
releases, the roadmap and its record" allows "the file renamed" and fails any other path. F-7 is
where the code and these sentences differ.

## 6. Tasks review
Tasks 3.1 to 3.4 are ticked; 3.5 and phase 4 are open. `proof/red-3.txt` ends with
`suite: 2 files, 184 tests, 175 pass, 9 fail`; the nine failing names are the new tests not named as
guards of today, and the F-6 and second-number cases pass there as guards. The low note of attempt 4
on the combined control is answered: the control and the refusal are separate tests. No test or suite
was run in this review. `python3 scripts/check.py` was run once on this tree and passed, although the
request asked for no gate; it is not evidence for task 3.5.

## 7. Omission detection
Only F-7. `design.md` changed after approval attempt 2, so the approval is expected to need renewal.

## 8. Execution risks (top 5 failures)
1. Cause: a numbered copy added while the unnumbered record stays. Impact: the train check passes a
   commit that adds a file and renames nothing. Prevention: F-7.
2. Cause: two numbered copies beside the kept unnumbered file. Impact: both pass. Prevention: F-7.
3. Cause: the fix is made after the gates. Impact: the evidence is recorded twice. Prevention: fix it
   before task 3.5.
4. Cause: the design edit leaves the approval digest behind. Impact: delivery blocks. Prevention:
   renew the approval after the edit.
5. Cause: a gate started while another session holds the whole-suite lock. Impact: a disturbed run on
   both sides. Prevention: wait for the lock before task 3.5.

## 9. Mandatory fixes before implementation
- [ ] F-7 Medium: [design.md](design.md) D-10 (b) and `joinCitationEdit`. A commit that keeps
  `docs/adr/alpha.md` and adds `docs/adr/0001-alpha.md` with its exact rewrite now passes:
  `recordsNumbered` does not ask that the unnumbered file be removed, `renamedRecord` matches the new
  path, and the text before is read from the kept file. `releaseOnlyEdit` refuses that added file
  (its added branch asks that the former form be absent after), so this is newly accepted by this
  diff, and the unchanged requirement says such a path fails. Found by reading the code, not run.
  Smallest correction: in D-10 (b), the lookup applies only when `<dir>/<slug>.md` is absent after the
  commit; the same condition in `joinCitationEdit` (`recordsNumbered` unchanged); one refusing case
  over revisions, `docs/adr/alpha.md` on both sides and `docs/adr/0001-alpha.md` added with the exact
  rewrite. The existing renamed-record cases all remove the unnumbered file, so by reading they are
  not affected.

## 10. Optional improvements (within scope)
- [ ] Low: [proposal.md](proposal.md) header dates `origin/main` at `02f69625`; attempt 4 read
  `281e70bc` in the local ref. Update it at the next merge of the base.

## 11. Explicitly out of scope
- [ ] The assign-release step and the staleness of a branch's own records (workflow follow-up).
- [ ] Narrowing `releaseOnlyEdit` across boarded folders or for `- ADR:` lines (D-10 (c), (d)).
- [ ] Accepting `openspec/trains/<n>/` (`train-failure-record`); editing accepted ADRs
  (`git diff --stat HEAD -- docs/adr` prints nothing).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: AC-1 to AC-7.
3. Are error behaviors defined? Yes, except the kept unnumbered file (F-7).
4. Are edge cases covered? All but that one.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Yes on F-7: the design's conditions admit a copy,
   the spec's "renamed" does not.
8. Are any decisions implicit instead of written? Accepting a copy would be one.
9. Do the tasks fully deliver the intended outcome? Yes, once F-7 is in.
10. What will be discovered too late if implementation continues now? A code review finding after the
    gates and the evidence.

## 13. Final conclusion
- Can we continue? Not to task 3.5 yet.
- What must be fixed? F-7, then renew the approval.
- Main risk if ignored? The check that guards what a train merges accepts an added file that is not a
  rename.
