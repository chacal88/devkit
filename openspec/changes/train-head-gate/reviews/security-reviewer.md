Verdict: approved
Commit: 47b3d4495dcb9ac04259701444f3a2c4bb707f2e

## Security audit — train-head-gate (round 2)

### Findings

### Scope of this round

Round 1 of this reviewer recorded no finding, so there is nothing to re-list. This round covers the branch's own work in `d3a50cfd..HEAD`: the fixes of `e5f56ffa`, the merge resolution and its tests in `9b979b26` (`git show --cc`), and the `openspec/` records. What `origin/main` brought is out of scope.

How the files were opened: the product changes were read as diffs (`e5f56ffa`, `git show --cc 9b979b26`, `origin/main...HEAD`), with `train-head.mjs` and the ADR `train-head-gate.md` read as files and the longer test and merge diffs read in part. The 123 changed files of the change folder were all opened by a sweep script for credential patterns, token and environment names and e-mail addresses; only some of them (summary, evidence, mutation notes, a few command files, design excerpts) were read as text. `release-merge.mjs` was opened for `ownRecords` only.

Triaged scope:
- High: `deliver-check.mjs` (the Gates-section reader, `ciTrainHeadApart` in the CI check), `train-head.mjs` (`numberedAt` now through `ownRecords`), the merge resolution in `change-loop.mjs` and the `ship-change` table, `openspec/config.yaml`.
- Medium: the `fix-train-head` brief and the `verify` row, the `pr-verifier.md` copies.
- Low: docs, ADRs, tests, `scripts/test-map.json`, change folder and proof files.

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config. No token, route, tenant or crypto surface is in the range.

Removed or loosened lines checked: `numberedAt` no longer runs its own `ls-tree` and uses `ownRecords` with `repoReader`, which calls git with an argument array and no shell. `trainHeadRow` now reads fewer rows (Gates sections outside fences), and `ciTrainHeadApart` only removes passing rows from the CI gate match, so both make the check stricter.

Discarded false positives:
- config (`ciTrainHeadApart` reads `devkit.delivery.train_head` from the pull request's own checkout, and a refused value is judged as no value): whoever can edit that file also writes `evidence.md` and can put an ordinary passing gate row there, so no boundary is crossed; the outcome without the key is the behaviour of the base.
- injection (`fix-train-head` brief and the `verify` prompt suffix carry the declared command, base and conflicting paths into an agent prompt): the values come from the checkout's config, the repository's refs and the join's JSON recorded by the verifier, the same trust as the code the step already runs.
- injection (the fixer reads `proof/train-head.txt`, the output of tests run on the base joined with the branch): both inputs are repository code that already runs on this machine; no outside input reaches the file in this diff.
- injection (slug in the `RegExp` of `ownRecords`): it is escaped with `escapeRe` and comes from a committed file name.
- exposure (committed `proof/` outputs and command lines with absolute local paths and a local config folder name): the sweep found no credential pattern; the token names that appear are test titles; the one e-mail address is the commit trailer's no-reply address. Local paths are not a credential or permission-bearing data.
- config (`--allowedTools` with `Bash(node:*)` and `Bash(env:*)` in the recorded real-run commands): proof text of runs made in scratch projects, not shipped configuration.

No test was run: no security claim depended on a run, and no file outside `openspec/` changed since `9b979b26`, which the caller's gate results cover. Besides the answer file, two helper files of the sweep were written in the session's scratch folder (`review-r2/sweep.py`, `review-r2/sec-files.txt`); nothing was written to the worktree.

Result of the filter: zero exploitable true positives.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
