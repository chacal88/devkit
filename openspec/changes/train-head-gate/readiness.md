<!-- devkit-stage readiness result=passed attempt=9 commit=214eba08845c8eb8f490064c9888a5a2cd10388c -->
# Readiness review: train-head-gate

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes, phase 4, after the owner's approval of the changed spec delta (`tasks.md`, phase 4 preamble)

This round reviews the plan at `214eba08`: phases 1 to 3 ticked, code review round 1 failed, phase 4
open. `origin/main` is `ed2bbf2a` (not fetched). No test suite or test file was run, on the caller's
instruction. Run here: `openspec validate train-head-gate --type change --strict --no-interactive`
(valid), `python3 scripts/check.py` (passed), `python3 scripts/gen-catalog.py --check` (exit 0),
`gen-agents.mjs --check` (21 up to date), `claude plugin validate .` (passed).

Attempt 8: B1 (real-run checks) is addressed for the points it listed (approval sentence, the two
`Outcome` ends, the `ship-change`-alone implementer run), with one remainder in section 10; B2
(refused value in CI, branch-only settings) is closed in the delta, D-14 and T16; B3 (section reader
cases) is closed by S1 to S6 and F1 to F6, with one note in section 10; B4 (quoted-row scenario) is
closed. The caller's note that this is the last attempt before the change blocks did not enter the
verdict.

## 2. Scope validation
Classification: correct. The nine confirmed findings of `review.md` round 1 each map to a fix (D-16)
and a task (4.1 to 4.5), with their proofs in 4.6 and 4.7. The two rules attempt 8 found wider than
their finding are cut back and declared as follow-ups (`tasks.md`, Workflow follow-up).

## 3. Proposal review
No findings. The delta holds nine requirements, as the proposal says.

## 4. Design review
Claims about the code re-derived and holding:
- `deliver-check.mjs:675` and `:689`: `tasksItem` takes no `trainHeadApart`; `trainHeadRow` (`:746-747`)
  reads every `|` line; `checkOne` (`:4153`) is the one CI caller of `tasksItem`, reached from `:4007`,
  `:4147` and `:4198`; the `guard.mjs` import line (`:18`) lacks `readTrainSetting`, exported at
  `guard.mjs:297`.
- `deliver-check.mjs:732-737`: `trainHeadOf` throws on a refused value; `readTrainHeadSetting` gives
  it no `command` (`guard.mjs:283-289`), so D-14's first term keeps CI from reaching the throw.
- `deliver-check.mjs:4108`: CI's facts carry a base from `stalenessBase`, and the consumer workflow
  checks out with `fetch-depth: 0`, so `addedAdrs` is not inert in CI.
- `deliver-check.mjs:3195`, `:3231-3240`: `commit` for a dirty product path comes before
  `fix-defect`, TH2 and TH1, as D-7 and D-15 say.
- `train-head.mjs:107-113` holds the one `ls-tree`; `ownRecords` (`release-merge.mjs:343`) over
  `repoReader` (`deliver-check.mjs:2271`) gives the same names.
- `train-loop.mjs:324-331`, `:354`: `build` translates `JoinError`; the departure's build worktree is
  `train-<n>-run-<k>` and boarding's is `board-<n>`, so H14's hook hits only the build;
  `release-merge.mjs:687` holds H14's message.
- `change-loop.mjs:1080-1087`, `:1488-1498`: the briefs and `merge-check` as D-7 describes.
- `ship-change/SKILL.md:61` and `:101` are the two rows task 4.5 edits.
- `docs/openspec-flow.md` holds both sentences D-4 and D-14 anchor on.

No metadata, roadmap or current-state artifact is required by the project's rules.

## 5. Specs review
Valid. The CI requirement, the exception in the setting's requirement and the "No key, no train or no
added record" scenario now agree; the quoted-row scenario no longer contradicts the red-row one.

## 6. Tasks review
Phase 4 is ordered, each task names its check, every criterion AC-1 to AC-7 appears in tasks and in a
test or run, no task bumps a version or numbers an ADR. `release.md` reads. No Mandatory finding.

