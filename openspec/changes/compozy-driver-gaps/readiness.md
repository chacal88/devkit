<!-- devkit-stage readiness result=failed attempt=1 commit=498ccc9b4496d530dfdc30ed2d06d3a67be0a691 -->
# Readiness review: compozy-driver-gaps

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

`openspec validate compozy-driver-gaps --strict`: valid. Two narrow Mandatory findings (section 9); neither changes scope.

## 2. Scope validation
Classification: correct. The three gaps of `docs/compozy-kit.md` ("Not carried yet") are the whole scope; non-goals and the AC-7 exclusion of `train-loop.mjs` and `roadmap-loop.mjs` are explicit. Nothing in the specs lacks a proposal justification.

## 3. Proposal review
Problem, the 15-kind / 14-field effect, the BREAKING note for an edited installed loop and the release note (`release.md`: packs list, title, body, closed fences) are present and consistent with design and tasks. No finding.

## 4. Design review
Claims re-derived against the code at the base (no finding unless stated):
- `VIEW_FIELDS` has twelve fields (`change-loop.mjs:2936`); `buildView` `:2941`; owner row for boarded `:3018`; `boarded: 'waiting-train'` `:1140`; `emptyRecord` `:2878`; `runRecordPath` `:2881`; `compozyRetry` `:3227`; `afterConfirm`/`compozyState`/`sameView` in `:3027-3066` as described.
- The record's `failed` is written only by `runStepCommand` (`:3223`, the only `failed: {` write); a seat's failure is read as K2 `no-progress` (`:1259`). The design's D-8 is right and the ADR Context is wrong (finding 1).
- `retried` (`:1290-1300`) reads `facts.handOffs` by `handOffKey(action.brief)`, runs before `guard`, `oneUp` (`:105`) gives Haiku to Sonnet to Opus; `nextAction` accepts `handOffs` (`:1590`, `:1613` branch `if (handOffs)`). Passing `record.handOffs` from `compozyState` therefore needs no change in `decide`, as D-8 says. The agent view's brief carries the "Write the change's files in X." sentence (`:2961`), so `handOffKey(view.brief)` is not null.
- `run_role` output has `outcome` done|failure (`loop.yaml:~130`); `after_role` is at `:158-164`; the one-predecessor rule is pinned at `loop-templates.test.mjs:410`; `SEAT` is at `gen-agents.mjs:47-55` and maps only `failure` and a missing Outcome to `failure`; `requirements-triage` is one of the 21 generated agents.
- The grill action's `helpers` (`:1325-1333`) and the triage section readers (`:1153-1200`) exist as stated.
- Every test anchor of the design's test table was opened and matches (the `emptyRec` helper is at `change-loop-compozy.test.mjs:1541`, not `:1540`; cosmetic).
- Gates run on the base: `python3 scripts/check.py` passes, `gen-catalog.py --check` clean, `gen-agents.mjs --check` clean (21 agents), `claude plugin validate .` passes, `test-suite.mjs --own-files` runs (selects no test file with nothing changed). No red gate.
- Decision table of the train commands (D-9) is checked in section 5.

## 5. Specs review
Normative language and `#### Scenario:` blocks are present in the three deltas; the kit-setup delta carries the full MODIFIED requirement. Gap: D-9 `train-start` lists the outcome `train-blocked` (checker end `blocked`: nothing started, exit 3, mode `train-blocked`); the requirement text mentions it, but no scenario in `specs/compozy-train/spec.md` covers it (scenarios: one boarded, nothing boarded, run live, kit missing). Finding 2.

## 6. Tasks review
Ordered by dependency, checkboxes, test-first, each task with a runnable check; AC table maps every AC; the real-run proof (5.1) is a conducting task named as such, with `evidence.md` rows citing only `proof/real-run.md`; the selective gate row is required (5.2). No task bumps a version, edits the CHANGELOG or numbers an ADR. `scripts/test-map.json` need is addressed. No finding other than 1 and 2.

