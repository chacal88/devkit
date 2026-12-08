packs:
- devkit-openspec: minor
- devkit-panel: minor

## a change open on another machine shows its state on the board and in the panels

- **devkit-openspec**: `roadmap-loop.mjs status --json`, the object another machine's probe prints,
  carries for each change a `state` key: for a change this machine claims on `origin` or holds a place
  for, the entry `change-loop.mjs state` prints for that change, its `root` null; for every other
  change, `null`. When those states cannot be read (one of those changes the state command cannot
  read included), every `state` is `null`, `status --json` still exits 0, and the other keys (`id`,
  `where`, `icon`, `waitsForPlace`) print as before. `change-loop.mjs`'s `stateEntries` takes an `ids`
  option, the entries of those ids in one read. In `status --board`, an
  in-progress row open on another machine carries the state that machine's probe answered, less its
  `stageResults` and with `root` null, as a row of this clone carries none; a machine that did not
  answer, or that runs an older devkit-openspec whose probe prints no `state`, leaves the row's
  `state` null as before. The text board, the rows of this clone and the way the machines are asked
  do not change.
- **devkit-panel**: a line under In progress open on another machine whose row carries a state draws
  its stage, who acts, the stage count, the stage dots and how long the state has lasted, after the
  words `aberta em <machine>` (`open on <machine>`), with no press and no Open row. With no state it
  draws as before. The Now box, the counts line, the line of who owes the next action and the band
  never count such a line as waiting for you.
- Repository: ADR [change-state-other-machine] amends ADR 0042 decision 2 and its consequence on a
  change open on another machine; `docs/openspec-flow.md` and the panel's README say what the probe
  and the board carry.
