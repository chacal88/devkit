<!-- devkit-stage readiness result=failed attempt=1 commit=9c1b9374d8bf55452f3b26130492d103aa82a996 -->
# Readiness review: train-draft-boarding

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

## 2. Scope validation
Classification: correct. The proposal, requirements, spec delta, design, tasks and ADR draft cover the same two behaviours (a draft does not board; `depart --leave`), and the non-goals are explicit. One case inside the scope is not covered: the `openspec/`-only pull request of a conducted run (section 9, item 5).

Checks run at `9c1b9374`: `openspec validate train-draft-boarding --type change --strict` passes (0 errors); `python3 scripts/check.py` exits 0; `node scripts/test-suite.mjs --own-files --direct` exits 0 and selects no test file (9 own files). No fetch was made.

## 3. Proposal review
No findings. `release.md` reads, no task bumps a version or numbers an ADR, `decisions.md` lists the record unnumbered, and AC-1 to AC-11 each appear in a task.

## 4. Design review
Claims re-derived and confirmed: `PR_FIELDS` and `MERGE_FIELDS` (`plugins/openspec/hooks/deliver-check.mjs:839-840`) and `collectState`'s `mergeFields: merge || trainOn`; the archive field list (`:1925`); the parser's two `Why` values (`:1332`), pinned by no test; the `train?.left` branch (`:3112-3117`) and the archive rows A1 to A5 (`:2795-2802`); `departTrain`, `build` and `writeTrainRecord` in `plugins/openspec/hooks/train-loop.mjs`; `boardedSet` dropping every step but `boarded` (`:298`); `GATE_IDS` without `draft` (`plugins/openspec/hooks/standing-answers.mjs:10`); the fixtures line 167 and the literal at `delivery-train-boarding.test.mjs:1111`.

Failed re-derivations:
- The planned ADR-list anchor does not match the planned line (item 1).
- D-2's placement in `flow-check.mjs` contradicts the non-goal that `on-train` keeps precedence (item 2).
- D-13 says every file the change edits has a key in `scripts/test-map.json`; `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md` and the edited test files have none. The gate is unaffected (`scripts/test-suite.mjs`, rules S1 and S6), but the sentence is false (section 10).
- D-2 says a static test pins that no step runs `gh pr ready` and cites D-13; the test is T26 of D-11, in `delivery-train-after.test.mjs` (section 10).

Metadata, roadmap and current-state artifacts: none beyond `.openspec.yaml`; no finding.

## 5. Specs review
`openspec validate` passes and the MODIFIED requirements keep their scenarios. Findings: two refusal rows of D-4 have no scenario (item 4); "stops for the owner naming ... that reason" is not what a loop run says (item 3); the draft requirement is stated for every train project while one train-project path never reaches the new rows (item 5).

## 6. Tasks review
Phases are ordered readers then writer, and each ends with a gate. Task 1.7 cannot be completed as written (item 1). Task 1.4 builds the wrong precedence (item 2). T26 of task 1.6 conflicts with a sentence the same task adds (item 6).

## 7. Omission detection
Validation, refusals, record format, an empty departure, rollback and compatibility are written. Missing: the conducted `openspec/`-only draft (item 5) and where a loop run shows a held archive's reason (item 3). How the owner's written request reaches the session is thin (section 10).

## 8. Execution risks (top 5 failures)
1. Cause: the anchor `\)(?:;|$)` of task 1.7. Impact: `guard.test.mjs` is red at the phase 1 gate. Prevention: item 1.
2. Cause: the draft line before the `onTrain` ternary in `readDelivery`. Impact: the flow readout asks the owner to mark ready a change already riding a train, while the checker says `on-train`. Prevention: item 2.
3. Cause: `stop-archive` renders `blocked-why.archive-failed` with no parameter. Impact: the owner of a held archive reads "a step of the archive failed", with no train and no reason. Prevention: item 3.
4. Cause: a draft `openspec/`-only archive in a conducted run keeps `state.train` unset. Impact: the run hands `enable-auto-merge` on a draft; GitHub is expected to refuse it (hypothesis, not run here). Prevention: item 5.
5. Cause: a held entry on a train closed without merging, with an unmoved base. Impact: `rejoin-train` merges nothing, the head stays and the entry keeps applying (the same path as `red` today). Prevention: the held brief says the head has to change, or design.md accepts the risk.

