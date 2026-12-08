<!-- devkit-stage proposal result=passed attempt=1 commit=305bd454c8c8ec42b67694032be0f8369b99af78 -->
# Proposal

Change: `whole-write-eagain-test` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `whole-write-eagain-test` of
`openspec/roadmaps/train.md`, Round 65; [release.md](release.md)). Script: `devkit-lite` (no `design.md`:
the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base: the branch at `305bd454`, opened on `main` at
`9d6ed0cc` (train 88); the local `origin/main` is that same commit.

## Why

The whole-write loop of the fixture scripts (`ANSWER_SOURCE` of `plugins/openspec/hooks/test-fixtures.mjs`,
added by `fake-gh-writes-whole`) retries a `writeSync` that throws `EAGAIN`, but no test runs that branch
where it matters least visibly: on Linux a pipe takes the whole answer in one `writeSync`, so the catch
never runs and a later edit that drops it stays green in CI. The test-coverage review of
`fake-gh-writes-whole` found the gap; one simulated case closes it on every machine.

## What Changes

- `plugins/openspec/hooks/fixture-scripts.test.mjs`: one new test, next to the `fake-gh-writes-whole`
  cases and under the same invariant, layer and suite (the header of the file). It runs the node fake
  `gh` (`gh-node.cjs` of `fakeGh()`) with a `--require` preload that makes the first `fs.writeSync` on fd 1
  throw an error with `code === 'EAGAIN'`, and asserts the 200 KiB answer, its stderr and its exit code
  arrive whole, and that the preload threw exactly once.
- A one-off red run, on this Mac, of the same case against a copy of `gh-node.cjs` whose `EAGAIN` catch is
  removed, recorded in `evidence.md` (the test file keeps only the green case).
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: any edit of `test-fixtures.mjs`, of the fake `gh`'s behaviour or of `ANSWER_SOURCE`; the two
sibling nits of the same review (`fake-gh-merged-list-exit-test`, `fixture-scripts-answer-forms`); real
Linux runs (the pipe behaviour is simulated); `scripts/test-map.json` (no file is added or moved, H-5).

## Acceptance criteria

- AC-1: A test in `fixture-scripts.test.mjs` runs the node fake `gh` with `fs.writeSync` made to throw `EAGAIN` on its first stdout write, and the answer (a body larger than one write, with the fixture's exit code) arrives whole and byte for byte.
- AC-2: The same test shows the throw happened once (the simulation was exercised, not skipped).
- AC-3: With the `EAGAIN` retry removed from a copy of the fake `gh` script, the same case fails; with the retry it passes (both runs recorded in `evidence.md`).
- AC-4: `test-fixtures.mjs` and the fake `gh`'s behaviour are unchanged (only the test file, and `scripts/test-map.json` if the suite requires it, are edited).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change adds one test case; no behaviour of a hook, skill, agent or test fixture changes, and no
requirement of `openspec/specs/` describes the fixture scripts, so the change sets `skip_specs: true`.

## Impact

- Surfaces: `plugins/openspec/hooks/fixture-scripts.test.mjs` (one test, one import name). No pack's
  shipped behaviour changes (`packs: []`).
- Tests: the own file `fixture-scripts.test.mjs` has no `direct` entry in `scripts/test-map.json`, so both
  `--own-files --direct` and `--own-files` select it (S1) and the map's five `scanners` (S8:
  `git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`); the change's own records
  under `openspec/` select nothing (S5). Grep at the plan base: outside the file itself, only
  `test-fixtures.mjs` (a comment) and `scripts/test-map.json` (the `shared` link) name
  `fixture-scripts` or `fake-gh-writes-whole`; no test pins this file's test count or names.
- `CONTRIBUTING.md` (testing rules): a new or changed test file runs alone through
  `node scripts/test-suite.mjs <file>` before the first push (task 1.1). The whole-suite runs it asks of
  a change to a fixtures module or to `test-tmp.mjs` do not apply: neither is edited.
- Decisions cited: ADR 0036 (a change runs the tests its own files map to); ADR 0037 decision 5 (the
  `--direct` tier of the phase gates); ADR 0034 (the release note). No ADR is written or needed: the
  change adds a test and decides nothing new.
- Dependencies: `fake-gh-writes-whole` (delivered,
  `openspec/changes/archive/2026-12-07-fake-gh-writes-whole/`), which added `ANSWER_SOURCE` and the test
  file. Open decisions inherited: none.
- Exit criteria: the gates of tasks 1.4 and 2.2, the red run of task 1.2 recorded in `evidence.md`, and
  `openspec validate whole-write-eagain-test --type change --strict`.
