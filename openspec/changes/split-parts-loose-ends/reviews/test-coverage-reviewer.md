Verdict: approved
Commit: 9f4a94f58613e7308fa4dc2651967b9c362694a7

## Coverage analysis — split-parts-loose-ends (round 1)

In-scope surfaces: plugins/openspec/hooks (guard suite), scripts/test-map.json
Blocking gaps (8-10 without a plan): 0
Seams checked: test-map key of remote-fixtures.mjs -> caught by guard.test.mjs "AC-3 fixtures keys" (lists exactly the importers, both directions, plus negative mutants extra/short); delivery.live command vs live-reading parts -> caught by "AC-4 live readers" (negative mutant drops budget and expects it reported); header comment edits -> comments only, no behavior (mutation runs: 0)

### Findings
- [nit] fragile detection: guard.test.mjs LIVE_READ regex matches only the `readRepo('...')` and `join(REPO_ROOT, '...')` forms, and SPLIT_FIXTURES importers are found by the literal `from './<module>'`. A part that reads a live document through another helper, or imports with double quotes, is missed silently. The two `assert.ok(readers.includes(...))` sentinels cover only the two known forms. Acceptable for this repo's conventions.
- [nit] SPLIT_FIXTURES is a hand-kept list: a fifth split fixtures module would not be checked until someone adds it. Same for SPLIT_PART names.

### Well covered
- Map key of change-loop-remote-fixtures.mjs (worker and locate removed, jira and budget kept): checked against real import lines, with an over-listing and an under-listing mutant that prove the checker itself goes red.
- Live-reader rule (ADR 0044 decision 13): budget is in delivery.live today (config.yaml:33) and the test fails if it leaves.
- Header comment edits in jira, budget and status-line tests carry no behavior to protect.
