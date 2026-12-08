<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Make T-1 of plugins/openspec/hooks/fixture-scripts.test.mjs flag console.log( and process.stdout.end( next to an exit, not only process.stdout.write; red on a scratch script with console.log then process.exit. Tests-only.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The change edits only `plugins/openspec/hooks/fixture-scripts.test.mjs` (tests-only); `test-fixtures.mjs` and every product file stay as they are, because the module already has no `console.log(` or `process.stdout.end(` line.
- The three forms are matched as literal substrings of a source line, the way `process.stdout.write` is today; the helper `stdoutWrites` keeps its name and its `<line>: <text>` output.
- No new test file, so `scripts/test-map.json` is not edited.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `stdoutWrites` flags a line holding `console.log(`, and a line holding `process.stdout.end(`, as it flags `process.stdout.write`; a scratch script `console.log(x);\nprocess.exit(0);` returns one flagged line, and `answer(x, 1);` returns none.
- AC-2: The test is red on the scratch script with `console.log` then `process.exit` when the two new forms are removed from `stdoutWrites`, and green with them; the red run is kept as proof.
- AC-3: `stdoutWrites(MODULE)` stays empty: no fixture script of `test-fixtures.mjs` uses any of the three forms.

## Out of scope

- Changing `test-fixtures.mjs` or the whole-write helper.
- Detecting writes through other forms (`fs.writeSync`, `process.stderr.write`).
- The sibling change whole-write-eagain-test, which edits the same file.
