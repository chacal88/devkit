<!-- devkit-stage proposal result=passed attempt=2 commit=fc6f9ed5a0abf1df192f58d4413abf55c1f5bf39 -->
# Proposal

Change: `git-seam-tests` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `decisions.md`, `proof/classification.txt`, `release.md`). Base:
`origin/main` at `f334fca0` (train 31), merged into the branch after task 4.5; before it `1ec70d1e`
(train 30), merged after task 4.5 too, and `3fd7c900` (train 28), merged at `51ae6d1a` by task 1.1. The record
is `docs/adr/0041-git-seam-tests.md`, cited `ADR 0041`, the adr-author's draft that
`decisions.md` lists, numbered by hand before the train (0041, the number the coordinator assigned on 2026-11-29: git-seam-tests 0041, coordination-panels 0042, compozy-driver-gaps 0043, helper-conductor 0044; 0040 is the last on `main`; the record `docs/adr/0041-helper-conductor.md` on `origin/helper-conductor` is renumbered to 0044 by that change when it merges this branch, it lands last, and this change renumbers nothing of it), because the train's CI refuses a train commit that touches a change folder, so the join cannot rewrite the citations inside this one. The merge brought the sibling change `fast-suite` (its head `8ee89e99`): it
split the test files this plan converts (46 test files under the suite's four folders before it, 70
now) and added the direct tier of the phase gates, so task 1.1 moved every path, figure and gate this
plan names to the merged tree. The merge of `1ec70d1e` brought main's named roadmaps: one new test
file, `roadmap-named.test.mjs` (71 test files under the four folders), converted in batch 1 with three
real-layer tests (`design.md` D-7, D-8), `ciIn` and `reviewsCli` moved into
`delivery-train-fixtures.mjs`, and new line numbers for the hooks' git sites (`design.md` Context).
The merge of `f334fca0` (`round-29-link-and-criteria-fixes`) added one git spawn site,
`release-merge.mjs`'s `git grep` of the change's own folder, routed through `spawnGit` like the
others; one hook script, `archive-links.mjs`, and its test `archive-links.test.mjs`, which calls no
git (72 test files under the four folders); and tests on real git in `release-note.test.mjs`,
`delivery-train-boarding.test.mjs` and `roadmap-named.test.mjs` (`design.md` D-7).

## Why

