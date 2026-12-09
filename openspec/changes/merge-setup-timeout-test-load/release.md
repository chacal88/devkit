# Release note

packs:
- devkit-openspec: patch

## Test U7 of the read-once memo no longer races the clock under load

- **devkit-openspec**: `makeGh` in `plugins/openspec/hooks/merge-setup.mjs` takes an optional fourth
  argument, the spawner, which defaults to `spawnSync`; every caller keeps the default, so no `gh` call,
  result or memo changes. Test `board-read-fits-pane-limit U7` hands it a fake spawner that reports the
  timeout at once, so the test that a read cut by its timeout is made again no longer depends on a fake
  `gh` starting within 300 ms, and passes on a loaded machine.
