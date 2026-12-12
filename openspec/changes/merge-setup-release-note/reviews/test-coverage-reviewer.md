Verdict: rejected
Commit: fd358cef43208f259078d53f5c1143aa355c18d0

## Coverage analysis — merge-setup-release-note (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:590 — [5] The flow setup-row assign-release -> `release-merge.mjs --assign` -> workflow at HEAD is never exercised: T6 and real-run case 1 remove the workflow on the branch, so origin/main is an ancestor of HEAD and the step's merge can bring nothing (tasks.md risk row 3 calls that state a no-progress loop), and neither runs the command; failure: with a branch behind an origin/main that holds the workflow (the case the change is for), the collector or the release step could leave the workflow absent or the next answer on the setup row and no test or run goes red; write in: T6 of this file (node:test, fake gh): origin/main ahead of the branch with the workflow, PR BEHIND, run the step's command, assert the workflow is at HEAD and the next step is neither assign-release nor stop-merge-setup, plus the same as a real-run case
- [nit] plugins/openspec/hooks/deliver-check.mjs:3599 — [4] The new `state.dirty` guard is for noted changes only, but no test holds that a change with no note and a dirty file outside openspec/ still gets update-branch; failure: rewriting `held` as `state.dirty.length > 0 || (note !== null && ...)` turns that change into stop-merge-setup and T5 and the merge-setup-at-base tests stay green (all have `dirty: []`); write in: T5 of deliver-check-merge-mode.test.mjs, a case with `dirty: ['src/a.ts']` and `release: { applies: false }`
- [nit] plugins/openspec/hooks/deliver-check.mjs:3601 — [3] The setup row passes `note.base` to the builder, but every noted fixture uses `main`; failure: `assignStep(state, 'main', reason)` inside the `note ?` branch gives a `master`-based project `--assign --base main` and T1 to T7 stay green (mutation M6 also dropped the note condition, so it does not cover this); write in: T1 of deliver-check-merge-mode.test.mjs, one case with `noted()` overriding `base: 'master'` asserting `n.base` and the command
- [praise] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:538 — T2 and T4 assert each guard case by name (no PR, CLOSED, ahead, uncommitted in and outside the change folder, conflict, error, hand, unlanded ADR), and proof/mutations.txt shows M1 to M4 turning them red

In-scope surfaces: devkit-openspec hooks (`plugins/openspec/hooks/deliver-check.mjs` and its node:test suite), `docs/openspec-flow.md`.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; no test run, no mutation run by this reviewer):

- `setupStep` assign branch -> caught by T1 and T6 (step, number, base, branch, command); `setup.atBase` condition -> T7.
- Noted versus no-note derivation at the setup row -> T5 (no-note gets update-branch), T1 (noted gets assign-release).
- `held`: dirty -> T2; `error` and `unlanded` -> T4; `hand` -> T4 and T6 (real collector).
- Shared `open` guards for a noted change: PR state, ahead, uncommitted, conflict -> T2; train -> T3; a PR behind its base still allowed -> caught by the control of `merge-setup-at-base T10` through the shared expression.
- `dirty` guard scoped to noted changes only -> gap (F2).
- `note.base` wired into the command -> gap (F3).
- `assignStep` extraction for rows N5 and N6 (number, base, branch, command, `conflict: true`) -> caught by the existing row tests in `deliver-check-update-step.test.mjs` (command equal to `STEP_COMMAND`).
- Checker answer -> release step -> workflow at HEAD -> gap (F1).

### Well covered
- T9 of the predecessor was removed with its control kept in T5, so the no-note side of the old rule is still asserted.
- T1 and T6 were red before the code edit (`proof/red.txt`).

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
