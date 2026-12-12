# Release note

packs:
- devkit-openspec: patch

## A held change's state keeps the time its hold began

- **devkit-openspec**: in a conducted roadmap run, a change held for a place, the load or a dependency
  no longer shows its state beginning at the last tick. When a tick or the item's own turn claims the
  change and its drive records the same hold again (the same reason, and for a dependency the same
  one, with no work handed to the session in between), the hold keeps the time it began, and
  `state --change <id>`, the board and the panels give that time as `since`. Another hold, another
  dependency or work handed in between starts a new time. A run file written before this release reads
  as it did: its hold began at its last record. The hold's own record time, the wake-ups, the text
  outputs and when a change is claimed do not change.
