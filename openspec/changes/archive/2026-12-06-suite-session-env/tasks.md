<!-- devkit-stage tasks result=passed attempt=1 commit=27e9470ef633f5d026998edfc73e0723728f8861 -->
# Tasks

Change: `suite-session-env` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Script: `devkit-lite` (no `design.md`).

Edited files outside `openspec/changes/suite-session-env/`: `scripts/test-suite.mjs`,
`plugins/openspec/hooks/test-suite.test.mjs`, `CONTRIBUTING.md`; no other. No test file or script is added
or moved, so `scripts/test-map.json` is not edited. No task bumps a version, edits a `CHANGELOG.md` line or a
CI pin, or writes an ADR (`release.md` carries `packs: []`). `cleanEnvLoop` stays as it is.

Run rules (Mac), for every run of this plan, as a background command of the tool and never with a shell `&`:
`df -h /` first; no suite file runs while `/var/tmp/devkit-suite/whole-suite.lock` exists; every suite
command is prefixed `env TMPDIR=/var/tmp/devkit-suite`; `--concurrency=3` only when the 1-minute load
(`uptime`) is under 8. Every run has a real `CLAUDE_CODE_SESSION_ID` set in the shell (the conducting session
already has one; `echo "${CLAUDE_CODE_SESSION_ID:+set}"` prints `set`). No whole-suite run.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3 |
| AC-2 | 1.1, 1.3 |
| AC-3 | 1.4 |

## 1. The runner deletes the session id

- [x] 1.1 Test first (one guard, the `suite-speed env` test): in `plugins/openspec/hooks/test-suite.test.mjs`,
  add `'CLAUDE_CODE_SESSION_ID'` to the `cleared` list (its value is the default `'1'`), and change the
  probe's `seen` filter so it also reports `CLAUDE_CODE_SESSION_ID` whenever the key is present, empty or
  not (the filter keeps `!== ''` for the `DEVKIT_` and `CLAUDE_PLUGIN_OPTION_` names only), so a blank
  instead of a deletion fails too. The asserts stay: `seen.seen` equals `['DEVKIT_SUITE_GIT']` and `seen.kept`
  equals `'kept'` (AC-1, AC-2). Check: the edit is only in that test.
- [x] 1.2 Red: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
  fails on `suite-speed env` and only on it, the diff listing `CLAUDE_CODE_SESSION_ID` in `seen.seen`
  (task 1.1 edit only, no product edit yet). Record the failing line in the task notes.
- [x] 1.3 Green: in `scripts/test-suite.mjs`, add `'CLAUDE_CODE_SESSION_ID'` to `USER_SETTING_VARIABLES`
  (deleted by the existing loop in `runFile`, not set to empty) and extend the comment above it by a few
  words saying the session id is a user setting too. Check: the same command as 1.2 passes whole, with the
  other tests of the file unchanged (AC-1, AC-2); `git diff scripts/test-suite.mjs` shows that one list and
  its comment only.
- [x] 1.4 Docs: in `CONTRIBUTING.md`, in the sentence that lists what the suite script removes from each
  file's environment (`DEVKIT_CLAIM_STALE_MS`, ..., `DEVKIT_TEST_CONCURRENCY` and every
  `CLAUDE_PLUGIN_OPTION_*`), add `CLAUDE_CODE_SESSION_ID` to the list, keeping the rest of the sentence
  (the fixtures' own blanking by `cleanEnvLoop` stays as written). Check: `grep -c CLAUDE_CODE_SESSION_ID
  CONTRIBUTING.md` counts at least two lines of that paragraph, and `python3 scripts/check.py` passes (AC-3).
- [x] 1.5 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` green with
  `CLAUDE_CODE_SESSION_ID` set in the shell; the output's `selected` lines and `suite:` line are the
  evidence row (AC-1, AC-2, AC-3 with 1.4's check).

## 2. Documentation

- [x] 2.1 Confirm `release.md` (`packs: []`) and `.openspec.yaml` (`skip_specs: true`) are as written, and
  that `git status --short` lists only the three files above plus the change folder.

## 3. Validation

- [x] 3.1 `openspec validate suite-session-env --type change --strict` passes.
- [x] 3.2 `python3 scripts/check.py` passes.

## 4. Cleanup

- [x] 4.1 `ls /var/tmp/devkit-suite/` shows no new `devkit-*` folder left by this change's runs.
