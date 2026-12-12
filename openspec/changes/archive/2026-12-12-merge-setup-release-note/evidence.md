<!-- devkit-stage evidence result=passed attempt=5 commit=6774d6fb3939bb00a37265460ec57307b54afbcd -->
Commit: 6774d6fb3939bb00a37265460ec57307b54afbcd
# Evidence

The revised delivery (review round 1's fix), after a second base merge and one more test. Since the previously verified
`50416015`: `origin/main` `96a99218` was merged (`c56c5c78`, no conflict; merge check green in `merge-check.json`, recorded at
`17857424`), and test T11 was added (`2a0e5a0e`). The merge changed product code, `deliver-check.mjs` (its citation functions) and
`release-merge.mjs` among it; the diff of `deliver-check.mjs` from `13b8bb92` to the verified commit has no hunk in `nextStep`.
The check and the evidence gate ran at `17857424`, and the real git run of T1 to T11 on the merged code at `4266fab8`; from
`17857424` to the verified commit only files under this change's folder in `openspec/` changed. `HEAD` lacks no commit of the
local `origin/main`. The conductor made the test runs; the verifier read the output under `proof/` and ran no test suite and no
test file. Earlier gate runs are superseded and are not rows here, except the earlier real git run and the real run R-2, both
made at `13b8bb92`: **before** this merge changed `deliver-check.mjs`, and before the two cases added to T8 (`397f469a`) and T11.
Those two do not cover the merged code or those tests. R-2 was not run again.

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.7 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, at `17857424` (`proof/check-5.txt`), and again by the verifier at the verified commit with this file revised, exit 0. The command is also a part of the train's command; task 2.7 asks for this local row |
| 2.8 own files (evidence gate) | `node scripts/test-suite.mjs --own-files` | pass: the 70 `selected` lines are in `proof/own-files-5.txt`; `suite: 70 files, 4800 tests, 4800 pass, 0 fail, 1107.9s, concurrency 3`, exit 0, at `17857424`; `openspec validate merge-setup-release-note --type change --strict` valid at that commit (`proof/check-5.txt`) |
| 2.5 real git, T1 to T11 by name, on the merged code | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` | pass: one named file, no `selected` line; `suite: 1 files, 11 tests, 11 pass, 0 fail, 12.0s, concurrency 6`, exit 0, at `4266fab8` (`proof/real-git-6.txt`) |
| 2.5 real git, T1 to T10 by name (earlier, before the merge) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` | pass: one named file, no `selected` line; `suite: 1 files, 10 tests, 10 pass, 0 fail, 11.3s, concurrency 3`, exit 0, at `13b8bb92` (`proof/real-git-2.txt`). Made before the merge of `96a99218` changed `deliver-check.mjs`, and before the two T8 cases and T11; the row above covers the merged code. On the code of that commit, T6 and T10 were green on real git |
| 2.6 real run R-2 | `node /var/tmp/msrn/real-run-2.mjs` | pass: the five cases printed what R-2 expects, exit 0, at `13b8bb92`, on real git with the fixtures' fake `gh` (`proof/real-run-2.txt`; the scratch script is deleted). Made before the merge of `96a99218` changed `deliver-check.mjs` and `release-merge.mjs`: it does not cover the merged code |

Other runs, not gates:

- Red run at `41d82043`, before the code edit: T8 and T10 failed, `10 tests, 8 pass, 2 fail` (`proof/red-2.txt`).
- The whole file `deliver-check-merge-mode.test.mjs` with the code edit not yet committed (header `10d8184c`), before the base merge:
  `50 tests, 50 pass, 0 fail` (`proof/file-2.txt`). After the base merge it ran alone again, as the conductor reported it (no output
  file): 50 tests, 50 pass, 0 fail.
- The same file with the two new T8 cases, `deliver-check.mjs` as at `e64b8e30`: `50 tests, 50 pass, 0 fail`, exit 0
  (`proof/file-3.txt`).
- Mutations MA to MO: each turned the tests of its row in `tasks.md` red (`proof/mutations-2.txt`), on `deliver-check.mjs` as it
  was before the merge of `96a99218`; they were not run again on the merged file.
- Row order, two further mutations (`proof/mutations-3.txt`, labelled MA and MB there, apart from those above): each moves the
  `assign-release` line of `nextStep` up, and each turned T8 red, `49 pass, 1 fail`, before the merge of `96a99218`. The file was
  restored, with the sum it had before the mutations.
- T11, on the merged code: the whole file `deliver-check-merge-mode.test.mjs` with the test, `51 tests, 51 pass, 0 fail`, exit 0
  (`proof/file-4.txt`).
- T11's mutations (`proof/mutations-4.txt`), one for each side of the condition that joins this change's `byRelease` with the
  wrapped-citation detection `main` brought into `citationsOf`: MC (`citationsOf` reads citations with a one-line regex) turned
  T11 red, `50 pass, 1 fail`; MD (the unlanded-citation guard removed from `byRelease`) turned T4 and T11 red, `49 pass, 2 fail`.
  The file was restored, with the sum of the file at the verified commit.

### Acceptance criteria

T1 to T11 are the tests `merge-setup-release-note T<n>` in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, a file the
2.8 run selected, in a run with no failure. T1 to T11 also passed on real git on the merged code (the first 2.5 row). R-2 is the real run of the
2.6 row, made before the merge and not run again: on the merged code its cases are proven by the tests only (case 1 by T10, which runs the step's command; case 2 by T4 and T6; case 3 by T2; case 4 by T5;
case 5 by T8).

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `noted-only-at-base-assigns`: a noted change with the workflow the one missing fact and on the local `origin/<default branch>`, no train, PR open, no conflict and no release row blocking, goes on to its work and gets `assign-release` with `number`, `base`, `branch` and the command at the place of row N5, once the PR is at the local head with nothing uncommitted, never `wait-checks` or `enable-auto-merge` while the workflow is missing; on a branch behind that base the command exits 0 and commits the workflow at `HEAD`, and the next step is neither `assign-release` nor `stop-merge-setup` | Step and four fields: T1, T6. Another base: T9 (`master`). Work first: T8 (phase open gives `implement`). After `commit` and `push`: T10 and R-2 case 1 (steps `implement,gate,implement,gate,commit,verify,commit,review,push,assign-release`). Row order, after verify and review: T8 cases `evidence missing` gives `verify` and `a review missing` gives `review`; with the line moved above the verify row T8 fails on `assign-release` for `verify`, and moved between the verify and review rows it fails on `assign-release` for `review` (`proof/mutations-3.txt`). Never a later step: T1 (check pending, release current, release assigned on an earlier base). Base without the workflow: T7. Collector and CLI: T6. Command on a branch behind: T10, and R-2 case 1 (`exit=0`, `workflow-at-head=yes`, `base-ancestor=yes`, next `enable-auto-merge`, `merge.setup` ok). A cited ADR that has landed on the base, its citation wrapped over two lines, does not keep the stop: T11 walks to `assign-release` with `unlanded` empty | pass |
| AC-2 | `noted-guards-keep-stop`: with no open PR, a delivery train, a conflict or a release state the release rows block, `stop-merge-setup` with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`; a head ahead or an uncommitted file gets `push` or `commit` first | No open PR: T2 (no PR, `CLOSED`), R-2 case 3. Train: T3. Conflict: T2. `error`: T4. `hand`: T4, T6, R-2 case 2. Cited ADR not landed: T4, and with the citation wrapped over two lines T11 (`stop-merge-setup` as the only step, `unlanded` naming the record, the reason ending as required). T2 asserts `missing`; T3 and T4 assert step and reason ending only, so the verifier called `nextStep` at `962364e5` (no hunk of `deliver-check.mjs` since is in `nextStep`; not run again after the merge) with a scratch script for train, `error`, `hand` and unlanded: each printed `stop-merge-setup missing-unchanged=true reason-ends=true`, exit 0. Head ahead gives `push`: T8, R-2 case 5 (then `assign-release`). Uncommitted in the change folder gives `push`, outside `openspec/` gives `commit`: T8 | pass |
| AC-3 | `no-note-unchanged`: a change with no release note still gets `update-branch`, and the archive phase is as before | No note: T5 (no release step, step with no note, and a file uncommitted outside `openspec/`), R-2 case 4 (`update-branch`, number 12). Archive phase: `merge-setup-at-base T14`, `T15`, `T16` (`deliver-check-archive-phase.test.mjs`) and `T17` (`delivery-train-archives.test.mjs`), both files selected in the 2.8 run; the diff of `deliver-check.mjs` against `origin/main` has no changed line naming `setupStep` | pass |

### Where the step sits, a fact from before this change

Row N5's place is not literally the last step before `enable-auto-merge`, which is where ADR 0034 decision 1 words
`assign-release`: row N5 on `main` already gives it earlier for a branch behind its base, and row N6 assigns again there when the
release is not current (`tasks.md` D-10). This change adds one case to row N5's place and does not change row N6.

### Third review round

The owner was asked, through the coordinating session, whether to allow a third review round for the missing test
(`merge-setup-release-note`: allow or not; recommended allow), in one message with four other pending questions. The owner's typed
answer, verbatim: "Aprovo todos itens". It was relayed by the coordinating session, not typed in the session that records it here.
