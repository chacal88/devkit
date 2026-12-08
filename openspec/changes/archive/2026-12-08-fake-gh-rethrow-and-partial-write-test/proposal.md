<!-- devkit-stage proposal result=passed attempt=1 commit=56a1a0a0dc5a45861140c6742db4ca72d3f0bf3c -->
# Proposal

Change: `fake-gh-rethrow-and-partial-write-test` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line
`fake-gh-rethrow-and-partial-write-test` of `openspec/roadmaps/train.md`; the test-coverage review of the
delivered change `openspec/changes/archive/2026-12-07-whole-write-eagain-test/`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base: the
branch at `56a1a0a0`, opened on `main` at `39107512` (train 96); `origin/main` as last fetched is that same
commit, and no fetch was made for this plan. The predecessor `fake-gh-merged-list-exit-test` is delivered
(archived as `openspec/changes/archive/2026-12-08-fake-gh-merged-list-exit-test/`) and its test is on the
plan base, as are the tests of `whole-write-eagain-test` and `fixture-scripts-answer-forms`.

## Why

Every fixture script of `plugins/openspec/hooks/test-fixtures.mjs` answers through one whole-write loop,
`ANSWER_SOURCE`:
`for (let at = 0; at < bytes.length;) { try { at += writeSync(1, bytes, at); } catch (e) { if (e.code !== 'EAGAIN') throw e; Atomics.wait(...); } }`.
The one test of that loop (`whole-write-eagain-test AC-1 AC-2` in
`plugins/openspec/hooks/fixture-scripts.test.mjs`) throws `EAGAIN` once before any byte is written, so two
branches stay unpinned: the rethrow of any other error (`if (e.code !== 'EAGAIN') throw e`), whose loss
would make a real failure such as `EPIPE` spin the loop forever, unseen; and the resume offset
(`writeSync(1, bytes, at)`), whose loss would make a write after a partial one restart at byte 0 and
duplicate the answer's head. Two tests close the two gaps the review of `whole-write-eagain-test` named.

## What Changes

- `plugins/openspec/hooks/fixture-scripts.test.mjs`: one new block, inserted right after the closing line
  of the `whole-write-eagain-test` test and before the comment of `fake-gh-writes-whole AC-2`, holding two
  preload sources (`EPIPE_ALWAYS`, `HALF_THEN_EAGAIN`), a 200 KiB answer whose bytes carry their order
  (`ordered`), a runner (`withPreload`) and two tests (H-2 of [tasks.md](tasks.md)):
  - the rethrow test: a preload makes every write on fd 1 throw `EPIPE` (bounded to 20 throws, so a loop
    that retried it ends instead of hanging the suite); the node fake `gh` must exit 1, name `EPIPE` on
    stderr, write nothing on stdout, and the preload must have been called exactly once;
  - the partial-write test: a preload makes the first write on fd 1 write half of what is asked and
    return that count, and the next one throw `EAGAIN` once; the answer must arrive whole and in order,
    byte for byte, with the fixture's exit code and stderr.

  The file's imports already hold every name the block uses, so no import line changes, and no existing
  line of the file changes.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: any edit to `plugins/openspec/hooks/test-fixtures.mjs` (its bytes stay as on `origin/main`;
each red proof mutates a scratch copy only); the `EAGAIN` once test (`whole-write-eagain-test`) and its
`EAGAIN_ONCE` and `eagainOnce` helpers, which stay as they are; the answer-form check of
`fixture-scripts-answer-forms`; the bash fast path `FAKE_GH_FAST`; the other fixture scripts that carry
the same loop (`simGitHub`, `fakeCompozy`: the loop is one source, pinned once through the node fake
`gh`, and `fake-gh-writes-whole AC-3` checks that every script carries it); any other test file, hook,
skill, agent, document, ADR or spec; `scripts/test-map.json`.

## Acceptance criteria

- AC-1: A test runs the node fake `gh` with a preload that throws a non-`EAGAIN` error (`EPIPE`) on the first write to fd 1 and asserts the process exits non-zero, the error is named on stderr and the write was tried exactly once (no retry loop).
- AC-2: A test runs the node fake `gh` with a preload whose first write to fd 1 writes half of the bytes and returns that count and whose next write throws `EAGAIN` once, and asserts stdout is the whole answer byte for byte, with the fixture's exit code and stderr.
- AC-3: AC-1's test is red when the `if (e.code !== 'EAGAIN') throw e` branch is dropped (every error retried), and AC-2's test is red when the resume offset is dropped (`writeSync(1, bytes)` from 0); both are green on the current file, and each red run is recorded in `evidence.md`.
- AC-4: No file other than `plugins/openspec/hooks/fixture-scripts.test.mjs` changes outside the change's own folder.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change adds two tests of a test fixture; no behaviour of a hook, skill or agent changes, and no
requirement of `openspec/specs/` describes the fixture scripts, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/fixture-scripts.test.mjs` (one block inserted, two tests). No pack's
  shipped behaviour changes (`packs: []`).
- Tests: the own file is a suite test file, so `--own-files --direct` and `--own-files` both select it
  (rule S1 of `selectTests` in `scripts/test-suite.mjs`) and the five scanners of the map's `scanners`
  list (`git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`), six files in both
  tiers. `scripts/test-map.json` already links the file under the `shared` key of `test-fixtures.mjs`,
  and no file is added or moved, so the map is not edited (AC-4). Grep at the plan base: no test pins the
  test names or the test count of `fixture-scripts.test.mjs` (the file is named only by itself and by
  `scripts/test-map.json`). The block makes its folder through `tmpFolder` of `test-tmp.mjs`, so the
  `test-tmp.test.mjs` scan is satisfied, and its comments cite no ADR.
- Test runs take the machine slot: `env TMPDIR=/var/tmp/ds` and `--concurrency=3`, one suite run at a
  time (the run rules of [tasks.md](tasks.md)).
- `CONTRIBUTING.md`'s whole-suite runs for a change to a fixtures module do not apply: no fixtures module,
  `test-tmp.mjs` or `scripts/test-suite.mjs` changes.
- Decisions cited: ADR 0036 decision 2 (the selection of a change's own files) and decision 4 (each
  selective gate part its own passing row); ADR 0037 decision 5 (the direct tier); ADR 0034 decision 2
  (the release note). No ADR is written or needed: the change adds tests and decides nothing new.
- Dependencies: `whole-write-eagain-test` (delivered,
  `openspec/changes/archive/2026-12-07-whole-write-eagain-test/`), whose test, preload pattern and
  `drainSlowly` runner this block sits beside; `fake-gh-writes-whole` (delivered,
  `openspec/changes/archive/2026-12-07-fake-gh-writes-whole/`), which wrote the loop; the roadmap's
  `after:` predecessor `fake-gh-merged-list-exit-test` (delivered). Open decisions inherited: none.
- Exit criteria: the runs of tasks 1.2 to 1.8 of [tasks.md](tasks.md), and
  `openspec validate fake-gh-rethrow-and-partial-write-test --type change --strict`.
