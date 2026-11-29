<!-- devkit-stage readiness result=failed attempt=3 commit=2571ac8baf0f84aa55d4178be30e101a41bff25c -->
# Readiness review: multi-roadmaps

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, until one narrow mandatory fix lands (section 9)

`openspec validate multi-roadmaps --strict` passes. Round 3 re-reads the plan after the merge of `origin/main` (`4034cd98`) against the merged code. No decision changed and every approved decision still holds. The one open finding is a set of file names in `tasks.md` that the base's split removed.

## 2. Scope validation
Classification: correct. The merge changed paths only. The two Workflow follow-ups added to `tasks.md` are retro proposals, not scope.

## 3. Proposal review
No findings. `release.md` is present and well formed. No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers the record. `docs/adr/multi-roadmaps.md` exists and is unnumbered.

## 4. Design review
Claims checked against the merged code:
- D-3: `listingIds(start, runs, ...)` exists (`change-loop.mjs:2114`) and is called by `stateEntries` (`:2128`) and `stateListing` (`:3482`), as the design says.
- D-11: the table test and `SAMPLE` are in `change-loop-next.test.mjs:65`, and `done: 12` is already in it.
- `change-loop.test.mjs` and `project-loop.test.mjs` no longer exist. `project-loop-rounds.test.mjs` exists and holds the `rounds --write` tests.
- `design.md:310-319` states the split and maps each old test file to its new files. `roadmapRunOf` (`guard.mjs:1426`), `parseRoadmap` (`:1754`), `placeFacts` (`change-loop.mjs:1717`) and `placeChange` (`:2593`) exist.
- ADR 0037 (`docs/adr/0037-fast-suite.md`), `delivery-train-after.test.mjs`, `change-loop-remote*.test.mjs`, `release-tags.test.mjs`, and the setup tests under `plugins/openspec/skills/devkit/scripts/` exist.
- The `argument-hint` pin the plan edits is at `guard.test.mjs:2034`.

## 5. Specs review
No findings. The four spec deltas are unchanged since round 2.

## 6. Tasks review
Finding 1. Critical? No: Medium. Fix class: Mandatory before implementation (project rule: a sentence about the repository is true at the commit that ships it).
`tasks.md` names test files that no longer exist on the merged base, and `tasks.md` carries no note about the split (only `design.md:310-319` does):
- `tasks.md:169` (task 5.3): `roadmap-loop-upfront.test.mjs:435-561`. It is now `roadmap-loop-upfront-board.test.mjs` and `-check.test.mjs`.
- `tasks.md:189` (task 6.2): `deliver-check-archive.test.mjs:580-598,880`. The `tick-roadmap` test is now in `deliver-check-archive-phase.test.mjs:537`.
- `tasks.md:192` (task 6.3): `conduct-check.test.mjs`. It is now `conduct-check-release`, `-rows` and `-sessions` `.test.mjs`.
`design.md` has the same stale names in the test table (lines 183, 323, 330 to 340, for example `deliver-check-archive.test.mjs:1262`, `project-loop.test.mjs:374-378`, `conduct-check.test.mjs:497`). The note at lines 310-319 covers them, so the table is acceptable. A task is not covered, because an implementer reads the task's "pass unchanged" check literally.
Smallest correction: in `tasks.md` 5.3, 6.2 and 6.3, replace each name by the file that holds the test now, and drop the old line ranges or re-derive them. The commit also edits `proposal.md` if it repeats a name (grep found none).

Finding 2. Low, Fix during implementation. The `guard.mjs`, `change-loop.mjs` and `roadmap-loop.mjs` line anchors in tasks 2.3, 2.4, 3.4, 3.3, 4.5 (`guard.mjs:1517,1544,1302`, `change-loop.mjs:1700,2575,2093-2119`) have moved (`1754`, `1426`, `1717`, `2593`). The functions are named beside each anchor, so nothing is ambiguous. These tasks are already ticked.

Phase gates are unchanged. Task 8.3 is the only open task. Its gate names `--own-files`, `check.py`, `gen-catalog.py --check`, `gen-agents.mjs --check`, `claude plugin validate .` and `openspec validate`. I ran none of them; the caller runs the long ones.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. A reader of a stale task text runs `deliver-check-archive.test.mjs` and finds no file. Prevention: finding 1.
2. A run-file reader missed (D-3). Prevention: the grep in 3.4, already run.
3. Default-run output drift. Prevention: the byte-for-byte test in 4.1.
4. `test-map.json` drift after the base's split. Prevention: `--own-files` in 8.3.
5. Live-host rules. Prevention: 8.2, done (`proof/live-session.txt`).

## 9. Mandatory fixes before implementation
- [ ] `tasks.md:169,189,192`: name the files that exist now (finding 1).

## 10. Optional improvements (within scope)
- [ ] Refresh the stale line anchors named in finding 2.

## 11. Explicitly out of scope
- [ ] Train tick resolution for named roadmaps, the status board's roadmap name and the `direct` tier of `test-map.json` (Workflow follow-up).

## 12. Mandatory review questions
1. Objectively defined: yes.
2. Measurable: yes.
3. Error behaviors: defined.
4. Edge cases: covered.
5. Dependencies: clear.
6. Contracts: defined (D-1 to D-13).
7. Two developers differ: only at the three stale file names.
8. Implicit decisions: none.
9. Tasks deliver the outcome: yes.
10. Discovered too late: nothing new.

## 13. Final conclusion
- Can we start? Yes after one text edit.
- What must be fixed? Finding 1.
- Main risk if ignored? A "pass unchanged" check that points at a file that is gone.
