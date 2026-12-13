# Release note

packs:
- devkit-openspec: minor

## The test runner takes the machine's test slot itself, and a whole suite never runs beside a gate

- **devkit-openspec**: the machine's test ledger (`test-slots.mjs`) keeps a whole suite and a gate apart:
  a gate waits while a change's whole suite runs or waits, printing
  `devkit-test: waiting for a whole-suite slot (<owner>)`, and a change's whole suite waits for the gates
  in flight, printing `devkit-test: the whole suite waits for <n> test runs to end (<owners>)` and
  holding back every new gate while it waits. The train's suite still goes first. Two gates still run
  together (ADR [suite-lock-in-runner]).
- **devkit-openspec**: a `roadmap-loop.mjs test-run` started inside another one's command runs under
  the outer slot instead of waiting two hours for it; a whole suite under gates takes the whole-suite
  slot in place of every gate of its callers, and a run under both a suite and a gate runs under the
  suite. A caller is found by the process tree (a recorded slot of an ancestor
  process), so a `test-run` of an older installed pack is recognised too. `test-run` gives its slot
  back on SIGHUP too, ending its command's process group (exit 129).
- Repository: `scripts/test-suite.mjs` takes the slot itself: the whole-suite slot for a whole run, a
  gate slot for every other run that starts a test file (2 gates when started directly), named by the
  worktree's folder, or `@train` on a train branch and in every suite run of a departure (which sets
  `DEVKIT_TRAIN_REPORT_DIR`); a run whose slot is taken prints one `devkit-test:` line naming the holder
  and waits; it never refuses. A ledger it cannot lock or write ends the run with
  `devkit-test: the test-slot ledger cannot be used: <why>` and exit 1 before any test file; a slot it
  cannot give back at the end prints `devkit-test: the test slot could not be given back: <why>` and
  keeps the run's exit code. A checkout without `plugins/openspec/hooks/deliver-check.mjs` takes no slot. A third
  selective run on a machine now waits. The runner handles SIGHUP (exit 129). `CONTRIBUTING.md`, `docs/openspec-flow.md` and the pack's README
  say a whole run and a selective run never overlap.
- An installed devkit-openspec older than this release admits by the old rule and drops a waiting whole
  suite's entry when it writes the ledger: update every pack on the machine.
