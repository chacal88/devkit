# Release note

packs:
- devkit-openspec: minor
- devkit-panel: minor

## the roadmap panel shows the unfinished changes no roadmap lists

- **devkit-openspec**: `roadmap-loop.mjs status --board` prints one more top-level key, `outside`: one
  row per change unfinished in this clone, or claimed on `origin` by another machine and current in this
  clone's remote-tracking refs, that no roadmap lists, with the keys of an in-progress row (`id`,
  `machine`, `phases`, `state`). A row of this clone carries the state command's entry for its change, or
  `null` when its next step cannot be read; a row on another machine names that machine and carries
  `null`. With none, and with no roadmap, `outside` is `[]`. The board's `version` stays 1. The text
  board of `/devkit status` and every roadmap's groups do not change.
- **devkit-panel**: after the last board the roadmap panel draws `Fora dos roadmaps`
  (`Outside the roadmaps`) with its count, the note
  `Changes não terminadas que nenhum roadmap lista` (`Unfinished changes that no roadmap lists`)
  and one line per such change, drawn as a line under In progress, whose press shows that change's
  panel; with none the block is not drawn. The line `quem deve: você (n) · agentes (m)` counts those
  changes too; the five counts, the Now box and the band count only the roadmaps.
- Repository: `docs/openspec-flow.md` and the panel's README name the key and the block.
