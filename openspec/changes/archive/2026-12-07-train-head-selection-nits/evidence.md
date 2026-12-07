<!-- devkit-stage evidence result=passed attempt=1 commit=32e34fc094d43f21322ad12cae4ea7ad2b23db90 -->
Commit: 32e34fc094d43f21322ad12cae4ea7ad2b23db90

# Evidence

Change: `train-head-selection-nits`. The plan was approved by the coordinator under the owner's delegation of plan approvals (not typed by the owner; `devkit-lite` has no plan-approval step to record it in). The merge of `origin/main` (2567ba5b, train-head-step-nits) split three `delivery-train-*` tests out; the map key, `requirements.md`, `proposal.md` and `tasks.md` follow it in the same commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 4.1 | `node scripts/test-suite.mjs --own-files --direct` (before the base merge) | pass: 11 selected files, `suite: 11 files, 796 tests, 796 pass, 0 fail, 316.9s, concurrency 3`; `selected` lines in `proof/phase-gate-direct.txt` |
| 4.2 | `node scripts/test-suite.mjs --own-files` (after the base merge) | pass: 14 selected files (the seven `delivery-train-*`, git-seam, guard, test-map-skills, test-suite, test-tmp, train-head-gate, train-head); `suite: 14 files, 816 tests, 816 pass, 0 fail, 206.7s, concurrency 3`; `selected` lines in `proof/evidence-gate-own-files.txt` |
| 4.2 | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/test-suite.test.mjs` | pass: real git, `suite: 2 files, 187 tests, 187 pass, 0 fail, 36.3s, concurrency 3`; `proof/real-git-two-files.txt` |
| 4.2 | `python3 scripts/check.py`; `openspec validate train-head-selection-nits --type change --strict`; `python3 scripts/gen-catalog.py --check` | pass: `all checks passed`; `Change 'train-head-selection-nits' is valid`; catalog check printed no error |
| review fix r1 | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | pass: real git, H3 now also compares each merge's message and second parent with `joinHead`'s (review finding F1); output and `suite:` line in `proof/review-fix-r1-real-git.txt` |
| review fix r1 | `node scripts/test-suite.mjs --own-files` at 32e34fc0, after the H3 fix fda62cbc | pass: 14 selected files; `suite: 14 files, 816 tests, 816 pass, 0 fail, 192.3s, concurrency 3`; `selected` lines in `proof/evidence-gate-own-files-at-fda62cb.txt` |

Each proof file starts with the `uptime` line of its run (load under 8, no `whole-suite.lock`).

### Acceptance criteria

| Id | What was observed | Result |
|---|---|---|
| AC-1 | `files["plugins/openspec/hooks/train-head.mjs"]` of `scripts/test-map.json` now lists the seven `delivery-train-*` tests; the evidence gate's `selected` lines name each one "by plugins/openspec/hooks/train-head.mjs" | pass |
| AC-2 | case `train-head-selection-nits T-2` of `test-suite.test.mjs`: red before the map edit, red again after the base merge until the three new files were added, green after; it pins `release-merge.mjs` ⊇ `train-head.test.mjs` and `train-head.mjs` ⊇ `train-loop.mjs` | pass |
| AC-3 | H3 of `train-head.test.mjs` departs two changes on real git, compares the build's tree (`<branch>~1^{tree}`) with `joinHead`'s of the same list and checks the registered worktrees and `noScratch`; it reads no source text; green on real git (row 3) | pass |
| AC-4 | `joinPaths` exported from `train-head.mjs`, called by `classifyJoin` and by `pathsDetail` of `train-loop.mjs`; case `T-4` pins product, release-only and empty input | pass |
| AC-5 | the existing `train-head`, `train-head-gate` and `delivery-train-*` cases passed unedited in the gates above | pass |
