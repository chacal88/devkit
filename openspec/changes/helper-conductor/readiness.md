<!-- devkit-stage readiness result=passed attempt=13 commit=7df707a4fb97f176a41c2bb9bd2f4d9d4618c317 -->
# Readiness review: helper-conductor

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phases 3 to 6). No blocker. Three Low notes remain, all for implementation.

Round 13, on 7df707a, after round 12 (a2fc65d, APPROVED). Changed since: phase 2 (`fbb5aa47`), D-15's rows for the tests phase 2 deleted or reclassified and the effort row's count (`3b09b6bd`), the ticks of tasks 2.1 to 2.16, and `proof/gate-2.16.txt`. `proposal.md`, the spec deltas, `release.md` and `decisions.md` are unchanged. `openspec validate helper-conductor --strict` passes.

## 2. Scope validation
Classification: correct. The edits since round 12 are bookkeeping of a delivered phase; no behavior, scope or acceptance criterion changed.

## 3. Proposal review
No findings. Unchanged since round 12.

## 4. Design review
D-15's edits re-derived against the code at HEAD:
- Test names. I compared the test titles of every changed `*.test.mjs` between a2fc65d and HEAD. The titles that disappeared are exactly: followups AC-13 `--change-sessions` (deleted), followups AC-13 "a run from another session" (renamed, drops "and gives them no second session"), followups AC-3 run file (renamed, ends "as its Notes amend it, and every field named there is held"), upfront AC-13 `--cron` (class R, already a row), upfront AC-8 and AC-9 `session-next` to `helper-next` (3 titles), upfront AC-10 command and AC-9 "place is decided again" (`session-next` to `helper-next`), `fresh-base-check 15` (renamed "roadmap next fetches the base once"), and the two D-6 scheduled-check tests of `roadmap-named.test.mjs` (deleted). Each is a row of D-15 or is named in its closing paragraph under the new name; the new titles exist at the lines I opened (`roadmap-loop-followups.test.mjs:581`, `:889`, `:1505`, `:1513`, `:1688`; `roadmap-loop.test.mjs:1700`). No deletion is missing from the table.
- The 27 added rows. `roadmap-named.test.mjs` defines `decided()` (`:553`), which types `run` and then reads `next --turn typed` on the run `run` recorded, as the rows say; the named tests (AC-1, AC-3, AC-6, AC-9, D-7, AC-8) call it. `DEFAULT_RUN_STDOUT` and `DEFAULT_RUN_FILE` exist (`:656`, `:657`). The replacement test `conductor AC-2 run: --change-sessions, --cron and --after task=deleted are refused as unknown` exists (`roadmap-loop-conductor.test.mjs:266`). `roadmap-loop-upfront.test.mjs:485` and `:487` match the remote AC-6 row. `change-loop.test.mjs:82` carries `task: 'devkit-roadmap-tick-repo-1a2b3c4d'`, as the SAMPLE row says.
- The count. `^| \`<file>.test.mjs\` |` rows: 169 at a2fc65d, 196 at HEAD, plus the two `plugins/openspec/hooks/...` rows (conductor, tick-gate) gives 171 and 198, as the effort row says.
- Phase 2's own gate: `proof/gate-2.16.txt` ends `suite: 41 files, 4128 tests, 4128 pass, 0 fail` and `check exit 0`. I did not re-run the suite (it is the long command; the caller ran it).

## 5. Specs review
No findings. Spec deltas unchanged; every outcome row of the decision tables still has a scenario as in round 12.

## 6. Tasks review
Tasks 2.1 to 2.16 are ticked and every unticked task begins at 3.1. Phases 3 to 6 each still end in a gate task, and the symbols they build on exist at HEAD: `tick-gate.mjs`, `request-file.mjs`, `roadmapStopDecision` (`roadmap-loop.mjs:956`), `runFactsOf` (`change-loop.mjs:939`), `changeState` (`:987`), `liveSetting` (`guard.mjs:218`), `delivery.live` in `openspec/config.yaml:33`. `release.md` is unchanged and no task bumps a version or numbers an ADR.

## 7. Omissions
No findings.

## 8. Notes (Low, fix during implementation)
- L1. Low, Fix during implementation: phase 2 added 15 lines to `guard.mjs`, so the line anchors the plan wrote at a2fc65d are off. `tasks.md:448` (3.1) and `design.md:749` cite `roadmapRunOf` at `guard.mjs:1307`; it is at `:1322`. `tasks.md:190` and `design.md:476` cite `NOT_A_NAME` at `:1517`; it is at `:1532`. `tasks.md:385` cites `isChangeId` as `:1503`. The function names are given, so no implementer is misled; 3.1 should read the function by name.
- L2. Low, Fix during implementation: round 12's L1 stands. Task 6.4's line (`tasks.md:643`) should also name the `live-check` step and its `liveChecked` record in the proof of the archive pull request.
- L3. Low, Fix during implementation: round 12's L2 (the "8 files" grep re-run) is closed by task 2.15, which is ticked, and `delivery.live` at `openspec/config.yaml:33` lists 8 files. A later base merge before phase 6 should re-run the grep.

## 9. Mandatory questions
1. Problem defined: yes. 2. Measurable: yes, 22 criteria with tests or proof files. 3. Error behaviors: yes. 4. Edge cases: yes. 5. Dependencies: clear; phase 2 is delivered and gated. 6. Contracts: yes. 7. Two developers interpret differently: no beyond the Low anchors. 8. Implicit decisions: none found. 9. Tasks deliver the outcome: yes. 10. Discovered too late: the scheduled-firing and host-cron cases, both already assigned to real runs in 6.1 to 6.5.

## 10. Top 5 likely production failures
1. A scheduled firing skips `UserPromptSubmit` and costs a model call (6.1 stop case).
2. The live check passes on a head, then a push lands: the next `helper-next` runs it again (`liveChecked[id].head`).
3. The train's claim lives in the default run file; a clone with only named run files reads no train. D-21 reads the default file always.
4. The host refuses `*/5 * * * *` (6.1 records it; the owner decides).
5. A later base merge adds a test reading a live document outside the 8 files (L3).

## 11. False-completeness check
No section names a decision without defining it. The D-15 rows name the helper, the replacement tests and the commit that changed each, and each checks against the code.
