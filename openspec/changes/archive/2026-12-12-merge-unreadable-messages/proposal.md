<!-- devkit-stage proposal result=passed attempt=1 commit=23b7188853f337c5c05b685375396ffdec105956 -->
# Proposal

Change: `merge-unreadable-messages` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `merge-unreadable-messages` of
`openspec/roadmaps/coordinator.md`, a review nit of the delivered `board-survives-unreadable-line`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1
to H-4). Plan base: the branch at `23b71888`, opened on `main` at `d628bd47`; `origin/main` as last fetched
is that same commit, and no fetch was made for this plan.

## Why

An open roadmap line whose change cannot be read here is told in two sentences: the board and a tick say
`line.unreadable` ("x cannot be read here (<error>): it stays blocked until it can be read"), while a run
that records no task says `roadmap-blocked` with the reason `blocked-why.unreadable` ("x stopped: the
change cannot be read (<error>). The changes after it wait."). The second already names the line and
carries the error, which is all the spec asks of the reason, so one text can serve every place.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs`: the key `line.unreadable` is removed from `MESSAGES.en` and
  `MESSAGES['pt-BR']` (one line each). `blocked-why.unreadable` and `roadmap-blocked` stay byte for byte.
- `plugins/openspec/hooks/roadmap-loop.mjs#boardPlaces`: the row and the `reason` of an unreadable own
  line are `roadmap-blocked` rendered with `{ id, why: 'unreadable', error }`.
- `plugins/openspec/hooks/roadmap-loop.mjs#tickCmd`: the entry of `lines` for a line the tick leaves
  unclaimed is the same rendering.
- What the owner sees, in `/devkit status`, `status --board` (and so the panels that read it) and a tick's
  `lines`: "x stopped: the change cannot be read (<error>). The changes after it wait." in place of the old
  words; in pt-BR `x parou: não foi possível ler a change (<error>). As que dependem dela esperam.` No text tells the person to type a command, so no command surface changes.
- Tests: the expected reason of the existing tests moves to that rendering, and one new test pins the
  removed key, the unchanged `blocked-why.unreadable` and the literal sentence in both languages. No test
  file is added, so `scripts/test-map.json` does not change.

Non-goals: the wording of any other message, the `line.after-*` and `line.duplicate` problem lines
included; the other renderers of `blocked-why.unreadable` (a change's state reason, the run's blocked lines,
the train); `roadmap-blocked-others` (the board and the tick have no "the others go on" reading, so both
keep the plain `roadmap-blocked`, as the requirements state); every function of `roadmap-loop.mjs` but
`boardPlaces` and `tickCmd` (in particular `conductCmd`, `helperNext`, `endTitleForItem`, `replyCmd` and
`boardJsonOf`, which sibling changes in flight edit, are not touched; `boardJsonOf` and `boardRows` print
the new words only because they read `boardPlaces`); any skill, agent, document or ADR.

## Acceptance criteria

- AC-1: `one-text-for-unreadable` — neither message table holds the key `line.unreadable`, and
  `blocked-why.unreadable` reads as before in both languages.
- AC-2: `board-shows-blocked-sentence` — with an open line whose change cannot be read, `status --board` in
  `en` and `pt-BR` gives it, in the `stuck` group, the reason `roadmap-blocked` renders for that id and
  error, and the text `status` lists the same sentence in the blocked block.
- AC-3: `tick-shows-same-sentence` — a tick that leaves such a line unclaimed prints in `lines` the same
  sentence the board gives for it.
- AC-4: `nothing-else-changes` — which lines are blocked, claimed or started, every other message and every
  exit code stay as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The requirements `A roadmap line whose change cannot be read is shown blocked` and `A tick leaves a
line it cannot read unclaimed` of `openspec/specs/roadmap-coordination/spec.md` ask for a reason, and an
entry of `lines`, that names the line and carries the error text in the person's language; the new sentence
does both, and no scenario quotes the old words. The scenario `A run with such a line` already describes
the new sentence ("says once that `x` stopped because the change cannot be read"). No spec sentence is
broken, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/change-loop.mjs` (2 lines removed), `plugins/openspec/hooks/roadmap-loop.mjs`
  (2 lines rewritten, in `boardPlaces` and `tickCmd`), and the tests of H-3 in
  `plugins/openspec/hooks/roadmap-board.test.mjs` and `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`.
  Pack `devkit-openspec`: a patch (words on screen only; [release.md](release.md)).
- Message keys: removed `line.unreadable` (both tables); rendered in its place `roadmap-blocked` with
  `blocked-why.unreadable`, both unchanged. The tables that iterate every key
  (`renderings` and the parity and translation checks of `plugins/openspec/hooks/change-loop-next.test.mjs`,
  the parity check of `plugins/openspec/hooks/project-loop-rounds.test.mjs`, `KEYS` of
  `plugins/openspec/hooks/roadmap-overlaps.test.mjs`) read the table and pin no key by name, so they lose one
  entry and assert nothing new. No problem code of `guard.mjs` (`duplicate`, `after-malformed`,
  `after-roadmap`, `after-missing`) is `unreadable`, so the `line.${why}` renders of `roadmap-loop.mjs` never
  reach the removed key.
- Decisions cited: ADR 0042 decision 2 (the roadmap panel reads the JSON board, whose `reason` changes
  words only); ADR 0044 (the tick and its `lines`); ADR 0036 and ADR 0037 (the one `--own-files` gate);
  ADR 0034 decision 2 (the release note). No ADR is written or needed.
- Dependencies: `board-survives-unreadable-line` and `tick-skips-unreadable-line`, both delivered
  (`openspec/changes/archive/2026-12-06-board-survives-unreadable-line/` and
  `openspec/changes/archive/2026-12-12-tick-skips-unreadable-line/`), which brought the two renders and
  their tests. Open decisions inherited: none.
- Exit criteria: the checks of tasks 1.1 to 1.4 of [tasks.md](tasks.md); the gates
  `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py`; and
  `openspec validate merge-unreadable-messages --type change --strict`.
