<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of train-head-orphan-registration (2026-12-07): H25 asserted `EACCES|EPERM` and failed on macOS with `ENOTEMPTY`, which cost train 88 four whole-suite runs; `docs/conventions.md` states that a test depending on the error code of a failed filesystem call (chmod, delete, rename) accepts the codes of every platform the trains run on (Linux and macOS) or asserts the effect, and that a test relying on file permissions gets a one-file Mac run (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`) before the change boards; its check: `python3 scripts/check.py` passes with the new paragraph

## Assumptions

- Classification: domain=process, type=feature, flags=[] (confirmed by the roadmap line; docs only).
- The paragraph goes in `docs/conventions.md` under a `## Tests` section placed after `## Content`; if `main` already has that section when the base is merged, the paragraph joins it. (answered by the roadmap line)
- Only `docs/conventions.md` changes: no script, no test file, no `scripts/test-map.json` entry.
- The one-file Mac run is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`, as the roadmap line gives it.

## Acceptance criteria

- AC-1 `error-code-rule` — `docs/conventions.md` states that a test depending on the error code of a failed filesystem call (chmod, delete, rename) accepts the codes of every platform the trains run on (Linux and macOS) or asserts the effect.
- AC-2 `permission-mac-run` — `docs/conventions.md` states that a test relying on file permissions gets a one-file Mac run (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`) before the change boards.
- AC-3 `check-passes` — `python3 scripts/check.py` passes with the new paragraph.

## Out of scope

- Changing any test, script or code; fixing H25 itself.
- Other conventions of the `## Tests` section that other changes add.
