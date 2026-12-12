<!-- devkit-stage evidence result=passed attempt=1 commit=088981257a3ad7ffc5295c6b9730eb07196c99fd -->
Commit: 088981257a3ad7ffc5295c6b9730eb07196c99fd

# Evidence: guard-failure-blocks-or-opens

## Verification

The product files are those of the merge `1fabc0a9` (origin/main `e06cb94e`): `git diff --name-only 1fabc0a9..HEAD` lists
nothing outside `openspec/`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.6 names, links, language | `python3 scripts/check.py` | pass: all checks passed, exit 0 |
| 1.7 own files | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` | pass: run by the conducting session at `1fabc0a9`, not re-run here; 71 `selected` lines and the exit line (0) in `proof/own-files.txt`; `suite: 71 files, 5195 tests, 5195 pass, 0 fail, 1427.8s, concurrency 3` |
| 2.4 strict validation | `openspec validate guard-failure-blocks-or-opens --type change --strict` | pass: Change 'guard-failure-blocks-or-opens' is valid, exit 0 |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt`, head `1b23de3998bdcc7252edb09b85a9b91ca40a21a9`, numbered `docs/adr/0058-guard-bash-crash-fails-closed.md` to `docs/adr/0057-guard-bash-crash-fails-closed.md`, no conflicts, 71 `selected` lines, 71 files `pass`, `suite: 71 files, 5195 tests, 5195 pass, 0 fail, 758.6s, concurrency 10`, exit 0 (base e06cb94, branch 0889812) |

### Test runs of the change

These are the conducting session's recorded runs, read here and not repeated.

- `proof/green.txt`: the 12 tests of the pattern `guard bash dispatch:` and `conductor train pr: a rejection while
  judging` pass (`12 pass, 0 fail`, exit 0).
- `proof/red.txt`: the tests and the fix landed in one pass, so mutation M1 stands as the red run (5 red).
- `proof/mutation-m1.txt` to `proof/mutation-m8.txt`: each mutation of `guard.mjs` exits non-zero with named red tests.
  The mutations were applied and restored by a scratch script, not the Edit tool.
  `proof/mutation-restore.txt` holds the same sum of the `guard.mjs` diff before M1 and after M8.

### Real runs of the hook

Made at this commit by the verifier: real payloads piped to `node plugins/openspec/hooks/guard.mjs bash` from throwaway
folders, without `DEVKIT_BYPASS` unless named. "Crash" is a payload whose `tool_input.command` is the number 5. No stdout
in any case.

| Case | Exit | stderr |
| --- | --- | --- |
| `{"cwd":5,"tool_input":{"command":"ls"}}` | 2 | 1 line: `devkit guard: The "paths[0]" argument must be of type string. Received type number (5)` |
| crash, `schema: devkit` | 2 | 1 line: `devkit guard: cmd.split is not a function` |
| crash, `schema: devkit-lite` | 2 | 1 line: the same |
| crash, `config.yaml` that cannot be read (a folder) | 2 | 1 line: `devkit guard: EISDIR: illegal operation on a directory, read` |
| crash, `schema: spec-driven` | 1 | 1 line: `devkit guard: cmd.split is not a function` |
| crash, `openspec/changes/` with no `config.yaml` | 1 | 1 line: the same |
| crash, folder with no project | 1 | 1 line: the same |
| payload `null`, hook run from an adopted project | 2 | 1 line: `devkit guard: Cannot read properties of null (reading 'tool_input')` |
| payload `null`, hook run from a folder with no project | 1 | 1 line: the same |
| the `cwd` 5 payload, `DEVKIT_BYPASS=1` | 0 | empty |
| crash, adopted, `DEVKIT_BYPASS=1` | 0 | empty |
| `ls`, adopted | 0 | empty |
| `git reset --hard`, adopted | 2 | 1 line: `devkit guard: blocked: git reset --hard discards work. If you really need it, ask the user to run it.` |
| stdin that is not JSON | 0 | empty |

### Acceptance criteria

| Id | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | A crash that leaves adoption untold exits 2 | Real run of the `cwd` 5 payload: exit 2. The unreadable `config.yaml`, a second way adoption is untold: exit 2. Tests in `proof/green.txt`; `proof/mutation-m3.txt` turns both red. | pass |
| AC-2 | A crash or a rejection while judging in an adopted project exits 2 | Crash: real runs under `devkit` and `devkit-lite`, exit 2. Rejection: the test `guard bash dispatch: a rejection while judging a train's record in an adopted project exits 2 ...` passes in `proof/green.txt` and is red under M1 (`proof/mutation-m1.txt`). | pass |
| AC-3 | A crash in a project that clearly did not adopt exits 1 | No project: real run exit 1. No `config.yaml`: exit 1. Another schema: exit 1. Rejection from a session outside devkit (the declared limit): its test passes in `proof/green.txt`. `proof/mutation-m2.txt` turns these red. | pass |
| AC-4 | stderr is one line, `devkit guard: <err>`, no stack | Unknown, adopted and not adopted: each real run above wrote exactly one line with that prefix. The rejection path is asserted by the train record test in `proof/green.txt`. | pass |
| AC-5 | `DEVKIT_BYPASS=1` makes a crashing payload exit 0 | Real runs of two crashing payloads (unknown, adopted): exit 0, empty stderr. `proof/mutation-m6.txt` turns its test red. | pass |
| AC-6 | A normal refusal and an allowed command do not change | Refused: real `git reset --hard` run, its own message, exit 2; the awaited refusal (train record) by the test `a normal refusal keeps its own message and exit 2, on the synchronous and the awaited path` in `proof/green.txt`. Allowed: real `ls` run, exit 0, no output. The 71-file run of gate 1.7 has 0 failures. M7 and M8 turn the tests red. | pass |
| AC-7 | An ADR, drafted as `proposed` and accepted by the owner in the plan approval, records the decision and its limit | `docs/adr/0058-guard-bash-crash-fails-closed.md` has one line `- Status: accepted`, an `Accepted by` line naming the owner and the plan approval, a `Declared limit` and a citation of ADR 0004, which the branch does not edit; `decisions.md` cites the file. The `proposed` draft is recorded in `requirements.md` (its decision and plan approval sections) and `decisions.md`; git holds no commit of the draft, the record's one commit (`e953f1af`) already reads `accepted`. | pass |

No defect found.
