<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> The suite's tests stop depending on real git by default. Today `gh` is injectable (`makeGh`) but each hook module has its own local `git(root, args)` that spawns git (`plugins/openspec/hooks/change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`, `conduct-check.mjs`, `flow-check.mjs`, `roadmap-loop.mjs`, `train-loop.mjs`, `release-merge.mjs`, `status-line.mjs`, `project-loop.mjs`), and the tests build a real repository per test and often run the script as a process; fast-suite measured 5,705 to 26,249 git calls per slow test file, a whole suite of 720 s and a hook-script change's gate of 17 to 22 minutes (`origin/fast-suite`: `openspec/changes/fast-suite/proof/profile.txt`, `levers.txt`, `gate-pair.txt`). Wanted: one shared, injectable git seam; tests of decisions take facts and need no git; a fake git by default in the tests, and an environment variable that runs the same tests against real git (the train's and CI's whole-suite run set it, so a fake that drifts from real git is caught before main); a thin layer that always uses real git for what reads or changes a repository for real (the collectors' contract, the guard, the train's and release's merges). First task, before any design is final: classify the suite (about 3,900 tests in 68 files after fast-suite's splits): how many tests are pure decision, how many need a real repository, per file, and what share of the git calls each group makes; the plan's time targets come from that measurement, not from a guess. No behaviour of the hooks changes.

## Classification

