<!-- devkit-stage proposal result=passed attempt=1 commit=79ab2044ce18966bffb61267adecb12985e474c7 -->
# Proposal

Change: `roadmap-named-nits` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line in `openspec/roadmaps/coordinator.md`; the retro of
`multi-roadmaps`, learning 4; `release.md`). Script: `devkit-lite` (no `design.md`: the how is in
`tasks.md`, H-1 to H-8). Plan base: `79ab2044` (the open commit, on `origin/main` `c9d1feb2`).

## Why

The review of `multi-roadmaps` (2026-11-29) left four nits that its retro sent to this roadmap line.
`parseRoadmap` drops an `after:` token it cannot read (`Alpha/x`), so its line loses that dependency
with no word to anyone; `stateEntries` makes `runFileOfChange` read every run file again for each id
it lists; seven text pins of `guard.test.mjs` (D-13, D-14) match whole sentences, so a reword turns
them red without the rule changing; and `DEFAULT_RUN_FILE` in `roadmap-named.test.mjs` copies by
hand what `emptyRun()` returns, so the two can drift.

## What Changes

- `plugins/openspec/hooks/guard.mjs`: `parseRoadmap` keeps each non-empty `after:` token it refuses
  on the item, in a new field `afterMalformed` (an array, in the order written) that is present only
  when the line has such a token; `after` still holds only the well-formed tokens, so a line with
  only well-formed tokens has today's exact shape. `crossProblems` gives such a line the problem
  `{ why: 'after-malformed', params: { after: <first refused token> } }`, after the duplicate check
  and before the qualified tokens, so the line is `unresolved`: blocked, announced once, never started.
- `plugins/openspec/hooks/change-loop.mjs`: the message `line.after-malformed` in English and in
  Brazilian Portuguese; `stateEntries` builds one index of the run files and hands it to
  `stateFactsOf`, which looks the change up in it instead of reading the files again.
- `plugins/openspec/hooks/run-file.mjs`: a new `runIndexOf(cwd)` (each run file of `runFiles`, read
  once, with its run) and an optional third argument `index` of `runFileOfChange`; without it the
  function reads the files as today.
- `docs/openspec-flow.md`: the **Named roadmaps.** paragraph says that an `after:` entry that is
  neither form blocks its line too.
- Tests: new tests in `plugins/openspec/hooks/roadmap-named.test.mjs` (N1 to N9 for the token, R1
  and R2 for the run files); its `DEFAULT_RUN_FILE` derived from `RUN.emptyRun()` plus the fields the
  test fixes; the seven D-13 and D-14 tests of `plugins/openspec/hooks/guard.test.mjs` assert file
  names, flags, keys and the order of entries instead of whole sentences.
- `scripts/test-map.json`: `roadmap-named.test.mjs` joins the tests of
  `plugins/openspec/hooks/stage-models-fixtures.mjs`, whose `countReads` it now imports.

Non-goals: the train's tick of a change from a named roadmap file (design R-4 of `multi-roadmaps`,
the roadmap line that follows); the session-start report of `guard.mjs` (`roadmapReport`), which keeps
reading `after` only; the project loop's roadmap listing (`project-loop.mjs`); the per-id run-facts
lookup of the roadmap board (`roadmap-loop.mjs`, `collectRoadmap`), which keeps calling
`stateFactsOf` without an index; an open change whose line holds a refused token (an open line keeps
its class, multi-roadmaps D-8, and its merge waits on its well-formed tokens only, as today); any
other text pin of the repository (`roadmap-loop-followups.test.mjs` keeps its own pin of the skill's
description, unedited).

## Acceptance criteria

- AC-1: A line whose `after:` list holds a malformed token (`Alpha/x`) is reported with the problem key `after-malformed` and stays blocked; a line with only well-formed tokens never gets that key.
- AC-2: `stateEntries` reads each run file once per call whatever the number of ids; the entries it returns are the same as before.
- AC-3: The reworded D-13 and D-14 pins pass on today's text, name their invariant in `tasks.md`, and each group goes red under one mutation of its invariant (shown in `evidence.md`).
- AC-4: `DEFAULT_RUN_FILE` is derived from `emptyRun()`; the default-run AC-14 assertion still holds.
- AC-5: No other behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: the requirement "A dependency may name another roadmap" gains the rule
  that an `after:` entry which is neither a bare id nor `<roadmap>/<id>` blocks its line, naming the
  entry, and no run starts it, with one new scenario (`specs/roadmap-coordination/spec.md`). AC-2 to
  AC-4 change no behaviour and no spec.

## Impact

- Code: `guard.mjs` (`parseRoadmap`, `crossProblems` and its comment), `change-loop.mjs` (two
  message lines, `stateFactsOf`, `stateEntries`), `run-file.mjs` (`runIndexOf`, `runFileOfChange`).
  No signature loses an argument; every other caller of `runFileOfChange` and `stateFactsOf`
  (`placeFacts`, `placeChange`, `collectRoadmap`) passes no index and behaves as today.
- Consumers of the item shape, read for this plan (`tasks.md` H-2): `classifyLines` copies named
  fields only; `project-loop.mjs`, `run-file.mjs#runFileOfChange`, `change-loop.mjs#stateEntries` and
  `deliver-check.mjs` read ids or files; `roadmapReport` and the open-change wait of `roadmap-loop.mjs`
  read `after`; `scripts/check.py` keeps no copy of the roadmap grammar. None reads a new field.
- Existing tests that pin the item shape, the problem keys or the message tables and stay green
  unedited are listed in `tasks.md` H-2; the existing tests edited are the seven D-13/D-14 tests
  (AC-3, `tasks.md` H-6) and the AC-14 test (AC-4, H-8), and one invariant comment of
  `roadmap-named.test.mjs` is corrected (H-3).
- Live roadmaps: no line of `openspec/roadmap.md` or `openspec/roadmaps/*.md` holds a refused token
  today (scanned at the plan base), so no live line becomes blocked.
- Release: `devkit-openspec` patch (`release.md`); no version, changelog line, CI pin or ADR number
  is edited by hand (ADR 0034).
- Dependencies: change `multi-roadmaps`, archived (`openspec/changes/archive/2026-11-29-multi-roadmaps/`).
  Decisions cited: ADR 0039 (`docs/adr/0039-multi-roadmaps.md`, decision 7: the two forms of an
  `after:` entry and the blocked line; this change adds the third case and amends nothing), ADR 0017
  and ADR 0044 (the state command's one lookup, kept), ADR 0034 (the release note), ADR 0036 and ADR
  0037 (the own-files gate), ADR 0041 (the fake git of the suite). No ADR is written or amended, and no
  open decision is touched.

## Exit criteria

- `openspec validate roadmap-named-nits --type change --strict` passes.
- `node scripts/test-suite.mjs --own-files` (one phase, so the evidence gate is its only gate) and
  `python3 scripts/check.py` exit 0, each its own `pass` row in `evidence.md`; each touched test file
  alone passes; no whole-suite run.
- The mutation runs of `tasks.md` H-7 are under `proof/` and in `evidence.md` before the first review
  round; `claude plugin validate .` passes.
