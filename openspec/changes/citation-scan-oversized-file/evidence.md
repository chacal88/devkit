<!-- devkit-stage evidence result=passed attempt=4 commit=11e2ea7c10cd0963686c3f3d88e70166bc9939a9 -->
Commit: 11e2ea7c10cd0963686c3f3d88e70166bc9939a9

# Evidence: citation-scan-oversized-file

## Verification

Outcome: verified. No defect found.

The verification ran no test and no suite. The test runs were made earlier under the machine's test slot, and
their extracted lines are under `proof/`. The commits after the gate's commit (merge `ba9d64b1`) touch only
`openspec/`, and there is no uncommitted work outside `openspec/`.

Since the previous record, the head `11e2ea7c` was pushed and the pull request's checks passed on it: `ci` run
49162845379 (job `check`, on Linux) and `devkit-reviews` run 49162845440, both `success`. The `ci` run tested the
merge of the head into `f87627a4` (train 140), `DEVKIT_SUITE_GIT` empty, so on the fake git (the over-buffer tests
call real git themselves): `suite: 73 files, 5028 tests, 5028 pass, 0 fail, 623.7s, concurrency 3`
(`proof/ci-linux.txt`). The review round was redone on `5b21722c` (`review.md`), with both reviewers approving.

Earlier, the pull request's `check` on Linux went red on four of the change's tests, because
`repoReader.file` judged a `git show` result by its status alone: over `maxBuffer`, git can exit 0 with `ENOBUFS`.
It was fixed in `2859db66` with test T22 and mutation M11 (tasks 1.13 to 1.15), and the plan was approved again
(`approval.md`). Then `origin/main` at `9a7d7a6d` (train 139) was merged in `ba9d64b1`, with no conflict.

Order of the runs:

- Tasks 1.3, 1.6, 1.9 (M1 to M7): before the first merge of `origin/main`, on plan base `9e941496` and on the code
  before the review fixes. M8 to M10: on the code of the review round 1 fixes. All predate `2859db66`.
- Tasks 1.13 to 1.15 (T22 red, the five test files on the fake and on real git, M11): on the reader fix, before the
  merge of `origin/main` at `9a7d7a6d`.
