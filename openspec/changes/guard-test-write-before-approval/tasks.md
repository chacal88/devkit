<!-- devkit-stage tasks result=passed attempt=1 commit=4dc4a1c41b7b3fc4e0b4a3111ff84593ac1af446 -->
# Tasks

Change: `guard-test-write-before-approval` · Script: `devkit-lite` (no `design.md`) · Date: 2026-12-08 · Plan base: `origin/main` 39107512.

Edited: `plugins/openspec/hooks/guard.test.mjs` only (added cases and their comment). Not edited:
`plugins/openspec/hooks/guard.mjs` (touched only by the scratch mutations of 1.2, undone before 1.3),
`scripts/test-map.json` (no test file is added or moved, and `guard.test.mjs` is a suite file, so it
selects itself), any pack manifest.

Every check that runs a test is the conducting session's, run after the coordinator grants the
machine slot: as a background command of the tool, never with a shell `&`, with
`env TMPDIR=/var/tmp/devkit-suite` in front, and never while `/var/tmp/devkit-suite/whole-suite.lock`
exists (check it again after the run). Each gate's output and each mutation run's output is saved
under `openspec/changes/guard-test-write-before-approval/proof/` with `uptime`, extracted lines only,
home paths redacted.

Pins searched before the plan: the guard's message `no recorded plan approval` is asserted by
`plugins/openspec/hooks/guard.test.mjs` (the `lite-plan-approval T7 guard` cases) and named by
`plugins/openspec/hooks/change-loop-declared-ends.test.mjs` (the troubleshooting table of the flow
page). The change edits neither the message nor `guard.mjs`, so neither test changes; the new cases
add assertions on the same message only.

Names: every new case's name starts with `guard-test-write-before-approval `, and no existing case's
name does, so the pattern `^guard-test-write-before-approval` selects exactly the 14 new cases.

