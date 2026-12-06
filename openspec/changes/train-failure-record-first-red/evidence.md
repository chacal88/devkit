<!-- devkit-stage evidence result=passed attempt=1 commit=0ae95fc52663b0c54b1d7b152c46ccdb8c7e77bd -->
Commit: 0ae95fc52663b0c54b1d7b152c46ccdb8c7e77bd (uncommitted changes)

# Evidence

## Verification

The change is docs only (`proof/first-red-reading.md`, `openspec/roadmaps/train.md`). The proof's claims were checked against `openspec/trains/67.md` and `openspec/trains/67/change-kit-manifest-stale-digest__plugins.compozy.kit.scripts.gen-agents.test.mjs.tap`; nothing was rerun and head `6e804501` was not checked out.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase | `node scripts/test-suite.mjs --own-files --direct` | pass: selected no test file (6 own files); the run printed `tier: direct (the phase gates; the full --own-files runs at the evidence gate)` and `selected no test file: 6 own files, none maps to a test`, exit 0 |
| evidence | `node scripts/test-suite.mjs --own-files` | pass: selected no test file (6 own files); the run printed `selected no test file: 6 own files, none maps to a test`, exit 0 |
| check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |

Note: the hand-off expected `2 own files`; the runs counted 6 own files at this commit (the change folder's files and the roadmap are counted together). None maps to a test either way.

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | The proof names train 67's four failing tests, each quoted from the record and matched by a TAP line | `grep -n '^not ok' openspec/trains/67/*.tap` gives 4 lines: 39 `not ok 7 - compozy-agents check: the repository is up to date`, 186 `not ok 28 - ... AC-2 an installed agent that differs from its template exits 1 naming the role and the installer`, 227 `not ok 30 - ... AC-2 an installed agent with no manifest entry exits 1 naming the role`, 280 `not ok 34 - ... AC-3 this repository passes and says its installed kit matches`; `grep -c '^not ok'` is 4. `openspec/trains/67.md` has the same four under `### Failing tests` (`#### 1.` to `#### 4.`, test lines at 125, 143, 162, 181 of the file), all in `plugins/compozy/kit/scripts/gen-agents.test.mjs`. The first error lines the proof quotes are in the record: the `change-planner` digest line (`records sha256:92e2…`, `the file is sha256:4e7e…`), `Expected values to be strictly equal:` for tests 2 and 3, `1 !== 0` for test 4, and `kit-manifest.json has no entry for the agent adr-author` in test 3's output. Each test is marked found in the proof, and the TAP holds each. | pass |
| AC-2 | The proof states the verdict and any gap, each with the record line it concerns | The proof's verdict is found for all four, with the cause readable from the record. Its gap: lines 36-114 of `67.md` are 79 lines, all starting `pass ` (counted: 79 `^pass `, 0 other), then `suite: 87 files, 5218 tests, 5210 pass, 4 fail, 978.8s, concurrency 10` at line 115 and `### Failing tests` at line 118. The gap is real and names the record lines it concerns. Observation, not a defect: the proof says the record gives the line of the assertion for each test, but only test 1 printed a `gen-agents.test.mjs:160:10` frame in the lines I read; the verdict does not depend on it. | pass |
| AC-3 | Roadmap line ticked with the verdict, and `python3 scripts/check.py` passes | `openspec/roadmaps/train.md` line 47 is `- [x] train-failure-record-first-red ... done (2026-12-06): train 67 is the first red train with a report; ... found without rebuilding the head`; line 48 is the new `- [ ] train-record-failures-first (after: train-failure-record-first-red)`. `python3 scripts/check.py` printed `all checks passed`, exit 0. | pass |
