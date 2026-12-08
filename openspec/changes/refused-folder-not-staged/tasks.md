<!-- devkit-stage tasks result=passed attempt=1 commit=8c90f4bb19f8261377add4cbc1c1b927ff44ec68 -->
# Tasks

Change: `refused-folder-not-staged` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, `specs/commit-attribution/spec.md`; ADR 0055
(`docs/adr/0055-refused-marker-unwritable.md`), decision 1). Plan base: the branch at `8c90f4bb`
(`origin/main` at `39107512`). Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

## Working rules

- Work only in this change's worktree, `$HOME/repos/devkit/.claude/worktrees/refused-folder-not-staged`,
  on branch `refused-folder-not-staged`, with absolute paths. The implementer makes no design choice:
  every name, text and test is fixed below; a case the plan does not settle stops the task and goes to
  the coordinator.
- Not edited: `plugins/core/agents/commit-and-pr.md` and its generated copies, `deliver-check.mjs`,
  `scripts/git-fake.mjs`, `scripts/test-map.json`, `.gitignore`, `openspec/config.yaml`, ADR 0055; in
  `guard.mjs` `GIT_RULES`, `gitViolation`, `testBranchViolation`, `commandSegments`, `gitOut`,
  `declareViolation`, the dispatch and every existing message.
- No test file is added, so `scripts/test-map.json` is not edited (its `direct` entry for `guard.mjs`
  already holds `guard.test.mjs`). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or
  numbers an ADR: `release.md` carries the release (ADR 0034).
- Tests go first: no line of `guard.mjs` changes before task 1.2's red run is saved. Every test run
  happens in the machine slot the coordinator grants.
- Every new test's name starts `refused-folder-not-staged T<n>`. Run every test file through
  `node scripts/test-suite.mjs`, never bare `node --test`, always with `env TMPDIR=/var/tmp/ds` before
  it and `--concurrency=3` after it (`mkdir -p /var/tmp/ds` first). Never run the whole suite.
