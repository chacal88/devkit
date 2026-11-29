<!-- devkit-stage readiness result=failed attempt=2 commit=86c3bdd2ad2c599ea12fcd386fc78c525332ecef -->
# Readiness review: coordination-panels

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

All four blockers of attempt 1 are fixed. This round found one new Mandatory finding (section 9). It is a wrong figure in D-13's worked example, which the revision added. The fix is a few words in design.md. The caller suggested no verdict. The facts it gave (HEAD `86c3bdd2`, ADR decision 3 widened, `check.py` passing, `plugin test plugins/panel` at 170 pass and 0 fail) were checked against the tree where they could be. The whole plan was reviewed again.

Checks run at `86c3bdd2`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid, 0 errors.
- `git merge-base --is-ancestor origin/main HEAD` exits 0 (local `origin/main` is `1ec70d1e`; no fetch was made).
- `git diff e8caf4fa HEAD --stat`: only the plan files, `readiness.md` and `docs/adr/coordination-panels.md` changed. No code changed, so every code anchor that attempt 1 verified still holds.
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang en`: 12.8 s. It prints `default 73 of 74 done` and the count line `0 open of 4 · 1 in the queue · 69 archived`, and lists 4 lines as "ticked on the roadmap but not archived".

Status of the attempt-1 blockers:
1. Several boards: fixed. D-13 "Several boards: one rule" (design.md:393-402), D-7 #6/#7, D-8 #15, D-11 #2, the new spec requirement "The figures for the whole project count every roadmap" with three scenarios (spec devkit-panel:70-86), and tasks 2.2, 3.1, 4.1 and 6.1.
2. Test table: fixed. All 101 `test(` lines of `panel.test.tsx` appear in the table rows design.md:465-480, with no line left out and none extra. The group names match the file (`AC-5 child-sessions-with-icons` :618, `AC-8 buttons-visibly-fill` :1323-1409, `AC-9 band-shows-conducted-change` :1805/:1830/:1881, each with a fate). Task 1.5 removes the band cases, and 3.1 and 5.1 replace them.
3. Record and proposal: fixed. proposal.md:141-144 says "None" and cites decision 3. docs/adr/coordination-panels.md decision 3 now covers the config read for the change panel header's driver and ship mode.
4. Parsers: fixed. D-3 (design.md:175-182) states `readPhases`' fence rule, and it matches `fencedLines`/`parseTasks` (`plugins/openspec/hooks/deliver-check.mjs:591-638`) line for line: three or more backticks or tildes; closed by at least as many of the same character; an unclosed opener opens no fence and the scan resumes after it. An empty text gives no phases. D-10 (design.md:351-356) covers empty, non-YAML, an unclosed quote, a mapping, a block scalar and a comment. D-15 and task 2.2 carry each case. Spec scenarios "Tasks inside a fenced block", "An empty tasks file" and "An empty or unreadable config" were added.

## 2. Scope validation
Classification: correct

The scope is unchanged from attempt 1. The new non-goal (design.md:71-74: an unfinished change on no roadmap is on no board) and its Workflow follow-up line (tasks.md:230-231) close the earlier Low finding.

## 3. Proposal review
No findings. proposal.md:32-36 states the several-roadmaps rule, and :34-35's "1 open line of 74" matches the tree.

## 4. Design review
Verified again at `86c3bdd2`:
- The `roadmap-loop.mjs` anchors hold: `classifyLines` :188, `entriesOf` :224, `boardOf` :597, `boardRows` :613 (rows :643-655, unfinished :656-657), `stateRow` :702, `collectRoadmap` :809, phaseTotals :891-897, `statusJson` :1638, `roadmapRows` :1675, `statusCmd` :1687, `main` :2056.
- D-2's table covers every class `classifyLines` produces. Classes `blocked` and `elsewhere` are not table rows, but `entriesOf` (:230-239) turns them into placed and remote entries, so they reach the table's "placed entry" and "remote entry (`far`)" rows, as `boardRows` :646-648 does.
- `ARCHIVED_CLASSES` is `['archived', 'archived-unticked']` (`roadmap-loop.mjs:218`), as D-1's `archived` count says. `archivedDates` is at `change-loop.mjs:1999` and `archivedOnDefault` at :2023.
- `SCHEMA_RE` is at `plugins/panel/hooks/project.ts:22`, as D-10 cites, and `locateChecker` is at :84.
- The `scripts/test-map.json` keys `files["plugins/panel/"]` :1442, `files["plugins/openspec/hooks/roadmap-loop.mjs"]` :1193 and `direct[...]` :1614 exist.
- `guard.test.mjs:2276-2280` anchors the end of the line with `\)$`, so the change task 5.3 plans is needed.
- `roundRepo` (`test-fixtures.mjs:368`) and `world` (:870) exist.

Failed against the tree:
- **D-13's worked example misstates the default board's archived count.** design.md:399-402 says "the default board has nothing in progress and 73 of its 74 lines archived", and that the band reads `73 de 86 arquivadas`. D-1 (design.md:99-100) and `boardRows` (`roadmap-loop.mjs:660`) count `archived` and `archived-unticked` lines only. On the tree, 4 default lines are `ticked` but not archived (`evidence-attempts-by-failure`, `own-files-by-content`, `release-pin-is-a-release-file`, `test-private-tmpdir`). `status` prints `69 archived`. The `73` is `roadmapRows`' "done" (ticked) count, a different figure. So D-13's rule yields `69 de 86` and the default board's own line `69 of 74 changes archived. 5 left.`, not the stated `73`. This is Mandatory 1.
- D-15 places `sessionWorld` in `test-fixtures.mjs` (design.md:419-420). It is in `roadmap-loop-fixtures.mjs:141`. This is Low (section 10).

## 5. Specs review
- No findings that block. The new requirement "The figures for the whole project count every roadmap" has testable scenarios. Its "73 of 74" (spec devkit-panel:77-78) is a hypothetical WHEN, so it stays valid whatever the tree holds.
- Low: the scenario "An empty or unreadable config" (spec devkit-panel:161-163) says that for an unreadable file "every value reads as its default, and the other values are drawn". D-10 (design.md:352-353) says that with every default no schema is read, so the pane draws its one line and the help panel is never drawn. The "every value" half therefore cannot be observed on the help panel. The model test of D-15 covers it at the `readProject` level (section 10).

## 6. Tasks review
- Every AC has a task (tasks.md:23-41). The phase gates name `--own-files --direct` and `check.py`. 5.9 is the evidence gate with `--own-files`, and 6.9 is verification only, with no second selective run. This follows config.yaml `Gates`.
- `release.md` reads (two `minor` packs, a title and a body). No task bumps a version or numbers the record. decisions.md lists the record unnumbered.
- Task 1.4 now has the stop rule for a `status --board` above 100 s (the earlier optional item).
- No findings.

## 7. Omission detection
- Parsers, validation, error handling, a read past its limit (D-4: each read keeps its last good answer), idempotency, read-only, rollback and migration: covered.
- No new omissions.

## 8. Execution risks (top 5 failures)
1. Cause: D-13's `73` example is followed instead of D-1's rule, by counting ticked lines as archived / Impact: the panels' archived count drifts from `/devkit status`'s `69 archived`, or the real run of AC-17 is recorded as a mismatch with the design / Prevention: Mandatory 1.
2. Cause: six `collectRoadmap` runs in one `status --board` (one `status` takes 12.8 s here, so about 77 s for six) beside the 15.9 s listing on a loaded machine / Impact: the 100 s stop rule of task 1.4 trips, or reads time out in use / Prevention: task 1.4's measurement and stop rule, and D-4's last-good answer (planned).
3. Cause: the `boardRows` refactor onto `boardPlaces` changes a padded row or the block order / Impact: `/devkit status` text drifts / Prevention: T-9's golden constant and the board test files in task 1.3 (planned).
4. Cause: the host refuses an element the design assumes (`Link file://`, a percentage-width Box, `ui.open` options) / Impact: screens drawn wrong / Prevention: the live skeleton of task 1.7 before phase 2 (planned).
5. Cause: a base merge before the real run changes the roadmap files (lines archived, or a board added) / Impact: `fixtures/board.ts` and the "six boards" of tasks 1.4 and 6.1 no longer match the tree / Prevention: the fixture is a constant (config.yaml `Live roadmap`), and 6.1 records the tree it ran on. No finding.

