<!-- devkit-stage readiness result=passed attempt=7 commit=d07d7fc4ad9db9876bae9554ae5a89f33c6bffc9 -->
# Readiness review: train-ci-citation-allowlist

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, the rest of task 4.1 and tasks 4.2 to 4.4

Round 7, after the merge of `origin/main` (`51b66da9`) in `d07d7fc4`, with phase 3 committed in
`e730de16`. The merge commit carries the edits of `proposal.md` and `tasks.md`, and brings nothing that
changes the plan. One low finding on the edited sentence. Paths outside this folder are written in
backticks.

## 2. Scope validation
Classification: correct. The edits since attempt 6 are one sentence of [proposal.md](proposal.md), the
parenthesis of task 4.1, the ticks of 3.5 to 3.7, the approval record and proof files. The design and
the delta are unchanged.

## 3. Proposal review
The new sentence is true on the merged range: `51b66da9` holds trains 37 to 40, and the range from
`02f69625` changes `docs/openspec-flow.md` and `scripts/test-map.json`. The list is one file short
(section 10).

## 4. Design review
Checked at `d07d7fc4`:

- Against `origin/main`, the product diff is the five files of this change:
  `docs/openspec-flow.md`, `plugins/openspec/hooks/deliver-check.mjs`,
  `plugins/openspec/hooks/release-merge.mjs` and the two test files.
- The merged flow page holds both the line rule and the `v0.58.1` pin of the base, and the
  `devkit-openspec` manifest reads `0.58.1`.
- D-7 still holds on the merged `scripts/test-map.json`: the direct entry of `deliver-check.mjs` has
  14 files and the one of `release-merge.mjs` has 1, and `docs/openspec-flow.md` has three `files`
  tests. The base added one test to the `archive-links.mjs` entry only.
- `openspec/config.yaml`, `CLAUDE.md` and the `reviews-check` main spec are not in the merged range.
- F-7: `joinCitationEdit` (`plugins/openspec/hooks/deliver-check.mjs:2525-2540`) reads the unnumbered
  text only when that file is absent after the commit, in the folder of the judged path;
  `recordsNumbered` is not where the condition lives. This matches D-10 (b).

## 5. Specs review
`openspec validate train-ci-citation-allowlist --type change --strict` passes. No finding.

## 6. Tasks review
Task 3.5: `proof/red-3b.txt` ends with `81 tests, 80 pass, 1 fail`, the failure being the numbered-copy
test. Task 3.7: `proof/gate-3.7.txt` records `22 files, 1855 tests, 1855 pass` and
`all checks passed`, before the merge. Task 4.1 is rightly unticked: `git merge-base --is-ancestor
origin/main HEAD` exits 0 and the validation passes, and its gate run after the merge is the
conductor's, in progress; its result was not read here. `git diff --stat origin/main...HEAD -- docs/adr`
and `git diff --stat HEAD -- docs/adr` print nothing. No test, suite or gate was run in this review.

## 7. Omission detection
No further findings. [evidence.md](evidence.md) is the record of the first round; tasks 4.2 to 4.4 and
the verification record it again.

## 8. Execution risks (top 5 failures)
1. Cause: the gate after the merge is red. Impact: task 4.1 is not done. Prevention: it is run before
   the tick and gets its own evidence row.
2. Cause: `origin/main` moves again before the last verification. Impact: evidence and reviews may go
   stale. Prevention: task 4.1's `merge-base` command, run again before 4.4.
3. Cause: the replay of 4.2 differs on the finished code. Impact: AC-3 unproven. Prevention: task 4.2
   names the two lines it must print.
4. Cause: the approval predates the merge-commit edits and this report. Impact: delivery may block on
   it. Prevention: run `deliver-check` and renew what it names.
5. Cause: an edit of a plan file after the evidence. Impact: the records are made twice. Prevention:
   make the low correction of section 10 before task 4.4, or leave it.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low: [proposal.md](proposal.md) header lists two of the files this plan names as changed by the
  merged range. `openspec/roadmaps/train.md`, named two lines above, changed too; the line of this
  change in it did not. The correction proposed in attempt 6 missed this file as well. Add it to the
  sentence, before the evidence is recorded.
- [ ] Low, carried from attempt 6: `recordsNumbered` counts a hand-made rename of `0002-alpha.md` to
  `0001-0002-alpha.md` as a numbering. The join never writes it. If code review raises it, skip a slug
  that itself starts with four digits and a hyphen.

## 11. Explicitly out of scope
- [ ] The assign-release step and the staleness of a branch's own records (workflow follow-up).
- [ ] Narrowing `releaseOnlyEdit`.
- [ ] Accepting `openspec/trains/<n>/` (`train-failure-record`); editing accepted ADRs.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: AC-1 to AC-7.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes, as read in attempt 6.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation continues now? Nothing found.

## 13. Final conclusion
- Can we continue? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? A code review remark on the incomplete file list of the proposal.
