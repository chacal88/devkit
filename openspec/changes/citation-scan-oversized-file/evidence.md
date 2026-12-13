<!-- devkit-stage evidence result=passed attempt=2 commit=62700f2a24c9d6b78fe4726b0b5f2f4143a3ea5b -->
Commit: 62700f2a24c9d6b78fe4726b0b5f2f4143a3ea5b

# Evidence: citation-scan-oversized-file

## Verification

Outcome: verified. No defect found.

The verification ran no test and no suite. The test runs were made earlier under the machine's test slot, and
their extracted lines are under `proof/`. At verification, `deliver-check.mjs` has the sha256
`175871c9d361865d18d489f7e1b69d47150a0fa85c496864f71990a00894aa7f`, which `proof/mutations.txt` records for M8 to
M10, and the only change between the gate's commit (merge `73a4794c`) and the verified commit is
`merge-check.json` in the change folder. The uncommitted work is under `openspec/` only.

Review round 1 rejected the change (`review.md`). The fixes landed in `cb090d3e` (`diffEnv()` without
`GIT_DIFF_OPTS`, tests T18 to T21) and the plan was approved again (`approval.md`).

Order of the runs:

- Tasks 1.3, 1.6, 1.8, 1.9 (M1 to M7): before the first merge of `origin/main`, on plan base `9e941496` and on
  the code before the review fixes.
- The five test files again, on the fake and on real git, and M8 to M10: on the fixed code, before the merge of
  `origin/main` at `31b0f12a`.