## 9. Mandatory fixes before implementation
- [ ] Critical — `design.md:230` (T29) and `tasks.md:17` (task 1.7) — the 0044 entry has no closing `)` of its own: the one after it closes the whole `ADRs:` list (`openspec/config.yaml:40` ends `... 0023 and 0026)`). Inserting the new entry before it, as D-10 says, leaves 0044 followed by `;`. With D-10's entry applied in memory to the real line, the planned regex `...supersedes 0021[^;]*\)(?:;|$)` does not match, while today's `...\)$` matches today's line. The test at `plugins/openspec/hooks/guard.test.mjs:2345` would stay red. — Smallest correction: the anchor becomes `[^;]*supersedes 0021[^;]*(?:;|\)$)`; reword T29 to "the 0044 entry ends at a `;` or at the list's closing `)`"; update that test's title and invariant comment, which say 0044 ends the line (`guard.test.mjs:2338-2340`).
- [ ] High — `design.md:78-80` (D-2, `flow-check.mjs`) and `tasks.md:14` — "after the auto-merge line" puts `if (pr.isDraft === true)` before `return boarding.onTrain ? ... on-train : ... boarded` (`plugins/openspec/hooks/flow-check.mjs:276-278`; nothing after that return is reachable). A draft carried by an open train would read `waiting-for-owner` `draft-pr`, against `design.md:42` and T4. — Smallest correction: state the condition as `!boarding.onTrain && pr.isDraft === true` and add the on-train draft case to T27.
- [ ] Medium — `specs/delivery-train/spec.md:93-95`, AC-11, `design.md:169-172` (D-8) — the scenario says the run stops naming train 4 and the reason. D-8 only sets the checker's `reason`; the change loop turns this `stop-archive` into `blocked-why.archive-failed` with no parameter (`plugins/openspec/hooks/change-loop.mjs:1504`, `:1166`, `:423`: "a step of the archive failed"). One implementer would stop at T12, another would change the loop's reply. — Smallest correction: choose and write it. Either D-8 adds a reply for a held archive that carries train and reason (both languages, task, test, T24's key list), or D-8, AC-11 and the scenario say the reason is given by the checker and the `ship-change` `stop-archive` row, and the loop reply stays generic.
- [ ] Medium — `specs/delivery-train/spec.md:147-167` against `design.md:109-110` (D-4) — the refusal rows "not a number" and "twice" are outcomes with no scenario; AC-7 does not name them either. — Smallest correction: add a scenario for a value that is not a pull request number and for a number given twice, and name both in AC-7 (`proposal.md:60`, `requirements.md:27`).
- [ ] Medium — `specs/delivery-train/spec.md:99-103`, `design.md:64-67` (D-2) — in a conducted run a pull request whose files are all under `openspec/` (the usual archive) gets no `state.train` (`plugins/openspec/hooks/deliver-check.mjs:3259-3264`, and the `archiveOnly` / `changeOnly` spreads of `collectState`), so neither new row is reached and a draft archive that otherwise qualifies is handed `enable-auto-merge` (`:2806`). The requirement says an archive of a train project that is a draft ends waiting for the owner. No artifact mentions this path. — Smallest correction: either carve it out in the requirement, AC-1/AC-2 and the non-goals ("a pull request that boards no train keeps today's steps"), or extend the draft row to it with its scenario and test.
- [ ] Medium — `design.md:227` (T26) against `design.md:185-186` (D-9) and `tasks.md:16` — T26 says no file under `plugins/` but tests "runs `gh pr ready`", while D-9 adds to `plugins/openspec/skills/ship-change/SKILL.md` the words "never run `gh pr ready`". A text scan of `plugins/` fails on the required row; a scan of scripts only misses a skill that tells the session to run it. — Smallest correction: name the scanned file set and, for Markdown, the allowed form (for example, every line naming `gh pr ready` also says never).

## 10. Optional improvements (within scope)
- [ ] `design.md` D-9: `/devkit train <text>` is refused (`change-loop.mjs:2271`, `train-args`), so say the owner's request arrives as a message of its own, before the departure runs; and say how the skill quotes the reason in the shell (D-4 accepts `$(` and `"`; use single quotes with escaping).
- [ ] `design.md` D-4: the `{ refused }` result of `parseDepart` should keep `lang`, which the refusal reply needs.
- [ ] `design.md` D-2: in a roadmap run the draft wait is an `owner` hold with no recheck, so the change resumes when the owner answers its line; say so.
- [ ] `design.md` D-13: limit the claim to the edited scripts, skills and mapped documents. D-2: cite T26 (D-11) instead of D-13.
- [ ] `tasks.md:17`: grep every `plugins/openspec/hooks/*.test.mjs` that reads the `ADRs:` line, not only three files (`roadmap-board.test.mjs:889` is another reader).

## 11. Explicitly out of scope
- [ ] `--leave` on the CompozyOS train loop and the roadmap tick, taking a pull request off a departed train, `trainCheck` and the `reviews-check` spec, a failure section in the record.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, AC-1 to AC-11.
3. Are error behaviors defined? Yes for the flags; the loop's reply for a held archive is not settled (item 3).
4. Are edge cases covered? Mostly; items 2 and 5 are not.
5. Are dependencies clear? Yes: `train-ci-citation-allowlist` before delivery; the shared `ADRs:` pin with `train-head-gate`.
6. Are contracts defined? Yes: flags, refusal texts, record rows.
7. Can two developers interpret this differently? Yes: items 3 and 6.
8. Are any decisions implicit instead of written? The conducted `openspec/`-only draft (item 5).
9. Do the tasks fully deliver the intended outcome? Yes once items 1 to 6 are fixed.
10. What will be discovered too late if implementation starts now? The red anchor at the phase 1 gate; the generic reply for a held archive at review.

## 13. Final conclusion
- Can we start? No.
- What must be fixed? The six items of section 9; each is a narrow edit of design, spec, proposal/requirements or tasks, with no change of scope.
- Main risk if ignored? A red phase gate, a readout that contradicts the checker on a drafted pull request already on a train, and an AC-11 that the loop's reply does not show.
