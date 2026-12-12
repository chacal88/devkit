<!-- devkit-stage tasks result=passed attempt=2 commit=a4eaf059995202d8bd6d10736224aba364e3675e -->
# Tasks

Change: `guard-failure-blocks-or-opens` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-6) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`,
`requirements.md`, `release.md`, `decisions.md`, ADR [guard-bash-crash-fails-closed]). Plan base:
`a4eaf059` on `main` `5728575d`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/shell-writes/spec.md`, `tasks.md`, `release.md`, `decisions.md`, `.openspec.yaml`)
are not edited after the plan approval but for ticks: each task's box is ticked in this `tasks.md` when
the task is done, the loop reads the ticks here, and a tick does not make the approval stale, while any
other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/guard-failure-blocks-or-opens/`
the files edited are `plugins/openspec/hooks/guard.mjs` (the `bash` dispatch, `bashCrashExit`, one
header comment sentence), `plugins/openspec/hooks/guard.test.mjs` (two tests and one assertion edited,
eight tests and one helper added) and `docs/openspec-flow.md` (one sentence, one Troubleshooting row).
The ADR file `docs/adr/guard-bash-crash-fails-closed.md` (unnumbered, cited ADR [guard-bash-crash-fails-closed])
and `decisions.md` are the adr-author's and are not written by these tasks; the delivery numbers the
record and rewrites its citations at the merge (ADR 0034), so no task numbers it. No test file is added or moved, so `scripts/test-map.json` is not edited. No version,
`CHANGELOG.md` line or CI pin is written (ADR 0034: the delivery reads `release.md`).

Test runs. Every task whose check runs a test (1.1, 1.3, 1.4, 1.7) is the conducting session's, made
only after a suite slot is granted to the session; the tdd-implementer runs no test and leaves those
tasks to the session. Every suite run is `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs ...
--concurrency=3`, as a background command of the tool, never with a shell `&`, never bare `node
--test`. Before each run, check that `/var/tmp/devkit-suite/whole-suite.lock` does not exist and wait
while it does; check it again after the run, and run the step again once it is gone if it appeared
during the run. No whole-suite run is made by this change. A run's output saved under `proof/` keeps
the extracted lines only (each `selected` line, each failing test's name, the `suite:` line and the exit
line), never the raw log; `grep -rn "/Users/\|/home/" proof/` finds nothing before the first commit.

No test was run while this plan was written (the run held no suite slot): every "red at the base" and
"green at the base" below is read from the code, and task 1.1's run and mutation M1 of task 1.4 are its
proof.

## How

- **H-1 The dispatch and `bashCrashExit`.** In `plugins/openspec/hooks/guard.mjs`:
  - A new function, not exported, placed between `ci()` and the comment "Run a mode only when executed
    directly", with a comment citing `docs/adr/guard-bash-crash-fails-closed.md`:
    `function bashCrashExit(input) { try { const root = findRoot(input?.cwd); return root && optedIn(root) ? 2 : 1; } catch { return 2; } }`
    (it may be wrapped over several lines). What each case maps to, read from the code at the plan base:
    `findRoot(start)` resolves `start || process.cwd()` and walks up to the first folder holding
    `openspec/changes/`; it returns `null` when none does (exit 1, "clearly did not adopt"); it throws
    when `start` is truthy and not a string (`resolve(5)`: `ERR_INVALID_ARG_TYPE`) or when
    `process.cwd()` fails (a deleted folder), both exit 2, "cannot be told". `existsSync` never throws.
    `optedIn(root)` is `DEVKIT_SCHEMAS.includes(projectSchema(root))`; `projectSchema` returns `null`
    when `openspec/config.yaml` is absent (not opted in, exit 1), the first `schema:` value otherwise
    (`devkit` or `devkit-lite`: exit 2; any other, `spec-driven` say: exit 1), and throws when the file
    exists but `readFileSync` fails (a folder in its place: `EISDIR`; no read permission: `EACCES`),
    exit 2, "cannot be told". `input?.cwd` keeps a payload that is the JSON `null` (which `readStdin`
    returns as `null`, not `{}`) from throwing: it reads as no `cwd`, so the hook's own folder is the
    session's project, as `guardBash` itself reads it. The function never throws.
  - The `bash` branch of the `isMain()` block (lines 2489 to 2492 at the plan base) becomes a block that
    reads `const input = readStdin();` first, then runs the same chain: `Promise.resolve()`,
    `.then(() => guardBash(input))`, `.then(() => process.exit(process.exitCode || 0))`, and
    ``.catch((err) => { process.stderr.write(`devkit guard: ${err?.message ?? err}\n`); process.exit(bashCrashExit(input)); })``.
    Reading stdin before the chain changes no behaviour: `readStdin` never throws (it catches its own
    parse error and returns `{}`). `guardBash` stays inside the first `.then`, so the catch still sees a
    synchronous throw and a rejection of the promise `judgeTrainHeads` returns alike. `block` still
    writes its reason and calls `process.exit(2)` inside the chain, so a refusal never reaches the
    catch; an allowed command still exits 0. The `ci` line and the `DEVKIT_BYPASS` line before it, and
    every other mode's line, are not edited.
  - The header comment's opt-in paragraph (lines 44 to 47 at the plan base) gains one sentence after
    "`ci` does not depend on it.": a crash of `bash` itself exits 2 unless the session's project
    clearly did not opt in (`docs/adr/guard-bash-crash-fails-closed.md`).
  - Not edited: `guardBash`, `readStdin`, `findRoot`, `optedIn`, `projectSchema`, `block`,
    `judgeTrainHeads`, `trainRecordProblem`, `sanitize`, `withoutHeredocs`, `gitViolation`,
    `bashWrites`, `commandSegments`.
- **H-2 The existing tests that pin the old exit** (found by `grep -rn "guard bash dispatch\|record reader exploded\|stub reader failed\|must be of type string" --include='*.test.mjs' plugins scripts`, by `grep -rn "notEqual(r.status, 2" --include='*.test.mjs' plugins scripts`, and by `grep -rn "'bash'\]" --include='*.test.mjs' plugins scripts`; the last finds only `hookIn` of `delivery-models-rows.test.mjs`, line 916, which spawns normal verdicts of the test-branch lock and pins no crash). All three are in `plugins/openspec/hooks/guard.test.mjs`:
  - Line 3177, `conductor train pr: a rejection while judging the train's record does not exit 0`: its
    line `assert.notEqual(r.status, 2, r.stderr);` is removed, because a rejection in that adopted
    project now exits 2 (pinned by T4). Its name, its `notEqual(r.status, 0)` and its stderr match
    stay; its invariant comment adds that the exit is 2 and T4 pins it.
  - Line 3193, `guard bash dispatch: a synchronous error while judging exits 1 with one guard line and no stack`,
    becomes **T1** (H-3): renamed, code 1 becomes 2, comment updated.
  - Line 3206, `guard bash dispatch: a rejection while judging a train's record exits 1 with one guard line and no stack`,
    becomes **T4** (H-3): renamed, status 1 becomes 2, comment updated.
  - Line 3222, `guard bash dispatch: a normal refusal keeps its own message and exit 2, on the synchronous and the awaited path`,
    is **T8**, not edited.
  No other test of the suite pins the crash's exit code.