Fixtures shared by the new cases (defined once, above them): `TEST_PATHS` holds
`plugins/x/flow-check.test.mjs`, `src/a.spec.ts`, `e2e/a.spec.ts` and `tests/a.py`; `BEFORE` holds
the two states before the approval, `no approval.md` (the file's `lite3`) and `Status NEEDS-REVISION`
(`lite3` with an `approval.md` reading `- Status: NEEDS-REVISION`); `WRITERS` holds the main session,
`tdd-implementer` and `e2e-tester` (through `edit`) and a shell redirect (through `bash`, the command
`cat > <path> <<'EOF'` followed by a line `x` and a line `EOF`, as the T7 cases write it).

Test table (each variant of each criterion and its proof):

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | no `approval.md`, the main session | case `guard-test-write-before-approval AC-1 guard: no approval.md refuses a test file written by the main session`, which asserts exit 2 and the message for each of the four test paths | 1.1, 1.3, 2.1 |
| AC-1 | no `approval.md`, `tdd-implementer` | case `... AC-1 guard: no approval.md refuses a test file written by tdd-implementer`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-1 | no `approval.md`, `e2e-tester` | case `... AC-1 guard: no approval.md refuses a test file written by e2e-tester`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-1 | no `approval.md`, a shell redirect | case `... AC-1 guard: no approval.md refuses a test file written by a shell redirect`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-1 | `NEEDS-REVISION`, the main session | case `... AC-1 guard: Status NEEDS-REVISION refuses a test file written by the main session`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-1 | `NEEDS-REVISION`, `tdd-implementer` | case `... AC-1 guard: Status NEEDS-REVISION refuses a test file written by tdd-implementer`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-1 | `NEEDS-REVISION`, `e2e-tester` | case `... AC-1 guard: Status NEEDS-REVISION refuses a test file written by e2e-tester`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-1 | `NEEDS-REVISION`, a shell redirect | case `... AC-1 guard: Status NEEDS-REVISION refuses a test file written by a shell redirect`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-2 | APPROVED, the main session | case `guard-test-write-before-approval AC-2 guard: after APPROVED a test file written by the main session is allowed`, exit 0 for each of the four paths | 1.1, 1.3, 2.1 |
| AC-2 | APPROVED, `tdd-implementer` | case `... AC-2 guard: after APPROVED a test file written by tdd-implementer is allowed`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-2 | APPROVED, `e2e-tester` | case `... AC-2 guard: after APPROVED a test file written by e2e-tester is allowed`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-2 | APPROVED, a shell redirect | case `... AC-2 guard: after APPROVED a test file written by a shell redirect is allowed`, each of the four paths | 1.1, 1.3, 2.1 |
| AC-3 | the change's own folder, both states before the approval | case `guard-test-write-before-approval AC-3 guard: before the approval the change's own folder stays allowed`, which asserts exit 0 for `openspec/changes/feat/tasks.md` written by the main session in each of the two states | 1.1, 1.3, 2.1 |
| AC-3 | the adr-author's record, both states before the approval | case `guard-test-write-before-approval AC-3 guard: before the approval the adr-author's record stays allowed`, which asserts exit 0 for `docs/adr/0001-x.md` written by `adr-author` in each of the two states | 1.1, 1.3, 2.1 |
| AC-4 | refused cases red: `liteApprovalViolation` returns null | the 8 AC-1 cases fail and the other 6 pass on the mutated `guard.mjs`; output in `proof/mutation-null.txt`, a row of `evidence.md` | 1.2 |
| AC-4 | allowed-after cases red: `liteApprovalViolation` refuses an approved change | the 4 AC-2 cases fail and the other 10 pass on the mutated `guard.mjs`; output in `proof/mutation-refuse.txt`, a row of `evidence.md` | 1.2 |
| AC-5 | `guard.mjs` and `scripts/test-map.json` not in the diff | `git diff --name-only origin/main -- plugins/openspec/hooks/guard.mjs scripts/test-map.json` prints nothing | 1.2, 2.4 |
| AC-5 | existing cases unedited and green | `git diff --numstat origin/main -- plugins/openspec/hooks/guard.test.mjs` shows 0 deleted lines; gates 1.3 and 2.1 run every case of `guard.test.mjs` green | 1.3, 2.1, 2.4 |

## 1. The cases

- [x] 1.1 In `plugins/openspec/hooks/guard.test.mjs`, after the case `lite-plan-approval T7 guard: flow 1 or 2, an unpinned change and an unreadable pin keep code open` and before the comment `// train-pr-typed-and-roadmap-line: ...`, add the fixtures `TEST_PATHS`, `BEFORE` and `WRITERS` described above and the 14 cases of the test table, generated by loops over `BEFORE` and `WRITERS` for AC-1 and over `WRITERS` for AC-2 (each case builds its own `repo({ changes: { feat: ... } })`; AC-2 uses `liteApproved`). An AC-1 case asserts, for each path of `TEST_PATHS`, `code` 2 and an `err` matching the T7 regex of the message with the state's Status (`missing` or `NEEDS-REVISION`); an AC-2 case asserts `code` 0 for each path; each assertion's label names the state, the writer and the path. Above the fixtures, one comment: `// Invariant: on a flow 3 devkit-lite change a write to a product test file is refused to the main session, every agent and a shell redirect until approval.md says - Status: APPROVED (ADR 0052 decision 2), and allowed after it; the change's own folder and the adr-author's record stay open before it.`, then `// Layer: the guard (classify, violationFor, liteApprovalViolation) through its edit and bash modes. Suite: guard. Pins existing behaviour, so its red half is the scratch mutation of the plan's task 1.2.` No existing line of the file is edited or removed. Check: `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` reports pass 14 and fail 0. Covers AC-1, AC-2, AC-3.
- [x] 1.2 Conductor: red by mutation, after 1.1 is green. Mutation A: insert `return null;` as the first statement of `liteApprovalViolation` in `plugins/openspec/hooks/guard.mjs`, before its `asksLiteApproval` line, run the command of 1.1, expect fail 8 (every AC-1 case) and pass 6, and save the output as `proof/mutation-null.txt`; undo it. Mutation B: make the line `if (status === 'APPROVED') return null;` of the same function read `if (status === 'APPROVED') return 'mutated';`, run the command of 1.1, expect fail 4 (every AC-2 case) and pass 10, and save the output as `proof/mutation-refuse.txt`; undo it. After both undos `git diff --name-only origin/main -- plugins/openspec/hooks/guard.mjs` prints nothing and the command of 1.1 reports pass 14 and fail 0 again. Each mutation, as a diff, with its failing case names and counts, is its own row of `evidence.md` naming its proof file. Covers AC-4, AC-5.
- [x] 1.3 Gate: `node scripts/test-suite.mjs --own-files --direct` green (it selects `plugins/openspec/hooks/guard.test.mjs`); its `selected` lines and `suite:` line are their own `pass` row of `evidence.md`. Covers AC-1, AC-2, AC-3, AC-5.
- [x] 1.4 Gate: `python3 scripts/check.py` exits 0.

## 2. Validation

- [x] 2.1 Gate: `node scripts/test-suite.mjs --own-files` green after the last merge of the base (the evidence gate); its `selected` lines and `suite:` line are their own `pass` row of `evidence.md`. Covers AC-1, AC-2, AC-3, AC-5.
- [x] 2.2 Gate: `python3 scripts/check.py` exits 0 after the last merge of the base.
- [x] 2.3 The new cases under CI's branch variable: `env TMPDIR=/var/tmp/devkit-suite GITHUB_HEAD_REF=guard-test-write-before-approval node --test --test-name-pattern='^guard-test-write-before-approval' plugins/openspec/hooks/guard.test.mjs` reports pass 14 and fail 0; its summary lines are a row of `evidence.md`. Covers AC-1, AC-2, AC-3.
- [x] 2.4 No behaviour change: `git diff --name-only origin/main -- plugins/openspec/hooks/guard.mjs scripts/test-map.json` prints nothing, and `git diff --numstat origin/main -- plugins/openspec/hooks/guard.test.mjs` shows 0 in its deleted column. Both outputs in `evidence.md`. Covers AC-5.
- [x] 2.5 `openspec validate guard-test-write-before-approval --type change --strict` passes.
