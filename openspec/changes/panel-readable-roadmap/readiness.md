<!-- devkit-stage readiness result=failed attempt=4 commit=4ab81b60920637d3d6f5f0e413da20c7979cc42e -->
# Readiness review: panel-readable-roadmap

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high for the plan against the code; no test and no gate was run
- Ready to implement: not yet; two narrow text fixes

Reviewed at `4ab81b60`, the revision after review round 1. `openspec validate panel-readable-roadmap --type change --strict --no-interactive`: valid. `python3 scripts/check.py`: all checks passed. No test file and no suite was run, on the caller's instruction, so the phase 5 gate was not run on the base; the commits after the last recorded green gate change `openspec/` and `docs/adr/` only, by their titles and by `git show 4ab81b60`. The caller gave no verdict to follow.

| Finding of review round 1 | Fix in the plan | Buildable without guessing |
| --- | --- | --- |
| adr-reviewer F1, the Open press | ADR decision 6 narrowed to D-8 and the `devkit-panel` delta | yes, text only |
| spec-reviewer F1, a pick that comes back | D-7, delta scenario, tasks 5.1 and 5.5 | yes |
| spec-reviewer F2, a far row with no machine and no day | D-8 table, delta, tasks 5.2 and 5.6, the half-way case included | yes; its reason is wrong for one case (blocker 2) |
| spec-reviewer F3, the cuts of 120 and 400 | the three requirements of `roadmap-coordination`; `board-reads.test.mjs` B-1 to B-3 pin them | yes, text only |
| spec-reviewer F4, the words of a row of this clone outside | delta sentence and two scenarios; `blocked` in task 5.2 | no: the delta and D-8 differ (blocker 1) |
| test-coverage-reviewer F1, a held place on the outside path | tasks 5.4 and 5.9 | yes |

## 2. Scope validation
Classification: correct. No findings.

## 3. Proposal review
No findings.

## 4. Design review
Checked against the code:

- `register.tsx#readOnce` is the one place that stores a board, and `board.value` tells a read board from a failed one; `selectedOf` reads `picked` first (`model.ts:192-197`).
- `#statusText` refuses an unlisted name before it looks at an empty list (`register.tsx`, `statusText`), as P-6 says.
- `roadmap-panel.ts#outsideRow` gives an all-null row a press today; `rowStatesOf` (`register.tsx`) keeps the entry of each `outside` row with no machine.
- `outsideJsonOf` builds far rows through `rowStateOf` (`roadmap-loop.mjs:521-526`, `:595-599`); `statusBoard` calls `awayIds` with `occupiedIds` (`roadmap-loop.mjs:2950`), and a held unlisted change keeps its state entry, so task 5.4 passes with no product edit and the mutation of 5.9 moves the row to the far ones.

Ordering rules: the revision adds none without a combined case. The held place over a claim is the rule C-3 holds in a real run; R-16 covers its second call site. The words of an outside row are one state value, so no two of them hold together. The pairs no run holds are listed for the owner, as before.

Finding: blocker 2.

## 5. Specs review
Finding: blocker 1. The pick (two scenarios), the name with no roadmap and the cuts agree with D-7, D-2, D-3 and the tasks. The ADR, D-8 and the delta give the same rule for the Open press. The amendment of ADR 0042 decision 1 agrees with D-13 and task 5.7.

## 6. Tasks review
No findings. Phase 5 names a test per new rule, the two tests that expect `› loose` (`screens.test.tsx`, both S-9) and the read-only sweep that presses the outside row (`panel.test.tsx:1408`); `boardWith`'s two strings are at `panel.test.tsx:675` and `:750`, and no other assertion there was found to read its default total. `fixtures/board.ts` stays unedited (`model.test.tsx:144` pins it). The two `grep -c` checks of 5.7 print 1 each today, so they can fail. The conducting session's reruns are named: mutation (5.9), both real runs (5.10), train head (5.11), evidence (5.12).

## 7. Omission detection
No findings beyond section 9.

## 8. Execution risks (top 5 failures)
1. Cause: blocker 1 is left. Impact: the next review round finds the code and test against the delta's "on this machine". Prevention: fix the sentence now.
2. Cause: `#readOnce` clears `picked` on a failed board read. Impact: a choice is lost at every timeout. Prevention: P-1's failed read (task 5.1).
3. Cause: the outside row is told apart by `row.state` alone or by the pane's state alone. Impact: the session's row loses its press, or a row with a failed own read loses it. Prevention: D-8's table and the three S-9 cases of task 5.2.
4. Cause: the scratch project of the rerun resolves the installed pack. Impact: run 2 proves nothing. Prevention: the design's check for a `Faltam` count.
5. Cause: phase 5 edits `tasks.md`, so the plan approval is stale. Impact: the implementation is refused until the owner approves again. Prevention: ask for the approval with items 8 and 9 and the narrowed decision 6.

## 9. Mandatory fixes before implementation
- [ ] High — `specs/devkit-panel/spec.md:502-504` against `design.md:357-358` and `:644` — the delta says a row of this clone reads `espera você`, `arquivada`, "else in progress on this machine". D-8 and S-9 (task 5.2) say a row with a state whose own read failed reads `em andamento` alone, with no machine, and the code does that. The outcome has no scenario. Smallest correction: in the delta sentence, add that a row whose state the pane does not hold reads in progress with no machine, and add one scenario (the board's row has a state, the pane's read of that change failed with no earlier answer: `em andamento`, the error above, a press, no Open).
- [ ] Critical (a generalization that fails for one member) — `design.md:771-772`, also `:781-782` and the row text at `:353` — "a row of this clone [has] its entry unless its next step could not be read" is not true: an unlisted change of this clone on the previous script also has `state` null (`plugins/openspec/hooks/roadmap-loop.mjs:893`; pinned by `roadmap-board.test.mjs:1417`, `outside O-13`). Such a row becomes a plain line with no press, which the owner is not told, and the all-null row is easier to reach than "a local git read that fails or a next step that cannot be read". Smallest correction: name the previous script in both sentences and in item 4 of the list for the owner (`design.md:750-751`), and say it in the delta's scenario "A change outside never read" or accept it there as "never read". No new board key and no change to D-8's table is needed: a state still proves a row of this clone.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: D-8 (`design.md:353`) names no tone for the new plain line; the press uses `running` and the unmerged line `quiet`. Say which.
- [ ] Low, nice to have: task 5.2's "a row with a state whose own read failed" gives no words; D-8 and S-9 give them (`em andamento`).

## 11. Explicitly out of scope
- [ ] A board key that says which outside rows are of this clone (rejected in "Review round 1").
- [ ] `openspec/specs/roadmap-coordination`, "An outside row of this clone carries the state command's entry", says nothing of the previous script; that predates this change.

## 12. Mandatory review questions
1. Problem objectively defined: yes.
2. Result measurable: yes.
3. Error behaviors defined: yes; the failed own read of an outside row differs between delta and design (blocker 1).
4. Edge cases covered: yes, but for the reach of the all-null row (blocker 2).
5. Dependencies clear: yes.
6. Contracts defined: yes; no new board key.
7. Two developers could differ: only on the words of blocker 1 and the tone of section 10.
8. Implicit decisions: a previous-script unlisted change loses its press (blocker 2).
9. Tasks deliver the outcome: yes.
10. Discovered too late: blocker 1, at the next review round.

## 13. Final conclusion
- Can we start? After the two text fixes and a new round of this review.
- What must be fixed? The delta's words for a row of this clone with no state held, and the design's account of which rows of this clone carry no state.
- Main risk if ignored? A failed code review round 2 over the delta; round 1 of 2 is already spent.
