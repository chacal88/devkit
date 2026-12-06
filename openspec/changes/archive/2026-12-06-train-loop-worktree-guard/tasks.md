<!-- devkit-stage tasks result=passed attempt=1 commit=7f04f7fe076b43b35f2f9135c0f6ad2562d54437 -->
# Tasks

Change: `train-loop-worktree-guard` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/delivery-train/spec.md`, `release.md`). Plan base: `7f04f7f`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Edited: `plugins/openspec/hooks/train-loop.mjs` (function `nextAction` only),
`plugins/openspec/hooks/delivery-train-next.test.mjs`, `plugins/openspec/skills/devkit/SKILL.md`
(section `## Train` only). Not edited: `scripts/test-map.json` (it already maps `train-loop.mjs` and
`skills/devkit/SKILL.md`; the test file selects itself, rule S1), `scripts/git-fake.mjs`,
`plugins/openspec/hooks/delivery-train-fixtures.mjs`, `plugins/openspec/hooks/test-fixtures.mjs`,
`plugins/openspec/hooks/compozy-driver.mjs`, `docs/openspec-flow.md`, `CLAUDE.md`, and every other
test file. No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or
writes an ADR: `release.md` carries the release (ADR 0034). Every new test's name starts
`train-loop-worktree-guard T<n>`, and the comment line above it names its invariant, its layer and its
suite, as H-4 does.

