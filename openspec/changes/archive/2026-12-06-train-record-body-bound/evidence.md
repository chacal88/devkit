<!-- devkit-stage evidence result=passed attempt=2 commit=ea617cba4a142ce97d1009ee466080c927f6e0bd -->
Commit: ea617cba4a142ce97d1009ee466080c927f6e0bd

# Evidence

Change `train-record-body-bound` (devkit-lite). Plan approval: delegated by the coordinator under the owner's
delegation (devkit-lite has no approval step). Suite runs are the ones saved under
`openspec/changes/train-record-body-bound/proof/`; none was re-run for this file (shared machine).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 | `node scripts/test-suite.mjs --own-files --direct` | pass: 13 selected files (review-round, delivery-train-after, -archives, -depart, -next, git-seam, guard, refused-commit, status-line, test-suite, test-tmp, train-head-gate, train-head), the `selected` lines are in `proof/1.7-gate-own-direct.txt`; `suite: 13 files, 1122 tests, 1122 pass, 0 fail, 339.3s, concurrency 3`, exit 0 |
| 1.7 | `python3 scripts/check.py` | pass: `all checks passed` (`proof/1.7-check.txt`); re-run at this commit: `all checks passed`, exit 0 |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pass: the same 13 selected files, `selected` lines in `proof/2.2-own-files.txt`; `suite: 13 files, 1122 tests, 1122 pass, 0 fail, 234.1s, concurrency 3`, exit 0 |
| 2.2 | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: see the fix rows below (attempt 2); the earlier narrowing to one file is superseded |
| 3.1 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct` (fix of the fake gh, `test-fixtures.mjs`) | pass: `proof/3.1-fix-own-direct.txt`; `suite: 26 files, 1649 tests, 1649 pass, 0 fail, 330.1s, concurrency 3` |
| 3.2 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files` | pass: `proof/3.2-fix-own-files.txt`; `suite: 26 files, 1649 tests, 1649 pass, 0 fail, 339.3s, concurrency 3` |
| 3.3 | `DEVKIT_SUITE_GIT=real env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files` | pass: `proof/3.3-fix-real-git-own-files.txt`; `suite: 26 files, 1649 tests, 1649 pass, 0 fail, 448.1s, concurrency 3` |
| 3.0 | the fix, red first | the train 72 whole-suite run (a Mac, concurrency 10) failed P9 N3 with `unreadable`: the fake gh wrote a 90 KB contents answer and called process.exit at once, and a Mac pipe takes 64 KiB. The new test `the fake gh hands a record past 65,536 characters over whole` failed red on this machine on its source assertion (`1 files, 43 tests, 42 pass, 1 fail`), and passes after `out` writes through fd 1 in a loop (`43 pass`, real git). The truncation itself shows only on a Mac pipe. |
| 2.2 | `python3 scripts/check.py` | pass: `all checks passed` (`proof/2.2-check.txt`); re-run at this commit, exit 0 |
| 2.2 | `openspec validate train-record-body-bound --type change --strict` | pass: `Change 'train-record-body-bound' is valid` (`proof/2.1-validate.txt`); re-run at this commit, exit 0 |
| extra | `python3 scripts/gen-catalog.py --check` | pass: exit 0 |
| extra | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 |
| red | tests before the code | recorded: `proof/1.2-red-archives.txt` (`suite: 1 files, 63 tests, 59 pass, 4 fail`, `train.bodyOf is not a function`) and `proof/1.3-red-next.txt` (`1 files, 42 tests, 41 pass, 1 fail`, the command lacked the `devkit-train-body.md` path) |

Diff against `bae38cbf` in `plugins` and `docs`: `plugins/openspec/hooks/train-loop.mjs` (+32), the two test files
(`delivery-train-archives.test.mjs` +71, `delivery-train-next.test.mjs` +55) and `docs/openspec-flow.md` (1 line).

Demonstration of `bodyOf` (node one-liner importing `plugins/openspec/hooks/train-loop.mjs`; the synthetic record
was 73,234 characters, three sections of 400 list lines, not 67,000): body 49,028 characters (at most 65,000),
it starts with the record's own text, its last line is the note `> devkit-train: this body is cut to fit GitHub's
limit of 65,536 characters; the last 24406 characters of the record are left out. The whole record is
`openspec/trains/4.md` on the branch `train/4`.`; a short record is returned unchanged; a record with a `## inside`
line inside a fence is cut before the section, the body has an even number of fences and does not hold the inside line.
`BODY_CHARS` is not exported (the one-liner read it as undefined); the 65,000 bound is shown by the length.

### Acceptance criteria

| Id | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | A three-leaver record over 65,536 characters gives a body of at most 65,000 characters that starts with the record and ends with the note naming `openspec/trains/<n>.md` on `train/<n>` and the characters left out | New tests in `delivery-train-archives.test.mjs` and `delivery-train-next.test.mjs` (red in `proof/1.2`, `proof/1.3`, green in `proof/1.4`, `proof/1.5`, and in the 1122-pass runs of 1.7 and 2.2); the one-liner above shows body 49,028 at most 65,000, record prefix kept, last line the note with the count 24,406 and `openspec/trains/4.md` on `train/4` | pass |
| AC-2 | A record of at most 65,000 characters gives the same command as before, `--body-file` the record, and no body file | Existing P9 N3 test and the depart `the body is the record` assertion (unedited) pass in 1.7, 2.2 and the real-git run; one-liner: a short record returned unchanged | pass |
| AC-3 | A cut never falls inside a fence; a first section over the limit leaves the head lines and the note | Archives tests (the `first section` test failed red in `proof/1.2`, passes after); one-liner on a fenced `## inside` line: body 230 characters, fences even, inside line absent | pass |
| AC-4 | The body file leaves the worktree's `git status` empty and is gone once `clean-train` removes the worktree | `delivery-train-next.test.mjs` on real git: 42 of 42 pass (`proof/2.2-real-git-next.txt`), the body path is in the worktree's git directory (`.git/worktrees/train-4/devkit-train-body.md` in the red expectation of `proof/1.3`); the full real-git `--own-files` was not run (see Gates) | pass |

Defects found: none.
