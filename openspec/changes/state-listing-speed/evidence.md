<!-- devkit-stage evidence result=passed attempt=3 commit=ccdfdf55df93eebc063d1fee9ec3cb592512d9c1 -->
Commit: ccdfdf55df93eebc063d1fee9ec3cb592512d9c1

# Evidence: state-listing-speed

## Verification

Attempt 3 at ccdfdf5 (the head): after the merge of origin/main (70ff30f) and the test-only commit
ccdfdf55, which makes the stand-in's folder in `change-state-listing.test.mjs` through `tmpFolder`.
The train's whole suite, run at 70ff30f, failed one test (`test-tmp.test.mjs`, `test-fixture-cleanup AC-3`,
`raw calls: use tmpFolder or tmpRoot from test-tmp.mjs`, at `change-state-listing.test.mjs:25`). The
verifier ran, at ccdfdf5 with `--concurrency=2` and load average 1.5 at the start: the selective gate
(`proof/gate-4.txt`), `test-tmp.test.mjs` (`proof/test-tmp-1.txt`) and `python3 scripts/check.py`
(`proof/check-4.txt`). No product code changed since d47c7b2, so `proof/listing-11.txt` (AC-5) still holds.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 / 2.3 | `node scripts/test-suite.mjs --own-files` | pass: run with `--concurrency=2` at ccdfdf5, output in `openspec/changes/state-listing-speed/proof/gate-4.txt`; 27 `selected` lines there (gen-agents, review-round, the change-loop*, change-state-listing, change-state-stages, compozy-driver, deliver-check-archive, delivery-*, guard, jira-task, project-loop, release-tags, roadmap-loop*, stage-models, status-line, test-suite, version-pin, changes-under-way and setup-block test files), 27 `=== ... pass` file lines, none `FAIL` or `LEFT`; `suite: 27 files, 2831 tests, 2831 pass, 0 fail, 1579.3s, concurrency 2`; load 1.57 at the start, 1.64 at the end |
| 1.7 / 2.3 | `python3 scripts/check.py` | pass: run at ccdfdf5, `all checks passed`, exit 0, in `openspec/changes/state-listing-speed/proof/check-4.txt` |
| train fix | `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` | pass: run with `--concurrency=2` at ccdfdf5 (`--own-files` does not select this file), output in `openspec/changes/state-listing-speed/proof/test-tmp-1.txt`; `test-fixture-cleanup AC-3 no test file under plugins makes a temporary folder or reads the root by hand` passes, the test the train's whole suite failed; `suite: 1 files, 12 tests, 12 pass, 0 fail, 0.6s, concurrency 2` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | listing reads run concurrently | `change-state-listing.test.mjs`, selected and passing in the gate of `proof/gate-4.txt` at ccdfdf5: test `state-listing-speed AC-1 the reads of the listing overlap` passes (stand-in `openspec` records start and end of each call) | pass |
| AC-2 | listing byte-identical to the sequential read | same run: `AC-2 the listing is byte-identical to the sequential read` (with and without `--offline`) and `AC-2 each entry is the one state --change prints` pass; also `cmp` of base and branch outputs printed nothing in `proof/listing-11.txt` | pass |
| AC-3 | no more reads at once than `os.availableParallelism()`, at least one | same run: `AC-3 the pool never runs more than its limit` (limit 2, limits 0 and 1, bound is the cores) and `AC-3 the pool stops starting after a stop` pass | pass |
| AC-4 | failures unchanged | same run: `AC-4 an unreadable change is listed blocked`, `a read that fails the command fails the listing`, `a child that fails in a checkout of its own...`, `a child that dies is a usage failure`, `a read that gives no entry fails the listing and names why` (9 sub-cases: spawn error, error beside a good answer, exit 2, empty output, non-JSON, other id, two entries, no entry, version other than 1) and `with two reads that fail the first in id order is the one named` pass | pass |
| AC-5 | 11 changes in play, `state --offline` under 10 s on the avel machine | `openspec/changes/state-listing-speed/proof/listing-11.txt`: 11 entries in both listings, branch run 9.58 s against 28.90 s for the base, load about 10.6 before and 11.3 after (other sessions' suites running, this session none), `cmp` printed nothing. Taken before the review fix; the listing code is unchanged since, per the conducting session. The margin is under 0.5 s with load above 10, so the human weighs it | pass |
| AC-6 | single-change and `next` unchanged | same run: `AC-6 a listing of one change or none starts no read process` and `AC-6 in-process state stays synchronous` pass; `change-state-stages`, `change-loop` and `status-line` test files were selected in the gate of `proof/gate-4.txt` and passed unedited | pass |
