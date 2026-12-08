<!-- devkit-stage tasks result=passed attempt=1 commit=87c9eec4957b2a0e74d7874332adb6846396b4c9 -->
# Tasks

Change: `train-pr-guard-loose-ends` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, `specs/roadmap-conductor/spec.md`). Plan base:
`87c9eec4` on `main` `04e4baff`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4).

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Work only in this change's worktree, on its branch. Outside `openspec/changes/train-pr-guard-loose-ends/`
the only files edited are `plugins/openspec/hooks/guard.mjs` and `plugins/openspec/hooks/guard.test.mjs`.
No test file is added or moved, so `scripts/test-map.json` is not edited. No version, `CHANGELOG.md`
line, CI pin or ADR number is written (ADR 0034: the delivery reads `release.md`). Run test files only
through `node scripts/test-suite.mjs`, never bare `node --test`. Before every test run, check that
`/var/tmp/devkit-suite/whole-suite.lock` does not exist and wait (run nothing) while it does; check it
again after the run, and if it appeared during the run, run the step again once it is gone. No
whole-suite run is made by this change.

## How

- **H-1 The dispatch.** In `plugins/openspec/hooks/guard.mjs`, the `isMain()` block at the end of the
  file (line 2364 at the plan base), the line `else if (mode === 'bash') guardBash(readStdin());` becomes
  `else if (mode === 'bash') Promise.resolve(guardBash(readStdin())).then(() => process.exit(process.exitCode || 0));`.
  `Promise.resolve` is needed because `guardBash` returns `undefined` on every path but the train heads'
  one (line 1947, `return judgeTrainHeads(trainHeads)`). Nothing else in the block changes, and no
  top-level `await` is added: the comment above the block (lines 2359 and 2360) stays true, since
  `.then` waits without a top-level await, as the `ci` line does. What stays: `readStdin()` still runs
  synchronously (a throw there still exits 1); a refusal still exits 2 through `block`, inside or outside
  the promise; an allowed command reaches the `.then` and exits 0 (`process.exitCode` is not set on the
  `bash` path); a rejection of `judgeTrainHeads` stays an unhandled rejection and exits 1, as before.
  `guardBash` writes nothing to stdout, so the explicit exit cuts no output. `judgeTrainHeads`,
  `trainRecordProblem` and `commonDirOf` are not edited.
- **H-2 The comment.** The comment on line 1946 of `guard.mjs`, `// The only path that returns a promise:
  its pending import keeps the process alive until the verdict (the dispatch does not await it).`,
  becomes: the only path that returns a promise; the dispatch waits for it and then exits, as it does
  for `ci`. No test, doc or plan outside the archive quotes either the old comment or the old dispatch
  line (searched `plugins`, `scripts`, `docs`, `.compozy` and `openspec` for `dispatch does not await`,
  `guardBash(readStdin` and `process.exitCode || 0`: only `guard.mjs` itself and this change's
  `requirements.md` hold them).
- **H-3 The test of the `commonDirOf` null branch.** In `plugins/openspec/hooks/guard.test.mjs`, one
  test placed right after `with no live train claim and outside a tick, no train/<n> branch or a branch
  with no record is refused naming the record, with two or no active change` (line 2875 at the plan
  base), named `conductor train pr: with no live train claim and outside a tick, a project folder with
  no readable .git is refused naming the record`. Its comment names the invariant (a root whose `.git`
  cannot be read holds no train record, so the train's pull request is refused with the absent-record
  message and never let through), the layer (the `bash` hook of `guard.mjs`, `trainRecordProblem`'s
  `commonDirOf` null branch) and the suite (`guard`, `plugins/openspec/hooks/guard.test.mjs`). The root
  is a plain temp folder built by the file's `project({ config: 'schema: devkit\n' })` helper (line 504:
  `tmpFolder`, `openspec/changes/archive/` and the config, no `git init`), not `projectOf`/`lkProject`,
  which build a git repository. The test first asserts `GUARD.commonDirOf(root)` is `null` (the branch
  under test is reached), then runs `prAs(root, TRAIN_PR)` (no transcript, session `S-w`, no live
  claim: the root has no run file) and asserts exit 2, `r.err` matching
  `/the pull request of train\/3 needs its train record: the branch train\/3 holds no openspec\/trains\/3\.md/`,
  and `noSeveral(r, ...)`. The test makes no git call on its root (ADR 0041): `commonDirOf` reads files
  only, and `prHead` takes `train/3` from `--head`. It passes before and after H-1 (it pins existing
  behaviour), so it has no red step.
