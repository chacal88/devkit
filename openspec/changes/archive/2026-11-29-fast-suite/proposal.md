<!-- devkit-stage proposal result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Proposal

Change: `fast-suite` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md` with its "Coordinator decisions", `decisions.md`, `release.md`). Base:
`origin/main` at `6f03a57c` (train 21); the branch was opened on it (`224471fc`) and has merged
nothing yet. `openspec/changes/` also holds `test-map-hub-links`, merged by train 21; it is
archived on `origin/main`, which phase 3 merges first. Revised on 2026-11-28 for coordinator
decisions 6 and 7 (`requirements.md`), again for decision 8 (phase 3 only: the direct tier), and
for decision 9 (AC-8 restated as measured after the classes of task 3.3), and for decision 10 (AC-3
restated as measured after the direct probe of task 3.9, and the `slow-files-split-2` roadmap line).

## Why

The whole suite costs about 735 s of wall clock on the owner's idle 14-core machine and far more
under load (950 s at a load average of 35 to 43 on 2026-11-28), and a change's own gate costs nearly
as much: a change on a hook script selects 24 to 32 of the 44 suite files. The runner starts 14
files at once whatever the machine already runs, so two gates on one machine slow each other down.
The `unit-tests` stage still tells every project to run "the whole suite", and a merge of the base
still stales the evidence and the reviews on any own path, even when it leaves the branch's own
lines as they were.

Measured in phase 2 (`proof/levers.txt`): after the cheaper fake `gh`, the whole suite took 721.9 s
at the runner's cap of 10 files, and its files' times add up to 6336.6 s. **The owner's 5 minutes
is not reachable with this change's levers.** A run of 10 files at once cannot end before the
summed time divided by 10, 634 s, however the files are split; at 14 files at once the floor would
be 453 s. Going below 5 minutes needs the summed time under half of today's, and the time is spent
on `git` process starts in the tests' fixtures (`proof/profile.txt`): a later change would need
fewer `git` calls per test, through in-process git doubles or repositories shared across files.
AC-2 and AC-5 are therefore restated as measured (coordinator decision 7).

A sibling change's own gate passed and the train's whole suite then failed on a test that scans
every test file, because a new test file selects only itself; and a roadmap edit broke `main`
through a test that reads the live roadmap but is not on the roadmap's map key (coordinator
decision 6).

The probe of task 2.7 (`proof/gate-pair.txt`) measured the gate the owner waits on at every phase:
a change on `change-loop.mjs` selected 41 of 68 suite files and took 1047.2 s beside a change on
`deliver-check.mjs` (53 files, 1314.5 s). 23 of the 24 test files on `change-loop.mjs` import it,
so no narrowing of the map brings that near 2 minutes; the phase gates need a narrower selection
(coordinator decision 8).

The classes of task 3.3 (`proof/hub-classes.txt`) confirmed it: with the rule of D-8 applied, the
six hub keys keep 40 (`change-loop.mjs`), 53 (`deliver-check.mjs`), 52 (`guard.mjs`),
38 (`flow-check.mjs`), 4 (`train-loop.mjs`) and 29 (`conduct-check.mjs`) of the 70 suite files.
**Four of the six still select more than half the suite.** The narrowed map is kept as the
classes give it, AC-8 is restated as measured, and the direct tier, not the map, is what brings the
phase gate down (coordinator decision 9).

The direct probe of task 3.9 (`proof/gate-pair.txt`) measured the direct tier beside another gate:
394.9 s for a change on `change-loop.mjs` (17 files) and 428.9 s for one on `deliver-check.mjs`
(14 files), against 1001.9 s and 1261.4 s for the full `--own-files` selection of the same changes.
**AC-3's 2 minutes (120 s) is not met.** A run cannot end before its largest selected file, and the
direct selection of `change-loop.mjs` holds four files that each take longer than 120 s:
`change-loop-compozy` 383 s, `change-loop-declared` 342 s, `change-loop-remote-state` 324 s and
`change-loop-remote` 295 s. The change ships with these figures, AC-3 is restated as measured, and a
later change, `slow-files-split-2`, splits those four files so that the direct tier gets near 150
to 180 s (coordinator decision 10). The owner's 5 minutes for the whole suite is not met either
(above).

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
  started 1228 Node processes for the 47 tests of `release-tags.test.mjs`). `gitRepo()` copies one
  repository template made once per process instead of running `git init` per call, for every file
  that calls it. The whole suite is then measured once more with no other suite running, and only
  the nine files of AC-5 still above 180 s in that run are split at their section headings into
  `<name>-<part>.test.mjs` files of at most 120 s each. No assertion changes, no test is renamed,
  added or lost. The figures the documents state are the measured ones, with the floor beside
  them, and no document claims 5 minutes.
- **A merge of the base stales by content** (AC-6, `own-files-by-content`). In
  `plugins/openspec/hooks/deliver-check.mjs`, an own path that a merge of the base brings stales the
  evidence and the reviews only when the merge changed the lines the branch itself changed there;
  the rule fails safe. `test-private-tmpdir` is already done in the code and is only ticked.
- **Narrower hub links** (AC-8, last phase, after `test-map-hub-links` is archived). In
  `scripts/test-map.json`, the keys of `change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`,
  `flow-check.mjs`, `train-loop.mjs` and `conduct-check.mjs` keep only the test files that import
  or run the script. A test file that reaches the script only through another product module is
  dropped, and the train's whole-suite run is the backstop for it. The keys keep 40, 53, 52, 38, 4
  and 29 of the 70 suite files (`proof/hub-classes.txt`): four of the six still select more than
  half the suite, and the direct tier below is what shortens a phase gate (coordinator decision 9).
- **Test files also run the scanners** (AC-8, coordinator decision 6). `scripts/test-map.json`
  gains a `scanners` key (`guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, the three
  suite tests that read every test file and fixtures module under `plugins/`), and a new rule S8 of
  `scripts/test-suite.mjs` selects them for every own `*.test.mjs` or `*-fixtures.mjs` under
  `plugins/`, kept or deleted, on top of the rule the path took (`design.md` D-12).
