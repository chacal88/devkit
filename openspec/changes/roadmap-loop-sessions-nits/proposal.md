<!-- devkit-stage proposal result=passed attempt=1 commit=8432bc34e0bbe2e32203ac49e0911de672546359 -->
# Proposal

Change: `roadmap-loop-sessions-nits` · Date: 2026-12-12 · Owner: the devkit owner · Script: `devkit-lite` (no `design.md`) ·
PRD / tech spec: n/a · Requirements: [requirements.md](requirements.md) · Plan base: `main` at f40d5f4c (merge of #639) ·
Tasks: [tasks.md](tasks.md) · Release note: [release.md](release.md).

## Why

Three review nits left by `roadmap-run-preopens-sessions` (code-quality review of 2026-12-06, roadmap line
`roadmap-loop-sessions-nits` of `openspec/roadmaps/coordinator.md`), none blocking: `roadmap-loop.mjs` imports
`taskIdOf`, `promptOf` and `isTaskIdOf` from `./tick-gate.mjs` and uses none of them; `conduct` accepts `--machines`
and never reads it, so the skill passes a setting that does nothing; and the parity test of the guard's file-only
`conductedOf` and the loop's `isConducted` has no malformed item.

## What Changes

- `plugins/openspec/hooks/roadmap-loop.mjs`, the import block: the line
  `import { taskIdOf, promptOf, isTaskIdOf } from './tick-gate.mjs';` (line 41) is removed. Nothing else of the file
  names `tick-gate`, so the module no longer loads it.
- `plugins/openspec/hooks/roadmap-loop.mjs#conductCmd`: `'--machines'` leaves its `parseOpts` option list
  (line 1860). **BREAKING** for a caller that still passes it: `parseOpts` throws `unknown option --machines; <USAGE>`,
  and `main`'s `failure` turns it into the usage error, exit 3 with `{ version: 1, error, reply }`, the reply being
  the existing `request-unreadable` message, before anything is read or written. A session whose skill text is older
  than the loop it runs would hit it.
- `plugins/openspec/skills/devkit/SKILL.md`, "The typed command" step 5: the `conduct` command loses
  `--machines '${user_config.machines}'`. It is the one surface that prints the `conduct` command: the same step serves
  the default and every named roadmap (`--roadmap <name, or default>`). The command comment above `conductCmd` and
  `docs/openspec-flow.md` and `plugins/openspec/README.md` name `conduct` with no flag and stay as they are.
- `plugins/openspec/skills/devkit/SKILL.md`, Settings, the `machines` bullet (line 19): the sentence "Every roadmap
  call passes it as it arrives, and the script reads it." needs a word. Already loose before this change (`lost`,
  `owner-watch` and `draft` do not take the setting, and `tick` and `helper-next` take it unread), it would turn false for
  `conduct`, a roadmap call that passed it until now. It becomes "The calls that take it (`run`, `next`, `status`,
  `checkout`, and a tick's `tick` and `helper-next`) pass it as it arrives." That sentence is true at the commit that ships it, and
  the follow-up line on `tick` and `helper-next` decides whether they keep the flag. The sentence near line 313 of the
  tick part ("`<machines>` is its `--machines` flag, which only `tick` and `helper-next` take") stays: the tick part
  calls no `conduct`. Line 12, which lists `run`, `next`, `status` and `checkout`, stays.
- `plugins/openspec/hooks/guard.test.mjs`: the body of the parity test `roadmap-run-preopens-sessions T-36 conductedOf
  and isConducted agree ...` moves into a local helper that both it and a new test call; its eight cases stay as they
  are. The new test `roadmap-loop-sessions-nits T3` gives the helper three more shapes: an item that is no object, an
  item key that is no change id, and a malformed item beside a whole one. `guard.mjs` is not edited: the three shapes
  pin what `conductedOf` and `readRun` already do, and a scratch mutation per shape proves each one red.
- `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`: two new tests, `roadmap-loop-sessions-nits T1` (the usage
  error, AC-2) and `T2` (the skill's `conduct` command, AC-3).
- No function of `roadmap-loop.mjs` other than `conductCmd` changes. `boardPlaces` and `tickCmd`, which another change
  in flight edits, are not touched; nor are `helperNextCmd`, `parseOpts`, `USAGE` and the header comment. `USAGE`
  and the header comment do not name `conduct` at all, so neither holds a `--machines` of it. No message key is added
  or changed.

## Acceptance criteria

- AC-1: `plugins/openspec/hooks/roadmap-loop.mjs` imports nothing from `./tick-gate.mjs` that it does not use.
- AC-2: `conduct` with `--machines` ends in the usage error, and a test pins it.
- AC-3: the `conduct` command of `plugins/openspec/skills/devkit/SKILL.md` passes no `--machines`, and a test pins it.
- AC-4: the parity test of `conductedOf` and `isConducted` also covers an item that is no object, an item key that is no change id, and a malformed item beside a whole one.
- AC-5: the release note says that a `conduct` call that still passes `--machines` now ends in the usage error.
- AC-6: no other behaviour changes.

## Capabilities

### New Capabilities

### Modified Capabilities

None: no requirement changes, so `.openspec.yaml` sets `skip_specs: true`. No canonical spec fixes the flags of
`conduct`. The machines setting serves the board and the claims read (`openspec/specs/roadmap-coordination/spec.md`,
requirement "A change opens on the machine with the fewest open changes"), and the tick's note carries it
(`openspec/specs/roadmap-conductor/spec.md`). Neither changes.

## Impact

- devkit-openspec: `roadmap-loop.mjs` (one import line removed, one option list in `conductCmd`) and the `devkit`
  skill (two sentences). The setting still reaches `run`, `next`, `status`, `checkout`, `tick` and `helper-next` as
  before.
- Tests: `roadmap-loop-sessions.test.mjs` (T1, T2) and `guard.test.mjs` (T3 and the shared helper). No test file is
  added or moved, so `scripts/test-map.json` is not edited: both files are already listed under `roadmap-loop.mjs` in
  `files`, and `guard.test.mjs` is a `scanners` entry.
- Existing tests that pin what changes, found by a search of every `*.test.mjs` of the repository outside the archive
  (110 files) for `conduct`, `--machines`, `user_config.machines`, the line-19 and line-313 sentences, `USAGE` and
  `tick-gate`. The table in [tasks.md](tasks.md) lists them, and every one stays green unedited except T-36, whose
  body moves into the helper.
- Decisions cited: ADR 0020 decision 2 (the machines setting is the person's), ADR 0044 and ADR 0054 (the conducted run
  and the item sessions `conduct` orders), ADR 0034 (the release note; the delivery writes the version), ADR 0036 and
  ADR 0037 (the selective gate), ADR 0041 (the suite's fake git). No new ADR. Open decisions inherited: none.
- Exit: `openspec validate roadmap-loop-sessions-nits --type change --strict`; `python3 scripts/check.py`;
  `TMPDIR=/var/tmp/n node scripts/test-suite.mjs --own-files --concurrency=3`.