Every hook module and several skill scripts spawn `git` on their own, so a test of a decision they
take builds a real repository and spawns git for every fact it reads. The classification
(`proof/classification.txt`, AC-1) counted 21,620 git calls in seven sampled files, about 36 to 42%
of their 815 s; the whole suite takes 698.6 s (fast-suite's `head-whole.txt`), and a change on
`change-loop.mjs` waits about 16 minutes for its full own-files gate (964.1 s) and about 7 for a
phase gate (398.8 s, the direct tier; fast-suite's `gate-pair.txt`). One seam, a fake git by default
in the tests and a real-git switch for the whole-suite runs take that cost out of a change's own
gates, and the switch keeps a fake that drifts from real git from reaching `main`.

The gain is modest: about 15% of the suite's time (14 to 16%; 16.6 to 19.1% in the sample, less the
tests on the simulated GitHub that stay on real git), so the targets are at most 86% of today's time
for the whole suite and for both tiers of a hook-script change's gate (`design.md` D-9). The owner's
5-minute target for the whole suite is out of reach for this change.

## What Changes

- **One git seam.** A block in `plugins/openspec/hooks/guard.mjs` (the module every hook already
  imports, and the only one that must run alone) is where the production scripts of the suite's four
  folders spawn git; its default calls the same `child_process` function with the same arguments as
  today. `machine-probe.mjs`, which is piped to another machine and imports nothing, and devkit-core's
  `review-round.mjs`, in another pack, reach git through a copy of the block that a test keeps equal.
  A test fails, naming the file and the line, on a git spawn anywhere else, apart from three listed
  exceptions.
- **A fake git for the tests**, in `scripts/git-fake.mjs` (outside every pack, so no installed
  plugin holds it): an in-memory repository the fixtures build through the seam, answering a fixed
  table of command forms and refusing any other form, flag or variable with a message naming it.
  Child Node processes a test starts reach the same fake.
- **A real-git switch**, `DEVKIT_SUITE_GIT=real`, read only by the fake and the test runner. The
  train's command, CI on a push to `main` and the runner's whole-suite fallback on a train branch set
  it; a change's own pull request and a local `--own-files` gate run on the fake.
- **The suite converted** file by file to the fake; the real layer (among them the guard's readings,
  the collectors' contract, the train's and the release's merges, worktree creation and the change's
  open and push) stays on real git, listed by file and test in `design.md` D-7, together with the
  tests whose repository a program other than the test's Node process reads (`check.py`, the
  simulated GitHub's `gh`, a counting `git` on `PATH`).
- `CONTRIBUTING.md` and `docs/openspec-flow.md` state the switch, the real layer, the new real-git
  row and the measured times. `CLAUDE.md` is the owner's file and this change does not edit it: the
  change's `proof/claude-md-stale.txt` lists each `CLAUDE.md` line the change makes stale, quoted,
  with the replacement text proposed, and the retro stage copies each entry into `retro.md` for the
  owner to apply (`design.md` D-13). No hook's
  output, exit code or side effect changes; no test is renamed, merged or lost.

Non-goals: the `gh` seam (`makeGh`); repositories shared across the files of a run; tests a
consumer project declares (`devkit.tests.*`); the compozy tests outside the suite's four folders;
what a converted test asserts; the owner's 5-minute target, which this change does not reach
(`design.md` D-9 gives the arithmetic); any edit of `CLAUDE.md`.

## Acceptance criteria

- AC-1 `classification-recorded`: `openspec/changes/git-seam-tests/proof/classification.txt` lists, per test file of the suite, its test count, the tests that call no git, the tests whose git calls only build facts for a decision, the tests of the real layer (AC-7), and the git calls each group makes with its share of the file's and of the suite's calls; the design's time targets cite it.
- AC-2 `one-shared-seam`: one module under `plugins/openspec/hooks/` is the only place the suite folders' production scripts spawn git; a test fails naming the file and line when a production script under those folders spawns git outside it, apart from the exceptions the plan lists with a reason (the test runner `scripts/test-suite.mjs`, `install-kit.mjs`'s `git diff --no-index`).
- AC-3 `fake-by-default`: `node scripts/test-suite.mjs` run with no switch sends every converted test's git call to the fake; the counting shim shows the real git calls of the whole suite fall to those of the real-layer tests, against the count AC-1 recorded.
- AC-4 `real-git-switch`: with the switch set (its name is the plan's), the same tests run against real git and pass; the train's command (`devkit.delivery.train`), CI's run on a push to `main` and CI's whole-suite fallback on a train's pull request set it; a change's own pull request and a local `--own-files` gate run on the fake.
- AC-5 `fake-refuses-unknown`: a fake asked for a git command it has no answer for fails the test with a message naming that command and its arguments; it never returns empty output.
- AC-6 `child-processes-too`: a test that starts a hook script as a child process also defaults to the fake and honours the switch; the mechanism is the plan's, within the first assumption.
- AC-7 `real-layer-stays-real`: the tests of what reads or changes a repository for real (the guard's git readings, the collectors' contract, the train's and release's merges, worktree creation, git used as a diff tool that reads no repository, and a test of the fake or the seam that compares against real git) use real git with or without the switch; the plan lists them by file and test.
- AC-8 `time-targets-measured`: the design states targets for the whole suite under the fake and for a hook-script change's own-files gate, derived from AC-1; `evidence.md` measures both, and the whole suite under the switch, after the last merge of the base with no other suite running, and reports each against its target.
- AC-9 `names-unchanged`: with no selection argument the sorted test names before and after are equal, apart from the tests of the seam, the fake and the check of AC-2, listed in the evidence.
- AC-10 `no-hook-behaviour-change`: the whole suite passes under the switch on the change's head, and the hooks' sources differ from the base only by their calls going through the seam.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `test-suite`: adds what the one test command does about git: the fake by default, the real-git
  switch and its refusal of an unknown value, the switch on a train branch's whole-suite fallback,
  the fake's refusals, child processes, the real layer, and the check that every production git
  spawn goes through the seam while no hook can reach the fake outside a test run.

## Impact

- `plugins/openspec/hooks/` (devkit-openspec): `guard.mjs` gains the seam block; `change-loop.mjs`,
  `conduct-check.mjs`, `deliver-check.mjs`, `flow-check.mjs`, `merge-setup.mjs`, `project-loop.mjs`,
  `release-merge.mjs`, `roadmap-loop.mjs`, `run-file.mjs`, `status-line.mjs` and `train-loop.mjs`
  call it; `machine-probe.mjs` holds the copy. The fixtures modules route git through the seam.
- `plugins/openspec/skills/devkit/scripts/` (devkit-openspec): `changes-under-way.mjs`,
  `github-setup.mjs`, `project-settings.mjs` call the seam.
- `plugins/core/skills/review-change/scripts/` (devkit-core): a new `git-seam.mjs` copy that
  `review-round.mjs` calls.
- `plugins/compozy/kit/scripts/` (devkit-compozy): nothing; `install-kit.mjs` is an exception.
- Repository only: `scripts/git-fake.mjs`, `scripts/git-fake-preload.mjs`, `scripts/test-suite.mjs`,
  `scripts/test-map.json`, `openspec/config.yaml` (the train's command), `.github/workflows/ci.yml`,
  `CONTRIBUTING.md`, `docs/openspec-flow.md`; 53 test files converted, the 29 files before
  fast-suite's split, `roadmap-named.test.mjs` from the merge of `1ec70d1e` and
  `setup-block.test.mjs`, which task 4.6 found calling git through its child, and the twelve
  fixtures modules scanned or routed (`design.md` D-8). `CLAUDE.md`
  is not edited; `openspec/changes/git-seam-tests/proof/claude-md-stale.txt` lists its stale lines,
  which the retro stage proposes to the owner.
- Consumer projects: nothing changes; the CI download set (`guard.mjs`, `deliver-check.mjs`,
  `merge-setup.mjs`) stays three files.

Dependencies: `fast-suite` merged into `origin/main` (done, task 1.1); `ADR 0041`
(accepted, numbered by hand); ADR 0026 decisions 1 and 5 and ADR 0036 decisions 5 and 6, which that record
amends; ADR 0037 decisions 3 to 5 (`fast-suite`'s record: the documents' figures and the direct
tier of the phase gates). Open decisions inherited: none (the repository keeps no open-decisions
log).

Exit criteria: every phase gate of `tasks.md` green (`node scripts/test-suite.mjs --own-files
--direct` and `python3 scripts/check.py`, as `openspec/config.yaml`'s `Gates:` line states);
`node scripts/test-suite.mjs` and `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` green on the
head after the last merge of the base; `node scripts/test-suite.mjs --own-files` its own passing row
at the evidence gate; `python3 scripts/check.py`,
`python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`
and `claude plugin validate .` pass; `openspec validate git-seam-tests --type change --strict` passes.
