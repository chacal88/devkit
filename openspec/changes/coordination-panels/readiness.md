<!-- devkit-stage readiness result=passed attempt=6 commit=f02aa14bee330048d0e96b423868d0198a86d523 -->
# Readiness review: coordination-panels

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

This is the sixth round. The caller suggested no verdict. I judged the whole plan as it stands at `f02aa14b`. The plan was approved in round five. Then the implementer stopped at task 1.2 for two reasons:
- design.md D-1 used the key `archived` twice in one roadmap object, once for the count and once for the id list;
- `boardJsonOf` had no source for a round heading with no line.

HEAD revises the plan (attempt 3) to fix both. The revision is consistent, and every code claim it adds holds. One new Low item and one carried Low item do not block.

Checks run at `f02aa14b`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `git diff --stat 81731360 HEAD`: only the plan files changed. These are `design.md`, `proposal.md`, the three spec deltas and `tasks.md`, plus `approval.md`, `readiness.md` and the ADR's status lines. No code changed, so the code anchors that attempts 1 to 5 verified still hold.
- `git merge-base --is-ancestor origin/main HEAD`: true. This matches task 1.1 being ticked.
- I counted the roadmap lines at HEAD:
  - `openspec/roadmap.md` has 74 lines, 1 unticked.
  - `compozy` has 1, `coordinator` 3, `panels` 2, `suite` 4 and `train` 2, all unticked.
  - Total 86. This matches design.md:9-12 and the `69 de 86` of D-13 (design.md:411).

The nested form, checked against every consumer of the board's keys:
- D-1: the JSON example (design.md:89-102) and the key rule (design.md:104-106) say that `archived` is always the count and `groups.archived` always the id list. design.md:114 and :118 use `groups.archived` and `groups.inProgress`.
- D-2: the table's `group` column (design.md:134-147) names the key under `groups` on every row.
- D-7, the element map: #4 (design.md:263) reads the counts `archived` and `total`. #10, #11, #13 to #16 read `groups.*`. #17 (design.md:276) reads both, the count and the ids, explicitly.
- D-13, the sums (design.md:398, :404-405): `actingCount` and `inProgressSum` read `groups.inProgress` and `groups.stuck`. `archivedSum` and `totalSum` read the top-level counts.
- D-15:
  - T-1 to T-7 (design.md:432-438) name the nested groups. T-7 also pins the exact key sets of the roadmap object and of `groups`, and that the count is a number.
  - T-20 (design.md:450-454) lists every key path in the nested form.
  - The model tests (design.md:459-461) sum the in-progress groups.
- Task 1.6's skeleton line `<name> · <archived> de <total>` (tasks.md:99) reads the counts. That is unambiguous under the new key rule.
- Specs: the new scenario "One key per field" (roadmap-coordination spec.md:21-23) states the same key sets. The other spec scenarios and the ADR (`docs/adr/coordination-panels.md:49-53`) name the groups in prose only, so the nesting changes nothing there.
- A search of `design.md`, `tasks.md` and `mockup.md` for an un-nested group key (`` `inProgress` ``, `` `ready` ``, `` `waiting` ``, `` `stuck` ``, `` `archived` `` not under `groups.`) finds only these: classifyLines classes (design.md:28, :141-147), the `archived` set of `collectRoadmap` (:116), the count (:104-107, :263, :276, :405, :436-437), and a state reason (mockup.md:152). None of them is a board group read flat.

The rounds source, checked against the code:
- `listRoadmaps(root).roadmaps` entries are `{ name, file, rounds: parseRoadmap(text) }` (`plugins/openspec/hooks/guard.mjs:1682`, `:1697-1706`).
- `parseRoadmap` gives `{ title, items }[]` and pushes a heading with no line as a round with empty `items` (`guard.mjs:1754-1775`, `:1761`). This is what D-1 (design.md:84-86) and T-11 rely on.
- `classifyLines` keeps only `round: round.title` on each line and skips a later duplicate id (`plugins/openspec/hooks/roadmap-loop.mjs:189-195`). That confirms both "the facts' `lines` carry only each line's round title" and "a later duplicate counts in no round" (design.md:85-86, :111-113).
- `collectRoadmap` already calls `listRoadmaps(start).roadmaps` (`roadmap-loop.mjs:818`). `statusCmd` can read the same list without widening the facts, as design.md:87 says.
- `roundLabelOf` returns `null` for a title with no `Round <label>:` (`guard.mjs:1667-1670`). That matches the "title when it gives `null`" fallback (design.md:111).
- The board's own archived count uses `ARCHIVED_CLASSES` (`roadmap-loop.mjs:218`, `:660`). That matches "counts in the total and not as archived, as `/devkit status` counts it" (design.md:409-410).

