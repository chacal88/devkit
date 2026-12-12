# Release note

packs:
- devkit-openspec: patch

## a tick leaves a roadmap line whose change cannot be read

- **devkit-openspec**: a roadmap tick, the scheduled task of an earlier run that is still installed or
  a typed `/devkit roadmap tick` on such a run, no longer claims an open line whose change cannot be
  read in this clone. It leaves the line with no claim, goes on to the next ready item and says which
  line it left and why. A roadmap run typed today creates no scheduled task and never ticks: its
  orders and item sessions are unchanged.