- **The live files and the agent files map to their readers** (AC-8, coordinator decisions 6 and
  7). The keys of `openspec/roadmap.md` and `openspec/config.yaml` list every test that reads the
  live file, slow ones included (an exception, for these two keys, to the rule that a document key
  lists no slow test); every file of `plugins/core/agents/` that a test reads gets an exact key
  with its readers, and a folder key `plugins/core/agents/` covers the rest, so no agent file
  selects the whole suite (`design.md` D-13).
- **A direct tier for the phase gates** (AC-3, AC-8, coordinator decision 8).
  `node scripts/test-suite.mjs --own-files --direct` selects, for an own file whose map key has a
  `direct` entry, only the test files written for that file; an own test file selects itself and S8
  adds the scanners; every other own file takes the selection it takes without `--direct` (not the
  whole suite: a missing entry never narrows a gate), and a train branch or an unreadable git still
  runs the whole suite. `scripts/test-map.json` gains a `direct` key, each entry a subset of its
  `files` list (check M8), with an entry for every hook script under `plugins/openspec/hooks/` that
  has its own tests, by name prefix and by subject, derived in `proof/direct-entries.txt`
  (`design.md` D-14, D-15).
- **Where the gates run** (AC-3, AC-7, coordinator decision 8). Every phase gate but the last runs
  the direct tier; the last phase's gate, the evidence gate, runs the full `--own-files`, which the
  evidence runs again and every base merge that stales it re-runs; the whole suite stays at the
  train. `openspec/config.yaml`'s `Gates:` line (what every planner reads), `CLAUDE.md`,
  `CONTRIBUTING.md` and `docs/openspec-flow.md` say so, the last three with the measured minutes
  of task 3.9 (about 7 minutes for the direct tier and about 17 for the full selection, for a change
  on `change-loop.mjs` beside another gate, with the reason the direct tier stays above 2 minutes);
  the packs' schemas, skills and hooks name no command and are not edited. This change's own gates keep the full `--own-files`, as approved
  (`design.md` D-16).
