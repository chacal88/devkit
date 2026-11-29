<!-- devkit-stage readiness result=passed attempt=4 commit=5c7f2c7a8de85602c8473c11904508d83f602011 -->
# Readiness review: multi-roadmaps

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

`openspec validate multi-roadmaps --strict` passes. Round 4 re-reads the plan at `5c7f2c7a` against the merged code. The one blocker of round 3 is fixed and no decision changed.

## 2. Scope validation
Classification: correct.

## 3. Proposal review
No findings. `release.md` is present and well formed (`packs:` with `devkit-openspec: minor`, a title and a body). No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers the record.

## 4. Design review
No findings. `design.md` keeps the line anchors of the plan base on purpose; its header says so and its note for the split files maps each old test file to the new ones.

## 5. Specs review
No findings. The four spec deltas are unchanged.

## 6. Tasks review
The round 3 finding is closed.
- `tasks.md:169` (task 5.3) names `roadmap-loop-upfront-board.test.mjs` and `-check.test.mjs`; both exist.
- `tasks.md:189` (task 6.2) names `deliver-check-archive-phase.test.mjs`; it exists.
- `tasks.md:192` (task 6.3) names `conduct-check-release`, `-rows` and `-sessions` `.test.mjs`; all exist.
- Tasks 4.2 and 6.1 name `change-loop-next.test.mjs` and `project-loop-rounds.test.mjs`; both exist, and `done: 12` is already in the `SAMPLE` table (`change-loop-next.test.mjs:73`).
- The old names that remain (`roadmap-loop-upfront.test.mjs`, `deliver-check-archive.test.mjs`, `conduct-check.test.mjs`, `change-loop.test.mjs`, `project-loop.test.mjs`) appear only as "split from" notes, not as files a task asks to run.
- Anchors spot-checked at the merged code: `parseRoadmap` (`guard.mjs:1754`), `afterIdOf` use in `roadmapReport` (`guard.mjs:1792`), `roadmapRunOf` (`guard.mjs:1426`), `updateRun` and its lock (`roadmap-loop.mjs:742-745`), the `argument-hint` pin (`guard.test.mjs:2034`), the archive guidance lines (`openspec/config.yaml:75`, `plugins/openspec/skills/devkit/templates/config.yaml:69`). All match.
- Phase gates use the `--own-files` selective gate and `check.py`, as the project rules say.

## 7. Omissions
No findings. Parser input (unclosed or empty), unknown names, duplicate ids and the failure paths have scenarios and tasks, as in round 2.

## 8. Execution-readiness
Missing decisions: none. Major doubts for the next phase: 0.

## 9. Blockers
None.

## 10. Implementation simulation
The first task, 1.x, opens with red tests in the named files, which exist. Each later task names the function, the file and the test that proves it.

Top risks, all known to the plan:
1. A shared test file moved again by a sibling merge: merge the base before the last verify.
2. A message-table key missing in one language: the table test in `change-loop-next.test.mjs` catches it.
3. Two runs writing one bookkeeping file: separate file and lock per roadmap (D-5).
4. A `tick-roadmap` aimed at the wrong file: task 6.1 and 6.2 cover it.
5. An `after:` id on two roadmaps: blocked with the reason (D-2).

## 11. False-completeness check
No findings. Each task has a done-when naming a test or a command.

## 12. Mandatory questions
1. Problem defined: yes.
2. Result measurable: yes (AC-1 to AC-14 map to tasks).
3. Error behaviours defined: yes.
4. Edge cases covered: yes.
5. Dependencies clear: yes.
6. Contracts defined: yes.
7. Two readings possible: no material one.
8. Implicit decisions: none.
9. Tasks deliver the outcome: yes.
10. Discovered too late: nothing new.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? None open.
