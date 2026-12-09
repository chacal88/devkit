<!-- devkit-stage evidence result=passed attempt=1 commit=1be046120e46391eb8670903a7590c717361a41e -->
Commit: 1be046120e46391eb8670903a7590c717361a41e

# Evidence

Runs recorded here were done earlier by the conductor under the machine slot; their extracted output is under `proof/`. The non-test checks (`python3 scripts/check.py`, `openspec validate`, the numstat) were run at this commit by the verifier. Tasks 2.1 and 2.2 ran after the last merge of the base (nothing new to merge).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: ran with `--own-files --direct`; selected lines and suite line in `proof/gate-direct.txt`: 7 files selected (git-seam, guard, stage-models-spend, test-suite, test-tmp, train-head-gate, unnumbered-adr-citations, all under `plugins/openspec/hooks/`); `suite: 7 files, 610 tests, 610 pass, 0 fail, 76.7s, concurrency 10` |
| 1.5 | `python3 scripts/check.py` | pass: exit 0, `all checks passed` (run at this commit) |
| 2.1 | `node scripts/test-suite.mjs --own-files` | pass: ran on origin/main 3784d582 (nothing new to merge); `proof/gate-evidence.txt` holds its 68 `selected` lines and `suite: 68 files, 4936 tests, 4936 pass, 0 fail, 538.6s, concurrency 10`, then `exit 0` |
| 2.2 | `python3 scripts/check.py` | pass: exit 0, `all checks passed` (run after the evidence gate, and again by the verifier at this commit) |
| 2.3 | `env TMPDIR=/var/tmp/devkit-suite GITHUB_HEAD_REF=guard-no-active-change-sibling-worktree node --test --test-name-pattern='^guard-no-active-change-sibling-worktree' plugins/openspec/hooks/guard.test.mjs` | pass: `proof/ci-env.txt`: tests 19, pass 19, fail 0 |
| 2.4 | `git diff --numstat origin/main -- plugins/openspec/hooks/guard.test.mjs` | pass: `116	0	plugins/openspec/hooks/guard.test.mjs` (116 added, 0 deleted) |
| 2.5 | `openspec validate guard-no-active-change-sibling-worktree --type change --strict` | pass: `Change 'guard-no-active-change-sibling-worktree' is valid`, exit 0 |

### Other runs

| Run | Proof | Result |
| --- | --- | --- |
| New cases before the code (task 1.1) | `proof/red.txt` | tests 19, pass 9, fail 10: the 8 AC-1 cases and the 2 AC-4 cases (predicate not exported) red, the AC-2 and AC-3 allowed cases pass |
| Whole `plugins/openspec/hooks/guard.test.mjs` after the code (task 1.2) | `proof/green-guard-file.txt` | tests 310, pass 310, fail 0 |
| Mutation A: `return null;` first in `siblingApprovalViolation` (task 1.3) | `proof/mutation-a.txt` | 19 tests, 10 pass, 9 fail: the 8 AC-1 cases and `AC-4 ... is exported and refuses code`. The plan said 8; the AC-4 `refuses code` case also goes red, so 9 |
| Mutation B: delete the `isDecisionRecord` exemption | `proof/mutation-b.txt` | 19 tests, 18 pass, 1 fail: `AC-3 allowed: the adr-author's record` |
| Mutation C: delete the `c.kind` condition | `proof/mutation-c.txt` | 19 tests, 17 pass, 2 fail: `AC-3 allowed: planning paths` and `AC-4 ... returns null for a path outside code` |
| Mutation D: invert the `liteApprovalViolation` result in the predicate | `proof/mutation-d.txt` | 19 tests, 7 pass, 12 fail: the 8 AC-1 cases, `AC-2 allowed after approval`, `AC-3 allowed: a devkit sibling`, `AC-3 allowed: a sibling on flow 2`, `AC-4 ... is exported and refuses code` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | In a checkout with no active change folder, a sibling worktree's unapproved flow-3 change refuses a write to product code and to a test file (Edit/Write hook, shell redirect, patch target) | `proof/red.txt`: the 8 AC-1 cases fail before the code. `proof/green-guard-file.txt`: all 310 pass after it. `proof/ci-env.txt`: 19/19 under CI's branch variable. `proof/gate-direct.txt`: 610/610 | pass |
| AC-2 | After `record-approval` in the sibling, the same writes are allowed | `AC-2 allowed after approval` passes in `proof/green-guard-file.txt` and `proof/ci-env.txt`; it goes red under mutation D (`proof/mutation-d.txt`) | pass |
| AC-3 | The write stays allowed with no sibling, a `devkit` sibling, a sibling with no change, a flow 1 or 2 sibling, and for `openspec/` and `.claude/` paths | the AC-3 allowed cases pass in `proof/red.txt` (before the code, as expected for allow cases) and after it in `proof/green-guard-file.txt` and `proof/ci-env.txt`; the decision-record and planning-paths cases go red under mutations B and C, the devkit and flow-2 cases under D | pass |
| AC-4 | The existing cases of `guard.test.mjs` pass unedited; the predicate the production paths call is the one exported for the tests | task 2.4 row: 116 added, 0 deleted; `proof/green-guard-file.txt`: 310/310; the two AC-4 cases fail in `proof/red.txt` before the export and pass after. The export is the one the production paths call: proven by reading only, and each production call is exercised by the AC-1 Edit/Write, redirect and patch cases, which go red under mutation A | pass |
| AC-5 | Each condition goes red under a scratch mutation | `proof/mutation-a.txt` to `proof/mutation-d.txt`, see Other runs: A (predicate null) 9 red, B 1 red, C 2 red, D (approval read inverted) 12 red | pass |
