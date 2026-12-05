<!-- devkit-stage readiness result=passed attempt=6 commit=2fa8457d475960eb0f2d8865341c53117cb320b4 -->
# Readiness review: train-ci-citation-allowlist

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, tasks 3.5 to 3.7 and phase 4, once the revised plan is approved again

Round 6, on the revision for F-7, at HEAD `2fa8457d`, with tasks 3.1 to 3.4 implemented and
uncommitted. F-7 is answered in design, delta and tasks. A pass over the renamed-record and landed
clauses as a whole found no other shape that a whole train commit newly passes against the delta, apart
from one contrived name noted in section 10. Paths outside this folder are written in backticks.

## 2. Scope validation
Classification: correct. The revision narrows the renamed-record lookup, adds its scenario and test,
and adds the merge of the base as task 4.1. No scope is added.

## 3. Proposal review
One low finding on the sentence about the moved `origin/main` (section 10).

## 4. Design review
D-10 (b) now applies the lookup only when `<dir>/<slug>.md` is absent after the commit. The claim that
`releaseOnlyEdit` refuses such a copy holds at the lines cited (`a395875b`, added branch at `:2468`,
deletion branch at `:2471`). The uncommitted `joinCitationEdit` does not hold the condition yet, which
is task 3.6.

The clauses read as a whole, with `trainOwnAccepts` judging every changed path (by reading, nothing
run):

| Shape | Result for the whole commit |
| --- | --- |
| numbered copy, unnumbered record kept | refused on the copy, once task 3.6 is in |
| two numbered copies, unnumbered record kept | refused on both copies, once task 3.6 is in |
| two numbered copies, unnumbered record removed | refused on the deletion (`releaseOnlyEdit` asks for exactly one added numbered form) |
| second number of one record holding the first number's text | refused (own-slug filter) |
| numbered file in another ADR folder, or outside the ADR folders | refused (no text before; `ADR_DIRS`) |
| renamed record with a line left unrewritten | passes; the delta judges changed lines only |
| landed rewrite in a boarded change's folder, or with no record numbered | refused |
| landed rewrite of a record the commit itself adds numbered | refused (`landed` is read before the commit) |
| record of no boarded change numbered by the commit | passes, as the delta's "a record that commit numbered" says; `releaseOnlyEdit` already takes such a rename when no number was quoted |

A landed record renumbered by the same hand-made commit would still be cited by its number before the
commit, which is what the delta says. Content that differs only in file mode or in bytes the reader
cannot decode is read the same way by the existing `release-edit` item, so neither is new here.

## 5. Specs review
`openspec validate train-ci-citation-allowlist --type change --strict` passes. The new scenario "A
numbered copy beside the kept record" matches D-10 (b) and the unchanged requirement's "the file
renamed". Its refusal by the whole check rests on the new item-level test and on the unchanged
`release-edit` item.

## 6. Tasks review
Tasks 3.5 and 3.6 are executable as written. By reading, the new case is accepted by the uncommitted
code, so the red run of 3.5 can fail on it, and every existing renamed-record case removes the
unnumbered file, so 3.6 should leave them as they are and each of their conditions still alone in
refusing. AC-1 to AC-7 have tasks and a verification, and phases 3 and 4 end in a gate. No test, suite
or gate was run in this review; `/var/tmp/devkit-suite/whole-suite.lock` existed during it.

## 7. Omission detection
No further findings. The design changed after the last approval, so it needs renewal.

## 8. Execution risks (top 5 failures)
1. Cause: the new condition is checked in a fixed folder and not in the judged path's. Impact: a copy
   in the second ADR folder passes. Prevention: D-10 (b) writes `<dir>` as the folder of the path.
2. Cause: the condition is put in `recordsNumbered`. Impact: the citation rule changes for other files.
   Prevention: task 3.6 keeps it unchanged.
3. Cause: the merge of task 4.1 conflicts in `docs/openspec-flow.md`. Impact: the page loses the rule or
   the new pin. Prevention: commit phase 3 first, then run the gate of 3.7 again, as 4.1 says.
4. Cause: the edits of `proposal.md` and `tasks.md` in the merge commit leave the approval behind.
   Impact: delivery blocks. Prevention: run `deliver-check` after 4.1 and renew what it names.
5. Cause: a run started while the whole-suite lock exists. Impact: a disturbed run on both sides.
   Prevention: task 3.5 says to wait; the same holds for 3.6, 3.7 and 4.4.

## 9. Mandatory fixes before implementation
None. F-7 of attempt 5 is answered: D-10 (b) and its table row, the Risks line, the delta scenario and
tasks 3.5 and 3.6.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: [proposal.md](proposal.md) header says that of the files this
  plan names `f55c8384` changes only `docs/openspec-flow.md`. It also changes `scripts/test-map.json`,
  which D-7 of [design.md](design.md) names (one test added to the `archive-links.mjs` entry, none of
  the entries D-7 reads). Correct the sentence, and the parenthesis of task 4.1, in the merge commit of
  4.1.
- [ ] Low: `recordsNumbered` also counts a hand-made rename of `0002-alpha.md` to
  `0001-0002-alpha.md` as a numbering, reading `0002-alpha` as the slug, and the renamed-record lookup
  would then take that file. `releaseOnlyEdit` already takes the same rename when its text quotes no
  such number, and the join never writes it. If code review raises it, the fix is to skip a slug that
  itself starts with four digits and a hyphen.

## 11. Explicitly out of scope
- [ ] The assign-release step and the staleness of a branch's own records (workflow follow-up).
- [ ] Narrowing `releaseOnlyEdit`, including its width over records of no boarded change.
- [ ] Accepting `openspec/trains/<n>/` (`train-failure-record`); editing accepted ADRs.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: AC-1 to AC-7.
3. Are error behaviors defined? Yes: a refusal naming the commit and the path.
4. Are edge cases covered? Yes; see the table of section 4.
5. Are dependencies clear? Yes: task 4.1 merges the base before the last verification.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No.
8. Are any decisions implicit instead of written? None that changes what a join writes.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation continues now? Nothing found.

## 13. Final conclusion
- Can we continue? Yes, after the approval of the revised plan.
- What must be fixed? Nothing before implementation; the proposal sentence at task 4.1.
- Main risk if ignored? A stale sentence about the base that the last code review round reads as a
  claim.
