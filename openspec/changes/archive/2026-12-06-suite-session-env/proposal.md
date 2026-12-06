<!-- devkit-stage proposal result=passed attempt=1 commit=27e9470ef633f5d026998edfc73e0723728f8861 -->
# Proposal

Change: `suite-session-env` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); [release.md](release.md)). Script: `devkit-lite` (no
`design.md`: the how is in [tasks.md](tasks.md)). No fetch was made for this plan.

## Why

`scripts/test-suite.mjs` keeps a developer's `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings out of each
test file, but not `CLAUDE_CODE_SESSION_ID`. Only the default env of `cmd` in
`plugins/openspec/hooks/test-fixtures.mjs` (`cleanEnvLoop`) blanks it, so any other test that spawns a
script with `process.env`, from a suite started inside a Claude Code session, reads that developer's real
transcript. helper-conductor's final gates on the Mac found it (2026-11-30).

## What Changes

- `scripts/test-suite.mjs`: `runFile` deletes `CLAUDE_CODE_SESSION_ID` from the file's env, by adding it to
  `USER_SETTING_VARIABLES`. The variable is deleted, not set to an empty string. A test that needs a
  session sets it in its own spawn env, as the ones that need it already do.
- `plugins/openspec/hooks/test-suite.test.mjs`: one row in the `suite-speed env` test: the variable joins
  the `cleared` names, and the probe's seen list reports it whenever it is present, empty or not.
- `CONTRIBUTING.md`: the sentence on the variables the runner removes names `CLAUDE_CODE_SESSION_ID`.
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: any change to `cleanEnvLoop` or other fixtures; any change to a test that sets its own session
id; a whole-suite run; a new script or test file (`scripts/test-map.json` is not edited).

## Acceptance criteria

- AC-1 — with `CLAUDE_CODE_SESSION_ID` set in the environment of the runner, a test file does not see the variable (the `suite-speed env` test lists it among the cleared names and the file's seen list stays `DEVKIT_SUITE_GIT` only).
- AC-2 — the rest of the ambient environment (`PROBE_KEPT`, `DEVKIT_SUITE_GIT`) still reaches the file; no behaviour of the runner changes besides this variable.
- AC-3 — `CONTRIBUTING.md` names `CLAUDE_CODE_SESSION_ID` among the variables the runner removes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the runner is test tooling and no spec-level behaviour changes, so the change sets
`skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `scripts/` (one line), `plugins/openspec/hooks/` (one test), `CONTRIBUTING.md` (one sentence).
  No hook, skill, agent, schema or manifest.
- Tests: `node scripts/test-suite.mjs --own-files` plus `plugins/openspec/hooks/test-suite.test.mjs` alone.
- Dependencies: none open. Decisions cited: ADR 0026 and ADR 0037 (the runner and its selective gate),
  ADR 0034 (the release note). Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` green;
`openspec validate suite-session-env --type change --strict` passes.
