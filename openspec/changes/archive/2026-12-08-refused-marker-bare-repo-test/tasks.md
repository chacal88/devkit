<!-- devkit-stage tasks result=passed attempt=1 commit=e327624466b03b8629d8072522a7795dede1358f -->
# Tasks

Change: `refused-marker-bare-repo-test` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `e3276244` on `main` `39107512` (train 96). Script: `devkit-lite` (no
`design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed below. Edited: `plugins/openspec/hooks/deliver-check.mjs` (`refusedCommits` and its comment) and
`plugins/openspec/hooks/refused-commit.test.mjs` (two tests). Not edited: `scripts/test-map.json`, every
other hook, test file, fixture, agent, skill, document, ADR and `openspec/specs/`. No task bumps a version,
edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034).
After the plan approval this file is not edited (but for the base-merge corrections task 1.1 names); a
task's done state is its row in `evidence.md`.

**How every test run is made (this machine).** Through `node scripts/test-suite.mjs`, never bare
`node --test`, as a background command of the tool, never with a shell `&`; with `TMPDIR=/var/tmp` and at
most `--concurrency=3`; no run while a train's whole suite runs on the machine (redo a run it overlapped).
The `openspec` CLI is the one of the Node 26 install, first on `PATH`. A gate command below is written
without the `env` prefix or the concurrency flag; the `evidence.md` row names them in its result column.
Each run's output is saved, as printed, under `openspec/changes/refused-marker-bare-repo-test/proof/`,
with every home path redacted before the first commit. Scratch files go to the session's scratchpad, never
into the tree.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.4, 1.5, 2.2 |
| AC-2 | 1.2, 1.3, 1.5, 2.2 |
| AC-3 | 1.3, 1.5, 2.1, 2.2 |

## The how

**H-1 The decisions this restores.** ADR 0048 decision 1: "The git common directory is shared by every
worktree of the clone, so the loop reads the marker whatever worktree the agent ran in, and nothing under
it is committed." ADR 0048 decision 2: "A function `refusedCommits` in `deliver-check.mjs` reads the
markers; while one names a commit that is not yet on a remote and is reachable from the HEAD of the branch
the loop judges, the next step is the existing `blocked` [...]. The reading goes through the hooks' git
seam (ADR 0041) and imports nothing outside the three files consumer CI downloads." ADR 0055 decision 3:
"`refusedCommits` reads the common directory's folder and `<root>/.claude/devkit-refused`, with the same
judgement [...] and the same `{ sha, lines }` result". The change sits on the side of those sentences: the
common directory is the first place, read whether or not a working tree exists, and the working-tree
folder is the fallback, read only where there is one. Nothing decided there changes; no ADR is amended.

**H-2 The split (`plugins/openspec/hooks/deliver-check.mjs`, `refusedCommits`, line ~377).** The three
lines that declare `common` and `toplevel`, make the shared call and return on either missing become:

```js
  let common = '';
  try { common = git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir']).trim(); } catch { /* not a repository */ }
  if (!common) return [];
  let toplevel = '';
  try { toplevel = git(root, ['rev-parse', '--path-format=absolute', '--show-toplevel']).trim(); } catch { /* a bare repository: no working tree */ }
```

and the fallback line reads the working-tree folder only when `toplevel` is set:
`if (toplevel) for (const [sha, path] of refusalMarkers(join(toplevel, '.claude', REFUSED_DIR))) if (!markers.has(sha)) markers.set(sha, path);`.
The function comment gains one sentence at its end: "A bare repository has no working tree: its common
directory's folder is read alone." Nothing else in the function moves: the throw of `refusalMarkers`, the
tips, the remote tips, `linesOf` and the result are as they are.

**H-3 The tests (`plugins/openspec/hooks/refused-commit.test.mjs`).** After `refused-marker-unwritable T8`
(before the `agentCommand` helper), under the comment
`// Invariant (refused-marker-bare-repo-test AC-1, AC-2): the common directory's marker holds with or without a working tree; outside a repository nothing holds.`,
using only names the file already imports (`tmpFolder`, `git`, `gitRepo`, `commit`, `mark`, `LINES`, `D`):

| Test | Body and asserts (AC) | Base | After H-2 |
|---|---|---|---|
| `refused-marker-bare-repo-test T1 a bare repository keeps the common directory marker of an unpushed commit, with its lines` | `work = gitRepo()`; `sha = commit(work, 'one')`; `bare = tmpFolder('devkit-refused-bare-')`; `git(bare, 'init', '-q', '--bare', '-b', 'main')`; `git(work, 'push', '-q', bare, 'HEAD:refs/heads/main')`; `assert.throws(() => git(bare, 'rev-parse', '--show-toplevel'))` (the case is a bare repository on either git); `mark(bare, sha)`; `assert.deepEqual(D.refusedCommits(bare), [{ sha, lines: LINES }])` (AC-1) | red: `[]` | green |
| `refused-marker-bare-repo-test T2 a folder that is no repository gives no refused commit` | `folder = tmpFolder('devkit-refused-no-repo-')`; `assert.throws(() => git(folder, 'rev-parse', '--git-common-dir'))` (the temp folder sits in no repository); `assert.deepEqual(D.refusedCommits(folder), [])` (AC-2) | green | green |

The bare repository has no `refs/remotes`, so both commits of `HEAD` are unpushed and only the marked one is
listed. The fake git (ADR 0041) refuses `--show-toplevel` in a bare repository (`scripts/git-fake.mjs`,
the `rev-parse` command) and fails the whole call, as real git does (the requirements' hand check), so T1 is
red on both gits against the shared call.

**H-4 The red runs.** (a) At the base: with T1 and T2 written and `deliver-check.mjs` untouched,
`node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` fails T1 alone (`[]` against
the one-entry list), every other test of the file passing; saved as `proof/red-at-base.txt`, its row
`pass: red on the base as the plan expects` with the measured counts. (b) After the fix, a scratch edit:
the three lines of H-2 are put back to the base's single call (`git show origin/main:plugins/openspec/hooks/deliver-check.mjs`
gives them), the same file run fails T1 alone on the fake git and again with `DEVKIT_SUITE_GIT=real`
(`proof/red-shared-call.txt`, `proof/red-shared-call-real.txt`), then the fix is restored by re-applying
H-2 by hand, never by a destructive Git command. Both rows read `pass: red against the shared call as the
plan expects`.

**H-5 Greps and the map.** At the plan base: `refusedCommits(` is called by `deliver-check.mjs:3797` and by
`refused-commit.test.mjs` only, every test call on a repository with a working tree (no call on a folder
outside a repository, so T2 is new). The literal `'--git-common-dir', '--show-toplevel'` is in
`deliver-check.mjs:380` alone; `refused-commit.test.mjs:232` pins `--path-format=absolute --git-common-dir`
and `--show-toplevel` in the commit agent's text, `git-seam.test.mjs:501` pins `run-file.mjs`'s call: neither
reads this reader, so neither changes. `scripts/test-map.json` needs no edit: no file is added or moved,
`deliver-check.mjs` is a key of `files` and `direct`, and `refused-commit.test.mjs` is in both of its lists.

**H-6 The overlap.** `refused-commit-auto-merge-on` (in flight) edits `deliver-check.mjs` and this test file.
Implementation starts only after the coordinator's `GO`, with a merge of `origin/main` first. If that merge
moved `refusedCommits`, the anchor test `refused-marker-unwritable T8` or the helpers H-3 uses, the merge
commit corrects the line numbers and names in `proposal.md` and this file (CLAUDE.md, the base-merge
rules), and the red run (a) is made on the merged base.

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The in-flight sibling lands first and conflicts in the test file | MEDIUM × LOW | `GO` first, merge `origin/main` before task 1.2 (H-6) |
| The fake and real git differ on a bare repository | LOW × MEDIUM | T1 asserts the `--show-toplevel` failure itself; task 1.3 and run (b) of H-4 run the file on real git |
| `TMPDIR` lies inside a repository, so T2 judges one | LOW × LOW | T2 asserts the folder is no repository before it asserts `[]` |

## 1. The bare repository case

- [x] 1.1 After the coordinator's `GO`, merge `origin/main` into the branch (H-6); check: `git merge-base --is-ancestor origin/main HEAD` exits 0, and any H-6 correction is in the merge commit.
- [x] 1.2 Add T1 and T2 to `plugins/openspec/hooks/refused-commit.test.mjs` (H-3) and make red run (a) of H-4 (AC-1, AC-2); check: `proof/red-at-base.txt` shows T1 failing alone, its row in `evidence.md`.
- [x] 1.3 Split the call in `plugins/openspec/hooks/deliver-check.mjs#refusedCommits` (H-2; AC-1, AC-2, AC-3); check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` passes every test, and again with `DEVKIT_SUITE_GIT=real`, saved as `proof/refused-commit-green.txt` and `proof/refused-commit-green-real.txt`, one row each.
- [x] 1.4 Make red run (b) of H-4 and restore the fix (AC-1); check: both red files show T1 failing alone, and `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` shows the H-2 lines only.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2, AC-3); each part its own `pass` row in `evidence.md`, the selective one with its `selected` lines and `suite:` line saved under `proof/`.

## 2. Validation

- [x] 2.1 Record the scope (AC-3); check: `git diff --name-only origin/main` lists only `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/refused-commit.test.mjs` and files under `openspec/changes/refused-marker-bare-repo-test/`, its output in an `evidence.md` row.
- [x] 2.2 Gate (the evidence gate): `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate refused-marker-bare-repo-test --type change --strict` (AC-1, AC-2, AC-3); each part its own `pass` row in `evidence.md`, the selective one with its `selected` lines and `suite:` line saved under `proof/`.

## Workflow follow-up

- No real run of a stage agent: the change alters no agent text, and no plan rule reacts to an agent's
  failure (CLAUDE.md's real-run rules do not apply).
- Archive the change after the review bench approves and the train merges it.
