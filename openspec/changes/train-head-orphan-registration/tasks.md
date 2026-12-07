<!-- devkit-stage tasks result=passed attempt=2 commit=8b13d6672f006b072c85514187751b146ecb2597 -->
# Tasks

Change: `train-head-orphan-registration` · Script: `devkit-lite` (no `design.md`; the how is O-1 to O-3 below) ·
Plan base: the branch at `442b5186`, holding `origin/main` `f02d154b` (train 85).

Edited: `plugins/openspec/hooks/train-head.mjs` (`dropHead` and one new private helper beside it, and the
stderr line of `runTrainHead`'s `finally` and of `sweepHeads`) and `plugins/openspec/hooks/train-head.test.mjs`
(new cases H20 to H25). No file is added or moved, so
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
  `rmSync(wt, { recursive: true, force: true })`; a `rmSync` that throws still throws, as today (H11 pins that
  path: the step answers `error`), so nothing after it runs. New, only when the removal's `status` is not 0 and
  the `rmSync` returned: when `existsSync(wt)` is still true, nothing is deleted and `dropHead` returns
  `the folder of <wt> is still there`; else the helper of O-2 runs (AC-6). `dropHead` returns `null` when no
  registration of `wt` is left, or one line saying why `wt` stays registered. A removal that exits 0 makes no
  further git call and returns `null` (AC-4).
- **O-2, the helper** (not exported; name it for what it does, e.g. `forgetOwnWorktree(root, env, paths)`, `paths`
  = `[wt, real]`, the head folder `dropHead` just removed). (1) `git worktree list --porcelain` from `root`; if no
  `worktree <path>` line names one of `paths`, return `null` (a path that was never registered, such as a
  worktree `joinHead` failed to add, touches nothing). (2) `git rev-parse --path-format=absolute --git-common-dir`
  from `root` (the form `train-loop.mjs` and `deliver-check.mjs` already use, which the fake git answers); a
  non-zero exit returns `cannot read the git common dir`. (3) `admin` = the realpath of `<common>/worktrees`. For
  each entry of that folder, read its `gitdir` file, trim it, resolve it against that entry's folder (a relative
  path, written under git's `worktree.useRelativePaths`, resolves the same way). The entry is deleted
  (`rmSync`, recursive, force) only when both hold (AC-5): (a) the entry is a real folder directly inside
  `admin` (`lstatSync(entry).isDirectory()`, not a symbolic link, and `dirname(realpath(entry)) === admin`);
  (b) its resolved `gitdir` equals `join(p, '.git')` for one of `paths`. An entry whose `gitdir` points at
  `paths` but fails (a) is left and named: the helper returns `kept <entry>: it resolves outside <admin>`. An
  entry whose `gitdir` points elsewhere is never touched. When no entry is deleted while `wt` is listed, the
  helper returns `no registration under <admin> points at <wt>/.git`. Parser edge cases: a missing, unreadable
  or empty `gitdir` file, or a `worktrees/` folder that does not exist, matches nothing; the content needs no
  closing line (trimmed). The helper sits in a `try`/`catch` that returns the error's first line, so a cleanup
  that cannot run leaves things as today and never replaces the step's answer (it runs inside `runTrainHead`'s
  `finally`). No `git worktree prune` is added anywhere (AC-3).
