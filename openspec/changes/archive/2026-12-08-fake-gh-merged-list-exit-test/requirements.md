<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> fake-gh-merged-list-exit-test (after: fake-gh-writes-whole) — found by the test-coverage review of fake-gh-writes-whole (2026-12-07), a nit: no test pins the exit code of the merged-list answer of the node fake `gh` (`fx.exit` with an array `stdout`), so dropping it stays green; its test: a case with an exit code and an array answer, red when `fx.exit` is dropped

## Assumptions

- The line to pin is the merged-list branch of the node fake `gh` (`FAKE_GH`, installed as `gh-node.cjs`) in `plugins/openspec/hooks/test-fixtures.mjs`: `answer(JSON.stringify(fx.stdout.map(project)), fx.exit === undefined ? 0 : fx.exit)` for `pr list --state merged` when the fixture `pr-list-state-merged` has an array `stdout`.
- The existing `fake-gh-writes-whole AC-1` test of `plugins/openspec/hooks/fixture-scripts.test.mjs` only reads that answer with exit 0 (the exit code is pinned there for `pr checks`, not for the merged list), so the new case goes in the same file, which the `shared` entry of `scripts/test-map.json` already maps to `test-fixtures.mjs`.
- Tests-only: `test-fixtures.mjs` and every product file stay byte for byte; the proof that the test is red is a scratch copy of the module with `fx.exit` dropped from that line, run once and recorded under `proof/`, not committed as a change to the fixture.
- The case sets `pr-list-state-merged` with `{ stdout: [...], exit: <non-zero> }` and runs `pr list --state merged --json number` through the fake `gh`; it asserts the process status equals the fixture's exit and the stdout is the projected array.

## Acceptance criteria

- AC-1: A test in `plugins/openspec/hooks/fixture-scripts.test.mjs` sets the merged-list fixture with an array `stdout` and a non-zero `exit`, runs `pr list --state merged` through the node fake `gh`, and asserts the exit status is the fixture's and the stdout is the answer projected to the requested fields.
- AC-2: That test is red when `fx.exit` is dropped from the merged-list answer of `test-fixtures.mjs` (exit becomes 0) and green on the current file; the red run is recorded in `evidence.md`.
- AC-3: No file other than `plugins/openspec/hooks/fixture-scripts.test.mjs` changes outside the change's own folder; `scripts/test-map.json` already maps the file, so it is not edited.

## Out of scope

- Any change to `test-fixtures.mjs` itself, the `EAGAIN` retry test (`whole-write-eagain-test`) and the answer-form check of T-1 (`fixture-scripts-answer-forms`).

Grill: answered by the coordinator session under the owner's delegation for coordinated changes; settled from the files, no owner question left: the roadmap line states the request and its test, the code line and the neighbouring test are in `test-fixtures.mjs` and `fixture-scripts.test.mjs`.