Status of attempt 5's findings:
1. Low, `docs/catalog.md` listed as modified: fixed. design.md:519-523 and the Modify list (:597-601), proposal.md:126-128 and tasks.md:191 now say it does not change.
2. Low, requirements.md:37 and :64 still name the pack manifest: carried (section 10).
3. Low, D-1's example totals: fixed (`69` of `74`, design.md:92).
4. Low, "open" means unticked: fixed (design.md:9-10, proposal.md:34).
5. Low, ADR decision 3's wider permission: carried. design.md:547-551 states it.

## 2. Scope validation
Classification: correct. The revision changes only the JSON's shape and the source of the rounds, and adds no behaviour. No findings.

## 3. Proposal review
No findings. proposal.md:59 (AC-4) and :32-35 are prose and agree with the nested form.

## 4. Design review
One Low item (section 10). design.md:101 prints `invalid` as a list of path strings. `listRoadmaps` gives `{ file, why }` objects (`guard.mjs:1681`, `:1689`). D-1 does not say that the board maps them to `.file`, sorted as `roadmapRows` does (`roadmap-loop.mjs:1683`). The example, T-14 and T-20's "same JSON type" against a real-output fixture make strings the plain reading, so this is not a blocker.

## 5. Specs review
No findings. The new scenario "One key per field" (roadmap-coordination spec.md:21-23) gives D-1's key rule a testable outcome, and T-7 tests it.

## 6. Tasks review
No findings. Task 1.1 is ticked and its ancestor check holds at HEAD. Tasks 1.2 and 1.3 take T-1 to T-20 of the revised D-15 unchanged in wording, and T-20 waits on 1.4's fixture as before (tasks.md:67). With `release.md` present, no task bumps a version, edits `CHANGELOG.md` or numbers an ADR.

## 7. Omission detection
No findings beyond section 4's `invalid` shape.

## 8. Execution risks (top 5 failures)
1. A developer builds `rounds` from the facts' `lines` and loses empty headings. Prevented by D-1's explicit `rounds` argument (design.md:84-87) and T-11.
2. The count and the id list collide again. Prevented by D-1's key rule and by T-7's exact-key assertion.
3. The fixture and `boardJsonOf` drift across the two packs. Prevented by T-20's two-way key-path check with types.
4. A sum is read from the default board alone. Prevented by D-13 and the six-board model and screen tests.
5. `status --board` is slow with six roadmaps. Prevented by the 100 s stop in task 1.4 and the last good answer of D-4.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have — design.md:101 (D-1) — `invalid` is printed as path strings, while `listRoadmaps` gives `{ file, why }` objects. Smallest correction: one bullet saying `invalid` is the `file` of each `listRoadmaps(start).invalid` entry, sorted as `roadmapRows` sorts them.
- [ ] Low, Nice to have — requirements.md:37 and :64 — they still say the pack manifest follows. Smallest correction: one line noting the coordinator's decision of 2026-11-29. Carried from attempt 5.
- [ ] Low — docs/adr/coordination-panels.md decision 3 — it permits reading the stage header, which no task does (stated at design.md:547-551). Carried.

## 11. Explicitly out of scope
- [ ] The `devkit-panel` manifest description (`coordination-cleanup`; Workflow follow-up, tasks.md:236-239).
- [ ] The Board A extras, times in the state, stage results in the state, remote change state, the waiting line's text row and changes on no roadmap (Workflow follow-up, tasks.md:225-231).
- [ ] Deleting the old files and `check_panel_parity` (`coordination-cleanup`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by 17 ACs, each mapped to tasks (tasks.md:23-41).
3. Are error behaviors defined? Yes (D-4, D-3's fence rule, D-10).
4. Are edge cases covered? Yes. This revision adds round headings with no line and duplicate ids (T-11).
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes. The board JSON is `version` 1 with exact key sets (D-1, T-7, T-20, the spec scenario "One key per field").
7. Can two developers interpret this differently? Only in the minor `invalid` element shape (section 10), which the example settles.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found. The two defects the implementer hit are closed in the plan and pinned by T-7 and T-11.

## 13. Final conclusion
- Can we start? Yes, once the owner approves the revised plan. The plan's hash in `approval.md` was taken before `f02aa14b`.
- What must be fixed? Nothing mandatory. Three Low items are optional (section 10).
- Main risk if ignored? A developer could print `invalid` as objects. T-20's fixture of real output would catch the mismatch at task 1.4.
