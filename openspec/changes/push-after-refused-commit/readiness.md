<!-- devkit-stage readiness result=passed attempt=4 commit=ed398aab8aa2d3eeb215b3f39bf63d8568b9653e -->
# Readiness review: push-after-refused-commit

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 4. `proposal.md`, `design.md` and `tasks.md` carry file times later than round 3's report and than `approval.md`. The visible revision is the two map pins of `test-suite.test.mjs` (proposal "What Changes", D-9, D-10, task 1.3a). The plan files are untracked, so no diff against the round 3 text was possible; the current text was reviewed. Phase 1 (tasks 1.1 to 1.3) is in the tree, uncommitted. No open mandatory finding. `openspec validate push-after-refused-commit --type change --strict` passes. The caller asked only for the report to be brought up to date and gave no expected verdict.

## 2. Scope validation
Classification: correct

The added edit of `test-suite.test.mjs` is forced by the map edit of D-9 and adds no behaviour. The project requires no metadata, roadmap or current-state artifact in the change.

## 3. Proposal review
No blocking findings. The new bullet names both pin tables and their tests, and both exist (`plugins/openspec/hooks/test-suite.test.mjs:1202`, `:1259`, `:2160`, `:2197`). `release.md` reads, no task bumps a version or numbers the ADR.

`origin/main` in the local refs is now `d6be9451` (train 54), one train past the plan base `4cdd24e1` (no fetch). It changes the headers of ADRs 0036, 0037, 0038, 0044 and 0045, the folder of `adr-stale-number-lines` and `openspec/trains/54.md`; none of the files this plan edits, `openspec/config.yaml` or the test map.

## 4. Design review
Claims re-derived against `ed398aab` (`git show HEAD:`).

- `plugins/openspec/hooks/deliver-check.mjs`: `git` at 230 goes through `execGit`; `headInBase` at 351; `nextStep` at 3147 with T1 and the auto-merge row after `step`; `common` of `collectState` is where D-3 puts the field.
- `plugins/openspec/hooks/change-loop.mjs`: `blocked-why.merge-check-failed` at 441 and 763; `BLOCKED_STEP` at 1199; `buildPart` at 1480 runs `testStageStep` before the row and `take-place` after it.
- `plugins/openspec/hooks/conduct-check.mjs#deliveryRow` puts `delivered.next` on every return path.
- Anchors: `docs/openspec-flow.md:236`, `plugins/openspec/skills/ship-change/SKILL.md:115`, ADR 0017 line 7, `plugins/core/agents/commit-and-pr.md:46`; the manifest digest of the installed commit agent differs from the file, as D-7 says.
- D-9 and D-10, the pins: with the map edited and the pins not, "test-map-hub-links AC-4" for `deliver-check.mjs` and "fast-suite AC-8 ... direct entry" fail. `proof/gate-1-test-suite-rerun.txt` (the whole file, `TMPDIR=/var/tmp`) shows 116 of 118 passing with those two failures, so no third pin is broken.
- Phase 1 in the tree: the `refusedCommits` hunk of `deliver-check.mjs` follows D-1 and D-2, and no `import` line is in that hunk. This is a plan review, not a review of the code.
- D-11's scratch setup was not rerun in this round.

## 5. Specs review
No blocking findings. The deltas cover the hold on the change, archive and support branches, the three stale cases, the empty marker, the unlistable folder, no marker, `none`, the unwritable marker and the loop's ordering and reply.

## 6. Tasks review
No blocking findings. Task 1.3a is placed before gate 1.4, names its edit, check and proof file, and D-9 names the invariant, layer and suite of both tests. Its check command was run now: 11 tests, 9 pass, the 2 pins fail, which is the expected state before the edit. Every AC-1 to AC-8 has tasks and a test or real run.

Gates: run on this tree in this round and green: `python3 scripts/check.py`, `gen-agents.mjs --check`, `gen-catalog.py --check`, `claude plugin validate .`. The selective suite gates were not run (longer than a filtered run). The saved `proof/gate-1.txt` is red (20 files, 1466 tests, 14 fail, all in `test-suite.test.mjs`). Two are the pins; the rerun under `TMPDIR=/var/tmp` leaves only those two, so I read the other 12 as the first run's environment (it shows write error -122; hypothesis). The two pin failures come from this change's map edit, not from the base, and task 1.3a removes them.

## 7. Omission detection
no findings

## 8. Execution risks (top 5 failures)
1. Cause: gate 1.4 or 2.6 is run without the `TMPDIR=/var/tmp` prefix of the `tasks.md` header, or under a nested one. / Impact: failures in `test-suite.test.mjs` unrelated to the change (hypothesis). / Prevention: use the prefix as written and record the command in the proof file.
2. Cause: the agent copies D-7's heredoc with its Markdown indentation. / Impact: the terminator is not matched or lines carry leading spaces (hypothesis). / Prevention: R1 requires the two missing lines, one per line.
3. Cause: a session denies the write under the git common directory. / Impact: the refusal lives only in the reply, the declared limit. / Prevention: D-11 records the denial and does not widen permissions.
4. Cause: a delivery-row override replaces the blocked step. / Impact: the push goes on. / Prevention: D-6 reads `delivered.next`; T18.
5. Cause: `coordination-cleanup` lands and changes the row's shape or the map. / Impact: the override case or a pin regresses. / Prevention: the second to land merges `main`, runs T18 again and its evidence gate.

## 9. Mandatory fixes before implementation
- [x] None.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: `design.md:316` says "task 1.4 also runs the file on real git"; that is task 1.3, and 1.4 is the gate. The task list is unambiguous.
- [ ] Low, fix during implementation: `tasks.md` task 3.3 commits only `proof/` and checks that `git status --short` is empty. A tick in `tasks.md` made before that check would leave it modified, so the conductor ticks after it.
- [ ] Low: `design.md:144` (D-5) lists `git`, `join` and `readdirSync`; the reader also uses `readFileSync`, already imported at line 7, so AC-8 is unaffected.
- [ ] Low: `release.md:25-26` lists the tests without `test-suite.test.mjs`, whose two pin tables change.
- [ ] Low: `proposal.md` is about 1,400 words, long against `openspec/config.yaml` `rules.proposal` "under two pages".

## 11. Explicitly out of scope
- [ ] Refusals the agent did not record, other reasons for `refused`, the train's departure, and any rewrite of history (`requirements.md`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`proposal.md`, Why).
2. Is the result measurable? Yes, AC-1 to AC-8 with tests and runs.
3. Are error behaviors defined? Yes (D-1, D-2, D-7).
4. Are edge cases covered? Yes: stale markers, empty or unreadable marker, unlistable folder, several lines, `none`, unwritable folder.
5. Are dependencies clear? Yes; the order with `coordination-cleanup` is stated.
6. Are contracts defined? Yes: marker path and content, `blocked` with `why` and `sha`, the loop's reason code and exit.
7. Can two developers interpret this differently? Not on behaviour.
8. Are any decisions implicit instead of written? None that changes behaviour.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing identified; the real runs need the most care (section 8).

## 13. Final conclusion
- Can we start? Yes: implementation can continue at task 1.3a, subject to the owner's plan approval. `approval.md` is older than the revised plan files, so it has to be recorded again for this text.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Low items only.
