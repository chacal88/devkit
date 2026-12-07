<!-- devkit-stage tasks result=passed attempt=1 commit=0d580cc37febf9f2c5dc670f679c0dfe6d7a9253 -->
# Tasks

Change: `train-head-orphan-registration` · Script: `devkit-lite` (no `design.md`; the how is O-1 to O-3 below) ·
Plan base: the branch at `442b5186`, holding `origin/main` `f02d154b` (train 85).

Edited: `plugins/openspec/hooks/train-head.mjs` (`dropHead` and one new private helper beside it) and
`plugins/openspec/hooks/train-head.test.mjs` (new cases H20, H21, H22). No file is added or moved, so
`scripts/test-map.json` is not edited: `files["plugins/openspec/hooks/train-head.mjs"]` and
`direct["plugins/openspec/hooks/train-head.mjs"]` already list `train-head.test.mjs`. Every test runs through
`node scripts/test-suite.mjs` (never bare `node --test`) in a coordinator slot, as a background command, with
`TMPDIR=/var/tmp/...` on the Avell; each gate's output is saved under `openspec/changes/train-head-orphan-registration/proof/`
with `uptime`. Each new test's name starts `train-head-gate H2<n>` (the file's naming rule) with a comment naming
its invariant (the step leaves no worktree registered), its layer (`hooks/train-head.mjs` on real git, ADR 0041
decision 5) and its suite (this file).

## Decisions read

- ADR 0046 decision 3, the scope this change works inside, quoted: "**The helper removes what it creates.** The
  worktree and its folder are removed whether the command passes, fails or the run is interrupted." The change is
  on the side of that decision: a registration left after the folder went is a worktree not removed.
- ADR 0041 decision 5: "The tests of what reads or changes a repository for real stay on real git with or without
  the switch: [...] and worktree creation." The new cases call `realGit(t)`.
