# ADR 0047: A red train keeps the name and error of each failing test and each failing file's TAP, read from a report folder the departure hands to any suite command

- Status: accepted
- Accepted by: the owner, on 2026-12-04, in the approval of the plan of change train-failure-record (openspec/changes/train-failure-record/approval.md)
- Date: 2026-12-04
- Change: train-failure-record
- Relies on: ADR 0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 5 (the whole
  suite's result is recorded in a train record) and decision 7 (the culprit of the smallest red
  prefix leaves with the failure attached); ADR 0026
  (0026-the-devkit-test-suite-runs-by-file-in-parallel.md), decision 1 (one command runs the suite,
  each test file in its own process); ADR 0041 (0041-git-seam-tests.md), decision 4 (the train's
  whole-suite runs set the real-git switch)
- Amends: ADR 0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 5: the train record
  `openspec/trains/<n>.md` is no longer the train's only file; the folder `openspec/trains/<n>/` of the
  train's own number holds the TAP files of a red run, committed with the record; and decision 7: "the
  failure attached" is, when the suite writes a report, the file, name and error of each failing test
  and the failing files' TAP, besides the output tail kept today. The rest of the record is unchanged.
- Amended: decision 5, the names budget of one record, by change train-record-list-budget, accepted by
  the owner on 2026-12-07 ("Sim, no lugar")

## Context

ADR 0022 records a red train's culprit with "the failure attached"; `train-loop.mjs` keeps the last
80 lines of the suite command's combined output (`FAILURE_LINES`). With the suite running each file
in its own process in parallel (ADR 0026) and printing a summary at the end, those 80 lines name the
failing file and a count, not the failing test. Train 32 went red on one test of
`git-seam.test.mjs`; its name, its error and the file's TAP were found only by rebuilding the train's
head by hand.

The train's command is the project's (`devkit.delivery.train` in `openspec/config.yaml`), so the
departure cannot parse one runner's output: devkit's runner is `scripts/test-suite.mjs`, another
project's may be anything. The train's own commits may touch only a listed set of paths
(`reviews-check` spec, "The train's own commits change only releases, the roadmap and its record"),
which a new committed file must join. An emptied train already keeps its record outside every checkout
under `<git common dir>/devkit-trains/`; a `base-red` end keeps none today.

The requirements of `train-failure-record`, answered on the owner's delegation, fix where the details
live, the hand-off through an environment variable, the four red ends covered and the limits.

## Decision

1. **A report folder is the contract between the departure and the suite.** For each suite run the
   departure creates an empty folder and passes its absolute path in `DEVKIT_TRAIN_REPORT_DIR` to the
   train's command. A suite command may write into it the failing tests (file, name, error) and the TAP
   of each failing file; its format is the plan's, and it is versioned so a reader refuses one it does
   not know. A command that writes nothing, or a failing part of the command that writes nothing
   (`python3 scripts/check.py`), leaves the record as today: the last 80 lines and nothing more. The
   report never changes the run's result, which stays the command's exit code.
2. **devkit's runner writes the report only when asked.** `scripts/test-suite.mjs` writes into the
   folder only when `DEVKIT_TRAIN_REPORT_DIR` is set, and removes the variable from the environment of
   the test files it starts, so a test that itself runs a departure or a suite never writes into the
   outer run's folder.
3. **The record names the failing tests; the TAP lives beside it.** For a change taken off red, the
   train record names, under that change, each failing test's file, name and error, from the run of
   the smallest red prefix (the same run whose tail is kept today). Each failing file's TAP is kept as a
   `.tap` file in `openspec/trains/<n>/`, committed on the train branch in the record's commit, and the
   record names each kept file. A red `depart --update` rewrites and commits both the same way. A TAP
   file that cannot be copied is named in the record as not kept, and neither the departure nor the
   update stops for it.
4. **The ends that commit nothing keep the same details outside the checkout.** An emptied train
   keeps its TAP files in a folder beside its record under `<git common dir>/devkit-trains/`, as its
   record already is; a `base-red` end writes such a record there too, with the same names, errors
   and TAP files, and its reply names it. Neither creates a commit nor changes the root checkout's
   status. No train departs and no change is taken off at `base-red`, as today.
5. **Bounded size, with what was left out said.** At most 20 lines of error per test, 50 failing tests
   named (the rest counted), 256 KB per TAP file (its end kept, under a first line saying it was cut)
   and 20 TAP files (the rest named). The failing-test text written in one record, every owner's
   together and the kept raw text included, stops at 40,000 characters, because the record is also
   the train pull request's body and GitHub refuses a body over 65,536 characters: the further tests
   are counted, in their owner's list of what was left out, as not named for the record's size. The
   TAP files are unaffected by that bound and keep their own limits. The TAP files not kept and the
   reports not read are named up to 4,000 characters per list and owner and, every owner's lists
   together and the kept raw text included, 12,000 characters per record, the rest counted, each
   count saying which limit left it out, and a kept TAP file's name takes at most 200 bytes and is
   unique, cut and ended with 8 hex digits of its path's SHA-256 when needed. The limits are
   constants of the departure, not settings.
6. **`devkit-reviews` accepts the train's own folder.** On a train's pull request,
   `deliver-check --ci` (`trainCheck`) accepts train commits that add or edit files under
   `openspec/trains/<n>/` of that train's number, and still refuses any path under another train's
   folder or anything else outside the list. The `reviews-check` spec says so.

## Consequences

- Positive: a red train names its failing test and its error in the record a reader already opens, and
  the TAP of the failing file is on the train branch or beside the uncommitted record, so nobody rebuilds
  a train's head to learn why it failed.
- Positive: any project's suite can take part by writing the folder; one that does not keeps today's
  record, so the contract is opt-in on the suite's side.
- Negative: the train branch, and the base branch after a train that departs with a red culprit, carry
  committed TAP files under `openspec/trains/<n>/` (Accepted: bounded at 20 files of 256 KB; they
  document the train like its record).
- Negative: one more environment variable and file format form a contract between the departure and a
  project's suite, which a later change must keep or version (Mitigated: the report is versioned and a
  missing or unknown report falls back to the tail).
- Negative: `devkit-reviews`' list of the train's allowed paths grows by one folder (Mitigated: only
  the train's own number, with a test that another train's folder is refused).

## Alternatives

| Option | Why not | Cost of switching later |
| --- | --- | --- |
| Keep more lines of the output tail | Parallel output interleaves files and the runner prints its summary last; more lines still miss the error of a test that failed early, and the size grows with the suite | low |
| Parse the suite's output in the departure (TAP or `node --test` text) | Ties the train to one runner, while the train's command is the project's; a project with another runner would get nothing or a wrong parse | medium |
| Put the TAP inside `openspec/trains/<n>.md` | A whole file's TAP makes the record, which is also the train pull request's body, unreadable and can exceed the body's size limit | low |
| Keep the TAP only as CI or local artifacts, not committed | Lost with the worktree or the run's retention; the record would point at something that may be gone, which is train 32's problem again | medium |
| A command-line flag to the suite instead of an environment variable | The train's command is a free shell line (`node scripts/test-suite.mjs && python3 scripts/check.py`); a flag reaches only its first part and breaks commands that refuse unknown flags | low |
| Let test files inherit `DEVKIT_TRAIN_REPORT_DIR` | A test that runs a departure or a suite would write into the outer run's folder and pollute the record | low |
