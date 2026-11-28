<!-- devkit-stage proposal result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Proposal

Change: `fast-suite` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md` with its "Coordinator decisions", `decisions.md`, `release.md`). Base:
`origin/main` at `6f03a57c` (train 21); the branch was opened on it (`224471fc`) and has merged
nothing yet. `openspec/changes/` also holds `test-map-hub-links`, merged by train 21 and not yet
archived.

## Why

The whole suite costs about 735 s of wall clock on the owner's idle 14-core machine and far more
under load (950 s at a load average of 35 to 43 on 2026-11-28), and a change's own gate costs nearly
as much: a change on a hook script selects 24 to 32 of the 44 suite files. The runner starts 14
files at once whatever the machine already runs, so two gates on one machine slow each other down.
The `unit-tests` stage still tells every project to run "the whole suite", and a merge of the base
still stales the evidence and the reviews on any own path, even when it leaves the branch's own
lines as they were.

## What Changes

- **The `unit-tests` stage runs the declared command** (AC-1). The stage's description and gate in
  both schemas (and their copies under `openspec/schemas/`), step 2 and the description of
  `plugins/core/agents/test-runner.md`, its generated copies, `docs/roles.md` and the
  `stage-deliverables` spec say "the declared command (`devkit.tests.unit`)" instead of "the whole
  suite". This repository still declares no `devkit.tests.unit` (coordinator decision 1).
- **The runner holds its pace** (AC-4). `scripts/test-suite.mjs` starts at most
  `max(1, floor(cores × 3 / 4))` files at once, and while the 1-minute load average is at or above
  the core count it holds the next start until the load falls, never while none of its files runs.
  `--concurrency=<n>` gives a fixed pool with no wait.
- **Cheaper fixtures, then splits** (AC-5, AC-2). The fake `gh` of
  `plugins/openspec/hooks/test-fixtures.mjs` answers without starting Node on its common path (it
  started 1228 Node processes for the 47 tests of `release-tags.test.mjs`). A file still above
  180 s in the whole run is split at its section headings into `<name>-<part>.test.mjs` files. No
  assertion changes, no test is renamed, added or lost.
- **A merge of the base stales by content** (AC-6, `own-files-by-content`). In
  `plugins/openspec/hooks/deliver-check.mjs`, an own path that a merge of the base brings stales the
  evidence and the reviews only when the merge changed the lines the branch itself changed there;
  the rule fails safe. `test-private-tmpdir` is already done in the code and is only ticked.
- **Narrower hub links** (AC-8, last phase, after `test-map-hub-links` is archived). In
  `scripts/test-map.json`, the keys of `change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`,
  `flow-check.mjs`, `train-loop.mjs` and `conduct-check.mjs` keep only the test files that import
  or run the script. A test file that reaches the script only through another product module is
  dropped, and the train's whole-suite run is the backstop for it.
- **Waits the load cannot run out** (AC-4, AC-2, coordinator decision 5). The two `--watch` tests
  of `plugins/openspec/hooks/conduct-check.test.mjs` whose 3 s cap ran out under load (gate 1.7 of
  the first plan, now 1.8) get a one-minute ceiling and still return as soon as the fixture's flip
  is read; only their wait changes. The suite is searched for other fixed waits of the same kind
  and every hit is listed in `proof/fixed-waits.txt`; those that share the helper are fixed the
  same way (`design.md` D-11).
- **The documents state the rule and the figures** (AC-7). `CLAUDE.md`, `CONTRIBUTING.md` and
  `docs/openspec-flow.md` state the gate rule, the runner's pace and the measured figures. The two
  records of `decisions.md` amend ADR 0025, ADR 0026 and ADR 0036.
- **No behaviour change** in `--own-files`'s rules S1 to S7, the map's check (M1 to M7), CI's
  `check` job, the train's command or its bisection.

Non-goals: everything under "Out of scope" in `requirements.md`, and declaring
`devkit.tests.unit` here. Also out: other map keys beyond the six hubs, the CI runner's speed, and
any change to what a test asserts, apart from the tests that pin a rule this change replaces (the
stated figure, coordinator decision 4, and the staleness rule, `design.md` D-4). The watch tests of
D-11 keep their assertions; the one `minutes` literal follows the cap the call passes. The timing
bounds and other timers the search lists are kept.

## Acceptance criteria

Copied from `requirements.md`, with their ids.

- AC-1 `unit-tests-stage-selective`: the `unit-tests` stage of the `devkit` and `devkit-lite` schemas and `plugins/core/agents/test-runner.md` say "the declared command" (`devkit.tests.unit`) instead of "the whole suite"; this repository still declares no `devkit.tests.unit`, so no stage is added to its changes; the whole suite stays only where ADR 0036 decision 5 puts it (a train's pull request and a push to `main`).
- AC-2 `whole-suite-five-minutes`: `node scripts/test-suite.mjs` takes at most 5 minutes on the owner's machine with no other suite running, measured after the last merge of the base, and reports the same sorted test names as before the change.
- AC-3 `own-gate-two-minutes`: `node scripts/test-suite.mjs --own-files` on the branch of a typical change takes at most 2 minutes while another gate runs on the same machine; the typical change edits `plugins/openspec/hooks/change-loop.mjs` and one of its test files (a hook script, what most changes edit).
- AC-4 `runner-limits-and-waits`: the runner caps its own concurrency below the core count and, while the machine's load is above a limit, holds the start of further test files until it falls; a test shows the cap and the wait, and `--concurrency=<n>` still overrides the cap.
- AC-5 `slow-files-split`: each of the nine files above takes at most 3 minutes on the owner's machine with no other suite running, with no test renamed and none lost.
- AC-6 `leftover-items-closed`: for `test-private-tmpdir` and `own-files-by-content`, the change's `tasks.md` names what the code lacked and builds it, or states that the item was already done; the roadmap lines are ticked accordingly in the same pull request.
- AC-7 `docs-state-the-rule`: `CLAUDE.md`, `CONTRIBUTING.md` and `docs/openspec-flow.md` state the new gate rule and the measured figures, and a new ADR amends ADR 0026 and ADR 0036.
- AC-8 `map-narrowed`: `scripts/test-map.json` links each hook script under `plugins/openspec/hooks/` only to the test files that exercise it (by what the test files import or run), so a change on `change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`, `flow-check.mjs`, `train-loop.mjs` or `conduct-check.mjs` no longer selects most of the suite; the selection for each of those six scripts is printed in `evidence.md` before and after, and the train's whole-suite run stays the backstop for what the map misses. This builds on `test-map-hub-links` (which narrows the hub-module links for `deliver-check.mjs`) and starts after it is archived.

"The nine files" of AC-5 are the nine of `requirements.md`'s first assumption. The 3 minutes are
read from the per-file summary of the AC-2 run (`design.md` D-1). AC-4's search for fixed waits (task 1.7) is committed as
`proof/fixed-waits.txt`, which `evidence.md`'s AC-4 row cites. AC-8's selections "printed in
`evidence.md`" are committed as `proof/before-selection.txt` and `proof/after-selection.txt`
(tasks 3.2 and 3.5), and `evidence.md`'s AC-8 row cites both files, as CLAUDE.md allows for a
row's summary. AC-2's "same sorted test names"
compares the base's names with the head's once the tests this change adds, and the one test it
replaces, are set aside by name (`design.md` D-1 and D-9).

Exit criteria: every phase gate of `tasks.md` is green; `python3 scripts/check.py`,
`python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`claude plugin validate .` and `openspec validate fast-suite --strict` pass. The `check` job of
the change's own pull request and the train's whole-suite `check` are workflow follow-ups, because
only CI can show them.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stage-deliverables`: the unit run runs the declared unit command, not "the whole suite" (AC-1).
- `change-delivery`: a merge of the base, and the base commits it brings in, stale the records on an
  own path only when the merge changed the branch's own lines in it, and the rule fails safe on what
  it cannot compare (AC-6).
- `change-stages`: the stale-stage scenario of an own-file merge reads the same content rule (AC-6).

The runner, the fixtures and the map are this repository's own tooling. No capability spec under
`openspec/specs/` describes them, as for `suite-speed` and `selective-tests-by-map-2`.

## Impact

The D-numbers are the decisions of `design.md`.

- `scripts/test-suite.mjs`, `scripts/test-map.json`: the runner's pace (D-2), the split files'
  entries (D-6) and the six hub keys (D-8).
- `plugins/openspec/hooks/`: `deliver-check.mjs` (D-4); `test-fixtures.mjs` and the test files that
  split (D-5, D-6); the tests that pin the replaced rules (D-9); the watch waits of
  `conduct-check.test.mjs` (D-11).
- `plugins/openspec/schemas/` and `openspec/schemas/` (`devkit`, `devkit-lite`), and
  `plugins/core/agents/test-runner.md` with its generated copies (D-3).
- Documents: `CLAUDE.md`, `CONTRIBUTING.md`, `docs/openspec-flow.md`, `docs/roles.md`,
  `openspec/config.yaml` (the ADR list), `openspec/roadmap.md` (two ticks) and the headers of
  ADR 0025, ADR 0026 and ADR 0036 (D-7).
- Packs released (`release.md`): `devkit-openspec` minor (the staleness rule and the stage text),
  `devkit-core` patch, `devkit-compozy` patch.
- Dependencies: `test-map-hub-links` archived before phase 3 (task 3.1 checks it); ADR 0036
  decisions 4 to 6 unchanged.

Decisions cited: ADR 0022 (decision 7), ADR 0025 (decisions 1 to 4), ADR 0026 (decisions 1, 4 and
5), ADR 0034 (decision 3), ADR 0036 (decisions 1 to 6), and the two records of `decisions.md`:
`ADR [fast-suite]` and `ADR [fast-suite-own-files-by-content]`. D-8 drops links that
`test-map-hub-links` D-4 kept, the alternative that change rejected; AC-8 asks for it, and the
owner sees it at the plan approval. Open decisions inherited: none (the repository keeps no
open-decisions log).
