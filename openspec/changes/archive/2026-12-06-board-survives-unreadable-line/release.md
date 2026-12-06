# Release note

packs:
- devkit-openspec: patch

## the roadmap boards survive a roadmap line whose change cannot be read

- **devkit-openspec**: `roadmap-loop.mjs status --board`, `/devkit status` and the `next` of a run
  that records no task no longer stop with exit 3 when one open line of a roadmap cannot be read here
  (its next step fails with a usage error of the change loop or of the stage checker). Every roadmap's
  board is printed, and that line sits under Stuck in the JSON board and under Blocked in the text
  board, with a reason that names it and carries the error, in English and Brazilian Portuguese. The
  line keeps its place in the run, and no run starts anything on it. Any other error still stops the
  command. The devkit panel's roadmap view draws every board again instead of its failed-read line.
