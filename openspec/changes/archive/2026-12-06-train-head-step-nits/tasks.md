<!-- devkit-stage tasks result=passed attempt=1 commit=241371d8e44db81832f99ec1da9d75b1373763c4 -->
# Tasks

Change: `train-head-step-nits` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [the spec delta](specs/delivery-train/spec.md),
[release.md](release.md)). Plan base: `241371d8`, the branch cut from `origin/main` at `d644faa0` (train 72).
Script: `devkit-lite` (no `design.md`: the how is H-1 to H-7 below).

## How (H-1 to H-7)

Line numbers are those of the plan base; every name below exists there.

- **H-1, the sweep (nit 1, AC-1).** In `runTrainHead` (`plugins/openspec/hooks/train-head.mjs`, about
  line 196) the call `sweepHeads(root, env)` moves from after the fetch to right after `applies`, before
  the dirty check. The dirty refusal and the fetch refusal become `answer(3, 'error', { error, swept })`,
  so their JSON is `{ version: 1, result: 'error', error, swept }`; every other refusal (usage, no
  project, `applies`' own) keeps its shape and sweeps nothing, as today. The report's `swept` is the same
  list.
- **H-2, the join (nit 2, AC-2).** In `onHead` (about line 167) the join's three outcomes are held, not
  answered: a `JoinError` keeps its message, a conflicted entry keeps its `classifyJoin` answer. Right
  after `joinHead` returns or throws, the existing `await new Promise((resolve) => { setImmediate(resolve); })`
  runs (it moves up from after `numberedAt`), then `if (signals.received) return interrupted();`, and
  only then the held error (exit 3) or conflict (exit 2) is answered, or `head` and `numbered` are read
  and the command runs. The worktree is still dropped by `runTrainHead`'s `finally`.
- **H-3, the prune (nit 3, AC-3).** The line `git(root, env, 'worktree', 'prune');` in the `finally` of
  `runTrainHead` (about line 217) is deleted; `dropHead(root, env, report.worktree)` (remove `--force`,
  then the folder) stays the run's whole cleanup. No other `prune` exists in the file.
- **H-4, the red row (nit 4, AC-4).** In `plugins/openspec/hooks/deliver-check.mjs`, a new function
  `openspecOnlySince(root, ranOn, head, id)` beside `mergedSince` (about line 817): false without
  `ranOn` or `head`, or when either recorded sha does not resolve to a commit (the same `gitOk` check as
  `mergedSince`, so "a row whose recorded commits cannot be read is acted on as written" holds for both
  rules); else the paths of `git diff --name-only -z --no-renames <branchHead> <head>` (two operands, a
  form the fake git takes), less `openspec/changes/<id>/evidence.md` and every path under
  `openspec/changes/<id>/proof/`, are not empty and all start `openspec/`. `judgedTrainHead` (about line
  826) gains the parameter `id` (its one caller, `tasksItem`, about line 734, passes its own `id`) and,
  after the `mergedSince` test, returns `{ command, row: 'missing', paths: [], base, adrs, setAside:
  'openspec-only' }` when `openspecOnlySince` holds. The rule applies to a `red` and a `conflict` row
  alike (the canonical requirement's "a row that records a failed run or a conflict"). The evidence
  files are left out because the verifier commits `evidence.md` and `proof/train-head.txt` after the run
  that recorded the row: with them in, every red row would be set aside by its own record (proposal,
  plan decision). Parser edge cases: an empty diff, a diff of the evidence files only, and a deleted
  file under `openspec/` each read as their paths say (empty: kept; evidence only: kept; a deletion
  under `openspec/`: counts as an `openspec/` path).
- **H-5, the kill (nit 5, AC-5).** `train-head.mjs` gets `const KILL_GRACE_MS = 10_000;` and reads
  `env.DEVKIT_TRAIN_HEAD_KILL_GRACE_MS` when it is only digits (any other value, or none, is the
  constant), so H18 runs with a grace of 200 ms. In `runDeclared` (about line 118), `signals.stop` sends
  `SIGTERM` to `-child.pid` as today and, on its first call only, starts a timer of the grace that sends
  `SIGKILL` to `-child.pid` (an `ESRCH` is ignored, as for `SIGTERM`); the `close` handler clears the
  timer. `runDeclared` reads the grace from the `env` it already gets (the step's, before `cleanOf`).
- **H-6, a stray signal (nit 6, AC-6).** `runDeclared` resolves `{ exit, signal, tail }`, `signal` the
  second argument of `close`. In `onHead`, after `if (signals.received) return interrupted();` and
  `report.exit = run.exit;` (null), a `run.signal` answers `end(3, 'error', { error })` with the error
  ``the command was ended by <signal>, a signal the step did not receive``; otherwise exit 0 is `passed` and any
  other exit `failed`, as today. The file's header comment (lines 8 to 10) keeps its exit list, which
  already reads "3 error".
- **H-7, the escaped pipe (nit 7, AC-7).** `tableRows` (`deliver-check.mjs`, about line 851) splits a
  row on a `|` not preceded by `\`, then replaces each `\|` of a cell by `|`; the leading `|` is removed
  as today and the trailing one only when it is not escaped. Unterminated input: a row ending `\|` has
  no closing pipe, so its last cell ends `|` (`pass: x |` still reads `pass`); a lone `\` not before a
  `|` stays as written. The three readers of `tableRows` (gate rows, about line 730; `trainHeadRow`,
  about line 804; criterion rows, about line 949) all read the unescaped cells; no test holds a `\|`
  inside an evidence cell today (grep of `plugins/openspec/hooks/*.test.mjs` for `\\|`: only regex
  sources in `deliver-check-cli.test.mjs`, `delivery-train-depart.test.mjs` and `git-fake.test.mjs`).
- **Docs.** `docs/openspec-flow.md`, "The delivery train" section: in the step paragraph (line 714) the
  exit 3 list adds "a command ended by a signal the step did not receive"; in the row paragraph (line
  716), after "and the step is asked again.", one sentence: "So is one whose branch has changed since
  the run only under `openspec/`, the change's own `evidence.md` and `proof/` files apart." The phrase
  T14 pins, ``a `fail` or `conflict` row is set aside once the branch has merged the base commit the run
  was joined onto``, stays whole.

## Tests

The step's tests run on real git (`realGit(t)`, ADR 0041 decision 5); the delivery checker's on the
fake git. Each test's invariant, layer and suite:

| Test | AC | Invariant | Layer | Suite |
|---|---|---|---|---|
| H8 (uncommitted product files), edited | AC-1 | a dirty refusal is exit 3 naming the files, nothing created; its JSON now holds `swept: []` | `hooks/train-head.mjs` step, real git | `plugins/openspec/hooks/train-head.test.mjs` |
| H15 new: `train-head-gate H15 a run refused by the dirty check or the fetch still sweeps a dead run's worktree` | AC-1 | a refused run removes a dead run's worktree and lists it in `swept` | same | same |
| H16 new: `train-head-gate H16 a signal during a join that conflicts, errs or cannot add its worktree ends the run interrupted` | AC-2 | every end after a recorded signal is `interrupted`, 128 + n, nothing left | same | same |
| H17 new: `train-head-gate H17 the cleanup keeps another run's registered worktree whose folder is gone` | AC-3 | the run removes only its own worktree; no repository-wide prune | same | same |
| H18 new: `train-head-gate H18 a command that traps SIGTERM is killed after the grace period` | AC-5 | a stop ends the command's process group, by `SIGKILL` after the grace | same | same |
| H19 new: `train-head-gate H19 a command ended by a signal the step did not receive is an error naming the signal` | AC-6 | `failed` is only a command's own non-zero exit | same | same |
| new: `train-head-step-nits AC-4 T1 a failing row is set aside when the branch changed only openspec/ since the run` | AC-4 | a failing row is outgrown by a fix confined to `openspec/` | `deliver-check.mjs` item 1, fake git | `plugins/openspec/hooks/train-head-gate.test.mjs` |
| new: `train-head-step-nits AC-4 T2 a failing row is read as written when the branch also changed a path outside openspec/` | AC-4 | a product change does not set a row aside | same | same |
| new: `train-head-step-nits AC-4 T3 a failing row is read as written when nothing but the run's own evidence changed` | AC-4 | the record of the run never sets its own row aside | same | same |
| new: `train-head-step-nits AC-7 T14 a train head row whose summary holds an escaped pipe reads by its last cell` | AC-7 | a `\|` stays in its cell | `deliver-check.mjs` `trainHeadRow`, no git | same |

Existing tests that pin what changes, by grep of both files: H8's first case pins the dirty refusal's
whole JSON (`deepEqual` with `{ version: 1, result: 'error', error }`), edited by 1.1; H4 pins the
passing report's every field with `swept: []`, unchanged; H11's error case compares the `--output` file
with the JSON whatever its fields, unchanged; the T8 cases pinning `setAside: 'merged-base'` (lines 312
to 335) and T9's `ITEM('missing', [], { setAside: 'merged-base' })` (line 369) keep passing, since the
`merged-base` test runs first and every kept case of T8 (lines 323 to 335) has a diff outside
`openspec/`, no diff, or an unresolvable sha; T14's flow page regexes (lines 718 to 735) keep matching
the two edited paragraphs. No test pins `git worktree prune` or a `failed` answer for a command a
signal ended (H5 and H11 pin `failed` for exits 1 and 3).

## Estimate and risks

Estimate: 3 / 5 / 8 hours (optimistic / likely / pessimistic), of which about 1.5 hours are the gates on
the Avell.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H15 to H19 and the H8 edit, red | 1.5 | Testing | MEDIUM: signal timing |
| H-1, H-2, H-3, H-5, H-6 in `train-head.mjs` | 1.0 | Core | LOW |
| AC-4 and AC-7 T cases, red | 0.75 | Testing | LOW |
| H-4, H-7 in `deliver-check.mjs` | 0.75 | Core | LOW |
| Flow page sentences | 0.25 | Documentation | LOW |
| Gates 1.8 and 2.6 | 1.0 | Testing | MEDIUM: suite time |

- H16 or H18 flaky on a loaded machine (MEDIUM × MEDIUM): the signal reaches the step through a
  `post-checkout` hook as H13 does, and H18 waits with `until` and a 30-second bound, as H9 does; the
  trap script ends by itself after two minutes, as `wait.mjs` does.
- A loop commit under `openspec/` other than the evidence between a red row and its fix sets the row
  aside (LOW × LOW): the cost is one more step run, never a lost failure, since the new run records
  the red row again on the new head.
- `dropHead`'s remove fails while its folder removal succeeds, leaving a registration the prune used to
  drop (LOW × LOW): both fail together on an unreadable folder (H11's locked folder), where the step
  already answers an error.

Assumptions: the verifier commits `evidence.md` and `proof/` after the step's run
(`plugins/core/agents/pr-verifier.md`, "A commit of `evidence.md`"); the fake git takes `diff
--name-only -z --no-renames <a> <b>` (`scripts/git-fake.mjs`, `cmdDiff`, two operands).

## 1. The step: sweep, join, cleanup, kill and a stray signal

- [x] 1.1 Red: in `plugins/openspec/hooks/train-head.test.mjs` add H15 to H19 of the table above and add
  `swept: []` to H8's first `deepEqual`. H15: a dead run's worktree left as H10 leaves one (a
  `devkit-train-head-` folder whose `owner.pid` names an ended process), then once with uncommitted
  `src/` files and once with an unreachable origin: exit 3, `error`, `swept` equal to that worktree, its
  folder gone. H16: the `SIGNAL_THE_STEP` hook with a conflicting `shared.txt`, with a refused
  `release.md`, and with `exit 1` appended to the hook: each `[143, 'interrupted', 'SIGTERM']`, nothing
  left. H17: a registered worktree in a `devkit-train-head-` folder owned by the live test process,
  whose `head` folder is then removed, is still in `git worktree list --porcelain` after a passing
  step. H18: a fixture `trap.mjs` (passed in `files`) that sets an empty `SIGTERM` handler and writes
  its pid like `wait.mjs`, the command `node trap.mjs; true`, `DEVKIT_TRAIN_HEAD_KILL_GRACE_MS=200`,
  the step sent `SIGTERM`: `[143, 'interrupted', 'SIGTERM', true]` within 30 seconds, the pid gone,
  nothing left. H19: the commands `kill -KILL $$` and `kill -TERM $$`: `[3, 'error', null]` for code,
  result and `exit`, `error` naming the signal, nothing left. Check (expected red, no gate): `env
  TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head.test.mjs`
  saved as `openspec/changes/train-head-step-nits/proof/red-1.txt` fails exactly H8's dirty case and
  H15 to H19, and passes every other test of the file.
- [x] 1.2 H-1 in `runTrainHead` of `plugins/openspec/hooks/train-head.mjs` (AC-1). Check: H15 and H8
  pass in the run of 1.1's command.
- [x] 1.3 H-2 in `onHead` (AC-2). Check: H16, H13 and H11's interrupted case pass in the same run.
- [x] 1.4 H-3, the prune line deleted (AC-3). Check: H17, H10 and H4 pass in the same run; `grep -n
  "'prune'" plugins/openspec/hooks/train-head.mjs` prints nothing.
- [x] 1.5 H-5, `KILL_GRACE_MS` and its override in `runDeclared` (AC-5). Check: H18 and H9 pass in the
  same run.
- [x] 1.6 H-6 in `runDeclared` and `onHead` (AC-6). Check: H19, H5 and H11 pass in the same run.
- [x] 1.7 The scope holds. Check: `git diff --name-only origin/main` and `git status --short` list no
  file outside `plugins/openspec/hooks/train-head.mjs`, `plugins/openspec/hooks/train-head.test.mjs`
  and `openspec/changes/train-head-step-nits/`.
- [x] 1.8 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct && python3 scripts/check.py` green, output saved as `openspec/changes/train-head-step-nits/proof/gate-1.txt`; covers AC-1, AC-2, AC-3, AC-5 and AC-6.

## 2. The delivery checker: the red row and the escaped pipe

- [x] 2.1 Red: in `plugins/openspec/hooks/train-head-gate.test.mjs` add the four T cases of the table
  above. AC-4 T1 to T3 build on `branched` and `adding` (the record `docs/adr/x.md` at `F`, `B` the
  `origin/main` commit), for both a `fail: pin.test.mjs` and a `` conflict: `src/a.txt` `` row recorded
  `(base B, branch F)` (the `FAILING` list): T1 commits `openspec/specs/demo/spec.md` only and expects
  item 1's `details.trainHead` `{ ...found('missing'), setAside: 'openspec-only' }` with the reason
  `NO_ROW`; T2 commits that file and `src/fix.txt` and expects the row as written; T3 expects the row as
  written with the head at `F`, and after a commit of `openspec/changes/feat/evidence.md` and
  `openspec/changes/feat/proof/train-head.txt` only. AC-7 T14 reads with `trainHeadRow` the rows
  `pass: a \| b`, `` fail: x \| y (base <SHA7>, branch <SHA40>) ``, `` conflict: `src/a.mjs` \| note
  (base <SHA7>, branch <SHA40>) `` and a row ending `pass: x \|` with no closing pipe, expecting `pass`,
  `red` with its `ranOn`, `conflict` with `['src/a.mjs']`, and `pass`. Check (expected red, no gate):
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head-gate.test.mjs`
  saved as `openspec/changes/train-head-step-nits/proof/red-2.txt` fails exactly AC-4 T1 and AC-7 T14,
  and passes every other test of the file, AC-4 T2 and T3 included (they pin today's behaviour).
- [x] 2.2 H-7 in `tableRows` of `plugins/openspec/hooks/deliver-check.mjs` (AC-7). Check: AC-7 T14 and
  every T7 case pass in the run of 2.1's command.
- [x] 2.3 H-4: `openspecOnlySince` and the `id` parameter of `judgedTrainHead` in
  `plugins/openspec/hooks/deliver-check.mjs` (AC-4). Check: AC-4 T1 to T3, every T8 case and T9 pass in
  the same run.
- [x] 2.4 The two sentences of the Docs item of the How in `docs/openspec-flow.md`. Check: the T14 flow
  page cases pass in the same run, and `python3 scripts/check.py` passes.
- [x] 2.5 The plan still validates. Check: `openspec validate train-head-step-nits --type change --strict`
  passes; `git diff --name-only origin/main` and `git status --short` list no file outside those of 1.7,
  `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/train-head-gate.test.mjs` and
  `docs/openspec-flow.md`.
- [x] 2.6 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files && python3 scripts/check.py` green, output saved as `openspec/changes/train-head-step-nits/proof/gate-2.txt`; covers AC-1 to AC-7.

## Workflow follow-up

- `scripts/test-map.json` needs no edit: no script or test is added or moved, and its `files` and
  `direct` entries for `train-head.mjs` and `deliver-check.mjs` already list both test files.
- A later merge of the base that touches any file of 2.5's list runs 2.6 again on the merged head, and
  1.8 when it touches `train-head.mjs` or `train-head.test.mjs`.
- The pr-verifier writes `evidence.md`: each selective gate part (`--own-files --direct` of 1.8,
  `--own-files` of 2.6) is its own `pass` row with its `selected` lines and `suite:` line. This change
  adds no decision record, so no `train head` row is owed.
- The delivery reads `release.md` (`devkit-openspec: patch`): the version, the `CHANGELOG.md` entry and
  the pins are written at the merge; no task bumps them. The train runs the whole suite on real git.
