<!-- devkit-stage evidence result=passed attempt=1 commit=b3ae922e50ffe0c9b907a0c00b7a0ad9dfed470f -->
Commit: b3ae922e50ffe0c9b907a0c00b7a0ad9dfed470f

# Evidence

Change: `conventions-fs-error-codes`. The base `03fa3004` is merged. No test suite was run for this verification; the own-files run selected no test file. The `## Tests` section of `docs/conventions.md` is the base's, and this change's paragraph is its last bullet (the headings are Layout, Naming, Frontmatter, Content, Tests).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.3 | `python3 scripts/check.py` | pass: exit 0, `all checks passed` |
| 2.1 | `openspec validate conventions-fs-error-codes --strict` | pass: exit 0, `Change 'conventions-fs-error-codes' is valid` |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pass: selected no test file (10 own files); run with `env TMPDIR=/var/tmp/devkit-suite`, exit 0, output `selected no test file: 10 own files, none maps to a test`, no `suite:` line printed; `proof/own-files.txt`. A selective run, not a whole-suite pass |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | the error-code rule is stated in the `## Tests` section of `docs/conventions.md` | greps of `chmod`, `delete`, `rename`, `Linux`, `macOS`, `error code` and `effect` each print 1 in the `## Tests` section (`proof/paragraph-checks.txt`, regenerated after the base merge); the section is last, after `## Content`, and `## Tests` occurs once | pass |
| AC-2 | the one-file Mac run rule is stated | greps of `file permissions`, `one-file Mac run`, the literal `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>` and `boards` each print 1 (`proof/paragraph-checks.txt`, regenerated after the base merge) | pass |
| AC-3 | the documents pass the repository checks | gate 1.3: `python3 scripts/check.py` exit 0, `all checks passed`; gate 2.1: `openspec validate conventions-fs-error-codes --strict` exit 0 | pass |