- **Waits the load cannot run out** (AC-4, AC-2, coordinator decision 5). The two `--watch` tests
  of `plugins/openspec/hooks/conduct-check.test.mjs` whose 3 s cap ran out under load (gate 1.7 of
  the first plan, now 1.8) get a one-minute ceiling and still return as soon as the fixture's flip
  is read; only their wait changes. The suite is searched for other fixed waits of the same kind
  and every hit is listed in `proof/fixed-waits.txt`; those that share the helper are fixed the
  same way (`design.md` D-11).
- **A follow-up on the roadmap** (AC-3, coordinator decision 10). `openspec/roadmap.md` gains one
  open line under "Round 29", `slow-files-split-2 (after: fast-suite)`: split the four files that
  set the direct tier's floor at their section headings, in parts of at most 120 s with the same
  test names and count, the map and the pins updated, so that the direct tier of a change on
  `change-loop.mjs` gets near 150 to 180 s (`design.md` D-7).
- **The documents state the rule and the figures** (AC-7). `CLAUDE.md`, `CONTRIBUTING.md` and
  `docs/openspec-flow.md` state the gate rule, the runner's pace and the measured figures. The two
  records of `decisions.md` amend ADR 0025, ADR 0026 and ADR 0036.
- **No behaviour change** in `--own-files`'s rules S1 to S7, the map's check (M1 to M7) for the
  three existing keys, CI's `check` job, the train's command or its bisection. S8, the `scanners`
  key, the `--direct` tier, the `direct` key and M8 are added, and without `--direct` the selection
  is S1 to S8; the runner's cap stays at three quarters of the cores and `--concurrency=<n>` still
  overrides it.

