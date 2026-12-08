<!-- devkit-stage evidence result=passed attempt=2 commit=3ecbf558733859e9632a831f182886d5c5654873 -->
Commit: 3ecbf558733859e9632a831f182886d5c5654873

# Evidence

Change: `guard-test-write-before-approval`. The summaries below were read from the files under `proof/` (extracted lines only, no raw transcripts).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.1 | `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: after both mutations were undone, `tests 14 / pass 14 / fail 0` (`proof/after-undo.txt`): 8 AC-1 cases, 4 AC-2 cases, 2 AC-3 cases, all `✔` |
| 1.2 | `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: mutation A, `return null;` as the first statement of `liteApprovalViolation` in `plugins/openspec/hooks/guard.mjs`, before its `asksLiteApproval` line: `tests 14 / pass 6 / fail 8` (`proof/mutation-null.txt`); the 8 failing cases are every AC-1 case (`no approval.md refuses ...` and `Status NEEDS-REVISION refuses ...`, each for the main session, `tdd-implementer`, `e2e-tester` and a shell redirect); the AC-2 and AC-3 cases stay green |
| 1.2 | `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: mutation B, the line `if (status === 'APPROVED') return null;` of the same function made to read `if (status === 'APPROVED') return 'mutated';`: `tests 14 / pass 10 / fail 4` (`proof/mutation-refuse.txt`); the 4 failing cases are every AC-2 case (`after APPROVED a test file written by ... is allowed`, for the main session, `tdd-implementer`, `e2e-tester` and a shell redirect), each `2 !== 0`; the AC-1 and AC-3 cases stay green |
| 1.2 | `git diff --name-only origin/main -- plugins/openspec/hooks/guard.mjs` | pass: printed nothing after both mutations were undone (both mutations were undone) |
| 2.3 | `env TMPDIR=/var/tmp/devkit-suite GITHUB_HEAD_REF=guard-test-write-before-approval node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: `tests 14 / pass 14 / fail 0` (`proof/head-ref.txt`) |
| 1.3 | `node scripts/test-suite.mjs --own-files --direct` | pass: `selected` lines: `git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` and `unnumbered-adr-citations.test.mjs` (all under `plugins/openspec/hooks/`), each by `plugins/openspec/hooks/guard.test.mjs`; `suite: 5 files, 472 tests, 472 pass, 0 fail, 65.7s, concurrency 10` (`proof/gate-direct.txt`) |
| 1.4 | `python3 scripts/check.py` | pass: exit 0, output `all checks passed` |
| 2.1 | `node scripts/test-suite.mjs --own-files` | pass: `selected` lines: `git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` and `unnumbered-adr-citations.test.mjs` (all under `plugins/openspec/hooks/`), each by `plugins/openspec/hooks/guard.test.mjs`; `suite: 5 files, 472 tests, 472 pass, 0 fail, 65.4s, concurrency 10` (`proof/gate-own.txt`); the base is merged and no merge has happened since |
| 2.2 | `python3 scripts/check.py` | pass: exit 0, output `all checks passed`; the base is merged and no merge has happened since |
| 2.4 | `git diff --name-only origin/main -- plugins/openspec/hooks/guard.mjs scripts/test-map.json` | pass: exit 0, printed nothing |
| 2.4 | `git diff --numstat origin/main -- plugins/openspec/hooks/guard.test.mjs` | pass: `49	0	plugins/openspec/hooks/guard.test.mjs` (49 added, 0 deleted) |
| 2.5 | `openspec validate guard-test-write-before-approval --type change --strict` | pass: `Change 'guard-test-write-before-approval' is valid` (exit 0) |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | no approval.md or a not-APPROVED one: test-file writes refused for the main session, `tdd-implementer`, `e2e-tester` and a shell redirect | 8 cases (no `approval.md` and `Status NEEDS-REVISION`, each of the 4 writers) pass in `proof/after-undo.txt` (14/14) and in `proof/head-ref.txt` (14/14) | pass |
| AC-2 | after `- Status: APPROVED` the same writes are allowed | 4 cases pass in `proof/after-undo.txt` and `proof/head-ref.txt` | pass |
| AC-3 | the change's own folder and the adr-author's record stay allowed before approval | 2 cases pass in `proof/after-undo.txt` and `proof/head-ref.txt` | pass |
| AC-4 | each refused case goes red under mutation A; each allowed-after case goes red under mutation B | mutation A: the 8 AC-1 cases fail, 6 pass (`proof/mutation-null.txt`); mutation B: the 4 AC-2 cases fail, 10 pass (`proof/mutation-refuse.txt`); both undone, `guard.mjs` absent from the diff against `origin/main` | pass |
| AC-5 | `guard.mjs` and `scripts/test-map.json` not in the diff; existing cases unedited and green | `git diff --name-only origin/main -- plugins/openspec/hooks/guard.mjs scripts/test-map.json` printed nothing; `git diff --numstat origin/main -- plugins/openspec/hooks/guard.test.mjs` shows 49 added, 0 deleted; gates 1.3 and 2.1 ran every case of `guard.test.mjs` green (472 pass, 0 fail) | pass |
