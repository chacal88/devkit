# Release note

packs:
- devkit-openspec: patch
- devkit-core: patch
- devkit-compozy: patch

## a filtered gate fails on an empty file, the guard reads patch, and stage-1 answers are files

- Repository: `node scripts/test-suite.mjs` with `--test-name-pattern=` or `--test-skip-pattern=` fails a file
  named on the command line, or selected by `--own-files`, in which no test ran (a skipped or todo test does not
  count). Its summary line ends `no test ran under <the patterns>`. A new reporter module,
  `scripts/test-suite-ran.mjs`, counts the tests each such file ran. An unfiltered run, a filtered run over the
  whole suite, and an `--own-files` run that selects no test file are unchanged.
- **devkit-openspec**: the guard judges a `patch` through the shell by the files its diff writes, after `-p` and
  `-d`, and a refusal starts `patch writes <path>:`. A `patch` whose files the guard cannot read (a pipe, a
  here-document, a variable or quoted path, a diff it cannot read) is refused wherever product code is closed, with
  a reason that says so.
- **devkit-core**: on the `agents` path of review-change, `review-round.mjs stage1` takes an `answerDir` and gives
  each reviewer an `answerFile`. `verify` and `outcomes` take `stage1Files` and read the answers from those files,
  so the session no longer retypes them. A missing or unparseable file is `review stage failed: <reviewer> review`.
  The six reviewer agents write that file in stage 1. The Workflow path is unchanged.
- **devkit-compozy**: the six reviewer seats are generated again from the edited agents.
