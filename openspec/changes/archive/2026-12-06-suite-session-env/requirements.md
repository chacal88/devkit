<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> suite-session-env (after: helper-conductor) — found by helper-conductor's final gates on the Mac (2026-11-30, D-41's second part): `scripts/test-suite.mjs` keeps the user's `DEVKIT_*` settings out of each test file, but `CLAUDE_CODE_SESSION_ID` is blanked only by the default env of `cmd` in `plugins/openspec/hooks/test-fixtures.mjs` (`cleanEnvLoop`, `efc08111`); any other test that spawns a script with `process.env` from a suite started in a Claude Code session reads the developer's real transcript. Blank it in the runner too (a test that needs a session sets it), with a row in the `suite-speed env` test of `plugins/openspec/hooks/test-suite.test.mjs`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The change is `scripts/test-suite.mjs` (the `USER_SETTING_VARIABLES` list of `runFile`), one row in the `suite-speed env` test of `plugins/openspec/hooks/test-suite.test.mjs`, and one sentence in `CONTRIBUTING.md`; no other file.
- The variable is deleted from the file's env, not set to an empty string; `cleanEnvLoop` in `plugins/openspec/hooks/test-fixtures.mjs` stays as it is.
- The test files that need a session already set `CLAUDE_CODE_SESSION_ID` themselves in the spawn env, so none changes.
- Gate: `node scripts/test-suite.mjs --own-files` plus each touched test file alone, run with a real session id set in the shell; no whole-suite run.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: with `CLAUDE_CODE_SESSION_ID` set in the environment of the runner, a test file does not see the variable (the `suite-speed env` test lists it among the cleared names and the file's seen list stays `DEVKIT_SUITE_GIT` only).
- AC-2: the rest of the ambient environment (`PROBE_KEPT`, `DEVKIT_SUITE_GIT`) still reaches the file; no behaviour of the runner changes besides this variable.
- AC-3: `CONTRIBUTING.md` names `CLAUDE_CODE_SESSION_ID` among the variables the runner removes.

## Out of scope

- Any change to `cleanEnvLoop`, to other fixtures or to the tests that set their own session id.
- A whole-suite run.
