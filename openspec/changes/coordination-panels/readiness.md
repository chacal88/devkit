<!-- devkit-stage readiness result=failed attempt=3 commit=4c656bd8a4d322cf59c0c4079ee1e9e05858f714 -->
# Readiness review: coordination-panels

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

This is the third round. The caller suggested no verdict. The whole plan was judged as it stands at `4c656bd8`. The revision fixed attempt 2's blocker in design.md, but the matching spec scenario was only half edited. Its last clause still gives the old figure, so it contradicts the design, the spec's own count-line requirement and the code (section 9). The fix is two words in one spec line.

Checks run at `4c656bd8`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `git diff 86c3bdd2 HEAD`: only `design.md` (D-13's example at :399-402 and D-15's `sessionWorld` module at :421), `specs/devkit-panel/spec.md` (:77-78 and :161-163) and `readiness.md` changed. No code changed, so every code anchor that attempts 1 and 2 verified still holds.
- `node plugins/openspec/hooks/roadmap-loop.mjs status` prints `default 73 de 74 prontas` and `69 arquivadas`, and lists 4 lines as `marcada no roadmap, mas não arquivada`. `openspec/roadmap.md` has 73 `- [x]` lines and 1 `- [ ]` line.

Status of attempt 2's findings:
1. Mandatory, D-13's archived figure: fixed in design.md:399-402 (`69 of its 74`, `69 de 86 arquivadas`, and the clause that a ticked but unarchived line counts in the total and not as archived, as `/devkit status` does). The spec scenario's WHEN and its band and "› Roadmap" figures were fixed too. Its last clause was not (section 9).
2. Low, `sessionWorld`'s module: fixed (design.md:421 names `roadmap-loop-fixtures.mjs`, which exports it at :141).
3. Low, config scenario split: fixed. spec devkit-panel:161-163 now holds only the unclosed-quote case. The unreadable-file case is still D-10's (design.md:351-356) and task 2.2's.
4. Low, ADR decision 3's wider permission: carried, unchanged (section 10).

## 2. Scope validation
Classification: correct. No findings: unchanged since attempt 2.

## 3. Proposal review
No findings.

## 4. Design review
Re-derived against the code for the revised lines:
- `classifyLines` sets `archived` or `archived-unticked` only when the id is archived (`plugins/openspec/hooks/roadmap-loop.mjs:196`), and `ARCHIVED_CLASSES` is those two (:218). A ticked but unarchived line is class `ticked`, so it is outside D-1's `archived` count (design.md:99-100). That matches the new clause at design.md:400-401.
- `sessionWorld` is exported by `plugins/openspec/hooks/roadmap-loop-fixtures.mjs:141`, as design.md:421 now says.

Low: design.md:434 (T-18) still describes the merged-tree world as "a default roadmap with every line archived but one". This is a test world's shape, not a figure the panels show, so it does not block (section 10).

## 5. Specs review
One finding, the Mandatory fix in section 9: the last clause of the "The work is on the named roadmaps" scenario (specs/devkit-panel/spec.md:78).

## 6. Tasks review
No findings. Tasks 2.2, 3.1 and 4.1 test D-13 on the real `fixtures/board.ts` (tasks.md:125, :147, :160). Task 3.1's "each board's own count line" will assert whatever figure the board's `archived` gives. That figure is 69, which is why the spec's 73 must go.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: spec:78 says the default board's count line reads `73 of 74`, but D-7 #4 (design.md:254) draws it from the board's `archived`, which is 69. Impact: the implementer either breaks D-7 #4 to meet the scenario, or meets D-7 and fails the scenario at the AC-17 real run. Prevention: fix spec:78 (section 9).
2. to 5.: unchanged from attempt 2 and covered by the plan (the fixtures captured from real output, T-20's contract test, D-4's failure handling, D-12's refresh rule).

## 9. Mandatory fixes before implementation
- [ ] Medium, Mandatory before implementation — specs/devkit-panel/spec.md:78 — The THEN ends "and the `default` board's own count line still reads 73 of 74". Its own WHEN (:77) says that board has 69 of 74 archived. The count line is "N of M changes archived" (spec:50; design.md:254 D-7 #4, fed by the board's `archived`), and `archived` leaves ticked but unarchived lines out (design.md:99-100, `roadmap-loop.mjs:196,218`). So the line reads 69 of 74. The scenario is a testable claim that the code cannot meet, and it contradicts D-13 and the requirement above it. — Smallest correction: change `still reads 73 of 74` to `still reads 69 of 74` (optionally `69 of 74 ... 5 left`).

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have — design.md:434 (T-18) — "a default roadmap with every line archived but one" describes a world shaped like the tree before the 4 ticked-unarchived lines existed. Either say "every line ticked but one", or add one ticked-unarchived line to that world so T-10 to T-14 cover the class that caused attempt 2's finding.
- [ ] Low — docs/adr/coordination-panels.md decision 3 — It still permits reading the stage header, which design.md:527-529 says no task does (carried from attempts 1 and 2, accepted in the design as a wider permission).

## 11. Explicitly out of scope
- [ ] Board A extras, times in the state, stage results in the state, remote change state, the waiting line's text row, changes on no roadmap (proposal non-goals; Workflow follow-up).
- [ ] Deleting the old files and `check_panel_parity` (`coordination-cleanup`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by 17 ACs. One scenario figure is wrong (section 9).
3. Are error behaviors defined? Yes (D-4, D-3, D-10).
4. Are edge cases covered? Yes, including now the ticked but unarchived line in D-13.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: board JSON `version` 1, with T-20.
7. Can two developers interpret this differently? Only on the default board's count line, because spec:78 contradicts D-7 #4 and its own WHEN.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? At task 3.1 or the real run of task 6.1, the default board reads `69 de 74` where the spec scenario promises 73.

## 13. Final conclusion
- Can we start? No. One spec line to fix, then readiness again.
- What must be fixed? specs/devkit-panel/spec.md:78: the default board's own count line reads 69 of 74, not 73 of 74.
- Main risk if ignored? The board count line gets "corrected" to count ticked lines so it meets the scenario. Then the board, the band and `/devkit status` disagree about how many lines are archived.
