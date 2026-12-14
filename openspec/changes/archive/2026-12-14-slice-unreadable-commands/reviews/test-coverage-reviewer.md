Verdict: approved
Commit: e9ac78707b512b50813896f854697f15fabe9628

## Coverage analysis — slice-unreadable-commands

### Findings

- [nit] plugins/openspec/hooks/project-loop-rounds.test.mjs:331 — [3] The pt-BR wording of the two new keys is not pinned: if pt-BR `slice-unreadable` or `blocked-why.slice-marker-missing` lost 'restore that line from the last commit that has it', T-7 (en literals only; pt-BR checks file, devkit-stage, command and differs-from-en) and the render-based T-1 to T-6 and archive tests stay green; assert the two pt-BR literals in T-7.
- [nit] plugins/openspec/hooks/project-loop-rounds.test.mjs:347 — Implementation-coupled: T-8 freezes four literal message-table strings of a change's texts, so a deliberate rewording of `blocked-why.previous-script` or `blocked-why.marker-missing` turns this slice test red with no behaviour broken (the freeze proves AC-4 for this change only).

In-scope surfaces: `plugins/openspec/hooks/project-loop.mjs` (`unreadableOf`, `readFacts`, `decideSlice`, `statusText`, `archiveCommand`), `plugins/openspec/hooks/change-loop.mjs` (two message keys, en and pt-BR).
Blocking gaps (8-10 without a plan): 0

Seams checked (by reading the tests and the committed proofs; no test file was run; mutation runs by this reviewer: 0, the change's M-1 to M-3 are in `proof/mutations.txt`):

- `unreadableOf`, `marker-missing` branch: caught by T-1, T-3, T-4, T-6 (M-1).
- `unreadableOf`, previous-script re-read with the flow version pinned: caught by T-2, T-5, T-6 (M-2).
- `unreadableOf`, `null` for a readable slice: caught by T-9 (M-3).
- `readFacts` to the `unreadable` fact: caught by T-1 to T-6, which were red on the base (`proof/red.txt`).
- `decideSlice` first line of `activePart()` (end state, why, stage, file, exit 2): caught by T-4 and T-5, which assert the four fields and the whole reply in both languages.
- `wait --slice` returning the end without sleeping: caught by T-6 (its `sleep` throws), for both kinds of unreadable slice.
- `statusText` early return (no stage line, machine line present or absent): caught by T-1, T-2, T-3, which deep-equal the whole output. The `facts.kind === 'active'` half of the condition has no observable effect, since only an active slice carries the fact.
- `archiveCommand` refusal before anything moves: caught by the two `null-stages AC-2 archive` tests (whole body, folder still active, nothing archived, both languages).
- Message keys reaching both tables: caught by `project-loop start: every new message key renders in both languages with no internal term`.

### Well covered

- Each reason for an unreadable slice has its own `status` and `next` test through the command-line entry, not through the helper alone.
- The readable slice is pinned end to end by T-9 (`status` lines, `next` step, `archive` result).
- The fixture helper asserts that the pin and the machine line exist before it removes them, so a fixture change cannot silently turn one case into another.
- The real runs before and after (`proof/real-runs-base.txt`, `proof/real-runs.txt`) show the defect and its fix on the command line with real git.

Backlog, inherited and outside this change (already under Workflow follow-up in `tasks.md`, not counted): `status` of a slice whose folder lacks `.openspec.yaml` still reads `facts.report.stages` with no report.

### Summary

- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
