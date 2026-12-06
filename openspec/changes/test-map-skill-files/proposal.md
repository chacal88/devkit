<!-- devkit-stage proposal result=passed attempt=1 commit=75cf95b888db1e0c37de49f14f2ab3af9dce4301 -->
# Proposal

Change: `test-map-skill-files` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/suite.md`, line 12;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-5). Plan base: the branch at `75cf95b8`, opened on `main` at `5cd90fd8` (train 66); no fetch
was made for this plan.

## Why

`scripts/test-map.json` has an exact `files` key for 7 of the 32 tracked `SKILL.md` files under
`plugins/`; the other 25 have no key, so an own path that is one of them takes rule S7 of
`selectTests` in `scripts/test-suite.mjs` and selects the whole suite. A one-sentence skill edit made
every gate of `round-29-link-and-criteria-fixes` from phase 3 on run 17 to 22 minutes in place of about 5.
Nothing stops the next skill from landing without a key, so the fix needs a guard test as well as the keys.

(`requirements.md` counts 26 unmapped files; the count at the plan base is 25, measured in H-1 of
`tasks.md`. `requirements-grill/SKILL.md` already has its key, as that file states.)

## What Changes

- New suite test `plugins/openspec/hooks/test-map-skills.test.mjs`. Invariant: every `SKILL.md` under
  `plugins/` (no `node_modules`) is an exact key of `files` in `scripts/test-map.json` whose list
  holds at least one suite test file. Layer: the data of `scripts/test-map.json` (its `files` key),
  read against the skill files on disk. Suite: this file, run by `node scripts/test-suite.mjs` in a
  process of its own (ADR 0026). A function of the file, `unmappedSkills(root, map)`, walks
  `<root>/plugins` and returns each refused path with the reason. Fixture trees, made with the suite's
  `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs`, prove the refusal. A case on the repository
  proves the real map, and a case on `selectTests` proves the one-test selection.
- `scripts/test-map.json`, in the same commit as the test file (CLAUDE.md working rule): one exact
  `files` key per unmapped `SKILL.md` (25 keys). A key lists the suite tests that read that file's
  text (8 keys). A skill no test reads lists the new test file (17 keys). An empty list is not used:
  S4 sends an empty key to the whole suite (`requirements.md`, assumptions). The new test file is
  also added to the lists of `scripts/test-map.json` (it reads the map) and `scripts/test-suite.mjs`
  (it imports the script), so it is linked (M6) and a later map edit runs it.
- `.openspec.yaml` of the change sets `skip_specs: true`: no spec-level behaviour changes.
- `release.md` states `packs: []`: no pack version, no `CHANGELOG.md` line, no ADR.

Non-goals: changing S1 to S8 or what an empty `files` list means; keys for other file kinds under
`plugins/` (agents, templates); a sentence in `CONTRIBUTING.md` or `CLAUDE.md` (the test's failure
message names the fix, and a `CONTRIBUTING.md` edit would add `guard.test.mjs` and `test-suite.test.mjs`
to every gate of this change); any ADR.

## Acceptance criteria

- AC-1 `every-skill-mapped`: every tracked `SKILL.md` under `plugins/` is an exact key of `files` in `scripts/test-map.json`, each listing at least one existing suite test.
- AC-2 `unmapped-skill-refused`: a test builds a fixture tree with a `SKILL.md` that has no key and the check names that path; a mapped one passes.
- AC-3 `one-test-selected`: `node scripts/test-suite.mjs --own-files` on a branch that edits only a `SKILL.md` with no reader selects the new test and no whole suite.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change adds test-map data and a guard test, and no specified behaviour of a pack changes,
so the change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `plugins/openspec` (one new test file under `hooks/`, shipped with the pack but run only by
  the suite) and the repository's `scripts/test-map.json`. No hook, skill text, agent, schema or
  manifest changes.
- Tests: no existing test file is edited. `test-suite.test.mjs` (T-16, `mapProblems` of the
  repository's map is empty; the document-key invariant, which reads no `plugins/` key) and
  `git-seam.test.mjs` (M-1, the `scripts/test-suite.mjs` list holds `git-fake.test.mjs`) read the edited
  map and must stay green (H-4 of `tasks.md`). Both gates select the new test, the four `scanners`
  (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`) and nothing else.
- Dependencies: none open. Decisions cited: ADR 0026 (a file per process, each in its own temporary
  folder), ADR 0036 (a change runs the tests its own files map to), ADR 0037 decision 5 (the `--direct`
  phase-gate tier), ADR 0041 (the fake git by default), ADR 0034 (the release note).
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green at
the phase-1 gate. At the evidence gate, `node scripts/test-suite.mjs --own-files && python3
scripts/check.py` green and the AC-3 real run saved under `proof/`. `openspec validate
test-map-skill-files --type change --strict` passes.
