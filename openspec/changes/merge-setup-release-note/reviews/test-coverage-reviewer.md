Verdict: rejected
Commit: 8160cb6f4acbcf00f5db84e84feb35bd8f4bedc7

## Coverage analysis — merge-setup-release-note (fd358cef..HEAD, round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:692 — [5] (round 1) The flow setup row -> assign-release -> `release-merge.mjs --assign` -> workflow at HEAD was never exercised: T6 and real-run case 1 had origin/main as an ancestor of HEAD and neither ran the command. T10 now builds a branch really behind (`behindRepo`), runs the returned command, asserts the workflow at HEAD and no further assign-release or stop up to enable-auto-merge; real-run R-2 case 1 shows the same on real git. · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:624 — [4] (round 1) No test held that a change with no release note and a dirty file outside openspec/ still gets update-branch. T5 now has that case, and mutation MO turns it red (proof/mutations-2.txt). · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:684 — [3] (round 1) Every noted fixture used base `main`. T9 now asserts `master` in the step's base, command and reason, and mutation MN turns it red. · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [important] plugins/openspec/hooks/deliver-check.mjs:3720 — [6] Nothing pins that the new assign-release line comes after the verify, review and fix-review rows (D-10): moved up to just after the `state.dirty` commit row, a noted change with the PR open at the local head and missing or stale evidence or reviews gets `assign-release` in place of `verify`, `review` or `fix-review`, and no test goes red by reading (T1 has items 1 to 4 met, T8 opens only a phase, ahead and uncommitted, T10 is held by `five.ahead` until the push); write in: T8 of deliver-check-merge-mode.test.mjs (node:test), with `over` add `withItem(2, 'open', { missing: ['code-quality-reviewer'] }, over)` expecting `review` and `withItem(4, 'open', { ids: ['AC-1'], missing: ['AC-1'] }, over)` expecting `verify`.
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:698 — [2] Vacuous assertion: `walkTo` returns at the first step equal to `last`, so `first.taken.indexOf('assign-release') === first.taken.length - 1` can never fail; drop it, or assert the order that matters (`review` and `verify` in `taken` before the last element).
- [praise] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:587 — T2 and T4 assert each remaining guard case by name (no PR, CLOSED, conflict, error, hand, unlanded ADR), and proof/mutations-2.txt shows every condition of `byRelease` and of the line at row N5's place (MA to MO) turning a test red.

In-scope surfaces: devkit-openspec hooks (`plugins/openspec/hooks/deliver-check.mjs` and its node:test file `deliver-check-merge-mode.test.mjs`), `docs/openspec-flow.md`, the change folder.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading only; no test run and no mutation run by this reviewer):

- `byRelease` conditions (note, no train, `atBase`, open PR, no conflict, `error`, `hand`, unlanded ADR) -> caught by T5, T3, T7, T2 and T4/T6 (mutations MA to MH).
- Setup row letting `byRelease` pass (`&& !byRelease`) -> caught by T1, T6, T8, T9, T10 (MI).
- `!noted` in the setup row's `open` (a held noted change never gets `update-branch`) -> caught by T4, whose states have an open PR and expect `stop-merge-setup`.
- Line at row N5's place: `five.ahead` and `five.uncommitted` -> T8; the line answering at all -> T1, T10; only for `byRelease` -> T10 (MJ to MM).
- The line before the waiting rows -> T1 (check pending, release current) and the walk of T10 to `enable-auto-merge`.
- The line after the verify, review and fix-review rows -> gap (F4).
- Release base carried into the step -> T9 (MN).
- `assign-release` -> release step -> workflow at HEAD -> T10 and real-run R-2 case 1.
- `setupStep` back to `main`'s form and its archive call -> the unedited `merge-setup-at-base` tests of the change and archive phases, in the files the 2.8 run selected.

### Well covered
- T10 runs the step's own command on a branch behind its base and walks on to `enable-auto-merge`; `proof/red-2.txt` shows T8 and T10 red before the code edit.
- Real git: T1 to T10 pass (`proof/real-git-2.txt`); `proof/own-files-2.txt` records 70 files, 4731 tests, 0 fail.

### Summary
- 5 findings (0 blocking, 2 important, 3 nit) + 1 praise; open: F4, F5; fixed: F1, F2, F3; refuted: none
