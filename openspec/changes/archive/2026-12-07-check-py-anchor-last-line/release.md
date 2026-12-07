# Release note

packs: []

## check.py names a locateChange anchor with no rule line after it

- Repository: `scripts/check.py` no longer stops with an `IndexError` when the
  `export function locateChange(root, id) {` anchor is the last line of
  `plugins/openspec/hooks/deliver-check.mjs`; it reports
  `plugins/panel/hooks/grammar.ts: no rule line after the ... anchor in plugins/openspec/hooks/deliver-check.mjs to compare NOT_IDS with`
  and exits 1. One `check.py panel parity` test of `plugins/openspec/hooks/guard.test.mjs` pins it.
  No pack changes.
