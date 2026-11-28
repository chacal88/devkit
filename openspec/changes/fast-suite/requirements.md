<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> fast-suite: the whole suite took about an hour on the owner's machine (measured 2026-11-28: 44 files, 3903 tests, 950 s in a single run at concurrency 14 with a load average of 35 to 43, the nine slowest files between 8 and 16 minutes each). A change's own gate should run only the tests its files map to (`node scripts/test-suite.mjs --own-files`) and the whole suite once, at the train or in CI, not at every gate and every merge of the base; the runner's concurrency should stop at what the machine can carry; the files that dominate the time should be split or their fixtures made cheaper; `test-private-tmpdir` and `own-files-by-content` fold into it. Done when the whole suite takes at most 5 minutes on the owner's machine with no other suite running, and CLAUDE.md, CONTRIBUTING.md and docs/openspec-flow.md state the new gate rule. (roadmap item `fast-suite`, Round 29)

## Classification

domain=process type=feature flags=[contract] (strict-assumed: the change alters a rule other stages rely on, the `unit-tests` stage of `plugins/openspec/schemas/devkit/schema.yaml`)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The nine slowest test files, all under `plugins/openspec/hooks/`, are the ones to split or make cheaper: `deliver-check.test.mjs`, `deliver-check-archive.test.mjs`, `change-loop.test.mjs`, `project-loop.test.mjs`, `delivery-train.test.mjs`, `delivery-models.test.mjs`, `conduct-check.test.mjs`, `roadmap-loop-upfront.test.mjs`, `stage-models.test.mjs` (measured 2026-11-28). The planner re-measures before choosing, because the order depends on the load.
- Splitting a file or making a fixture cheaper changes no assertion and no test name: the sorted test names before and after are equal (ADR 0026 decision 5, `CONTRIBUTING.md` on splitting at section headings with shared helpers in `<name>-fixtures.mjs`).
- `test-private-tmpdir` and `own-files-by-content` (open items of `openspec/roadmap.md`) fold into this change only for what the code still lacks after ADR 0026 and ADR 0036; the planner reads the code, and an item found done is ticked and left out. What stays undone is built here.
- A new ADR amends ADR 0026 and ADR 0036 for the two rules this change changes (the `unit-tests` stage and the runner's behaviour under load); the decisions stage of the change drafts it.
- The two figures below (5 and 2 minutes) are stated in the documents only after they are measured again after the last merge of the base, with no other suite running (`CLAUDE.md`, Working rules).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `unit-tests-stage-selective`: the `unit-tests` stage of the `devkit` and `devkit-lite` schemas and `plugins/core/agents/test-runner.md` say "the declared command" (`devkit.tests.unit`) instead of "the whole suite"; this repository still declares no `devkit.tests.unit`, so no stage is added to its changes; the whole suite stays only where ADR 0036 decision 5 puts it (a train's pull request and a push to `main`).
- AC-2 `whole-suite-five-minutes`: `node scripts/test-suite.mjs` takes at most 5 minutes on the owner's machine with no other suite running, measured after the last merge of the base, and reports the same sorted test names as before the change.
- AC-3 `own-gate-two-minutes`: `node scripts/test-suite.mjs --own-files` on the branch of a typical change takes at most 2 minutes while another gate runs on the same machine; the typical change edits `plugins/openspec/hooks/change-loop.mjs` and one of its test files (a hook script, what most changes edit).
- AC-8 `map-narrowed`: `scripts/test-map.json` links each hook script under `plugins/openspec/hooks/` only to the test files that exercise it (by what the test files import or run), so a change on `change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`, `flow-check.mjs`, `train-loop.mjs` or `conduct-check.mjs` no longer selects most of the suite; the selection for each of those six scripts is printed in `evidence.md` before and after, and the train's whole-suite run stays the backstop for what the map misses. This builds on `test-map-hub-links` (which narrows the hub-module links for `deliver-check.mjs`) and starts after it is archived.
- AC-4 `runner-limits-and-waits`: the runner caps its own concurrency below the core count and, while the machine's load is above a limit, holds the start of further test files until it falls; a test shows the cap and the wait, and `--concurrency=<n>` still overrides the cap.
- AC-5 `slow-files-split`: each of the nine files above takes at most 3 minutes on the owner's machine with no other suite running, with no test renamed and none lost.
- AC-6 `leftover-items-closed`: for `test-private-tmpdir` and `own-files-by-content`, the change's `tasks.md` names what the code lacked and builds it, or states that the item was already done; the roadmap lines are ticked accordingly in the same pull request.
- AC-7 `docs-state-the-rule`: `CLAUDE.md`, `CONTRIBUTING.md` and `docs/openspec-flow.md` state the new gate rule and the measured figures, and a new ADR amends ADR 0026 and ADR 0036.

## Coordinator decisions

Taken by the change coordinator on 2026-11-28, on the planner's escalation, under the owner's standing word that routine and cost-saving choices are the coordinator's; the owner sees them again at the plan approval.

1. The `unit-tests` stage does not run in this repository today (`openspec/config.yaml` declares no `devkit.tests.unit`; `plugins/openspec/schemas/devkit/flow.json` applies the stage only with that setting), so the answer to question 1 below rested on a false fact. Declaring the setting would add a stage to every change here, a cost the owner did not ask for: AC-1 is narrowed to the stage's wording.
2. The hour the owner saw comes mostly from the map: a change on a hook script selects 24 to 32 of the 44 suite files (`change-loop.mjs` 24, `deliver-check.mjs` 29, `guard.mjs`, `flow-check.mjs`, `train-loop.mjs`, `conduct-check.mjs` 31 to 32). The 2-minute gate of question 2 cannot be met without narrowing it, so narrowing the map is in scope (AC-8), and the typical change of AC-3 is one on `change-loop.mjs`.
3. `test-private-tmpdir` is already done in the code (`runFile` in `scripts/test-suite.mjs`, the "suite-speed AC-4" test of `plugins/openspec/hooks/test-suite.test.mjs`, the "test-fixture-cleanup AC-3" test of `plugins/openspec/hooks/test-tmp.test.mjs`): its roadmap line is ticked and nothing is built for it. `own-files-by-content` is not done (`staleness` in `plugins/openspec/hooks/deliver-check.mjs` stales on any own path in a merge's diff) and is built here.
4. The test "suite-speed AC-8" of `plugins/openspec/hooks/test-suite.test.mjs`, which pins the documents' "about N minutes on an idle 8-core machine" sentence, may change with the documents' new figures: the out-of-scope line on assertions covers the split test files, not the tests that pin a stated figure.
5. Taken on 2026-11-28 during phase 1, after the `--watch` test at `plugins/openspec/hooks/conduct-check.test.mjs:1049` (a 3 s watch cap) failed this change's gate 1.7 under load, as it very likely turned trains 22 and 24 red and failed another change's gate: making that test independent of the machine's load is in this change's scope, since a suite that stays green under load is the request. Only its waiting changes (a condition wait with a generous ceiling, or the fixture signalling the state change), not what it asserts. The suite is searched for other waits on a fixed number of seconds of the same kind; each one is listed in the evidence, and those that share the same helper are fixed the same way.
6. Taken on 2026-11-28 during phase 2, after a sibling change's pull request passed its `--own-files` gate and then failed the train's whole suite on the "test-fixture-cleanup AC-3" scanner of `plugins/openspec/hooks/test-tmp.test.mjs` (its new test file made a raw temporary folder, and the rule that a suite test file selects itself selects no scanner), and after a change to `openspec/roadmap.md` broke `main` through "jira-entry AC-10" of `plugins/openspec/hooks/change-loop-remote-state.test.mjs` (rule S5 selects nothing for those live files): inside AC-8, a new or changed `*.test.mjs` or `*-fixtures.mjs` under `plugins/` also selects the scanners that read every test file (`test-tmp.test.mjs`, and `test-suite.test.mjs` if it scans the files the same way), and a change to `openspec/roadmap.md` or `openspec/config.yaml` selects the tests that read those live files. A new selection rule this needs is part of AC-8.
7. Taken on 2026-11-28 after task 2.3's whole run (721.9 s at the runner's cap of 10, 6336.6 s of summed per-file time, `proof/levers.txt`): the 5-minute figure of AC-2 cannot be reached with this change's levers, since at a cap of 10 files the run cannot end below 6336.6 / 10 = 634 s however the files are split. L2 (one repository template) is built once in `gitRepo`, the whole suite is measured once more under the whole-suite lock, and L3 splits only the files of AC-5 still above 180 s in that run. AC-2 and AC-5 are restated in the documents as measured; the proposal, the evidence and the ADR say plainly that the 5-minute figure is not reachable with these levers, give the floor arithmetic, and name what a later change would need to go below it: fewer git calls per test (in-process git doubles, or repositories shared across files). The runner's cap stays at three quarters of the cores (`--concurrency=<n>` overrides it), and the ADR's consequences state its cost on an idle machine (a floor of 634 s at 10 files against 453 s at 14). Inside AC-8, besides decision 6, the agent files under `plugins/core/agents/` get an entry in `scripts/test-map.json`, since today they map to nothing and a change on them selects the whole suite.

## Answered by triage

1. [end effect] Must the suite report the same test names as before? → Yes, the sorted names stay equal (source: `docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`, decision 5; `CONTRIBUTING.md`, the test-suite paragraph).
2. [project rules] Does the rule on re-measuring a stated time or count apply to the 5-minute figure? → Yes (source: `CLAUDE.md`, Working rules, the bullet "Before changing a test").
3. [scope] Which runs of the whole suite stay? → A change's own pull request runs `--own-files`; a train's pull request and a push to `main` run the whole suite; the train command is unchanged (source: `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`, decisions 4 to 6; `.github/workflows/ci.yml:28`; `openspec/config.yaml:30`).

## Questions asked

1. [scope] The `unit-tests` stage runs the whole suite for every change today: should it run only the tests of the change's files? → Yes, only the change's tests.
2. [end effect] How is success measured? → The whole suite in at most 5 minutes on the owner's machine alone, and a typical change's gate in at most 2 minutes even with other gates running.
3. [edges] What does the runner do when the machine is already loaded? → Limit its concurrency and wait for the load to fall before starting more files.
4. [project rules] Assumptions on splitting, the two roadmap items, the amending ADR and the re-measuring: confirmed as written above.

## Out of scope

- The named roadmaps (`multi-roadmaps`) and the helper conductor (`helper-conductor`).
- Any change to what a split or re-fixtured test asserts, to the number of tests or to their names (coordinator decision 4 excepted).
- Declaring `devkit.tests.unit` in this repository's `openspec/config.yaml`.
- The CI runner's speed: the 5 and 2 minute figures are the owner's machine.
