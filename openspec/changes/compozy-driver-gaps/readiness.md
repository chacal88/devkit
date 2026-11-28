<!-- devkit-stage readiness result=passed attempt=2 commit=86eb85563a481ad9cd7670d53b71f9e8d69dc726 -->
# Readiness review: compozy-driver-gaps

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 2, after the revision commit `86eb8556`. `openspec validate compozy-driver-gaps --strict`: valid. Both Mandatory findings of round 1 are closed; no new finding.

## 2. Scope validation
Classification: correct. Unchanged since round 1: the three gaps of `docs/compozy-kit.md`, explicit non-goals, `train-loop.mjs` and `roadmap-loop.mjs` untouched. The revision touched the ADR Context, one spec scenario, one design row, and tasks 2.2, 3.6 and 4.3 only.

## 3. Proposal review
No finding. `proposal.md` and `requirements.md` carry no claim that a seat's failure is written to `failed` (grep for `failed` / `step-failed`: only the retry behaviour, which D-8 grounds in `handOffs`). `release.md` is present with `packs:` (`devkit-compozy: minor`, `devkit-openspec: minor`), a `## ` title and a body.

## 4. Design review
Round 1 code claims stand (the base code is unchanged by the revision, which edited only plan files and the ADR). The revision removed the design Risks row and task 4.3 that deferred the ADR correction, and corrected the `emptyRec` anchor to `:1541-1542`.

## 5. Specs review
`compozy-train/spec.md` now has `#### Scenario: A blocked train` (WHEN the checker reports the train blocked and the owner types `/devkit train`, THEN the reply is the checker's reason and no run is started). It binds the D-9 `train-blocked` outcome (design.md:248), and task 2.2 names it ("scenario 'A blocked train'"). Every D-9 outcome row now has a scenario.

## 6. Tasks review
No finding. Task 3.6 uses `"$(git rev-parse --show-toplevel)"` in place of a hard-coded worktree path. Task 4.3 is gone; the ADR needs no post-implementation correction. No task bumps a version, edits a CHANGELOG line, or numbers an ADR; `decisions.md` lists `docs/adr/compozy-driver-gaps.md` unnumbered.

## 7. Omission detection
No finding. Same coverage as round 1 (seat failure, triage failure, unreadable checker JSON, live-run guard, old run records, edited installed loop).

## 8. Execution risks (top 5 failures)
1. The route language may reject `"requirements-triage" in nodes.read.output.helpers`: a named risk and a real-run case.
2. The seat ignores the `Model:` line: the proof reads `message.model` of the subagent transcript.
3. A merge of `helper-conductor` conflicts in the message table and the compozy test file: named in Risks and the workflow follow-up.
4. The forced-failure case does not produce `Outcome: failure`: the task says an unhappened case is written as not proven and run again.
5. `run_step` of the train exceeds its timeout: `timeout: 6h`, the proof records the time.

## 9. Mandatory fixes before implementation
- [x] ADR Context (`docs/adr/compozy-driver-gaps.md`, second bullet and the paragraph after the bullets) now states the real mechanism: `failed` is written only by `run-step`; a seat's `Outcome: failure` reaches the checker as K2 `no-progress`; the retry's basis is `handOffs` in the run record through `record-outcome`. Matches D-8 and `change-loop.mjs:3223`.
- [x] `A blocked train` scenario added and named in task 2.2.

## 10. Optional improvements (within scope)
None.

## 11. Explicitly out of scope
- [ ] A CompozyOS roadmap verb, a train view inside `train-loop.mjs`, a model for the seat's own session (design Non-Goals).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes, three listed gaps.
2. Is the result measurable? Yes, AC-1 to AC-8 map to tasks and to tests or real-run cases.
3. Are error behaviors defined? Yes, including `train-blocked`.
4. Are edge cases covered? Yes (1M variant, Opus failure, done after failure, stage file `result=failed`, old record, flow 1 grill).
5. Are dependencies clear? Yes; the `helper-conductor` merge order is named.
6. Are contracts defined? Yes: view fields, record shape, command lines, exit codes, message keys.
7. Can two developers interpret this differently? Not materially.
8. Are any decisions implicit? No; the ADR Context now agrees with D-8.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late? Whether CompozyOS evaluates the `in helpers` route and halts at `end_boarded`; both are planned real-run cases.

## 13. Final conclusion
- Can we start? Yes, after the owner's approval of the plan.
- What must be fixed? Nothing.
- Main risk if ignored? Not applicable; the residual risks are the named real-run cases.
