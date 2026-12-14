# Release note

packs:
- devkit-openspec: patch

## The lost-session line and the board name the command of the item's own run

- **devkit-openspec**: when the roadmap run cannot reach an item's session, the line it says now names
  the command that starts a new session for that item: `/devkit roadmap <name>` for an item of a named
  roadmap (the bare `/devkit roadmap` runs only the default one), with `round <k>` after a round run, in
  English and in Brazilian Portuguese. The `/devkit status` row of an item with no session names the
  round the same way. The round is kept on each item of the run file (a run typed with no round removes
  it, a stop keeps it), and the run file gains no field. While a run of item sessions is stopping, a
  ready item with a live session reads "waits: the run is stopping" instead of "goes on in its own
  session". A run typed again also drops the session titles of the items that left its queue. The
  `/devkit` skill sets a session's title before it carries out the action, so a long stage shows its
  own title meanwhile. Tests added for the train claim's recheck at a stop, the wake-up repeats, the run
  index's reads and the kept hold time, which now reads, in the flow page and the change-state spec, as
  kept only through the mark of the claim taken from the hold.
