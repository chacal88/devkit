<!-- devkit-stage design result=passed attempt=4 commit=d2c327f5796089bfe5bcca36758210313f54d26a -->
# Design

Change: `suite-lock-in-runner` · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) with AC-1 to AC-8 and the absorbed lines
`test-run-nested-slot` and `suite-slot-nits`, [decisions.md](decisions.md), ADR [suite-lock-in-runner]
(`docs/adr/suite-lock-in-runner.md`, proposed, as amended on 2026-12-13), [tasks.md](tasks.md),
[release.md](release.md)). Plan base: `d0cfa26e` (`origin/main` `9e941496`, train 136). D-n are the
decisions, L-n the ledger's unit tests, P-n the `test-run` process tests, S-n the runner's process
tests, E-n the edits of existing tests, R-n the real runs, G-n the greps. Every edit is named by
function, key and test name; no line number is a claim.

Revised after readiness round 1 (`readiness.md`, NEEDS-REVISION), with the coordinator's decisions: no
environment variable is handed down, a caller is found by the process tree (D-4); the runner is the
train's when `DEVKIT_TRAIN_REPORT_DIR` is set (D-6); three ordering real runs (R-8 to R-10); G-5 worded
for the hits that reach the slot step; a ledger that cannot be used fails the run (D-6).

Revised after readiness round 2: a checkout with no `plugins/openspec/hooks/deliver-check.mjs` has no
ledger module and takes no slot (D-5, D-6 step 0), so the test `selective-tests-by-map-2 AC-8 T-25` and
the departure test `train-failure-record AC-10` stay unedited (E-8 dropped); a whole run drops every
gate of its ancestors (D-3, D-4); a `releaseSlots` error at the end warns and keeps the exit code (D-6
step 7); R-8's holder sleeps 40 s; R-11 holds an ancestor's suite and an ancestor's gate together.

Revised after review round 1 (`review.md`, verdicts at `e3477b1d`, the code fixed at `d2c327f5`): the
rule's scope is the runs that take a slot (D-1, Scope; spec-reviewer F2); both callers take and give
back their slot through the new export `test-slots.mjs#slotHold` (D-4, D-6, D-8; architecture-reviewer
F1); the train head check is a caller whose behaviour changes, its holder name `head` accepted (D-6,
Callers; architecture-reviewer F2); `ancestorPids` reads `ps` with a 2 s timeout (D-4); S-12 and S-13
prove an `--own-files` selection's gate slot and a direct start's 2 gates (Test table); the window
after a dropped gate, the order of a whole suite queued behind another and the `suite:` line's seconds
are stated (D-1, D-3, D-6).

## Context

See proposal.md, Why. The code at the plan base:

- `plugins/openspec/hooks/test-slots.mjs`: the ledger `test-slots.json` (shape `{ version: 1, suite,
  trainWaiting, gates }`), `emptyLedger`, `rawLedger`, `liveOnly`, `readSlots`, `tryTakeSlot`,
  `releaseSlots`, `waitForSlot` (one wait line, then `SLOT_STEP_MS` = 15 s between rounds). Its header
  says `test-run` is its only caller. `tryTakeSlot` lets a gate start beside a change's whole suite.
  `underLock` throws `test-slots: the ledger lock <lock> is held` after `SLOTS_LOCK.waitMs` (5 s), and
  `mkdirSync` or `writeFileSync` throw when the state folder cannot be written.
- `plugins/openspec/hooks/roadmap-loop.mjs#testRunCmd`: takes a slot when typed or when a run is
  conducted, calls `rootOf(ctx.cwd)` twice (for `owner` and for `start`), handles SIGINT and SIGTERM
  and not SIGHUP, and refuses an empty `--change` with `!typed && !opts.flag['--train'] && !change`.
  A session calls the installed pack's copy (`<pack>/hooks/roadmap-loop.mjs test-run`), which is
  older than this change.
- `scripts/test-suite.mjs#main`: selection (`selectOwn`, which alone loads `deliver-check.mjs` from
  `join(root, 'plugins/openspec/hooks/deliver-check.mjs')` and `guard.mjs` beside its real path), then
  `chosen`, `order`, `makeRunRoot` (an exit 2 with no `await` before it, which the test
  `suite-tmpdir-symlink` in-process call of `suiteScript.main` relies on), the selection lines, the
  signal handlers, `runPool`, the `finally`. `runFile` deletes `USER_SETTING_VARIABLES` (with
  `DEVKIT_STATE_DIR`) and `DEVKIT_TRAIN_REPORT_DIR` from each test file's environment. Exit 130 after
  SIGINT, 143 after SIGTERM; SIGHUP is not handled.
- The delivery train's suite runs (`plugins/openspec/hooks/train-loop.mjs#runSuite`, `sh -c` of
  `delivery.train` with `DEVKIT_BRANCH` and `GITHUB_HEAD_REF` removed by `cleanOf`) are three: the
  bisection builds' runs, the base check of a bare build and the departure's own run; each passes a
  report folder, so each run sees `DEVKIT_TRAIN_REPORT_DIR` (checked in the worktree and in the
  installed 0.70.12 and 0.72.3 copies). The builds are detached worktrees (`git worktree add
  --detach`), not `train/<n>` branches, and a lone `/devkit train` departs without `test-run`.
- Readers of the ledger elsewhere: `plugins/openspec/hooks/run-file.mjs#trainAtWorkOf` reads only
  `suite.owner === '@train'` and `trainWaiting`; nothing else reads it.
- Output readers: `plugins/openspec/hooks/train-head.mjs` keeps only lines matching
  `KEPT_LINE = /^(?:selected|pass|suite:|FAIL|LEFT)/`; `plugins/openspec/hooks/train-loop.mjs#tailOf`
  keeps the last `FAILURE_LINES` lines but `pass` lines. Every line this change prints starts with
  `devkit-test:` and goes to stderr before the first `start` line, so neither reads it as a result.
  `train-head.mjs` runs `delivery.train_head` in a detached worktree `<scratch>/head` (D-6, Callers).

The record's scope, quoted from ADR [suite-lock-in-runner], Amends: "Its sentence 'On one machine at
most one whole-suite run is in flight at a time, and the train's run goes first' now holds for every
run that takes a slot of the machine's ledger: every run of the runner that starts a test file,
conducted or not, typed through `test-run` or started directly, and every call of `test-run` that
takes one (decision 2 below). Among those runs it gains a second rule: a whole suite and a gate are
never in flight together on one machine". Its side on ADR 0037:
"This record does not take that alternative up: two gates still run beside each other." This design
stays on that side: two gates still run together (D-1), and only a whole suite excludes a gate.

## Goals / Non-Goals

Goals: AC-1 to AC-8 with one ledger rule shared by `test-run` and the runner, and one rule for a run
under its caller's slot, both in `test-slots.mjs`, working under an installed `test-run` older than
this change. Non-goals (beyond proposal.md): no new module, no new option, setting or environment
variable, no ledger `version` change, no change to the text of the four wait lines that exist today,
no change to `SLOT_STEP_MS`, `SLOT_MAX_AGE_MS`, `SLOTS_LOCK` or `DEFAULT_GATES`.

