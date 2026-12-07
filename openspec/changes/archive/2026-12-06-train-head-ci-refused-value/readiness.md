<!-- devkit-stage readiness result=passed attempt=3 commit=6618f5c9bd737477cf0294da2849e0e526cfff35 -->
# Readiness review: train-head-ci-refused-value

## 1. Decision
- Status: APPROVED

Blockers: 0. No open finding. `openspec validate train-head-ci-refused-value --type change --strict --no-interactive` is valid. No long gate was run here; the delivery's two selective gates are saved under `proof/`.

## 2. What changed since attempt 2
- Plan edits since the plan commit `d12eada4`: `design.md` (+4 lines, D-2) and `decisions.md` (one line). `proposal.md`, `tasks.md`, `specs/` and `release.md` are unchanged (`git diff d12eada4 HEAD`). The rest of the diff is the four `reviews/*.md` files.
- The added sentence answers the ADR reviewer's important finding (`reviews/adr-reviewer.md`): the refusal follows the local checker, covers every change on a devkit script with the train on, and does not contradict ADR 0046 decision 1.
- Checked against the ADR: `docs/adr/0046-train-head-gate.md` lines 39-40 say "A change that adds no ADR ... see no new step, refusal or row" about the simulated-head row, so reading it as not covering a refused configuration is a stated reading and is now on record in `design.md` D-2 and `decisions.md`.
- The sentence adds no behaviour, task or scenario. It does not change scope, so it needs no new task line.

## 3. Drift re-check
- Code anchors hold at HEAD: `trainHeadProblemText` (`deliver-check.mjs:761`), `trainHeadOf` throwing a `ShipConfigError` (769), `trainHeadRefusal` (784-787), and `checkOne` passing `refusal: trainHeadRefusal(root, schema)` (4290). The pinned texts are copied in `train-head-gate.test.mjs:479`.
- `release.md` exists. No task bumps a version, edits a CHANGELOG line or numbers an ADR. `decisions.md` is `not-applicable` and lists no numbered record.
- The AC table still maps AC-1 to AC-3 to tasks and checks.

## 4. Findings
No findings.

## 5. Mandatory questions
1. Problem objectively defined: yes (CI reads a refused `train_head` as no key; the local checker refuses it).
2. Result measurable: yes (T1 to T4, the T14 pattern entry, the gates).
3. Error behaviours defined: yes (two refusal texts, item 1, exit 1).
4. Edge cases covered: yes (both refused forms, with and without an added record, train off, accepted or no key).
5. Dependencies clear: yes (tests first, then code, then doc).
6. Contracts defined: yes (`refusal` defaults to `null`; texts pinned by tests).
7. Two developers interpreting differently: no (D-1 to D-5).
8. Implicit decisions: none; the ADR 0046 reading is now written.
9. Tasks deliver the outcome: yes.
10. Discovered too late: only a sibling edit to `tasksItem` or `checkOne` after a base merge, which the follow-up covers.
