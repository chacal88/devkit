<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> fake-gh-rethrow-and-partial-write-test (after: fake-gh-merged-list-exit-test) — found by the test-coverage review of whole-write-eagain-test (2026-12-07), two nits: no test pins the rethrow of a non-`EAGAIN` error of the whole-write loop (`ANSWER_SOURCE` of `plugins/openspec/hooks/test-fixtures.mjs`), so a loop that swallowed every error would hang on a real failure such as `EPIPE` unseen, and no test pins the resume offset after a partial write, since the `EAGAIN` of the first test comes before any byte is written; its test: a preload that throws another error code is exited non-zero with that error and no loop, and a preload that returns half the bytes and then throws `EAGAIN` still gets the whole answer, each red when its branch is dropped

## Assumptions

- The loop to pin is `ANSWER_SOURCE` of `plugins/openspec/hooks/test-fixtures.mjs`: `for (let at = 0; at < bytes.length;) { try { at += writeSync(1, bytes, at); } catch (e) { if (e.code !== 'EAGAIN') throw e; ...wait... } }`. Two branches are unpinned: `if (e.code !== 'EAGAIN') throw e` and the resume offset `at += writeSync(...)` / `bytes, at`.
- The new tests go in `plugins/openspec/hooks/fixture-scripts.test.mjs`, beside the `whole-write-eagain-test` case, reusing its `fakeGh`, `drainSlowly`, `tmpFolder` helpers and the `--require` preload pattern of `EAGAIN_ONCE`; `scripts/test-map.json` already maps `test-fixtures.mjs` to that file, so it is not edited.
- Tests-only: `test-fixtures.mjs` and every product file stay byte for byte; each test's red proof is a scratch copy of the fixture with its branch dropped, run once and recorded under `proof/` and in `evidence.md`, never committed.
- Case 1 preloads a `fs.writeSync` that throws an error with another code (`EPIPE`) on fd 1 and counts its calls in a file; the fake `gh` (`gh-node.cjs`, `pr checks 5`) must exit non-zero, its stderr must name that error, and the counter must hold exactly one call (no loop).
- Case 2 preloads a `fs.writeSync` that, on the first call on fd 1, writes half of the bytes (calls the real one with the half) and returns that count, then on the second call throws `EAGAIN` once, then passes through; the answer (200 KiB `big`) must arrive whole and in order, with its exit code and stderr, which fails if the resume offset restarts at 0 or skips bytes.

## Acceptance criteria

- AC-1: A test runs the node fake `gh` with a preload that throws a non-`EAGAIN` error (`EPIPE`) on the first write to fd 1 and asserts the process exits non-zero, the error is named on stderr and the write was tried exactly once (no retry loop).
- AC-2: A test runs the node fake `gh` with a preload whose first write to fd 1 writes half of the bytes and returns that count and whose next write throws `EAGAIN` once, and asserts stdout is the whole answer byte for byte, with the fixture's exit code and stderr.
- AC-3: AC-1's test is red when the `if (e.code !== 'EAGAIN') throw e` branch is dropped (every error retried), and AC-2's test is red when the resume offset is dropped (`writeSync(1, bytes)` from 0); both are green on the current file, and each red run is recorded in `evidence.md`.
- AC-4: No file other than `plugins/openspec/hooks/fixture-scripts.test.mjs` changes outside the change's own folder.

## Out of scope

- Any change to `test-fixtures.mjs` itself, the `EAGAIN` once case (`whole-write-eagain-test`) and the answer-form check of `fixture-scripts-answer-forms`.

Grill: answered by the coordinator session under the owner's delegation for coordinated changes; settled from the files, no owner question left: the roadmap line states the request and its test, the loop and the neighbouring test are in `test-fixtures.mjs` and `fixture-scripts.test.mjs`.