## 7. Omission detection
Error handling (seat failure, triage seat failure, unreadable checker JSON, non-zero step with and without JSON), idempotency (live run guard), compatibility (old run records, edited installed loop) and rollback are covered. Observability for `end_boarded` shown as a halted node is a named risk with a proof step. No finding.

## 8. Execution risks (top 5 failures)
1. Cause: the CompozyOS route language may reject `"requirements-triage" in nodes.read.output.helpers`. Impact: the triage path never runs. Prevention: already a named risk and a real-run case (D-13 case 1).
2. Cause: the seat ignores the `Model:` line. Impact: stages run on the agent's frontmatter model. Prevention: the proof reads `message.model` of the subagent transcript.
3. Cause: a merge of `helper-conductor` conflicts in the message table and the compozy test file. Impact: re-review cost. Prevention: named in Risks and the workflow follow-up.
4. Cause: the forced-failure case does not produce `Outcome: failure`. Impact: AC-5 unproven. Prevention: the task says a case that did not happen is written as not proven and run again.
5. Cause: `run_step` of the train exceeds its timeout or the departure needs more than the 6h. Impact: a halted run. Prevention: `timeout: 6h`, proof records the time.

## 9. Mandatory fixes before implementation
- [ ] Medium — `docs/adr/compozy-driver-gaps.md`, Context (the sentence after the second bullet, "A seat's `Outcome: failure` is written to the run record (field `failed`) and the next view ends the run blocked (`step-failed`)"; read at the Context, lines near 41-50, and the same claim in `requirements.md` assumptions) — design.md Context itself records that this is false at the base (only `runStepCommand` writes `failed`, `change-loop.mjs:3223`), yet the plan defers the correction to task 4.3, after implementation, and `accept-decisions` accepts the record at the owner's approval with a known-false Context — move the correction (adr-author, adr-reviewer) before the plan approval and make task 4.3 a pre-approval step, or state in the ADR the retry's actual basis (`handOffs` in the run record, D-8).
- [ ] Medium — `openspec/changes/compozy-driver-gaps/specs/compozy-train/spec.md` (requirement "On the CompozyOS driver the train verb starts one train run") — the `train-blocked` outcome of D-9 `train-start` has no WHEN/THEN scenario, so no test or proof is bound to it — add `#### Scenario: A blocked train` (WHEN the checker reports the train blocked and the owner types `/devkit train`, THEN the reply is the checker's reason and no run is started), and name it in task 2.2's tests (it already lists "a blocked train starts nothing").

## 10. Optional improvements (within scope)
- [ ] Task 3.6 hard-codes this worktree's absolute path in the installer command; `<repo root>` would survive a move of the worktree.
- [ ] `emptyRec` anchor in the design test table is `:1541`.

## 11. Explicitly out of scope
- [ ] A CompozyOS roadmap verb, a view of its own for the train inside `train-loop.mjs`, a model for the seat's own session (design Non-Goals).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes, three listed gaps.
2. Is the result measurable? Yes, AC-1 to AC-8 each map to tasks and to a real-run case or a test.
3. Are error behaviors defined? Yes, except the `train-blocked` scenario (finding 2).
4. Are edge cases covered? Yes: 1M variant, Opus failure, done after failure, stage file `result=failed`, old record, flow 1 grill.
5. Are dependencies clear? Yes; the `helper-conductor` merge order is named.
6. Are contracts defined? Yes: view fields, record shape, command lines, exit codes, message keys.
7. Can two developers interpret this differently? Not materially; the design gives names, nodes and flags.
8. Are any decisions implicit instead of written? The retry's basis is written in D-8 but contradicted by the ADR Context (finding 1).
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late? Whether CompozyOS evaluates the `in helpers` route and halts at `end_boarded` as designed; both are planned real-run cases.

## 13. Final conclusion
- Can we start? Not yet; after the two narrow fixes, yes without changing scope.
- What must be fixed? The false Context sentence in the ADR (before approval) and the missing `train-blocked` scenario.
- Main risk if ignored? The owner accepts a decision record that states the wrong mechanism for the retry, and the train-blocked refusal ships with no test bound to a scenario.
