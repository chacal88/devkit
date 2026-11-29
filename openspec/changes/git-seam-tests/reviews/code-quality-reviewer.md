Verdict: approved
Commit: 7ea90f4a15ac073da12b208759c91b5a6b1979f6

## Quality review — git-seam-tests (round 1)

### Findings
- [praise] plugins/openspec/hooks/guard.mjs:60-80 — One seam block (Symbol.for runner, real git default with same args/options) copied verbatim into the packs that install apart, with a test holding the copies equal and a scan that no production script spawns git outside it.
- [praise] scripts/test-suite.mjs:615 — DEVKIT_SUITE_GIT is validated before any file runs and a bad value is a UsageError naming it; the same rule lives in git-fake.mjs suiteGitMode.
- [nit] scripts/test-suite.mjs:644 — options.realGit is set only from a --own-files selection on a train branch; a plain `node scripts/test-suite.mjs` on a train branch stays on the fake. Matches ADR D-6 (the train command and CI set the switch), but a one-line comment saying so would help.
- [nit] scripts/git-fake.mjs — A 3954-line single module; consider splitting the model, the command table and the switch/preload parts later. Not blocking: the tests pin it.
- [nit] CLAUDE.md:33-35,53 — Lines that state the 12-minute suite figure are stale. The change lists them in proof/claude-md-stale.txt and leaves the edit to the retro stage, as the plan says.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F3, F4, F5; fixed: none; refuted: none
