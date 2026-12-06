Verdict: approved
Commit: 9f4a94f58613e7308fa4dc2651967b9c362694a7

## Quality review — split-parts-loose-ends (round 1)

### Findings
- [nit] plugins/openspec/hooks/guard.test.mjs (LIVE_READ) — the live-reader detector knows only two read forms (`readRepo('openspec', ...)` and `join(REPO_ROOT, ...)`). A new part reading a live document by another form (for example `join(root, 'openspec', 'roadmap.md')`) is not caught. The test pins the two forms with assertions, so the limit is visible. · fix: widen the regex later, or note the limit in the invariant comment.
- [nit] evidence.md — the suite runs were made on 822dccab plus the working tree, before the merge of origin/main (4b7a64dc). The evidence says so openly, and the train's whole suite covers the merged tree. No action in this round.
- [praise] plugins/openspec/hooks/guard.test.mjs — the checks are pure helpers (`fixturesKeyProblems`, `unlistedLiveReaders`). Each also runs on a mutated input (worker added, jira dropped, budget dropped from live) and must report exactly one problem. That shows the test can fail, not only pass. Each test names its invariant, layer and suite.
- [praise] scripts/test-map.json — the fix is the minimum: the key of `change-loop-remote-fixtures.mjs` now lists only jira and state-budget. A grep of the import lines confirms these are the only two importers. The new guard test pins this.
- [praise] change-loop-remote-jira / -state-budget headers — the original header is now quoted as history ("as it read then"), and the share clause names only the modules both parts import.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 3 praise
- Justification: I checked the diff of the five files against the proposal and tasks. The scope matches the declared five files. I re-checked the importers with grep: jira and state-budget import `change-loop-remote-fixtures.mjs`; worker and locate do not. The two new guard tests are meaningful and not tautological. The `delivery.live` command lists budget and locate, which matches the readers asserted. The status-line comment is only wrapped. No suite was run, as instructed. The evidence has real outputs, per-gate rows and an honest account of the pre-merge head.
