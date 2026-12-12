<!-- devkit-stage evidence result=passed attempt=2 commit=962364e5ab1f43e30406cbc147f120f57e72cee6 -->
Commit: 962364e5ab1f43e30406cbc147f120f57e72cee6
# Evidence

The revised delivery (review round 1's fix). The code commit is `030f81e9`; `origin/main` `719ab3d5` was then merged once
(`13b8bb92`, merge check green in `merge-check.json`). The gates ran at `b0c279ba`; the commits from there to the verified one
change only files under this change's folder in `openspec/`. The conductor made the test runs; the verifier read their output
under `proof/` and ran no test suite and no test file. The gate runs of the first delivery are superseded and are not rows here.

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.7 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, at `b0c279ba` (`proof/check-2.txt`), and again by the verifier at the verified commit. The command is also a part of the train's command; task 2.7 asks for this local row |
| 2.8 own files (evidence gate) | `node scripts/test-suite.mjs --own-files` | pass: the 70 `selected` lines are in `proof/own-files-2.txt`; `suite: 70 files, 4731 tests, 4731 pass, 0 fail, 1552.9s, concurrency 3`, exit 0, at `b0c279ba`, run with `--concurrency=3` and `TMPDIR=/var/tmp/m`; `openspec validate merge-setup-release-note --type change --strict` valid at that commit |
| 2.5 real git, T1 to T10 by name | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` | pass: one named file, no `selected` line; `suite: 1 files, 10 tests, 10 pass, 0 fail, 11.3s, concurrency 3`, exit 0, at `13b8bb92` (`proof/real-git-2.txt`). The fake git suffices for T6 and T10: both are green on real git and on the fake (the 2.8 run holds their file) |
| 2.6 real run R-2 | `node /var/tmp/msrn/real-run-2.mjs` | pass: the five cases printed what R-2 expects, exit 0, at `13b8bb92`, on real git with the fixtures' fake `gh` (`proof/real-run-2.txt`; the scratch script is deleted) |

Other runs, not gates:

- Red run at `41d82043`, before the code edit: T8 and T10 failed, `10 tests, 8 pass, 2 fail` (`proof/red-2.txt`).
- The whole file `deliver-check-merge-mode.test.mjs` with the code edit not yet committed (header `10d8184c`), before the base merge:
  `50 tests, 50 pass, 0 fail` (`proof/file-2.txt`). After the base merge it ran alone again, as the conductor reported it (no output
  file): 50 tests, 50 pass, 0 fail.
- Mutations MA to MO: each turned the tests of its row in `tasks.md` red (`proof/mutations-2.txt`). The sum of `deliver-check.mjs`
  recorded there is the sum of the file at the verified commit.

### Acceptance criteria

T1 to T10 are the tests `merge-setup-release-note T<n>` in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, a file the
2.8 run selected, in a run with no failure. R-2 is the real run of the 2.6 row.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `noted-only-at-base-assigns`: a noted change with the workflow the one missing fact and on the local `origin/<default branch>`, no train, PR open, no conflict and no release row blocking, goes on to its work and gets `assign-release` with `number`, `base`, `branch` and the command at the place of row N5, once the PR is at the local head with nothing uncommitted, never `wait-checks` or `enable-auto-merge` while the workflow is missing; on a branch behind that base the command exits 0 and commits the workflow at `HEAD`, and the next step is neither `assign-release` nor `stop-merge-setup` | Step and four fields: T1, T6. Another base: T9 (`master`). Work first: T8 (phase open gives `implement`). After `commit` and `push`: T10 and R-2 case 1 (steps `implement,gate,implement,gate,commit,verify,commit,review,push,assign-release`). Never a later step: T1 (check pending, release current, release assigned on an earlier base). Base without the workflow: T7. Collector and CLI: T6. Command on a branch behind: T10, and R-2 case 1 (`exit=0`, `workflow-at-head=yes`, `base-ancestor=yes`, next `enable-auto-merge`, `merge.setup` ok) | pass |
| AC-2 | `noted-guards-keep-stop`: with no open PR, a delivery train, a conflict or a release state the release rows block, `stop-merge-setup` with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`; a head ahead or an uncommitted file gets `push` or `commit` first | No open PR: T2 (no PR, `CLOSED`), R-2 case 3. Train: T3. Conflict: T2. `error`: T4. `hand`: T4, T6, R-2 case 2. Cited ADR not landed: T4. T2 asserts `missing`; T3 and T4 assert step and reason ending only, so the verifier called `nextStep` at the verified commit with a scratch script for train, `error`, `hand` and unlanded: each printed `stop-merge-setup missing-unchanged=true reason-ends=true`, exit 0. Head ahead gives `push`: T8, R-2 case 5 (then `assign-release`). Uncommitted in the change folder gives `push`, outside `openspec/` gives `commit`: T8 | pass |
| AC-3 | `no-note-unchanged`: a change with no release note still gets `update-branch`, and the archive phase is as before | No note: T5 (no release step, step with no note, and a file uncommitted outside `openspec/`), R-2 case 4 (`update-branch`, number 12). Archive phase: `merge-setup-at-base T14`, `T15`, `T16` (`deliver-check-archive-phase.test.mjs`) and `T17` (`delivery-train-archives.test.mjs`), both files selected in the 2.8 run; the diff of `deliver-check.mjs` against `origin/main` has no changed line naming `setupStep` | pass |

### Where the step sits, a fact from before this change

Row N5's place is not literally the last step before `enable-auto-merge`, which is where ADR 0034 decision 1 words
`assign-release`: row N5 on `main` already gives it earlier for a branch behind its base, and row N6 assigns again there when the
release is not current (`tasks.md` D-10). This change adds one case to row N5's place and does not change row N6.
