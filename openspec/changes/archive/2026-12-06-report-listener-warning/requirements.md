<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] report-listener-warning (after: train-failure-record) — found by train-failure-record's reviews (2026-12-05): with `DEVKIT_TRAIN_REPORT_DIR` set, every test file's output carries Node's `MaxListenersExceededWarning` lines, which can enter a failing test's 20-line fallback error; run each file with the added reporters without the warning, hiding no other warning; its test: an AC-9 case of `test-suite.test.mjs` that runs with the report folder set and finds no such line

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The warning is raised in the runner process of `node --test` (11 `end` listeners added to `[TestsStream]`, one per reporter), not in the test file's own process; a `--import` preload runs only in the file's child, so it cannot silence it (measured on Node v22.23.5).
- The fix lives in `runFile` of `scripts/test-suite.mjs`: when reporters are added beside the run's own (the `added` list, which is non-empty only with a report folder set or a judged file), the runner's arguments gain `--disable-warning=MaxListenersExceededWarning`; with no added reporter the arguments are as before (the coordinator's delegated approval, 2026-12-06).
- The option names one warning type, so every other warning still prints; the type is also off in the file's own child, which inherits the option (accepted, named in the design).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: with `DEVKIT_TRAIN_REPORT_DIR` set to a folder, a run of a file prints no line holding `MaxListenersExceededWarning` or `--trace-warnings` in its output, so a failing test's 20-line fallback error carries none.
- AC-2: with the folder set, a file that prints another warning (`process.emitWarning('x', 'OtherWarning')`) still shows that warning in the output.
- AC-3: with no report folder and no judged file, the runner's arguments are as before (no `--disable-warning`).

## Out of scope

- No change to the number of reporters, to the report's format or to the files' own output.
