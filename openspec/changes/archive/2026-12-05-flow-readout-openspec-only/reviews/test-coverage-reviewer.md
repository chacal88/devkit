Verdict: approved
Commit: 4266191837cf2f1c674bd6c53637b65bce80f22a

## Coverage analysis — flow-readout-openspec-only (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/flow-check.mjs:344 — [2] No assertion pins that the readout asks for the pull request file list only when the walk reaches the train rows (proposal.md, What Changes): if collectFlow evaluated the predicate eagerly, or readDelivery asked it before the pr state and head checks, readouts would spend an extra gh call and the new tests would still pass; write in plugins/openspec/hooks/flow-check.test.mjs, a recording gh around makeGh on a conducted train change whose head is not pushed, asserting reason not-pushed and no pulls/<n>/files call.
- [praise] plugins/openspec/hooks/flow-check.test.mjs (flow-check openspec-only predicate and delivery train tests) — The new seam is pinned through collectFlow and computeFlow on real git and the simulated GitHub, with positive and negative readouts, one negative per predicate condition, and the AC-3 ordering (auto-merge before draft) asserted both draft and not draft.

In-scope surfaces: devkit-openspec hooks (`plugins/openspec/hooks`: `deliver-check.mjs`, `flow-check.mjs`, `flow-check.test.mjs`); runner `node scripts/test-suite.mjs`.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs: 0):

- `collectState` -> `openspecOnlyOf` (closure replaced by a call) -> caught by the checker tests that assert `openspecOnly` in `delivery-train-next.test.mjs` and by `p.state('docs').openspecOnly` in the new readout tests.
- `readDelivery` boarding line (`flow-check.mjs`) -> caught by "an openspec/-only pull request of a conducted run reads the path of a project with no train, draft or not" and "under trunk ... reads owner-merges": without the skip the readout is `boarded` or `draft-pr`, so the reported bug is reproduced by assertions that fail on the old line.
- `collectFlow` wiring of `openspecOnly` (root of a worktree, the caller's `gh`, `trainOn`) -> same readout tests (the run file is written in the main checkout and read from the change worktree); the injected `gh` is exercised by "an empty or unreadable file list keeps the train readout". There the open pull request is found by branch and no train exists, so `asked > 0` comes from the predicate.
- Lazy evaluation of the predicate -> gap, nit (F1).
- AC-3, auto-merge before draft -> "a draft with auto-merge on reads disable-auto-merge first": reordering the two lines yields `draft-pr` for the draft case.
- `change-loop.mjs` and `roadmap-loop.mjs` consumers of `collectFlow` -> not edited; their mapped test files are among the 62 of the saved `--own-files` run (`proof/own-files.txt`: 4205 pass, 0 fail, at `af0e0752`).

### Test run in this review

`TMPDIR=/var/tmp timeout 600 node scripts/test-suite.mjs --test-name-pattern="^flow-check (openspec-only predicate|delivery train):" plugins/openspec/hooks/flow-check.test.mjs`: 1 file, 15 tests, 15 pass, 0 fail, 73.6s. No whole-suite or `--own-files` run.

### Well covered

- Each condition of the predicate (no train, not conducted by two shapes of run file, not open, no number, a file outside `openspec/` including the `openspec-x/` prefix case alongside an `openspec/` file, empty list, failed read) has its own test; the no-call cases assert `gh` was not asked.
- AC-1 readout: `enable-auto-merge`, `auto-merge-on`, `checks-pending`, `check-failing`, `owner-merges`, an open train carrying the pull request and a closed train listing it as left, with a control that reads `left-train` once the run is no longer conducted.
- AC-2 readout: outside a conducted run, a file outside `openspec/` (including `on-train`), and empty or unreadable lists keep `boarded` / `draft-pr`.
- No impossible fixture, mock-only test or implementation-coupled assertion that changes the verdict was found.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