## 9. Mandatory fixes before implementation
- [ ] Medium — design.md:399-402 (D-13, "Several boards: one rule") — The worked example says the default board has "73 of its 74 lines archived" and that the band reads `73 de 86 arquivadas`. By D-1's own definition (design.md:99-100; `ARCHIVED_CLASSES`, `roadmap-loop.mjs:218`; `boardRows` :660) the tree gives 69: 4 default lines are ticked but not archived, and `status` prints `69 archived`. An implementer or the pr-verifier who checks the fixture and the real run against D-13 meets a figure the code never produces, and may "fix" the count to include ticked lines, which would split the panels from the text board's archived count. CLAUDE.md has reviews read the plan files as claims about the code. — Smallest correction: state the tree's figures (`69 de 86`; the default board's own line `69 of 74`, `5 left`), and add one clause that a line ticked but not archived counts in `total` and not in `archived`, as `status-count` does. An alternative is to drop the literal figures and keep the rule.

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation — design.md:419-420 (D-15) — `sessionWorld` is exported by `plugins/openspec/hooks/roadmap-loop-fixtures.mjs:141`, not by `test-fixtures.mjs`. Name the right module.
- [ ] Low, Nice to have — specs/devkit-panel/spec.md:161-163 — Split the scenario. One case is an unclosed quote: that value is its default and the others are drawn. The other is an unreadable file: no schema, so the pane's one line. This matches D-10 (design.md:352-353).
- [ ] Low — docs/adr/coordination-panels.md decision 3 — It still permits reading the stage header, which design.md:527-529 says no task does (carried from attempt 1, accepted in the design as a wider permission).

