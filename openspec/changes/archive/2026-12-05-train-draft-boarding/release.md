# Release note

packs:
- devkit-openspec: minor

## a draft pull request does not board the train, and a departure takes a pull request off on request

- **devkit-openspec**: in a project with a delivery train, a change or archive whose pull request is a
  draft no longer boards: its run ends waiting for you to mark it ready for review (`draft-pr`), and a
  departure lists it as skipped. `train-loop.mjs depart --leave <number> --why <reason>` takes a boarded
  pull request off a departure on your written request; the train record lists it as left `held` with
  your reason, and it follows the cycle of a change taken off; a held archive stops for you naming the
  train and your reason. A bad request (a number not boarded or given twice, a value that is not a pull
  request number, an empty reason, a reason holding `|`, a backtick or a line break, an unpaired flag, `--update`) is
  refused before anything is built (ADR [train-draft-boarding]).
