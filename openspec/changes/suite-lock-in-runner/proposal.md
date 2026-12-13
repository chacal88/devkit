<!-- devkit-stage proposal result=passed attempt=3 commit=d0cfa26eb4e63fea9157dde8ebe072e471bd1b54 -->
# Proposal

Change: `suite-lock-in-runner` · Script: `devkit` · Date: 2026-12-13 · Owner: the project owner ·
PRD / tech spec: n/a (sources: [requirements.md](requirements.md) with AC-1 to AC-8 and its absorbed
roadmap lines `test-run-nested-slot` and `suite-slot-nits` of `openspec/roadmaps/coordinator.md`,
[decisions.md](decisions.md), ADR [suite-lock-in-runner] (`docs/adr/suite-lock-in-runner.md`,
proposed, as amended), [design.md](design.md), [release.md](release.md)). Plan base: `d0cfa26e` on the
branch, `origin/main` `9e941496` (train 136). Revised after readiness round 1 (`readiness.md`).

## Why

On a shared machine the whole-suite lock is a convention kept outside the repository, and three runs
of one change overlapped it (suite-tmpdir-symlink, 2026-12-05). The machine's test-slot ledger
(`plugins/openspec/hooks/test-slots.mjs`) is read only by `roadmap-loop.mjs test-run`, so a plain
`node scripts/test-suite.mjs` never waits, and even through `test-run` a change's whole suite and a
gate run beside each other: only the train's suite excludes the gates today. Two open lines of the
same area join it: a `test-run` nested in another's command waits on its own caller's slot for two
hours (`test-run-nested-slot`), and `suite-slot-outside-a-run`'s review nits (`suite-slot-nits`).

## What Changes

- `scripts/test-suite.mjs` takes a slot of the machine's ledger itself, after its selection and before
  its first test file: the whole-suite slot for a whole run (no file argument and no `--own-files`, or
  an `--own-files` run that selects the whole suite), a gate slot for every other run that starts a
  test file (an `--own-files` selection, `--direct` or not, and a run of named files). A run that
  starts no test file takes none. A taken slot makes the run wait and print one line naming the
  holder; the runner never refuses a run for a taken slot. It gives its slot back when it ends and on
  SIGINT, SIGTERM or SIGHUP, waiting or running. A ledger that cannot be locked or written ends the run
  with one named line and exit 1 before any test file; one that cannot be written at the end prints one
  warning line and keeps the run's exit code. A checkout with no `plugins/openspec/hooks/deliver-check.mjs`
  has no ledger module: its runner takes no slot and prints nothing about one. **BREAKING** for a session that ran the runner
  beside another run: a gate now waits for a whole suite, and a third gate waits for one of the first
  two.
- The runner's slot is the train's (`@train`) when `DEVKIT_TRAIN_REPORT_DIR` is set, as every suite run
  of the delivery train sets it (`plugins/openspec/hooks/train-loop.mjs#runSuite`: the bisection
  builds, the base check and the departure's own run, all in detached worktrees), or on a `train/<n>`
  branch; otherwise the folder name of its checkout.
- The ledger's rule (`test-slots.mjs#tryTakeSlot`): a gate waits while a change's whole suite runs or
  waits; a change's whole suite waits for the gates in flight and, while it waits, records a new
  waiting entry `suiteWaiting` that holds back every new gate. The train keeps going first: it is
  admitted before a waiting change's whole suite. The rule holds for `test-run` and the runner alike.
- No run waits for its own caller: a ledger entry whose pid is an ancestor of the run's process (read
  once with `ps -A -o pid=,ppid=`; a failed read knows no caller) is its caller's slot, for the runner
  and for a nested `test-run` alike, and no environment variable is handed down, so a `test-run` of an
  installed pack older than this change is a caller too. A suite under a suite, a gate under a gate and
  a gate under a suite run at once; a whole suite under a gate drops every gate entry of its
  ancestors and takes the whole-suite slot; under both an ancestor's suite and an ancestor's gate, a
  run runs under the suite.
- `test-run` gives its slot back on SIGHUP and ends its command's process group (exit 129).
- `suite-slot-nits`: `testRunCmd` resolves the worktree root once and its empty-change check reads
  `change === ''`; `test-slots.test.mjs` gains a typed call in a linked worktree and below its root, and
  a typed call with two conducted run files; a `roadmap-conductor` scenario has the train going first
  outside a run; `CONTRIBUTING.md` says to run the whole suite as a background command. Its sentence
  asking the paragraph to say gates start beside a whole suite is left out (requirements.md).
- The tests that start the runner or `test-run` get their own state folder, so the suite never takes
  a slot of the machine's real ledger; the pinned tests the rule reverses change (design.md, D-9).
- `CONTRIBUTING.md`, `docs/openspec-flow.md` and `plugins/openspec/README.md` say the runner takes the
  slot itself, that a whole run and a selective run never overlap, and that a call inside another's
  command runs under its slot (the `CONTRIBUTING.md` sentence "Never run a `test-run` inside another
  `test-run`'s command" goes).

Non-goals: a lock across machines; the hand-kept `whole-suite.lock` file; the CompozyOS loops; a new
module, option, setting or environment variable; a direct start reading a conducted run's gate cap (it
counts the default 2); any change to the text of the wait lines that exist today; any edit of
`train-loop.mjs`.