## Decisions

### D-1 The ledger's rule (`test-slots.mjs#tryTakeSlot`)

ADR [suite-lock-in-runner] decision 2. Each round, under the lock, on the live ledger, in this order
(`pid` the asker's; an entry of the asker's own pid never holds it back). The first cause that holds
gives the line, so when two hold the earlier wins (R-9):

- **A gate**: (1) a waiting train or a running `@train` suite: `devkit-test: waiting for the train's
  suite` (unchanged); (2) a running suite of any owner, the gate's own folder included (only a suite of the asker's own pid is exempt): `devkit-test: waiting for a whole-suite slot
  (<suite.owner>)` (the existing text, new for a gate); (3) a `suiteWaiting` entry: the same line with
  `<suiteWaiting.owner>`; (4) the gate cap: `devkit-test: waiting for a gate slot (<n> of <gates> in
  flight)` (unchanged); (5) else it takes a gate entry.
- **The train's suite** (`owner === '@train'`): unchanged. It reads no `suiteWaiting`, so it is
  admitted before a waiting change's whole suite (AC-3, R-8).
- **A change's whole suite**: (1) a running suite: unchanged lines; (2) a waiting train: the train's
  line (unchanged); (3) a `suiteWaiting` entry of another pid: `devkit-test: waiting for a whole-suite
  slot (<suiteWaiting.owner>)`, the entry kept; (4) one or more gates: it writes `suiteWaiting = { owner,
  pid, clone, at }` (rewritten each round, as `trainWaiting` is) and waits with the new line W-5
  `devkit-test: the whole suite waits for <n> test runs to end (<owner>, <owner>...)`, the gates'
  owners in the ledger's order joined by `, `; (5) else it takes `suite` and clears its own
  `suiteWaiting`.

W-5 is the only new wait line. Two gates still run together; a third waits for the cap (ADR 0037's
rejected global lock stays rejected).

A change's whole suite that waits behind another running whole suite (its step (1)) records no
`suiteWaiting`: the round returns before the write, so when that suite ends a gate whose round comes
first may start before it. Only a whole suite that waits for gates (step (4)) holds new gates back.

**Scope.** The rule binds the runs that ask the ledger, the runs that take a slot: every run of
`scripts/test-suite.mjs` that starts a test file in a checkout holding `deliver-check.mjs` (D-5, D-6),
however it is started, and every call of `testRunCmd` whose `slotted` is true (`typed ||
conducted.length > 0`: a typed call, or any call on a clone where a run is conducted). A `--change` or
`--train` call on a clone with no conducted run is not `slotted`, as before this change: it records
nothing and its command starts at once (the scenario "A change's or the train's call outside a run",
test `suite-slot-outside-a-run AC-4 T-4`); its command meets the rule only when it is the runner,
which then finds no ancestor's entry and takes its own slot as a direct start does (S-1). No call is
newly slotted. The added requirement's two scenarios are proved by `suite-slot-outside-a-run AC-4 T-4`
(another command outside a run) and S-1 (the runner started directly). The spec delta's requirements "One whole suite at a time on a machine, the train's first", "A
whole suite and a gate never run together" and "No test run starts while the train's suite runs or
waits" say so, and the added requirement "The test runs that take a slot of the machine" names those
runs (ADR [suite-lock-in-runner] decision 2, as revised after review round 1).

### D-2 The waiting entry

`suiteWaiting: { owner, pid, clone, at } | null` beside `trainWaiting`, with an owner (the gate's line
names it). `emptyLedger` gains `suiteWaiting: null`; `rawLedger` reads it with `entryOf(parsed.suiteWaiting,
true)`; `liveOnly` judges it as every entry (a dead pid or an `at` older than `SLOT_MAX_AGE_MS` holds
nothing; requirement "A test slot taken more than two hours ago holds no slot" already says so for
every recorded slot); `releaseSlots` removes it by pid. The `version` stays 1: a reader without the key
reads `entryOf(undefined)` as null. `trainAtWorkOf` (`run-file.mjs`) is not edited: a change's waiting
suite is no train work (L-9).

### D-3 Dropping the callers' gates (`callers`)

`tryTakeSlot` and `waitForSlot` take an optional `callers` (an array of pids, default empty), passed by
`waitForSlot` on every round. For `kind === 'suite'` with `callers`, the round first removes every gate
entry whose pid is in `callers` from the live ledger and writes the ledger without them, then decides
as D-1, on every outcome (taken or waiting). A gate ask ignores `callers`. Every gate is dropped, not
one: under two nested old gates, a run that dropped one would wait for the other, its own ancestor, up
to the two-hour bound. ADR [suite-lock-in-runner] decision 3, the only entries a run removes for
another pid (AC-4, AC-5).

**The window after the inner run.** A dropped gate is not recorded again when the inner whole run
ends: the rest of the caller's command, or the outer runner's remaining files when one of its test
files started the whole run, holds no entry, and another whole suite may start beside it until the
caller ends. Recording the gates again would make the inner run take a gate for another pid at its
end, under the gate cap and a waiting whole suite, and wait for it; the window is left as it is and
stated in the ADR's Consequences.

### D-4 The caller is found by the process tree (`ancestorPids`, `callerPlan`)

ADR [suite-lock-in-runner] decision 3 as amended: a ledger entry whose pid is an ancestor of the run's
own process is its caller's slot. No environment variable is handed down, so an installed `test-run`
older than this change is a caller too. Three new exports of `test-slots.mjs`: `ancestorPids` and
`callerPlan`, which the third, `slotHold`, composes once for `testRunCmd` and for the runner (AC-4,
AC-7):

- `ancestorPids({ pid = process.pid, read })`: runs `ps -A -o pid=,ppid=` once (`execFileSync`, no
  shell, a `timeout` of 2 s since review round 1; the same option set on Linux and macOS) through `read`, parses each line into pid and parent
  pid, and walks from `pid`'s parent up, returning the `Set` of ancestor pids greater than 1 (`pid`
  itself excluded, a loop stopped). A read that throws or prints no line for `pid` gives an empty set:
  no caller is known and the run takes its own slot (ADR Consequences).
- `callerPlan({ ledger, ancestors, kind })`, pure, `ledger` a `readSlots` result, `kind` `'suite'` or
  `'gate'`: a `suite` entry whose pid is in `ancestors` gives `{ under: <pid>, drop: [] }` for both
  kinds; else a gate entry whose pid is in `ancestors` gives `{ under: <pid>, drop: [] }` for a gate
  and `{ under: null, drop: [<every ancestor's gate pid>] }` for a whole suite (drop and take, D-3);
  else (no such entry, only a `trainWaiting` or `suiteWaiting` of an ancestor) `{ under: null, drop: [] }`.
  The `drop` of the first two outcomes is `[]`. An ancestor's suite wins over an ancestor's gate, which
  an installed `test-run` older than this change can record beside it (R-11).