- **O-3, the callers.** `runTrainHead`'s `finally` (line 239) and `sweepHeads` (line 106) write a non-null
  returned line to stderr as `train-head: kept the registration of <wt>: <why>` and change nothing else: no JSON
  field, no message key (the step's stderr already carries `train-head: ...` lines). The train's
  `removeWorktree = dropHead` (`plugins/openspec/hooks/train-loop.mjs`, line 547, used by the boarding check and
  the builds) is not edited and ignores the line; the train runs its own `git worktree prune` afterwards as
  today. `sweepHeads`' owner rule is unchanged, so another run's registration with a gone folder and a live,
  unsignalable, missing or unreadable owner stays. On the fake git (ADR 0041) a removal fails only for a path it
  does not hold (status 128, then O-2's list names nothing) or a locked worktree (a refusal that fails the test
  anyway), so the fake-git tests of the train see one more `worktree list` call at most and no new form.

Existing tests (grep of the test files for `dropHead`, `removeWorktree`, `sweepHeads` and `worktree remove`):
`train-head.test.mjs` H1 and H3 call `dropHead` on a removal that succeeds, H10 and H15 call `sweepHeads` on
removals that succeed, H17 pins the kept registration, H11 ("an error after the command ran") pins a removal
whose `rmSync` throws (the step answers `error`; O-1 keeps it so); `delivery-train-*` reach `dropHead` through
`train-loop.mjs` on the fake git. None asserts a list of git calls, a field, a message or an empty stderr this change
touches; all pass unedited (AC-4). No test compares the step's whole stderr. No output field and no message key changes.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.7 |
| AC-2 | 1.3, 1.7 |
| AC-3 | 1.1, 1.2, 1.3, 1.8 |
| AC-4 | 1.7, 1.8, 2.9 |
| AC-5 | 1.1 (gitdir points at the head, inside), 1.4 (gitdir points elsewhere), 1.5 (resolves outside, and the stderr line), 1.7 |
| AC-6 | 1.6 (rmSync fails), 1.7 |

Tests by case: H20 `dropHead` on a locked head (deleted; a never-registered path changes nothing), H21 the step
whose command locks its head, H22 `sweepHeads` of a dead run's locked head, H23 a registration whose `gitdir`
points elsewhere stays, H24 an entry that resolves outside `<common>/worktrees/` stays and is reported, H25 a
head whose folder cannot be deleted keeps its registration and administrative folder.

Risks: the realpath of `wt` differs from what git recorded (LOW x MEDIUM; mitigation: both `wt` and `real` are
matched, and H20 runs the step under `tmpdir()` as it really runs); deleting the admin folder of a locked
worktree overrides its lock (LOW x LOW; only the worktree `dropHead` was given, which its caller created under
its own scratch prefix and already asked git to remove with `--force`, and only a real folder inside
`<common>/worktrees/` whose `gitdir` points at it, AC-5); a symbolic link under `<common>/worktrees/` (H24) is
read by git through the link (checked on git 2.53: `git worktree list` names the worktree), so the guard, not
git, is what keeps it. Estimate: 2 / 3 / 5 hours.

## 1. The registration of a failed removal

- [x] 1.1 Red first: case `train-head-gate H20` in `plugins/openspec/hooks/train-head.test.mjs`, on real git: `joinOne` into a scratch head, `git worktree lock` it, register a second worktree with a live owner and delete its folder (as H17 does); `dropHead` on the locked head leaves the head's folder gone and `registered(p)` without it, the live-owner entry still registered; `dropHead` on a path that was never registered changes `registered(p)` in nothing. Red against today's `dropHead` (the locked head stays registered), and `dropHead` returns `null` both times (AC-5, the deleting side). Check: the case fails before 1.7 and passes after it.
- [x] 1.2 Red first: case `train-head-gate H21`, on real git, through the step: a `noted()` project whose declared command locks its own worktree (for example `git worktree lock "$PWD"`, quoted as H10's command is), plus another run's registration with a live owner and a gone folder; the step answers `[0, 'passed']`, `headWorktrees(p)` names only that other registration, its scratch folder is gone, and the other registration stays (AC-1, AC-3 on the failure path). Check: red before 1.7, green after.
- [x] 1.3 Red first: case `train-head-gate H22`, on real git: `deadRunLeft(p)` then `git worktree lock` its head, plus a live-owner registration with a gone folder; `sweepHeads` returns `[join(left, 'head')]`, the folder is gone, `registered(p)` does not name it and still names the live-owner one (AC-2, AC-3). Check: red before 1.7, green after.
- [x] 1.4 Guard case `train-head-gate H23`, on real git: `joinOne` into a scratch head, then rewrite its administrative `gitdir` file (under `git rev-parse --path-format=absolute --git-common-dir`/`worktrees/`) to point at another path's `.git`, and assert `registered(p)` names that other path; `dropHead` on the head leaves that administrative folder and its `gitdir` content as they were, `registered(p)` still names the other path, and `dropHead` returns `null` (AC-5, the `gitdir` side). Git reads a worktree's listed path from its `gitdir` file, so the list no longer names the head and O-2 stops at its step (1); H23 pins the outcome, and O-2's condition (b) is the scan's own match, which H20 (deleted) and H24 (a `gitdir` that does point at the head, behind a link) exercise. Check: green before and after 1.7.
- [x] 1.5 Red first: case `train-head-gate H24`, on real git, two parts. (a) `joinOne` into a scratch head, `git worktree lock` it, move its administrative folder to a folder outside the common dir and put a symbolic link to it at its old place; assert `registered(p)` names the head before the drop; `dropHead` returns a line matching `/resolves outside/`, and the outside folder and the link are still there, the head still registered. (b) Through the step: the declared command locks its own head and moves its administrative folder to `$OUTSIDE` (an env var the test passes, as H9's `PIDFILE`) behind a link; the step answers `[0, 'passed']` and its stderr holds `train-head: kept the registration of <the head>: ` (AC-5, the inside side and the report). The test removes what it made at its end. Check: red before 1.7 (today's `dropHead` returns nothing), green after.
- [x] 1.6 Case `train-head-gate H25`, on real git: `joinOne` into a scratch head, put a read-only folder holding a file in it (as H11's command does, `chmod 500`); `dropHead` throws, the head folder is still there, `registered(p)` still names it and its administrative folder still exists (AC-6: a failed `rmSync` deletes nothing by this change). The case locks the head (`git worktree lock`) so git refuses the removal up front: on an unlocked worktree whose folder cannot be emptied, git 2.53 itself drops the registration and the folder stays, not this change's doing. The test restores the mode before its cleanup, as H11 does. Check: green before and after 1.7 (it pins that 1.7 adds nothing on that path).
- [x] 1.7 Green: O-1, O-2 and O-3 in `plugins/openspec/hooks/train-head.mjs` (`dropHead`, its helper, the stderr line in `runTrainHead`'s `finally` and in `sweepHeads`, and a comment above `dropHead` saying what it removes, what it returns and that it never prunes); `git diff origin/main -- plugins/openspec/hooks/train-head.mjs` shows no `prune` added and `grep -n "'prune'" plugins/openspec/hooks/train-head.mjs` finds none. Check: H20 to H25 pass, H1, H3, H10, H11, H15 and H17 pass unedited.
- [x] 1.8 Run `plugins/openspec/hooks/train-head.test.mjs` and `plugins/openspec/hooks/train-head-gate.test.mjs` through `node scripts/test-suite.mjs` (named files): every existing case passes with no edit to its body (AC-3, AC-4).
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1 to AC-6); output saved as `openspec/changes/train-head-orphan-registration/proof/gate-direct.txt`; the `--direct` part is its own `pass` row in `evidence.md` with its `selected` and `suite:` lines.

## 2. Evidence gate

- [x] 2.1 Merge `origin/main` into the branch right before 2.9 (no fetch by the implementer: the conductor fetches); if the merge moves or renames a file this plan names, the same commit edits `proposal.md` and `tasks.md`. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [ ] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1 to AC-6); output saved as `openspec/changes/train-head-orphan-registration/proof/gate-own-files.txt`; the `--own-files` part is its own `pass` row with its `selected` and `suite:` lines, made again after any later base merge that stales the evidence.
