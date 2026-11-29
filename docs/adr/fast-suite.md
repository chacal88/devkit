# ADR [fast-suite]: The unit-tests stage runs the change's own tests, and the runner holds its pace to what the machine carries

- Status: accepted
- Accepted by: the owner, on 2026-11-28, in the approval of the plan of change fast-suite (openspec/changes/fast-suite/approval.md)
- Date: 2026-11-28
- Change: fast-suite
- Number: none; this record follows the release-note rule (ADR 0034
  (0034-release-at-merge.md), decision 3), so the delivery of its change gives it the next free number
  on the base and rewrites its citations outside `openspec/changes/`
- Relies on: ADR 0036 (0036-a-change-runs-only-the-tests-its-files-map-to.md), decisions 2 to 6, the
  selection and where the whole suite still runs; ADR 0022
  (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 7, the bisection of a red train
- Amends: ADR 0036 (0036-a-change-runs-only-the-tests-its-files-map-to.md), decision 4: the list of
  places that run the selective mode ("a gate, the real-run proof or the step after a merge of the
  base") gains the `unit-tests` stage of the `devkit` script, which until now runs the whole suite
  (decision 1 here); and the phase gates run a second, narrower selection, the direct tier, while the
  full selective mode runs once per delivery, at the evidence gate and after a merge of the base
  (decision 5 here). ADR 0026 (0026-the-devkit-test-suite-runs-by-file-in-parallel.md), decision 1's
  "several at once" and the Consequences' mitigation "the runner's concurrency follows the core
  count": the runner caps its concurrency below the core count and waits while the machine is loaded
  (decision 2 here); decision 5's second sentence, "A test file whose run alone passes the 10-minute
  target is split": a slow file this change names is split when it is still above 180 s after the
  repository template, and the documents state the measured whole-suite and per-file times, with
  5 minutes named as the owner's target (decision 3 here). The rest of both records is unchanged.

## Context

ADR 0026 made `node scripts/test-suite.mjs` the one test command, by file and in parallel, with a
target of 10 minutes on an idle 8-core machine. ADR 0036 made the gates, the proof, the step after a
merge of the base and a change's own pull request run only the tests the change's own files map to
(`--own-files`), and kept the whole suite for a train's pull request and a push to `main`.

On 2026-11-28 the whole suite took 950 s at concurrency 14 with a load average of 35 to 43 on the
owner's machine (44 files, 3903 tests), and about an hour in practice, the nine slowest files of
`plugins/openspec/hooks/` taking 8 to 16 minutes each. Four causes remain after ADR 0036:

- The map selects most of the suite for a change on a hook script: a change on `change-loop.mjs`
  selects 24 of the 44 files, one on `deliver-check.mjs` 29, and one on `guard.mjs`, `flow-check.mjs`,
  `train-loop.mjs` or `conduct-check.mjs` 31 to 32 (`scripts/test-map.json`), so the selective mode
  of ADR 0036 costs nearly the whole suite for the changes this repository makes most. With the
  classes of AC-8 applied, the six hub keys still keep 40 (`change-loop.mjs`), 53
  (`deliver-check.mjs`), 52 (`guard.mjs`), 38 (`flow-check.mjs`), 4 (`train-loop.mjs`) and 29
  (`conduct-check.mjs`) of the 70 suite files (`proof/hub-classes.txt`); four of the six stay above
  half.
- The `unit-tests` stage of the `devkit` script still says "the whole suite" (its description and
  its gate in `plugins/openspec/schemas/devkit/schema.yaml`, and step 2 of
  `plugins/core/agents/test-runner.md`). The stage runs only where a project declares
  `devkit.tests.unit` (`plugins/openspec/schemas/devkit/flow.json`), and this repository declares
  none, so here it costs nothing today; but its wording tells every project that declares the setting
  to run the whole suite at the stage that ADR 0036 left out of its list.
- The runner starts `availableParallelism()` files at once whatever the machine already runs, so two
  gates on one machine each start a full pool and every file of both slows down; ADR 0026 accepted
  that cost only with the time "measured on a machine with no other load".
- A few files dominate the time; ADR 0026 decision 5 splits a file only above 10 minutes, a bound the
  whole suite can no longer meet when a single file may take that long.

The owner asked (requirements of `fast-suite`, questions 1 to 3) that the `unit-tests` stage run only
the change's tests, that the whole suite take at most 5 minutes alone and a typical change's gate at
most 2 minutes beside another gate, and that the runner limit its concurrency and wait for the load to
fall before starting more files. The 2 minutes stay the owner's target. Measured beside another gate
after the direct tier (decision 5), a change on `change-loop.mjs` took 394.9 s and one on
`deliver-check.mjs` 428.9 s; the full `--own-files` selection of the same changes took 1001.9 s and
1261.4 s (`proof/gate-pair.txt`, task 3.9).

## Decision

1. The `unit-tests` stage runs the project's declared `devkit.tests.unit` command and passes when that
   command is green and its coverage is within the target; its description, its gate and the
   test-runner's step no longer say "the whole suite". The stage runs the command the project
   declares, and a project that declares a whole-suite command keeps it, so the stage's behaviour in
   other projects is unchanged. This repository declares no `devkit.tests.unit` and keeps it that way:
   declaring it would add a stage to every change here. The whole suite runs only where ADR 0036
   decisions 5 and 6 put it: a train's pull request, a push to `main` and the train's command.
2. The runner caps the files it runs at once below the machine's core count, and before starting each
   further file it reads the machine's load; while the load is above a limit, it holds that start until
   the load falls. It never holds a start while none of its files runs, so a loaded machine slows the
   suite and never stalls it. `--concurrency=<n>` overrides the cap. The cap, the load limit, how often
   the load is read, and how the wait shows in the output are the plan's; a test shows the cap, the
   wait and the override.
3. The documents (`CLAUDE.md`, `CONTRIBUTING.md`, `docs/openspec-flow.md`) state the whole-suite and
   per-file times measured on the owner's machine with no other suite running (decision 4). Of the
   nine slow files the requirements name (AC-5), each one still above 180 s in the whole-suite run
   measured after the repository template of the shared fixture (L2) is split, with no test renamed,
   added or lost: the sorted test names before and after are equal (ADR 0026 decision 5, first
   sentence, unchanged). Where each split falls is the plan's. Five minutes for the whole suite stays
   named as the owner's target, which this change does not reach: a run of at most 10 files at once
   cannot end before the summed per-file time divided by 10, 6336.6 / 10 = 634 s after the first
   lever (453 s at 14 files at once), however the files are split, since a split shortens the longest
   file and not the sum. Going below it is a later change's, through fewer `git` calls per test:
   in-process git doubles, or repositories shared across the files of a run.
4. The figures the documents state (`CLAUDE.md`, `CONTRIBUTING.md`, `docs/openspec-flow.md`) are those
   measured after the last merge of the base with no other suite running, and replace the "about 10
   minutes on an idle 8-core machine" those documents state today.
5. The selection gets a second tier, the direct tier: an option of the same command,
   `node scripts/test-suite.mjs` (its spelling is the plan's), that picks, for each own file, only the
   test files that are that file's own tests, as the map names them per key (for `change-loop.mjs`,
   the `change-loop*.test.mjs` files written for it, not every test file that imports it), plus an own
   test file itself and the scanners of rule S8. The phase gates run the direct tier. The full
   `--own-files` selection of ADR 0036 runs once per delivery: at the evidence gate and after a merge
   of the base. The whole suite stays at the train (ADR 0036 decisions 5 and 6, unchanged). AC-3's
   2 minutes beside another gate is measured on the direct tier and reported as measured, and the
   evidence gate's time is reported beside it: the direct tier took 394.9 s for a change on
   `change-loop.mjs` and 428.9 s for one on `deliver-check.mjs`, against 1001.9 s and 1261.4 s for the
   full selection (`proof/gate-pair.txt`, task 3.9). AC-3's 120 s is not met: a run cannot end before
   its largest selected test file, and the direct tier selects `change-loop-compozy` (383 s),
   `change-loop-declared` (342 s), `change-loop-remote-state` (324 s) and `change-loop-remote`
   (295 s). The coordinator's decision 8 took this on 2026-11-28,
   after the probe of `proof/gate-pair.txt`: a change on `change-loop.mjs` selected 41 of the 68
   suite files and took 1047.2 s, one on `deliver-check.mjs` 53 files and 1314.5 s, and since 23 of
   the 24 change-loop tests read `change-loop.mjs`, narrowing the map alone cannot bring a hook
   script's gate near 120 s. The measured result bears this out: with the classes of AC-8 applied,
   the six hub keys still keep 40 (`change-loop.mjs`), 53 (`deliver-check.mjs`), 52 (`guard.mjs`),
   38 (`flow-check.mjs`), 4 (`train-loop.mjs`) and 29 (`conduct-check.mjs`) of the 70 suite files
   (`proof/hub-classes.txt`), so the direct tier, not the narrowed map, is what brings the phase gate
   down.

## Consequences

- Positive: a project's `unit-tests` stage is no longer told to run the whole suite;
  two gates on one machine share its cores instead of each starting a full pool; the whole suite at
  the train fits in minutes, so a red train's bisection (ADR 0022 decision 7) costs less per step.
- Negative: the `unit-tests` stage no longer proves the whole suite on the change's branch, so a test
  the map misses is found only at the train (Accepted: ADR 0036 already accepted that cost for every
  other gate; the train's whole-suite `check` is the backstop).
- Negative: on a machine held above the load limit, the runner runs one file at a time and a gate
  takes longer than its pool would (Accepted by the owner, question 3; `--concurrency=<n>` restores a
  fixed pool where a caller wants one).
- Negative: splitting files moves tests between files, so a gate row or a map entry that names the old
  file selects fewer tests (Mitigated: ADR 0036 decision 1's check refuses a map entry naming a missing
  file; a gate that selects by name uses `--test-name-pattern` with no file argument, as
  `openspec/config.yaml` states).
- Negative: a load read is a platform reading; where the platform reports none, the wait never holds
  (Accepted: the cap still applies).
- Negative: the owner's 5-minute target, which decision 3 names, is not reached with the levers of
  change fast-suite (a cheaper fake `gh`, a repository template in the shared fixture, splits).
  Measured after the first lever, the whole suite took 721.9 s at the runner's cap of 10 files, and
  its files' times add up to 6336.6 s; a pool of 10 files cannot end before that sum divided by 10,
  634 s, however the files are split, since a split shortens the longest file and not the sum. Going
  below 5 minutes needs the sum under half of today's, and the time is spent on `git` process starts
  in the tests' fixtures: a later change would need fewer `git` calls per test, through in-process
  git doubles or repositories shared across the files of a run (Accepted: the coordinator's
  decision 7 of the change, on the owner's standing word; the documents state the measured minutes
  and the floor, never 5 minutes as a reached figure).
- Negative: the cap costs time on an idle machine. With three quarters of 14 cores the floor of the
  same work is 634 s, against 453 s at 14 files at once (Accepted: the cap is what lets two gates
  share the machine, decision 2; it stays at three quarters of the cores, and `--concurrency=<n>`
  overrides it, for instance `--concurrency=14` on an idle machine).
- Positive: the gate the owner waits on at every phase runs a hook script's own tests instead of the
  41 to 53 files the full selection took in the probe (1047.2 s for `change-loop.mjs`, 1314.5 s for
  `deliver-check.mjs`, `proof/gate-pair.txt`), well above the 120 s of AC-3. Measured after the
  direct tier, the phase gate took 394.9 s for `change-loop.mjs` and 428.9 s for `deliver-check.mjs`,
  against 1001.9 s and 1261.4 s for the full selection (`proof/gate-pair.txt`, task 3.9).
- Negative: the direct tier misses a test file that reads an own file without being one of that
  file's own tests under the map (a test of another script that imports or spawns the changed one), so
  a phase gate can pass on a break such a test would show (Mitigated: the full `--own-files`
  selection at the evidence gate catches it before the first review round, and again after each merge
  of the base; a break that only the whole suite shows is caught at the train, as ADR 0036 accepted).
  A break found at the evidence gate costs a fix and a new evidence run late in the delivery instead
  of at the phase that made it.
- Negative: the map carries a second kind of entry, a key's own tests beside every test that reads the
  key, and a key whose own tests are named wrongly narrows the direct tier further (Mitigated: the full
  selection at the evidence gate still runs every reader the map names).
- Negative: the direct tier for `change-loop.mjs` measured 394.9 s (`proof/gate-pair.txt`, task 3.9),
  above AC-3's 120 s and above the 300 s line the coordinator's decision 8 set; its floor is the
  largest selected files, `change-loop-compozy` (383 s), `change-loop-declared` (342 s),
  `change-loop-remote-state` (324 s) and `change-loop-remote` (295 s) (Accepted by the coordinator's
  decision 10: the figures ship as measured, and a later change, `slow-files-split-2` in
  `openspec/roadmap.md`, splits those four files).
- Negative: the full `--own-files` selection (at the evidence gate and after a merge of the base)
  still runs more than half the suite for four of the six hub scripts: 40 of the 70 suite files for
  `change-loop.mjs`, 53 for `deliver-check.mjs`, 52 for `guard.mjs` and 38 for `flow-check.mjs`
  (`proof/hub-classes.txt`) (Accepted: the phase gates run the direct tier, and the evidence gate's
  time is measured beside it in `proof/gate-pair.txt`).
- Neutral: the stated figures depend on the owner's machine; the CI runner's speed is out of scope.

### Review trigger

A train goes red on a test the `unit-tests` stage would have run as a whole suite; the runner stalls
or a phase gate regularly exceeds the minutes the documents state beside another gate; a split file exceeds 180 s again; the
whole suite measured alone exceeds the minutes the documents state; a later change removes enough
`git` starts from the tests that the floor falls below 5 minutes; the evidence gate's full selection
or the train finds a break a phase gate's direct tier passed, more than once in a few deliveries; the
direct tier of a hook script measures above the minutes the documents state beside another gate, or
`slow-files-split-2` lands and its probe does not bring the `change-loop.mjs` direct tier near 180 s.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep the `unit-tests` stage on the whole suite | Strongest proof at the stage | The cost the owner refused in question 1; the one place left outside ADR 0036 decision 4 | low |
| A new `devkit.tests.*` key for a selective command, beside `devkit.tests.unit` | Each project chooses both | A second setting every project and the loop must read; the stage needs only one command | low |
| Only lower the fixed default concurrency | Simplest | A fixed number is wrong both on an idle machine and under another gate; the owner asked for a wait (question 3) | low |
| Wait on load without a cap | Uses an idle machine fully | A burst of starts before the load reading rises overloads the machine again | low |
| A global lock so only one suite runs per machine | No contention | A second gate waits for the whole first one, against AC-3's 2 minutes beside another gate | low |
| Only narrow the map, with one selection for every gate | One selection to keep | 23 of the 24 change-loop tests read `change-loop.mjs`, so a correct map still selects most of them and a hook script's gate stays far above 120 s (`proof/gate-pair.txt`); with the classes of AC-8 applied, the six hub keys still keep 40 (`change-loop.mjs`), 53 (`deliver-check.mjs`), 52 (`guard.mjs`), 38 (`flow-check.mjs`), 4 (`train-loop.mjs`) and 29 (`conduct-check.mjs`) of the 70 suite files, four of the six above half (`proof/hub-classes.txt`) | low |
| Raise the per-file bound and only parallelise more | No test moves | The largest file bounds the suite's time; with 16-minute files the suite cannot end below 16 minutes | low |
