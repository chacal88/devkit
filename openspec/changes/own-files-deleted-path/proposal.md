<!-- devkit-stage proposal result=passed attempt=2 commit=5292b090dcff077f393848517ff376f8790cb3c4 -->
# Proposal

Change: `own-files-deleted-path` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md`, `decisions.md`, `design.md`, `release.md`, `specs/test-suite/spec.md`; the record
`docs/adr/own-files-deleted-path.md`, cited `ADR [own-files-deleted-path]`). Base: `origin/main` at
`2f9ea4b7` (train 56), where the branch was cut; no sibling change has merged since.

## Why

`node scripts/test-suite.mjs --own-files` runs the whole suite for an own path that no entry of
`scripts/test-map.json` covers (ADR 0036 decision 2, rule S7). A change that deletes a mapped file must
drop its key in the same commit (check M1 refuses a key for a path that does not exist), so the
deleted path is uncovered and every selective run of that change (the direct tier, the evidence gate,
the real-git run, the train-head run) runs the whole suite (80 files at that gate), though the base's map said which tests
covered the file. `helper-conductor` paid that at its evidence gate on 2026-11-30
(`openspec/changes/archive/2026-11-30-helper-conductor/proof/gate-final-fake.txt` line 5).

## What Changes

- For an own path that is absent from disk and that no entry of the current map covers (a key with an
  empty list counts as no entry; the old side of a rename counts), `--own-files` first selects the
  tests the map at the tip of `origin/<base>` names for it (its exact key, else its longest folder key;
  in `--direct`, the base map's `direct` entry of its exact key), keeping only tests still in the
  branch's suite.
- When that finds nothing (no base entry, every test of it gone, or a base map that cannot be read or
  is not JSON), it selects the suite tests that still exist and whose `*.test.mjs` text at the tip of
  `origin/<base>` holds the path's full repository path (a comment included; no basename match, no
  fixtures module).
- Only when both find nothing, or git fails during the search, the path still gives the whole suite;
  the reason then names only the paths no rule resolved, and why.
- Each path a rule takes prints one line beside its `selected` lines:
  `deleted <path>: the entry <key> of scripts/test-map.json at origin/<base>` or
  `deleted <path>: named by tests at origin/<base>`. When nothing resolves a path, the whole-suite line
  is `selected the whole suite: no entry of scripts/test-map.json covers <paths>` followed by
  ` (deleted, and no entry or test at origin/<base> names: <paths>)`.
- The two new git reads (the base map, the name search) go through the git seam of ADR 0041, and the
  fake git answers both forms, each with a case in its differential test.
- `CONTRIBUTING.md`, the runner's header and the test-suite capability describe the rule; the new ADR
  `ADR [own-files-deleted-path]` records it and amends ADR 0036 decision 2 (its header gets the
  `Amended by` line).

Non-goals: no change for a path on disk, a deleted path the current map covers, a deleted suite test
(S2), a deleted path under `openspec/` (S5), a deleted Markdown file outside `plugins/` (S6), or a train
branch; no change to the command, its flags, the map's format or its checks M1 to M8; no key for an
absent path in the map; the map entry `test-map-named-roadmaps` asks for (`openspec/roadmaps/suite.md`,
a kept file); the `ADRs:` list of `openspec/config.yaml`.

## Acceptance criteria

- AC-1 `deleted-takes-base-entry` — A branch that deletes a file the current map does not cover, whose entry in the map at `origin/<base>` names tests still in the suite, runs those tests and not the whole suite, and prints the base-map line for the path; in `--direct`, an exact key with a base `direct` entry runs only those.
- AC-2 `deleted-takes-name-search` — With no usable base entry (none, all its tests gone, or the base map unreadable or not JSON), the run selects the suite tests that still exist and whose text at `origin/<base>` holds the path, and prints the named-by-tests line.
- AC-3 `whole-only-when-both-empty` — When neither finds anything, or git fails in the search, the whole suite runs and the reason names the unresolved paths and says why; a resolved path beside them is not named in the reason.
- AC-4 `others-unchanged` — No behaviour changes for a path on disk, a deleted path the current map covers, a deleted suite test, a deleted `openspec/` path or a deleted markdown file outside `plugins/`, or a train branch.
- AC-5 `documented` — The test-suite capability, `CONTRIBUTING.md` and the runner's header describe the rule, and the new ADR records it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `test-suite`: gains the requirements for how `--own-files` selects tests for a deleted own path that
  no entry of the current map covers, what it prints, and which paths keep today's result (ADDED
  requirements; no existing requirement changes).

## Impact

- `scripts/test-suite.mjs` (the runner): `selectTests` takes an optional base reader; a new exported
  `baseReader`; `selectOwn` and `selectionLines` print the `deleted` lines; `readTestMap` shares its
  JSON parse with the base reader. Its header and the comment of `selectTests` name the rule.
- `plugins/openspec/hooks/test-suite.test.mjs`: new `selectTests` rows, `baseReader` rows on fixture
  repositories and end-to-end runs in synthetic git trees; no existing test changes.
- `plugins/openspec/hooks/git-fake.test.mjs`: one differential case for the two git forms;
  `scripts/git-fake.mjs` changes only if that case shows a gap.
- Documents: `CONTRIBUTING.md` (rule S7 and the printed lines), `docs/adr/own-files-deleted-path.md`
  (exists), `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md` (one `Amended by` line).
- No pack file changes (`release.md`: `packs: []`); `scripts/test-map.json` gains no entry (no script or
  test is added or moved).
- Dependencies: ADR 0025 decision 1 (own files), ADR 0036 decisions 1, 2, 5, 6, ADR 0037 decision 5
  (direct tier), ADR 0041 decisions 1 to 3 (seam, fake), ADR 0046 (the `train head` row, this change
  adds an ADR). Open decisions inherited: none.
- Exit criteria: `openspec validate own-files-deleted-path --type change --strict`;
  `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` at the phase gate;
  `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` at the evidence gate; each
  touched test file alone; the `train head` row; the real-run proof of every case in `design.md` D-9.