- Spec: `openspec/specs/delivery-train/spec.md`, requirement "The step leaves no worktree behind" (scenarios
  "Pass, fail and conflict" and "A killed run's leftover", and its sentence "a worktree of a running step or of
  anything else SHALL be kept"). Unchanged: the fix restores it (`skip_specs: true`).

## The how

- **O-1, `dropHead(root, env, wt)`** (`plugins/openspec/hooks/train-head.mjs`, line 60). First `real` = the realpath
  of `wt` while it still exists (`realpathSync`, else `wt`): git records the realpath, and the scratch folder of
  the step comes from `tmpdir()`, which may be a symlink. Then, as today, `git worktree remove --force wt` and
  `rmSync(wt, { recursive: true, force: true })`. New: only when the removal's `status` is not 0, the helper of
  O-2 runs. A removal that exits 0 makes no further git call (AC-4).
- **O-2, the helper** (not exported; name it for what it does, e.g. `forgetOwnWorktree(root, env, paths)`, `paths`
  = `[wt, real]`). (1) `git worktree list --porcelain` from `root`; if no `worktree <path>` line names one of
  `paths`, return (a path that was never registered, such as a worktree `joinHead` failed to add, touches
  nothing). (2) `git rev-parse --path-format=absolute --git-common-dir` from `root` (the form `train-loop.mjs` and
  `deliver-check.mjs` already use, which the fake git answers); a non-zero exit returns. (3) For each entry of
  `<common>/worktrees/`, read its `gitdir` file, trim it, resolve it against that entry's folder (a relative
  path, written under git's `worktree.useRelativePaths`, resolves the same way), and when it equals
  `join(p, '.git')` for one of `paths`, delete that entry's folder (`rmSync`, recursive, force) and stop. Parser
  edge cases: a missing, unreadable or empty `gitdir` file, or a `worktrees/` folder that does not exist, matches
  nothing; the content has no closing-line requirement (trimmed). The whole helper sits in a `try`/`catch` that
  swallows any error, so a cleanup that cannot run leaves things as today and never replaces the step's answer
  (it runs inside `runTrainHead`'s `finally`). No `git worktree prune` is added anywhere (AC-3).
- **O-3, the callers, unedited.** `runTrainHead`'s `finally` (line 239), `sweepHeads` (line 106) and the train's
  `removeWorktree = dropHead` (`plugins/openspec/hooks/train-loop.mjs`, line 547, used by the boarding check and
  the builds) get the fix through `dropHead`. `sweepHeads`' owner rule is unchanged, so another run's
  registration with a gone folder and a live, unsignalable, missing or unreadable owner stays. On the fake git
  (ADR 0041) a removal fails only for a path it does not hold (status 128, then O-2's list names nothing) or a
  locked worktree (a refusal that fails the test anyway), so the fake-git tests of the train see one more
  `worktree list` call at most and no new form.

Existing tests (grep of the test files for `dropHead`, `removeWorktree`, `sweepHeads` and `worktree remove`):
`train-head.test.mjs` H1 and H3 call `dropHead` on a removal that succeeds, H10 and H15 call `sweepHeads` on
removals that succeed, H17 pins the kept registration; `delivery-train-*` reach `dropHead` through
`train-loop.mjs` on the fake git. None asserts a list of git calls, a field or a message this change touches; all
pass unedited (AC-4). No output field and no message key changes.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.4 |
| AC-2 | 1.3, 1.4 |
| AC-3 | 1.1, 1.2, 1.3, 1.5 |
| AC-4 | 1.4, 1.5, 2.9 |

Risks: the realpath of `wt` differs from what git recorded (LOW x MEDIUM; mitigation: both `wt` and `real` are
matched, and H20 runs the step under `tmpdir()` as it really runs); deleting the admin folder of a locked
worktree overrides its lock (LOW x LOW; only the worktree `dropHead` was given, which its caller created under
its own scratch prefix and already asked git to remove with `--force`). Estimate: 1 / 2 / 4 hours.

## 1. The registration of a failed removal

- [ ] 1.1 Red first: case `train-head-gate H20` in `plugins/openspec/hooks/train-head.test.mjs`, on real git: `joinOne` into a scratch head, `git worktree lock` it, register a second worktree with a live owner and delete its folder (as H17 does); `dropHead` on the locked head leaves the head's folder gone and `registered(p)` without it, the live-owner entry still registered; `dropHead` on a path that was never registered changes `registered(p)` in nothing. Red against today's `dropHead` (the locked head stays registered); check: the case fails before 1.4 and passes after it.
- [ ] 1.2 Red first: case `train-head-gate H21`, on real git, through the step: a `noted()` project whose declared command locks its own worktree (for example `git worktree lock "$PWD"`, quoted as H10's command is), plus another run's registration with a live owner and a gone folder; the step answers `[0, 'passed']`, `headWorktrees(p)` names only that other registration, its scratch folder is gone, and the other registration stays (AC-1, AC-3 on the failure path). Check: red before 1.4, green after.
- [ ] 1.3 Red first: case `train-head-gate H22`, on real git: `deadRunLeft(p)` then `git worktree lock` its head, plus a live-owner registration with a gone folder; `sweepHeads` returns `[join(left, 'head')]`, the folder is gone, `registered(p)` does not name it and still names the live-owner one (AC-2, AC-3). Check: red before 1.4, green after.
- [ ] 1.4 Green: O-1 and O-2 in `plugins/openspec/hooks/train-head.mjs` (`dropHead` and its helper, with a comment above `dropHead` saying what it removes and that it never prunes); `git diff origin/main -- plugins/openspec/hooks/train-head.mjs` shows no `prune` added and `grep -n "'prune'" plugins/openspec/hooks/train-head.mjs` finds none. Check: H20 to H22 pass, H1, H3, H10, H15 and H17 pass unedited.
- [ ] 1.5 Run `plugins/openspec/hooks/train-head.test.mjs` and `plugins/openspec/hooks/train-head-gate.test.mjs` through `node scripts/test-suite.mjs` (named files): every existing case passes with no edit to its body (AC-3, AC-4).
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1, AC-2, AC-3, AC-4); output saved as `openspec/changes/train-head-orphan-registration/proof/gate-direct.txt`; the `--direct` part is its own `pass` row in `evidence.md` with its `selected` and `suite:` lines.

## 2. Evidence gate

- [ ] 2.1 Merge `origin/main` into the branch right before 2.9 (no fetch by the implementer: the conductor fetches); if the merge moves or renames a file this plan names, the same commit edits `proposal.md` and `tasks.md`. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [ ] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1, AC-2, AC-3, AC-4); output saved as `openspec/changes/train-head-orphan-registration/proof/gate-own-files.txt`; the `--own-files` part is its own `pass` row with its `selected` and `suite:` lines, made again after any later base merge that stales the evidence.
