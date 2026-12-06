<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> own-files-scan-tests (after: state-listing-speed) — train 24 took state-listing-speed off red on `test-tmp.test.mjs` AC-3 (a raw mkdtempSync in its new test file) while every `--own-files` gate was green: rule S1 makes a changed test file select only itself, and `scripts/test-map.json` cannot link a test file to another test. A new or changed test file under a suite folder also selects the tests that scan every test file (`test-tmp.test.mjs`, and any other the map names for it), through a map key the M-rules accept; a test changes a fixture test file and checks the scan is selected.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
