# ADR [suite-lock-in-runner]: The test runner takes the machine's test slot itself, and a whole suite and a gate never run together on one machine

- Status: accepted
- Accepted by: the owner, on 2026-12-13, in the approval of the plan of change suite-lock-in-runner (openspec/changes/suite-lock-in-runner/approval.md)
- Date: 2026-12-13
- Change: suite-lock-in-runner
- Number: none on the branch; the delivery train numbers it at the join (ADR 0034, 0034-release-at-merge.md, decision 3)
- Relies on: ADR 0026 (0026-the-devkit-test-suite-runs-by-file-in-parallel.md, the runner
  `scripts/test-suite.mjs`); ADR 0036 (0036-a-change-runs-only-the-tests-its-files-map-to.md, the
  `--own-files` selection and its whole-suite fallbacks); ADR 0037 (0037-fast-suite.md, the runner's
  pace: three quarters of the cores and the load hold); ADR 0044 (0044-helper-conductor.md), decision
  13 (the conductor owns the machine's test capacity) and its ledger
  `plugins/openspec/hooks/test-slots.mjs`; ADR 0047 (0047-train-failure-record.md), decisions 1 and 2
  (the report folder the departure hands each suite run in `DEVKIT_TRAIN_REPORT_DIR`, which decision 1
  below reads as the mark of the train's run); the change suite-slot-outside-a-run (a typed `test-run`
  takes its slot outside a conducted run)
- Amends:
  - ADR 0044 (0044-helper-conductor.md), decision 13. Its sentence "On one machine at most one
    whole-suite run is in flight at a time, and the train's run goes first" now holds for every run
    that takes a slot of the machine's ledger: every run of the runner that starts a test file,
    conducted or not, typed through `test-run` or started directly, and every call of `test-run` that
    takes one (decision 2 below). Among those runs it gains a second rule: a whole suite and a gate are
    never in flight together on one machine (decision 2 below).
    Its sentence on the gates in flight at once, "capped by values the run files record for the
    machine", stays for a call through `test-run`; a runner started directly counts the default gate
    cap (decision 1 below). Everything else of decision 13 (the train first, the `openspec/`-only
    merge, the run's places) is unchanged, and its text stays as it is.
- Answers: ADR 0037 (0037-fast-suite.md), rejected alternative "A global lock so only one suite runs
  per machine", rejected because "A second gate waits for the whole first one". This record does not
  take that alternative up: two gates still run beside each other. It takes up a narrower lock, a whole
  suite against every gate, and a third gate now waits for one of the first two (Consequences). The
  rejection stays for a lock that lets one run of any kind at a time.

## Context

The roadmap line suite-lock-in-runner, found by suite-tmpdir-symlink on 2026-12-05: on a shared
machine the whole-suite lock was a convention kept outside the repository (a `whole-suite.lock` file a
session keeps by hand), and three runs of one change overlapped it. A whole suite started beside a
gate slows both and breaks the suite times the documents state, which are taken alone on the machine.

The machine already has a ledger of test slots, `test-slots.json` under `$DEVKIT_STATE_DIR`, else
`$XDG_STATE_HOME/devkit`, else `~/.local/state/devkit` (`plugins/openspec/hooks/test-slots.mjs`). Its
only caller is the `test-run` verb of `plugins/openspec/hooks/roadmap-loop.mjs` (`testRunCmd`), and
`test-run` takes a slot only when a run is conducted on the clone or the call is typed (neither
`--change` nor `--train`). A plain `node scripts/test-suite.mjs` never reads the ledger. The ledger's
rule today (`tryTakeSlot`):

- a gate waits for the train's suite, for a waiting train (`trainWaiting`) and for the gate cap
  (`DEFAULT_GATES` = 2 of `run-file.mjs` outside a conducted run), but not for a change's whole suite;
- a change's whole suite waits for another whole suite and for a waiting train, but not for gates;
- the train's suite waits for a whole suite and for every gate, and records `trainWaiting` so no new
  gate starts while it waits.

So only the train's suite and the gates exclude each other today; a change's whole suite and a gate
run together.

The owner's answer (`openspec/changes/suite-lock-in-runner/requirements.md`, Owner's answers): yes to
the full script, a new ADR, and the outcome "the whole suite and the smaller gates never run together
on the same machine; a gate waits and names the holder; it may wait 6 to 19 minutes". The owner was
not asked separately about two points this record decides: reusing the existing ledger rather than a
lock of its own, and counting a run of named files as a gate (both in decision 1). They are decisions
of this draft, stated here for the owner to read with the plan; the plan approval accepts or refuses
them with the rest.

## Decision

1. **The runner takes a slot of the existing ledger itself.** `scripts/test-suite.mjs` takes its slot
   through `test-slots.mjs`, after its selection (the `selected` lines of `--own-files`, the named
   files, or the whole suite) and before its first test file starts. A checkout without
   `plugins/openspec/hooks/deliver-check.mjs` has no ledger module and takes no slot. There is no
   second lock file;
   the ledger, its lock file, its stale rules (a dead pid, an entry older than `SLOT_MAX_AGE_MS`) and
   its state folder are the ones `test-run` already uses. *Reusing the ledger is a decision of this
   draft, not a point the owner was asked by itself.*
   - A **whole run** is a run with no file argument and no `--own-files`, or an `--own-files` run that
     selects the whole suite (`selected the whole suite: ...`, a train branch included). It takes the
     whole-suite slot.
   - Every **other run that starts a test file** is a **gate** and takes a gate slot: an `--own-files`
     selection of some files, with or without `--direct`, and a run of named files. *Counting a run of
     named files as a gate is a decision of this draft, not a point the owner was asked by itself.*
     The runner counts the gate cap `DEFAULT_GATES` of `run-file.mjs` when it is started directly,
     also in a clone where a run is conducted; a call through `test-run` keeps that run's caps.
   - A run that selects nothing (`selected no test file`), a usage error and a refused map take no
     slot. A direct `node --test <file>` takes none.
   - The slot's owner is the folder name of the worktree the runner runs in, as a typed `test-run`
     records it. It is `@train` when the runner finds `DEVKIT_TRAIN_REPORT_DIR` set, which the train
     sets on every run of its suite, the detached bisection worktrees included, or on a `train/<n>`
     branch, so the train's own run keeps going first.
2. **A whole suite and a gate never hold slots together on one machine.** A gate waits while any whole
   suite holds the slot. A whole suite waits while any gate holds a slot, and while it waits it
   records a new waiting entry in the ledger, beside the train's `trainWaiting`, so no new gate starts
   and the whole suite is not starved by a stream of gates. The train still goes first: its suite is
   admitted before a waiting change's whole suite, and a gate or a whole suite still waits for a
   waiting train. The rule is the ledger's, so it holds for every run that takes a slot: a runner
   that starts a test file in a checkout holding the ledger module, however it is started, and a call
   through `test-run` that is typed or made on a clone where a run is conducted (a change's or the
   train's included). A change's or the train's call on a clone with no conducted run takes no slot,
   as before this record: its command is under the rule only when it is the runner, which takes its
   own. A wait this rule creates names
   its holders: a gate held by a whole suite prints the whole-suite line with that suite's owner, and
   a whole suite held by gates names their owners. The wait lines that exist today (the gate cap's,
   the train's) keep their text.
3. **No run waits for its own caller.** A caller is known by the process tree: a ledger entry whose
   pid is an ancestor of the run's own process is its caller's slot. The runner and a `test-run`
   started inside another one's command both read it so, and then run under that slot and take none
   of their own. No environment variable is handed down, so a `test-run` of an installed pack older
   than this change is recognised too. Under both a caller's whole-suite slot
   and a caller's gate slot, the run runs under the whole-suite one. A whole run started under a
   caller's gate slot and no caller's suite slot is the exception: it drops every gate entry of its
   callers and takes the whole-suite slot under the rule of decision 2,
   because two such runs, each keeping its caller's gate while it waits for the gates to end, would
   wait on each other until the two-hour bound.
4. **The runner waits for a held slot; it never refuses one.** A run that finds its slot taken prints
   its wait line once and starts when the slot is free. A ledger that cannot be locked or written is
   not a held slot: the run prints one line that names why and ends with exit 1 before any test file,
   as a `test-run` fails today. On SIGINT, SIGTERM or SIGHUP, waiting or running, it removes its own
   entries (by its pid) and no other run's, as `releaseSlots` does; the entries it removes for
   other pids are its callers' gate entries of decision 3, given up for them. A slot that cannot be
   given back at the end prints one warning line and the run keeps its exit code.

## Consequences

- The process tree is read with `ps`; where it cannot be read no caller is known and the run takes
  its own slot, which under a caller's whole-suite slot waits up to the two-hour bound.
- Among the runs that take a slot (decision 2), a whole suite and a gate no longer overlap on one
  machine, whoever starts them and however; the convention kept outside the repository is no longer
  needed for the runner's own runs, and the suite times the documents state are taken under the rule
  they assume. A test command other than the runner, run by a change's or the train's `test-run` on a
  clone with no conducted run, still takes no slot and may run beside a whole suite.
- A gate may wait for a whole suite, 6 to 19 minutes as the owner was told (about 6 minutes on the fake
  git and 12:39 on real git as measured alone, more on a loaded machine).
- **A third selective run on a machine now waits.** Today a plain run of the runner never waits; with
  decision 1 a third gate waits for one of the first two (`DEFAULT_GATES` = 2), named-file runs
  included, so a session that runs one test file by hand beside two gates waits too.
- A runner started directly in a conducted clone counts `DEFAULT_GATES`, not the run file's cap: where
  the owner set the run's gates to 1, a direct start can still be the second gate.
- **An installed pack older than this change** reads and rewrites the ledger without the new waiting
  entry (its `rawLedger` keeps only `suite`, `trainWaiting` and `gates`), and admits by the old rule
  until it is updated: a change's whole suite run through an old `test-run` starts beside gates, and
  an old write erases a waiting whole suite's entry. The rule is whole only once every pack on the
  machine runs this change.
- The runner reads the branch for every run that starts a file in a checkout that has the ledger module, not only for `--own-files`, so a
  `train/<n>` branch makes the owner `@train`; today a whole run never loads `deliver-check.mjs`.
- AC-5 "removes no other run's entry" reads with decision 3's one exception: a whole run under its
  callers' gates removes those gate entries.
- The gate entries a whole run drops for its callers (decision 3) are not recorded again when that run
  ends: the rest of the caller's command, or the outer runner's remaining files when one of its test
  files started the whole run, holds no entry, and another whole suite may start beside it until the
  caller ends. Decision 2 binds the inner whole run, not that remainder; recording the gates again
  would make the inner run take a gate for another pid at its end, under the gate cap and a waiting
  whole suite, and wait for it.
- The train head check of ADR 0046 (`plugins/openspec/hooks/train-head.mjs`) runs the project's
  `delivery.train_head` command, here the runner with `--own-files`, in a detached worktree named
  `head`, so that run takes its slot, and may wait for one, under the holder name `head`, and its wait
  line goes to stderr, outside the lines its `--output` file keeps. Accepted: the check must not
  overlap a whole suite either, `head` names the step that holds the slot, and naming the change
  instead would need a variable handed down or an edit of `train-head.mjs`; the wait adds no exit code
  and no result line.
- The spec's requirements change with this record, by the change's spec delta: "One whole suite at a
  time on a machine, the train's first" no longer opens with "In a conducted run" and gains the gate
  rule; "The gates and the files at once are capped by the run file" no longer says that outside a
  conducted run nothing is capped but a typed call; "A typed test run takes the machine's slot outside
  a run" keeps its rule and its pinned wait lines; an added requirement names the runs that take a
  slot, the scope of decision 2.
- A test that runs the runner, or `test-run`, against the real state folder now takes a real slot. The
  runner already removes `DEVKIT_STATE_DIR` from a test file's environment, so a test that sets no
  state folder reads the user's default one through `HOME`; such tests set their own.
- Out of scope: a lock across machines, the hand-kept `whole-suite.lock` file, the CompozyOS loops.

### Review trigger

Revisit when a machine runs suites from more than one state folder, when a direct start must follow a
conducted run's gate cap, or when a lock across machines is asked for.

## Alternatives

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| A lock file of the runner's own (one whole-suite lock beside the ledger) | Independent of the conductor's module | Two locks a gate and a suite must both read, with their own stale rules; `test-run` would hold one while the runner holds the other | medium |
| Refuse a run whose slot is taken, naming the holder (the roadmap line's "or refuses") | No idle waiting process | Every caller (a gate, a train, an agent's brief) would need a retry loop; the owner's outcome is "a gate waits" | low |
| Only a whole run takes a slot; selective runs take none | No selective run ever waits | A selective run started during a whole suite still overlaps it, the overlap the line reports | low |
| A run of named files takes no slot (only `--own-files` selections are gates) | A hand-run file never waits | A named-file run of several large files overlaps a whole suite as a gate does | low |
| The caller hands its pid down in an environment variable | No process listing | An installed pack's `test-run` sets none, so the new runner under it would wait on its own caller for two hours | low |
| Keep the caller's gate entry when a whole run starts under it | No entry dropped for another pid | Two such runs each hold a gate and wait for the gates to end: a wait until the two-hour bound | low |
| A global lock so only one suite runs per machine (ADR 0037's rejected alternative) | No contention at all | A second gate waits for the whole first one; it stays rejected | low |
| A direct start reads the conducted run's gate cap | One cap per machine in a run | The runner would load the run files and the conductor's rules; a direct start counts the default instead | low |
