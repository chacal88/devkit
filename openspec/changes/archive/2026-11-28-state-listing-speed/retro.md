<!-- devkit-stage retro result=passed attempt=1 commit=c6732200c926e7a3de733b23f653a734a3adb8e7 -->
## Retro: state-listing-speed

1. Went wrong:
   - Train 24 took the pull request off red: the whole suite failed `plugins/openspec/hooks/test-tmp.test.mjs` › `test-fixture-cleanup AC-3 no test file under plugins makes a temporary folder or reads the root by hand`, because the new `change-state-listing.test.mjs` made its stand-in folder with a raw `mkdtempSync(join(tmpdir(), ...))`. Every gate of the change was green: `--own-files` never selected the scan, since rule S1 makes a changed test file select only itself and `scripts/test-map.json` cannot link a test file to another test. The fix was one line (ccdfdf55), but it cost a train slot, two merges of the base, two selective gates of about 27 minutes each, a fresh evidence and a review round.
   - Review round 1 failed on missing tests for the reads that give no entry (spawn error, odd exit code, empty or unreadable output, wrong id, two entries, wrong version); the tests came in 0e3bb9f and round 2 passed.
   - The AC-5 real run met the 10 s limit by a thin margin (9.58 s against 28.90 s on the base, load about 11 from other sessions' suites).
   - The review left two nits: the `r === null` branch of `stateListing` is unreachable by construction, and the `listingBound` test is coupled to the implementation.
2. Better next time:
   - A change that adds a test file under `plugins/` runs `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` by name before its pull request, until `--own-files` selects the repository-wide scans for a new or changed test file.
   - A plan whose listing fans out into child processes names every way a child can give no entry and puts each in the test table before the review.
3. Remember: `--own-files` selects only the changed test file itself, never the scans that read every test file (`test-tmp.test.mjs` AC-3); those run only at the train.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `--own-files` does not run the repository-wide scans for a new or changed test file | regression-gate | followup | project |
| 2 | The same rule as a working rule in CLAUDE.md | process-friction | doc | project |
| 3 | Run test-tmp.test.mjs by name before a PR that adds a test file | process-friction | memory-only | user |
| 4 | The review's two nits | bug-class | followup | project |

## Proposed updates

### `openspec/roadmap.md` (regression-gate)
A follow-up line so the selective gate runs the scans that read every test file when a change adds or edits one.
- before: (no line for it)
+ after: ## Round 28t: follow-ups of state-listing-speed
+ after: - [ ] own-files-scan-tests (after: state-listing-speed) — train 24 took state-listing-speed off red on `test-tmp.test.mjs` AC-3 (a raw mkdtempSync in its new test file) while every `--own-files` gate was green: rule S1 makes a changed test file select only itself, and `scripts/test-map.json` cannot link a test file to another test. A new or changed test file under a suite folder also selects the tests that scan every test file (`test-tmp.test.mjs`, and any other the map names for it), through a map key the M-rules accept; a test changes a fixture test file and checks the scan is selected.
- Answer: approved
Approved by the coordinator's session on the owner's delegation of 2026-11-28.
- Applied: yes

### `CLAUDE.md` (process-friction)
A working rule: a change that adds a test file under `plugins/` runs `test-tmp.test.mjs` by name before its pull request.
- before: (no rule for it)
+ after: - A change that adds or edits a test file under `plugins/` runs `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` before its pull request: `--own-files` does not select the scans that read every test file.
- Answer: rejected: owner's file (answered by the coordinator's session on the owner's delegation of 2026-11-28)

### user memory (memory-only)
A change that adds a test file under plugins/ runs test-tmp.test.mjs by name before its PR: --own-files selects only the changed test itself, never the raw-temp scan (train 24 took state-listing-speed off on it).
- Answer: approved
Approved by the coordinator's session on the owner's delegation of 2026-11-28.
- Applied: yes

### `openspec/roadmap.md` (bug-class)
A follow-up line for the review's two nits of this change.
- before: (no line for them)
+ after: - [ ] state-listing-speed-nits (after: state-listing-speed) — guard or document the unreachable `r === null` branch of `stateListing`, and test the one-core bound without the `listingBound` formula.
- Answer: rejected: review nits, no cost seen in this change (answered by the coordinator's session on the owner's delegation of 2026-11-28)