- Run each gate as a background command of the tool, never with a shell `&`, with no other suite
  running on the machine. Save its output, as printed, under
  `openspec/changes/refused-folder-not-staged/proof/`. Each selective gate part is its own `pass` row
  of `evidence.md`, its summary copying the run's `selected` lines and its `suite:` line (or naming the
  `proof/` file that holds them); a run that selected nothing reads
  `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `staged-marker-refused` | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-2 | `unstaged-marker-allowed` | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-3 | `opt-out-allowed` | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-4 | `bypass-allowed` | 1.2, 1.3, 1.9, 2.2, 2.9 |
| AC-5 | `unreadable-allowed` | 1.2, 1.3, 1.4, 1.9, 2.2, 2.9 |
| AC-6 | `reason-names-path` | 1.2, 1.3, 1.4, 1.5, 1.9, 2.9 |

## The how

**H-1 The predicate** (`plugins/openspec/hooks/guard.mjs`), the only product code. Placed right after
`testBranchViolation`, with this comment and this code:

```js
// A refusal marker of the working tree (ADR 0055 decision 1: "It never stages that file") is never committed: a `git commit`
// whose index holds a path under `.claude/devkit-refused/` is refused, naming each one. The index is read in the commit's own
// directory (a `cd`, a `-C`), in an opted-in project; anything the rule cannot read (no git, no directory, a failing diff) is allowed.
export const REFUSED_MARKERS = '.claude/devkit-refused/';
export function stagedMarkerViolation(cmd, cwd) {
  for (const { text, dir } of commandSegments(cmd, cwd)) {
    const m = /^(?:\w+=\S*\s+)*git\s+((?:-[Cc]\s+\S+\s+)*)commit(?:\s|$)/.exec(text);
    if (!m) continue;
    let at = dir ?? process.cwd();
    for (const c of m[1].matchAll(/-C\s+(\S+)/g)) at = resolve(at, c[1].replace(/^~(?=\/|$)/, homedir()));
    const root = findRoot(at);
    if (!root || !optedIn(root)) continue;
    const staged = gitOut(at, ['diff', '--cached', '--name-only']).split('\n').filter((p) => p.startsWith(REFUSED_MARKERS));
    if (staged.length) return `a refusal marker is staged: ${staged.join(', ')}; a path under ${REFUSED_MARKERS} is never committed (ADR 0055): unstage it with git restore --staged -- <path>`;
  }
  return null;
}
```

- `gitOut` goes through the git seam (`execGit`, ADR 0041) and gives `''` on any failure, so a failing
  `git diff` names no path. `git diff --cached --name-only` prints paths relative to the toplevel
  whatever the directory, so a commit run from a subfolder is judged the same. `commit(?:\s|$)` keeps
  `git commit-tree` and `git commit-graph` out. Every flag of the commit (`-a`, `--amend`, a pathspec)
  is judged by the same index.

**H-2 The call and the comment** (`guard.mjs`).

- In `guardBash`, the line
  `const why = sessionRoot && optedIn(sessionRoot) ? gitViolation(cmd) ?? testBranchViolation(cmd, input.cwd) : null;`
  becomes
  `const why = sessionRoot && optedIn(sessionRoot) ? gitViolation(cmd) ?? testBranchViolation(cmd, input.cwd) ?? stagedMarkerViolation(cmd, input.cwd) : null;`.
  The refusal is printed by the existing next line, so the hook's whole stderr is
  `devkit guard: blocked: <reason>. If you really need it, ask the user to run it.` and its exit 2.
- The head comment's item 3 line

  ```js
  // 3. Destructive git is refused, and so is `node ... change-loop.mjs declare` run by a subagent:
  ```

  becomes

  ```js
  // 3. Destructive git is refused, a `git commit` holding a path under .claude/devkit-refused/ too (ADR 0055), and so is `node ... change-loop.mjs declare` run by a subagent:
  ```

- `DEVKIT_BYPASS=1` needs no code: the dispatch exits 0 before `guardBash` (pinned by T4).

**H-3 The documents.**

- `plugins/openspec/README.md`, the `| Any Bash command |` row: ``, `gh pr merge --admin`. Text inside``
  becomes ``, `gh pr merge --admin`, and a `git commit` while a path under `.claude/devkit-refused/` is staged. Text inside``.
- `docs/openspec-flow.md`, the `| No destructive git |` row: ``, `add -A` / `add .`, or `gh pr merge --admin` |``
  becomes ``, `add -A` / `add .`, `gh pr merge --admin`, or a `git commit` while a path under `.claude/devkit-refused/` is staged (ADR 0055) |``.
- Grep at the plan base (`grep -rn` of the test files and `scripts/check.py` for `pr merge --admin`,
  `Any Bash command`, `No destructive git`, `Destructive git is refused`, `If you really need it`):
  no test asserts either row or the head comment; `delivery-models-rows.test.mjs` asserts only the
  `If you really need it, ask the user to run it.` suffix, which does not change. No existing test is
  edited.

**H-4 The tests**, all in `plugins/openspec/hooks/guard.test.mjs`, placed right after the test
`bypass only from the hook process env` (invariant: a commit never takes a refusal marker the index
holds, in an opted-in project, and nothing else is refused by this rule; layer: the guard's `bash`
hook, spawned as its own process by the file's `bash` helper; suite: this file). Fixtures: the file's
own `bash`, `project` and the imported `gitRepo`, `put`, `gitIn`, plus, beside the tests:

```js
const MARKER = `.claude/devkit-refused/${'a'.repeat(40)}`;
const MARKER2 = `.claude/devkit-refused/${'b'.repeat(40)}`;
// An opted-in (by default) committed repository with a marker and a file in its tree, `staged` added to the index.
function markerRepo({ config = 'schema: devkit-lite\n', staged = [MARKER, 'a.txt'] } = {}) {
  const root = gitRepo({ config });
  put(root, { [MARKER]: 'Co-Authored-By: x\n', [MARKER2]: 'Co-Authored-By: y\n', 'a.txt': 'a\n' });
  gitIn(root, 'add', ...staged);
  return root;
}
```

| Test | What it holds | AC | Before H-1/H-2 |
|---|---|---|---|
| T1 | with `MARKER` and `a.txt` staged, exit 2 and stderr holding `MARKER` for: `git commit -m x` from the root; `git commit -m x` from `<root>/openspec`; `git add a.txt && git commit -q -m x` from the root; `cd <root> && git commit -m x` and `git -C <root> commit -m x`, both from a second clean opted-in `gitRepo()`. Same repository, exit 0 for `git status`, `git commit-graph write` and `git log -1` | AC-1 | red |
| T2 | with only `a.txt` staged and `MARKER` untracked in the tree: `git commit -m x` exits 0 with empty stderr | AC-2 | green |
| T3 | `MARKER` and `a.txt` staged in `markerRepo({ config: 'schema: spec-driven\n' })`: `git commit -m x` from its root exits 0; and `git -C <that root> commit -m x` from a clean opted-in `gitRepo()` exits 0 (the commit's own project is judged) | AC-3 | green |
| T4 | `MARKER` staged in an opted-in repository: `git commit -m x` with `{ DEVKIT_BYPASS: '1' }` in the hook's env exits 0; `DEVKIT_BYPASS=1 git commit -m x` with no env exits 2 (a prefix does not reach the hook) | AC-4 | first half green, second red |
| T5 | `git commit -m x` in `project({ config: 'schema: devkit-lite\n' })`, an opted-in folder with no git: exit 0; `git -C <root>/missing commit -m x` from the root of a `markerRepo()` (the directory does not exist, so `git diff` fails): exit 0 | AC-5 | green |
| T6 | `markerRepo({ staged: [MARKER, MARKER2, 'a.txt'] })`, `git commit -m x`: exit 2 and stderr exactly `devkit guard: blocked: a refusal marker is staged: ${MARKER}, ${MARKER2}; a path under .claude/devkit-refused/ is never committed (ADR 0055): unstage it with git restore --staged -- <path>. If you really need it, ask the user to run it.\n`, every character of it ASCII; `GUARD.REFUSED_MARKERS` equals `` `.claude/${D.REFUSED_DIR}/` `` with `D` from `await import('./deliver-check.mjs')` in the test | AC-1, AC-6 | red |

The scratch-edit red runs (task 1.4), one per seam of H-1 and H-2, each an edit of `guard.mjs` made,
run with task 1.2's command, then undone. `Red` names the tests the run must fail; it may fail more
(S1 to S3 also fail T4's second half):

| Seam | Scratch edit | Red |
|---|---|---|
| S1 the call | remove ` ?? stagedMarkerViolation(cmd, input.cwd)` from `guardBash` | T1, T6 |
| S2 the commit match | `commit(?:\s\|$)` becomes `commitx(?:\s\|$)` | T1, T6 |
| S3 the path filter | `.filter((p) => p.startsWith(REFUSED_MARKERS))` becomes `.filter(() => false)` | T1, T6 |
| S4 the commit's directory | the `for (const c of m[1].matchAll(...))` line removed | T1, T5 |
| S5 the target's opt-in | `if (!root \|\| !optedIn(root)) continue;` in `stagedMarkerViolation` becomes `if (!root) continue;` | T3 |
| S6 the index, not the tree | `['diff', '--cached', '--name-only']` becomes `['ls-files', '--cached', '--others']` | T2 |
| S7 an unreadable index | `gitOut(at, ['diff', '--cached', '--name-only'])` becomes `execGit(['-C', at, 'diff', '--cached', '--name-only'], { encoding: 'utf8' })` | T5 |

The bypass (T4) is the dispatch's, which this change does not edit, so it has no seam of its own.

**H-5 Estimate and risks.** Optimistic 1.5 h, likely 2.5 h, pessimistic 4 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| 1.1 base merge | 0.25 | Integration | MEDIUM |
| H-4 T1 to T6, red run | 0.5 | Testing | LOW |
| H-1, H-2 predicate and call, green run | 0.5 | Core | LOW |
| Seam runs S1 to S7 | 0.5 | Testing | LOW |
| H-3 documents | 0.25 | Documentation | LOW |
| Gates, real-git run | 0.5 | Testing | MEDIUM |

- `guard-test-write-before-approval` lands first and edits `guard.mjs` and `guard.test.mjs` (MEDIUM ×
  LOW): task 1.1 merges the base after the plan approval; H-1 to H-4 name functions and tests, not line
  numbers; a conflict goes to the implementer at once, and the evidence gate runs after the last merge.
- The fake git answers `diff --cached --name-only` or `ls-files --cached --others` differently from
  real git (LOW × MEDIUM): task 2.2 runs T1 to T6 on real git too; a difference stops the task (the fake
  is not edited).
- The evidence gate selects every test `guard.mjs` maps to (65 files, slow ones among them) (HIGH ×
  LOW): it runs once, in the background, in a granted slot, after the last base merge.
- Assumption: `gitRepo` of `test-fixtures.mjs` gives a committed opted-in repository in both git modes,
  and `git add <path>` of an unignored `.claude/` path works there (source: `test-fixtures.mjs`
  `gitRepo`, `scripts/git-fake.mjs` `add`).
- Assumption: a directory that does not exist makes `git -C <dir> diff` fail, so `gitOut` gives `''`
  (source: `guard.mjs` `gitOut`; S7 proves the catch is what lets it through).

## 1. The rule, its tests and its documents (phase 1)

- [x] 1.1 Conductor: after the plan approval, `git fetch origin main && git merge origin/main` in the worktree (the overlap with `guard-test-write-before-approval` on `guard.mjs` and `guard.test.mjs`). Check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `git status --short` is clean; a conflict goes to the implementer before task 1.2. (AC-1 to AC-6)
- [x] 1.2 Write `MARKER`, `MARKER2`, `markerRepo` and T1 to T6 of H-4 in `plugins/openspec/hooks/guard.test.mjs`. Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs` fails T1, T4 and T6 and passes T2, T3 and T5, as H-4's last column says; `git diff --stat` lists only `guard.test.mjs` outside the change folder; output saved as `proof/1.2-red.txt`. (AC-1 to AC-6)
- [x] 1.3 Implement H-1 and H-2 in `plugins/openspec/hooks/guard.mjs`. Check: task 1.2's command passes T1 to T6; `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` passes; `git diff origin/main -- plugins/openspec/hooks/guard.mjs` holds only H-1's block, H-2's two lines and nothing in `GIT_RULES`, `gitViolation` or `testBranchViolation`; output saved as `proof/1.3-green.txt`. (AC-1 to AC-6)
- [x] 1.4 Run the seven scratch-edit red runs S1 to S7 of H-4's second table, one at a time, each with task 1.2's command. Check: each run fails every test its row's `Red` column names (it may fail more); after each, `git diff -- plugins/openspec/hooks/guard.mjs | sha256sum` equals the value taken right after task 1.3; the seven outputs, each under a `== S<n>` line, saved as `proof/1.4-seams.txt`. (AC-1, AC-2, AC-3, AC-5, AC-6)
- [x] 1.5 Edit `plugins/openspec/README.md` and `docs/openspec-flow.md` as H-3 says. Check: `python3 scripts/check.py` exits 0; ``grep -F -c 'git commit` while a path under `.claude/devkit-refused/` is staged' plugins/openspec/README.md docs/openspec-flow.md`` gives 1 for each file (0 at the plan base). (AC-6)
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct && python3 scripts/check.py` green (AC-1 to AC-6), with no `selected the whole suite` line; output saved as `proof/gate-1.txt`.

## 2. Real git and the evidence gate (phase 2)

- [x] 2.1 Conductor: merge `origin/main` again when the loop says a base merge is due, right before task 2.9. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0; when the merge brought `guard.mjs` or `guard.test.mjs`, task 1.2's command (now green) is run again and saved as `proof/2.1-after-merge.txt`. (AC-1 to AC-6)
- [x] 2.2 Run T1 to T6 on real git: `DEVKIT_SUITE_GIT=real env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs`. Check: it passes the six tests; output saved as `proof/2.2-real-git.txt`. (AC-1 to AC-5)
- [x] 2.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files && python3 scripts/check.py` green (AC-1 to AC-6), with no `selected the whole suite` line. This is the evidence gate, run after the last merge of the base; output saved as `proof/gate-2.txt`.

## Workflow follow-up

- After the reviews, the delivery writes the release from `release.md` at the merge (ADR 0034).
- Archive the change after the train that carries it merges; the archive syncs the delta into
  `openspec/specs/commit-attribution/spec.md`.
- The known limits of `proposal.md` `## Workflow follow-up` go to the retro.
