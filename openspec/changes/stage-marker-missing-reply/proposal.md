<!-- devkit-stage proposal result=passed attempt=1 commit=c9238d528a27cf282d4bfbb4fb9a5f296920f052 -->
# Proposal: name the stage file that lost its marker

## Why

`isPreviousScript` (`plugins/openspec/hooks/flow-check.mjs`) reads "the earliest stage file has no
header" as "begun under the previous script". A change of the current script whose `requirements.md`
was rewritten by hand and lost its first line reads the same, and `next` answers `previous-script`
("finish it with /ship-change"), which sends the reader to the wrong script (retro of
`board-change-outside-roadmaps`).

## What changes

- `computeFlow` (`flow-check.mjs`): when the earliest stage file has no header and the change is
  pinned (`x-devkit-flow` in `.openspec.yaml`, `facts.flowVersion.pinned`), the report stays
  `script: current` and ends `blocked` with reason code `marker-missing` and `params.file` =
  `openspec/changes/<id>/<file>`. Unpinned changes keep `previous-script`. `isPreviousScript` itself
  is unchanged, so `collectFlow` still reads no Git and no GitHub for either case.
- Message tables: `TEXT.en`/`TEXT['pt-BR']` of `flow-check.mjs` gain `marker-missing`; the tables of
  `change-loop.mjs` gain `blocked-why.marker-missing`. Each says the file, that its first line (the
  devkit-stage comment) is to be restored from the file's last commit that has it, and that a change
  that did begin under the previous script has none and is finished with `/ship-change`.
- `decide` (`change-loop.mjs`): answers `blocked('marker-missing', { file }, stage)` next to the
  `previous-script` line, before any dispatch. `roadmap-loop.mjs` needs no edit: it renders the why
  it is given and reads the change as current.
- `moveFlow` (`change-loop.mjs`, `flow <id>`): an unpinned change of the previous script is not
  pinned; it answers code 2 with the existing `blocked-why.previous-script` phrase.

## Not changed

`changes-under-way.mjs`, `appliedStages`, `switchScript` (it only runs before `proposal.md`, on a
change the owner is switching by hand).

## Capabilities

- Modified: `change-stages`.

## Impact

`devkit-openspec` patch (`release.md`). No new test file, so `scripts/test-map.json` is unchanged.
