<!-- devkit-stage requirements result=passed attempt=1 commit=3c33a71db70aec8d6e6105f33895c20e5c75c5bd -->
# Requirements

## Request

> found by the code-quality and test-coverage reviews of fixture-scripts-answer-forms (2026-12-07), two nits: the comments above the T-1 guard tests of `plugins/openspec/hooks/fixture-scripts.test.mjs` say a form is flagged "beside an exit" while `stdoutWrites` flags the form on any line, and the two new form tests repeat one negative assertion; its test: the comments say what the helper checks and the two form tests are one table-driven test over the three forms, still red on a helper that drops a form.

## Assumptions

- Test-only change: only `plugins/openspec/hooks/fixture-scripts.test.mjs` and, for the map, nothing else; `stdoutWrites` and `stdoutForms` live in that file and keep their behaviour (a line holding one of the three forms is flagged, whatever the other lines hold).
- The three forms are `process.stdout.write`, `console.log(` and `process.stdout.end(`.
- The comments above the guard tests say what the helper checks (a line holding the form), not "beside an exit".

## Acceptance criteria

- AC-1: The comments above the T-1 guard tests describe the helper as flagging a line that holds one of the forms, with no mention of an exit.
- AC-2: One table-driven test covers `console.log(` and `process.stdout.end(` with one row per form (the first form keeps its own AC-4 test), each row asserting the form is flagged and that `answer(x, 1);` is not, with the negative assertion written once.
- AC-3: A scratch mutation of the helper that drops one form turns the table-driven test red on that form's row; restored, it is green.

## Out of scope

- Any change to `stdoutWrites` behaviour or to `test-fixtures.mjs`.
