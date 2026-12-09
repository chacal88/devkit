<!-- devkit-stage evidence result=passed attempt=1 commit=6e90c963cd036cccfc133bc59ddebaf2529ec79b -->
Commit: 6e90c963cd036cccfc133bc59ddebaf2529ec79b
# Evidence

Change `test-map-document-keys` (devkit-lite). The runs below were made under the coordinator's machine
slot and saved, as extracted lines only, under `openspec/changes/test-map-document-keys/proof/`; this
stage read each proof file against its claim and re-ran only `python3 scripts/check.py`. The working
tree was clean at the verified commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`, exit 0, `proof/gate-own-files.txt`. Selected: seven files under `plugins/openspec/hooks/` (`git-seam`, `guard`, `test-map-documents`, `test-map-skills`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`; the exact `selected` lines follow). `suite: 7 files, 499 tests, 499 pass, 0 fail, 70.7s, concurrency 10` |
| 1.10 check | `python3 scripts/check.py` | pass: `all checks passed` (run again by this stage; also `proof/check-py.txt`) |

Exact `selected` lines of `proof/gate-own-files.txt`:

- `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs, scripts/test-map.json`
- `selected plugins/openspec/hooks/test-map-skills.test.mjs by scripts/test-map.json`
- `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs, scripts/test-map.json`
- `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `selected plugins/openspec/hooks/unnumbered-adr-citations.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `suite: 7 files, 499 tests, 499 pass, 0 fail, 70.7s, concurrency 10`

### Runs of the plan (each a pass: the result the plan expects)

| Run | Command | Result |
|---|---|---|
| 1.3 green alone | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs` | pass: `proof/green-alone.txt`, exit 0, T-1 to T-10 each pass; `suite: 1 files, 10 tests, 10 pass, 0 fail, 0.1s, concurrency 10` |
| 1.4 (a) red first | same command, scratch: bodies of `documentReads` and `documentKeyProblems` replaced by empty returns | pass: red on the base as the plan expects: `proof/red-first.txt`, exit 1, T-9 (the negatives) passes, T-1 to T-8 and T-10 fail; `suite: 1 files, 10 tests, 1 pass, 9 fail` |
| 1.4 (b) rule removed | same command, scratch: `continue` as first statement of the unkeyed loop | pass: red on the base as the plan expects: `proof/mutation.txt`, exit 1, only T-1, T-2, T-3 fail; T-4 to T-10 pass; `suite: 1 files, 10 tests, 7 pass, 3 fail` |
| 1.5 (c) the base | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern=T-10 plugins/openspec/hooks/test-map-documents.test.mjs`, scratch: `EXCLUDED` emptied and the two keys removed | pass: red on the base as the plan expects: `proof/red-base.txt`, exit 1, T-10 fails and its message names the 12 paths of H-1 (ADR 0011, 0012, 0013, 0014, 0015, 0016, 0019, 0022, 0027, 0046, `docs/compozy-kit.md`, `docs/coordination-design.md`), each `no exact key of files`; `suite: 1 files, 1 tests, 0 pass, 1 fail` |
| scratch restores | `sha256` before and after each scratch edit | pass: `proof/restore-sha256.txt` records one digest per edited file (the test file, `scripts/test-map.json`), equal before and after; the working tree at the verified commit is clean |

### Criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | On main with this change, every document a test reads is an exact key of `files` or an entry of the exclusion list, and the new test passes. | T-10 asserts `{ unkeyed: [], stale: [] }` on the real tree, and `proof/green-alone.txt` shows all 10 cases passing alone (10 pass, 0 fail); the same file ran again inside the gate (`proof/gate-own-files.txt`, 499 pass, 0 fail). | pass |
| AC-2 | A document read and in neither place is reported by the test with its path; a key with an empty list counts as absent. | Variants, each its own case in `proof/green-alone.txt`: T-1 unkeyed reported with `NO_KEY`, green once keyed; T-4 green when listed in `excluded`; T-2 empty list reported (`EMPTY_LIST`); T-3 folder key counts as absent; T-8 literal and argument forms with and without a sub folder, both quote styles; T-9 no read for a path off disk, a run-time path, `node_modules` or the test file itself. All pass. Each is also red when the checker is absent (`proof/red-first.txt`: T-1 to T-8 fail). | pass |
| AC-3 | The check is red when its rule is removed, shown once by a scratch edit. | Two scratch edits, both restored (sha256 equal). Rule removed in `documentKeyProblems` only (`proof/mutation.txt`): exactly T-1, T-2, T-3 fail (3 fail, 7 pass). Checker absent (`proof/red-first.txt`): 9 fail, T-9 passes. | pass |
| AC-4 | An exclusion entry that has a key, is read by no test, or is read by a fast test is reported as stale. | Variants: T-5 entry with a key (`STALE_KEYED`, not unkeyed); T-6 entry read by no test and entry naming a document not on disk (`STALE_UNREAD`); T-7 entry read by a fast suite test (`STALE_FAST`, naming the reader), and the same entry read only outside the suite not stale; T-10 no entry stale on the real tree. All pass in `proof/green-alone.txt`; T-5 to T-7 fail with the checker absent (`proof/red-first.txt`). | pass |
| AC-5 | The 12 documents the test reported on main before any map edit are listed in the plan, and each ends with a key or an exclusion entry. | Listed in `tasks.md` H-1 and `proposal.md` (12 paths). `proof/red-base.txt`: with `EXCLUDED` emptied and the two keys removed, T-10 fails naming exactly the 12 paths, each `no exact key of files`. With the change in place T-10 passes, including its `REPORTED_AT_BASE` step (each of the 12 is an exact key or an `EXCLUDED` entry), the two keys of ADR 0022 and ADR 0046 listing `train-head-gate.test.mjs` and the ten `EXCLUDED` entries. `git diff origin/main --numstat -- scripts/test-map.json` shows 8 added and 0 deleted lines. | pass |
| AC-6 | No behaviour changes: `scripts/test-suite.mjs` and every other test are untouched, and the hub-links pin still passes. | `proof/diff-check.txt`: `git diff origin/main -- scripts/test-suite.mjs` prints nothing; the name-status lists only `scripts/test-map.json` (M), the new test file (A) and files under the change folder; no other `*.test.mjs` file. Re-read at this stage with `git diff origin/main --name-status`: same set. The hub-links pin and the map-problems pin live in `test-suite.test.mjs`, selected and passing in the gate (`proof/gate-own-files.txt`, 499 pass, 0 fail); `python3 scripts/check.py` passes. | pass |

Outcome notes: no defect found. The gate ran before this commit of `evidence.md`; `evidence.md` and the proof files change no code, so the recorded gate ran on the code the PR merges.
