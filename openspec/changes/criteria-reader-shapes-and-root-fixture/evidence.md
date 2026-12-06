<!-- devkit-stage evidence result=passed attempt=1 commit=84d75f787496a2d36bfebc73c99dc5179c66145c -->
Commit: 84d75f787496a2d36bfebc73c99dc5179c66145c

# Evidence

Change: `criteria-reader-shapes-and-root-fixture` · Date: 2026-12-06. Base: `a2dc26d0` (`git merge-base origin/main HEAD`,
equal to the local `origin/main`; no fetch was made).

## Verification

The test runs below were made by the implementer and the conducting session; the verification read their proof files
and ran no suite or test file. At `84d75f78` it re-ran `python3 scripts/check.py` (exit 0, `all checks passed`), read
`git diff a2dc26d0 HEAD -- plugins/` and checked:

- Outside `openspec/changes/criteria-reader-shapes-and-root-fixture/`, the branch changes only
  `plugins/openspec/hooks/deliver-check-items.test.mjs` (one import name, one new test) and
  `plugins/openspec/hooks/roadmap-named.test.mjs` (the `chmodSync` import replaced by `unlinkSync`, the fixture and
  its `realGit(t)` comment). `git diff --quiet a2dc26d0 HEAD -- plugins/openspec/hooks/deliver-check.mjs` exits 0.
- `grep -c chmodSync plugins/openspec/hooks/roadmap-named.test.mjs` prints `0`.
- The proof files record no head. Their file times (07:50 to 07:58:33) fall before the commit `84d75f78` (07:58:42),
  the only commit after the plan's base merge `c2f3c0cc`; the tree was clean at verification.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate (task 1.6) | `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files` | pass: exit 0, run with `--concurrency=3` (the conducting session's report; the `suite:` line reads concurrency 3); `selected plugins/openspec/hooks/deliver-check-items.test.mjs by plugins/openspec/hooks/deliver-check-items.test.mjs`; `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/deliver-check-items.test.mjs, plugins/openspec/hooks/roadmap-named.test.mjs`; `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/deliver-check-items.test.mjs, plugins/openspec/hooks/roadmap-named.test.mjs`; `selected plugins/openspec/hooks/roadmap-named.test.mjs by plugins/openspec/hooks/roadmap-named.test.mjs`; `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/deliver-check-items.test.mjs, plugins/openspec/hooks/roadmap-named.test.mjs`; `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/deliver-check-items.test.mjs, plugins/openspec/hooks/roadmap-named.test.mjs`; all six files `pass`; `suite: 6 files, 819 tests, 819 pass, 0 fail, 297.3s, concurrency 3`. Proof: `proof/gate-own-files.txt` |
| check (task 1.6) | `python3 scripts/check.py` | pass: exit 0, `all checks passed` (end of `proof/gate-own-files.txt`); re-run by the verification at `84d75f78`: exit 0, `all checks passed`. It is also a part of `devkit.delivery.train` on `origin/main` |

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | A test in `deliver-check-items.test.mjs` shows `criteriaIds` ignoring a numbered item (`1. AC-3: x`), an indented item (`  - AC-4: y`) and a table row (`\| AC-5 \| x \|`) outside any fence, and still reading a real item | New test `item 4: criteriaIds reads no id from a numbered item, an indented item or a table row outside any fence`: each of the three shapes asserted on its own to give `[]`, `- AC-1: real` gives `['AC-1']`, and the four lines together give `['AC-1']`. Run alone by name: 1 test, 1 pass, 0 fail (`proof/task-1.1-criteria-ids-test.txt`). Three mutations of the reader's pattern, each failing the new test with exit 1: (a) leading indentation allowed, `actual: [ 'AC-4' ]`; (b) numbered items allowed, `actual: [ 'AC-3' ]`; (c) a `\|` lead allowed, `actual: [ 'AC-5' ]` (`proof/mutation-criteria-ids.txt`). `deliver-check.mjs` is unchanged at `84d75f78` against the base. The file passes in the evidence gate (`proof/gate-own-files.txt`) | pass |
| AC-2 | The unreadable-action test of `roadmap-named.test.mjs` makes its action unreadable in a way that also holds for a root runner (the same assertions pass as root and as a normal user) | The fixture replaces `chmod 000` by a directory named `.openspec.yaml`; the four assertions are unchanged. As uid 1000: the test passes on real git (`proof/task-1.3-directory-fixture-real-git.txt`) and on the fake git with its `realGit(t)` line removed for one run (`proof/fake-git-probe.txt`). Mutation dropping the `mkdirSync` line: the test fails on the `Outside the roadmap` assertion (`actual: 'Blocked'`), exit 1 (`proof/mutation-root-fixture.txt`); with the line restored it passes, 1 of 1 (`proof/task-1.4-restored-run.txt`). As uid 0: `sudo -n` (interactive authentication required) and `unshare -r` (`uid_map` write not permitted) were refused, and `docker run` with `alpine` had no image; in `node:22-alpine` with `git` added and the worktree mounted, `id -u: 0`, the base version of the test fails (`not ok 1`, 0 of 1) and the edited one passes (`ok 1`, 1 of 1) (`proof/root-run.txt`). That file also holds a `fatal: not a git repository: (null)` line before the runs and does not record how the base version was put in place | pass |

### Open items for the owner

- `proof/root-run.txt` does not name the commands of the two docker runs or how the base version of the test reached
  the container; the outcome lines (`id -u: 0`, base `not ok`, edited `ok`) are what it records.
- No UI, API or deploy surface is touched; no proof of those kinds applies.
