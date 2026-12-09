<!-- devkit-stage requirements result=passed attempt=1 commit=aa6d6b0b1fefc1ff132e4abd9d027a4445f98e1d -->
# Requirements

## Request

> declared by the retro of change-state-other-machine (2026-12-08): `train-head.mjs --output` writes the full 6,500 line run log to the file it is given, which the repository, being public, refuses under `proof/` (extracted lines only), so the session cut it by hand before committing. The script keeps only the `selected`, `pass` and `suite:` lines and the result fields in that file. Test: a run on a sample change leaves a file with those lines and no raw log.

## Assumptions

- The file of `--output` after a run whose command started holds the extracted lines of the command's output, in the order they came, then the result fields. The raw log is not kept; the JSON `tail` on stdout still holds the last 80 lines as before.
- A line is kept when it starts with `selected`, `pass` or `suite:` (the lines `scripts/test-suite.mjs` prints), and also with `FAIL` or `LEFT`, the summary lines of a file that did not pass, so a red head leaves its cause in the file (the `fix-train-head` hand-off reads it).
- The result fields are `result`, `exit`, `command`, `base`, `baseSha`, `branchHead` and `head`, one `key: value` line each, after the extracted lines.
- The conflict and error JSON that a run whose command never started leaves in the file is unchanged.

## Acceptance criteria

- AC-1: A run whose command prints a long log with `selected`, `pass` and `suite:` lines leaves, in the `--output` file, those lines and the result fields, and no other line of the log.
- AC-2: A failed run (exit 1) keeps the `FAIL` and `LEFT` lines too, and the result fields hold `result: failed` and the exit code.
- AC-3: Output that arrives in chunks cutting a line in two is still extracted by whole lines, stdout and stderr each.
- AC-4: The file of a run whose command never started, and the cases that leave no file, are as before.

## Out of scope

- Changing `test-suite.mjs` output, the JSON on stdout or the `tail`.
