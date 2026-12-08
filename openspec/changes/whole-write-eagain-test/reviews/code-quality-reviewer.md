Verdict: approved
Commit: 18d669a263eab03083cb0191d0fa05383382b3ec

## Quality review — whole-write-eagain-test (round 1)

Reviewed: `git diff origin/main -- plugins scripts` (one test case, a preload constant and a helper added to plugins/openspec/hooks/fixture-scripts.test.mjs) against requirements.md (AC-1 to AC-4), proposal.md, tasks.md and evidence.md with proof/. No suite or test file was run (whole-suite lock held by others); results were read from proof/.

### Findings
- [nit] plugins/openspec/hooks/fixture-scripts.test.mjs:76-86 — the preload wraps `fs.writeSync` only for fd 1 and fires once, so it proves a single EAGAIN retry, not a repeated one (the loop's `Atomics.wait` sleep runs once). Enough for the stated request · suggestion: optionally throw twice if the repeat path is ever worth pinning.
- [nit] plugins/openspec/hooks/fixture-scripts.test.mjs:93 — `gh-node.cjs` is hard-coded as the script name in the test; a rename in `fakeGh()` fails the test with a spawn error rather than a readable message · suggestion: none needed, same name the sibling cases rely on.
- [praise] plugins/openspec/hooks/fixture-scripts.test.mjs:75-96 — the Linux case (a pipe takes the whole answer in one write, so the EAGAIN branch never runs) is simulated by a `--require` preload against the real fake-gh script as a child process, not a copy of the loop. The test also asserts the counter file holds exactly `'x'`, so a skipped simulation cannot pass silently (AC-2).
- [praise] openspec/changes/whole-write-eagain-test/proof/red-no-eagain-catch.txt — real red proof with the retry removed: the throw was recorded (`throws` assertion passed first) and the case failed on `1 !== 3`, the status line, as the plan words it. AC-3 is shown with output, not only green tests.

### Checks made
- Scope (AC-4): `git diff --name-only origin/main` lists only fixture-scripts.test.mjs plus files under openspec/changes/whole-write-eagain-test/; test-fixtures.mjs (`ANSWER_SOURCE`, lines 103-114) and scripts/test-map.json are untouched, so no behaviour of the fake gh changes.
- Preload wrapper: `thrown` is set before `appendFileSync`, so the re-entrant call (fd is not 1) and later calls pass through to the original `writeSync`. It matches the loop, which reads `writeSync` from `node:fs` at each `answer` call.
- Folder comes from the registry-cleaned `tmpFolder`, no raw `mkdtempSync`. The new `writeFileSync` import is used.
- The existing fake-gh-writes-whole cases are unchanged; the new case reuses `big`, `fakeGh` and `drainSlowly`, with no duplicate helper.
- Evidence: red, green, green-after-red, direct and own-files gates are present in proof/ (458 tests pass on the selected files, per the caller). Not re-run.

### Summary
- 4 findings (0 blocking, 0 important, 2 nit) + 2 praise
- Justification: the diff does what the plan fixes (tests-only, one case, AC-1 to AC-4), and each AC has real output in proof/. The EAGAIN edge is covered with a red-before-green demonstration. The open items are optional hardening.
