# Release note

packs:
- devkit-openspec: patch

## the simulated train head's --output file keeps the summary lines and the result, not the raw log

- **devkit-openspec**: `train-head.mjs --output <file>`, the step the delivery checker runs with
  `--output openspec/changes/<id>/proof/train-head.txt`, no longer writes the command's whole output there. For
  a run whose command started, the file holds the lines of the output that start `selected`, `pass`, `suite:`,
  `FAIL` or `LEFT` (stdout and stderr each read by whole lines, in the order they came), then one `key: value`
  line each for `result`, `exit`, `command`, `base`, `baseSha`, `branchHead` and `head`, so it fits the
  extracted-lines rule of `proof/` without cutting by hand. The JSON on stdout and its `tail`, the exit codes,
  the JSON a run whose command never started leaves in the file, and the cases that write no file are
  unchanged.
- Repository: the flow page states the file's content; tests in `train-head.test.mjs`.
