Verdict: approved
Commit: 4d6af3f72d82129217d3962b55996a8f929afb4c

## Quality review — fake-gh-writes-whole (round 1)

Reviewed: `git diff 6b7be273~1 6b7be273 -- plugins scripts` (test-fixtures.mjs `ANSWER_SOURCE`, fixture-scripts.test.mjs, test-map.json) against requirements.md, proposal.md, tasks.md (H-1 to H-6) and evidence.md with its proof/ files. HEAD 4d6af3f7 carries no further edit to the three files beyond the base merge (the other plugins/ paths in `git diff 6b7be273 HEAD` come from origin/main).

### Findings
- [nit] plugins/openspec/hooks/test-fixtures.mjs:774-775 — `FAKE` used to end with `process.exitCode`, which let a pending `process.stderr.write` drain; it now writes stderr through the async stream and then `process.exit`s inside `answer`, so a stderr reply larger than a pipe could be cut on a Mac where it was not before. Today's replies are short (T-4 pins `'e'`) and stderr is out of scope by the plan, so this is not a defect now · suggestion: let `answer` write `err` through the same `writeSync` loop on fd 2, which would close the stderr half of the pattern too (a follow-up line, not this round).
- [nit] plugins/openspec/hooks/fixture-scripts.test.mjs:24 — the detector only knows `process.stdout.write`; a later `console.log(...)` followed by `process.exit` in a fixture script cuts the same way and passes T-1 (T-2 catches a second `writeSync(1,`, not this). AC-4 names only `process.stdout.write`, so this is within the plan · suggestion: also flag `console.log(` / `process.stdout.end(` in the module text.
- [nit] plugins/openspec/hooks/fixture-scripts.test.mjs:41 — the invariant comment says "a stdout write outside the helper, with an exit in the same line or the next", but `stdoutWrites` flags any `process.stdout.write` with or without an exit (stricter, which is what the test name says) · suggestion: drop the "with an exit ..." clause so the comment matches the check.
- [praise] plugins/openspec/hooks/test-fixtures.mjs:103-114 — one `String.raw` source, substituted into the three scripts, with no backslash/backtick/`${` so it is safe in both a plain and a raw template; T-2 pins `writeSync(1,` to exactly one occurrence, so a second copy of the loop cannot come back silently.
- [praise] plugins/openspec/hooks/fixture-scripts.test.mjs:27-39,65-79 — `drainSlowly` reproduces the Mac cut on Linux (red proof: the merged-body answer cut short, 3 of 4 tests red for the stated reasons), and T-3 covers all three `FAKE_GH` write sites, the sleep path, the exit code and the stdout-then-stderr order; T-1 first proves its detector flags both the one-line and the two-line form before scanning the module.

### Checks made
- Byte and code parity per site (H-3): merged-body (exit 0, no stderr), merged-list (fx.exit, no stderr), `finish` (undefined stdout writes zero bytes, stderr only when truthy, then fx.exit), `SIM_GH` `out` (exit 0), `FAKE` (stderr first, then stdout, `r.code`): all unchanged for the replies the suites use.
- Name `answer` is free in the three scripts (only `answerLine` in host code); the helper requires `node:fs` itself, so it does not depend on `fs`/`require('fs')` naming in each script.
- Folders come only from `fakeGh`/`simGitHub`/`fakeCompozy`/`tmpFolder` (registry-cleaned); no `mkdtempSync`/`tmpdir()` in the new test.
- test-map.json: the `shared` key of test-fixtures.mjs links the new test; gate-2 proof shows `fixture-scripts.test.mjs` selected by itself and by test-fixtures.mjs, plus the 21 fast users and the scanners.
- Evidence: red (`suite: 1 files, 4 tests, 1 pass, 3 fail`), green 1.5, AC-5 named suites, both selective gates with their `selected`/`suite:` lines, real-git run, and the two whole-suite runs (5709 tests, 0 fail) with loads recorded. Not re-run (no slot, per the brief).

### Summary
- 5 findings (0 blocking, 0 important, 3 nit) + 2 praise
- Justification: the diff does exactly what H-2 to H-5 fix, every AC has real red/green output in proof/, the declared variants (three FAKE_GH answers, FAKE, SIM_GH) each have a test or a pinned existing suite, and no edge of the touched code changes behaviour for the answers in use. The open items are optional hardening outside the plan's scope.
