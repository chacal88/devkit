<!-- devkit-stage readiness result=passed attempt=5 commit=6bd0e6e94cf410bc0cf28e0ce3559546947bda82 -->
# Readiness review: panel-readable-roadmap

## 1. Decision
- Status: APPROVED
- Confidence: high for the plan against the code; no test and no gate was run
- Ready to implement: yes, phase 5, after the owner approves the revised plan

Reviewed at `6bd0e6e9`, the answer to the two blockers of round 4. `openspec validate panel-readable-roadmap --type change --strict --no-interactive`: valid. `python3 scripts/check.py`: all checks passed. No test file and no suite was run, on the caller's instruction, so the phase 5 gate was not run on the base; `git diff --stat 6bfee5de HEAD -- plugins scripts` is empty, so the product code and the tests are those of the last recorded gate. The caller gave no verdict to follow.

| Blocker of round 4 | Now | Checked against |
| --- | --- | --- |
| 1, the delta against D-8 on a row whose own read failed | closed: the requirement says such a row reads in progress with no machine, and the scenario "A row of this clone whose own read failed" states the words, the error line, the press and no Open | `plugins/panel/hooks/register.tsx#readOnce` keeps no state for a failed own read with no earlier answer, and records its error; `plugins/panel/hooks/roadmap-panel.ts#outsideRow` then reads `em andamento` alone, with no stage and no Open |
| 2, the previous script missing from the rows with no state | closed: named in D-8's table, "Review round 1", "The real runs", item 4 of the owner's list, the delta's scenario "A change outside never read", the `roadmap-coordination` sentence and task 5.2 | `plugins/openspec/hooks/roadmap-loop.mjs:893` skips an unlisted change on a usage error or the previous script; `outsideJsonOf` then gives `state` null and `lastCommit` null |

## 2. Scope validation
Classification: correct. No findings.

## 3. Proposal review
No findings.

## 4. Design review
Checked against the code:

- `outsideRow` today gives every row with `machine` and `lastCommit` null a press; D-8's new row needs `row.state` and the pane's state, and `PanelsOutside` carries `state` (`plugins/panel/types/index.d.ts`).
- The `line` row kind takes the tone `running` (`plugins/panel/hooks/rows.tsx`), as D-8 asks.
- A state still proves a row of this clone: the pane's board command lists no machine, so a far row's state is null.

Ordering rules: the revision adds none. The words of an outside row come from one state value, so no two of them hold together. The held place over a claim is held by C-3 in a real run. The pairs no run holds are listed for the owner. No finding.

## 5. Specs review
No findings. D-8's outcomes each have a scenario. The `roadmap-coordination` sentence on `state` null agrees with the canonical requirement "The JSON board survives an outside change it cannot read". ADR decision 6 speaks of roadmap lines, and D-8 and the `devkit-panel` delta give the Open press of an outside row by the state the pane holds; no contradiction.

## 6. Tasks review
No findings. Phase 5 names a test per new rule. The two existing S-9 tests of `screens.test.tsx` that expect `› loose` and `⌄ loose` are the ones the new plain line breaks. `panel.test.tsx` gives its `loose` rows a state entry (`withOutside`), so their press stays. `release.md` reads and needs no edit.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: the outside row is told apart by `row.state` alone or by the pane's state alone. Impact: the session's row loses its press, or a row with a failed own read loses it. Prevention: D-8's table and the three S-9 cases of task 5.2.
2. Cause: `#readOnce` clears `picked` on a failed board read. Impact: a choice is lost at every timeout. Prevention: P-1's failed read (task 5.1).
3. Cause: the scratch project of the rerun resolves the installed pack. Impact: run 2 proves nothing. Prevention: the design's check for a `Faltam` count.
4. Cause: phase 5 changed `tasks.md`, so the plan approval of `9e83114e` is stale. Impact: the implementation is refused. Prevention: ask for the approval again, with items 4, 8 and 9 of the owner's list.
5. Cause: the phase 5 gate is already red on the base, not run in this round. Impact: the phase stops for a defect that is not its own. Prevention: run the gate's commands before the first edit.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low, nice to have: `design.md`, "Review round 1" ("No new board key for F2" and "The real runs") cites `outside O-13` for the previous script. O-13 calls `outsideJsonOf` with empty `outsideFacts`, so it pins "no facts, state null" and not the skip at `roadmap-loop.mjs:893`. The change does not edit that line.
- [ ] Low, fix during implementation: task 5.6 says "no state"; by D-8 that is neither the board row's nor the pane's. The S-9 cases of task 5.2 pin it.

## 11. Explicitly out of scope
- [ ] A board key that says which outside rows are of this clone (rejected in "Review round 1").

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, the failed own read of an outside row included.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes; no new board key.
7. Can two developers interpret this differently? Not on anything found.
8. Are any decisions implicit instead of written? No material one.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? A base gate already red, if any: not checked here.

## 13. Final conclusion
- Can we start? Yes, once the owner approves the revised plan.
- What must be fixed? Nothing. Section 10 is optional; an edit of a plan file before the approval makes this report stale.
- Main risk if ignored? Section 10 changes nothing that is built.
