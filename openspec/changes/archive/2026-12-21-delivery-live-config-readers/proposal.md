<!-- devkit-stage proposal result=passed attempt=1 commit=5ac986b3cdf6017cb68b9eecf1668367aa7bed84 -->
# Proposal

Change: `delivery-live-config-readers` · Date: 2026-12-15 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md); the line `delivery-live-config-readers` of
`openspec/roadmaps/suite.md`; [tasks.md](tasks.md); [release.md](release.md)). Script: `devkit-lite`
(no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-8). Plan base: the branch at `5ac986b3`,
opened on `main` at `0935ed3a` (train 151), which is also the local `origin/main`. No fetch was made
for this plan.

## Why

`devkit.delivery.live` of `openspec/config.yaml` is the command the conductor runs on the head of a
pull request whose files are all under `openspec/`, before it merges that pull request off the train
(ADR 0044, decision 13). The command names 9 test files. The suite tests that read the live documents
are the 20 that `scripts/test-map.json` lists under `files["openspec/config.yaml"]` (18) and
`files["openspec/roadmap.md"]` (4, two of them also under the first key). 11 of those 20 are not in
the command, so such a pull request can merge while they are red. ADR 0044's review trigger names
this case ("a suite test that reads a live repository document is found outside the conductor's
list"). No test catches it today.

## What Changes

- `plugins/openspec/hooks/test-map-documents.test.mjs` gets a pure helper, `liveProblems({ map,
  live })`. It names each test of those two map keys that the command leaves out. Three tests use it:
  - a unit test on synthetic input;
  - a test on the tree: every reader is in the command (AC-1);
  - a test on the tree: the 9 files the command held before this change are still in it (AC-2).

  The tests read the command with `guard.mjs#readLiveSetting`, the reader `roadmap-loop.mjs` uses for
  `live-check`.
- `scripts/test-map.json`, `files["openspec/config.yaml"]`, gains one entry,
  `plugins/openspec/hooks/test-map-documents.test.mjs`. This edit is not in the request but is
  required. The new tests read the live config, and `CONTRIBUTING.md` says the keys of
  `openspec/roadmap.md` and `openspec/config.yaml` "list every test that reads the live file".
  Without the entry, a pull request that drops a reader from the command would not select the test
  that catches the drop. The key then holds 19 tests, and the two keys together hold 21.
- `openspec/config.yaml`, key `devkit.delivery.live`: the 12 readers missing from the command are
  added. They are the 11 of requirements.md and `test-map-documents`, which the entry above makes a
  reader. The command stays one literal line and is not derived from the map (requirements.md,
  assumption 1). This changes what the conductor runs before an `openspec/`-only merge, so the PR
  body states the command before and after:
  - **Before** (9 files): `node scripts/test-suite.mjs` followed by
    `plugins/openspec/hooks/<name>.test.mjs` for `change-loop-compozy`, `change-loop-declared-ends`,
    `change-loop-remote-state-budget`, `change-loop-remote-state-locate`, `change-loop-post-merge`,
    `delivery-models-archive`, `project-loop-documents`, `roadmap-loop-followups` and
    `roadmap-loop-upfront-board`, in that order.
  - **After** (21 files): the same 9 in the same order, then these 12 in this order, each written as
    `plugins/openspec/hooks/<name>.test.mjs`: `compozy-driver`, `deliver-check-archive-summary`,
    `git-fake`, `guard`, `release-note`, `release-tags`, `roadmap-board`, `specs-strict`,
    `stage-models-spend`, `test-map-documents`, `test-suite` and `train-head-gate`. The 21 files are
    exactly the two keys' union.
- `plugins/openspec/hooks/guard.test.mjs`, test `conductor AC-22 live-check: every file of this
  repository's delivery.live command exists and is mapped in scripts/test-map.json`. This edit is not
  in the request either but is required. The test counts a file as mapped only when the map's `slow`
  list holds it. The 9 files of today are all slow, but 8 of the 12 added are not (`compozy-driver`,
  `git-fake`, `guard`, `roadmap-board`, `specs-strict`, `test-map-documents`, `test-suite`,
  `train-head-gate`), so the config edit turns this test red. Its set becomes every test file the map
  lists, in `slow` and in every `files` list. Its `Invariant:` line already says that ("is a test file
  of the suite's map"). Its name and messages are unchanged.
- One fact in requirements.md is corrected here. Assumption 3 says the map lists
  `change-loop-post-merge` and `change-loop-remote-state-budget` under neither key. Both are listed
  under `files["openspec/roadmap.md"]`. They stay in the command either way, so no requirement
  changes.

## Acceptance criteria

- AC-1: every test listed under `files["openspec/config.yaml"]` or `files["openspec/roadmap.md"]` of `scripts/test-map.json` is in `devkit.delivery.live`; a reader left out of the command fails a test that names it (mutation proof: removing one entry turns it red).
- AC-2: the 9 entries the command holds today are still in it, pinned by a test that fails when one is dropped.
- AC-3: the plan states the command before and after, and its measured run time.

The run time (AC-3) is measured after the approval by the conducting session, under the slot the
coordinator grants (task 2.13). It is stated in `evidence.md` and in the PR body, never in a plan
file. The estimate before the measure is about 3 to 6 minutes for the 21 files at 4 at once. A run
cannot end before its largest file, and `guard.test.mjs` and `test-suite.test.mjs` are among the
largest. The 9-file command is timed in the same slot beside it, for comparison.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. `openspec/specs/roadmap-conductor/spec.md` already has the requirement "An openspec-only pull
request merges after the live documents' tests, never during a train". It says the conductor runs
"the project's suite test files that read live repository documents". This change brings the
repository's own command up to that requirement and changes no requirement. `.openspec.yaml` sets
`skip_specs: true`.

## Impact

- Surfaces: the repository's own config, its test map and two suite test files. No hook, skill,
  agent, schema, template or doc changes, and `release.md` says `packs: []`. Outside the change
  folder the edited files are exactly these four:
  - `openspec/config.yaml`;
  - `scripts/test-map.json`;
  - `plugins/openspec/hooks/test-map-documents.test.mjs`;
  - `plugins/openspec/hooks/guard.test.mjs`.
- What runs: the conductor's `live-check` on an `openspec/`-only pull request runs 21 files instead
  of 9, so it takes longer (AC-3 measures it). An edit of `openspec/config.yaml` also selects
  `test-map-documents` in `--own-files`. The train is unchanged, because it runs the whole suite.
- The `guard.mjs` key is not edited. The new test imports `guard.mjs` but is not added to
  `files["plugins/openspec/hooks/guard.mjs"]`. That key is not a complete list of importers:
  `git-fake.test.mjs` and `roadmap-board.test.mjs` import `guard.mjs` and are not in it either. The
  reader the test uses is pinned by `guard.test.mjs`, which that key selects.
- Other readers of the setting:
  - `guard.test.mjs`: `liveSetting` and `readLiveSetting` units on synthetic blocks, and the on-tree
    AC-22 test above;
  - `roadmap-loop-conductor.test.mjs`: `LIVE_CONFIG`, a synthetic `true` command;
  - `train-head-gate.test.mjs`: a synthetic `npm run live`.

  Only the AC-22 test reads the repository's own command, and no test pins its text or its list (the
  greps of task 2.10).
- This change's own selection: phase 1 selects 7 test files in both tiers, and phase 2 selects 23 in
  both tiers (H-7).
- Dependency: `ship-change-skill-reader-map`, archived on the base. It completed the two map keys,
  except for the reader this change adds, and its retro proposed this line.
- Decisions cited:
  - ADR 0044 decision 13: the conductor runs the live documents' tests before an `openspec/`-only
    merge.
  - ADR 0044's Consequences line "The live-document test files are named in the conductor, not in
    `scripts/test-map.json`". The list stays in the config, as that line says.
  - ADR 0044's review trigger.
  - ADR 0036 decision 4 and ADR 0037 decision 5: the selective gates.
  - ADR 0041: the fake git by default.
  - ADR 0034: the release note.
  - ADR 0052: the owner's plan approval.

  ADR 0044 rejected an alternative: map keys that select these tests for every pull request's
  `check`, so no conductor step is needed. This change does not take that alternative. The
  conductor's step stays and runs the config's list, and the map is only read as the cross-check of
  that list. Open decisions inherited: none.
