<!-- devkit-stage specs result=passed attempt=1 commit=aa6d6b0b1fefc1ff132e4abd9d027a4445f98e1d -->
# Spec Delta

## ADDED Requirements

### Requirement: The step's output file holds the run's summary lines and its result
When the step is given `--output <file>` and its declared command started, the file SHALL hold only the
lines of the command's output that start `selected`, `pass`, `suite:`, `FAIL` or `LEFT`, stdout and stderr
each read by whole lines, in the order they came, then one `key: value` line each for `result`, `exit`,
`command`, `base`, `baseSha`, `branchHead` and `head`. The JSON on stdout SHALL be unchanged.

#### Scenario: A long passing log
- **WHEN** the declared command prints 6,500 lines, among them one `selected` line, one `pass 1.2s <file>` line and one `suite:` line, and lines that hold `pass` or `selected` other than at their start, and exits 0
- **THEN** the file holds those three lines in their order, then `result: passed`, `exit: 0` and the run's `command`, `base`, `baseSha`, `branchHead` and `head` as the JSON on stdout states them, and no other line
- **AND** the JSON's `tail` holds the last 80 lines of the command's output, as before

#### Scenario: A failed run keeps the failing files
- **WHEN** the declared command prints a `FAIL` line and a `LEFT` line among other lines and exits 1
- **THEN** the file holds the `FAIL` and `LEFT` lines in their order, then `result: failed` and `exit: 1` among the result fields

#### Scenario: Lines cut across chunks
- **WHEN** the command writes a `selected` line to stdout and a `suite:` line to stderr each in pieces that cut the line in two, the last stderr line with no newline at its end
- **THEN** the file holds each of those lines whole, once, and no piece of a line on its own

#### Scenario: A command ended after it started
- **WHEN** the command started and the step was interrupted by a signal, or the command was ended by a signal the step did not receive
- **THEN** the file holds the summary lines printed so far, then the result fields with `result: interrupted` or `result: error` and `exit: null`

#### Scenario: A command that never started
- **WHEN** the step answers a conflict or an error before the command started, or answers a usage error, `not-needed`, or `interrupted` before the command started
- **THEN** the file holds the answer's JSON for the conflict or the error, and is not written in the other cases, as before
