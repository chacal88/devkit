# Release note

packs:
- devkit-openspec: patch

## A session can take the machine's whole-suite or gate slot outside a roadmap run

- **devkit-openspec**: `roadmap-loop.mjs test-run --kind suite|gate -- <command>`, given neither
  `--change` nor `--train`, takes its slot of the machine's test ledger (`test-slots.mjs`) in any
  project, whether a roadmap run is conducted on the clone or not, under the ledger's rules: one whole
  suite at a time, the train first, and the gates up to their cap. The slot is named by the folder of
  the worktree the call runs in, so a waiting call prints
  `devkit-test: waiting for a whole-suite slot (<folder>)`. With no conducted run a typed gate counts 2
  gate slots and the call sets no `DEVKIT_TEST_CONCURRENCY`; inside a conducted run it takes that
  run's caps. Calls with `--change` or `--train` keep their behaviour, and a plain
  `node scripts/test-suite.mjs` stays uncapped and unrecorded. A session no longer has to build its
  own wait on another process before a whole-suite run.
- Repository: `CONTRIBUTING.md` names
  `node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- node scripts/test-suite.mjs`
  for a whole-suite run and says a `test-run` is not nested inside another; `docs/openspec-flow.md`
  and the pack's README say a typed call takes a slot outside a run.
