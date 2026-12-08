<!-- devkit-stage evidence result=passed attempt=1 commit=4dc4a1c41b7b3fc4e0b4a3111ff84593ac1af446 -->
Commit: 4dc4a1c41b7b3fc4e0b4a3111ff84593ac1af446 (uncommitted changes)

# Evidence

Change: `guard-test-write-before-approval`. Rows for the gate tasks 1.3, 1.4, 2.1, 2.2, 2.4 and 2.5 are added later by the conductor. The summaries below were read from the files under `proof/` (extracted lines only, no raw transcripts).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.1 | `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: after both mutations were undone, `tests 14 / pass 14 / fail 0` (`proof/after-undo.txt`): 8 AC-1 cases, 4 AC-2 cases, 2 AC-3 cases, all `✔` |
| 1.2 | `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: mutation A, `return null;` as the first statement of `liteApprovalViolation` in `plugins/openspec/hooks/guard.mjs`, before its `asksLiteApproval` line: `tests 14 / pass 6 / fail 8` (`proof/mutation-null.txt`); the 8 failing cases are every AC-1 case (`no approval.md refuses ...` and `Status NEEDS-REVISION refuses ...`, each for the main session, `tdd-implementer`, `e2e-tester` and a shell redirect); the AC-2 and AC-3 cases stay green |
| 1.2 | `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: mutation B, the line `if (status === 'APPROVED') return null;` of the same function made to read `if (status === 'APPROVED') return 'mutated';`: `tests 14 / pass 10 / fail 4` (`proof/mutation-refuse.txt`); the 4 failing cases are every AC-2 case (`after APPROVED a test file written by ... is allowed`, for the main session, `tdd-implementer`, `e2e-tester` and a shell redirect), each `2 !== 0`; the AC-1 and AC-3 cases stay green |
| 1.2 | `git diff --name-only origin/main -- plugins/openspec/hooks/guard.mjs` | pass: printed nothing after both mutations were undone (both mutations were undone) |
| 2.3 | `env TMPDIR=/var/tmp/devkit-suite GITHUB_HEAD_REF=guard-test-write-before-approval node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` | pass: `tests 14 / pass 14 / fail 0` (`proof/head-ref.txt`) |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | no approval.md or a not-APPROVED one: test-file writes refused for the main session, `tdd-implementer`, `e2e-tester` and a shell redirect | 8 cases (no `approval.md` and `Status NEEDS-REVISION`, each of the 4 writers) pass in `proof/after-undo.txt` (14/14) and in `proof/head-ref.txt` (14/14) | pass |
| AC-2 | after `- Status: APPROVED` the same writes are allowed | 4 cases pass in `proof/after-undo.txt` and `proof/head-ref.txt` | pass |
| AC-3 | the change's own folder and the adr-author's record stay allowed before approval | 2 cases pass in `proof/after-undo.txt` and `proof/head-ref.txt` | pass |
| AC-4 | each refused case goes red under mutation A; each allowed-after case goes red under mutation B | mutation A: the 8 AC-1 cases fail, 6 pass (`proof/mutation-null.txt`); mutation B: the 4 AC-2 cases fail, 10 pass (`proof/mutation-refuse.txt`); both undone, `guard.mjs` absent from the diff against `origin/main` | pass |
