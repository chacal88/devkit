<!-- devkit-stage evidence result=passed attempt=1 commit=62d78a08b1ffd58296e36f814d58a951ab8104e9 -->
Commit: 62d78a08b1ffd58296e36f814d58a951ab8104e9
# Evidence

The base was merged at `25ce37bf` (origin/main `5d51b1f9`). The gate runs below were made at that commit; the commits after it
up to the verified one touch only this change's folder under `openspec/`. The conductor made the test runs; the verifier read
their output under `proof/` and ran no test suite and no test file.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.11 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, at `25ce37bf` (`proof/check.txt`), and again by the verifier at the verified commit. The command is also a part of the train's command; task 1.11 asks for this local row |
| 1.12 own files (evidence gate) | `node scripts/test-suite.mjs --own-files` | pass: the 69 `selected` lines are in `proof/own-files.txt`; `suite: 69 files, 4874 tests, 4874 pass, 0 fail, 1332.4s, concurrency 3`, exit 0, at `25ce37bf` |
| 1.8 own tests (a check, not a gate) | `node scripts/test-suite.mjs --own-files --direct` | pass: the 25 `selected` lines are in `proof/direct.txt`; `suite: 25 files, 2156 tests, 2156 pass, 0 fail, 193.7s, concurrency 3`, exit 0, at `25ce37bf` |
| 1.6 real git, T1 to T7 and merge-setup-at-base by name | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^merge-setup-(release-note\|at-base) T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` | pass: one named file, no `selected` line; `suite: 1 files, 13 tests, 13 pass, 0 fail, 6.9s, concurrency 3`, exit 0, at `a5c6f0be`, before the base merge (`proof/real-git.txt`) |

After the base merge the whole file `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` also ran alone, on the fake git, as
the conductor reported it (no output file): `suite: 1 files, 47 tests, 47 pass, 0 fail, 14.8s, concurrency 3`.

### Acceptance criteria

T1 to T7 are the tests `merge-setup-release-note T<n>` in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, a file the
1.12 run selected, in a run with no failure. R-1 is the real run in `proof/real-run.txt`, made at `a5c6f0be`, before the base
merge; the merge changed `deliver-check.mjs` elsewhere, not the merge setup row or `assignStep`.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `noted-only-at-base-assigns`: a change with a release note, no train, the workflow the one missing fact and on the local `origin/<default branch>`, its pull request open at the local head, nothing uncommitted and no conflict, gets `assign-release` with `number`, `base`, `branch` and the `release-merge.mjs --assign` command, before any work | T1 asserts `assign-release` with number 12, base `main`, branch `ship/feat` and the command, with a phase task still open and with an assigned release too. T6 gets `assign-release` through the collector and the CLI. T7: a base without the workflow keeps the stop. R-1 case 1 printed `assign-release` with `number` 12, `base` `main`, `branch` `ship/feat` and the `release-merge.mjs --assign --base main --json` command. T1 and T6 were red before the fix (`proof/red.txt`: 7 tests, 5 pass, 2 fail at `2eb39109`); mutation M5 turns T1 and T6 red, M7 turns T7 red (`proof/mutations.txt`) | pass |
| AC-2 | `noted-guards-keep-stop`: with any one of no open pull request, a delivery train, a local head ahead, an uncommitted file, a conflict, or a release state the release rows block, the same change gets `stop-merge-setup` with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml` | No open pull request: T2 (no PR, and a `CLOSED` one), R-1 case 3. Train: T3. Local head ahead: T2. Uncommitted file: T2 (in the change folder, and outside `openspec/`). Conflict: T2. Release state `error`: T4. `hand`: T4, T6, R-1 case 2. Cited ADR not landed: T4. T2 asserts step, `missing` and reason ending; T3 and T4 assert step and reason ending, not `missing`, so the verifier called `nextStep` at the verified commit for train, `error`, `hand` and unlanded: each printed `stop-merge-setup missing-unchanged=true reason-ends=true`, exit 0. Mutations M1 to M4 turn T2 or T4 red | pass |
| AC-3 | `no-note-unchanged`: a change with no release note still gets `update-branch`, and the archive phase is as before | No release note: T5 (no release step, and a release step with no note) gets `update-branch` number 12; R-1 case 4 printed `update-branch`; mutation M6 turns T5 red. Archive phase: `merge-setup-at-base T17` in `delivery-train-archives.test.mjs` (selected in the 1.12 run) asserts the train stop and, with no train, `update-branch` number 30; the diff against `5d51b1f9` does not edit `archiveNext` | pass |
