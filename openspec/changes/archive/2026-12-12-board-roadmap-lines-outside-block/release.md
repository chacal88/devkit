# Release note

packs:
- devkit-openspec: minor
- devkit-panel: patch

## the JSON board lists the roadmap lines outside the roadmap

- **devkit-openspec**: every roadmap's board in `roadmap-loop.mjs status --board`, named roadmaps
  included, gains one key, `outsideLines`, beside `groups`: one row `{ id, kind, text }` per line of
  that roadmap that is ticked but not archived (`ticked`), archived with its line not ticked
  (`archived-unticked`) or begun under the previous script (`previous`), with the words the text
  `/devkit status` prints under "Outside the roadmap" for that class, in the run's language, in file
  order. The rows come from the same placing as the text board. An archived line not ticked stays in `groups.archived` too. With none the key is
  `[]`; the board's `version` stays 1. The text board, the five groups and the top-level `outside`
  key do not change.
- **devkit-panel**: the board fixture carries the new key, and two tests prove the pane draws the
  same rows with and without it. The pane does not read the key yet.
- Repository: `docs/openspec-flow.md` names the key.
