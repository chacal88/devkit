<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] train-failure-record (after: git-seam-tests) — found by git-seam-tests' delivery (2026-11-29): train 32 went red on one test of `git-seam.test.mjs` and recorded only the file's name and count; the failing test's name, its error and the file's TAP were found by rebuilding the train's head by hand. The train keeps, in `openspec/trains/<n>.md` or beside it, the name and the error of each failing test and the TAP of each failing file, with a test that a red departure names them.

## Classification

domain=process type=feature flags=[contract, architecture] (confirmed)

## Assumptions

Confirmed by the coordinator's session on the owner's standing delegation (`Você tem que responder. Eu não vou responder.`).

- The train record stays `openspec/trains/<n>.md`; each failing test file's TAP is kept beside it as a file under `openspec/trains/<n>/`, ending in `.tap`, committed on the train branch with the record.
- `plugins/openspec/hooks/deliver-check.mjs#trainCheck` and the `reviews-check` spec accept the folder `openspec/trains/<n>/` of the train's own number. This change is planned on top of the allowlist shape of the sibling change `train-ci-citation-allowlist` and lands after it.
- The capture works for any project's suite command: the departure passes a report folder to the suite in the environment variable `DEVKIT_TRAIN_REPORT_DIR`; `scripts/test-suite.mjs` writes into it; a suite that writes nothing keeps today's last 80 lines and nothing else.
- In a bisection the kept details are those of the run of the smallest red prefix, the same run whose output tail is kept today.
- Limits: at most 20 lines of error per failing test, at most 50 failing tests named (the rest counted), at most 256 KB per TAP file (the end is kept, with a first line saying it was cut), at most 20 TAP files (the rest named). Added by the plan under ADR [train-failure-record] decision 5: at most 40,000 characters of failing-test text in one record (the further tests counted), so the record, which is the train pull request's body, stays under GitHub's limit.
- A failure of a part of the suite command that writes no report (`python3 scripts/check.py`) keeps only today's output tail.

## Acceptance criteria

- AC-1: when a departure takes a change off the train because the suite is red, `openspec/trains/<n>.md` names, for that change, the file, the name and the error of each failing test of the smallest red prefix's run.
- AC-2: the same departure keeps the TAP of each failing test file under `openspec/trains/<n>/`, committed on the train branch with the record, and the record names each kept file.
- AC-3: an emptied train keeps the same names, errors and TAP files beside its record under the git common dir, creating no commit and leaving the root checkout's status unchanged.
- AC-4: a `base-red` departure writes a record outside the checkout, as the emptied train does, with the same names, errors and TAP files, and its reply names where it is; no train departs and no change is taken off.
- AC-5: a red `depart --update` rewrites and commits the train record with the same names and errors, and commits the TAP files beside it.
- AC-6: `devkit-reviews` (`deliver-check --ci`) on a train accepts commits that add or edit files under `openspec/trains/<n>/` of its own number, and still refuses any path under another train's folder.
- AC-7: past each limit of the assumptions, the record says what was left out (the count of further tests, the names of further files, the cut line of a TAP file).
- AC-8: a suite command that writes no report leaves the record as today (the output tail) and the departure's result unchanged.
- AC-9: `scripts/test-suite.mjs` writes the report only when `DEVKIT_TRAIN_REPORT_DIR` is set, and the test files it runs do not inherit that variable.
- AC-10: a test shows a red departure whose record names the failing tests and keeps their files' TAP.

## Out of scope

- Failures of `python3 scripts/check.py` or of any suite part that writes no report, beyond today's tail.
- The train's draft boarding, the CI citation allowlist, the head gate and the other roadmap lines.
- Changing the bisection, the boarding rules or the suite's selection.

## Questions asked

Asked to the coordinator's session; the answers are its own, on the owner's delegation above.

1. [scope] Where do the details live? → Names and errors in the record; TAP files in `openspec/trains/<n>/`, committed on the train; `trainCheck` and `reviews-check` accept the folder; the change lands after `train-ci-citation-allowlist`.
2. [scope] Any suite command, or devkit's runner only? → Any, through `DEVKIT_TRAIN_REPORT_DIR`; a silent suite keeps today's tail.
3. [edges] Which red departures? → The leaving culprit, the emptied train, a red `depart --update` and `base-red` (record outside the checkout); in a bisection, the smallest red prefix's run.
4. [edges] Limits? → 20 error lines per test, 50 tests named, 256 KB per TAP keeping the end, 20 TAP files.
5. [scope] `scripts/check.py` failures? → Out of scope; only the tail.

### Answered by triage

1. [project rules] Do any ADRs or specs fix the train record's shape or contents this change must respect or amend? → Yes: the record holds the result and every boarded and left change, a leaving culprit carries the failure attached, the train pull request body is the record, and the train's own commits may touch only a listed set of paths that a new folder must be added to. (source: `openspec/specs/delivery-train/spec.md:203-219`)
