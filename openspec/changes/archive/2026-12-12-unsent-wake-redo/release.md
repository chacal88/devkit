# Release note

packs:
- devkit-openspec: patch

## A roadmap run's wake-up that was never sent is given again after 30 minutes

- **devkit-openspec**: in a roadmap run of item sessions, `conduct` gives a wake-up again when the one
  it recorded for the item's unchanged state is 30 minutes old or more, or its recorded time cannot be
  read, while the item still waits for it (no live claim, a hold that is ready or none, an order, a
  session that can be reached, not archived). A wake-up that the run's session recorded but did not
  send no longer leaves the item's session waiting for ever. The repeat happens only on the run
  session's own next `conduct`; nothing runs on a timer, and no field, message or skill step is added.
  A new state is still woken at once. An order recorded and never sent is not covered.
