<!-- devkit-stage proposal result=passed attempt=2 commit=0c6a9fb5d8de41543c2e18b3d4f56f612d2de4b3 -->
# Proposal

Change: `train-failure-record` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `decisions.md`, `release.md`). Base: the branch was cut from `ab50de69`;
`origin/main` is at `02f69625`, which adds only three lines to `openspec/roadmaps/coordinator.md`, a
file this change does not touch. The record is `docs/adr/train-failure-record.md`, cited
`ADR [train-failure-record]`, the adr-author's draft that `decisions.md` lists; the delivery numbers it
at the merge (`release.md`, ADR 0034).

**Order with the siblings of round 33.** The coordinator fixed the landing order:
`train-ci-citation-allowlist` first, `train-draft-boarding` second, this change third. This change is
planned on top of the first sibling's allowlist shape: that change rewrites `trainCheck`'s loop over
the train's commits and its refusal message in `plugins/openspec/hooks/deliver-check.mjs` and moves the
accepted paths into `trainOwnAccepts`, so the folder `openspec/trains/<n>/` is one more entry there.
The second sibling edits `boardedSet`, `departTrain`, `depart`, `context`, `parseArgs` and perhaps
`writeTrainRecord` in `plugins/openspec/hooks/train-loop.mjs`, and `PR_FIELDS` and `parseTrainRecord` in
`deliver-check.mjs`. The runner's report and the departure's helpers (phases 1 and 2) touch none of
those and run now; the edits of `writeTrainRecord`, `leftOf`, `departTrain` and `updateTrain` (phase 3) and of
`trainCheck` (phase 4) wait until both siblings have landed on `main` and begin by merging the base.
The `reviews-check` delta is an ADDED requirement of its own: it modifies neither "The train's own
commits change only releases, the roadmap and its record" nor the first sibling's ADDED "The train's
citation rewrites are judged line by line". `design.md` ("Overlap with the siblings") lists the
functions per phase.

## Why

Train 32 went red on one test of `git-seam.test.mjs`, and its record kept only the last 80 lines of the
suite's output: the failing file's name and a count. The failing test's name, its error and the file's
TAP were found only by rebuilding the train's head by hand. The suite runs each file in its own process
in parallel (ADR 0026) and prints its summary last, so a longer tail would not fix it, and the train's
command is the project's, so the departure cannot parse one runner's output (ADR [train-failure-record],
Context).

## What Changes

- **A report folder for every suite run of a departure.** The departure creates an empty folder per run
  and passes it in `DEVKIT_TRAIN_REPORT_DIR` to the train's command; a suite may write a versioned
  report there (failing tests with file, name and error, and the TAP of each failing file). A run that
  writes none keeps today's record; the report never changes the run's result.
- **devkit's runner writes that report when asked.** `scripts/test-suite.mjs` writes it only when the
  variable is set, through two more reporters per file, and removes the variable from every test file's
  environment.
- **The record names the failing tests; the TAP lives beside it.** A change taken off red gets, under
  its `## Failure of` section, each failing test of the smallest red prefix's run, and each failing
  file's TAP is committed in `openspec/trains/<n>/` with the record. A red `depart --update` does the
  same in its commit and keeps the details the record already held.
- **The ends that commit nothing keep the same details outside the checkout.** An emptied train keeps
  its TAP files in `<git common dir>/devkit-trains/<n>/` beside its record; a `base-red` end writes a
  record there too and names it in its output and its reply.
- **Bounded size, with what was left out said**: 20 lines of error per test, 50 failing tests named,
  256 KB per TAP file (the end kept), 20 TAP files, and 40,000 characters of failing-test text per
  record, so the record stays a valid pull request body.
- **`devkit-reviews` accepts the train's own folder.** On a train's pull request `deliver-check --ci`
  accepts train commits that add or edit files under `openspec/trains/<n>/` of the train's own number,
  and still refuses another train's folder.
- `docs/openspec-flow.md` (the delivery train and CI sections), `CONTRIBUTING.md` (the suite's
  environment) and the reply `train-base-red` in both languages say so.

Non-goals (`requirements.md`, Out of scope): failures of `python3 scripts/check.py` or of any part of
the command that writes no report, beyond the tail; the draft boarding, the CI citation allowlist, the
head gate and the other roadmap lines; any change to the bisection, the boarding rules or the suite's
selection; the brief `rejoin-train` hands the implementer (it keeps the record's `failure` block, the
tail, and the implementer reads the record for the rest).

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

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: added requirements: the departure hands each suite run a report folder; a change
  taken off red names its failing tests and keeps their files' TAP beside the record; the kept details
  are bounded and say what they left out; an emptied train keeps its TAP files beside its record; a
  red base writes a record outside the checkout; a red update records its failing tests.
- `reviews-check`: added requirement: the train's own record includes its folder of the same number.
- `test-suite`: added requirement: the runner writes a failure report only when asked, and no test
  file sees the variable.

## Impact

- `plugins/openspec/hooks/train-loop.mjs` (devkit-openspec): the suite run, the record writer, the
  bisection's kept run, the departure, the update.
- `plugins/openspec/hooks/change-loop.mjs` (devkit-openspec): the text of `train-base-red`, both
  languages.
- `plugins/openspec/hooks/deliver-check.mjs` (devkit-openspec): one entry of `trainOwnAccepts` and
  the folder named in `trainCheck`'s refusal message (phase 4, after both siblings land).
- `scripts/test-suite.mjs` and a new `scripts/test-suite-failed.mjs` (repository, in no pack); the map
  `scripts/test-map.json`.
- Tests: `test-suite.test.mjs`, `delivery-train-depart.test.mjs`, `delivery-train-after.test.mjs` and
  `delivery-train-archives.test.mjs` under `plugins/openspec/hooks/`; no new test file.
- Docs: `docs/openspec-flow.md`, `CONTRIBUTING.md`.
- Repository contents: a train with a red leaver carries `.tap` files under `openspec/trains/<n>/` to
  the base branch (ADR [train-failure-record], Consequences).

Dependencies: `git-seam-tests` (archived 2026-11-29, ADR 0041) for the seam and the real-git switch the
train's command sets; the siblings `train-ci-citation-allowlist` and `train-draft-boarding`, both
landed on `main` before phases 3 and 4. Decisions cited: ADR 0022 decisions 5 and 7, ADR 0026 decision 1,
ADR 0034, ADR 0036, ADR 0037 decision 5, ADR 0041 decision 4, ADR [train-failure-record] (its
decision 5 bounds the record's failing-test text at 40,000 characters so the record, which is the train
pull request's body, stays under GitHub's limit; `design.md` D-9). Open decisions inherited: none.

Exit criteria: every phase gate green (`node scripts/test-suite.mjs --own-files --direct` and
`python3 scripts/check.py`; the last, `node scripts/test-suite.mjs --own-files` and
`python3 scripts/check.py`), `openspec validate train-failure-record --type change --strict`,
`claude plugin validate .`, and the two whole-suite runs `CONTRIBUTING.md` asks of a change to
`scripts/test-suite.mjs` before the first review round.
