<!-- devkit-stage evidence result=passed attempt=3 commit=39b5d1b070334cf84f0117332855bcec4ec04062 -->
Commit: 39b5d1b070334cf84f0117332855bcec4ec04062
# Evidence

Change `test-map-document-keys` (devkit-lite). The runs below were made under the coordinator's machine
slot and saved, as extracted lines only, under `openspec/changes/test-map-document-keys/proof/`; this
stage read each proof file against its claim and re-ran only `python3 scripts/check.py` and read the merge-check. This refresh follows review round 1, whose fix (commit `ada2a636`) unpinned the historical sets from T-10, and the merge of `origin/main` (`83efbc0d`). The working
tree was clean at the verified commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`, exit 0, `proof/gate-own-files.txt`. Selected: seven files under `plugins/openspec/hooks/` (`git-seam`, `guard`, `test-map-documents`, `test-map-skills`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`; the exact `selected` lines follow). `suite: 7 files, 499 tests, 499 pass, 0 fail, 74.8s, concurrency 10`; run after the T-10 fix and the merge of `origin/main` `83efbc0d` |
| 1.10 check | `python3 scripts/check.py` | pass: `all checks passed` (run again by this stage at `39b5d1b0`, exit 0; also `proof/check-py.txt`) |

Exact `selected` lines of `proof/gate-own-files.txt`:

- `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs, scripts/test-map.json`
- `selected plugins/openspec/hooks/test-map-skills.test.mjs by scripts/test-map.json`
- `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs, scripts/test-map.json`
- `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `selected plugins/openspec/hooks/unnumbered-adr-citations.test.mjs by plugins/openspec/hooks/test-map-documents.test.mjs`
- `suite: 7 files, 499 tests, 499 pass, 0 fail, 74.8s, concurrency 10`

### Runs of the plan (each a pass: the result the plan expects)

| Run | Command | Result |
|---|---|---|
| 1.3 green alone | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs` | pass: `proof/green-alone.txt`, exit 0, T-1 to T-10 each pass; `suite: 1 files, 10 tests, 10 pass, 0 fail, 0.1s, concurrency 10`; run after the T-10 fix (10/10) |
| 1.4 (a) red first | same command, scratch: bodies of `documentReads` and `documentKeyProblems` replaced by empty returns | pass: red on the base as the plan expects: Made on the pre-fix test file at `2927425d`, for the rule it proves; not re-run after the fix. `proof/red-first.txt`, exit 1, T-9 (the negatives) passes, T-1 to T-8 and T-10 fail; `suite: 1 files, 10 tests, 1 pass, 9 fail` |
| 1.4 (b) rule removed | same command, scratch: `continue` as first statement of the unkeyed loop | pass: red on the base as the plan expects: Made on the pre-fix test file at `2927425d`, for the rule it proves; not re-run after the fix. The mutation targets code the fix did not touch (`documentKeyProblems`), but it was not re-run after the fix. `proof/mutation.txt`, exit 1, only T-1, T-2, T-3 fail; T-4 to T-10 pass; `suite: 1 files, 10 tests, 7 pass, 3 fail` |
| 1.5 (c) the base | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern=T-10 plugins/openspec/hooks/test-map-documents.test.mjs`, scratch: `EXCLUDED` emptied and the two keys removed | pass: red on the base as the plan expects: Made on the pre-fix test file at `2927425d`, for the rule it proves; not re-run after the fix. It is the base measure (no keys, no exclusions). `proof/red-base.txt`, exit 1, T-10 fails and its message names the 12 paths of H-1 (ADR 0011, 0012, 0013, 0014, 0015, 0016, 0019, 0022, 0027, 0046, `docs/compozy-kit.md`, `docs/coordination-design.md`), each `no exact key of files`; `suite: 1 files, 1 tests, 0 pass, 1 fail` |
| 2.1 T-2 red (train-left fix `97489d5e`) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --test-name-pattern="^suite-tmpdir-nested-root"`, scratch: the T-2 edit reverted | pass: red on the base as the plan expects: `proof/red-t2.txt`, exit 1, T-2 fails with `11 characters, 101 files`; `suite: 1 files, 5 tests, 4 pass, 1 fail, 0.4s, concurrency 10`; restored, tree clean |
| 2.1 T-5 red | same command, scratch: the two `11` of the `CONTRIBUTING.md` run-root paragraph back to `12` | pass: red on the base as the plan expects: `proof/red-t5.txt`, exit 1, T-5 fails `the nested limit in bytes`; `suite: 1 files, 5 tests, 4 pass, 1 fail, 0.4s, concurrency 10`; restored, tree clean |
| 2.1 green | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` | pass: `proof/green-test-suite.txt`, exit 0; `suite: 1 files, 155 tests, 155 pass, 0 fail, 35.5s, concurrency 10`, run after the merge of main `9b2e752c` |
| 2.1 gate | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` | pass: `proof/gate-own-files-r3.txt` holds the 8 `selected` lines (forced-failure-recipe, git-seam, guard, test-map-documents, test-map-skills, test-suite, test-tmp, unnumbered-adr-citations) and `suite: 8 files, 521 tests, 521 pass, 0 fail, 86.0s, concurrency 10` |
| scratch restores | `sha256` before and after each scratch edit | pass: `proof/restore-sha256.txt` records one digest per edited file (the test file, `scripts/test-map.json`), equal before and after (made at `2927425d`, with the other scratch runs); the working tree at the verified commit is clean |
| merge-check | `node plugins/openspec/hooks/change-loop.mjs merge-check test-map-document-keys --lang en` | pass: result green, reds 0, merge `21344730020b4c9b4d44f643936fcb43026b3aa8` (run again at `39b5d1b0`) |
| 1.10 check (this refresh) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by this stage at `39b5d1b0` (the head after the merge of main `21344730`, the fix `97489d5e` and the evidence commit `5a18eb37`) |

### Criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | On main with this change, every document a test reads is an exact key of `files` or an entry of the exclusion list, and the new test passes. | T-10 asserts, on the real tree, the generic rule that every document a test reads is keyed or excluded and no exclusion is stale (it pins no snapshot of the base's reports, no exact `EXCLUDED` keys and no list of the two ADR keys), and `proof/green-alone.txt` shows all 10 cases passing alone (10 pass, 0 fail); the same file ran again inside the gate (`proof/gate-own-files.txt`, 499 pass, 0 fail). | pass |
| AC-2 | A document read and in neither place is reported by the test with its path; a key with an empty list counts as absent. | Variants, each its own case in `proof/green-alone.txt`: T-1 unkeyed reported with `NO_KEY`, green once keyed; T-4 green when listed in `excluded`; T-2 empty list reported (`EMPTY_LIST`); T-3 folder key counts as absent; T-8 literal and argument forms with and without a sub folder, both quote styles; T-9 no read for a path off disk, a run-time path, `node_modules` or the test file itself. All pass. Each is also red when the checker is absent (`proof/red-first.txt`: T-1 to T-8 fail). | pass |
| AC-3 | The check is red when its rule is removed, shown once by a scratch edit. | Two scratch edits, both restored (sha256 equal). Rule removed in `documentKeyProblems` only (`proof/mutation.txt`): exactly T-1, T-2, T-3 fail (3 fail, 7 pass). Checker absent (`proof/red-first.txt`): 9 fail, T-9 passes. | pass |
| AC-4 | An exclusion entry that has a key, is read by no test, or is read by a fast test is reported as stale. | Variants: T-5 entry with a key (`STALE_KEYED`, not unkeyed); T-6 entry read by no test and entry naming a document not on disk (`STALE_UNREAD`); T-7 entry read by a fast suite test (`STALE_FAST`, naming the reader), and the same entry read only outside the suite not stale; T-10 no entry stale on the real tree (generic rule). All pass in `proof/green-alone.txt`; T-5 to T-7 fail with the checker absent (`proof/red-first.txt`). | pass |
| AC-5 | The 12 documents the test reported on main before any map edit are listed in the plan, and each ends with a key or an exclusion entry. | The 12 paths are listed in `tasks.md` H-1 and `proposal.md`, and measured on the base in `proof/red-base.txt` (made at `2927425d`: with `EXCLUDED` emptied and the two keys removed, T-10 fails naming exactly the 12 paths, each `no exact key of files`). With the change in place the permanent T-10 passes: it checks the generic keyed-or-excluded rule on the real tree, so each of the 12 ends with a key or an exclusion (no `REPORTED_AT_BASE` snapshot is pinned any more). `git diff origin/main --numstat -- scripts/test-map.json` shows 8 added and 0 deleted lines (counted again at `39b5d1b0`). | pass |
| AC-6 | No behaviour changes: `scripts/test-suite.mjs` and every other test are untouched, and the hub-links pin still passes. | Update after the train-left fix `97489d5e`: `plugins/openspec/hooks/test-suite.test.mjs` (T-2) and `CONTRIBUTING.md` (the run-root paragraph) changed on purpose, because the 101st suite file lowers the nested limit from 12 to 11 bytes; `scripts/test-suite.mjs` stays untouched. See the rows 2.1 above. Earlier proof: `proof/diff-check.txt`: `git diff origin/main -- scripts/test-suite.mjs` prints nothing; the name-status lists only `scripts/test-map.json` (M), the new test file (A) and files under the change folder; no other `*.test.mjs` file. Re-read at this stage at `39b5d1b0` with `git diff origin/main --name-status`: the same set plus the two `97489d5e` edits named above (`CONTRIBUTING.md`, `test-suite.test.mjs`); `git diff origin/main -- scripts/test-suite.mjs` is still empty; `git diff 21344730 HEAD` touches only files under the change folder. The hub-links pin and the map-problems pin live in `test-suite.test.mjs`, selected and passing in the gate (`proof/gate-own-files.txt`, 499 pass, 0 fail); `python3 scripts/check.py` passes. | pass |

Outcome notes: no defect found. The gate parts (rows 2.1 and the earlier gate) ran before this evidence commit, on the merged tree `21344730` plus the fix `97489d5e`; the commits after that (`5a18eb37`, `39b5d1b0`) change only files under the change folder (checked with `git diff 21344730 HEAD --name-only`), so the recorded gates ran on the code the PR merges. No test suite was run by this stage (the machine was held by another run); it re-ran only `python3 scripts/check.py` and read the merge-check.
