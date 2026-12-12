# Release note

packs: []

## A record of where a roadmap run keeps its overlap map

- Repository: a new ADR records the structure the code already has: the overlap map of a roadmap run
  lives in its own advice-only file beside the run file (`roadmap-overlaps.json`, or
  `roadmap-overlaps-<name>.json`), under that file's own lock, and the run file keeps its closed field
  list. No behaviour changes and no pack changes.
