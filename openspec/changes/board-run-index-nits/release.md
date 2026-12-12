# Release note

packs:
- devkit-openspec: patch

## the roadmap board reads each run file once for its state entries

- **devkit-openspec**: the JSON board (`roadmap-loop.mjs status --board`, which the side panel reads) reads the
  roadmap run files once per roadmap for the state entries of its rows, instead of once more for every change under way
  and every change no roadmap lists. The rows and their state entries do not change.
- Repository: tests of `runFileOfChange` with an index for a change on a roadmap line that no run file records, and of
  a roadmap line with two malformed `after:` entries (the first is the one named); a comment on the run-file fallback
  of `stateFactsOf` and a shorter header comment on `readRoadmap`.
