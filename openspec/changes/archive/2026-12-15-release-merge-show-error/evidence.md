<!-- devkit-stage evidence result=passed attempt=1 commit=36f2aa63c7bda15a9e8c4bedf9ac2b4fab6e79c7 -->
Commit: 36f2aa63c7bda15a9e8c4bedf9ac2b4fab6e79c7

# Evidence

Change: `release-merge-show-error` · Script: `devkit-lite`

## Verification

The pr-verifier ran no test file and no suite. Every test run below is the conducting session's, under the machine slot, read from the extracted lines in `proof/`. The pr-verifier read the committed code (`0e22a465` the fix and its tests, `36f2aa63` the plan, approval and proof), ran `git diff` and `grep` over it, `python3 scripts/check.py` and `openspec validate`. Nothing was fetched.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: run as `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --own-files --direct` (`proof/gate-direct.txt`); 8 selected files, `suite: 8 files, 687 tests, 687 pass, 0 fail, 325.0s, concurrency 10`, exit 0. The plan expected 7 files; the 8th is `plugins/openspec/hooks/specs-strict.test.mjs`, selected by the change's own `openspec/changes/release-merge-show-error/.openspec.yaml` and `requirements.md`. The other 7 are selected by `release-merge.test.mjs`: `git-seam`, `guard`, `release-merge`, `test-map-documents`, `test-suite`, `test-tmp`, `unnumbered-adr-citations` |
| 2.7 | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --own-files` (`proof/gate-own-files.txt`); 70 selected files (counted in the proof file), `suite: 70 files, 4641 tests, 4641 pass, 0 fail, 2034.4s, concurrency 10`, exit 0. The plan expected 69; the extra one is the same `specs-strict.test.mjs`, selected by the change's own openspec files |
| 1.5, 2.8 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (run here by the pr-verifier at this commit) |
| 2.9 | `npx --no-install openspec validate release-merge-show-error --type change --strict` | pass: `Change 'release-merge-show-error' is valid`, exit 0 (run here; the info line says `skip_specs` is set, zero deltas accepted) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | When the `git show` result has status 0 and an `error`, `show` returns null, so its callers see no file | Test T1 (`release-merge-show-error AC-1 show: a git show result of status 0 that carries an error is no file to its caller`) reads `show` through `assignBlocking` with an injected runner answering status 0 plus `error` ENOBUFS. Red on the plan base (`proof/red-before-fix.txt`): T1 fails with `actual: { blocking: [], masked: [ 'package.json' ] }`, expected `{ blocking: [ 'package.json' ], masked: [] }`, T2 passes, `suite: 1 files, 2 tests, 1 pass, 1 fail`, exit 1. Green after the fix (`proof/green-after-fix.txt`): both pass, `2 tests, 2 pass, 0 fail`, exit 0. Mutation M1 (`&& !r.error` removed) turns T1 red with T2 green (`proof/mutations.txt`). Code read: `release-merge.mjs#show` now returns `r.status === 0 && !r.error ? r.stdout : null`; `grep -c` of that text prints 1. Both tests are in the own-files and direct gates above | pass |
| AC-2 | When the result has status 0 and no `error`, `show` still returns the text, and a non-zero status still returns null | Variant "status 0, no `error`, text": T2's first labelled assertion (`status 0 with no error is the text`); T2 passes on the base code (`proof/t2-at-base.txt`, exit 0) and after the fix; mutation M3 (return `null`) turns T2 red on exactly that label (`actual: { blocking: [ 'package.json' ], masked: [] }`) with T1 green. Variant "non-zero status, null": T2's second labelled assertion; mutation M2 (`r.status === 0 && ` removed, the error alone decides) turns T2 red with T1 green. Each variant is proven by a run, none only by reading | pass |
| AC-3 | No other behaviour of `release-merge.mjs` changes | `git diff origin/main --numstat -- plugins/openspec/hooks/release-merge.mjs` prints `2	2`: the comment line and the return line of `show`, read in the diff. `git diff origin/main --name-only -- plugins scripts docs .claude-plugin` lists exactly `plugins/openspec/hooks/release-merge.mjs` and `plugins/openspec/hooks/release-merge.test.mjs` (the test file is `29	0`, additions only). The read of `mergeTexts` keeps `r.status === 0 ? r.stdout : null` (`grep -c` prints 1). The whole `release-merge.mjs` dependents' tests (70 files, 4641 tests) pass in the own-files gate | pass |

### Red run, green run and mutations

Short command of the plan: `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^release-merge-show-error" plugins/openspec/hooks/release-merge.test.mjs`.

| Run | Result | File |
|---|---|---|
| T2 alone on the plan base code | pass: T2 passes, `1 files, 1 tests, 1 pass, 0 fail`, exit 0 | `proof/t2-at-base.txt` |
| Red before the fix | pass: red on the base as the plan expects; T1 is the one failed test, T2 passes, `2 tests, 1 pass, 1 fail`, exit 1 | `proof/red-before-fix.txt` |
| Green after the fix | pass: T1 and T2 pass, `2 tests, 2 pass, 0 fail`, exit 0 | `proof/green-after-fix.txt` |
| M1: `&& !r.error` removed | pass: red T1, T2 green, `2 tests, 1 pass, 1 fail` | `proof/mutations.txt` |
| M2: `r.status === 0 && ` removed | pass: red T2, T1 green, `2 tests, 1 pass, 1 fail` | `proof/mutations.txt` |
| M3: the return becomes `return null;` | pass: red T2 (label `status 0 with no error is the text`), T1 green, `2 tests, 1 pass, 1 fail` | `proof/mutations.txt` |

The mutation edits were made by the conducting session itself with the Edit tool and undone by editing the line back, not by the implementer and not by a git restore. The file's sha256 before M1 equals the one after the put-back: `eb9326df0b88ef4f8cfb069ac03b735804a76d50346a7140091fb3bfed91386e` (`proof/mutations.txt`). The working tree is clean at this commit.

## Defects

None found.
