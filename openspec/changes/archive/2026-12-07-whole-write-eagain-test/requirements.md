<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Add a test that makes writeSync throw EAGAIN once in ANSWER_SOURCE (test-fixtures.mjs) and still gets the whole answer; red when the retry is removed. Tests-only, no behaviour change of the fake gh.

## Assumptions

- The whole-write loop is `ANSWER_SOURCE` of `plugins/openspec/hooks/test-fixtures.mjs`; the node fake `gh` (`gh-node.cjs` of `fakeGh()`) carries it and runs it as a child process, so the test drives that script, not a copy.
- The Linux case (a pipe takes the whole answer in one `writeSync`, so the `EAGAIN` branch never runs) is simulated on any machine by a preload (`node --require`) that wraps `fs.writeSync` so its first call on fd 1 throws an error with `code === 'EAGAIN'` and later calls pass through; the loop reads `writeSync` from `node:fs` at each `answer` call, so the wrap reaches it.
- The test lives in `plugins/openspec/hooks/fixture-scripts.test.mjs`, next to the other `fake-gh-writes-whole` cases (same invariant, layer and suite); the preload is a scratch file the test writes under its own temp folder.
- "Red when the retry is removed" is proven by running the same case against a copy of the fake `gh` whose `EAGAIN` catch is removed (it must fail), once on this Mac, and recorded in `evidence.md`; the test itself keeps the green assertion plus a check that the preload threw exactly once.
- No behaviour of the fake `gh` or of `ANSWER_SOURCE` changes; `fake-gh-merged-list-exit-test` and `fixture-scripts-answer-forms` are not touched.

## Acceptance criteria

- AC-1: A test in `fixture-scripts.test.mjs` runs the node fake `gh` with `fs.writeSync` made to throw `EAGAIN` on its first stdout write, and the answer (a body larger than one write, with the fixture's exit code) arrives whole and byte for byte.
- AC-2: The same test shows the throw happened once (the simulation was exercised, not skipped).
- AC-3: With the `EAGAIN` retry removed from a copy of the fake `gh` script, the same case fails; with the retry it passes (both runs recorded in `evidence.md`).
- AC-4: `test-fixtures.mjs` and the fake `gh`'s behaviour are unchanged (only the test file, and `scripts/test-map.json` if the suite requires it, are edited).

## Out of scope

- The two sibling nits of the same review (`fake-gh-merged-list-exit-test`, `fixture-scripts-answer-forms`).
- Real Linux runs; the pipe behaviour is simulated.

Grill: settled from the files, no owner question left: the roadmap line (`openspec/roadmaps/train.md`, Round 65) states the request and its test; the loop and its `fs` use are in `test-fixtures.mjs`; the neighbouring cases and the helper `drainSlowly` are in `fixture-scripts.test.mjs`.