- The five test files on real git again, and the gate of task 1.10: at `ba9d64b1`, after that merge.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| own files (1.10) | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/co` with `--concurrency=3` at `ba9d64b1`; `suite: 73 files, 5028 tests, 5028 pass, 0 fail, 1375.0s, concurrency 3`, exit 0; the 73 `selected` lines are in `proof/gate-own-files.txt`. The same command passed on Linux in CI run 49162845379 at head `11e2ea7c`; `proof/ci-linux.txt` |
| real git, the five test files (1.8) | `env DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/release-merge.test.mjs plugins/openspec/hooks/deliver-check-own-files.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/git-fake.test.mjs` | pass: run with `TMPDIR=/var/tmp/co` and `--concurrency=3` at `ba9d64b1`; `suite: 5 files, 447 tests, 447 pass, 0 fail, 311.1s, concurrency 3`, exit 0; `proof/tests-real-git-after-merge.txt` |
| check.py (1.11) | `python3 scripts/check.py` | train: proven by the train record |
| openspec validate (1.12) | `npx --no-install openspec validate citation-scan-oversized-file --type change --strict` | pass: run at this verification; `Change 'citation-scan-oversized-file' is valid`, exit 0 |

`python3 scripts/check.py` is a part of `devkit.delivery.train`, so it has the train's row. It was also run at this
verification on the change's files and answered `all checks passed`, exit 0.

### Runs cited by the criteria

- Red run (task 1.3, `proof/red-before-code.txt`), on the code of the plan base: `suite: 5 files, 441 tests, 431
  pass, 10 fail`. The ten failed tests are T1, T2, T5, T6, T8, T9, T10, T11, T12 and T14 of the Test table, as the
  plan expects.
- Green run (task 1.6, `proof/tests-after-code.txt`): `suite: 5 files, 442 tests, 442 pass, 0 fail`, exit 0; after the
  review fixes (same file): `suite: 5 files, 446 tests, 446 pass, 0 fail`, exit 0.
- Mutations M1 to M7 (task 1.9) and M8 to M10 (review fixes), `proof/mutations.txt`: each turned the named tests
  red. None was run again after `2859db66`.
- T22 red on the reader before the fix (`proof/reader-red-before.txt`): `suite: 1 files, 158 tests, 157 pass, 1 fail`,
  the one failure being T22.
- The five test files after the fix: on the fake git `suite: 5 files, 447 tests, 447 pass, 0 fail, 159.2s`
  (`proof/reader-green.txt`), on real git `447 tests, 447 pass, 0 fail, 249.6s` (`proof/reader-real-git.txt`).
- M11 (`&& !r.error` removed, `proof/reader-mutation.txt`): T22 red, `158 tests, 157 pass, 1 fail`; the file's
  `sha256sum` is the same before the edit and after the put-back.
- The five test files on real git after the merge (`proof/tests-real-git-after-merge.txt`): 447 of 447, naming every
  one of the change's 22 tests.
- CI on Linux at head `11e2ea7c` (run 49162845379, `proof/ci-linux.txt`): green, among others, the four tests that
  were red on the earlier head (`AC-1 row N4`, `AC-2 assign`, `AC-2 join`, `AC-3 state`), `AC-1 state` and T22
  (`AC-1 reader: a git show result that carries an error is no file text, whatever its status`).
- Real run of the two commands at commit `38095752`, before the review fixes and the reader fix
  (`proof/verify-cli.txt`).

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | A head file over 64 MiB with an added line makes the release state an error naming it, and the checker answers `blocked` with it | Release state: T1 (`release-note.test.mjs`, real git). Delivery checker: T11 (`deliver-check-own-files.test.mjs`), which asserts the step `blocked` with the exact error. Both red at the base, green in runs 1.6 and 1.8; M1 turns T1 red. The reader itself: T22 (injected runner; status 0 with `ENOBUFS` is no text), red before `2859db66` and under M11. T1, T11 and T22 green on real git at `ba9d64b1`. On Linux at `11e2ea7c` (CI run 49162845379): `AC-1 state`, `AC-1 row N4` and T22 green. | pass |
| AC-2 | `--assign` and the train's join exit 2 with that error, commit nothing and leave the worktree as it was | `--assign`: T9, and the real run of the command at `38095752` (exit 2, that error, head unchanged, clean status). Join: T10 on `numberRelease`, and the real run of `--merge` at the same commit (same answer). T9 and T10 red at the base, green in runs 1.6 and 1.8 and in the runs after the fixes. T9 and T10 also green on real git at `ba9d64b1`. On Linux at `11e2ea7c` (CI run 49162845379): `AC-2 assign` and `AC-2 join` green. | pass |
| AC-3 | A binary file over 64 MiB that the branch changes blocks in the same way; the spec delta says so | Binary file: T2 (real git), red at the base, green after; M1 turns it red. Callers: the checker, the step and the join read the same release state, proven on the text file by T9, T10 and T11. Spec delta: the scenario "A binary file over the read buffer" in `specs/change-delivery/spec.md`, found by a text search; the delta validates (task 1.12). T22 covers the reader that the binary case goes through; T2 and T22 green on real git at `ba9d64b1`. On Linux at `11e2ea7c` (CI run 49162845379): `AC-3 state` and T22 green. | pass |
| AC-4 | A deleted or renamed-away path, a gitlink and a binary file under the buffer do not block | Deleted path, old name of a rename and binary file under the buffer: T3, one labelled assertion each (run 1.6 on the fake git, run 1.8 with `DEVKIT_SUITE_GIT=real`). Gitlink: T4 (real git). M2 turns T3 and T4 red. T3 and T4 green on real git at `ba9d64b1`. | pass |
| AC-5 | With `diff.external` or a textconv setting that empties the diff, `contentTouched` still answers touched; a failing `git` answers touched | `diff.external` and textconv driver: T12, one labelled assertion each (with no setting and with `color.diff=always` too), red at the base, green after; M5 turns it red. Failing `git`: T13, green before and after. The inter-hunk pin of `contentTouched`: T14, red at the base and under M6. `GIT_DIFF_OPTS=-u10` does not widen the branch's hunks: T19 (real git), red under M8, green in the runs after the fixes. T12, T13, T14 and T19 green on real git at `ba9d64b1`. | pass |
| AC-6 | A wrapped citation of an unlanded ADR is refused when only one of its two lines is added; one the base holds whole is not | `ADR` line added: T5. Bracket line added: T6 (refused while unlanded, numbered once landed). Both lines held by the base: T7. T5 and T6 red at the base and under M4; T7 red under M3. Added by the review fixes: with `GIT_DIFF_OPTS=-u0` the `ADR` line alone is still read (T18, real git, red under M8); a citation in a second hunk of a file is refused (T20, red under M9); a wrapped citation across the no-newline marker is refused (T21, red under M10). All green in the runs after the fixes. T5, T6, T7, T18, T20 and T21 green on real git at `ba9d64b1`. | pass |
| AC-7 | With `diff.interHunkContext` set, two added lines of different hunks are not read as one wrapped citation | T8 (real git, setting 5), red at the base, green in runs 1.6 and 1.8. A blank context line under `diff.suppressBlankEmpty` also separates the two parts: T17, red under M7. See limit (a). T8 and T17 green on real git at `ba9d64b1`. | pass |
| AC-8 | `docs/conventions.md` holds the two rules of `conventions-git-diff-and-blocking-check-rules`, in its words | At this commit, a fixed-string count of each of the two sentences in `docs/conventions.md` prints 1, and both read as quoted on the roadmap line of `openspec/roadmaps/coordinator.md`. | pass |
| AC-9 | The spec says the merge setup row lets the change pass only with item 5 not blocked; a test holds `stop-merge-setup` for a head not in local history; the assertion of the T10 walk test that cannot fail is gone | Spec sentence: the fixed-string count of `open, item 5 not blocked and no release row` in the delta prints 1. Test: T15, green in runs 1.3, 1.6 and 1.8. Dropped assertion: the count of `indexOf('assign-release')` in `deliver-check-merge-mode.test.mjs` prints 0, and the diff removes that one line of the T10 test. T15 green on real git at `ba9d64b1`. | pass |

### Checks of the other tasks at this commit

- 1.1: `git merge-base --is-ancestor origin/main HEAD` exits 1 at this verification: the local `origin/main` is at
  `7f88c314` (train 141), past the merge of `9a7d7a6d`, which HEAD holds. See limit (h).
- 1.2: `node --check` passes on the five test files. Tests of the change per file: `release-note.test.mjs` 13,
  `release-merge.test.mjs` 2, `deliver-check-own-files.test.mjs` 5, `deliver-check-merge-mode.test.mjs` 1,
  `git-fake.test.mjs` 1, 22 in all (the counts of task 1.2 were written before T17 to T22). The count of the
  removed limit test is 0, and so is the count of the removed assertion.
- 1.4: `node --check` passes on `deliver-check.mjs`; the diff against the merged base `9a7d7a6d` under `plugins` and
  `scripts` lists that file and the five test files; the count of `addedLinesOf` is 0.
- 1.5: the four counts print 1, 1, 0 and 1.
- 1.7: the count prints 1.
- 1.14: the fixed-string count of `r.status === 0 && !r.error ? r.stdout : null` in `deliver-check.mjs` prints 1.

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
- (f) Closed by CI run 49162845379: the suite has now run on Linux on the code with the fix of `2859db66`, and passed.
  It is one run, and the over-buffer read is a race there; T22 pins the reader on any platform.
- (g) The runs of tasks 1.3 and 1.6, the mutations M1 to M10 and the real run of the two commands predate `2859db66`.
- (h) `origin/main` is not merged. The CI run above covers the head merged with `f87627a4` (train 140). The local
  `origin/main` has since moved to `7f88c314` (train 141), which no run recorded here covers. `git merge-tree` of the
  head with it is clean (exit 0), and train 141 also edits `docs/openspec-flow.md`, a file of this change.
