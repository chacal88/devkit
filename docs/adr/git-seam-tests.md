# ADR [git-seam-tests]: The hooks reach git through one seam, the suite's tests run on a fake git by default, and the whole-suite runs switch them to real git

- Status: accepted
- Accepted by: the owner, on 2026-11-28, in the approval of the plan of change git-seam-tests (openspec/changes/git-seam-tests/approval.md)
- Date: 2026-11-28
- Change: git-seam-tests
- Number: none; this record follows the release-note rule (ADR 0034
  (0034-release-at-merge.md), decision 3), so the delivery of its change gives it the next free number
  on the base and rewrites its citations outside `openspec/changes/`
- Relies on: ADR 0036 (0036-a-change-runs-only-the-tests-its-files-map-to.md), decisions 4 to 6, which
  runs select the change's own tests and which run the whole suite; ADR 0022
  (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 7, the bisection of a red train;
  ADR [fast-suite] (`docs/adr/fast-suite.md`, not yet on the base when this record was drafted),
  decision 3 and its review trigger, which name fewer `git` starts per test as the later lever below
  the suite's floor
- Amends: ADR 0026 (0026-the-devkit-test-suite-runs-by-file-in-parallel.md), decision 1: the one
  command runs the suite's tests on a fake git unless the real-git switch of decision 4 here is set;
  decision 5: the test names stay equal to those before, apart from the tests of the seam, of the fake
  and of the check of decision 1 here, which are added. ADR 0036
  (0036-a-change-runs-only-the-tests-its-files-map-to.md), decision 5: CI's whole-suite runs (a push
  to `main`, and the whole-suite run on a train's pull request) set the real-git switch, and a
  change's own pull request runs the selective mode on the fake; decision 6: the train's command
  (`devkit.delivery.train` in `openspec/config.yaml`) sets the switch, so the train and its bisection
  run on real git. The rest of both records is unchanged.

## Context

`gh` is already injectable in the hooks (`makeGh`), but git is not: each hook module of
`plugins/openspec/hooks/` (`change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`, `conduct-check.mjs`,
`flow-check.mjs`, `roadmap-loop.mjs`, `train-loop.mjs`, `release-merge.mjs`, `status-line.mjs`,
`project-loop.mjs`) holds its own local helper that spawns git, other hooks and skill scripts spawn it
directly (`machine-probe.mjs`, `merge-setup.mjs`, `run-file.mjs`, `github-setup.mjs`,
`review-round.mjs` among them), and several hooks make one-off calls beside their helper. So a test of
a decision those scripts take has to build a real repository, and often runs the script as a child
process. The change fast-suite measured 5,705 to 26,249 git calls per slow test file, a whole suite of
720 s and a hook-script change's gate of 17 to 22 minutes (`openspec/changes/fast-suite/proof/` on
`origin/fast-suite`: `profile.txt`, `levers.txt`, `gate-pair.txt`), and its record names fewer git
starts per test as the lever left once the files are split and the runner holds its pace.

ADR 0026 made one command the suite and kept its test names; it says nothing about how a test reaches
git, so every test reaches the real one. ADR 0036 runs a change's own tests at its gates and on its own
pull request, and the whole suite once on the train, on a train's pull request and on a push to
`main`. Those whole-suite runs are the place where a fake that answers differently from real git can
be caught before `main`.