Test runs on this machine (the Avell): prefix every command that runs tests with `env TMPDIR=/var/tmp`
(for example `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct`); run it as a
background command of the tool, never with a shell `&`, with no other suite on the machine (no run while
a train's whole suite runs), and record `uptime` next to each gate's output; run every test file through
`node scripts/test-suite.mjs`, never bare `node --test`. No whole-suite run. Save each gate's output, as
printed, under `openspec/changes/train-loop-worktree-guard/proof/`. Leave no scratch file in the tree,
and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `push-names-no-folder` | 1.1, 1.2, 1.3, 2.3 |
| AC-2 | `clean-names-no-folder` | 1.1, 1.2, 1.3, 2.3 |
| AC-3 | `runs-from-second-worktree` | 1.1, 1.2, 1.4, 2.3 |
| AC-4 | `spec-and-skill-say-so` | 2.1, 2.2 |

## The how

**H-1 The hook (`plugins/openspec/hooks/train-loop.mjs`, function `nextAction`).** Three edits, nothing
else in the file:

- The line `const wt = worktreeOfTrain(ctx, local);` inside the `if (local !== undefined && ...)` block
  goes (it only fed the push's `-C`), and the `push` arrow's command becomes
  `['git', 'push', 'origin', \`train/${local}\`]`.
- The worktree `clean-train` command becomes `['git', 'worktree', 'remove', wt]` (the `wt` of the merged
  train, the `const wt = worktreeOfTrain(ctx, newest.n);` line, stays: `detail.worktree` uses it).
- The branch `clean-train` command becomes `['git', 'branch', '-d', \`train/${newest.n}\`]`.

`step`, every other `detail` field, the replies, `progressOf` and the conditions before each return are
unchanged. `branchDeletable` and its comment are unchanged (proposal, Impact, the known limit).

**H-2 The skill (`plugins/openspec/skills/devkit/SKILL.md`, section `## Train`, item 2).** The bullet
that starts ``- any other `session` step`` becomes exactly:

```
   - any other `session` step (`push-train`, `open-train-pr`, `enable-auto-merge`, `merge-train`, `close-boarded-pr`, `clean-train`): run `detail.command` alone in Bash, from the session's own folder, and let its exit decide, say the action's `reply` when it has one, then run `next`. Never add a flag to it, never `cd` to another folder for it, and never force a push: its git commands name no other folder, so they run from the session's own worktree.
```

**H-3 The existing assertions (`plugins/openspec/hooks/delivery-train-next.test.mjs`).** Invariant: the
command of each step is the exact array the skill runs. Layer: the train loop's `next` (decision rows N2
and N13). Suite: the file's own section "P9 next". Edits:

- Line 67, the name of the N2 test: `... is pushed from its worktree` becomes `... is pushed with a
  command that names no folder` (the old name states the removed `-C`; a search found it only in the
  test and in `proof/` outputs of other changes).
- Line 73: `['git', 'push', 'origin', 'train/4']`.
- Lines 424: `['git', 'worktree', 'remove', wt]`; 429, 447 and 482: `['git', 'branch', '-d', 'train/4']`.

`perform` (in `delivery-train-fixtures.mjs`) keeps running commands in the main checkout, so these tests
go on proving the main-checkout case (the spec's scenario "The main checkout still works").

**H-4 The new tests (same file, right after the test `delivery-train P9 N13: the worktree step and the
branch step carry different progress keys, ...`).** They reach git through the seam as `perform` does:
`spawnGit(args, { cwd, env: depEnv(p), encoding: 'utf8' })`, `spawnGit` imported from `./guard.mjs`,
`depEnv` and `train` from `./delivery-train-fixtures.mjs` (add the names the import lacks). The second
worktree is `alpha`'s own (`p.changes.alpha.wt`, from `addChange`), whose `HEAD` is the branch `alpha`,
not `main`; the loop is asked from it with `train.next(second, { env: depEnv(p), tmp: p.scratch, lang:
'en' })`.

| Test | Invariant (layer: train loop `next` and git; suite: this file) | Asserts |
|---|---|---|
| `train-loop-worktree-guard T1: run from a change's worktree, the push and both clean-train steps do their work` | AC-1, AC-2, AC-3: the printed commands name no folder and work from a worktree other than the main checkout and the train's | `addChange(p, 'alpha')`, `localTrain(p, 4)`; `second` is not `p.t.main` and its `git rev-parse --abbrev-ref HEAD` is `alpha`. The step from `second` is `push-train` with the command `['git', 'push', 'origin', 'train/4']`; run with `cwd: second` it exits 0, and `git(p.t.main, 'ls-remote', 'origin', 'refs/heads/train/4')` names the tip of `train/4`. Then `p.sim.create` and `p.sim.merge` the train's pull request and `alpha`'s (as N13 does); the step is `clean-train` with `['git', 'worktree', 'remove', <the train's worktree>]`; run from `second` it exits 0, the train's worktree is gone and `second` exists. The next step is `clean-train` with `['git', 'branch', '-d', 'train/4']`; run from `second` it exits 0, `refs/heads/train/4` no longer resolves, `refs/heads/alpha` still does |
| `train-loop-worktree-guard T2: a train with no worktree is pushed with the same command, from a change's worktree` | AC-1 (the train with no worktree), AC-3 | `localTrain(p, 4)`, then `git(p.t.main, 'worktree', 'remove', wt)`; the step from `second` is `push-train` with exactly `['git', 'push', 'origin', 'train/4']`; run from `second` it exits 0 and `origin` holds `train/4` |
| `train-loop-worktree-guard T3: the skill's train steps run from the session's own folder` | AC-4: the skill text the session follows | the slice of `plugins/openspec/skills/devkit/SKILL.md` from `## Train` to `## Setup` holds `from the session's own folder` and `never \`cd\` to another folder for it` |

**Existing tests that pin what this change touches.** The plan searched every `*.test.mjs` and
`*-fixtures.mjs` under `plugins/` and `scripts/` for `'-C'` in a command array, `push-train`,
`clean-train`, `'worktree', 'remove'`, `'branch', '-d'`, `detail.command`, `alone in Bash`, `Never add a
flag`, `## Train` and the N2 test's name.

| Existing test (file) | What it pins | Effect of this change |
|---|---|---|
| N2 `... is pushed from its worktree` (`delivery-train-next.test.mjs`, lines 67 and 73) | the push command with `-C <worktree>` | edited by H-3 |
| N13, three tests (`delivery-train-next.test.mjs`, lines 424, 429, 447, 482) | the clean-train commands with `-C <main>` | edited by H-3; `perform` runs them in the main checkout, still green |
| N2 `a local train that moved ahead ...` (`delivery-train-next.test.mjs`, line 87) | the command's last item `train/4` | unchanged; passes |
| `bothOnTrain` (`delivery-train-fixtures.mjs`, line 288), used by `delivery-train-after.test.mjs` and others | `push-train` then `open-train-pr`, each performed in the main checkout | unchanged; the push without `-C` works there |
| `delivery-train-depart.test.mjs`, line 62 | the step `push-train` only | unchanged; passes |
| `compozy-driver-gaps AC-3 trainStep: runs detail.command exactly as given ...` (`compozy-driver.test.mjs`, line 266) | a command of its own, run in the main checkout | not a command of `train-loop.mjs`; unchanged |
| `git-seam.test.mjs`, line 388, and its scan of the hooks | a printed command array is not a git call | the new arrays are the same printed form; passes |
| `delivery-train-after.test.mjs`, lines 504 to 507; `change-loop-compozy.test.mjs`, line 213; `change-loop-declared-ends.test.mjs`, line 811 | the `## Train` heading, its place, and the words `train-loop.mjs next`, `depart`, `update-train`, `background`, `` `end` ``, `wait` | H-2 keeps the heading and every word; passes |
| `sessionOf(p).ride`, `delivery-train-after.test.mjs`, lines 1625 to 1656 (the whole-way tests, lines 1734 to 1886) | runs each `action.detail.command` in the main checkout, `p.t.main`, and records its `cwd` and command | found by the search of 1.3 (hit of `detail.command`); the commands lose `-C` and still work from the main checkout; passes |

## 1. The hook prints commands that name no folder

- [x] 1.1 Write T1 and T2 (H-4) in `plugins/openspec/hooks/delivery-train-next.test.mjs`. Run the file before H-1: T1 and T2 fail on the command (`-C` still there), every other test passes. Check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` exits 1 naming T1 and T2 only; output in `proof/red-1.txt`.
- [x] 1.2 Make the H-1 edit in `plugins/openspec/hooks/train-loop.mjs` and the H-3 edits in `plugins/openspec/hooks/delivery-train-next.test.mjs`. Check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` green; `git diff origin/main -- plugins/openspec/hooks/train-loop.mjs` changes only the three command arrays and drops the one `wt` line of the push block; `grep -n "'-C'" plugins/openspec/hooks/train-loop.mjs` prints nothing.
- [x] 1.3 Run the search of "Existing tests that pin what this change touches" again over the edited tree and add a row above for any hit not listed. Check: the search's output in `proof/pinned-search.txt`; every hit is a row.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (run with the `env TMPDIR=/var/tmp` prefix, as stated above); output and `uptime` in `proof/gate-1.txt`; covers AC-1, AC-2, AC-3.

## 2. The spec and the skill say so, and the proof on real git

- [x] 2.1 Make the H-2 edit in `plugins/openspec/skills/devkit/SKILL.md` and write T3 (H-4) in `plugins/openspec/hooks/delivery-train-next.test.mjs`. Check: `python3 scripts/check.py` green; `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` green; `git diff origin/main -- plugins/openspec/skills/devkit/SKILL.md` changes one line, inside `## Train`; covers AC-4.
- [x] 2.2 The spec delta is this change's `specs/delivery-train/spec.md` (written with the plan; `openspec/specs/delivery-train/spec.md` takes it at the archive, never by hand). Check: `openspec validate train-loop-worktree-guard --type change --strict` passes; `git diff origin/main -- openspec/specs/` is empty; covers AC-4.
- [x] 2.3 The touched test file on real git, since AC-3 is a claim about git itself. Check: `env TMPDIR=/var/tmp DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` green; output in `proof/real-git.txt`; covers AC-1, AC-2, AC-3 on real git.
- [x] 2.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (run with the `env TMPDIR=/var/tmp` prefix, as stated above); output and `uptime` in `proof/gate-2.txt`; covers AC-1 to AC-4.

## Workflow follow-up

- The verifier records each selective gate part as its own `pass` row in `evidence.md`, with its
  `selected` and `suite:` lines (`CLAUDE.md`), and the real-git run of 2.3 as its own row, before review
  round 1.
- A merge of `main` after the plan that moves a line this plan names (a sibling's edit of
  `train-loop.mjs` or of `delivery-train-next.test.mjs`) edits `proposal.md` and `tasks.md` in the same
  commit; after it T1 to T3 run again by name (`--test-name-pattern="^train-loop-worktree-guard T"`).
- The known limit of the proposal (a train branch with no upstream is judged against the main
  checkout's `HEAD`) is a possible follow-up line, not this change.
