# Release note

packs: []

## A report run's output carries no listener warning

- Repository: with `DEVKIT_TRAIN_REPORT_DIR` set, `scripts/test-suite.mjs` starts each file's
  `node --test` runner with `--disable-warning=MaxListenersExceededWarning`, so the warning raised by
  the extra reporters and its `--trace-warnings` hint no longer enter a file's output or the 20-line
  fallback error of a red train's record. Every other warning still prints, and a run with only its own
  reporter is started as before. No pack changes.