- `slotHold({ kind, pid, env })`, added after review round 1 (architecture-reviewer F1: the two callers
  each composed the same steps, so a change of the protocol had to be made twice): `take({ who, gates,
  sleep })` reads `callerPlan` on `readSlots({ env })` and `ancestorPids({ pid })`; with `plan.under` it
  returns at once; else it reads `who()` → `{ owner, clone }`, marks the hold as asked and awaits
  `waitForSlot({ owner, kind, clone, pid, gates, callers: plan.drop, env, sleep })`. `give()` calls
  `releaseSlots({ pid, env })` once, only when the hold asked, and may be called while `take` waits (a
  signal). A caller passes only what is its own: the owner and clone (`who`), the gate cap and `sleep`.

`under` means: take no slot, wait for nothing, give nothing back. Otherwise the run takes its own
slot with `callers: drop`. A test file of a run is a descendant of its runner, so a runner it starts
finds the outer runner's entry, or the entry of the outer runner's own caller, up the tree.

**Consequence for the tests.** A test that holds a slot for a run it starts must hold it with a pid
that is not that run's ancestor: the test file's own `process.pid` is one, so a held slot is a sibling
process (a `holder()` helper that spawns `node -e "setInterval(() => {}, 1 << 30)"`, writes its entry,
and kills it when the test ends) or a holding `test-run` (`calls`/`holding` of test-slots.test.mjs).

### D-5 The runner loads the ledger beside `deliver-check.mjs`

The runner imports `deliver-check.mjs` from `join(root, 'plugins/openspec/hooks/deliver-check.mjs')`, as
`selectOwn` does, and `test-slots.mjs`, `run-file.mjs` (`DEFAULT_GATES`) and `change-loop.mjs`
(`mainRoot`) from the folder of `realpathSync` of that path, as `selectOwn` already loads `guard.mjs`
(one new local function `hookModules(root)`, which `selectOwn` uses too; Node's module cache makes the
second import free). Rejected: `join(root, 'plugins/openspec/hooks/test-slots.mjs')`. Every fixture tree
of `test-suite.test.mjs` and `git-fake.test.mjs` would need a second tracked link, and
`scripts/test-suite.mjs#mapProblems` refuses a tracked file under a suite folder that the tree's map
does not cover, so every fixture map (`eMap` and the others) would change. The fixture trees that run
the runner link `deliver-check.mjs` (`test-suite.test.mjs#tree` by default, `git-fake.test.mjs#runnerTree`),
except two, which have none: the `tree(..., { link: false })` of the test `selective-tests-by-map-2 AC-8
T-25 a whole run of a tree with a broken map and no deliver-check.mjs runs every file as before`, and
the project of `train-failure-record AC-10` (`delivery-train-depart-failures.test.mjs`), which copies only
the three runner scripts.

**A checkout with no ledger module.** When `join(root, 'plugins/openspec/hooks/deliver-check.mjs')` does
not exist, the runner has no ledger module: it skips the slot step whole (no import, no `ps`, no
ledger read or write), prints nothing about a slot, and runs as before this change. Those two tests
keep their invariant and are not edited; S-8 asserts the skip. A checkout of this repository always
holds the file.

### D-6 The runner's slot step (`scripts/test-suite.mjs#main`)

After `makeRunRoot` and the selection lines, before `runPool`, inside the `try` whose `finally`
removes the run root (so no `await` comes before an exit 2 of `makeRunRoot`):

0. No `plugins/openspec/hooks/deliver-check.mjs` under `root` (`existsSync`): skip steps 2 to 7 (D-5).
1. A run that starts no file never gets here: `selected no test file`, a usage error, a refused import
   or map, and a run root that fits nowhere return first and take no slot (unchanged order; R-10).
2. `whole` = `selection?.kind === 'whole'`, or no `--own-files` and no named file. `kind` = `whole ?
   'suite' : 'gate'`.
3. `owner` = `'@train'` when `process.env.DEVKIT_TRAIN_REPORT_DIR` is set and not empty (every suite run
   of `train-loop.mjs#runSuite`, detached builds included) or when
   `deliver.TRAIN_BRANCH.test(deliver.currentBranch(root, process.env))`; else `basename(root)`.
   `clone` = `realpathSync(changeLoop.mainRoot(root))`.
4. `machineSlot(root, kind)` makes `slots.slotHold({ kind, pid: process.pid })` (D-4), and the step
   awaits its `take({ who, gates: runFile.DEFAULT_GATES, sleep })`, `who` giving step 3's owner and
   clone (read only when the run asks for its own slot): with `plan.under`, no wait; otherwise
   `waitForSlot` with `callers: plan.drop`, whose default `log` (stderr) prints the one wait line.
5. **A ledger that cannot be used.** An error thrown by step 4 that is not the abort of step 6 (the
   lock held past `SLOTS_LOCK.waitMs`, a state folder that cannot be made or written) ends the run
   before any test file: the runner prints one line on stderr,
   `devkit-test: the test-slot ledger cannot be used: <the error's first line>`, tries the hold's
   `give` (an error there is ignored; the hold is no longer asked, so step 7's `give` releases nothing and
   prints no second line), removes the run root and exits 1 (ADR decision 4; S-11).
6. Signals: the handlers are installed before step 4 (moved up from where they are today), for SIGINT,
   SIGTERM and now SIGHUP. `interrupt` also aborts an `AbortController` whose signal the step's `sleep`
   (`setTimeout` of `node:timers/promises` with `{ signal }`) is given, so a wait ends at once; the
   abort's rejection is caught, no file starts, and the run takes the interrupted path. SIGHUP stops
   running files as SIGTERM does (`killGroup(child, 'SIGTERM')`).
7. The `finally` also calls the hold's `give`, which releases (`releaseSlots({ pid: process.pid })`)
   only when the run asked for its own slot, whether it was taken or only waited for (it removes the runner's `suite`, gate, `trainWaiting` and
   `suiteWaiting`, and nothing of another pid). An error it throws (the lock held past
   `SLOTS_LOCK.waitMs`, a folder that cannot be written) prints one line on stderr,
   `devkit-test: the test slot could not be given back: <the error's first line>`, and the run keeps
   the exit code and the summary it had; the entry left is dropped once the runner's pid is gone.
8. Interrupted: the line `interrupted; still running: <files>` as today (an empty list after a wait),
   exit 130 after SIGINT, 143 after SIGTERM, 129 after SIGHUP (the header's exit-code sentence names
   the third and the exit 1 of step 5).

The `suite:` line's seconds count from the end of the slot step (`startedAt` is set once `take`
returns), so they leave the wait out and keep measuring the files' run.

The runner counts `DEFAULT_GATES` (2) even in a conducted clone; a call through `test-run` keeps that
run's caps, since the runner runs under it (ADR [suite-lock-in-runner] decision 1). `options.realGit`
stays `selection?.train === true`. `runFile` is not edited: no variable is handed to test files, and it
already deletes `DEVKIT_TRAIN_REPORT_DIR`, so a test file's runner is not read as the train's.

