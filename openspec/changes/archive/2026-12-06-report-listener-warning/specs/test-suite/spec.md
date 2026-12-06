<!-- devkit-stage specs result=passed attempt=1 commit=216c14c935f97c57931101d9e965bec6f4db315f -->
# Spec Delta

## ADDED Requirements

### Requirement: A report run's output carries no listener-limit warning
When `scripts/test-suite.mjs` starts a file with reporters beside the run's own (a report folder set, or a file judged under a name filter), the file's output SHALL hold no line of Node's `MaxListenersExceededWarning` and no `--trace-warnings` hint raised for it, and every other warning SHALL still show. A file started with the run's reporter alone SHALL be started with the same arguments as before this change.

#### Scenario: A failing file with the folder set
- **WHEN** `node scripts/test-suite.mjs` runs with `DEVKIT_TRAIN_REPORT_DIR` set to an empty folder and a file throws before any test runs
- **THEN** the run's output holds no line with `MaxListenersExceededWarning` or `--trace-warnings`, and the report's error for that file, the end of its output, holds neither

#### Scenario: Another warning with the folder set
- **WHEN** the same run starts a file that calls `process.emitWarning('x', 'OtherWarning')`
- **THEN** the run's output still shows `OtherWarning: x`

#### Scenario: No folder and no judged file
- **WHEN** `node scripts/test-suite.mjs` runs without `DEVKIT_TRAIN_REPORT_DIR` and with no name filter, and a file records its `process.execArgv`
- **THEN** that file's arguments hold no `--disable-warning` option, while the same file in a run with the folder set holds `--disable-warning=MaxListenersExceededWarning`
