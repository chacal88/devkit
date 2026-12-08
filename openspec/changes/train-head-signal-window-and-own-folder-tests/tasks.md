<!-- devkit-stage tasks result=passed attempt=1 commit=aebc31a3a5811ff3c49bb4d866ff500e07ec8f85 -->
# Tasks

Change: `train-head-signal-window-and-own-folder-tests` · Script: `devkit-lite` (no `design.md`) · Plan base:
`origin/main` 9d6ed0cc.

Edited: `plugins/openspec/hooks/train-head.mjs` (`onHead` only), `plugins/openspec/hooks/train-head.test.mjs`,
`plugins/openspec/hooks/train-head-gate.test.mjs`. `plugins/openspec/hooks/deliver-check.mjs` is edited only for the
temporary mutations of section 2 and ends unchanged (`git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs`
is empty). No test file is added or moved, so `scripts/test-map.json` is not edited.

Rules for every task:

- Every mutation that proves a test red is made by temporarily reverting (or editing) the named product line, running
  the named test file, saving the failing output under `openspec/changes/train-head-signal-window-and-own-folder-tests/proof/`,
  then restoring the line; the task is done only when `git diff` shows the line restored as the plan states.
- Run tests only through `node scripts/test-suite.mjs` with `env TMPDIR=/var/tmp/devkit-suite`, as a background command
  of the tool, never while `/var/tmp/devkit-suite/whole-suite.lock` exists; a single file runs as
  `node scripts/test-suite.mjs <file>`. Save each gate's output under `proof/` with `uptime`.
- Each new test carries a comment naming its invariant, its layer and its suite. The new H case keeps the name rule of
  `train-head.test.mjs` (it starts `train-head-gate `); the new T cases start
  `train-head-signal-window-and-own-folder-tests AC-<n> T<n>`, as the `train-head-step-nits AC-4` cases do.
- Assertions name no platform-specific error code (no `ENOENT`, `ESRCH` or the like): only exit codes, `result`,
  `signal`, `setAside`, file existence and the step's stderr lines.
- The review reads `proposal.md` and `tasks.md` as claims about the code: when a merge of the base moves a file or helper
  named here, the same commit edits both files.
- No existing test is edited: H13, H16, H11 and `train-head-step-nits AC-4 T1` to T3 stay as they are, and the guard
  changes no text any test pins (it writes nothing; `grep -n "train-head: running" plugins/openspec/hooks/*.test.mjs`
  names H4's positive assertion, which a passing run still meets, and H13's negative one).

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | SIGTERM during the `rev-parse HEAD` of the joined head | new H case of 1.1 (exit 143, `interrupted`, `SIGTERM`, no `train-head: running` line, marker absent, nothing left); red on the unguarded code (1.2) and with the guard removed (1.3) | 1.1, 1.2, 1.3 |
| AC-2 | another change's `openspec/changes/other/evidence.md` alone | new case T1 of 2.1, set aside `openspec-only`; red by the mutation of 2.2 | 2.1, 2.2 |
| AC-2 | another change's `evidence.md` together with the change's own `evidence.md` and `proof/` file | new case T2 of 2.1, set aside `openspec-only`; red by the mutation of 2.2 | 2.1, 2.2 |
| AC-2 | the change's own evidence alone keeps the row | existing `train-head-step-nits AC-4 T3`, unedited, green under the mutation of 2.2 and at the gate | 2.2, 2.5 |
| AC-3 | recorded base commit does not resolve, only `openspec/` changed | new case T3 of 2.3, row read as written; red by the mutation of 2.4 | 2.3, 2.4 |
| AC-3 | recorded branch commit does not resolve, only `openspec/` changed | new case T4 of 2.3, row read as written; red by the mutation of 2.4 | 2.3, 2.4 |

## 1. The signal window of onHead (AC-1)

- [x] 1.1 Test first, in `plugins/openspec/hooks/train-head.test.mjs`, one case right after the two H13 cases:
  `train-head-gate H13 a signal that arrives during the rev-parse of the joined head is seen before the spawn: the command never runs`.
  It calls `realGit(t)`, builds `noted({ command: 'touch $MARKER' })` with a marker under `tmpFolder(...)`, resolves the
  real git's absolute path once (`command -v git` through `sh`), and writes into a fresh `tmpFolder(...)` an executable
  `git` script (mode 0755) that, when its arguments are exactly `rev-parse HEAD`, its working folder (`pwd`) holds
  `devkit-train-head-`, and its parent process (`$PPID`, read with `ps -o command= -p`, the first step of the
  ancestor walk `SIGNAL_THE_STEP` uses) runs `train-head.mjs`, sends `kill -TERM` to that parent; in every case it then
  `exec`s the real git with `"$@"`. The parent condition keeps the git calls `release-merge.mjs` makes inside the join
  from firing, and the folder condition keeps the step's own `rev-parse HEAD` in the change's checkout from firing, so
  the signal lands only in the window after the join's guard. The step runs through `step(p, { env: { MARKER, PATH } })`
  with that folder first on `PATH`. It asserts `[code, out.result, out.signal]` equals `[143, 'interrupted', 'SIGTERM']`,
  that `err` holds no `train-head: running` line, that the marker does not exist, and `nothingLeft(p)`. Check: the new
  case fails on the base code (1.2) and passes after 1.3.
