<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> delivery-train-test-split (after: train-failure-record) — found by train-failure-record's gate (2026-12-05): `delivery-train-after.test.mjs` and `delivery-train-depart.test.mjs` take 272 s and 190 s inside a concurrency-6 run (150 s and 110 s alone), past the about 180 s of `CONTRIBUTING.md`; split each at a section heading, keeping every test name, with `scripts/test-map.json` edited in the same commit; its test: the same test names pass, and no file passes 180 s in a recorded concurrency-6 run

## Classification

domain=process type=feature flags=[] (confirmed: tests only, no behaviour changes)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Only the two files are split: `plugins/openspec/hooks/delivery-train-after.test.mjs` (2133 lines, 124 tests at the base) and `plugins/openspec/hooks/delivery-train-depart.test.mjs` (939 lines, 49 tests). Their shared helpers stay in `plugins/openspec/hooks/delivery-train-fixtures.mjs`, which both already import; no new fixtures module is needed unless a part shares a helper that only it and a sibling part use.
- The parts are named `delivery-train-after-<part>.test.mjs` and `delivery-train-depart-<part>.test.mjs`; the first part of each keeps the original file name, so a reference to the original name stays true. Cuts fall at the existing section headings (a column-0 comment line of 20 or more `-`, or the `// ----` lines of the late sections); a section that alone passes the limit is cut between two tests under a new subheading.
- No test is renamed, no test body changes, and every test name keeps its `delivery-train ` prefix; the sorted test names of the parts equal those of the file at the base, and the counts are equal.
- `scripts/test-map.json` (`files`, `slow`, `direct`) names the parts in the same commit; the stem lists of `plugins/openspec/hooks/test-suite.test.mjs` (`SPLIT_PARTS` and the hub-reader lists) name them too, and the part headers say which part of the original they are.
- The split is by the seconds of each section, taken from a run of each file alone at the plan base (design H-1); the target is about 75 s per part alone, so a part stays below 180 s inside a concurrency-6 run.
- The sentences of `CONTRIBUTING.md` and `CLAUDE.md` that name the two files or state their counts are updated where they stop being true.
- The release note lists `packs: []`; no new ADR.
- The gates run on the fake git, `env TMPDIR=/var/tmp/ds`, `--concurrency=3`, load under 8, and no suite file while `/var/tmp/devkit-suite/whole-suite.lock` exists.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `parts-under-the-limit` — every part of the two files, run alone on the fake git (`node scripts/test-suite.mjs <part>`), takes at most 90 s, and the evidence states the measured seconds of every part.
- AC-2 `same-tests-per-file` — for each original file, the sorted test names of its parts equal the sorted test names of the file at the base and the counts are equal; the evidence holds one proof row per original file.
- AC-3 `map-names-the-parts` — `scripts/test-map.json` (`files`, `slow`, `direct`) and the tests that pin the split stems name the parts, and `node scripts/test-suite.mjs --own-files` passes.
- AC-4 `none-past-180` — in one recorded concurrency-6 run of the parts (`node scripts/test-suite.mjs --concurrency=6` on the parts, with the load recorded before and after), no part passes 180 s; a figure above it does not block the change and becomes a roadmap follow-up line.
- AC-5 `no-behaviour-change` — no product script changes and no test is renamed, removed or has its body changed; only tests are moved and the names that point at them updated.

## Out of scope

- Splitting any other file (`delivery-train-archives`, `-boarding` and `-next` are already parts of the earlier split).
- Changing the runner, the git seam or the selection rules.
- A new test name or a new test.

## Answered by triage

1. [scope] Which files are split? → The two the roadmap line names (source: `openspec/roadmaps/train.md:45`).
2. [project rules] How are a split's names and counts proven? → The sorted test names before and after are equal, one proof row per original file (source: `CONTRIBUTING.md:58`, `openspec/changes/archive/2026-12-05-slow-files-split-2/requirements.md`, AC-2).
3. [project rules] Is the map edited in the same commit? → Yes: `node scripts/test-suite.mjs --own-files` refuses a map that misses the file (source: `CLAUDE.md`, working rules).
4. [edges] Which git do the gates use? → The fake git for a change's gates; real git only where the plan asks (source: `CLAUDE.md`, Commands).
5. [project rules] Is a whole-suite run needed? → No: the gates are selective, as the coordinator's rules say (lean gates); a new fixtures module would add a whole-suite run before the first review round (source: `CONTRIBUTING.md:56`).

## Questions asked

None: the coordinator's go message holds the standing answers (lean gates, no question to the owner); the plan is sent to the coordinator for approval.
