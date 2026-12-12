Verdict: approved
Commit: 662ef6585b3456f80f111b389bfa4aee5b7afcee

## Coverage analysis — unreadable-action-fake-git (origin/main...HEAD)

### Findings
- [praise] plugins/openspec/hooks/roadmap-named.test.mjs:1296 — The moved test still discriminates on the fake git: with the fixture lines removed it goes red (actual 'Waiting for you', expected /^Outside the roadmap/), and fakeGitFile's afterEach fails any test with a refused git form, so its green run on the fake does not hide an unanswered git call.

In-scope surfaces: `plugins/openspec/hooks/roadmap-named.test.mjs` (one test); no production file changed.

Blocking gaps (8-10 without a plan): 0

Behaviours introduced or changed: none in production. One test moves from real git to the file's fake by default; its name, fixture and four assertions are unchanged, as the diff shows.

Seams checked (mutation runs by this reviewer: 0; no test was run, as instructed):

- test to fake git (the dropped `realGit(t)`) -> caught by the test itself: `fakeGitFile()` (`scripts/git-fake.mjs:3801`) fails a test in `afterEach` on any refused git call; recorded run on the fake 1/1 (`proof/fake-run.txt`).
- readable versus unreadable action (AC-2) -> caught by the `/^Outside the roadmap/` assertion on `a1`; recorded scratch mutation 0 pass, 1 fail (`proof/mutation-readable.txt`).
- real-git coverage of the same test -> kept through `DEVKIT_SUITE_GIT=real`; recorded run 1/1 (`proof/real-run.txt`).

Gate record read, not re-run: own-files gate 7 files, 802 tests, 802 pass, exit 0 (`proof/gate-own-files.txt`).

### Well covered

- A named roadmap's change with an unreadable action stays under "Outside the roadmap", is not labelled with that roadmap, and the board still prints with `d1` under "Waiting for you" -> `roadmap-named.test.mjs:1296`.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none
