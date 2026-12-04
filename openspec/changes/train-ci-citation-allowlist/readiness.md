<!-- devkit-stage readiness result=passed attempt=2 commit=b8871bcd307985f1ff65483739551596e7ba72cf -->
# Readiness review: train-ci-citation-allowlist

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 2, on the revised proposal, design, spec delta and tasks (stage attempt 2). The three findings
of round 1 are closed. Paths outside this folder are written in backticks.

| Round 1 | State | Where |
| --- | --- | --- |
| F-1: the spec promised a wider scope than the design builds | closed | `specs/reviews-check/spec.md:6-11` states the exclusions; scenarios at `:37-51` add the file form, the refused test file and release note, the refused `- ADR:` line and the record the commit did not number |
| F-2: the record selection had no test that could fail | closed | [design.md](design.md) D-6, line 228: a control and three refusals over revisions through the `join-citations` item alone; [tasks.md](tasks.md) 1.2 and 1.5 |
| F-3: a false risk about a foreign record | closed | [design.md](design.md) lines 77-81 and 316-321 now say the mask already accepts it |

The three optional notes were taken too: `--no-renames` on the 21-path command, D-2 rule 5 for a
changed `- ADR:` line, and the three-dot diff in task 2.2.

## 2. Scope validation
Classification: correct. The owner's five answers in [requirements.md](requirements.md) are covered
and no scope is added. D-2 rule 5 narrows the new acceptance to what the join writes. Stage:
ready for implementation, pending the owner's plan approval.

## 3. Proposal review
No findings. The merge base with `origin/main` is `ab50de69` and `origin/main` is `02f69625`, as the
proposal says. [release.md](release.md) reads (`devkit-openspec: patch`), no task bumps a version and
[decisions.md](decisions.md) lists no record.

## 4. Design review
No findings. No metadata or current-state artifact is required beyond the line in
`openspec/roadmaps/train.md`. Claims checked against the code at `b8871bcd` (round 1 on the same
commit, the new ones in this round):

- `trainCheck` and its lines (`plugins/openspec/hooks/deliver-check.mjs:3865`, `:3886`, `:3891`,
  `:3892`, `:3900`, `:3901`), the callers of `releaseOnlyEdit` and `releaseEditOf`, the exported
  `releaseTagOf` and `ADR_LINES`.
- `rewriteCitations` and its call sites (`plugins/openspec/hooks/release-merge.mjs:323`, `:607`,
  `:625`, `:645`); the join keeps a matching `- ADR:` line in the change's folder (`:639`, `:643`).
- The cited test lines, `scripts/test-map.json` entries and rule S1 (`scripts/test-suite.mjs:138`).
- A record numbered at `before` is accepted by the base's `releaseOnlyEdit` even in a file that
  quoted its number (read-only run of the exported function, `true`).
- AC-3 stays reachable under the revised rules: `docs/adr/git-seam-tests.md` is at `2c5bd0c1`, 0041
  is only at `66dda833`; every changed line of the two refused files is the join's rewrite (round 1),
  none of them is an `- ADR:` line, and neither file holds a NUL byte or falls outside
  `holdsCitations`.

## 5. Specs review
No findings. `openspec validate train-ci-citation-allowlist --type change --strict` passes. The
requirement and D-2 state the same set; the existing requirement
(`openspec/specs/reviews-check/spec.md:346`) is left as written and is not contradicted.

## 6. Tasks review
No findings. Every acceptance criterion has a task and a way to be verified, and both phases end in a
gate. Gate parts run on the base: `python3 scripts/check.py`, `gen-catalog.py --check`,
`gen-agents.mjs --check`, `claude plugin validate .` (passes with warnings) and `openspec validate`
pass; `test-suite.mjs --own-files --direct` and `--own-files` select no test file (only plan files
differ).

## 7. Omission detection
No findings. Unterminated and odd input of the line rule is decided in D-2; the replay's missing
commit has exit 3; rollback is stated; no migration, permission or data concern applies.

## 8. Execution risks (top 5 failures)
1. Cause: the record selection is written loosely. Impact: a rewrite for a record the commit did not
   number passes. Prevention: the selection tests of D-6, one per condition.
2. Cause: the refactor of `trainCheck` reorders or drops an accepted path. Impact: a passing train
   fails. Prevention: D-1 keeps the order; the unchanged tests of D-6 run at both gates.
3. Cause: `deliver-check.mjs` gains an import outside the three downloaded files. Impact: consumer CI
   cannot load it. Prevention: D-4 moves the function in; the three-file tests run at the last gate.
4. Cause: the sibling `train-failure-record` edits the same loop first. Impact: a conflict on the
   list. Prevention: the order in D-9.
5. Cause: the replay runs on a clone without train 32's commits. Impact: no AC-3 proof there.
   Prevention: exit 3 and the committed output.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- [ ] Changing the join, `releaseOnlyEdit` or the staleness rules of a branch.
- [ ] Accepting `openspec/trains/<n>/` (`train-failure-record`).
- [ ] Editing ADR 0042 or ADR 0044.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes, with its premise corrected against train 32.
2. Is the result measurable? Yes: AC-1 to AC-5, the replay included.
3. Are error behaviors defined? Yes: the refusal line and the replay's exit 3.
4. Are edge cases covered? Yes: D-2 rules 1-5, the spec scenarios and the D-6 tests.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: the signatures of the new functions and the ordered list.
7. Can two developers interpret this differently? Not on any behaviour found.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; a green real train
    is left as dogfood in the workflow follow-up.

## 13. Final conclusion
- Can we start? Yes, after the owner's plan approval.
- What must be fixed? Nothing.
- Main risk if ignored? Not applicable; the one to watch in review is the record selection.
