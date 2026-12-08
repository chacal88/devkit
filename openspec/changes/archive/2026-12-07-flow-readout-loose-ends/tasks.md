<!-- devkit-stage tasks result=passed attempt=1 commit=90d84b85ea9761b44b499345a6100fe1ad84edad -->
# Tasks

Change: `flow-readout-loose-ends` · Script: `devkit-lite` (no `design.md`) · Plan base: `origin/main` 9d6ed0cc.

Edited: `plugins/openspec/hooks/flow-check.test.mjs` only (one added case, one comment line). Not edited:
`plugins/openspec/hooks/flow-check.mjs`, `scripts/test-map.json` (no test file is added or moved, and
`flow-check.test.mjs` is a suite file listed under `slow`, so it selects itself), any pack manifest.

Run every suite command as a background command of the tool, never with a shell `&`, with `env TMPDIR=/var/tmp/devkit-suite`
in front, and never while `/var/tmp/devkit-suite/whole-suite.lock` exists (check it again after the run). Save each gate's output
under `openspec/changes/flow-readout-loose-ends/proof/` with `uptime`, extracted lines only, home paths redacted.

Pins searched before the plan (CLAUDE.md: name the tests that pin a text before changing it): `T1 to T8` occurs once in
`scripts/` and `plugins/`, at the comment of `plugins/openspec/hooks/flow-check.test.mjs` itself; no file of `scripts/` or
`plugins/` reads `flow-check.test.mjs` as text (its two other mentions, in `change-state-stages.test.mjs` and
`panel-capture-fixtures.mjs`, are comments); no checker of `scripts/` matches `Invariant (`. So no other test changes with 1.3.

Test table (each variant of each criterion and its proof):

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | head not pushed: reads `['delivery', 'not-pushed']` and asks no `pulls/<n>/files` | the new case `flow-check delivery train: a conducted change whose head is not pushed reads not-pushed and asks for no file list`, which asserts both variants of AC-1 | 1.1, 1.4, 2.1 |
| AC-1 | head pushed (control): not `not-pushed`, asks for the file list | the same case, its second half | 1.1, 1.4, 2.1 |
| AC-2 | mutation: `openspecOnly?.(pr)` moved before the `not-pushed` return | the same case run alone on the mutated `flow-check.mjs` fails; red output recorded in `evidence.md` | 1.2 |
| AC-3 | ids gone, sentence kept | `grep -c 'T1 to T8' plugins/openspec/hooks/flow-check.test.mjs` prints `0`, and the line reads `// Invariant: a pull request is openspec/-only exactly when the project has a train, ...` | 1.3 |
| AC-4 | `flow-check.mjs` not in the diff | `git diff --name-only origin/main -- plugins/openspec/hooks/flow-check.mjs` prints nothing | 2.2 |
| AC-4 | existing cases unedited and green | `git diff origin/main -- plugins/openspec/hooks/flow-check.test.mjs` removes only the one comment line of 1.3; gates 1.4 and 2.1 pass | 1.4, 2.1, 2.2 |

## 1. The case and the comment

- [x] 1.1 In `plugins/openspec/hooks/flow-check.test.mjs`, after the case `flow-check delivery train: in a conducted run an empty or unreadable file list keeps the train readout` and before `flow-check delivery train: a draft with auto-merge on reads disable-auto-merge first`, add the case `flow-check delivery train: a conducted change whose head is not pushed reads not-pushed and asks for no file list`. It calls `realGit(t)`, builds `{ p, wt, short } = trainChange()`, runs `conduct(p.t.main)`, makes a local empty commit in `wt` with no push, and reads `short({ gh })` through a wrapper over `makeGh(wt, p.env)` that records every call. It asserts `['delivery', 'not-pushed']` as the first two fields and no `api` call whose path matches `/\/pulls\/\d+\/files$/`. It then pushes the branch to `origin`, clears the record and asserts the readout's second field is not `not-pushed` and at least one such files call was recorded. Above it, a comment naming the invariant (the readout asks for a pull request's file list only when the walk reaches the train rows; a head not pushed reads `not-pushed` first), the layer (`flow-check.mjs#readDelivery` through `collectFlow` and `computeFlow`, on real git and the simulated GitHub) and the suite (`flow-check.test.mjs`). Check: `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='head is not pushed' plugins/openspec/hooks/flow-check.test.mjs` passes with one test run. Covers AC-1.
- [x] 1.2 Red by mutation (the behaviour exists, so the case is proven red on a mutated product): in `readDelivery` of `plugins/openspec/hooks/flow-check.mjs`, add `const only = train ? openspecOnly?.(pr) : false;` just before the line `if (pr.headRefOid !== head) return next('delivery', 'not-pushed', ...)` and make the boarding line read `train && !only ? train(pr.headRefOid) : null`. Run the command of 1.1: it fails on the case's `no file list was asked for` assertion. Undo the mutation; `git diff origin/main -- plugins/openspec/hooks/flow-check.mjs` prints nothing and the command of 1.1 passes again. Record in `evidence.md` the mutation as a diff, the failing assertion line and the passing run after the undo. Covers AC-2.
- [x] 1.3 In the same file, the comment line above the first `flow-check openspec-only predicate` case reads `// Invariant: a pull request is openspec/-only exactly when the project has a train, the run is conducted, the pull request is open`; only `(T1 to T8)` and the space before it go, the continuation line stays. Check: `grep -c 'T1 to T8' plugins/openspec/hooks/flow-check.test.mjs` prints `0`. Covers AC-3.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct` green (it selects `plugins/openspec/hooks/flow-check.test.mjs`); its `selected` lines and `suite:` line are their own `pass` row of `evidence.md`. Covers AC-1, AC-3, AC-4.

## 2. Validation

- [x] 2.1 Gate: `node scripts/test-suite.mjs --own-files` green after the last merge of the base (the evidence gate); its `selected` lines and `suite:` line are their own `pass` row of `evidence.md`. Covers AC-1, AC-4.
- [x] 2.2 No behaviour change: `git diff --name-only origin/main -- plugins/openspec/hooks/flow-check.mjs scripts/test-map.json` prints nothing, and `git diff origin/main -- plugins/openspec/hooks/flow-check.test.mjs` shows only the added case and its comment plus the one comment line of 1.3 (no line of an existing case removed). Both outputs in `evidence.md`. Covers AC-4.
- [x] 2.3 `openspec validate flow-readout-loose-ends --type change --strict` passes and `python3 scripts/check.py` exits 0.
