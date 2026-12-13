<!-- devkit-stage requirements result=passed attempt=1 commit=8432bc34e0bbe2e32203ac49e0911de672546359 -->
# Requirements

## Request

> - [ ] roadmap-loop-sessions-nits (after: roadmap-run-preopens-sessions) — review nits of roadmap-run-preopens-sessions (2026-12-06), none blocking: `roadmap-loop.mjs` still imports `taskIdOf`, `promptOf` and `isTaskIdOf`, which nothing uses; `conduct` accepts `--machines` and never reads it; the parity test of `conductedOf` in `guard.mjs` lacks a malformed item.

## Assumptions

Classification: domain=product type=refactor flags=[] (confirmed by the coordinator, 2026-12-12)

- `plugins/openspec/hooks/roadmap-loop.mjs#conductCmd` stops accepting `--machines`, and the `conduct` command in `plugins/openspec/skills/devkit/SKILL.md` stops passing `--machines '${user_config.machines}'`.
- A `conduct` call that still passes `--machines` ends in the usage error of `plugins/openspec/hooks/roadmap-loop.mjs#parseOpts`; a session whose skill text is older than the loop it runs would hit it.
- `tickCmd` and `helperNextCmd` also accept `--machines` without reading it; they stay as they are and the retro names them as a follow-up line.
- The import of `taskIdOf`, `promptOf` and `isTaskIdOf` from `plugins/openspec/hooks/roadmap-loop.mjs` is removed.

## Acceptance criteria

- AC-1: `plugins/openspec/hooks/roadmap-loop.mjs` imports nothing from `./tick-gate.mjs` that it does not use.
- AC-2: `conduct` with `--machines` ends in the usage error, and a test pins it.
- AC-3: the `conduct` command of `plugins/openspec/skills/devkit/SKILL.md` passes no `--machines`, and a test pins it.
- AC-4: the parity test of `conductedOf` and `isConducted` also covers an item that is no object, an item key that is no change id, and a malformed item beside a whole one.
- AC-5: the release note says that a `conduct` call that still passes `--machines` now ends in the usage error.
- AC-6: no other behaviour changes.

## Answered by triage

1. [scope] Are `tickCmd` and `helperNextCmd`, which also accept `--machines`, part of this request? → No, the request names only `conduct` (source: `openspec/roadmaps/coordinator.md:79`)
2. [project rules] Does an ADR or spec fix the flags of `conduct`? → No; the setting serves the board and the claims read (source: `openspec/specs/roadmap-coordination/spec.md:411`)

## Questions asked

Asked of the coordinator, who answered all three with "ok" on 2026-12-12.

1. [scope] `conduct` stops accepting `--machines`, or starts reading it? → It stops accepting it and the skill stops passing it; the release note says so; one test pins the error and one the skill text.
2. [end effect] May any other behaviour change? → No.
3. [edges] Which malformed shapes does the parity test add? → A non-object item, a key that is no change id, a malformed item beside a whole one.

## Out of scope

- `--machines` on `tick` and `helper-next`.