## 7. Omission detection
- A real run whose implementer concludes the base merge with a commit has no accepted end (section 10).
- The base-caused half of the red brief has no real run (section 10).
- Rollback, compatibility, permissions, privacy, idempotency: no findings.

## 8. Execution risks (top 5 failures)
1. Cause: the `fix-conflict` agent runs `git commit` to conclude its merge. Impact: check I (3) and (4)
   fail, since `next` then answers `merge-check`; task 4.7 stops. Prevention: section 10, first item.
2. Cause: `gatesSection`'s heading pattern is not anchored at the end of the line. Impact: the
   `trimStart()` mutation of S6 stays green and task 4.6 stops. Prevention: section 10, second item.
3. Cause: the owner's approval of the changed delta is skipped. Impact: the loop holds before 4.1, or
   the recorded approval names an older plan. Prevention: approve first, as the preamble says.
4. Cause: a sibling lands on `deliver-check.mjs`'s `guard.mjs` import line or the `ADRs:` line.
   Impact: a merge conflict before final evidence. Prevention: the one merge of `main` the plan states.
5. Cause: the scratch implementer is refused by a host hook or an expired login. Impact: 4.7 stops
   before the gate. Prevention: the login probe, then the coordinator, as D-15 says.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Medium, fix during implementation: `design.md:720-724` (D-15 check I (3), (4)) accepts only an
  implementer that leaves HEAD unmoved. That matches its definition (`tdd-implementer.md:13`, `:115`,
  never commits), but the conflict brief asks for a merge and says nothing about the commit, while the
  `resolve-base-conflict` row of `ship-change` tells the same agent to commit one. If `fix-conflict`
  moves HEAD, the case is not settled by the design: the conductor takes it to the coordinator and
  records it in `evidence.md`; a merge commit whose parents are the saved HEAD and `origin/main`, then
  `next` answering `merge-check`, is the flow D-5 point 2 and D-15's phase 3 `conflict` rows expect.
- [ ] Low, fix during implementation: `design.md` D-4 and the S6 mutation (`design.md:807`): `\r` is
  dropped twice (line trim and heading-text trim). Anchor the heading pattern at both ends
  (`^(#{1,6})[ \t]+(.*)$`), so that matching with `trimStart()` only turns S6 red.
- [ ] Low: `design.md:726-734`: the base-caused half of the red brief and of the `ship-change` red half
  has no scratch case, and the `ship-change` conflict half is run only through the loop composition.
  Name both in `evidence.md` as not run for real.
- [ ] Low: `design.md:483` (T16): the configs with a train need `model: trunk` beside `train`
  (`trainSetting`), which the row does not spell out.
- [ ] Low: `design.md:722-723`: "a path outside `openspec/`" in check I (4) also excludes an untracked
  `.claude/` path (`dirtyPaths`, `deliver-check.mjs:315`).

## 11. Explicitly out of scope
- [ ] The refuted `--no-renames` finding and the round 1 nits; the three roadmap follow-ups of attempt
  8 (a CommonMark fence reader, CI failing on a refused value, a scratch case with its own pin).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: AC-1 to AC-7, the tests and mutations of D-13 and D-16, D-15's runs.
3. Are error behaviors defined? Yes, the refused value in CI included.
4. Are edge cases covered? Yes for the rules phase 4 adds.
5. Are dependencies clear? Yes; `train-ci-citation-allowlist` is on `main`.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not in product code.
8. Are any decisions implicit instead of written? Who concludes a base merge in `fix-train-head`
   rests on the agent definition, not on the brief (section 10).
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? At worst, an implementer run in 4.7
    that commits its merge; it costs a coordinator decision, no product rework by itself.

## 13. Final conclusion
- Can we start? Yes, after the owner approves the changed spec delta.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Task 4.7 stopping on an implementer that commits its merge.
- `config.yaml` `rules.readiness` is met: only this reviewer wrote this file.
