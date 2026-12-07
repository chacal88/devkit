<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> fake-gh-writes-whole (after: train-record-body-bound) — found by train-record-body-bound (2026-12-06): the simulated `gh` of `test-fixtures.mjs` wrote its contents answer with `process.stdout.write` and `process.exit` in one line, which a Mac pipe cut at 64 KiB (train 72); the same pattern stays in the plain fake `gh` (the `pr view`, merged-list and fixture answers) and the fake `claude`, with small answers today; give them one whole-write helper; its test: no fixture script of `test-fixtures.mjs` writes and exits in one line

## Assumptions

- The fixture scripts of `plugins/openspec/hooks/test-fixtures.mjs` that answer on stdout and then leave are the node fake `gh` (`FAKE_GH`, installed as `gh-node.cjs`; its merged-body answer, its merged-list answer and its fixture answer in `finish`) and the fake `compozy` (`FAKE`); `SIM_GH` already has the whole-write `out` helper (train-record-body-bound) and the bash fast path `FAKE_GH_FAST` uses `printf`/`cat`, so neither is changed.
- The one helper is the `SIM_GH` loop (`fs.writeSync(1, ...)` retried on `EAGAIN`, then exit), moved into one source string in `test-fixtures.mjs` that the fixture scripts share, so a fixture script has one way to answer and leave.
- The helper writes bytes as given: the answers of the fakes stay byte for byte what they are today, and the exit codes are kept.
- A fixture script that only sets `process.exitCode` after `process.stdout.write` (`FAKE`) does not cut a pipe; it still goes through the helper so the rule has no exception.
- Answers on stderr stay as they are (short, and the fake `gh` exits right after them).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: The node fake `gh` writes each answer on stdout (the merged-PR body answer, the merged-list answer, the fixture answer) through one whole-write helper that loops on `fs.writeSync(1, ...)` and retries on `EAGAIN`, and exits with the fixture's code afterwards; a 200 KiB answer read through a pipe that is drained slowly arrives whole.
- AC-2: The fake `compozy` (`FAKE`) writes its stdout answer through the same helper; its answers and exit codes are unchanged.
- AC-3: `SIM_GH` uses the same helper source as the other fixture scripts, with no second copy of the loop in `test-fixtures.mjs`.
- AC-4: A test fails when a fixture script of `test-fixtures.mjs` writes on stdout and exits in one line (`process.stdout.write(...)` and `process.exit(...)` together, or a write followed by a bare `process.exit` with no whole-write); it is red on the current file and green after the change.
- AC-5: The suites that use the fakes (`delivery-train-next.test.mjs`, the `change-loop` suites, the `compozy-driver` suite) pass unchanged on the selected files of `node scripts/test-suite.mjs --own-files --direct`.

## Out of scope

- The bash fast path `FAKE_GH_FAST` and the stderr answers.
- Any fake outside `plugins/openspec/hooks/test-fixtures.mjs` (for example the stubs inside `status-line.test.mjs` and `kit-installer.test.mjs`), which the request does not name.
- The train record's own bound (`train-record-list-budget`).

Grill: answered by the coordinator session under the owner's delegation for coordinated changes (assumptions and ACs confirmed as written); settled from the files, no owner question left: the roadmap line (`openspec/roadmaps/train.md`, `fake-gh-writes-whole`) states the request and its test; the pattern and the existing helper are in `test-fixtures.mjs` (`SIM_GH`, `out`).
