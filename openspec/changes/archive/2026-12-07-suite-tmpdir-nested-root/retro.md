<!-- devkit-stage retro result=passed attempt=2 commit=04e4baff14196148962221c49da9a31ba402b056 -->
## Retro: suite-tmpdir-nested-root

1. Went wrong: test T-4 built its base with a nested `tmpFolder` and asserted the run root stayed under it. That held on the Avell with `TMPDIR=/var/tmp/ds` (50 bytes, by luck) but not on the Mac, where the file's own `TMPDIR` is about 53 bytes: the base passed 51 bytes, the run root fell back to `/tmp` and train 86 left PR 397 out as red, twice. The plan's T-4 row stated the precondition (a base over 12 bytes and under 51) but nothing guaranteed it, and the evidence gates ran on Linux only. The fix, a plan re-approval, a base merge, a gate rerun and a stale-only re-review cost about two hours and one train.
2. Better next time: a test that asserts where a run root lands, or that needs a folder of a stated size, makes that folder with `exactTmp(bytes)`, never a nested `tmpFolder` whose size depends on the machine's `TMPDIR`; and a plan that names a byte window names the helper that keeps a test inside it. A Mac-shaped `TMPDIR` (a deep path, and a symlink to it) reproduces the failure on Linux and is run before the PR is boarded.
3. Remember: three review nits stay out of this change: the last assertion of T-1 restates the formula, the `--own-files` branch of `main()` and a run root that fell back to `/tmp` have no `main()`-level test, and T-4 asserts only the prefix of the line.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A test of where the run root lands, or that needs a sized folder, uses `exactTmp`, not a nested `tmpFolder` | bug-class | one sentence in `CONTRIBUTING.md` | project |
| 2 | Three test gaps found by the reviews | follow-up | one line of a new round in `openspec/roadmaps/train.md` | project |

## Proposed updates

### `CONTRIBUTING.md` (bug-class)
A test of `test-suite.test.mjs` that asserts where the suite's run root lands, or needs a folder of a stated size, gets it from `exactTmp(<bytes>)`; a nested `tmpFolder` has a size that follows the machine's `TMPDIR` (T-4 of suite-tmpdir-nested-root passed on Linux and failed on the Mac, train 86).
- before: the suite paragraph ends the nested-run-root sentence with `and runs on unchanged, so its nested tests may fail for that cause only.`
+ after: the same sentence, followed by `A test of that file that asserts where the run root lands, or that needs a folder of a stated size, makes it with exactTmp(<bytes>), never a nested tmpFolder, whose size follows the machine's TMPDIR.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (follow-up)
Three nits of the review of `suite-tmpdir-nested-root` that ask for behaviour the plan did not have, as one line of the round assigned to this archive (69).
- before: the file's last section is `## Round 66: follow-ups of boarded-pr-body-ac-ids` (or a later one on main when the archive is made) and `suite-tmpdir-nested-root` is `- [ ]` in Round 55.
+ after: `- [x]` on the Round 55 line, and a section `## Round 69: follow-ups of suite-tmpdir-nested-root` with `- [ ] nested-line-main-tests (after: suite-tmpdir-nested-root) — found by the test-coverage review of suite-tmpdir-nested-root (2026-12-07), three nits: the last assertion of T-1 restates the formula of runRootLimit (a tautology); the --own-files branch of main() and a run root that fell back to /tmp have no main()-level test of nestedRunRootLine; T-4 asserts only the prefix of the line, so a wrong file count would change the maximum unseen; its tests: those cases of test-suite.test.mjs, each red when the call or the count is changed`.
- Answer: approved
- Applied: yes
