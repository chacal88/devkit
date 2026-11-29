<!-- devkit-stage proposal result=passed attempt=1 commit=59ef37cb63ac916199d2108f520c1fe5ecf9b970 -->
# Proposal

Change: `blocked-why-held` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the `stale-only-on-own-files` retro, learning 2; `release.md`). Script:
`devkit-lite`. Plan base: `59ef37c`, which already holds `origin/main` at `b8624bb` (merge `dcdc320`).

## Why

A run that must wait for the coordinator's word before it opens or merges its pull request has no
blocked reason of its own: the session either fights the stop hook or declares an untrue reason
(`no-place` in the `stale-only-on-own-files` run), so the stop and the readout say the run waits for
a place when it waits for the coordinator. `change-loop.mjs` refuses any `why` code its two message
tables lack (`render`, `plugins/openspec/hooks/change-loop.mjs:828-843`), so the code needs its key
before a session can say it.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs` gains the message key `blocked-why.held` in its English
  and Brazilian Portuguese tables, with no parameter. The English text:
  `it waits for the coordinator's word before it opens or merges its pull request`.
- A session declares a hold with the existing `change-loop.mjs reply blocked --param id=<id> --param
  why=held`, which prints `devkit-end: <id> blocked`, then the `blocked` reply with the `held` text.
  No new reply key, no new end state, no new stop-hook text: the stop hook of
  `plugins/openspec/hooks/guard.mjs` reads only the `devkit-end:` line (`guard.mjs` is not edited).
- Where a roadmap run file records the end (`roadmap-loop.mjs reply blocked ... why=held`), a
  change's derived state is `blocked` with the reason `held` and its text; its session title keeps
  the blocked form `⛔ <stage icon> <id>`, the ⏳ staying the place wait's alone (ADR 0017 decision 4,
  ADR 0020 decision 8). A freed place does not wake a held change: the roadmap loop's wake reads
  `no-place` only, unchanged.
- `plugins/openspec/skills/devkit/SKILL.md` (its Loop's pause and decision bullet) and
  `plugins/openspec/skills/devkit-session/SKILL.md` (Loop item 3, apart from the `held` action kind)
  each gain one sentence: the session declares the hold with `reply blocked --param id=<id> --param
  why=held`, shows the reply and ends the turn; the coordinator's word resumes it with `next`
  (`session-next` in a change session).
- `scripts/test-map.json` gains the key `plugins/openspec/skills/devkit-session/SKILL.md`, mapped to
  the three test files that read it, and `plugins/openspec/skills/devkit/SKILL.md` gains the test
  file of this change's skill test, so a change of either skill no longer selects the whole suite.
- Tests for each acceptance criterion in the existing test files that own the layer (`tasks.md`).

Non-goals (from `requirements.md`, Out of scope): a new stop-hook text or any change to what
`guard.mjs` reads; a `{step}` parameter naming opening versus merging; a new reply key or end state;
any change to `no-place`'s handling; a ⏳ title or any other icon for `held`; recording a session's
own `change-loop.mjs reply` end anywhere the readout reads (it records nothing, as for every blocked
reason today, so the readout shows `held` only from a roadmap run file).

## Acceptance criteria

- AC-1: `change-loop.mjs reply blocked --param id=x --param why=held --lang en` exits 0, prints `devkit-end: x blocked` first and a reply holding the English `held` text; with `--lang pt-BR` the reply holds the Brazilian Portuguese text.
- AC-2: The English and Brazilian Portuguese tables both hold `blocked-why.held`, and the tests that render every `blocked-why` code (key parity, `renderings`, the roadmap loop's `BLOCKED_PARAMS`) render it.
- AC-3: A `/devkit change` run whose last marker is a `held` end is let stop by the stop hook.
- AC-4: `changeState` of a change whose declared end is `blocked` with `why: held` has `reason.code` `held` and the `held` text, and its title keeps the blocked form `⛔ <stage icon> <id>`.
- AC-5: A run file whose run is held on `held` is not counted by `waitsForPlace`.
- AC-6: The devkit and devkit-session skills say how a session declares a hold by the coordinator.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-coordination`: one ADDED requirement, "A session declares a hold by the coordinator":
  the blocked reason `held`, its reply in both languages, the stop it lets through, the state and
  title a recorded hold gives, and no wake on a freed place
  (`specs/change-coordination/spec.md`).

## Impact

- `plugins/openspec/hooks/change-loop.mjs`: two table lines (one key, two languages). No logic.
- `plugins/openspec/skills/devkit/SKILL.md`, `plugins/openspec/skills/devkit-session/SKILL.md`: one
  sentence each.
- `scripts/test-map.json`: one new key, one value added to an existing key.
- Tests: `plugins/openspec/hooks/change-loop-declared.test.mjs`,
  `plugins/openspec/hooks/change-loop.test.mjs`, `plugins/openspec/hooks/roadmap-loop-upfront.test.mjs`
  gain tests; no existing test is edited. The existing tests that render every key (the
  `renderings` and key-parity test of `change-loop.test.mjs`, the `BLOCKED_PARAMS` test of
  `roadmap-loop.test.mjs`) render the new key unchanged.
- Release: `devkit-openspec` (`release.md`). No other pack: `guard.mjs`, `roadmap-loop.mjs`, the
  CompozyOS agents and the docs are not edited.
- Dependencies: none. Decisions cited: ADR 0017 (one derived state; the title, decision 4), ADR 0020
  (decision 8, the ⏳ for the place wait alone), ADR 0032 (ends the session declares go through
  `reply`), ADR 0034 (the release note), ADR 0036 (the own-files gate). No open decision is touched
  and no ADR is amended.

## Exit criteria

- `openspec validate blocked-why-held --type change --strict` passes.
- `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exits 0.
- `claude plugin validate .` passes.