- The gate of task 1.10: after that merge (merge commit `73a4794c`).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| own files (1.10) | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/co` with `--concurrency=3`, after the review fixes and the merge of `origin/main` at `31b0f12a`; `suite: 72 files, 5003 tests, 5003 pass, 0 fail, 1458.2s, concurrency 3`, exit 0; the 72 `selected` lines are in `proof/gate-own-files.txt` |
| real git, the five test files (1.8) | `env DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/release-merge.test.mjs plugins/openspec/hooks/deliver-check-own-files.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/git-fake.test.mjs` | pass: run with `TMPDIR=/var/tmp/co` and `--concurrency=3`, on the fixed code, before the merge of `origin/main` at `31b0f12a`; `suite: 5 files, 446 tests, 446 pass, 0 fail, 285.6s, concurrency 3`, exit 0; `proof/tests-real-git.txt` |
| check.py (1.11) | `python3 scripts/check.py` | train: proven by the train record |
| openspec validate (1.12) | `npx --no-install openspec validate citation-scan-oversized-file --type change --strict` | pass: run at this verification; `Change 'citation-scan-oversized-file' is valid`, exit 0 |

`python3 scripts/check.py` is a part of `devkit.delivery.train`, so it has the train's row. It was also run at this
verification on the change's files and answered `all checks passed`, exit 0.

### Runs cited by the criteria

- Red run (task 1.3, `proof/red-before-code.txt`), on the code of the plan base: `suite: 5 files, 441 tests, 431
  pass, 10 fail`. The ten failed tests are T1, T2, T5, T6, T8, T9, T10, T11, T12 and T14 of the Test table, as the
  plan expects.
- Green run (task 1.6, `proof/tests-after-code.txt`): `suite: 5 files, 442 tests, 442 pass, 0 fail`, exit 0; it
  names each of the 17 tests the change had then.
- Green run after the review fixes (same file): `suite: 5 files, 446 tests, 446 pass, 0 fail`, exit 0; it names
  T18 to T21.
- Mutations M1 to M7 (task 1.9) and M8 to M10 (review fixes), `proof/mutations.txt`: each turned the named tests
  red. M1 to M7 ran on the code before the fixes and were not run again.
- Real run of the two commands at commit `38095752`, before the review fixes (`proof/verify-cli.txt`).

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | A head file over 64 MiB with an added line makes the release state an error naming it, and the checker answers `blocked` with it | Release state: T1 (`release-note.test.mjs`, real git). Delivery checker: T11 (`deliver-check-own-files.test.mjs`), which asserts the step `blocked` with the exact error. Both red at the base, green in runs 1.6 and 1.8; M1 turns T1 red. | pass |
| AC-2 | `--assign` and the train's join exit 2 with that error, commit nothing and leave the worktree as it was | `--assign`: T9, and the real run of the command at `38095752` (exit 2, that error, head unchanged, clean status). Join: T10 on `numberRelease`, and the real run of `--merge` at the same commit (same answer). T9 and T10 red at the base, green in runs 1.6 and 1.8 and in the runs after the fixes. | pass |
| AC-3 | A binary file over 64 MiB that the branch changes blocks in the same way; the spec delta says so | Binary file: T2 (real git), red at the base, green after; M1 turns it red. Callers: the checker, the step and the join read the same release state, proven on the text file by T9, T10 and T11. Spec delta: the scenario "A binary file over the read buffer" in `specs/change-delivery/spec.md`, found by a text search; the delta validates (task 1.12). | pass |
| AC-4 | A deleted or renamed-away path, a gitlink and a binary file under the buffer do not block | Deleted path, old name of a rename and binary file under the buffer: T3, one labelled assertion each (run 1.6 on the fake git, run 1.8 with `DEVKIT_SUITE_GIT=real`). Gitlink: T4 (real git). M2 turns T3 and T4 red. | pass |
| AC-5 | With `diff.external` or a textconv setting that empties the diff, `contentTouched` still answers touched; a failing `git` answers touched | `diff.external` and textconv driver: T12, one labelled assertion each (with no setting and with `color.diff=always` too), red at the base, green after; M5 turns it red. Failing `git`: T13, green before and after. The inter-hunk pin of `contentTouched`: T14, red at the base and under M6. `GIT_DIFF_OPTS=-u10` does not widen the branch's hunks: T19 (real git), red under M8, green in the runs after the fixes. | pass |
| AC-6 | A wrapped citation of an unlanded ADR is refused when only one of its two lines is added; one the base holds whole is not | `ADR` line added: T5. Bracket line added: T6 (refused while unlanded, numbered once landed). Both lines held by the base: T7. T5 and T6 red at the base and under M4; T7 red under M3. Added by the review fixes: with `GIT_DIFF_OPTS=-u0` the `ADR` line alone is still read (T18, real git, red under M8); a citation in a second hunk of a file is refused (T20, red under M9); a wrapped citation across the no-newline marker is refused (T21, red under M10). All green in the runs after the fixes. | pass |
| AC-7 | With `diff.interHunkContext` set, two added lines of different hunks are not read as one wrapped citation | T8 (real git, setting 5), red at the base, green in runs 1.6 and 1.8. A blank context line under `diff.suppressBlankEmpty` also separates the two parts: T17, red under M7. See limit (a). | pass |
| AC-8 | `docs/conventions.md` holds the two rules of `conventions-git-diff-and-blocking-check-rules`, in its words | At this commit, a fixed-string count of each of the two sentences in `docs/conventions.md` prints 1, and both read as quoted on the roadmap line of `openspec/roadmaps/coordinator.md`. | pass |
| AC-9 | The spec says the merge setup row lets the change pass only with item 5 not blocked; a test holds `stop-merge-setup` for a head not in local history; the assertion of the T10 walk test that cannot fail is gone | Spec sentence: the fixed-string count of `open, item 5 not blocked and no release row` in the delta prints 1. Test: T15, green in runs 1.3, 1.6 and 1.8. Dropped assertion: the count of `indexOf('assign-release')` in `deliver-check-merge-mode.test.mjs` prints 0, and the diff removes that one line of the T10 test. | pass |

### Checks of the other tasks at this commit

- 1.1: `git merge-base --is-ancestor origin/main HEAD` exits 0 (local `origin/main` at `31b0f12a`, not fetched).
- 1.2: `node --check` passes on the five test files. Tests of the change per file: `release-note.test.mjs` 12,
  `release-merge.test.mjs` 2, `deliver-check-own-files.test.mjs` 5, `deliver-check-merge-mode.test.mjs` 1,
  `git-fake.test.mjs` 1, 21 in all (the counts of task 1.2 were written before T17 to T21). The count of the
  removed limit test is 0, and so is the count of the removed assertion.
- 1.4: `node --check` passes on `deliver-check.mjs`; the diff against `origin/main` under `plugins` and `scripts`
  lists that file and the five test files; the count of `addedLinesOf` is 0.
- 1.5: the four counts print 1, 1, 0 and 1.
- 1.7: the count prints 1.

### Limits

- (a) The `-c diff.interHunkContext=0` of `citationsOf` cannot be proven by a test while the context lines are kept
  (H-5): a joined hunk then holds the real lines between its parts. The pin of `contentTouched` is proven (T14, M6).
- (b) A failing `ls-tree` is not tested (H-5).
- (c) The mutations M1 to M7 were applied by the conducting session in a scratch copy of the tree, not by the
  implementer in the worktree as H-5 words it. The worktree's file was never edited for them.
- (d) The blank-context-line case (T17, M7) was added after task 1.4, with the plan approved again (`approval.md`).
  T17 is therefore not part of the red run of task 1.3; its red is M7.
  The same holds for T18 to T21, added by the review fixes; their red runs are M8 to M10.
- (e) The `--numstat` reads and the `--name-status` read of `contentTouched` keep the inherited environment,
  `GIT_DIFF_OPTS` included. No test sets the variable for those reads.