The requirements of `git-seam-tests` (answered on the owner's delegation on 2026-11-28) ask for one
shared, injectable git seam; tests of decisions that take facts and need no git; a fake git by default
in the tests; a switch that runs the same tests on real git, set by the train's and CI's whole-suite
runs; and a thin layer of tests that always use real git for what reads or changes a repository for
real. They forbid any change in what a hook does outside a test, and they make the classification of
the suite (which tests call no git, which only build facts, which belong to the real layer, and what
share of the git calls each makes) the first task, so that the time targets come from a measurement.

## Decision

1. One module under `plugins/openspec/hooks/` is the only place where the production scripts of the
   suite's four folders (ADR 0026 decisions 1 and 6) spawn git, the hooks' one-off calls included.
   Its default spawns real git with the same arguments, working folder and environment as the calls
   it replaces. A test fails, naming the file and the line, when a production script under those
   folders spawns git outside it; the exceptions are listed in the plan with a reason (the test runner
   `scripts/test-suite.mjs`, and `install-kit.mjs`'s `git diff --no-index`). The module's file name and
   its interface are the plan's.
2. Outside a test run every hook spawns real git exactly as today. No environment variable and no
   file a consumer project can hold makes a hook use the fake; the seam reaches the fake only through
   what the suite's tests and their runner set up. No output, exit code or side effect of a hook
   changes. How a test hands the fake to a script it starts as a child process is the plan's, within
   this rule.
3. The suite's tests run on a fake git by default. A test of a decision takes the facts git would give
   and calls no git at all where it can; a test that still needs git's answers gets them from the
   fake. The fake answers only the commands a test gave it; asked for any other, it fails the test
   with a message naming the command and its arguments, and it never returns empty output. A
   converted test keeps its name and what it asserts.
4. A switch (an environment variable; its name is the plan's) runs the same tests on real git, and
   they pass there too. The train's command, CI's run on a push to `main` and CI's whole-suite run on
   a train's pull request set it; a change's own pull request and a local `--own-files` gate run on
   the fake. A test started as a child process honours the switch as its parent does.
5. The tests of what reads or changes a repository for real stay on real git with or without the
   switch: the guard's git readings, the collectors' contract, the train's and the release's merges,
   and worktree creation. The plan lists them by file and test.
6. The classification of the suite is measured before the design is final, and the time targets for
   the whole suite on the fake and for a hook-script change's own-files gate are the design's, derived
   from it; this record sets no figure.

## Consequences

- Positive: a test of a decision no longer builds a repository or spawns git, so the git calls the
  classification counts fall to those of the real layer, and a hook-script change's gates and its
  own pull request get faster; the figure is the design's, measured in the evidence.
- Positive: the seam is one place to read what git a hook runs, and the check of decision 1 keeps it
  the only place.
- Negative: a fake that answers differently from real git passes a change's own gates and its pull
  request, and is found only at the train or on the push to `main` (Mitigated: the whole-suite runs
  set the switch, the fake refuses any command it was not given instead of answering empty, and the
  train's bisection (ADR 0022 decision 7) runs on real git and finds the change that brought it).
- Negative: a change on a hook now writes the fake's answers for the git calls it adds, a cost a test
  on a real repository did not have (Accepted: the fake's refusal names the missing command, so the
  cost shows at the first run).
- Negative: the whole suite under the switch is no faster than today, and it runs on every train and
  every push to `main` (Accepted: ADR 0036 already pays the whole suite there once; this change makes
  that run also the real-git proof).
- Neutral: the seam changes no hook's behaviour, so consumer projects see nothing but the same calls
  through one module; CI's `git config` step stays for the real layer and the switched runs.
- Neutral: sharing one repository across the files of a run, the other lever fast-suite's record
  names, stays out of this record.

### Review trigger

A train or a push to `main` goes red under the switch on a test that passes on the fake, more than
once in a few deliveries; a production script spawns git outside the seam with the check passing; a
hook reaches the fake outside a test run; the real git calls of the whole suite on the fake rise back
toward the count the classification recorded; a test of the real layer is moved to the fake.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep every test on real git | Strongest proof per test; no fake to keep | The git calls fast-suite measured stay; a hook-script change's gate stays far above its target | low |
| Fake by default with no real-git switch | Fastest everywhere | A fake that drifts from real git is never caught before `main` (refused by the request) | low |
| Real git by default, the fake opted into per run | No drift on the default run | The default the gates use stays slow; the gain needs every gate row to name the option | low |
| The switch on every CI run, a change's pull request included | Catches drift on the change's own pull request | A change's pull request pays real git again, against ADR 0036's split of where the whole cost is paid | low |
| A fake `git` program first on `PATH` | Needs no seam; child processes take it with no plumbing | Every call still starts a process, the cost the change removes; a `PATH` a consumer project sets could reach it | medium |
| Replace `child_process` globally in the tests | No change to the hooks | Fakes every program, not only git; hides which call is git; cannot reach a child process without the same plumbing | medium |
| An environment variable the hooks read to pick the fake | Simplest way into child processes | A consumer project could set it and change what a hook does (refused by the first assumption) | low |
| Share one repository across the files of a run | Fewer repositories built | Files would see each other's state against ADR 0026 decision 4; out of scope for this change | medium |
