<!-- devkit-stage tasks result=passed attempt=1 commit=f0718fafa8a741f530ebb411f680d61492a8e609 -->
# Tasks

Change: `guard-bash-dispatch-rejection-message` · Script: `devkit-lite` (no `design.md`: the how is below,
H-1 to H-3) · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech spec: n/a (`proposal.md`,
`requirements.md`, `release.md`). Plan base: `f0718faf` on `main` `fa134c42`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `tasks.md`, `release.md`, `.openspec.yaml`) are not edited after the plan
approval but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop
reads the ticks here, and a tick does not make the approval stale, while any other edit of a plan file
does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/guard-bash-dispatch-rejection-message/`
the only files edited are `plugins/openspec/hooks/guard.mjs` (the dispatch line) and
`plugins/openspec/hooks/guard.test.mjs` (three added tests). No test file is added or moved, so
`scripts/test-map.json` is not edited. No version, `CHANGELOG.md` line, CI pin or ADR number is written
(ADR 0034: the delivery reads `release.md`). Run test files only through `node scripts/test-suite.mjs`,
never bare `node --test`, and as a background command of the tool, never with a shell `&`. Before every
test run, check that `/var/tmp/devkit-suite/whole-suite.lock` does not exist and wait (run nothing) while
it does; check it again after the run, and if it appeared during the run, run the step again once it is
gone. No whole-suite run is made by this change. A gate's output saved under `proof/` keeps the
extracted lines only (each `selected` line, the `suite:` line and the exit line), never the raw log;
`grep -n /home/ <file>` finds nothing in it before it is committed.

## How

- **H-1 The dispatch.** In `plugins/openspec/hooks/guard.mjs`, the `isMain()` block at the end of the
  file (line 2489 at the plan base), the line
  `else if (mode === 'bash') Promise.resolve(guardBash(readStdin())).then(() => process.exit(process.exitCode || 0));`
  becomes a chain that starts from `Promise.resolve()`, calls `guardBash(readStdin())` inside its first
  `.then`, keeps `.then(() => process.exit(process.exitCode || 0))`, and ends with
  ``.catch((err) => { process.stderr.write(`devkit guard: ${err?.message ?? err}\n`); process.exit(1); })``.
  Calling `guardBash` inside the first `.then` is what makes the catch see a synchronous throw (the
  `findRoot` `TypeError` of AC-1) as well as a rejection of the promise `guardBash` returns for a
  `train/<n>` head (`return judgeTrainHeads(trainHeads)`, line 2072). The line may be wrapped over
  several lines. What stays: `block` still writes its reason and calls `process.exit(2)` inside the
  chain, so a refusal never reaches the catch; an allowed command reaches the exit `.then` and exits 0;
  `readStdin()` never throws (it catches its own parse error). No other line of the block changes, no
  top-level `await` is added, and the comments above the block (lines 2484 and 2485) and above
  `guardBash`'s last line (line 2071) stay true unedited. `guardBash`, `judgeTrainHeads`,
  `trainRecordProblem`, `findRoot` and `readStdin` are not edited.
- **H-2 The tests.** In `plugins/openspec/hooks/guard.test.mjs`, three tests placed right after
  `conductor train pr: a rejection while judging the train's record does not exit 0` (line 3177 at the
  plan base), so the train fixtures defined above it (`TRAIN_PR`, `prAs`, `trainBranchWith`,
  `RECORD_FILE`, `activeSets`, `projectOf`) are in scope. Each carries a comment naming its invariant,
  its layer (the `bash` dispatch of `guard.mjs`) and its suite (`guard`,
  `plugins/openspec/hooks/guard.test.mjs`). Every test name starts with `guard bash dispatch:`, which no
  test of the file uses at the plan base.
  - **T1** `guard bash dispatch: a synchronous error while judging exits 1 with one guard line and no stack`.
    `run('bash', { cwd: 5, tool_input: { command: 'ls' } })` (the file's `run` helper, which spawns the
    real `guard.mjs`; no mock). Asserts: `code` is 1; `err` starts with `devkit guard: `; `err` matches
    `/must be of type string/` (the message of the `ERR_INVALID_ARG_TYPE` `findRoot` throws); `err`
    does not match `/^\s+at /m`; `err` is one line (`err.split('\n')` has two items, the last empty).
  - **T2** `guard bash dispatch: a rejection while judging a train's record exits 1 with one guard line and no stack`.
    The setup of the test it follows: `projectOf(activeSets.two)`, `trainBranchWith(root, 3, RECORD_FILE)`,
    `guard.mjs` copied into a `tmpFolder('devkit-reject-')` beside a stub `deliver-check.mjs` whose
    `parseTrainRecord` throws `new Error('stub reader failed')`, and the copy spawned with `bash` on
    `TRAIN_PR` (session `S-w`, env `{ ...process.env, ...clean }`). Asserts: `status` is 1; `stderr`
    equals `devkit guard: stub reader failed\n`; `stderr` does not match `/^\s+at /m`.
  - **T3** `guard bash dispatch: a normal refusal keeps its own message and exit 2, on the synchronous and the awaited path`.
    One root, `projectOf(activeSets.two)`, with no `train/3` branch. `bash(root, 'git push --force')`
    (refused in `guardBash`'s own body) gives `code` 2 and `err` equal to
    `devkit guard: blocked: force push (use --force-with-lease on your own branch). If you really need it, ask the user to run it.\n`;
    `prAs(root, TRAIN_PR)` (refused inside the awaited `judgeTrainHeads`) gives `code` 2 and `err` equal
    to `devkit guard: the pull request of train/3 needs its train record: the branch train/3 holds no openspec/trains/3.md\n`.
    Both texts and codes were read from the guard at the plan base. T3 pins existing behaviour: it is
    green before H-1 and after it, so it has no red step.
  The test T2 follows, `conductor train pr: a rejection while judging the train's record does not exit 0`,
  is not edited: it asserts a status that is neither 0 nor 2 and a stderr matching
  `/record reader exploded/`, both still true after H-1 (exit 1, `devkit guard: record reader exploded`).
  No test of the suite pins the old crash output (no `*.test.mjs` under `plugins/` holds
  `ERR_INVALID_ARG_TYPE` or `Node.js v`).
- **H-3 The test table.** Each variant of each criterion and the test that asserts it:

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-1 | a synchronous throw of `guardBash`: the payload the criterion names | T1 (exit 1, stderr starts with `devkit guard: `, holds the message) |
  | AC-1 | a rejection of the promise `guardBash` returns (`requirements.md`, Assumptions: the catch covers both) | T2 (exit 1, stderr is the `devkit guard:` line with the message) |
  | AC-2 | no stack on the synchronous throw | T1 (no `/^\s+at /m` line, one line) |
  | AC-2 | no stack on the rejection | T2 (no `/^\s+at /m` line, stderr is the one line) |
  | AC-3 | a refusal from `guardBash`'s own body (`block` before any promise) | T3, which asserts each of its two refusals: this one by `git push --force` |
  | AC-3 | a refusal inside the awaited `judgeTrainHeads` | T3, the same test, by `TRAIN_PR` with no `train/3` branch |

  T1 and T2 each assert their AC-1 and AC-2 variants; T3 asserts both AC-3 variants. The existing tests of
  the file that spawn `guard.mjs bash` (refusals at exit 2, allowed commands at exit 0) stay green in the
  gates of 1.3 and 2.3.

## 1. The bash dispatch (phase 1)

- [x] 1.1 Add T1, T2 and T3 of H-2 to `plugins/openspec/hooks/guard.test.mjs`, each with its invariant, layer and suite `guard` in its comment, before H-1 is made; check (red, expected to fail): `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^guard bash dispatch:"` exits non-zero with T1 and T2 failing (stderr is Node's stack, not a `devkit guard:` line) and T3 passing; `grep -c "^test(.guard bash dispatch:" plugins/openspec/hooks/guard.test.mjs` prints 3 (the three new tests of this change, and no other); `git diff --stat origin/main -- scripts/test-map.json` is empty (AC-1, AC-2, AC-3)
- [x] 1.2 Make the dispatch of H-1 in `plugins/openspec/hooks/guard.mjs`; check: `grep -n "devkit guard: \${err" plugins/openspec/hooks/guard.mjs` finds the catch in the `isMain()` block, `git diff origin/main -- plugins/openspec/hooks/guard.mjs` touches that block only, and `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^guard bash dispatch:"` exits 0 with T1, T2 and T3 green (AC-1, AC-2, AC-3)
- [x] 1.3 Gate: `node scripts/test-suite.mjs --own-files --direct` green; its `selected` lines, `suite:` line and exit line saved in `proof/own-files-direct.txt`; covers AC-1, AC-2, AC-3

## 2. Validation (the evidence gate)

- [x] 2.1 Validate the change; check: `openspec validate guard-bash-dispatch-rejection-message --type change --strict` exits 0
- [x] 2.2 Check names, descriptions, links and language; check: `python3 scripts/check.py` exits 0
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files` green, run after the last merge of the base (the evidence gate); its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3