- [x] 1.2 Prove 1.1 red before the guard exists: run `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs`
  on the unguarded `onHead` and save the output under `proof/` (`ac1-red.txt`). Expected: the new case fails on the
  `train-head: running` assertion (the command was spawned before the signal was dispatched); every other case passes.
  Check: the saved file names the new case as the only failure.
- [x] 1.3 The guard, in `onHead` of `plugins/openspec/hooks/train-head.mjs`: after `report.numbered = numberedAt(...)`
  and before the line that writes `train-head: running` to stderr, one turn of the event loop
  (`await new Promise((resolve) => { setImmediate(resolve); });`) and `if (signals.received) return interrupted();`,
  with a one-line comment that `rev-parse` and `numberedAt` are synchronous too. Then the mutation: remove those two lines
  again, run the file, confirm the new case fails as in 1.2 (`ac1-mutation.txt` under `proof/`), and restore them.
  Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` green with the guard in place, and
  `git diff origin/main -- plugins/openspec/hooks/train-head.mjs` shows only the guard and its comment.
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct` green; AC-1. Its `selected` lines and `suite:` line
  are a `pass` row of `evidence.md` whose command cell is this literal command (the `env TMPDIR=...` prefix goes in the
  result cell).

## 2. The own-folder cases of openspecOnlySince (AC-2, AC-3)

- [x] 2.1 In `plugins/openspec/hooks/train-head-gate.test.mjs`, right after `train-head-step-nits AC-4 T3`, one constant
  `OTHER_EVIDENCE = { 'openspec/changes/other/evidence.md': 'Commit: y\n' }` and two cases, one per variant (a test
  stops at its first failed assertion, so each variant's red shows only in a case of its own):
  `train-head-signal-window-and-own-folder-tests AC-2 T1 a failing row is set aside when the branch committed only another change's evidence.md`
  (for each of `FAILING`, `itemOne(failedAt(result, OTHER_EVIDENCE), needed())` gives `['open', NO_ROW]` and
  `details.trainHead` equal to `{ ...found('missing'), setAside: 'openspec-only' }`), and
  `train-head-signal-window-and-own-folder-tests AC-2 T2 the change's own evidence is dropped and another change's evidence.md still counts`
  (the same assertions on `failedAt(result, { ...OWN_EVIDENCE, ...OTHER_EVIDENCE })`). Check: both cases pass on the
  base code.
- [x] 2.2 Prove 2.1 red: in `openspecOnlySince` of `plugins/openspec/hooks/deliver-check.mjs`, temporarily drop every
  `evidence.md` and `proof/` path under `openspec/changes/` instead of only the change's own (the filter's `own` prefix
  replaced by `openspec/changes/` plus any folder), run
  `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs`, save the output (`ac2-mutation.txt`
  under `proof/`), and restore the line. Expected: AC-2 T1 and T2 fail (the row reads as written), and
  `train-head-step-nits AC-4 T1` to T3 still pass. Check: the saved file names exactly those two cases as failing;
  `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` is empty after the restore.
- [x] 2.3 In the same file, after 2.1, an optional third parameter of `failedAt`, `{ base, branch }`, that replaces the
  shas of the `ran(B, F)` it writes and defaults to `B` and `F`, so every existing caller is unchanged; and two cases,
  one per variant:
  `train-head-signal-window-and-own-folder-tests AC-3 T3 a failing row whose recorded base does not resolve is read as written though only openspec/ changed`
  (for each of `FAILING`, `failedAt(result, OPENSPEC_FIX, { base: 'deadbee' })` gives `details.trainHead` equal to
  `found(name, paths)`), and
  `train-head-signal-window-and-own-folder-tests AC-3 T4 a failing row whose recorded branch does not resolve is read as written though only openspec/ changed`
  (the same with `{ branch: 'deadbee' }`). Check: both cases pass on the base code; `train-head-step-nits AC-4` T1 to T3
  pass unedited.
- [x] 2.4 Prove 2.3 red: in `openspecOnlySince`, temporarily remove the line
  `if (!resolvesAll(root, [baseSha, branchHead])) return false;`, run
  `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs`, save the output (`ac3-mutation.txt`
  under `proof/`), and restore the line. Expected: AC-3 T3 fails on its assertion (the row is set aside `openspec-only`,
  as the diff from the resolving branch commit holds only `openspec/`); AC-3 T4 fails too, either on its assertion or by
  the error the diff of a commit that does not resolve throws out of `tasksItem`; `evidence.md` copies each case's
  failure line from the saved file. Check: the saved file names AC-3 T3 and T4 as failing; `git diff origin/main --
  plugins/openspec/hooks/deliver-check.mjs` is empty after the restore.
- [x] 2.5 Confirm the negative of AC-2 stays pinned: `train-head-step-nits AC-4 T3` (the change's own evidence alone
  keeps the row) is unedited (`git diff origin/main -- plugins/openspec/hooks/train-head-gate.test.mjs` shows only the
  four added cases, `OTHER_EVIDENCE` and the optional parameter of `failedAt`) and passes in the run of 2.2's mutation and
  in the restored run.
- [ ] 2.9 Gate: `node scripts/test-suite.mjs --own-files` green after the last merge of the base (the evidence gate);
  AC-1, AC-2, AC-3. Its `selected` lines and `suite:` line are a `pass` row of `evidence.md` whose command cell is this
  literal command. The real-run proof of AC-1 is the new H case itself, which runs the step as a process on real git
  (`realGit`); a run with `DEVKIT_SUITE_GIT=real` is not required by this plan.
