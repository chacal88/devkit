<!-- devkit-stage requirements result=passed attempt=1 commit=0c8794f7cebcdec6d19519b3b3c1eef8a75055c3 -->
# Requirements

## Request

> - [ ] board-run-index-nits (after: board-survives-unreadable-line) — left open by roadmap-named-nits (2026-12-06): `roadmap-loop.mjs#collectRoadmap` re-reads every run file per id and could take the `runIndexOf` index that `stateEntries` now uses; the review's nits: a test of `runFileOfChange` with an index for an id that is on a roadmap line and recorded in no run file, a test with two malformed `after:` tokens on one line (the first is the one named), a one-line comment on the `stateFactsOf` fallback to `readRun`, and a shorter header comment on `readRoadmap` in `guard.mjs`.

## Assumptions

- The change is limited to the five items the roadmap line names (answered by triage).
- Only the per-id reads of `plugins/openspec/hooks/roadmap-loop.mjs#collectRoadmap` (its two `stateFactsOf` calls) take a `runIndexOf` index; the own-roadmap `readRun` and the `otherRuns` reads stay (answered by triage).
- The two requested tests go in `plugins/openspec/hooks/roadmap-named-readers.test.mjs`; no test file is added, so `scripts/test-map.json` is not edited.
- No spec delta (`skip_specs: true`); a release note is required for the `devkit-openspec` pack (answered by triage).
- The requested tests pin behaviour that already holds, so their tasks say they are green at the base and each is proven red once by a scratch mutation.

## Acceptance criteria

- AC-1: `collectRoadmap` with `stages` (and `outside`) reads the run files for the state facts from one `runIndexOf` index: the read count of each run file does not grow with the number of open lines that have an action, and the returned `stateFacts` and `outsideFacts` equal today's.
- AC-2: A test shows `runFileOfChange` with an index, for an id on a roadmap line and recorded in no run file, returns that roadmap's run file and reads no run file.
- AC-3: A test shows that for a line with two malformed `after:` tokens the problem names the first one.
- AC-4: The `stateFactsOf` fallback to `readRun` in `plugins/openspec/hooks/change-loop.mjs` has a one-line comment, and the header comment of `readRoadmap` in `plugins/openspec/hooks/guard.mjs` is shorter and keeps its facts.
- AC-5: No other behaviour changes.

## Out of scope

- Any other read of a run file, `boardJsonOf`, and the functions other changes in flight edit.

### Answered by triage

1. [scope] Is the change limited to the five items the line names? → Yes (source: `openspec/roadmaps/coordinator.md:54`)
2. [end effect] Is "done" for the index that the state facts come from one index, with the returned facts unchanged? → Yes (source: `openspec/specs/roadmap-coordination/spec.md:930`)
3. [edges] May the own-roadmap `readRun` and `otherRuns` reads stay? → Yes, neither is per id (source: `openspec/roadmaps/coordinator.md:54`)
4. [project rules] Spec delta and release note? → No spec delta; a release note is required (source: `openspec/schemas/devkit-lite/schema.yaml:58`, `CONTRIBUTING.md:84`)
