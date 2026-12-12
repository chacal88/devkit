Verdict: rejected
Commit: 78caf8ad6c844a6534e8a9f42238d945b116b424

## Coverage analysis — stage-marker-missing-reply (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/change-loop.mjs:2943 — [7] The `isPreviousScript` side of the new guard `pinned === null && isPreviousScript(...)` has no test: if it were dropped or always true, `flow <id>` on an unpinned current-script (headed) change would exit 2 saying it began under the previous script and no test would go red (every successful `flow` test moves a pinned change; M4 covers only the `pinned === null` side) - write in: plugins/openspec/hooks/version-pin.test.mjs, next to the `AC-6 flow` cases: `variant(shared({ pin: null, to2: true, stages: PLAN_V1 }), () => {})`, then `flowCommand` exits 0 and the yaml holds `x-devkit-flow: 2`.

In-scope surfaces: plugins/openspec/hooks (checker, loop, `flow <id>`, their tests) and the change folder.
Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs by this review: 0; M1-M4 in `proof/mutations.txt` were read, not run again):
- `computeFlow` pinned branch: caught by `stage-marker-missing flow-check: a pinned change whose requirements.md lost its marker ...` (script, state, stage, reason code, file, en and pt-BR text).
- `computeFlow` unpinned side: caught by `... an unpinned headerless change stays the previous script` and the existing previous-script tests (M1).
- Choice of the named file: caught by `... the first one of the earliest stage that has a file`.
- `decide` to `blocked('marker-missing', { file }, stage)`: caught by `stage-marker-missing change-loop: next on a pinned change ...` (why, stage, no agent, file in the reply, goes on after the restore) (M2), and by the `marker-missing` case of `change-state AC-3 state`.
- Message tables: caught by `change-loop replies: no internal term in either language` (key present, file named, also inside `{why}`), the roadmap blocked-line test and the flow-check reason-code table.
- `moveFlow` refusal: caught by `version-pin AC-6 flow: an unpinned change of the previous script is refused ...` (M3); pinned side by `... a pinned change that lost its markers is still moved` (M4); unpinned headed side: gap (F1).
- Consumers of `report.script` (roadmap hand-off lock, `where`): no edit; they follow the value the flow-check tests pin.

Test quality: no mock-only test found; the new tests run the real checker and loop on scratch repositories and assert what a caller observes.

Runs: no test file was run by this review. The green runs and the own-files gate are the ones recorded in the change folder (`proof/green.txt`, `proof/own-files.txt`).

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: F1; fixed: none; refuted: none
