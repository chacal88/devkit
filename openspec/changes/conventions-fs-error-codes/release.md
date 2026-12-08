# Release note

packs: []

## The conventions state how a test asserts a failed filesystem call

- Repository: `docs/conventions.md` gains a `## Tests` section. A test that depends on the error code of
  a failed filesystem call (chmod, delete, rename) accepts the codes of every platform the trains run on
  (Linux and macOS) or asserts the effect instead, and a test that relies on file permissions gets a
  one-file Mac run (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`) before its change boards.
  No hook's behaviour changes. No pack changes.
