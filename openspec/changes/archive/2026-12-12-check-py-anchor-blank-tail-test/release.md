# Release note

packs: []

## check.py's anchor test pins an anchor followed only by blank lines

- Repository: the `check.py panel parity` anchor test of `plugins/openspec/hooks/guard.test.mjs`
  gains a third edit, the `locateChange` anchor followed by two line breaks and nothing else, so a
  regression of `scripts/check.py`'s blank-only condition to a line count goes red. No pack changes.
