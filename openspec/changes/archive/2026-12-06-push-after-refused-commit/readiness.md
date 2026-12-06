<!-- devkit-stage readiness result=passed attempt=6 commit=0ad28ace380ba710d8685e019ef0a9af94bca8eb -->
# Readiness review: push-after-refused-commit

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 6, at `0ad28ace`. Since round 5 only `proposal.md`, `design.md`, `tasks.md` and `release.md` changed (uncommitted, with 3.3a's text still uncommitted too), in sentences round 5 listed as low items; no file outside the change folder differs from `HEAD`, and specs, `decisions.md`, `requirements.md` and `openspec/config.yaml` show no diff. The change is implemented; this round reviews the plan, not the code. No open mandatory finding. `openspec validate push-after-refused-commit --type change --strict` and `python3 scripts/check.py` pass (run now). `rules.readiness` of `openspec/config.yaml` is met. The caller gave no expected verdict.

## 2. Scope validation
Classification: correct

Task 3.3a adds no behaviour. It lets an existing header pin accept the ADR 0017 line that D-8 already adds. The project requires no metadata, roadmap or current-state artifact in the change.

## 3. Proposal review
No blocking findings. The `roadmap-board.test.mjs` bullet matches the test at `plugins/openspec/hooks/roadmap-board.test.mjs:892-900`. Its new wording holds: from the code, the old assertion (the 0042 and 0044 lines last) fails on a header with D-8's line below them (`docs/adr/0017-a-change-state-is-derived-in-one-place.md:7-8`). That it was found while fixing the train head failure is history that no file of the change proves or contradicts. `release.md` now lists the five test files the branch adds or modifies (`git diff --name-status f46dd08d`); its bumps are unchanged, and no task bumps a version or numbers the ADR.

## 4. Design review
No blocking findings.

- D-5 (`design.md:144`) now names `readFileSync`: it is imported with `readdirSync` at `plugins/openspec/hooks/deliver-check.mjs:7`, `join` at line 9, and the reader uses it near line 383.
- The real-git sentence under D-10 now names task 1.3, which is the real-git task (`tasks.md:43`); `proof/1.3-real-git.txt` ends 11 of 11 passing.
- Carried from round 5, on the same `HEAD`: `selectTests` (`scripts/test-suite.mjs:132`) selects nothing for ADR 0017 alone; the only other test pin found by its file name, `change-loop-remote-state-locate.test.mjs:354`, does not pin the `Amended by` lines; `docs/openspec-flow.md:236` is still the paragraph D-8 names. The remaining design anchors were checked in round 4 against `ed398aab`.

## 5. Specs review
no findings

## 6. Tasks review
No blocking findings. The file list now says four existing test files, which matches the branch (`change-loop-next`, `change-loop-remote-state-budget`, `test-suite`, `roadmap-board`). 3.3a now says that the train head and gate outputs do not name the test; `proof/train-head.txt` and `proof/gate-1.txt` to `gate-3.txt` do not (searched in round 5). It names its edit, invariant, layer, suite, check and proof file, and `proof/roadmap-board.txt` records 89 of 89 passing at `0ad28ace`. No suite was run in this round; round 5, on the same code, ran `refused-commit.test.mjs` (15 of 15), the three `T-21` tests, `gen-agents.mjs --check`, `gen-catalog.py --check` and `claude plugin validate .`, all green. Every AC-1 to AC-8 keeps its tasks and its test or real run.

## 7. Omission detection
no findings

## 8. Execution risks (top 5 failures)
1. Cause: `proof/gate-3.txt` (task 3.4) ran at `70edd1e`, before the base merge and the 3.3a edits, although 3.3a is listed above it. / Impact: it is read as proof of the current head. / Prevention: the next verification runs the own-files gate and the train head step again on the committed head; `evidence.md` still reads `result=failed` at `70edd1e`.
2. Cause: another test pins a document that the join rewrites or the map does not cover. / Impact: the train head fails again. / Prevention: run the train head step on the final head before delivery.
3. Cause: `proof/roadmap-board.txt` is untracked. / Impact: the proof 3.3a cites is missing from the pull request. / Prevention: commit it with the plan edits.
4. Cause: a session denies the marker write under the git common directory. / Impact: the refusal lives only in the reply, the declared limit. / Prevention: recorded by R6; roadmap line at the retro.
5. Cause: `coordination-cleanup` lands first or later and changes the delivery row or the map. / Impact: the override case or a pin regresses. / Prevention: the second to land merges `main`, runs T18 again and its evidence gate.

## 9. Mandatory fixes before implementation
- [x] None.

## 10. Optional improvements (within scope)
- [ ] Low: `proposal.md` is about 1,490 words, long against `openspec/config.yaml` `rules.proposal` "under two pages".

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
10. What will be discovered too late if implementation starts now? Nothing identified beyond the re-run of the gate and the train head step (section 8).

## 13. Final conclusion
- Can we start? Yes, subject to the owner's plan approval: `approval.md` predates this proposal and tasks text, so it has to be recorded again.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Low items only.