## Acceptance criteria

- AC-1 `selective-waits-and-names-the-holder`: a selective run of `scripts/test-suite.mjs` started while a whole suite holds the slot starts no test file until the slot is free, and prints one line that names the holder.
- AC-2 `whole-waits-for-the-selective-runs`: a whole run started while selective runs hold slots starts no test file until they end and prints one line that names them; while it waits, no new selective run starts.
- AC-3 `the-rule-holds-through-test-run`: a gate asked through `roadmap-loop.mjs test-run` waits for any whole suite, a whole suite waits for the gates, and the train's run still goes first.
- AC-4 `no-run-waits-for-its-own-caller`: a runner started inside a `test-run` command, or by a test file of a run, does not wait for the slot its caller holds; a whole run started under a gate slot holds the whole-suite slot while its files run.
- AC-5 `the-slot-is-given-back`: a run that ends, or gets SIGINT or SIGTERM while waiting or running, leaves no entry of its own and removes no other run's entry, except its caller's gate entry under AC-4.
- AC-6 `the-rule-is-written-down`: `CONTRIBUTING.md`, `docs/openspec-flow.md` and `plugins/openspec/README.md` say that the runner takes the slot itself and that a whole run and a selective run never overlap.
- AC-7 `a-nested-test-run-runs-under-the-outer-slot`: a `test-run` started inside another `test-run`'s command does not wait for the slot its caller holds (roadmap line `test-run-nested-slot`).
- AC-8 `the-slot-nits-are-closed`: `test-run` gives its slot back on SIGHUP and ends its command's process group; `testRunCmd` resolves the worktree root once and its change check says what it tests; `test-slots.test.mjs` covers the typed owner name outside the root of a main checkout and a typed call with two conducted run files; `CONTRIBUTING.md` says to run the whole suite as a background command; a `roadmap-conductor` scenario has the train going first outside a run (roadmap line `suite-slot-nits`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: "One whole suite at a time on a machine, the train's first" holds outside a
  conducted run and gains a scenario of a departure outside the run's test command; "The gates and
  the files at once are capped by the run file" has its scenario "A plain suite run" reversed; "A
  typed test run takes the machine's slot outside a run" keeps its rule and its wait lines and gains
  the scenario of the train going first outside a run; five added requirements: a whole suite and a
  gate never run together, no test run starts while the train's suite runs or waits, a direct start
  of the runner counts 2 gate slots, a nested test run runs under its caller's slot, and the run's
  test command gives its slot back on a hang-up.
- `test-suite`: six added requirements: the runner takes the machine's test slot itself, a checkout
  without the ledger module takes none, it waits for a taken slot and names its holder (a ledger it
  cannot use fails the run), a runner does not wait for its own caller, a whole run under its
  callers' gates takes the whole-suite slot, and it gives its slot back.

## Impact

- `scripts/test-suite.mjs` (the slot step in `main`, the train owner, the ledger error, SIGHUP, the
  header comment).
- `plugins/openspec/hooks/test-slots.mjs` (the rule, the `suiteWaiting` entry, the `callers` drop, the
  new exports `ancestorPids` and `callerPlan`, the header comment); `plugins/openspec/hooks/roadmap-loop.mjs`
  (`testRunCmd`: runs under an ancestor's slot, SIGHUP, one `rootOf` call, `change === ''`; its comment).
- Callers of the runner that change behaviour without an edit: the delivery train's three suite runs
  (`plugins/openspec/hooks/train-loop.mjs#runSuite`, through `delivery.train`) now take the machine's
  slot as `@train`; every `test-run` of an installed pack is recognised as a caller; CI runs take a slot
  of their own runner's ledger and meet no other.
- Tests: `plugins/openspec/hooks/test-slots.test.mjs`, `test-suite.test.mjs`, `git-fake.test.mjs`,
  `roadmap-loop-conductor.test.mjs`; `scripts/test-map.json` (two test files added under
  `plugins/openspec/hooks/test-slots.mjs`). Not edited: `delivery-train-depart-failures.test.mjs` and the
  test T-25 of `test-suite.test.mjs`, whose runner copies have no `deliver-check.mjs` and take no slot.
- Docs: `CONTRIBUTING.md`, `docs/openspec-flow.md`, `plugins/openspec/README.md`.
- Packs: devkit-openspec (minor, [release.md](release.md)). No ledger version change: a reader that
  lacks `suiteWaiting` reads it as absent. An installed pack older than this change admits by the old
  rule until it is updated (ADR [suite-lock-in-runner], Consequences), and its `test-run` is still
  recognised as a caller.
- Dependencies: suite-slot-outside-a-run (archived 2026-12-12, on `main`): the typed `test-run`.
- Exit criteria: the phase gates 1.9 and 1.10 and the evidence gates 2.12 and 2.13 (tasks.md),
  `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`,
  `openspec validate suite-lock-in-runner --type change --strict`, and the real runs of tasks.md 2.10.
- Decisions cited: ADR [suite-lock-in-runner] (as amended: decision 1's train owner, decision 3's
  process tree, decision 4's ledger error); ADR 0044 decision 13 (amended by it); ADR 0037 (its rejected
  global lock stays rejected); ADR 0026; ADR 0036; ADR 0034 (the release at the merge). Open decisions
  inherited: none.
