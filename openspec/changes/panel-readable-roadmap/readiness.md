<!-- devkit-stage readiness result=passed attempt=7 commit=862dac5b15362bde92e9ef14599b2a8c6d657c6d -->
# Readiness review: panel-readable-roadmap

## 1. Decision
- Status: APPROVED
- Confidence: high for the plan against the code; no test and no gate was run
- Ready to implement: yes; the plan approval is older than this spec edit, see section 11

Scope of this round: the two commits after attempt 5 (`6bd0e6e9`) that edit the delta, `bfc81cfa` and `862dac5b`, both on the requirement "The roadmap panel draws the changes outside the roadmaps" and its scenarios. `openspec validate panel-readable-roadmap --type change --strict --no-interactive`: valid. The requirement text now measures 449 characters, and no other requirement of the three deltas is over 500. `specs-strict.test.mjs` was not run.

The claim "no change of meaning", statement by statement, against `specs/devkit-panel/spec.md`:

| Old statement | Where it is now | Result |
| --- | --- | --- |
| Drawn once, after the selected roadmap's sections; heading in both languages with its count; one row per row of `outside` | requirement | same |
| The line says no roadmap lists these changes and their branch is not merged | requirement: "one explaining line"; its content: scenario "One change outside"; its words: design.md D-8 row 14 | same |
| No press on a row with no checkout here | requirement | same |
| With no machine and no day, a press only when the board's row or the pane's own read gives the state | requirement | same |
| The board gives a far row with neither no state | scenario "A change outside never read", "to which the board gives no state" | same |
| With no state from either, in progress, no machine, no press | the same scenario | same |
| A row that unfolds reads by the state the pane holds: waits (tinted) | scenario "A row of this clone waiting for the owner" | same |
| Same: archived | scenario "A row of this clone already archived" | same |
| Same: else in progress on this machine | new scenario "A row of this clone in any other state" | same |
| Board row has a state, own read failed with no earlier answer: in progress, no machine | scenario "A row of this clone whose own read failed", now worded for any own read, as the old requirement was | same |
| With no row, the block is not drawn | requirement: "only when the board's `outside` has a row"; scenario "Nothing outside" | same |

No scenario contradicts another: with a failed own read and no earlier answer the pane holds no state (`plugins/panel/hooks/register.tsx#readOnce`, the branch where `ownAnswer` has no value and there is no `last`), so the waiting, archived and "any other state" scenarios do not reach that row. `plugins/panel/hooks/roadmap-panel.ts#outsideRow` then reads `em andamento` alone. The two edited WHEN lines ("the state the pane holds for `loose`") say what the old requirement said. design.md "Review round 1" (F2, F4), "What the owner accepts with the plan" item 4, D-8's table and words, and tasks.md phase 5 (5.2, 5.6) agree with the delta.

## 2. Scope validation
Classification: correct. No findings.

## 3. Proposal review
No findings (unchanged since attempt 5).

## 4. Design review
No findings (unchanged since attempt 5). Claims re-checked for this delta: `rowStatesOf` takes the `outside` rows of this clone (`register.tsx:105-110`); `boardArgv` lists no machine (`reads.ts:70`); the explaining line's words are in `text.ts:261` and `:454`; `outsideRows` returns nothing for an empty `outside` (`roadmap-panel.ts`).

Ordering rules: the two commits add none. Four pairs have no real-run case (design.md, "What the runs cannot show"). No run can hold them: the text form takes no press, the pane's board command lists no machine, and a line has one class. The owner accepted them with the plan (item 3), and each has a named test. No finding.

## 5. Specs review
No blocker. One optional wording note in section 10.

## 6. Tasks review
No findings. No task reads the requirement's text. Since attempt 5 the diff of tasks.md on tasks 5.3 to 5.7 is ticks; 5.8 to 5.12 are open.

The phase 5 gate was not run on the base, on the caller's instruction.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
Phase 5's code is committed (`6e94ce8b`), and this round changes wording only. Grounded risks left:

1. Cause: the applied spec still refused by the strict run. Impact: the gate of 5.8 fails on AC-5. Prevention: the length is 449; 5.8 runs `--own-files` and the strict validation.
2. Cause: a later edit moves a rule back into the requirement. Impact: the same refusal. Prevention: keep new cases in scenarios.
3. Cause: the plan approval's digest predates the edit. Impact: the loop holds the next step. Prevention: the owner approves again before the delivery.
4. Cause: proof files taken before the last product commit. Impact: evidence names an old head. Prevention: tasks 5.10 and 5.11.
5. Cause: a base merge moves the canonical text of a modified requirement. Impact: the delta drops the base's rule. Prevention: the `openspec/config.yaml` rule on searching the requirement header in other open changes.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low — `specs/devkit-panel/spec.md:528` — "the state the pane holds for its change neither waits for the owner nor is `archived`" can be read to include a row for which the pane holds no state, the case of the next scenario (`:531`). The specific scenario and D-8 settle it. If the file is edited for another reason, write "the pane holds a state for its change that ...". Not worth a new approval on its own.

## 11. Explicitly out of scope
- [ ] `approval.md` (attempt 2, `97361ed0`) records plan digests taken before `bfc81cfa` and `862dac5b`. tasks.md says any edit of a plan file but a tick makes the approval stale, so expect a new owner approval. This review does not give it.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, the failed read and the unread change each have a scenario.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not materially; see section 10.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found in this delta.

## 13. Final conclusion
- Can we start? Yes, as to the plan; the approval in section 11 is the owner's.
- What must be fixed? Nothing.
- Main risk if ignored? None open.
