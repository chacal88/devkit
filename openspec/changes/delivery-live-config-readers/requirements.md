<!-- devkit-stage requirements result=passed attempt=1 commit=5ac986b3cdf6017cb68b9eecf1668367aa7bed84 -->
# Requirements

## Request

> Roadmap line delivery-live-config-readers: 11 of the 18 suite tests listed under files["openspec/config.yaml"] of scripts/test-map.json are not in devkit.delivery.live of openspec/config.yaml, so a pull request of openspec/ files merged off the train does not run them (ADR 0044, decision 13 and its review trigger). Add the readers to the command, or derive it from the map. Test: a live reader of a live document left out of the command fails a test.

## Assumptions

Classification: domain=process, type=bug, flags=[] (confirmed by the coordinator of the round, for the owner).

- `devkit.delivery.live` of `openspec/config.yaml` stays a literal list of test files (ADR 0044 names the list in the config, not in `scripts/test-map.json`); it is not derived from the map. No ADR changes.
- The live readers are the tests listed under `files["openspec/config.yaml"]` and `files["openspec/roadmap.md"]` of `scripts/test-map.json`. The ADR index of decision 13 is the ADRs list inside `openspec/config.yaml`, so it is covered by the first key; the map has no separate index key (its `docs/adr/*` keys are per record and a record is not an `openspec/` file).
- The two entries already in the command that the map does not list under those keys (`change-loop-post-merge.test.mjs`, `change-loop-remote-state-budget.test.mjs`) stay.
- The 11 missing readers added: `compozy-driver`, `deliver-check-archive-summary`, `git-fake`, `guard`, `release-note`, `release-tags`, `roadmap-board`, `specs-strict`, `stage-models-spend`, `test-suite` and `train-head-gate` (`plugins/openspec/hooks/*.test.mjs`), plus the new test itself, `test-map-documents`: 12 files added, 21 in the command.
- The new test lives in `plugins/openspec/hooks/test-map-documents.test.mjs`. The map lists it under other keys but not under `files["openspec/config.yaml"]`; it reads the config, so this change adds it there (one line of `scripts/test-map.json`).
- The `conductor AC-22 live-check` test of `plugins/openspec/hooks/guard.test.mjs` takes its mapped set from `map.slow` alone; with fast readers in the command it would go red, so this change widens that set to every list under `map.files` (one line, AC-1's consequence).

## Acceptance criteria

- AC-1: every test listed under `files["openspec/config.yaml"]` or `files["openspec/roadmap.md"]` of `scripts/test-map.json` is in `devkit.delivery.live`; a reader left out of the command fails a test that names it (mutation proof: removing one entry turns it red).
- AC-2: the 9 entries the command holds today are still in it, pinned by a test that fails when one is dropped.
- AC-3: the plan states the command before and after, and its measured run time.

## Out of scope

- Deriving the command from the map; any change to ADR 0044; `guard.mjs`, `roadmap-loop.mjs`, `release-merge.mjs`.