- **H-3 The tests.** In `plugins/openspec/hooks/guard.test.mjs`, all in the block of the `guard bash
  dispatch:` tests (after line 3177 at the plan base), so the train fixtures (`TRAIN_PR`, `prAs`,
  `trainBranchWith`, `RECORD_FILE`, `activeSets`, `projectOf`) and the file's `run`, `bash`, `project`,
  `noGitHere`, `tmpFolder`, `guard` and `clean` are in scope. One helper is added above T1 and used by
  every crash test: `oneGuardLine(err, what)` asserts that `err` starts with `devkit guard: `, holds no
  `/^\s+at /m` line, and splits on `\n` into two items, the last empty. Each test carries a comment
  naming its invariant, its layer (the `bash` dispatch of `guard.mjs`, and `bashCrashExit` where it
  decides) and its suite (`guard`, `plugins/openspec/hooks/guard.test.mjs`). Every name starts with
  `guard bash dispatch:`. For each test, how the crash is provoked and the branch it reaches:
  - **T1** (edited) `guard bash dispatch: a synchronous error whose project cannot be told exits 2 with one guard line and no stack`.
    `run('bash', { cwd: 5, tool_input: { command: 'ls' } })`. `guardBash` throws at `findRoot(5)`
    (`resolve` of a number); `bashCrashExit` calls `findRoot(5)` again, which throws, so its catch
    gives 2. Asserts code 2, `oneGuardLine`, `/must be of type string/`. Red at the base (exit 1).
  - **T2** (new) `guard bash dispatch: a config.yaml that cannot be read leaves adoption untold, and a crash exits 2`.
    `project({ config: null })`, then `mkdirSync(join(root, 'openspec', 'config.yaml'))`; `bash(root, 'ls')`.
    `findRoot(root)` finds the root (`project` makes `openspec/changes/`); `optedIn` throws `EISDIR` in
    `projectSchema`'s `readFileSync`, inside `guardBash` and again inside `bashCrashExit`, whose catch
    gives 2. Asserts code 2, `oneGuardLine`, `err` matches `/^devkit guard: EISDIR/` (only the code,
    since the rest of the message is the platform's). Red at the base.
  - **T3** (new) `guard bash dispatch: a synchronous error in a project that adopted devkit exits 2, under devkit and under devkit-lite`.
    For each config `schema: devkit\n` and `schema: devkit-lite\n`: `project({ config })` and
    `run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: 5 } })`. `guardBash` takes
    `cmd = 5` (truthy), `findRoot` and `optedIn` pass, and `gitViolation(5)` throws in
    `withoutHeredocs` (`cmd.split is not a function`), before any git call; `bashCrashExit` finds the
    root opted in and gives 2. Asserts, per schema, code 2 and `err` equal to
    `devkit guard: cmd.split is not a function\n`. Red at the base.
  - **T4** (edited) `guard bash dispatch: a rejection while judging a train's record in an adopted project exits 2 with one guard line and no stack`.
    The setup of line 3206 unchanged: `projectOf(activeSets.two)` (a `schema: devkit` project, as
    `lkProject` writes it), `trainBranchWith(root, 3, RECORD_FILE)`, `guard.mjs` copied into a
    `tmpFolder('devkit-reject-')` beside a stub `deliver-check.mjs` whose `parseTrainRecord` throws
    `stub reader failed`, spawned with `bash` on `TRAIN_PR`, `cwd: root`, session `S-w`. The rejection
    comes from `trainRecordProblem` inside `judgeTrainHeads`; the copy's `bashCrashExit` finds `root`
    opted in and gives 2. Asserts status 2, stderr `devkit guard: stub reader failed\n`, no stack line.
    Red at the base.
  - **T5a** (new) `guard bash dispatch: a crash in a folder with no project root stays exit 1`.
    `run('bash', { cwd: noGitHere(), tool_name: 'Bash', tool_input: { command: 5 } })`. `findRoot`
    returns `null` (no `openspec/changes/` in the temporary folder or above it, as the existing
    not-opted-in tests rely on), so the git rules are skipped and `bashWrites(5, cwd)` throws in
    `withoutHeredocs`; `bashCrashExit` gets `null` from `findRoot` and gives 1. Asserts code 1 and `err`
    equal to `devkit guard: cmd.split is not a function\n`. Green at the base (a pin).
  - **T5b** (new) `guard bash dispatch: a crash in a project that did not adopt devkit stays exit 1, with no config.yaml and with another schema`.
    For each of `project({ config: null })` and `project({ config: 'schema: spec-driven\n' })`, the same
    payload as T5a with that root as `cwd`. `findRoot` finds the root, `optedIn` is false
    (`projectSchema` gives `null`, then `spec-driven`), `bashWrites` throws; `bashCrashExit` gives 1.
    Asserts, per case, code 1 and the same one line. Green at the base (a pin).
  - **T6** (new) `guard bash dispatch: DEVKIT_BYPASS=1 exits 0 on a crashing payload`.
    `run('bash', { cwd: 5, tool_input: { command: 'ls' } }, { DEVKIT_BYPASS: '1' })` and, on a
    `project({ config: 'schema: devkit\n' })`, `run('bash', { cwd: root, tool_input: { command: 5 } }, { DEVKIT_BYPASS: '1' })`.
    `run` spreads `env` after `clean`, so the bypass reaches the process, which exits 0 on the
    `DEVKIT_BYPASS` line before the `bash` branch reads stdin. Asserts, per payload, code 0 and empty
    stderr. Green at the base (a pin).
  - **T7** (new) `guard bash dispatch: an allowed command still exits 0 with no output in an adopted project`.
    `project({ config: 'schema: devkit\n' })`, `bash(root, 'ls')`: no rule matches, `guardBash` returns
    `undefined`, the exit `.then` gives 0. Asserts code 0, empty stderr and stdout. Green at the base.
  - **T8** (unchanged) the normal refusal test of line 3222: `git push --force` refused in
    `guardBash`'s own body and `TRAIN_PR` with no `train/3` branch refused inside the awaited
    `judgeTrainHeads`, each with its message and exit 2. Green at the base.
  - **T9** (new) `guard bash dispatch: a JSON null payload is judged by the hook's own folder: exit 2 in an adopted project, 1 outside`.
    `run('bash', null, {}, root)` with `root = project({ config: 'schema: devkit\n' })`, then
    `run('bash', null, {}, noGitHere())` (`run` passes `cwd` to the spawn, and `JSON.stringify(null)` is
    `null`). `readStdin` returns `null`, `guardBash` throws reading `input.tool_input`; `bashCrashExit`
    reads `input?.cwd` as `undefined`, so `findRoot` resolves the process's folder: the project (2) or
    no root (1). Asserts code 2 then code 1, each with `oneGuardLine`. Red at the base (its first half
    exits 1).
  - **T10** (new) `guard bash dispatch: a crash judging a devkit project's train pull request from a session outside devkit stays exit 1 (the declared limit)`.
    The setup of T4 (the same stub, `projectOf(activeSets.two)`, `trainBranchWith(root, 3, RECORD_FILE)`),
    but `cwd` is `tmpFolder('devkit-nogit-')` and the command is `cd ${root} && ${TRAIN_PR}`.
    `commandSegments` gives the `gh pr create` segment the folder `root`, which is opted in, so the
    train head is pushed and `judgeTrainHeads` rejects with `stub reader failed`; `bashCrashExit`
    reads the session's `cwd`, finds no root and gives 1. Asserts status 1 and stderr
    `devkit guard: stub reader failed\n`. Green at the base (a pin of the declared limit).
- **H-4 The mutation runs.** Each mutation is a scratch edit of `plugins/openspec/hooks/guard.mjs` after
  H-1 is made, followed by one run of
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^guard bash dispatch:" --concurrency=3`
  and the edit's restore with the Edit tool (never `git checkout --`). Each run exits non-zero with the
  tests listed red failing and every other `guard bash dispatch:` test passing. Every test that pins an
  exit code of a crash goes red under the mutation that puts back today's code (M1), except the tests
  whose expected exit is today's value (T5a, T5b, T10), which go red under M2 instead.
  - M1 the catch exits 1, today's value (`process.exit(1)`): red T1, T2, T3, T4, T9.
  - M2 `bashCrashExit` returns 2 whatever the project: red T5a, T5b, T9, T10.
  - M3 the catch inside `bashCrashExit` returns 1 (an untold adoption read as not adopted): red T1, T2.
  - M4 the condition is `root ? 2 : 1` (adoption not asked): red T5b.
  - M5 `input.cwd` in place of `input?.cwd`: red T9.
  - M6 the `DEVKIT_BYPASS` line of the dispatch removed: red T6.
  - M7 `block` exits 1 in place of 2: red T8.
  - M8 the exit `.then` exits 1 in place of `process.exitCode || 0`: red T7.
- **H-5 The test table.** Each variant of each criterion and the test that asserts it:

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-1 | `findRoot` throws: the payload the criterion names | T1 |
  | AC-1 | `optedIn` throws: a `config.yaml` that cannot be read | T2 |
  | AC-2 | a synchronous crash in a `devkit` project | T3, which asserts each schema: this one |
  | AC-2 | a synchronous crash in a `devkit-lite` project | T3, the same test |
  | AC-2 | a rejection in an adopted project | T4 |
  | AC-2 | a JSON `null` payload in an adopted project's folder | T9, which asserts each half: this one |
  | AC-3 | no project root | T5a |
  | AC-3 | a root with no `config.yaml` | T5b, which asserts each case: this one |
  | AC-3 | a root whose schema is another (`spec-driven`) | T5b, the same test |
  | AC-3 | a JSON `null` payload in a folder with no root | T9, the same test |
  | AC-3 | the declared limit: a session outside devkit reaching into a devkit project | T10 |
  | AC-4 | one line, no stack, when adoption is untold | T1, T2 (`oneGuardLine`) |
  | AC-4 | one line, no stack, in an adopted project | T3 (exact text), T4 (exact text) |
  | AC-4 | one line, no stack, when not adopted | T5a, T5b, T10 (exact text) |
  | AC-5 | a crash payload whose adoption is untold | T6, which asserts each payload: this one |
  | AC-5 | a crash payload in an adopted project | T6, the same test |
  | AC-6 | a refusal in `guardBash`'s own body | T8, which asserts each refusal: this one |
  | AC-6 | a refusal inside the awaited `judgeTrainHeads` | T8, the same test |
  | AC-6 | an allowed command | T7 |
  | AC-6 | a read the guard catches on its own keeps its rule | `refused-folder-not-staged T5: no git repository, or an index that cannot be read, refuses nothing (AC-5)` of `guard.test.mjs`, unchanged, green in the gate of 1.7 |
  | AC-7 | the ADR's status | task 2.2, by command |
  | AC-7 | the ADR's declared limit | task 2.2, by command |

  The spec delta's scenarios map to the same tests: an opted-in synchronous error T3, a rejection T4, a
  folder that is not a path T1, a configuration that cannot be read T2, a payload that is not an object
  T9, the bypass T6, a failed read the guard catches the unchanged T5 named above, a normal verdict T7
  and T8, no project root T5a, a project that did not opt in T5b, the declared limit T10.
- **H-6 The docs.** `docs/openspec-flow.md`:
  - In "Where the hooks act" (the paragraph starting "The hooks (`session`, `edit`, `bash`) act only in a
    project that opted in"), one sentence at the end of the paragraph: when the `bash` hook fails on an
    error of its own while judging a command, it prints one `devkit guard: <error>` line and blocks the
    command (exit 2) in a project that opted in, or when asking whether the session's project opted in
    fails; where the session's project clearly did not opt in it exits 1 and the command runs; the
    session's project decides, so a session outside devkit whose command reaches into a devkit project
    is not blocked; `DEVKIT_BYPASS=1` still lets every command through; citing
    ADR [guard-bash-crash-fails-closed] with a link to `adr/guard-bash-crash-fails-closed.md`.
  - In the Troubleshooting table, one row after the row of `gh pr create` refused: symptom, every shell
    command refused with a `devkit guard:` line that names an error and no rule; cause, the `bash` hook
    failed on its own error in a project that opted in, or where it cannot tell, citing
    ADR [guard-bash-crash-fails-closed] with the same link to `adr/guard-bash-crash-fails-closed.md`; fix,
    start Claude Code with `DEVKIT_BYPASS=1` to go on, and report the message, a defect of the guard.
  No test pins those two places by their text (`grep -n "Where the hooks act" plugins/openspec/hooks/guard.test.mjs`
  finds the one test that asserts only the heading, line 849). `plugins/openspec/hooks/hooks.json`, the
  root `README.md` and `plugins/openspec/README.md` state the opt-in and stay true for every normal
  verdict; they are not edited.

Estimate (hours): optimistic 2, likely 3.5, pessimistic 6 (the evidence gate's run time on `guard.mjs`'s
selection and a slot wait dominate).

| Component | Hours | Type | Risk |
| --- | --- | --- | --- |
| H-1 dispatch, `bashCrashExit`, header sentence | 0.5 | Core | LOW |
| H-2 and H-3 the tests | 1 | Testing | MEDIUM |
| H-4 eight mutation runs | 1 | Testing | LOW |
| H-6 docs | 0.5 | Documentation | LOW |
| Evidence gate and validation | 0.5 | Testing | LOW |

Risks:
- The run lock refuses the main session's scratch edit of `guard.mjs` for H-4 (MEDIUM x LOW).
  Mitigation: the tdd-implementer applies and restores each mutation while the session runs the test
  under its slot, one mutation at a time.
- The `EISDIR` message differs by platform (LOW x LOW). Mitigation: T2 asserts only the code prefix and
  the one-line shape.
- The red and green expectations are read from the code, not run (MEDIUM x LOW). Mitigation: task 1.1's
  run and M1 prove the red side, and a test that is not red where H-3 says is a stop before 1.2.
- The decision's own cost: a guard bug that throws on every command stops every shell command in a
  devkit project (accepted by the owner; the bypass and the message are the way out; ADR Consequences).

Assumptions: Claude Code treats a PreToolUse hook's exit 2 as a block that shows stderr and exit 1 as a
non-blocking error (the retro of `guard-bash-dispatch-rejection-message`, and the ADR's Context); the
hook runs with the session's project folder as its working folder (`plugins/openspec/hooks/hooks.json`,
line 28, the only caller of `guard.mjs bash`); `findRoot` and `projectSchema` throw only as H-1 lists
(read at the plan base).

## 1. The bash dispatch's crash exit (phase 1)

- [x] 1.1 Conductor: with the tests of H-2 and H-3 written by the tdd-implementer in `plugins/openspec/hooks/guard.test.mjs` before H-1 is made, run under a granted suite slot `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^(guard bash dispatch:|conductor train pr: a rejection while judging)" --concurrency=3`; check (red, expected to fail): it exits non-zero with T1, T2, T3, T4 and T9 failing and T5a, T5b, T6, T7, T8, T10 and the line-3177 test passing, extracted lines in `proof/red.txt`; `grep -c "^test(.guard bash dispatch:" plugins/openspec/hooks/guard.test.mjs` prints 11 (the eight new tests, T1, T4 and the unchanged T8); `grep -c "exits 1 with one guard line" plugins/openspec/hooks/guard.test.mjs` prints 0; `grep -c "notEqual(r.status, 2" plugins/openspec/hooks/guard.test.mjs` prints 0; `git diff --stat origin/main -- scripts/test-map.json` is empty. When the tests and H-1 land in one pass, M1 of 1.4 stands as the red run and `proof/red.txt` says so (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6)
- [x] 1.2 Make H-1 in `plugins/openspec/hooks/guard.mjs` (the `bash` branch, `bashCrashExit`, the header sentence); check: `grep -c "bashCrashExit(" plugins/openspec/hooks/guard.mjs` prints 2 (the definition and the call), `grep -n "^export function bashCrashExit" plugins/openspec/hooks/guard.mjs` finds nothing, `grep -c "docs/adr/guard-bash-crash-fails-closed.md" plugins/openspec/hooks/guard.mjs` prints 2 (the header sentence and the comment above the function), and `git diff origin/main -- plugins/openspec/hooks/guard.mjs` touches only the header paragraph, the new function and the `bash` branch (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6)
- [x] 1.3 Conductor: under a granted suite slot run `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^(guard bash dispatch:|conductor train pr: a rejection while judging)" --concurrency=3`; check: it exits 0 with the 11 `guard bash dispatch:` tests and the line-3177 test green, extracted lines in `proof/green.txt` (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6)
- [x] 1.4 Conductor: the eight mutation runs of H-4, one at a time, each under a granted suite slot with the command H-4 names, the edit applied and restored by the tdd-implementer if the run lock refuses the session's edit; check: each run exits non-zero with exactly the tests H-4 lists for it red, extracted lines in `proof/mutation-m1.txt` to `proof/mutation-m8.txt`, and after the last restore `git diff origin/main -- plugins/openspec/hooks/guard.mjs | shasum` prints the same sum as before M1, both sums in `proof/mutation-restore.txt` (AC-1, AC-2, AC-3, AC-5, AC-6)
- [x] 1.5 Write H-6 in `docs/openspec-flow.md`; check: `grep -c "adr/guard-bash-crash-fails-closed.md" docs/openspec-flow.md` prints 2 (the sentence and the row), `grep -c "ADR \[guard-bash-crash-fails-closed\]" docs/openspec-flow.md` prints 2 (the same two lines), `grep -n "DEVKIT_BYPASS=1" docs/openspec-flow.md` finds the new sentence and the new row among its hits, and `git diff origin/main -- docs/openspec-flow.md` adds one sentence and one table row and removes nothing (AC-4, AC-5, AC-7)
- [x] 1.6 Check names, descriptions, links and language; check: `python3 scripts/check.py` exits 0
- [x] 1.7 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` green, run by the session under a granted suite slot after the last merge of the base (the evidence gate; run again after any later merge that stales it); its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`, whose command column is this literal command; covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6

## 2. Validation

- [x] 2.1 Check the slug record; check: `test -f docs/adr/guard-bash-crash-fails-closed.md` exits 0, `ls docs/adr/ | grep -c "guard-bash-crash-fails-closed"` prints 1 (no numbered copy on the branch), and `grep -c "docs/adr/guard-bash-crash-fails-closed.md" openspec/changes/guard-failure-blocks-or-opens/decisions.md` prints 1 or more (AC-7)
- [x] 2.2 Check the record; check: `grep -c "^- Status: accepted$" docs/adr/guard-bash-crash-fails-closed.md` prints 1 (drafted as `proposed`, accepted by the owner in the plan approval), `grep -c "Declared limit" docs/adr/guard-bash-crash-fails-closed.md` prints 1 or more, and `grep -c "0004-devkit-per-project.md" docs/adr/guard-bash-crash-fails-closed.md` prints 1 or more (ADR 0004 cited and not amended) (AC-7)
- [x] 2.3 Check the proof folder; check: `grep -rn "/Users/\|/home/" openspec/changes/guard-failure-blocks-or-opens/proof/` prints nothing, and `ls openspec/changes/guard-failure-blocks-or-opens/proof/` lists `red.txt`, `green.txt`, `mutation-m1.txt` to `mutation-m8.txt`, `mutation-restore.txt` and `own-files.txt`
- [x] 2.4 Gate: `openspec validate guard-failure-blocks-or-opens --type change --strict` exits 0 after every plan-file and proof edit; covers AC-7

## Workflow follow-up

- The `train head` row of `evidence.md` (ADR 0046: the change adds an ADR) is the pr-verifier's.
- The ADR was drafted as `proposed` and accepted by the owner in the plan approval.
- Declared limit, accepted by the coordinator: a crash in a session outside devkit that is writing into
  a devkit project is not blocked (exit 1); T10 pins it.
