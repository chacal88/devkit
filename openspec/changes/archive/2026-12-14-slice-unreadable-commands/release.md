# Release note

packs:
- devkit-openspec: patch

## A slice whose stages cannot be read says which file to restore

- **devkit-openspec**: on a slice whose stage check ends `marker-missing` or reads it as begun under the
  previous script, `project-loop.mjs status` no longer fails: it prints the slice's title, its machine line and
  one line that names the stage file whose first line, the devkit-stage comment, is missing, and says to restore
  that line from the last commit of the file that has it and then to type `/devkit project <slice>`. `next`
  (and `wait`) ends such a slice blocked with the same reason instead of failing or answering that the next step
  is unknown, and the `archive` refusal gives that reply too, instead of naming `/ship-change`, which finishes a
  change and not a slice. A slice never begins under the previous script, so both cases name the file the same
  way. Both languages; a change's replies and readout are unchanged.
