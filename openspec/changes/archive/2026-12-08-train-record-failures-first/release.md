# Release note

packs:
- devkit-openspec: patch

## a red train's record drops the suite's pass lines from its failure tail

- **devkit-openspec**: `/devkit train` no longer fills the output tail of a red run with the summary
  lines of the files that passed. The tail of each `## Failure of` section, and the reply of a red
  `depart --update`, still keep the last 80 lines of the suite command's output, counted once the lines
  that start `pass <seconds>s ` are dropped: the `FAIL`, `LEFT` and `suite:` lines stay, with the
  output that came before them, where a train of some 200 test files used to show 79 `pass` lines. A
  run whose output holds no such line keeps the tail it had.
