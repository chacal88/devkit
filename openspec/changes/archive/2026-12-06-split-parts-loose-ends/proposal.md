<!-- devkit-stage proposal result=passed attempt=1 commit=822dccabce326eb1dc74b8682ee8a81457294363 -->
# Proposal

Change: `split-parts-loose-ends` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/suite.md`; the
review of `slow-files-split-2`, `openspec/changes/archive/2026-12-05-slow-files-split-2/reviews/`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-6). Plan base: the branch at `822dccab`, opened on `main` at `0c9f6b57` (train 64); no fetch was
made for this plan.

## Why

The review of `slow-files-split-2` (2026-12-05) left four non-blocking loose ends of the split: the
`scripts/test-map.json` key of `plugins/openspec/hooks/change-loop-remote-fixtures.mjs` selects
`change-loop-remote-worker.test.mjs` and `change-loop-remote-state-locate.test.mjs`, which do not import
it; the `//` headers of `change-loop-remote-jira.test.mjs` and `change-loop-remote-state-budget.test.mjs`
say their pair shares `change-loop-remote-fixtures.mjs`, which their sibling parts do not import, and
their second line reads the original file's share as their own; no test pins the split's fixtures keys,
nor that `devkit.delivery.live` names every split part that reads a live document; and one comment of
`status-line.test.mjs` is one 162-column line. Each is cheap now and costs a wrong selection or a missed
live check later.

## What Changes

- `scripts/test-map.json`: the key `plugins/openspec/hooks/change-loop-remote-fixtures.mjs` lists only
  `change-loop-remote-jira.test.mjs` and `change-loop-remote-state-budget.test.mjs`, the two test files
  that import it (measured at the plan base, H-1). No other key changes.
- The `//` header lines 2 and 3 of `plugins/openspec/hooks/change-loop-remote-jira.test.mjs` and
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`: line 2 names what the part shares
  with its sibling and the module it shares across the pair (`change-loop-remote-fixtures.mjs`, shared by
  jira and state-budget); line 3 quotes the original file's header as the original's, so its "What the
  parts share" sentence no longer reads as the part's own. Exact text in H-2.
- `plugins/openspec/hooks/guard.test.mjs` (suite `guard`): two new tests right after
  `conductor AC-22 live-check`, one per guard (H-3, H-4): (a) the map key of each of the four split
  fixtures modules (`change-loop-compozy-fixtures.mjs`, `change-loop-declared-fixtures.mjs`,
  `change-loop-remote-fixtures.mjs`, `change-loop-remote-state-fixtures.mjs`) lists exactly the test
  files that import it; (b) every part of the families `change-loop-compozy*`, `change-loop-declared*`
  and `change-loop-remote*` (which holds `change-loop-remote-state*`) that reads a live document is named
  by `devkit.delivery.live` of `openspec/config.yaml`. Each test also runs its own checker on one bad
  input, so the guard is shown to fail where it should.
- `plugins/openspec/hooks/status-line.test.mjs`: the comment of line 5 is wrapped in two lines, same
  words.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: no edit of `plugins/openspec/hooks/change-loop.mjs`, of any other test file (the worker and
state-locate parts keep their headers, whose line 2 is true), of a fixtures module, of
`openspec/config.yaml`, of `CLAUDE.md` or of an ADR; no new test file, so no new map entry; no split or
timing of any file; no guard for the fixtures keys outside the slow-files-split-2 families. Flagged, not
done: a change that edits only `scripts/test-map.json` selects `test-suite.test.mjs`, not
`guard.test.mjs`, so guard (a) runs for such a change only at the train (H-6, risk row); linking
`guard.test.mjs` to that key is outside the request and is left to the retro.

## Acceptance criteria

- AC-1: the map key of `change-loop-remote-fixtures.mjs` selects exactly the test files that import it.
- AC-2: the headers of the jira and state-budget parts name the files they really share.
- AC-3: a test fails when a fixtures module's map key lists a test file that does not import it, or
  misses one that does.
- AC-4: a test fails when a part that reads a live document is missing from `devkit.delivery.live`.
- AC-5: no line of the comment in `status-line.test.mjs` passes 140 columns where the nit named it, and
  the test count of every touched file is unchanged except the two new tests.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change edits a test map entry and test comments and adds two repository guard tests; no
behaviour of a hook, skill or agent changes, so the change sets `skip_specs: true` in its
`.openspec.yaml`.

## Impact

- Surfaces: `plugins/openspec` (four test files: `guard.test.mjs`, `change-loop-remote-jira.test.mjs`,
  `change-loop-remote-state-budget.test.mjs`, `status-line.test.mjs`) and `scripts/test-map.json`; no
  hook, skill, agent, schema, manifest or document.
- Tests: `node scripts/test-suite.mjs --own-files` and its `--direct` tier both select the four edited
  test files, `test-suite.test.mjs` (the map key of `scripts/test-map.json`) and the four `scanners`
  (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`), H-5.
- Dependencies: `slow-files-split-2` (archived 2026-12-05, on the base). Decisions cited: ADR 0036 (the
  map and `--own-files`), ADR 0037 decision 5 (the direct tier and the scanners of rule S8), ADR 0041
  (the fake git by default), ADR 0044 (`delivery.live`, the live-document files of its decision 13),
  ADR 0034 (the release note).
- Open decisions inherited: none.

Exit criteria: the phase 1 gate `node scripts/test-suite.mjs --own-files --direct && python3
scripts/check.py` and the phase 2 gate `node scripts/test-suite.mjs --own-files && python3
scripts/check.py` green, each its own `pass` row in `evidence.md`; each touched test file run alone with
its count saved under `proof/`; `openspec validate split-parts-loose-ends --type change --strict` passes.
