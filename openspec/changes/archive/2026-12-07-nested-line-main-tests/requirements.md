<!-- devkit-stage requirements result=passed attempt=1 commit=14c3469df4ebb7a159ec9963a92bdd3b4d697826 -->
# Requirements

## Request

> Tests-only change: roadmap line `nested-line-main-tests` of `openspec/roadmaps/train.md`. Fix three nits of the test-coverage review of `suite-tmpdir-nested-root`: T-1 last assertion restates the `runRootLimit` formula; no `main()`-level test of `nestedRunRootLine` for the `--own-files` branch and for a run root that fell back to the short folder; T-4 asserts only the prefix of the line, not the file count. Each test red when the call or the count is changed. No behaviour of `scripts/test-suite.mjs` changes.

## Assumptions

- Settled by the roadmap line (`openspec/roadmaps/train.md`) and the archived `suite-tmpdir-nested-root`: only `plugins/openspec/hooks/test-suite.test.mjs` changes (plus `scripts/test-map.json` only if a map check demands it); `scripts/test-suite.mjs` is untouched.
- The `--own-files` branch of `main()` passes the selected files as `chosen` and `files.length` (the whole suite) as the file count to `nestedRunRootLine`; the run-root fallback passes `made.runRoot`, whose parent is the folder the line names.
- On the fallback to the short folder (`/tmp`, 12 bytes real on macOS, shorter elsewhere) the nested need fits, so a `main()`-level run prints no line, and a line built from the TMPDIR base instead would print one.

## Acceptance criteria

- AC-1: the last assertion of T-1 no longer restates the `runRootLimit` formula; the nested numbers are pinned by literal values (36 bytes nested run root, limit 12) so changing a constant or the formula turns a test red.
- AC-2: a `main()`-level test runs `--own-files` with a branch whose own file selects the nesting file under a TMPDIR longer than 12 bytes, and sees the line once; it is red when `main()` passes a different `chosen` or file count in that branch.
- AC-3: a `main()`-level test runs with a TMPDIR too long for the run root (fallback to the short folder) and a nesting file chosen, and sees no line, the run root under the short folder; it is red when `main()` passes the TMPDIR instead of the run root's folder.
- AC-4: T-4 asserts the whole line (its bytes and its limit for the real file count), red when the file count passed changes.
- AC-5: no behaviour of `scripts/test-suite.mjs` changes (its diff is empty).

## Out of scope

- Any change to `scripts/test-suite.mjs`, `CONTRIBUTING.md`, or other test files.
