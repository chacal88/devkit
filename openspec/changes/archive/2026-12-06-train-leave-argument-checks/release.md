# Release note

packs:
- devkit-openspec: patch

## A departure refuses a forgotten --leave reason and a number given twice to its API

- **devkit-openspec**: `train-loop.mjs depart --leave <n> --why <option>`, where the argument after
  `--why` is `--update`, `--lang`, `--leave` or `--why`, no longer reads the option as the reason: the
  departure is refused (exit 2, `train-refused`) with `--leave <n>: --why has no reason (the next argument
  is the option <option>)`, before any gh call or lock. A reason that starts with `--` but is no option
  of `depart` stays valid. The exported `depart()` refuses a `leave` list that names one number twice
  with the command line's text `--leave <n> is given twice`.
- Repository: two tests beside T22 in `plugins/openspec/hooks/delivery-train-after.test.mjs`.
