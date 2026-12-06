<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> suite-session-env (after: helper-conductor) — found by helper-conductor's final gates on the Mac (2026-11-30, D-41's second part): `scripts/test-suite.mjs` keeps the user's `DEVKIT_*` settings out of each test file, but `CLAUDE_CODE_SESSION_ID` is blanked only by the default env of `cmd` in `plugins/openspec/hooks/test-fixtures.mjs` (`cleanEnvLoop`, `efc08111`); any other test that spawns a script with `process.env` from a suite started in a Claude Code session reads the developer's real transcript. Blank it in the runner too (a test that needs a session sets it), with a row in the `suite-speed env` test of `plugins/openspec/hooks/test-suite.test.mjs`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
