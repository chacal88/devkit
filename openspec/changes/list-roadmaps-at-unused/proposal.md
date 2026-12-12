<!-- devkit-stage proposal result=passed attempt=1 commit=9e99a947b70eab2eddefddb918cc84057861ccf3 -->
# Proposal

Change: `list-roadmaps-at-unused` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/coordinator.md`, a
follow-up of `coordination-cleanup`, 2026-12-06; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the
how is in [tasks.md](tasks.md), H-1 to H-3). Plan base: the branch at `9e99a947`, cut from `origin/main` at
`96a99218` (train 126); no fetch was made for this plan.

## Why

Since `coordination-cleanup` removed the old coordination, the exported function `listRoadmapsAt` of
`plugins/openspec/hooks/guard.mjs` has no caller in production: only its own three tests read it. Dead code with
tests keeps a git reader (`ls-tree`, `show` at a revision) alive that nothing needs, and every reader of the roadmaps
has to tell it apart from the live `listRoadmaps`.

## What Changes

- `plugins/openspec/hooks/guard.mjs`: the exported function `listRoadmapsAt(root, rev)` and its one comment line
  above it (`// The same lists at a revision, through git; ...`) are removed: 16 lines, the blank line before them included (lines 2208 to 2223 at the plan base).
  Nothing else in the file changes: `roadmapsFrom`, `roadmapFileName`, `ROADMAPS_DIR`, `DEFAULT_ROADMAP_FILE` and
  `gitRead` stay, each with other callers (`listRoadmaps` calls the first two; `gitRead` serves the slice contract
  and the base readers, lines 406 to 503 at the plan base).
- `plugins/openspec/hooks/roadmap-named.test.mjs`: the three tests named `D-1 listRoadmapsAt ...` and their
  two-line invariant comment (`// Invariant: the same lists are read from a revision ...` and
  `// Layer: guard.mjs#listRoadmapsAt. Suite: roadmap-named.`) are removed: 19 lines, the blank line before them included (lines 155 to 173 at the plan base).
  No other test changes; the imports stay used (`put` and `gitRepo` by the `listRoadmaps` tests).
- No behaviour changes: no production script calls the function.

Non-goals (requirements.md, Out of scope): any other unused export; the other readers of the roadmaps;
`openspec/changes/archive/`, whose proof files keep naming the old tests; the fake git's `ls-tree`, which other
readers still call; the header comment of `roadmap-named.test.mjs`, which describes the split and stays true.

## Acceptance criteria

- AC-1: `listRoadmapsAt-gone` — `git grep -n listRoadmapsAt -- plugins scripts` prints nothing.
- AC-2: `roadmap-readers-unchanged` — no behaviour changes: the tests of
  `plugins/openspec/hooks/roadmap-named.test.mjs` that remain pass, `listRoadmaps` and `readRoadmap` included.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: no spec names `listRoadmapsAt` and no requirement changes, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

- devkit-openspec (`plugins/openspec/hooks/`): one export fewer in `guard.mjs`; three tests fewer in
  `roadmap-named.test.mjs`. No other pack, document, schema, message key or spec changes.
- `scripts/test-map.json`: not edited; no test or script file is added, moved or removed.
- `plugins/openspec/hooks/roadmap-loop.mjs` and `plugins/openspec/hooks/guard.test.mjs`: not touched.
- Tests that pin what changes: only the three removed tests, found by `git grep -n listRoadmapsAt` over the whole
  checkout outside `openspec/changes/` (hits: the function, the three tests and their layer comment, and the roadmap
  line in `openspec/roadmaps/coordinator.md`) and by their names (`reads the committed roadmaps`, `revision with
  neither file`, `revision with the default file`: no other hit). No test pins a line number of `guard.mjs` past
  line 2209, a count of its exports or a count of the tests in `roadmap-named.test.mjs`.
- Dependencies: `coordination-cleanup` (archived); no ADR is cited and none is written; no open decision applies.
- Release: [release.md](release.md), `devkit-openspec: patch`; the delivery writes the version and the changelog at
  the merge.
- Exit criteria: the gates of [tasks.md](tasks.md) section 1, `env TMPDIR=/var/tmp/l node scripts/test-suite.mjs
  --own-files --concurrency=3` and `python3 scripts/check.py`.
