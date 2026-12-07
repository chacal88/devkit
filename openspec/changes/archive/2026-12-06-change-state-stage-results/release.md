# Release note

packs:
- devkit-openspec: minor
- devkit-panel: minor

## the change state carries each stage's result, and the change panel stops running flow-check

- **devkit-openspec**: each entry of `change-loop.mjs state` (with or without `--change`) carries
  `stageResults`: one object per id of `stages`, in the same order, with the stage's `id`, `title`,
  `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode` and `reason`, the title and the
  reason in the language of `--lang`, the same values `flow-check <id> --json` gives for that stage. It
  is `null` wherever `stages` is `null` (an archived change, a start with no folder, a change begun under
  the previous script). The state command maps the report its read already builds, so no process, file
  read or GitHub call is added. `next`'s action and the JSON board's in-progress rows
  (`roadmap-loop.mjs status --board`) carry no such field and print what they printed before;
  `flow-check`'s own output does not change.
- **devkit-panel**: the change panel and its stage detail read each stage's result from the shown
  change's state entry and no longer run `flow-check.mjs` on any refresh, so a refresh starts one
  process fewer. The stage rows, the Now box, the agents and the documents draw as before. The stage
  detail's reason line now reads the current stage's own reason. With an older devkit-openspec, whose
  state carries no stage results, the stage rows are drawn by position with no agents and no documents,
  and no error line.
- Repository: ADR [change-state-stage-results] amends ADR 0042 decisions 1 to 4;
  `docs/openspec-flow.md` and `docs/conventions.md` say the change panel reads the stage results from
  the state.
