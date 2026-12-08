<!-- devkit-stage evidence result=passed attempt=1 commit=8b8a36b92e4ce1e607d687bd787fe95321dbeb97 -->
Commit: 8b8a36b92e4ce1e607d687bd787fe95321dbeb97

# Evidence

Change: `conventions-fs-error-codes`. No test suite was run for this verification; the own-files run selected no test file.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.3 | `python3 scripts/check.py` | pass: exit 0, `all checks passed` |
| 2.1 | `openspec validate conventions-fs-error-codes --strict` | pass: exit 0, `Change 'conventions-fs-error-codes' is valid` |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pass: selected no test file (3 own files); run with `env TMPDIR=/var/tmp/devkit-suite`, exit 0, output `selected no test file: 3 own files, none maps to a test`, no `suite:` line printed; `proof/own-files.txt`. A selective run, not a whole-suite pass |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | the error-code rule is stated in the `## Tests` section of `docs/conventions.md` | greps of `chmod`, `delete`, `rename`, `Linux`, `macOS`, `error code` and `effect` each print 1 in the `## Tests` section (`proof/paragraph-checks.txt`); the section is last, after `## Content`, and occurs once | pass |
| AC-2 | the one-file Mac run rule is stated | greps of `file permissions`, `one-file Mac run`, the literal `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>` and `boards` each print 1 (`proof/paragraph-checks.txt`) | pass |
| AC-3 | the documents pass the repository checks | gate 1.3: `python3 scripts/check.py` exit 0, `all checks passed` | pass |
