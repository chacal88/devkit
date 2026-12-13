<!-- devkit-stage requirements result=passed attempt=1 commit=d0cfa26eb4e63fea9157dde8ebe072e471bd1b54 -->
# Requirements

## Request

> - [ ] suite-lock-in-runner (after: suite-slot-outside-a-run) — found by suite-tmpdir-symlink (2026-12-05): the whole-suite lock of a shared machine is a convention outside the repository, and three runs of one change overlapped it; make `scripts/test-suite.mjs` take and respect a machine lock itself, so a whole run and a selective run never overlap; its test: a `test-suite.test.mjs` case where a selective run started under a held whole-suite lock waits or refuses and names the holder

## Classification

domain=process type=feature flags=[architecture, contract] (confirmed: the coordinator relayed the owner's yes to the full script).

## Assumptions

- The lock is the machine's ledger of `plugins/openspec/hooks/test-slots.mjs` (`test-slots.json`), not a second lock file (stated in the ADR draft; the owner was not asked this point by itself).
- A whole run is `node scripts/test-suite.mjs` with no file argument and no `--own-files`, or an `--own-files` run that selects the whole suite. A selective run is every other run of the runner that starts a test file, a run of named files included (stated in the ADR draft; the owner was not asked this point by itself).
- A run that selects no test file takes no slot.
- A direct `node --test <file>` takes no slot.
- The lock holds on one machine, for the users of one state folder; CI needs no special case.

## Acceptance criteria

- AC-1 `selective-waits-and-names-the-holder`: a selective run of `scripts/test-suite.mjs` started while a whole suite holds the slot starts no test file until the slot is free, and prints one line that names the holder.
- AC-2 `whole-waits-for-the-selective-runs`: a whole run started while selective runs hold slots starts no test file until they end and prints one line that names them; while it waits, no new selective run starts.
- AC-3 `the-rule-holds-through-test-run`: a gate asked through `roadmap-loop.mjs test-run` waits for any whole suite, a whole suite waits for the gates, and the train's run still goes first.
- AC-4 `no-run-waits-for-its-own-caller`: a runner started inside a `test-run` command, or by a test file of a run, does not wait for the slot its caller holds; a whole run started under a gate slot holds the whole-suite slot while its files run.
- AC-5 `the-slot-is-given-back`: a run that ends, or gets SIGINT or SIGTERM while waiting or running, leaves no entry of its own and removes no other run's entry, except its caller's gate entry under AC-4.
- AC-6 `the-rule-is-written-down`: `CONTRIBUTING.md`, `docs/openspec-flow.md` and `plugins/openspec/README.md` say that the runner takes the slot itself and that a whole run and a selective run never overlap.
- AC-7 `a-nested-test-run-runs-under-the-outer-slot`: a `test-run` started inside another `test-run`'s command does not wait for the slot its caller holds (roadmap line `test-run-nested-slot`).
- AC-8 `the-slot-nits-are-closed`: `test-run` gives its slot back on SIGHUP and ends its command's process group; `testRunCmd` resolves the worktree root once and its change check says what it tests; `test-slots.test.mjs` covers the typed owner name outside the root of a main checkout and a typed call with two conducted run files; `CONTRIBUTING.md` says to run the whole suite as a background command; a `roadmap-conductor` scenario has the train going first outside a run (roadmap line `suite-slot-nits`).

## Absorbed roadmap lines

`test-run-nested-slot` and `suite-slot-nits` of `openspec/roadmaps/coordinator.md`, added by the owner's decision to group open lines by area, relayed by the coordinator session (his typed answer: `1`). One sentence of `suite-slot-nits` is left out: it asks `CONTRIBUTING.md` to say that gate runs and plain runs still start beside a whole suite, which this change reverses; the paragraph states the new rule instead.

## Out of scope

- A lock across machines.
- The `whole-suite.lock` file a session may keep by hand outside the repository.
- The CompozyOS loops.

## Owner's answers

Put to the owner by the coordinator session on 2026-12-13: "suite-lock-in-runner: do I go on the full script, with a new ADR, so the whole suite and the smaller gates never run together on the same machine? The cost is that a gate may wait 6 to 19 minutes for a whole suite. Yes, or leave it for later. I recommend yes." The owner's typed answer, as relayed: `Vamos seguir todas as recomendações para os 4 itens.`