**Callers that run the runner without an edit.** The train head check (`plugins/openspec/hooks/train-head.mjs`,
ADR 0046) runs `delivery.train_head`, here `node scripts/test-suite.mjs --own-files`, through `sh -c`
in the detached worktree `<scratch>/head`: the runner there takes a gate slot, or the whole-suite slot
when its selection is the whole suite, under the holder name `head` (`basename(root)`: no report
folder, no `train/<n>` branch), and may wait; its wait line goes to stderr, which `KEPT_LINE` does not
keep in the `--output` file, and reaches the report's `tail` only when it is among the last lines.
Accepted, with no edit of `train-head.mjs` (architecture-reviewer F2): the check must not overlap a
whole suite either, `head` names the step that holds the slot, a name of the change would need a
variable handed down (a non-goal) or an edit of `train-head.mjs` outside the eleven files, and the
wait adds no exit code and no result line. The other callers are proposal.md's (Impact).

### D-7 (removed in attempt 2: no hand-down to test files)

### D-8 `test-run` (`roadmap-loop.mjs#testRunCmd`), with the nits of `suite-slot-nits`

- `const start = rootOf(ctx.cwd)` moves above `owner`, and `owner` reads `basename(start)` (one call).
- The empty-change part of the usage check reads `change === ''` (the same set of calls: `--change`
  with no value is refused by `parseOpts`).
- When `slotted`: `slot.take({ who, gates: caps?.gates ?? DEFAULT_GATES, sleep: ctx.slotSleep })` of
  `slot = slotHold({ kind, pid, env: ctx.env })` (D-4), `who` giving the call's `owner` and
  `realpathSync(mainRoot(start))`. Under an ancestor's slot it waits for nothing and `give` gives
  nothing back; else it waits with `callers: plan.drop`. `give` (`slot.give()`) releases only when the
  call asked for its own slot. The child's environment is unchanged.
- `handlers` gain `SIGHUP: onSignal('SIGHUP')`: it gives the slot back, sends SIGHUP to the command's
  process group (`process.kill(-child.pid, signal)`, as for the other two) and exits 129
  (`SIGNALS.SIGHUP` is already 1).
- The comment above `testRunCmd` says the call runs under a slot of an ancestor process, and handles
  SIGHUP.

### D-9 The tests that start real runs get their own state folder

The runner deletes `DEVKIT_STATE_DIR` from a test file's environment, so a test that starts the runner
or `test-run` and sets no state folder now takes a slot of the user's real ledger through `HOME`.
Every such start gets a state folder of its own:

- `test-suite.test.mjs`: `start` takes `{ state = tmpFolder('devkit-suite-state-') }`, passes
  `DEVKIT_STATE_DIR: state` before the caller's `env` (a test may pass its own) and returns `state`;
  `reportRun` goes through `start`. `tree` is unchanged (D-5). A tree that holds
  `openspec/changes/.keep` is made where a test runs `test-run` in it.
- `git-fake.test.mjs#runRunner`: `DEVKIT_STATE_DIR: tmpFolder('devkit-gitfake-state-')` before the
  caller's `env`; `RUNNER_ENV` unchanged.
- `delivery-train-depart-failures.test.mjs`, test `train-failure-record AC-10`: not edited. Its project
  holds no `deliver-check.mjs`, so its runner takes no slot (D-5).
- `test-slots.test.mjs#clone` already gives each world its own `DEVKIT_STATE_DIR`.

### D-10 The test map (`scripts/test-map.json`)

No file is added or moved. `files["plugins/openspec/hooks/test-slots.mjs"]` gains
`plugins/openspec/hooks/git-fake.test.mjs` and `plugins/openspec/hooks/test-suite.test.mjs` (their runner
runs load the module; 3 entries become 5, sorted). `delivery-train-depart-failures.test.mjs` is not
added: its runner takes no slot (D-5). Its `direct` entry (`test-slots.test.mjs`) is unchanged. The entries of `run-file.mjs` and
`change-loop.mjs` are not edited (readiness's optional item, left): `mapProblems` would accept the link,
but the runner loads both beside `deliver-check.mjs` as it loads `guard.mjs`, whose entry does not list
`test-suite.test.mjs` either, and adding it would select that file for every future change of those two
modules.

### D-11 The documents (AC-6, AC-7, AC-8)

- `CONTRIBUTING.md`, the paragraph that names `test-run --kind suite -- node scripts/test-suite.mjs`
  (it follows the paragraph that starts "`scripts/test-suite.mjs` runs every", which the test
  `suite-speed AC-8` reads and which is not edited): the sentence "A plain `node scripts/test-suite.mjs`
  takes no slot." becomes: the runner takes the slot itself (the whole-suite slot for a whole run, a
  gate slot for a selective run, 2 gates when started directly), so a whole run and a selective run
  never overlap on the machine, and a run whose slot is taken prints one `devkit-test:` line naming the
  holder and waits; run the whole suite as a background command of the tool. The sentence "Never run a
  `test-run` inside another `test-run`'s command: ..." becomes: a `test-run`, or the runner, started
  inside another `test-run`'s command runs under the outer slot (a whole suite under a gate drops that
  gate and takes the whole-suite slot). The `suite-slot-nits` sentence that asks to say gates and
  plain runs start beside a whole suite is left out (requirements.md, Absorbed roadmap lines). Since
  review round 1 (code-quality-reviewer F4) the paragraph opens with the runner, which takes the slot
  itself, and keeps `test-run --kind suite|gate -- <command>` for other commands.
- `docs/openspec-flow.md`, paragraph "The test capacity": "and a test command run without `test-run`
  (a plain `node scripts/test-suite.mjs` among them) takes no slot at all" becomes "and a test command
  run without `test-run` takes no slot, except this repository's runner, `scripts/test-suite.mjs`, which
  takes its own slot of the same ledger (2 gate slots when started directly, `@train` in a departure),
  so a whole run and a selective run never overlap on the machine"; "one whole suite runs at a time on
  the machine, the delivery train's first" gains "and never beside a gate"; one sentence says a call
  started inside another's command runs under its slot, found by the process tree.
- `plugins/openspec/README.md`, the `hooks/test-slots.mjs` row (outside the generated `catalog:` block):
  "behind `roadmap-loop.mjs test-run`" becomes "behind `roadmap-loop.mjs test-run` and
  `scripts/test-suite.mjs`"; "one whole suite at a time (the delivery train's first)" gains "and never
  beside a gate"; "outside a conducted run only a typed `test-run` ... takes a slot (2 gates, no files
  cap)" becomes "outside a conducted run a typed `test-run` and devkit's own runner take a slot (2
  gates, no files cap), so a whole run and a selective run never overlap, and a run inside another's
  command runs under its slot".
- Each of the three documents holds the phrase "a whole run and a selective run never overlap" once
  (G-1).
