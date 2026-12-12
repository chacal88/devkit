# Release note

packs:
- devkit-openspec: patch

## A stopping roadmap session gives the train's claim back

- **devkit-openspec**: when the session of a `/devkit roadmap stop` run holds the train's claim in the
  default run file and stops with nothing in its background, the `Stop` hook now releases the claim
  (`train.claim` set to `null`, the train's hold kept) before it lets the session stop, so the next
  session can take the train at once instead of after the 15-minute idle bound. With a task in the
  background the claim is kept until the next stop; a claim of another session is left alone; a run file
  that is locked or cannot be read never refuses the stop. A tick's or an item's session, and a session
  whose run is not stopping, stop as before.
