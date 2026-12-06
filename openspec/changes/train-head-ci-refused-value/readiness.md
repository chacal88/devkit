<!-- devkit-stage readiness result=passed attempt=2 commit=a9db51d8011664ad01d96c5d79d495f04c04a2df -->
# Readiness review: train-head-ci-refused-value

## 1. Decision
- Status: APPROVED

Blockers: 0. No open finding. `openspec validate train-head-ci-refused-value --type change --strict --no-interactive` is valid. HEAD is unchanged since attempt 1 (`a9db51d8`). Product code, docs and scripts are untouched (`git diff HEAD -- plugins docs scripts` is empty). The phase gates are long and were not run here.

## 2. What changed since attempt 1
Only `tasks.md` was edited after attempt 1: its mtime is later than `readiness.md`, and the other artifacts (`proposal.md`, `design.md`, `specs/`, `release.md`, `decisions.md`) are older than it. The edit is the `Check` line of task 1.1.

- The line now says the run fails on T1 and T2 only. T1 fails on `code` 0 where 1 is expected. T2 fails on item 1's `reason` lacking the refusal, because its fixture has no gate row, so its exit is already 1. T3 passes, since the train-off case is today's behaviour.
- This matches `design.md` D-5. T1 (line 164) uses `rows: WITH_OWN`, so today's `code` is 0. T2 (line 165) uses `rows: ''` and expects `${REFUSED_QUOTE}; ${NO_OWN_ROW}`.
- This closes the Low finding of attempt 1.

## 3. Drift re-check
- Scope, proposal, design, spec delta, release note and decisions: unchanged, and still consistent with each other (checked by file times and by the attempt 1 verification).
- The code anchors the plan depends on still hold at the same HEAD: the old T16 refused-value case and the `ciTrainHeadApart` test exist in `plugins/openspec/hooks/train-head-gate.test.mjs` (around lines 513 and 527), as tasks 1.1 and D-5 name them.
- `release.md` exists, and no task bumps a version, edits `CHANGELOG.md` or numbers an ADR.
- The AC table maps AC-1 to AC-3 to tasks, and each has a check. The gates are the two selective parts, each saved under `proof/`.

## 4. Findings
No findings.

## 5. Mandatory questions
1. Problem objectively defined: yes (CI reads a refused `train_head` as no key; the local checker refuses it).
2. Result measurable: yes (T1 to T4, the T14 pattern entry, the gates).
3. Error behaviours defined: yes (the two refusal texts, item 1 first, the exit code).
4. Edge cases covered: yes (both refused forms, with and without an added record, train off, accepted or no key).
5. Dependencies clear: yes (tests first, then code, then doc).
6. Contracts defined: yes (`refusal` defaults to `null`, and the texts are pinned by the tests).
7. Two developers interpreting differently: no, since D-1 to D-5 fix the code, texts and tests.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered too late: only a sibling edit to `tasksItem` or `checkOne` after a base merge, which the follow-up covers (both gates run again, and the plan's names move in the same commit).