Non-goals: everything under "Out of scope" in `requirements.md`, and declaring
`devkit.tests.unit` here. Also out: a whole suite under 5 minutes (not reachable with these levers;
a later change's), other map keys beyond the six hubs, the two live files, the agent files and the
`direct` entries, splitting test files beyond the nine of AC-5 to bring the direct tier under
2 minutes (`slow-files-split-2`, a later change), `--direct` in CI, the CI runner's speed, and
any change to what a test asserts, apart from the tests that pin a rule this change replaces (the
stated figure, coordinator decision 4, and the staleness rule, `design.md` D-4). The watch tests of
D-11 keep their assertions; the one `minutes` literal follows the cap the call passes. The timing
bounds and other timers the search lists are kept.

## Acceptance criteria

Copied from `requirements.md`, with their ids; AC-2 and AC-5 are restated as measured by
coordinator decision 7 (their slugs kept), AC-3 is restated on the direct tier by decision 8 and
as measured by decision 10 (its slug kept), and AC-8 gains the parts decisions 6, 7 and 8 add to
it.

- AC-1 `unit-tests-stage-selective`: the `unit-tests` stage of the `devkit` and `devkit-lite` schemas and `plugins/core/agents/test-runner.md` say "the declared command" (`devkit.tests.unit`) instead of "the whole suite"; this repository still declares no `devkit.tests.unit`, so no stage is added to its changes; the whole suite stays only where ADR 0036 decision 5 puts it (a train's pull request and a push to `main`).
- AC-2 `whole-suite-five-minutes`: `node scripts/test-suite.mjs` is measured on the owner's machine with no other suite running (the whole-suite lock), after the last merge of the base, and reports the same sorted test names as before the change; its time, its files' summed time and the floor (the summed time divided by the runner's cap) are stated as measured. The owner's 5 minutes is not reachable with this change's levers: at the cap of 10 files the run cannot end below the summed time divided by 10 (6336.6 s / 10 = 634 s at task 2.3, against 453 s at 14 files at once), and going below it needs a later change with fewer git calls per test (in-process git doubles, or repositories shared across files).
- AC-3 `own-gate-two-minutes`: the phase gates run the direct tier, `node scripts/test-suite.mjs --own-files --direct`, measured on the branch of a typical change while another gate runs on the same machine (a change on `plugins/openspec/hooks/deliver-check.mjs` in the same tier, started within 5 s); the typical change edits `plugins/openspec/hooks/change-loop.mjs` and one of its test files (a hook script, what most changes edit). Restated as measured (coordinator decision 10, `proof/gate-pair.txt`, task 3.9): the direct tier took 394.9 s for the `change-loop.mjs` change (17 files) and 428.9 s for the `deliver-check.mjs` one (14 files); the evidence gate's full `node scripts/test-suite.mjs --own-files` on the same branches took 1001.9 s (42 files) and 1261.4 s (53 files). The owner's 2 minutes (120 s) is not met, and the proposal, the record, `evidence.md` and the documents say so: a run cannot end before its largest selected file, and the direct selection of `change-loop.mjs` holds `change-loop-compozy` (383 s), `change-loop-declared` (342 s), `change-loop-remote-state` (324 s) and `change-loop-remote` (295 s); splitting them is a later change, `slow-files-split-2`, whose line this change adds to `openspec/roadmap.md`. No figure stops the change. The final measure after the last merge of the base (task 3.14) is stated beside these, and the documents keep these minutes unless it moves them. The last phase's gate is the evidence gate and runs the full `--own-files`; every other phase gate runs `--direct`; `openspec/config.yaml`, `CLAUDE.md`, `CONTRIBUTING.md` and `docs/openspec-flow.md` state it, the last three with the measured minutes.
- AC-4 `runner-limits-and-waits`: the runner caps its own concurrency below the core count and, while the machine's load is above a limit, holds the start of further test files until it falls; a test shows the cap and the wait, and `--concurrency=<n>` still overrides the cap.
- AC-5 `slow-files-split`: each of the nine files above is measured in the whole run after the repository template (task 2.5), with no other suite running; a file still above 3 minutes there is split at its section headings into parts sized at most 2 minutes by that run, with no test renamed and none lost; the final whole run states the seconds of each file or part as measured, and a part still above 3 minutes is named with its time rather than split again.
- AC-6 `leftover-items-closed`: for `test-private-tmpdir` and `own-files-by-content`, the change's `tasks.md` names what the code lacked and builds it, or states that the item was already done; the roadmap lines are ticked accordingly in the same pull request.
- AC-7 `docs-state-the-rule`: `CLAUDE.md`, `CONTRIBUTING.md` and `docs/openspec-flow.md` state the new gate rule and the measured figures, and a new ADR amends ADR 0026 and ADR 0036.
- AC-8 `map-narrowed`: `scripts/test-map.json` links each hook script under `plugins/openspec/hooks/` only to the test files that exercise it (by what the test files import or run), so a change on `change-loop.mjs`, `deliver-check.mjs`, `guard.mjs`, `flow-check.mjs`, `train-loop.mjs` or `conduct-check.mjs` selects only the test files the classes of `design.md` D-8 keep; restated as measured (coordinator decision 9): with the classes, those six scripts keep 40 (`change-loop.mjs`), 53 (`deliver-check.mjs`), 52 (`guard.mjs`), 38 (`flow-check.mjs`), 4 (`train-loop.mjs`) and 29 (`conduct-check.mjs`) of the 70 suite files (`proof/hub-classes.txt`), so four of the six still select more than half the suite, and the direct tier of (d) below, not the narrowed map, is what brings a phase gate down; the selection for each of those six scripts is printed in `evidence.md` before and after, and the train's whole-suite run stays the backstop for what the map misses. This builds on `test-map-hub-links` (which narrows the hub-module links for `deliver-check.mjs`) and starts after it is archived. Coordinator decisions 6 and 7 add to it: (a) a new or changed `*.test.mjs` or `*-fixtures.mjs` under `plugins/` also selects the scanners that read every test file (`test-tmp.test.mjs`, `test-suite.test.mjs`, which scans the files the same way, and `guard.test.mjs`); (b) a change to `openspec/roadmap.md` or `openspec/config.yaml` selects the tests that read those live files (among them `jira-entry AC-10` of `change-loop-remote-state.test.mjs`); (c) every file under `plugins/core/agents/` is covered by a map entry, so none selects the whole suite. Each is shown by a selection probe in the before and after proofs. Coordinator decision 8 adds: (d) the map gains a `direct` key that names, for each hook script under `plugins/openspec/hooks/` with tests of its own (the six above among them), only the test files written for that script (by name prefix and by subject, not every importer), each within its `files` list; the derivation is committed in `proof/direct-entries.txt`, and the direct selection of each of the six scripts is printed in the after proof.

"The nine files" of AC-5 are the nine of `requirements.md`'s first assumption. The 3 minutes are
read from the per-file summary of the whole runs (`design.md` D-1). AC-4's search for fixed waits (task 1.7) is committed as
`proof/fixed-waits.txt`, which `evidence.md`'s AC-4 row cites. AC-8's selections "printed in
`evidence.md`" are committed as `proof/before-selection.txt` and `proof/after-selection.txt`
(tasks 3.2 and 3.12), with the derivation of the direct entries in `proof/direct-entries.txt`
(task 3.8), and `evidence.md`'s AC-8 row cites the three files, as CLAUDE.md allows for a row's
summary. AC-3's pairs are `proof/gate-pair.txt`'s sections (tasks 2.7 and 3.9, the final pair of 3.14 when a merge of the base came in after 3.9, and 3.14's closing section), which
`evidence.md`'s AC-3 row cites. AC-2's "same sorted test names"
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
  entries (D-6), the six hub keys (D-8), the `scanners` key and rule S8 (D-12), the live-file and
  agent keys (D-13), the `--direct` tier, the `direct` key and M8 (D-14) and its entries (D-15).
- `plugins/openspec/hooks/`: `deliver-check.mjs` (D-4); `test-fixtures.mjs` (L1 and the
  repository template of `gitRepo`) and the test files that split (D-5, D-6); the tests that pin the replaced rules (D-9); the watch waits of
  `conduct-check.test.mjs` (D-11).
- `plugins/openspec/schemas/` and `openspec/schemas/` (`devkit`, `devkit-lite`), and
  `plugins/core/agents/test-runner.md` with its generated copies (D-3).
- Documents: `CLAUDE.md`, `CONTRIBUTING.md`, `docs/openspec-flow.md`, `docs/roles.md`,
  `openspec/config.yaml` (the ADR list, and the `Gates:` line of D-16), `openspec/roadmap.md` (two ticks and the `slow-files-split-2` line) and the headers of
  ADR 0025, ADR 0026 and ADR 0036 (D-7); the Consequences and Review trigger of
  `docs/adr/fast-suite.md`, which state that the 5-minute figure is not reached and the cap's cost
  on an idle machine (coordinator decision 7), its decision 5, the direct tier (coordinator
  decision 8), and the sentences that state the hub keys' measured counts and that four of the six
  still select more than half the suite (coordinator decision 9, `design.md` D-7), and the
  sentences that state AC-3 as measured, with no 300 s stop (coordinator decision 10, `design.md`
  D-7), which the adr-author writes.
- Packs released (`release.md`): `devkit-openspec` minor (the staleness rule and the stage text),
  `devkit-core` patch, `devkit-compozy` patch.
- Dependencies: `test-map-hub-links` archived before phase 3 (task 3.1 checks it after merging
  `origin/main`, where it is archived); ADR 0036 decisions 4 to 6 unchanged; decision 1 leaves the
  map's format to the plan, so the `scanners` and `direct` keys need no new record; the direct tier
  itself is `ADR [fast-suite]` decision 5.

Decisions cited: ADR 0022 (decision 7), ADR 0025 (decisions 1 to 4), ADR 0026 (decisions 1, 4 and
5), ADR 0034 (decision 3), ADR 0036 (decisions 1 to 6), and the two records of `decisions.md`:
`ADR [fast-suite]` (decision 5 the direct tier, amending ADR 0036 decision 4) and
`ADR [fast-suite-own-files-by-content]`; coordinator decisions 1 to 10 of `requirements.md`. D-13 lets the two live-file keys list slow tests, an exception to
`test-map-hub-links` D-3's rule for document keys. D-8 drops links that
`test-map-hub-links` D-4 kept, the alternative that change rejected; AC-8 asks for it, and the
owner sees it at the plan approval. The two tests that pin D-4's kept lists exactly
(`test-map-hub-links AC-3` and `AC-4`, `KEPT_HUB_READERS`) keep their names and their exact
comparison, and their lists become the kept rows of D-8 (task 3.4); the tests that name the files
of AC-5 by stem name the parts after a split (task 2.6, design D-6 and D-9). Open decisions inherited: none (the repository keeps no
open-decisions log).
