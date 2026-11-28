<!-- devkit-stage readiness result=passed attempt=12 commit=a2fc65dde4611d50b3eb9d8fca6bd3b274858924 -->
# Readiness review: helper-conductor

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. No blocker. Two Low notes remain, both for implementation.

Round 12, on a2fc65d, after round 11 (e7607fc, APPROVED). Changed since: the merge of `origin/multi-roadmaps` (89bb20f), field fact 13 (`requirements.md` attempt 8, AC-22), and the revised `proposal.md`, `design.md`, `tasks.md`, both spec deltas, `docs/adr/helper-conductor.md` and `decisions.md`. `openspec validate helper-conductor --strict` passes. `python3 scripts/check.py` and `gen-catalog.py --check` pass on the branch. No fetch was run. `release.md` is unchanged (`packs:` with two minor bumps, `marketplace: minor`).

## 2. Scope validation
Classification: correct. Field fact 13 widens AC-22 by two rules (the live documents' tests before an `openspec/`-only merge, and no merge during a train). Both are in the proposal, the design (D-25), the spec delta (two requirements, seven scenarios) and tasks 2.15, 6.4. The multi-roadmaps merge changes the plan's wording (a run file and a lock per roadmap, one scheduled task per project), not its scope.

## 3. Proposal review
No findings. `proposal.md` names the base, the merged sibling and field fact 13, and its words (`/devkit roadmap [<name>] [round <k>] [<n>]`) match the merged `roadmapRunOf` and run-line forms.

## 4. Design review
Claims about the merged code, re-derived:
- `run-file.mjs`: `runFilePath(cwd, roadmap)` `:23`, `runLockPath` `:32`, `runFiles` `:35`, `RECORD_FIELDS` `:43`, `runFileOfChange` `:47`, `readRun` `:56`, 118 lines, the `guard.mjs` import at `:8`. All as written.
- `guard.mjs`: `roadmapRunOf` `:1307`, `NOT_A_NAME` `:1517`, `isRoadmapName` `:1520`, `START_LINE` `:1260`, the `changeSessionStopDecision` call `:1487`, `DELIVERY_KEYS` `:109`, `parseDevkitBlock` `:120`, `trainSetting` `:207`. All as written.
- `roadmap-loop.mjs`: `updateRun` `:742`, `LOCK` `:728`, `changeSessionStopDecision` `:1216`, `checkCmd` `:2000`. As written.
- `deliver-check.mjs`: the `train` facts at `:3099` (archive) and `:3152` (change), `prFiles` `:788`, the `guard.mjs` import `:19`. As written. `localRunFiles` and `conductedOf` do not exist yet; D-3 and task 2.15 add them.
- D-25's "8 files" claim: a grep for the readers of `openspec/roadmap.md` and `openspec/config.yaml` over the test files finds 10; `guard.test.mjs` and `test-suite.test.mjs` are the two the design calls fast and already in `check`. The other 8 are the files `delivery.live` names. `test-map.json` maps the two document keys to the fast readers only, and `test-suite.test.mjs:1092` asserts `slowDocumentLinks` empty, as the design says.
- `test-map-hub-links` is merged on the base (its folder is in `openspec/changes`, the map matches).

## 5. Specs review
The new requirements, "A pull request of openspec files only boards no train" and "An openspec-only pull request merges after the live documents' tests, never during a train", carry SHALL text and scenarios for each outcome of D-25's rows: pass, red (blocked and a line for the owner), new head, train under way, a change with code, outside a conducted run. No row without a scenario found.

## 6. Tasks review
- Task 2.15 gives the test names, the files, the grep of tests pinning `DELIVERY_KEYS` and the boarding of an archive, the map note and a runnable check line with a real `--test-name-pattern`. It bumps no version and numbers no ADR; the record is cited unnumbered, as `release.md` requires.
- Every AC from AC-1 to AC-22 appears in at least one task (AC-22 in 20 places, and in 6.4 and 6.5 as real runs).
- Each phase ends with a gate task.

## 7. Omissions
No findings beyond the notes below. The failure paths of the new rules (red live check, dead slot pid) name the hook or verb that sees them and the file left.

## 8. Notes (Low, fix during implementation)
- L1. Low, Fix during implementation: `tasks.md:643` (6.4) describes the real archive pull request as "merged on its required checks with no train (AC-22)". D-25 puts a `live-check` run and the train hold before that merge, so the real run should also show the `live-check` step and its `liveChecked` record. The tests cover it (`conductor AC-22 live-check`); the proof line should name it so `proof/run-4.md` is not read as a run that skipped it.
- L2. Low, Fix during implementation: D-25's "8 files" is a count taken by a grep at `89bb20f`; task 2.15 should re-run that grep after any later merge of the base before it writes `delivery.live`, as R-5 of `multi-roadmaps` does for its keys.

## 9. Mandatory questions
1. Problem defined: yes. 2. Measurable: yes, 22 criteria with tests or proof files. 3. Error behaviors: yes (red live check, refused cron, dead slot, stale claim). 4. Edge cases: yes. 5. Dependencies: clear; `multi-roadmaps` is merged in the branch, `test-map-hub-links` is on the base. 6. Contracts: yes (run file fields, verbs, hold params). 7. Two developers interpret differently: the caps and the live command are fixed in D-25. 8. Implicit decisions: none found. 9. Tasks deliver the outcome: yes. 10. Discovered too late: the scheduled firing at 6.1, accepted and priced in D-1.

## 10. Top 5 likely production failures
1. A scheduled firing skips `UserPromptSubmit` and costs a model call (6.1 stop case).
2. The live check passes on a head, then a push lands: the next `helper-next` runs it again (`liveChecked[id].head`).
3. The train's claim lives in the default run file; a clone with only named run files reads no train. Prevention: D-21 reads the default file always.
4. The host refuses `*/5 * * * *` (6.1 records it; the owner decides).
5. A later base merge adds a test reading a live document outside the 8 files (L2).

## 11. False-completeness check
No section names a decision without defining it. The live command, the hold params and the check lines are concrete and runnable.
