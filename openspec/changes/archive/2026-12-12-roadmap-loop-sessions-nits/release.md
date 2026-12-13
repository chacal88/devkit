# Release note

packs:
- devkit-openspec: patch

## `conduct` takes no `--machines`

- **devkit-openspec**: `roadmap-loop.mjs conduct` no longer accepts `--machines`, which it never read, and the
  `/devkit roadmap` skill's `conduct` command no longer passes it. A `conduct` call that still passes `--machines`
  now ends in the usage error (exit 3, `unknown option --machines`) and runs nothing. A session whose skill text is
  older than the loop it runs would hit it; a session started after the update reads the new text. `run`, `next`,
  `status`, `checkout`, `tick` and `helper-next` take the setting as before.
- **devkit-openspec**: `roadmap-loop.mjs` no longer imports `taskIdOf`, `promptOf` and `isTaskIdOf` from
  `tick-gate.mjs`, which it never used. The skill's Settings sentence on the `machines` setting now names the calls
  that take it.
- Tests: the parity test of the guard's `conductedOf` and the loop's `isConducted` also covers an item that is no
  object, an item key that is no change id and a malformed item beside a whole one. No other behaviour changes.
