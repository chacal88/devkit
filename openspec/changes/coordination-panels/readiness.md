<!-- devkit-stage readiness result=passed attempt=4 commit=5b52afe6784e223ba31ab837d92ea9f15170c84c -->
# Readiness review: coordination-panels

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

This is the fourth round. The caller suggested no verdict. I judged the whole plan as it stands at `5b52afe6`. Attempt 3's only blocker is fixed. I also searched every artifact of the change for a figure that disagrees with how `roadmap-loop.mjs` counts archived lines, and found none. The Low findings below do not block.

Checks run at `5b52afe6`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `git diff --stat 4c656bd8 HEAD`: only `design.md` (one line, :434), `specs/devkit-panel/spec.md` (one line, :78) and `readiness.md` changed. No code changed, so every code anchor that attempts 1 to 3 verified still holds.
- `node plugins/openspec/hooks/roadmap-loop.mjs status` gives `default 73 de 74 prontas` and `69 arquivadas`, and lists 4 lines as `marcada no roadmap, mas não arquivada`. It also gives `compozy 0 de 1`, `coordinator 0 de 3`, `panels 0 de 2`, `suite 0 de 4` and `train 0 de 2`. That makes 74 + 1 + 3 + 2 + 4 + 2 = 86 lines, 69 of them archived.
- At the plan base `100d2730`, `openspec/roadmap.md` had 86 line ids, 72 of them ticked. 68 of those ids have a folder under `openspec/changes/archive/`.

Status of attempt 3's findings:
1. Mandatory, spec:78's count line: fixed. It now reads `still reads 69 of 74`, which matches its WHEN (:77), the count-line requirement (:50), D-7 #4 and `classifyLines` (`roadmap-loop.mjs:196,218`).
2. Low, T-18's world: fixed. design.md:434 now adds "one more ticked but not archived" line, so T-10 to T-14 also cover the `ticked` class.
3. Low, ADR decision 3's wider permission: carried, unchanged (section 10).

## 2. Scope validation
Classification: correct. No findings.

## 3. Proposal review
Low (section 10): proposal.md:34 says "1 open line of 74". This is true if "open" means unticked (73 ticked, 1 unticked). It is not an archived count, and nothing derives a panel figure from it.

## 4. Design review
I checked every archived figure in the plan against the archived-class rule (design.md:99-100; `roadmap-loop.mjs:196,218`):
- design.md:399-402 (D-13): `69 of its 74`, `69 de 86 arquivadas`, with the sum `74 + 1 + 3 + 2 + 4 + 2` correct. Matches the live `status` output above.
- design.md:9-12: "1 open line of 74" and "the other 12 open lines" in five named roadmaps, with the per-file counts 1, 3, 2, 4, 2. These are unticked counts and they match the files. They state no archived figure.
- design.md:89 (D-1's JSON example): `"name": "default"`, `"archived": 68, "total": 86`. That is the pre-split default roadmap, and 68 of 86 is the archive count at `100d2730`. So the figure agrees with the archived rule, but not with today's default board (74 lines). It is an example of the JSON's shape, with placeholder ids. The fixture is captured from real output (task 1.4), so nothing builds on it (Low, section 10).
- mockup.md:33-34, :67, :101, :142 (`68 de 86`, `Faltam 18`): dated `100d2730` and consistent with the archived count there (68 archived, 86 - 68 = 18 left).
- specs/devkit-panel/spec.md:67 (`68 archived changes`) is a hypothetical WHEN, so there is nothing to check against the tree.

## 5. Specs review
No findings. Spec:77-78 now agrees with D-13 and with D-7 #4.

## 6. Tasks review
No findings. Tasks 2.2, 3.1 and 4.1 test D-13 on the captured `fixtures/board.ts` (tasks.md:125, :147-148, :160). That follows the config's "Live roadmap" rule, because no test reads the tick of `openspec/roadmap.md`.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. to 5.: unchanged from attempt 2 and covered by the plan: the fixtures captured from real output, T-20's fixture contract, D-4's failure handling, D-12's refresh rule, and D-13's sums tested on the six real boards. Attempt 3's count-line risk is gone now that spec:78 is fixed.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have — design.md:89 — D-1's example board reads `default ... "archived": 68, "total": 86`. That was the default roadmap before the split. Today's is 74 lines with 69 archived. A reader could take 86 as the default board's total. Smallest correction: use the merged tree's `69` and `74`, or mark the block as an illustration of the shape.
- [ ] Low, Nice to have — proposal.md:34 and design.md:9-10 — "1 open line of 74" counts unticked lines. Five lines of the default roadmap are not archived. Smallest correction: "1 unticked line of 74 (69 archived)".
- [ ] Low — docs/adr/coordination-panels.md decision 3 — It still permits reading the stage header, which design.md:527-529 says no task does. Carried from attempts 1 to 3, and the design accepts it as a wider permission.

## 11. Explicitly out of scope
- [ ] Board A extras, times in the state, stage results in the state, remote change state, the waiting line's text row, changes on no roadmap (proposal non-goals; Workflow follow-up).
- [ ] Deleting the old files and `check_panel_parity` (`coordination-cleanup`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by 17 ACs, and every scenario figure agrees with the code's counting.
3. Are error behaviors defined? Yes (D-4, D-3, D-10).
4. Are edge cases covered? Yes, including the ticked but unarchived line in D-13 and T-18.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: board JSON `version` 1, tested by T-20.
7. Can two developers interpret this differently? No material divergence. D-1's example totals are illustrative (section 10).
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found. Host rules are covered by the live render in task 1.7.

## 13. Final conclusion
- Can we start? Yes, once the owner approves the plan.
- What must be fixed? Nothing mandatory. Three Low items are optional (section 10).
- Main risk if ignored? Someone reads D-1's example `86` as the default board's total. The fixture captured from real output would catch that in tests.
