<!-- devkit-stage proposal result=passed attempt=1 commit=a18f56d4cb331fda21bfb547ee93e95486f7243d -->
# Proposal

Change: `board-read-fits-pane-limit` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line found by the retro of `panels-board-extras`, 2026-12-06;
`release.md`). Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-5). Plan base:
`a18f56d`. `origin/main` is at `ea12f76` (PR 382, `train-head-selection-nits`), which edits none of the
files this plan names except another key of `scripts/test-map.json`; the conducting session merges it
before the first readiness round.

## Why

The roadmap pane reads the board with `roadmap-loop.mjs status --board` and cuts that read at 120 s
(`READ_LIMIT_MS` in `plugins/panel/hooks/reads.ts`). On this clone the read took 57 s at load 12 in the
grill and 105.4 s at load 15.6 while this plan was written, so on a busy machine the live pane draws no
board. A large share of the wall time waits on GitHub, and much of that is the same read-only `gh` call
made again: in the planning run 85 `gh` calls were made, only 54 of them distinct by directory and
arguments (the train reads, `gh pr list --state all ...` and `gh api .../contents/openspec/trains/<n>.md?ref=<sha>`,
three times in each of two folders; `gh pr view` and `gh pr checks <n>` twice in one worktree; and
more). The cut: within one `status --board` run, a read-only `gh` call already answered in the same
directory with the same arguments is not made again.

## What Changes

- `plugins/openspec/hooks/merge-setup.mjs`, beside `makeGh`: a read-once scope, `withReadOnceGh(fn)`,
  that runs `fn` with a memo of `gh` answers open and closes it when `fn` returns or throws; the
  predicate `readOnlyGhCall(args)`, the allowlist of read shapes (`gh api <route>` with no method flag,
  no field and no input file; `gh api graphql` whose `query=` field is a query, never a mutation;
  `gh pr view`, `gh pr list`, `gh pr checks` without `--watch` or `--web`); and `readOnceOpen()`, which
  says whether a scope is open. The runner `makeGh` returns consults the memo while a scope is open: a
  read-only call already answered with exit status 0 in the same directory, with the same arguments and
  the same input, gets a copy of that answer and starts no process. A failed or timed-out call is not
  remembered. Outside a scope the runner is unchanged.
- `plugins/openspec/hooks/roadmap-loop.mjs`, two lines only: the existing import from
  `./merge-setup.mjs` also takes `withReadOnceGh`, and the `--board` dispatch line of `statusCmd`
  runs `statusBoard` inside the scope. The bodies of `statusBoard`, `sharedReads`, `collectRoadmap` and
  `boardJsonOf` are not edited, so PR 381 (`board-change-outside-roadmaps`, which edits those four) and
  `change-state-other-machine` (which plans edits in `boardJsonOf`) meet no conflict in them.
- An injected `gh` (the tests' fakes, `OFFLINE_GH`) is not wrapped: `ctx.gh` reaches the reads as it
  does today, so the loop's `gh === OFFLINE_GH` checks keep their identity. Only the runners `makeGh`
  builds, which every read uses when no `gh` is injected (the pane's case), consult the memo.
- `openspec/specs/roadmap-coordination/spec.md` (by this change's delta): three added requirements.
- Tests: `merge-setup.test.mjs` gains the scope's unit tests; a new file,
  `plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`, runs `status --board`, `status` and `next`
  through `main` (a new file rather than `roadmap-board.test.mjs`, which PR 381 edits);
  `scripts/test-map.json` maps the new file in the same commit.
- A real run on this clone, before and after, with the pane's argv under a 120 s kill, in `evidence.md`.

Non-goals (requirements, Out of scope): cutting the `git` and `openspec` reads, making the reads
asynchronous, raising `READ_LIMIT_MS`; any change to the panel, its text or the board JSON's shape;
drawing the board on the live pane (dogfood after the release, a workflow follow-up). Also not done: a
memo keyed by the clone rather than the directory (the planning run counts 27 distinct calls by
arguments alone against 54 by directory and arguments). The owner confirmed the directory key, and a
coarser key would have to keep apart the calls that read the folder's branch (`gh pr view` with no
number); that is a later line if the measured time still runs close to the limit.

## Acceptance criteria

- AC-1: In one `status --board` run no read-only `gh` call with the same arguments and directory is made twice (a test counts the calls of a fake `gh` over a board of several roadmaps).
- AC-2: The board JSON of `status --board` is byte-for-byte the one it printed before, on a fixture of several roadmaps (the cache changes how often `gh` is asked, not what the board says).
- AC-3: A `gh` call that fails or times out is not remembered as an answer to hide a later retry within the run differently from today: the same failure is returned for the same call, and no other read is affected.
- AC-4: The real board of this repository read with the pane's own argv and a 120 s kill ends before the limit, with the measured seconds of the run before and after in `evidence.md` (before: 57 s under load 12).
- AC-5: No command other than `status --board` gets the cache (a test shows `status` and `next` still call `gh` as before).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: three added requirements, "The JSON board asks GitHub each read once per
  run", "A GitHub read that fails is asked again" and "Only the JSON board remembers GitHub answers".
  The existing requirement "The status command prints every roadmap's board as JSON" is not modified;
  PR 381 adds requirements beside it, and this change only adds, so the two deltas do not meet.

## Impact

- devkit-openspec (hooks `merge-setup.mjs`, `roadmap-loop.mjs`): a patch release, in `release.md`. The
  board JSON, its `version` and the text board do not change; `status --board` starts fewer `gh`
  processes. Every other command and every other caller of `makeGh` (`deliver-check.mjs`,
  `flow-check.mjs`, `change-loop.mjs`, `train-loop.mjs`, `project-loop.mjs`) runs as today: none opens
  the scope.
- devkit-panel: no change; the pane's read gets shorter.
- Docs: none edited. `docs/openspec-flow.md` says `status --board` writes nothing, which stays true; its
  paragraph on the board is the line PR 381 edits, so this change adds no sentence there.
- Tests: `merge-setup.test.mjs`, the new `roadmap-board-gh-once.test.mjs`, `scripts/test-map.json`. No
  existing assertion changes: the tests that count an injected `gh` on `status --board` (the T-18b tests
  of `roadmap-board.test.mjs`) keep their counts, because an injected `gh` is not wrapped.
- Decisions: ADR 0042 (the pane reads one JSON board; the alternative it rejects, a stored per-change
  file, is kept between reads, while this memo lives inside one process and stores nothing), ADR 0039
  (several roadmaps on one board), ADR 0010 decision 3 (each turn reads the files again; the memo ends
  with the run), ADR 0041 (the new tests reach git through the seam). No ADR is added or superseded.
- Dependencies: `panels-board-extras` (archived, on `main`). Sibling PR 381 edits `statusBoard` and adds
  to the same spec; `change-state-other-machine` plans edits in `boardJsonOf`. No open decision is
  touched.
- Risk: a pull request that changes state between two identical reads of one run is now read once, so
  every row of the board shows the first answer (today two rows could disagree). Accepted: the board is
  a snapshot of one moment.