domain=process type=feature flags=[architecture, contract] (strict-assumed: the change adds a module every hook reaches git through and a test switch the train's and CI's whole-suite runs rely on)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Outside the tests every hook keeps spawning real git exactly as today: the seam's default is real git, and no environment variable or file a consumer project can hold makes a hook use the fake outside a test run. No output, exit code or side effect of a hook changes.
- The classification (AC-1) is measured on fast-suite's head as its worktree holds it on 2026-11-28 (commit `8ee89e99`, 72 test files under the suite's four folders), one file at a time with a git-counting shim on `PATH`, never while `/var/tmp/devkit-suite/whole-suite.lock` exists; the plan's time targets come from it, not from a guess.
- Implementation starts only after fast-suite merges and `origin/main` is merged into this branch; the plan's paths, test table and proof follow fast-suite's split files as main then holds them (`openspec/config.yaml`, the rule on a base merge that renames or splits a file).
- A new ADR records the seam, the fake default, the real-git switch and the real layer; it amends ADR 0026 (how the suite's tests reach git) and ADR 0036 decisions 5 and 6 (the whole-suite runs set the switch); the decisions stage drafts it.
- Converting a test to the fake or to facts keeps its name and what it asserts; the plan names, per converted file, the invariant, the layer that owns it and the suite it lives in (`CLAUDE.md`, Working rules).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `classification-recorded`: `openspec/changes/git-seam-tests/proof/classification.txt` lists, per test file of the suite, its test count, the tests that call no git, the tests whose git calls only build facts for a decision, the tests of the real layer (AC-7), and the git calls each group makes with its share of the file's and of the suite's calls; the design's time targets cite it.
- AC-2 `one-shared-seam`: one module under `plugins/openspec/hooks/` is the only place the suite folders' production scripts spawn git; a test fails naming the file and line when a production script under those folders spawns git outside it, apart from the exceptions the plan lists with a reason (the test runner `scripts/test-suite.mjs`, `install-kit.mjs`'s `git diff --no-index`).
- AC-3 `fake-by-default`: `node scripts/test-suite.mjs` run with no switch sends every converted test's git call to the fake; the counting shim shows the real git calls of the whole suite fall to those of the real-layer tests, against the count AC-1 recorded.
- AC-4 `real-git-switch`: with the switch set (its name is the plan's), the same tests run against real git and pass; the train's command (`devkit.delivery.train`), CI's run on a push to `main` and CI's whole-suite fallback on a train's pull request set it; a change's own pull request and a local `--own-files` gate run on the fake.
- AC-5 `fake-refuses-unknown`: a fake asked for a git command it has no answer for fails the test with a message naming that command and its arguments; it never returns empty output.
- AC-6 `child-processes-too`: a test that starts a hook script as a child process also defaults to the fake and honours the switch; the mechanism is the plan's, within the first assumption.
- AC-7 `real-layer-stays-real`: the tests of what reads or changes a repository for real (the guard's git readings, the collectors' contract, the train's and release's merges, worktree creation) use real git with or without the switch; the plan lists them by file and test.
- AC-8 `time-targets-measured`: the design states targets for the whole suite under the fake and for a hook-script change's own-files gate, derived from AC-1; `evidence.md` measures both, and the whole suite under the switch, after the last merge of the base with no other suite running, and reports each against its target.
- AC-9 `names-unchanged`: with no selection argument the sorted test names before and after are equal, apart from the tests of the seam, the fake and the check of AC-2, listed in the evidence.
- AC-10 `no-hook-behaviour-change`: the whole suite passes under the switch on the change's head, and the hooks' sources differ from the base only by their calls going through the seam.

## Answered by triage

1. [project rules] Does production keep calling real git exactly as today? → Yes; the request says no behaviour of the hooks changes, and how the fake stays reachable only from tests is the plan's (source: `openspec/changes/git-seam-tests/requirements.md`, the request).
2. [end effect] Which runs set the real-git switch? → The train's command (`openspec/config.yaml:30`), CI on a push to `main` (`.github/workflows/ci.yml:28`) and CI's whole-suite fallback on a train branch (`scripts/test-suite.mjs:525`); a change's pull request and a local `--own-files` gate run on the fake (source: ADR 0036 decisions 5 and 6). The train starts the suite with `cleanOf(env)` (`plugins/openspec/hooks/train-loop.mjs:63`), which keeps any other variable.
3. [end effect] Does a document bind a time figure to this change? → No; the targets are the plan's, from the classification; fast-suite's draft ADR (decision 3) names fewer git calls per test as the later change that may go below its floor (source: fast-suite's `docs/adr/fast-suite.md`).

## Questions asked

1. [scope] Which test files move to the fake, and which stay on real git? → Every test whose git calls only build facts for a decision moves to the fake or to facts, in every suite file the classification shows calling git, not only the slow files; the tests of the real layer (AC-7) stay on real git, named by file and test in the plan (answered by the coordinator's session on the owner's delegation of 2026-11-28)
2. [edges] Do tests that start a hook as a child process default to the fake? → Yes, they default to the fake and honour the switch; the mechanism is the plan's, provided production code reads no switch that a consumer project could set to reach the fake (AC-6) (answered by the coordinator's session on the owner's delegation of 2026-11-28)
3. [edges] What does the fake do with a command it has no answer for? → It fails the test naming the command and its arguments, so a fake never passes by returning nothing (AC-5) (answered by the coordinator's session on the owner's delegation of 2026-11-28)
4. [project rules] May the rewrite rename, add or merge tests? → No test is renamed, merged or lost; only the seam's, the fake's and AC-2's check are added, and the sorted names are compared (AC-9) (answered by the coordinator's session on the owner's delegation of 2026-11-28)
5. [scope] Does the seam cover only the listed hook modules? → It covers every production script under the suite's four folders that spawns git (the other hooks such as `machine-probe.mjs`, `merge-setup.mjs`, `run-file.mjs`, and the skill scripts such as `github-setup.mjs`, `review-round.mjs`), including the hooks' one-off calls outside their local helper; the test runner and `install-kit.mjs`'s `git diff --no-index` stay outside as listed exceptions (AC-2) (answered by the coordinator's session on the owner's delegation of 2026-11-28)
6. [project rules] Does the change need an ADR? → Yes, one new record amending ADR 0026 and ADR 0036 decisions 5 and 6, drafted by the decisions stage (answered by the coordinator's session on the owner's delegation of 2026-11-28)
7. [scope] Is the plan written against main's files or fast-suite's split files? → Measured and planned against fast-suite's split files; implementation waits for fast-suite's merge and a merge of `origin/main`, after which the plan's paths follow main (answered by the coordinator's session on the owner's delegation of 2026-11-28)

## Out of scope

- The `gh` seam (`makeGh`) and any change to what a hook does.
- Sharing one repository across the files of a run (the other lever fast-suite's ADR names).
- The tests a consumer project declares (`devkit.tests.*`) and the compozy tests outside the suite's four folders.
- Changing what a converted test asserts.