- The header comments of `test-slots.mjs` (its callers, both through `slotHold`, the `suiteWaiting`
  entry, the new exports),
  `scripts/test-suite.mjs` (the slot step, the skip with no `deliver-check.mjs`, the train owner, exit 1
  and 129; the `selectOwn` comment's "a whole run never loads" `deliver-check.mjs` becomes "a whole run
  loads it only for its slot, and a checkout without it takes none") and `test-slots.test.mjs` (its line 4 "the
  module's one caller", and the comment of the `suite-slot-outside-a-run` banner that says "a test
  command run without `test-run`, takes no slot outside a run").

## Existing tests the design alters

Found by `git grep -n "trainWaiting\|gates: \[\]\|test-slots\|DEVKIT_STATE_DIR\|test-run\|devkit-test:" -- '*.test.mjs'`
and `git grep -n "scripts/test-suite.mjs" -- '*.test.mjs'` on the non-comment lines, at the plan base.

| Test (file) | What it pins | Edit |
|---|---|---|
| `capacity AC-22 gates: a gate and a whole suite do not hold each other back when no train is involved` (test-slots.test.mjs) | a gate starts beside a change's whole suite | E-1: removed; L-1 and L-2 hold the reverse |
| `capacity AC-22 ledger: a missing one and one that does not parse read as empty, and reading writes nothing` (test-slots.test.mjs) | the empty ledger by `deepEqual` with the constant `EMPTY` | E-2: `EMPTY` gains `suiteWaiting: null`; the body is unchanged |
| `capacity AC-22 ledger: a ledger written by a take is the version-1 shape on disk` (test-slots.test.mjs) | the ledger's keys | E-3: the key list reads `['gates', 'suite', 'suiteWaiting', 'trainWaiting', 'version']` |
| `capacity AC-22 release: it removes that pid's suite, gate and trainWaiting entries and no other, ...` (test-slots.test.mjs) | `read()` by `deepEqual` | E-4: the expected object gains `suiteWaiting: null` |
| `capacity AC-22 suite`, the three `capacity AC-22 train:` tests, `gates: a third gate`, both `dead pid`, `clones`, both `wait:` tests, every `capacity AC-22 test-run:` test, `suite-slot-outside-a-run AC-1 T-1` to `AC-3 T-3` and `AC-4 T-4`, every `helper-conductor-nits AC-1` test (test-slots.test.mjs) | a suite and a gate never together in one ledger, or a command that is no runner; T-4's held entry is `process.pid`, an ancestor of its `test-run`, but its `--change`/`--train` calls with no conducted run take no slot | kept |
| `suite-slot-outside-a-run AC-4 T-5 a plain run starts while another process holds the whole-suite slot and leaves the ledger as it was` (test-suite.test.mjs) | a plain run takes no slot | E-5: removed; S-1 holds the reverse |
| `suite-speed env: a test file does not see the user settings of the ambient environment, and keeps the rest` (test-suite.test.mjs) | the `DEVKIT_` names a test file sees | E-6: `DEVKIT_STATE_DIR` is given a `tmpFolder` path in place of `'1'` (a relative `'1'` would put the runner's ledger in the tree); the expected list is unchanged |
| `writeLedger` helper (roadmap-loop-conductor.test.mjs) | the default ledger shape the `trainAtWorkOf` tests write | E-7: the default gains `suiteWaiting: null` |
| `train-failure-record AC-10 ...` (delivery-train-depart-failures.test.mjs) | a departure on devkit's runner | kept: no `deliver-check.mjs` in its project, no slot (D-5); E-8 dropped in attempt 3 |
| `selective-tests-by-map-2 AC-8 T-25 a whole run of a tree with a broken map and no deliver-check.mjs runs every file as before` (test-suite.test.mjs) | a whole run of a tree with no `deliver-check.mjs` | kept: the runner skips the slot step there (D-5) |
| `runRunner` (git-fake.test.mjs) and every test that calls it | the fake switch on runner runs | E-9: D-9's state folder |
| `start`, `reportRun` (test-suite.test.mjs) | every runner run of the file | E-10: D-9; a `reportRun` run is now `@train` in its own scratch ledger |
| `suite-speed AC-7`, `suite-speed AC-8` (test-suite.test.mjs), `forced-failure-recipe.test.mjs`, `guard.test.mjs`, `removed-reader-prose.test.mjs`, `test-map-documents.test.mjs`, `change-loop-compozy*.test.mjs` | other sentences and links of the edited documents | kept: no link is added or removed, the AC-8 paragraph and every phrase they read are kept (task 2.8 greps them again) |

## Test table

New test names start with `suite-lock-in-runner AC-`, so `--test-name-pattern="^suite-lock-in-runner "`
selects them. Each process test holds its slots with a sibling process (D-4, `holder()`) or a holding
`test-run`, ends every wait it does not need by a signal after the first wait line, and pays at most one
`SLOT_STEP_MS` (15 s) when it proves a start after a release.

| Id | Variant (AC) | Proof |
|---|---|---|
| L-1 | a gate waits for a change's running whole suite, the line names its owner, and takes a slot after its release (AC-1) | `suite-lock-in-runner AC-1 L-1 tryTakeSlot: a gate waits while a change's whole suite runs, naming its owner, and takes a slot once it is released` (test-slots.test.mjs) |
| L-2 | a whole suite waits for the gates naming their owners, records `suiteWaiting`, takes the slot once they end and clears it (AC-2) | `suite-lock-in-runner AC-2 L-2 tryTakeSlot: a whole suite waits for the gates in flight naming them, records suiteWaiting, and takes the slot once they end` |
| L-3 | while a whole suite waits, a new gate waits naming it (over the cap's line at a full cap), and a second whole suite waits naming it without replacing it (AC-2) | `suite-lock-in-runner AC-2 L-3 tryTakeSlot: while a whole suite waits a new gate waits naming it, even at a full cap, and a second whole suite does not replace it` |
| L-4 | the train is admitted before a waiting whole suite, which then waits for the train's suite; a change's whole suite asked while the train waits for gates gets the train's line, not W-5 (AC-3) | `suite-lock-in-runner AC-3 L-4 tryTakeSlot: the train takes the slot before a waiting whole suite, and the train's line wins over the gates'` |
| L-5 | a whole suite with `callers` of two pids drops both gates and no other, on a waiting round and on a taking one; a gate ask ignores `callers` (AC-4, AC-5) | `suite-lock-in-runner AC-4 L-5 tryTakeSlot: a whole suite drops every gate of its callers and no other, waiting or taking` |
| L-6 | `releaseSlots` removes the pid's `suiteWaiting` and no other entry (AC-5) | `suite-lock-in-runner AC-5 L-6 releaseSlots removes that pid's suiteWaiting entry and no other` |
| L-7 | a `suiteWaiting` of a dead pid, or taken more than two hours ago, holds nothing (AC-2) | `suite-lock-in-runner AC-2 L-7 readSlots drops a suiteWaiting entry of a dead pid or taken more than two hours ago` |
| L-8 | `waitForSlot` passes `callers` to its first round (AC-4) | `suite-lock-in-runner AC-4 L-8 waitForSlot drops the callers' gates on its first round` |
| L-9 | a change's waiting whole suite is no train work (AC-3) | `suite-lock-in-runner AC-3 L-9 trainAtWorkOf reads a change's waiting whole suite as no train work` (roadmap-loop-conductor.test.mjs) |
| L-10 | `callerPlan`, asserting each: an empty set and a set with no entry → own slot; a suite entry in the set, kind suite and gate → under; a gate entry in the set, kind gate → under; kind suite → drop it; two gate entries in the set, kind suite → drop both; only a `trainWaiting` or `suiteWaiting` in the set → own slot; a suite and a gate both in the set → under the suite, for both kinds (AC-4, AC-7) | `suite-lock-in-runner AC-4 L-10 callerPlan runs under an ancestor's suite or gate slot, drops every ancestor gate for a whole suite, and ignores the rest` |
| L-11 | `ancestorPids`, asserting each: an injected `ps` text gives the chain up to (not with) pid 1; a loop stops; a `read` that throws, and a text without the pid, give an empty set; the real call holds `process.ppid` (AC-4) | `suite-lock-in-runner AC-4 L-11 ancestorPids reads the process tree once and gives an empty set when it cannot` |
| P-1 | a gate through `test-run` waits for a typed whole suite through `test-run` (AC-3) | `suite-lock-in-runner AC-3 P-1 test-run: a typed gate waits while a typed whole suite holds the slot, naming its folder` (SIGTERM after the line; exit 143) |
| P-2 | a whole suite through `test-run` waits for a typed gate, with W-5 (AC-3) | `suite-lock-in-runner AC-3 P-2 test-run: a typed whole suite waits for a typed gate naming it` |
| P-3 | a nested `test-run`: suite under suite, gate under gate, gate under suite → runs at once, no wait line, the ledger holds only the outer entry while it runs; suite under gate → the inner holds the suite, the outer gate is gone, nothing is left after both end (AC-7, AC-4) | `suite-lock-in-runner AC-7 P-3 test-run: a call inside another's command runs under the outer slot, and a whole suite under a gate drops it and takes the whole-suite slot` (one test asserting each of the four, the inner command writing the ledger it reads) |
| P-4 | a caller of the installed pack's kind (a parent process that writes its own ledger entry and spawns the call as its child, handing it nothing): a suite call under its suite runs at once; a suite call under its gate drops it and takes the suite (AC-7) | `suite-lock-in-runner AC-7 P-4 test-run: a call whose parent process holds a slot and hands it nothing runs under that slot` |
| P-5 | SIGHUP: the slot is given back, the command's process group ends, exit 129 (AC-8) | `suite-lock-in-runner AC-8 P-5 test-run: SIGHUP gives the slot back, ends the command's process group and exits 129` |
| P-6 | the typed owner outside the root of a main checkout: a linked worktree, and a folder below its root (AC-8) | `suite-lock-in-runner AC-8 P-6 test-run: a typed call in a linked worktree, and in a folder below it, records the worktree's folder name` |
| P-7 | a typed call with two conducted run files takes the default run file's caps (AC-8) | `suite-lock-in-runner AC-8 P-7 test-run: a typed call with two conducted run files takes the caps of the default run file` |
| S-1 | a run of named files under a change's held whole suite: the line names the holder, no `start` line while held, starts after the release, exits 0, leaves no entry of its own (AC-1, AC-5 ends) — the roadmap line's own test | `suite-lock-in-runner AC-1 S-1 a selective run started under a held whole-suite slot waits, names the holder and starts once the slot is free` (test-suite.test.mjs) |
| S-2 | `--own-files` and `--own-files --direct` selections under a held whole suite, and a named-file run under a held `@train` suite: the line, no `start` line; SIGTERM while waiting exits 143 and leaves the holder's entry (AC-1, AC-5) | `suite-lock-in-runner AC-1 S-2 every kind of selective run waits under a held whole suite, and under the train's with the train's line` (asserts each of the three) |
| S-3 | a whole run (no argument) under two held gates: W-5 with both owners, `suiteWaiting` is its pid, a named-file run started meanwhile waits naming its folder; SIGTERM to both (AC-2, AC-5) | `suite-lock-in-runner AC-2 S-3 a whole run waits for held gates naming them, and a selective run started meanwhile waits for it` |
| S-4 | whole runs under a held gate: `--own-files` when git cannot tell (a change's W-5); `--own-files` with `GITHUB_HEAD_REF=train/7`; a whole run with `DEVKIT_TRAIN_REPORT_DIR` set on a detached HEAD, as a departure runs it (both the train's `devkit-test: the train waits for 1 test runs to end`, `trainWaiting` its pid) (AC-2, AC-3) | `suite-lock-in-runner AC-3 S-4 a whole run waits for the gates as a change's, and as the train's on a train branch or with a train report folder` (asserts each of the three) |
| S-5 | the runner inside `test-run`: a named file under a typed gate, a whole run and a named file under a typed suite → at once, only the outer entry; a whole run under a typed gate → its own suite, no gate of the call (AC-4) | `suite-lock-in-runner AC-4 S-5 the runner inside a test-run command runs under its slot, and a whole run under a gate takes the whole-suite slot` (asserts each of the four) |
| S-6 | the runner started by a test file of a run: a named-file inner run, and a whole inner run, under the outer run's gate (AC-4) | `suite-lock-in-runner AC-4 S-6 a runner started by a test file runs under the outer run's slot` (asserts both) |
| S-7 | signals: SIGINT while waiting (130), SIGHUP while waiting (129), SIGINT, SIGTERM and SIGHUP while running (130, 143, 129) for a whole and a selective run, another process's entry kept each time (AC-5) | `suite-lock-in-runner AC-5 S-7 a run that gets SIGINT, SIGTERM or SIGHUP waiting or running leaves no entry of its own and keeps the others` |
| S-8 | runs that take no slot under a held whole suite: no file selected, an unknown option, and a whole run of a `tree(..., { link: false })` (no `deliver-check.mjs`), which runs its files at once → no `devkit-test:` line, ledger bytes unchanged (AC-1) | `suite-lock-in-runner AC-1 S-8 a run that starts no test file, or runs where no ledger module is, takes no slot` (asserts each) |
| S-9 | a caller of the installed pack's kind: a parent process that writes its own gate or suite entry and spawns the runner, handing nothing; a named-file run under its gate and under its suite runs at once; a whole run under its gate drops it and takes the suite; a sibling's entry is no caller (AC-4) | `suite-lock-in-runner AC-4 S-9 a runner whose parent process holds a slot and hands it nothing runs under that slot` (asserts each) |
| S-10 | the train first outside a run: a typed whole suite of `w` holds; the runner on `train/7` (`--own-files`) waits naming `w` and records `trainWaiting`; a typed gate then waits with the train's line (AC-3, AC-8) | `suite-lock-in-runner AC-8 S-10 outside a run the train's runner waits for a typed whole suite and holds a typed gate back` |
| S-11 | a ledger that cannot be used: `DEVKIT_STATE_DIR` names a regular file (cannot be made), and a fresh `test-slots.lock` held past 5 s → the named line, exit 1, no `start` line; and a probe test file that writes a fresh `test-slots.lock` beside the ledger, at the path a variable of the test (not `DEVKIT_STATE_DIR`, which the runner deletes) names, so the give-back of the run's end meets a held lock → the warning line `devkit-test: the test slot could not be given back: ...`, exit 0 and the `suite:` line kept (AC-5) | `suite-lock-in-runner AC-5 S-11 a ledger that cannot be used ends the run before any file, and one that cannot be given back only warns` (asserts each of the three) |
| S-12 | an `--own-files` selection, with and without `--direct`, beside one held gate: no `devkit-test:` line, the ledger seen inside holds the held gate and the run's own, and after the end only the held gate (AC-1, AC-5) | `suite-lock-in-runner AC-1 S-12 an --own-files selection, direct tier or not, takes a gate slot and starts beside a held gate` (asserts both; added after review round 1) |
| S-13 | a direct named-file run counts 2 gates: beside one held gate it starts at once, the ledger seen inside holding both; beside two it prints `devkit-test: waiting for a gate slot (2 of 2 in flight)` once, starts after one release, and after its end the ledger holds the other gate only (AC-1, AC-5; the scenarios "A third direct gate", "A direct run with both gate slots taken" and "A run that ends") | `suite-lock-in-runner AC-1 S-13 a direct start counts 2 gate slots: it starts beside one held gate and waits for one of two` (asserts each; added after review round 1) |
| R-1 to R-11 | the real runs (below) | `proof/real-run.txt` |
| G-1 to G-6 | the documents and the code facts (AC-6, AC-7, AC-8) | `proof/greps.txt` |

AC-8's "`testRunCmd` resolves the worktree root once and its change check says what it tests" is a
code fact with no behaviour of its own: G-6 greps it, and every existing `test-run` test still passes.

## Real-run proof (tasks.md 2.10)

In this worktree, with `DEVKIT_STATE_DIR=/var/tmp/sl/real-<n>` (a scratch folder per case outside the
repository, made by `mkdir -p`, so no other session's ledger is touched), each command a background
command of the tool, the ledger read with `cat` between steps. R-8 to R-11 also use a scratch tree
`/var/tmp/sl/tree` (outside the repository): a git repository holding a copy of `scripts/test-suite.mjs`,
`test-suite-ran.mjs` and `test-suite-failed.mjs`, a link `plugins/openspec/hooks/deliver-check.mjs` to this
worktree's, a `scripts/test-map.json` and two probe test files of one second each, each copying the
file `$PROBE_LEDGER` names to `$PROBE_LEDGER.seen` when that variable is set, so a whole run of it lasts
seconds and can show the ledger while it runs; its runs are owned `tree`. "A" calls are this worktree's `node
plugins/openspec/hooks/roadmap-loop.mjs test-run`, owned `suite-lock-in-runner`.

- **R-1** a selective run under a held whole suite: A `test-run --kind suite -- sh -c 'sleep 40'`; B
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` once A's entry shows. B prints
  `devkit-test: waiting for a whole-suite slot (suite-lock-in-runner)`, its `start` line comes after A
  ends, both exit 0, the ledger is empty after.
- **R-2** a whole run under a held gate: A `test-run --kind gate -- sh -c 'sleep 40'`; B `node
  scripts/test-suite.mjs` (W-5 naming `suite-lock-in-runner`; the ledger shows `suiteWaiting` of B's
  pid); C `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` while B waits (waits
  naming B). After A ends and B prints its first `start` line, B gets SIGTERM (143); C then runs and
  exits 0; the ledger is empty.
- **R-3** the runner under this worktree's `test-run`: `test-run --kind gate -- node scripts/test-suite.mjs
  plugins/openspec/hooks/test-tmp.test.mjs` (no wait line, the ledger while it runs holds only the
  call's gate); `test-run --kind gate -- node scripts/test-suite.mjs` (the ledger shows the runner's
  suite and no gate; SIGTERM to the call after the first `start` line).
- **R-4** nested `test-run`: `test-run --kind suite -- node plugins/openspec/hooks/roadmap-loop.mjs
  test-run --kind suite -- sh -c 'cat $DEVKIT_STATE_DIR/test-slots.json'`, and the same for gate under
  gate, gate under suite and suite under gate: no wait line, the ledger printed inside (only the outer
  entry, or for suite under gate only the inner suite), exit 0, empty after.
- **R-5** signals: a waiting run of R-1's B form gets SIGINT (130), another SIGHUP (129); A's entry
  stays.
- **R-6** a typed `test-run --kind suite -- sh -c 'sleep 30'` gets SIGHUP: exit 129, the `sleep` is gone
  (`pgrep -f "[s]leep 30"` prints nothing), the ledger is empty.
- **R-7** the installed pack's `test-run` as the caller: with the newest installed copy under
  `~/.claude/plugins/cache/*/devkit-openspec/` (0.72.3 at the plan base, older than this change, which
  hands no variable), `node <that copy>/hooks/roadmap-loop.mjs test-run --kind gate -- node
  scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` starts at once with no wait line and
  the ledger read inside holds only the call's gate; `... --kind suite -- node scripts/test-suite.mjs
  plugins/openspec/hooks/test-tmp.test.mjs` the same with the call's suite; `... --kind gate -- node
  scripts/test-suite.mjs` shows the runner's suite and no gate of the call (SIGTERM after its first
  `start` line). Pass: no run of R-7 prints a `devkit-test:` line.
- **R-8** the train before a waiting whole suite, both outcomes held: A a typed gate holding
  (`sleep 40`); B a whole run of the scratch tree (W-5 naming `suite-lock-in-runner`, `suiteWaiting`
  its pid); then C a whole run of the scratch tree with `DEVKIT_TRAIN_REPORT_DIR=/var/tmp/sl/rep-8` (the
  train's line `devkit-test: the train waits for 1 test runs to end`, `trainWaiting` its pid). After A
  ends: pass when C's first `start` line comes before B's, B's first `start` line comes after C's
  `suite:` line, and B printed no second wait line. Winner: the train.
- **R-9** which wait line wins when two causes hold: (a) two typed gates hold, filling the cap, and B a
  whole run of the scratch tree waits for them; D, a named-file run of the scratch tree, asked then has
  two causes (a waiting whole suite and a full cap): pass when D prints
  `devkit-test: waiting for a whole-suite slot (tree)` and no gate-cap line. Winner: the waiting whole
  suite. (b) one typed gate holds and C, the train's run of R-8's form, waits for it; E, a whole run of
  the scratch tree without the report folder, asked then has two causes (a waiting train and a gate):
  pass when E prints `devkit-test: waiting for the train's suite` and no W-5. Winner: the train. Every
  run ends by SIGTERM after its line, the holders by their end; the ledger is empty after.
- **R-10** a run that starts no file under a held slot, both outcomes held: A a typed suite holding;
  in the scratch tree on a branch whose only own file maps to no test, `node scripts/test-suite.mjs
  --own-files` and `node scripts/test-suite.mjs --no-such-option`; pass when the first prints `selected
  no test file` and exits 0, the second exits 2 with the usage, neither prints a `devkit-test:` line,
  both end while A still holds, and `sha256sum` of the ledger is the same before and after them.
  Winner: the no-file rule over the wait.
- **R-11** an ancestor's whole-suite slot and an ancestor's gate slot together, both outcomes held: with
  the installed 0.72.3 copy (R-7), `node <that copy>/hooks/roadmap-loop.mjs test-run --kind suite -- node
  <that copy>/hooks/roadmap-loop.mjs test-run --kind gate -- sh -c 'cd /var/tmp/sl/tree && PROBE_LEDGER=$DEVKIT_STATE_DIR/test-slots.json
  node scripts/test-suite.mjs'` (the old inner call records a gate beside its caller's suite, as the old
  rule lets it). Pass when the whole run prints no `devkit-test:` line, its `.seen` ledger holds the
  outer suite and the inner gate and no entry of the runner (so it neither dropped the gate nor took a
  slot), and the ledger is empty after both calls end. Winner: the ancestor's suite over the ancestor's
  gate.

## Alternatives considered

See ADR [suite-lock-in-runner], Alternatives. Design-level ones: the ledger module loaded from
`join(root, ...)` (D-5, rejected for the fixture maps); `callerPlan` in `scripts/test-suite.mjs`
(rejected: `test-run` needs the same rule and a pack module cannot import the repository's script);
each caller composing `readSlots`, `ancestorPids`, `callerPlan` and `waitForSlot` itself (the first
delivery; replaced by `slotHold` after review round 1, since a change of the protocol had to be made
twice); a
`DEVKIT_TEST_SLOT_PID` handed down (attempt 1, rejected by readiness round 1: an installed `test-run`
older than this change hands nothing, so the new runner would wait on its own caller for two hours);
the departure read as the train only on a `train/<n>` branch (rejected: its runs are detached); a
warning and a run with no slot on a ledger error (rejected by ADR decision 4: it would run beside a
whole suite silently).

## Risks / Trade-offs

- [Every runner start now imports `deliver-check.mjs` and the ledger's graph and runs `ps` once, about
  108 starts in `test-suite.test.mjs` alone] (MEDIUM × MEDIUM) → tasks 1.3, 2.1 and 2.7 save the touched
  files' times at the base and after, in `proof/`; a growth over 60 s in `test-suite.test.mjs` is named
  in `evidence.md`, and the suite times the documents state are measured again only by the train.
- [`ps` cannot be read (a container without it)] (LOW × MEDIUM) → no caller is known and the run takes
  its own slot; under a caller's whole-suite slot it waits up to two hours (ADR Consequences). L-11
  holds the empty set; CI runs have no caller.
- [A test holds a slot with its own pid, an ancestor of the run it starts] (MEDIUM × MEDIUM) → the run
  would run under it and the test would pass for the wrong reason; D-4's `holder()` rule, and S-9
  asserts that a sibling's entry is no caller.
- [A test that starts the runner and is missed by D-9 takes a real slot and can wait on the user's
  ledger] (LOW × HIGH) → D-9's list comes from the greps above; task 2.8's G-5 greps the spawns again.
- [The waits pay `SLOT_STEP_MS`, S-11's lock case `SLOTS_LOCK.waitMs`] (HIGH × LOW) → only S-1 and
  S-13 wait for a release (15 s each) and S-11 for the lock (5 s); every other wait is ended by a
  signal after its line.
- [An installed pack older than this change admits by the old rule and erases `suiteWaiting` on write]
  (MEDIUM × MEDIUM) → stated in the ADR and in `release.md`; the rule is whole once every pack on the
  machine runs this release. Its `test-run` is still a caller (D-4, R-7).
- [A third selective run now waits, a hand-run file beside two gates included] (HIGH × LOW) → the
  owner's accepted cost; the documents say it.
- [The change's own gates, mid-change, use the worktree's runner] (MEDIUM × MEDIUM) → every gate and
  test run of tasks.md sets a scratch `DEVKIT_STATE_DIR` and waits for the coordinator's grant.
- Rollback: revert the merge; the ledger needs no migration (a `suiteWaiting` left on disk is ignored
  by the old reader and dropped on its next write).

## Implementation plan

Dependency order: the ledger (`test-slots.mjs`) → `test-run` (`roadmap-loop.mjs`) → the runner
(`scripts/test-suite.mjs`) → the fixtures → the map and the documents. Surfaces: the pack
devkit-openspec (hooks) and the repository (its runner, its tests, its documents); no frontend, no
worker. The train's suite runs (`train-loop.mjs#runSuite`'s three calls) are not edited: they already
set `DEVKIT_TRAIN_REPORT_DIR`, which the runner now reads as the train.

Files modified, eleven (none created, moved or deleted): `plugins/openspec/hooks/test-slots.mjs`,
`plugins/openspec/hooks/roadmap-loop.mjs`, `scripts/test-suite.mjs`, `scripts/test-map.json`,
`plugins/openspec/hooks/test-slots.test.mjs`, `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
`plugins/openspec/hooks/test-suite.test.mjs`, `plugins/openspec/hooks/git-fake.test.mjs`,
`CONTRIBUTING.md`, `docs/openspec-flow.md`, `plugins/openspec/README.md`.

Estimate: optimistic 9 h, likely 13 h, pessimistic 20 h (the Avell's gates and re-merges included).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Ledger rule, `suiteWaiting`, `callers`, `ancestorPids`, `callerPlan`, `slotHold` (D-1 to D-4) | 2 | Core | medium |
| L-1 to L-11, E-1 to E-4, E-7 | 1.5 | Testing | low |
| `testRunCmd` (D-8) and P-1 to P-7 | 2 | Core | medium |
| The runner's slot step, train owner and ledger error (D-5, D-6) | 1.5 | Core | medium |
| S-1 to S-13 (S-12 and S-13 after review round 1), E-5, E-6, E-9, E-10 | 3 | Testing | high |
| The map (D-10) and the documents (D-11) | 0.5 | Documentation | low |
| The real runs R-1 to R-11 | 1.5 | Integration | medium |
| Gates, greps, validation | 1 | Testing | medium |

Assumptions (each where the plan breaks if reality differs): `DEFAULT_GATES` is 2
(`run-file.mjs`); `rootOf` returns the worktree folder (`guard.mjs#findRoot`); `currentBranch` reads
`DEVKIT_BRANCH`, then `GITHUB_HEAD_REF`, then git (`deliver-check.mjs`); every suite run of
`train-loop.mjs#runSuite` passes a report folder (its three calls, in the worktree and the installed
0.70.12 and 0.72.3); `ps -A -o pid=,ppid=` prints one `pid ppid` pair per line on Linux and macOS;
`tmpFolder` folders are removed when their test ends (`test-tmp.mjs`); no reader but
`run-file.mjs#trainAtWorkOf` reads the ledger (grep at the plan base).

Dependencies: suite-slot-outside-a-run (archived, on `main`); ADR [suite-lock-in-runner] (proposed, as
amended, accepted by the plan approval).