## 11. Explicitly out of scope
- [ ] Board A extras, times in the state, stage results in the state, remote change state, the waiting line's text row, changes on no roadmap (proposal non-goals; Workflow follow-up).
- [ ] Deleting the old files and `check_panel_parity` (`coordination-cleanup`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (proposal "Why"; the five mocks).
2. Is the result measurable? Yes, by 17 ACs. D-13's example figure is wrong (Mandatory 1), but the rule it illustrates is measurable.
3. Are error behaviors defined? Yes: D-4 (failure, timeout, version, usage error, rate limit), and D-3 and D-10 for the parsers.
4. Are edge cases covered? Yes: no roadmap, only named roadmaps, the work on named boards, an id on two boards, another machine, no `stages`, 20/21 archived, fences, empty files.
5. Are dependencies clear? Yes (the archived dependencies; the `helper-conductor` note).
6. Are contracts defined? Yes: the JSON board `version` 1, with the fixture contract test T-20.
7. Can two developers interpret this differently? Only on whether a ticked, unarchived line counts as archived, because D-13's example contradicts D-1 (Mandatory 1).
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? At the real run of task 6.1, the band reads `69 de 86` where the design promised `73 de 86`.

## 13. Final conclusion
- Can we start? No. One narrow fix in design.md, then readiness again.
- What must be fixed? D-13's worked example (design.md:399-402): use the tree's archived figure, and say how a ticked but unarchived line counts.
- Main risk if ignored? The panels' archived count is "corrected" to the example, so the panels and `/devkit status` disagree on the same roadmap, or the AC-17 evidence is recorded against a figure the code cannot give.
