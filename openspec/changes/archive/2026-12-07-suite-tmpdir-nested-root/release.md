# Release note

packs: []

## The suite names a TMPDIR too long for its nested run roots

- Repository: `node scripts/test-suite.mjs` prints one `nested run root:` line when the real `TMPDIR`
  holding its run root is over 12 bytes and the run selects `plugins/openspec/hooks/test-suite.test.mjs`,
  which runs the suite again inside its own `TMPDIR`: the line names the folder, its bytes, the 12 and
  `shorten TMPDIR`, so the nested tests' false failures under a long `TMPDIR` have a named cause. The run
  root, the run and the exit code do not change. `CONTRIBUTING.md` states the 12-byte nested limit and a
  short `TMPDIR` such as `/var/tmp/ds` for gate runs. No pack changes.