- **H-4 The spec scenario's test.** AC-3's refusal is already pinned by `conductor train pr: guard.mjs
  alone, without deliver-check.mjs, refuses the train's pull request naming the reader`
  (`guard.test.mjs` line 2933 at the plan base; it matches `deliver-check\.mjs, which reads it, could
  not be loaded beside guard\.mjs \(`). It is not edited; the planner wrote the scenario in
  `specs/roadmap-conductor/spec.md`.

- **H-5 The proof of AC-2.** Every test of the `conductor train pr:` family runs `guard.mjs` in `bash` mode
  as a subprocess (`run`/`prAs`), so they see the exit code and the stderr after the awaited dispatch.
  Existing tests pinned by name, not copied: the deny case with its exit 2 and message is
  `conductor train pr: with no live train claim and outside a tick, no train/<n> branch or a branch with no
  record is refused naming the record, with two or no active change` (exit 2, `holds no openspec/trains/3.md`),
  and `guard.mjs alone, without deliver-check.mjs, refuses ...` (exit 2, its message on stderr); the allow
  case with exit 0 is `conductor train pr: with no live train claim, a session that is
  no tick's opens train/<n>'s pull request on its record, with two, one or no active change`. The one case
  no test holds is a rejected promise: one new test, `conductor train pr: a rejection while judging the
  train's record does not exit 0`, copies `guard.mjs` beside a stub `deliver-check.mjs` whose
  `parseTrainRecord` throws, runs `node <copy> bash` on `TRAIN_PR` in a root where `train/3` holds its
  record (`trainBranchWith(root, 3, RECORD_FILE)`), and asserts `status` is not 0 and not 2 (the
  unhandled rejection exits 1, stderr names the thrown error), so the `.then` of H-1 never turns a
  rejection into an allow.

## 1. The train pull request hook (one phase)

- [x] 1.1 Make the `bash` dispatch wait for `guardBash`'s promise and exit after it (H-1), and bring the comment on line 1946 in line (H-2), in `plugins/openspec/hooks/guard.mjs`; check: `grep -n "mode === 'bash'" plugins/openspec/hooks/guard.mjs` shows the `Promise.resolve(...).then(() => process.exit(process.exitCode || 0))` form, `grep -n "dispatch does not await" plugins/openspec/hooks/guard.mjs` finds nothing, and the existing `conductor train pr:` tests stay green in 1.4 (AC-2)
- [x] 1.2 Add the test of H-3 to `plugins/openspec/hooks/guard.test.mjs`, with its invariant, layer and suite `guard` in its comment; check: it is green in 1.4, and `git diff --stat origin/main -- scripts/test-map.json` is empty (no test file added or moved) (AC-1)
- [x] 1.2b Add the rejection test of H-5 to `plugins/openspec/hooks/guard.test.mjs` (invariant, layer and suite `guard` in its comment), and name in `evidence.md` the three existing tests of H-5; check: green in 1.4 (AC-2)
- [x] 1.3 Confirm AC-3's delta and its pinning test (H-4): `specs/roadmap-conductor/spec.md` holds the scenario `The record reader cannot be loaded` under the requirement `A train's pull request outside a conducted train passes on its record`, `grep -n "could not be loaded beside guard" plugins/openspec/hooks/guard.test.mjs` finds the test named in H-4, unedited (`git diff origin/main -- plugins/openspec/hooks/guard.test.mjs` adds lines only), and `openspec validate train-pr-guard-loose-ends --type change --strict` passes (AC-3)
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files` green (the only phase is the last, so its gate is the evidence gate; output saved under `proof/`, its `selected` and `suite:` lines copied into its own `pass` row of `evidence.md`); covers AC-1, AC-2, AC-3
