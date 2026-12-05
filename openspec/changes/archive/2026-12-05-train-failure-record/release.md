# Release note

packs:
- devkit-openspec: minor

## a red train names its failing tests and keeps their TAP beside its record

- **devkit-openspec**: each suite run of a train's departure gets an empty folder in
  `DEVKIT_TRAIN_REPORT_DIR`; a suite that writes a version-1 report there (the failing tests with file,
  name and error, and the TAP of each failing file) gets, for a change taken off red, its failing tests
  named in `openspec/trains/<n>.md` after the output tail and the failing files' TAP committed in
  `openspec/trains/<n>/` with the record. A red `depart --update` does the same in its commit; an
  emptied train keeps its TAP files in `<git common dir>/devkit-trains/<n>/`, and a `base-red` end
  writes its record there and names it in its reply. At most 20 lines of error per test, 50 tests
  named, 256 KB per TAP file, 20 TAP files, 40,000 characters of failing-test text per record (which
  keeps that text within a pull request body's 65,536 characters) and 4,000 characters per owner for
  each list of TAP files not kept or reports not read, each limit saying what it left out; a kept TAP
  file's name takes at most 200 bytes and is unique, and a TAP file that cannot be copied is named as
  not kept. A suite that writes
  no report keeps the record as before, and the report never changes a run's result.
  `devkit-reviews` accepts a train's commits under `openspec/trains/<n>/` of its own number
  (ADR [train-failure-record]).
- Repository: `scripts/test-suite.mjs` writes that report when `DEVKIT_TRAIN_REPORT_DIR` is set,
  through a new reporter `scripts/test-suite-failed.mjs` and node's TAP reporter per file, and no test
  file it starts sees the variable.
