<!-- devkit-stage readiness result=passed attempt=7 commit=662359cdcb44ab2c03c662e955f8933dc7028b2b -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, for phase 4's remaining tasks (4.6 to 4.10)

Round 7 judges the plan after the planner's fix `fc6f9ed5` (proposal.md marker attempt 2) against the tree merged with `1ec70d1e`. `openspec validate git-seam-tests --type change --strict --no-interactive` reports the change valid. I ran no test file. No blocker is open.

Blockers: none.

## 2. Scope validation
Classification: correct. The fix edits only the plan's record of tests already written in task 4.3; it adds no behaviour.

## 3. Proposal review
No finding. The proposal's counts (71 test files, 52 + 13 + 6) are unchanged and agree with design.md.

## 4. Design review
Round 6 findings, re-derived:
- Blocker (D-11 omits M-1 and the third pin): closed.
  - `design.md` D-11 now lists `M-1` (line 479 of `plugins/openspec/hooks/git-seam.test.mjs`, whose title matches the test's text) with invariant, layer (the data of `scripts/test-map.json`, `files` and `shared`) and suite (`git-seam.test.mjs`).
  - The pins section reads "The map's three pins" and carries a third table row for `test-map-hub-links AC-3` and `AC-4` (`KEPT_HUB_READERS`, line 1155). `plugins/openspec/hooks/test-suite.test.mjs` holds `'git-seam'` in the `change-loop.mjs` list (line 1163) and in the `deliver-check.mjs` list (line 1176), and the loop at line 1215 calls `hubLinkProblems`. The row's edit text matches the code.
  - The D-13 sentence and the files-to-modify list say "three pins". Task 4.3's check (tasks.md:176 to 179) already names the three pins.
- Low (design.md:26 count): closed. The text now states the counting rule, `grep -cE '^\s*test\('`, giving 193, and 179 at the top level. I ran both greps on `plugins/openspec/hooks/roadmap-named.test.mjs` and got 193 and 179.

Remaining note, Low, Nice to have: `tasks.md:68` (done task 1.2) still says "the map's two pins". That was true of the commit of task 1.2, and the done task is a history record. No action is needed.

## 5. Specs review
No finding. `specs/test-suite/spec.md` is unchanged since round 6 and the fix adds no outcome row.

## 6. Tasks review
No finding. Tasks 4.1 to 4.5 are ticked and 4.3's check names the three pins. The remaining tasks (4.6 to 4.10) are unchanged and executable. `release.md` is present and no task bumps a version or numbers an ADR.

## 7. Omissions
No finding.

## 8. Execution-readiness test
No missing decision, no undefined behaviour, no open question that blocks the next phase. Major doubts: 0.

## 9. Simulated implementation and top risks
No finding that changes the verdict. The residual risk is a map pin falling out of step with a later map edit; D-11 now names all three pins, so the implementer of 4.6 to 4.10 can find each one.

## 10. False-completeness check
No finding. D-11's three-pin table now matches the code, and the M-1 entry matches the test's real title and line.

## 11. Mandatory questions
1. Problem objectively defined: yes.
2. Result measurable: yes, by the checks in each task.
3. Error behaviours defined: yes (D-5, D-7).
4. Edge cases covered: yes.
5. Dependencies clear: yes.
6. Contracts defined: yes.
7. Two developers interpreting this differently: no material divergence found.
8. Implicit decisions: none found.
9. Tasks fully deliver the outcome: yes.
10. Discovered too late: nothing new.

## 12. Findings table
| # | Severity | Fix class | Artifact | Note |
|---|---|---|---|---|
| 1 | Low | Nice to have | `tasks.md:68` | Done task 1.2 says "two pins", true at its own commit. No action. |
