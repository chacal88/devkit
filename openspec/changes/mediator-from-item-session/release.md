# Release note

packs:
- devkit-openspec: patch

## The overlap mediator is named as reachable from an item's session

- **devkit-openspec**: the devkit skill's part "An item's session" now says that the overlap check of
  "A tick" step 2 runs in an item's session too and hands the read-only `overlap-mediator` agent for
  its claimed change, as the hand-off lock already allowed. The agent's description, its README and
  catalog rows, its entry in `docs/roles.md` and the `roadmap-conductor` spec name a driver's session
  (a tick's or an item's) in place of the tick's session alone. No behaviour, message or tool changes.
