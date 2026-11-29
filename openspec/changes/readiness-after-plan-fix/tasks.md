<!-- devkit-stage tasks result=passed attempt=1 commit=b0f3a71888e94516a1a52e767a7a9f5e2f9504da -->
# Tasks

Change: `readiness-after-plan-fix` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/change-stages/spec.md`, `release.md`). Plan base: `b0f3a71`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Only `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/flow-check.mjs`,
the two test files of H-4 and `openspec/roadmap.md` are edited; no skill, agent, doc or CompozyOS kit
file. No existing test is edited, and no test file is added or moved, so `scripts/test-map.json` is
not edited (a task that adds or moves one edits the map in the same commit, CLAUDE.md). No task bumps
a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release
(ADR 0034). Every new test's name starts `readiness-after-plan-fix AC-<n> `, and every folder a new
test makes goes through `tmpFolder`/`tmpRoot` of `plugins/openspec/hooks/test-tmp.mjs` (directly, or
through the fixtures that already use it: `gitRepo`, `liveChange`, `revisedChange`, `planChange`,
`revisedPlan`). On the Avell, prefix every test command with `TMPDIR=/var/tmp` and put
`$HOME/.local/share/fnm/node-versions/v26.13.1/installation/bin` first on `PATH` (the `openspec` CLI).
Leave no scratch file in the tree, and end every task with `git status --short`.

The implementer runs only the test files of its task, always through
`node scripts/test-suite.mjs <file>...`, never bare `node --test`. The gate is one backticked command,
run as written by the conducting session as a background command of the tool (never with a shell
`&`), with no other suite running on the machine: `deliver-check.mjs` and `flow-check.mjs` map to
about 30 test files, so the `--own-files` selection is close to the whole suite.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `failed-readiness-reruns-after-committed-fix` | 1.1, 1.2, 1.3, 1.5, 2.1 |
| AC-2 | `rerun-pass-asks-approval-again` | 1.1, 1.3, 1.5, 2.1 |
| AC-3 | `no-committed-fix-keeps-planner` | 1.1, 1.2, 1.3, 1.5, 2.1 |
| AC-4 | `any-approval-any-script` | 1.1, 1.3, 1.5 |
| AC-5 | `other-rules-unchanged` | 1.1, 1.3, 1.5 |
| AC-6 | `roadmap-round-30` | 1.4, 1.5 |

## The how

**H-1 The digest at a commit** (`plugins/openspec/hooks/deliver-check.mjs`, beside `planDigest`,
`planRevision`, lines ~2724-2756).

- Move the body of `planDigest` into a private `digestPlan(read, specs)`: `read(rel)` answers a
  `Buffer` or `null` (missing), `specs` is the sorted list of `specs/<...>.md` paths; the entries, the
  checkbox blanking of `tasks.md` and the `sha256:<first 12 hex>` form are today's, unchanged.
  `planDigest(dir)` becomes `digestPlan(<the disk reader it has today>, specFiles(dir))`, so its output
  is the same byte for byte (pinned by `coordinator-loop-fixes AC-8 T51` to `T56` of
  `plugins/openspec/hooks/deliver-check.test.mjs`, and by every recorded `- Plan:` line).
- Add `export function planDigestAt(root, dir, rev)`: the same digest over the plan files as committed
  at `rev`. `rel` is `relative(root, dir)` with `/` separators. `null` when `rev` does not name a
  commit (`git -C <root> rev-parse --verify -q <rev>^{commit}` fails). `specs`: the paths of
  `git -C <root> ls-tree -r --name-only <rev> -- <rel>/specs/` with the `<rel>/` prefix dropped, kept
  when they end in `.md`, sorted with the default sort (as `specFiles`). `read(r)`: the bytes of
  `git -C <root> cat-file blob <rev>:<rel>/<r>`, read as a `Buffer` (no text encoding, so the bytes
  hashed are the committed bytes), `null` when that path is absent at `rev`.
- Add `export function planRevisedSince(root, dir, file)`, a boolean, `false` on any git error:
  1. `file` (relative to `dir`, here `readiness.md`) must be committed as it is on disk: its bytes on
     disk equal `git cat-file blob HEAD:<rel>/<file>`; a file missing at `HEAD` or on disk, or one that
     differs (a failure written and not committed yet), gives `false`.
  2. `base` is `git -C <root> log --topo-order -1 --format=%H -- <rel>/<file>`, the last commit that
     changed the file; none gives `false`.
  3. `true` exactly when `planDigestAt(root, dir, base)` and `planDigestAt(root, dir, 'HEAD')` are both
     non-null and differ. Both sides are read from git, so a tick (blanked) and an uncommitted plan
     edit (not in `HEAD`) are no revision.

**H-2 The rule** (`plugins/openspec/hooks/flow-check.mjs`).

- Add `planRevisedSince` to the import from `./deliver-check.mjs` (line 11).
- In `collectFlow`, in the `Object.assign(facts, { head: gf.head, ... })` block (line ~344), add the
  lazy fact `planSinceFailure: (file) => !postMerge && planRevisedSince(root, located.dir, file)`. It is
  set for every live change whatever its flow (the approval facts of line 323 stay as they are).
- In `artifactState`, right after the `plan-revised` rule (lines 570-574), add:

  ```js
  // Once the work has started, a readiness that failed is fixed by a committed plan revision since the commit that last changed
  // its file, whatever the approval records (readiness-after-plan-fix); a tick, an uncommitted edit or an uncommitted failure is none.
  if (!stale && started && !facts.postMerge && stage.id === 'readiness' && result === 'failed') {
    const failed = files.find((x) => x.header.result === 'failed');
    if (facts.planSinceFailure?.(failed.path)) stale = { code: 'plan-revised', params: {} };
  }
  ```

  For a failed stage `stale` is read only as `fixed: stale !== null` (line ~581), never shown, so no
  reason key, text or reply is added; the walk's `raw.fixed` branch (line 709) offers
  `rerun-after-fix`, after the ceiling check, and `change-loop.mjs` already briefs it as "readiness is
  out of date: bring it up to date" (`PLAN_REASONS`, lines 1032 and 1355). A facts object with no
  `planSinceFailure` (the pure walk tests) reads it as false. `computeFlow` stays pure.

**H-3 Who sees the failure.** The readiness reviewer's failure is the file it leaves:
`openspec/changes/<id>/readiness.md` with `result=failed`, committed. `collectFlow` reads it and this
rule decides the next hand-off. A reviewer that leaves no file is the stop hook's case (`guard.mjs stop`
refuses a first stop without a stage file) and is not changed. A failed `readiness.md` left
uncommitted is no baseline (H-1 step 1): the planner is handed the fix, as today.

**H-4 The tests.** New tests only, each in the existing file that owns its layer. The grep the plan
ran (`plan-revised`, `rerun-after-fix`, `fix-after-failure`, `planDigest`, `planRevision`,
`readiness result=failed`, `stop-plan-approval`) found these tests that pin what this change touches;
none is edited:

| Existing test (file) | What it pins | Effect of this change |
|---|---|---|
| `coordinator-loop-fixes AC-8 T51` to `T56` (`deliver-check.test.mjs`) | `planDigest` and `planRevision` output, `stop-plan-approval` with the plan | `planDigest` keeps its bytes; pass unchanged |
| `coordinator-loop-fixes AC-8 T57`, `T58`, `T59`, `T133`, `release-note AC-12 stages` (`flow-check.test.mjs`) | the passed-readiness `plan-revised` rule | a passed readiness: the new rule does not read it |
| `coordinator-loop-fixes AC-8 T93` (`flow-check.test.mjs`) | the shipped `devkit-lite` flow has nothing stale after the start | that flow has no readiness stage |
| `release-note AC-16 stages` (`flow-check.test.mjs`) | before the start, a failed readiness is fixed by a newer note (mtime) | no task ticked: the new rule does not read it |
| the reason-key table of every code (`flow-check.test.mjs`, ~line 1418) | each reason code and its params | no code added |
| `coordinator-loop-fixes AC-8 T60`, `T115`, `T116` (`change-loop-declared.test.mjs`) | the revised plan hands the readiness, then the approval again | passed readiness only; pass unchanged |
| the failed readiness at attempt 3 (`roadmap-loop.test.mjs`, ~line 574) | the ceiling end | the ceiling check comes before `fixed` |

Fixtures, defined beside the new tests:

- In `flow-check.test.mjs`: `failedAfterStart({ approval = 'plan' })` builds `revisedChange()`; for
  `'no-plan'` it rewrites `approval.md` with no `- Plan:` line and commits; for `'none'` it removes
  `approval.md` and commits; then `revisedEdit(root, 'design.md', c0)` and a commit ("a plan
  revision"), then `readiness.md` written as `<!-- devkit-stage readiness result=failed attempt=2 commit=<HEAD> -->`
  `# Readiness`, `- Status: NEEDS-REVISION`, `- F1: the revised design misses a case`, and a commit
  ("the readiness fails"). `planFix(root, c0)` writes `proposal.md` as
  `<!-- devkit-stage proposal result=passed attempt=2 commit=<c0> -->` `# proposal` and the line
  `Revised from the readiness findings.`, and commits ("the planner fixes the plan").
- In `change-loop-declared.test.mjs`, beside `revisedPlan`: `readinessFails(p)` writes `readiness.md`
  as `${stageHead('readiness', c0, 'failed', 2)}# Readiness\n\n- Status: NEEDS-REVISION\n\n- F1: the revised design misses a case.\n`
  and commits; `fixPlan(p)` writes `design.md` as `${stageHead('design', c0)}# design\n\nRevised from the readiness findings.\n`
  and commits; `passAgain(p)` writes `readiness.md` as `${stageHead('readiness', c0, 'passed', 3)}# Readiness\n\n- Status: APPROVED\n\nThe fixed design, reviewed.\n`
  and commits.

The new tests:

| T | Name (after `readiness-after-plan-fix `) | AC | Invariant | Layer | Suite (file) |
|---|---|---|---|---|---|
| T-1 | `AC-1 flow-check: a committed plan fix after a readiness that failed after the start hands the readiness again` | AC-1 | `failedAfterStart()`: `liveReport` has readiness `failed` and `outcome` `{ next: 'proposal', reasonCode: 'fix-after-failure' }`; after `planFix`: readiness still `failed`, `outcome` `{ next: 'readiness', reasonCode: 'rerun-after-fix' }`, `next.params` `{ stage: 'readiness' }`. Red on the base at the second report | `collectFlow` and `computeFlow` on a real repository | `flow-check.test.mjs` |
| T-2 | `AC-3 flow-check: no committed plan fix since the failure keeps the planner` | AC-3 | from a fresh `failedAfterStart()` each: (a) nothing more, (b) task 1.2 ticked and committed, (c) a `proposal.md` edit left uncommitted; and (d) `revisedChange()`, a committed design revision, then the failed `readiness.md` written and left uncommitted: every case gives `outcome` `{ next: 'proposal', reasonCode: 'fix-after-failure' }` | as T-1 | `flow-check.test.mjs` |
| T-3 | `AC-4 flow-check: the fix hands the readiness again with no approval, with an approval with no plan line, and in a devkit-lite flow with a readiness stage` | AC-4 | `failedAfterStart({ approval: 'none' })` and `({ approval: 'no-plan' })` then `planFix`: `outcome` `{ next: 'readiness', reasonCode: 'rerun-after-fix' }`. Then a `gitRepo({ config: 'schema: devkit-lite\n' })` whose copied `openspec/schemas/devkit-lite/flow.json` and `flows/2.json` are rewritten as the shipped lite flow with the `readiness` stage of the copied `openspec/schemas/devkit/flow.json` inserted after `tasks`, its `staleAfter` set to `['proposal', 'specs', 'tasks']`; change `feat` with `.openspec.yaml` `schema: devkit-lite\nx-devkit-flow: 2\n`, passed `requirements.md`, `proposal.md`, `specs/s/spec.md`, `tasks.md` (1.1 ticked, 1.2 open) and a failed `readiness.md`, committed: `collectFlow` gives `flow.script` `devkit-lite`, a `readiness` stage and no `approval` stage, and `outcome` `proposal`/`fix-after-failure`; after `planFix`, `readiness`/`rerun-after-fix` | as T-1 | `flow-check.test.mjs` |
| T-4 | `AC-5 flow-check: a passed readiness under an approval with no plan line, and a change not started, keep today's rules` | AC-5 | (a) `revisedChange()` with `approval.md` rewritten with no `- Plan:` line and committed, then `revisedEdit` of `design.md` committed: readiness `passed`, `next.stage` not `readiness`; (b) `liveChange({ tasks: '# Tasks\n\n- [ ] 1.1 a\n- [ ] 1.2 b\n' })`, a failed `readiness.md` committed, then `planFix`: with `proposal.md`'s mtime set 10 s before `readiness.md`'s (`utimesSync`), `outcome` `proposal`/`fix-after-failure`; with it 10 s after, `readiness`/`rerun-after-fix` | as T-1 | `flow-check.test.mjs` |
| T-5 | `AC-1 planDigestAt and planRevisedSince read the plan as committed` | AC-1, AC-3 | on `revisedChange()` with a clean tree, `DC.planDigestAt(root, dir, 'HEAD')` equals `DC.planDigest(dir)`; after a committed `revisedEdit` of `design.md` it differs from `planDigestAt(root, dir, 'HEAD~1')` and still equals `planDigest(dir)`; a committed tick leaves it equal to the commit before; `design.md` removed and committed: equal to `planDigest(dir)`; an unknown rev gives `null`. On `failedAfterStart()`, `DC.planRevisedSince(root, dir, 'readiness.md')` is `false`; after `planFix`, `true`; with `readiness.md` then rewritten on disk and not committed, `false` | `deliver-check.mjs` digest helpers on a real repository | `flow-check.test.mjs` |
| T-6 | `AC-1 AC-2 loop: after a failed readiness, the committed fix hands the readiness reviewer, and its pass asks the owner again` | AC-1, AC-2 | `revisedPlan()`, `reviseDesign`, `readinessFails`: `next` gives `kind` `agent`, agent `CL.AGENT['change-planner']`, `stage` `proposal`, brief matching `/readiness failed at attempt 2/`; `fixPlan`: `next` gives `agent`, `READINESS`, `readiness`, brief matching `/readiness is out of date: bring it up to date/`, and the CompozyOS view (`compozyView`) gives `kind` `agent`, `stage` `readiness`; `passAgain`: `next` ends `waiting-for-owner` with `why` `waiting-approval-again`, `detail.readiness` equal to `DC.approvalState(p.dir).readiness` and `detail.plan` equal to `DC.planDigest(p.dir)`, and `DC.nextStep(DC.collectState(p.root, 'feat', { env: p.env })).step` is `stop-plan-approval`. Red on the base at the `fixPlan` call | the loop CLI (`next`, `next --view compozy`) and `deliver-check`'s `nextStep` | `change-loop-declared.test.mjs` |
| T-7 | `AC-3 loop: a tick alone after a failed readiness keeps handing the planner` | AC-3 | `revisedPlan()`, `reviseDesign`, `readinessFails`, then task 1.2 ticked and committed: `next` gives agent `CL.AGENT['change-planner']`, `stage` `proposal`, the same brief | the loop CLI | `change-loop-declared.test.mjs` |

Each new block opens with the file's comment form: `// Invariant: ... Layer: ... Suite: flow-check.`
in `flow-check.test.mjs` (after the `coordinator-loop-fixes AC-8 T133` test, before the D-21
section), and `... Suite: change-loop-declared.` in `change-loop-declared.test.mjs` (after the AC-8
block of `revisedPlan`).

Risks: (R1) the git reads cost time on every `next`: LOW × LOW, mitigated by the lazy fact, read only
for a failed readiness after the start (four git calls). (R2) a shallow clone that lacks the failure's
commit: LOW × LOW, `planDigestAt` gives `null` and the planner is handed the fix, as today. (R3) a digest
read from disk compared with one read from git (line endings): none, both sides of H-1 step 3 come from
git, and T-5 pins the disk and git digests equal on the same bytes. Estimate: 3 / 4 / 6 hours.

## 1. The failed readiness after the start, its tests and the roadmap line

- [x] 1.1 Write T-1 to T-7 and their fixtures (H-4) and run them on the code as it is:
  `node scripts/test-suite.mjs --test-name-pattern="^readiness-after-plan-fix " plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/change-loop-declared.test.mjs`.
  Save its output, as printed, to `openspec/changes/readiness-after-plan-fix/proof/red-1.txt`. Check:
  T-1, T-3 and T-6 fail on the hand-off (`proposal`/`fix-after-failure` where the readiness is
  expected), T-5 fails on the missing `planDigestAt`; T-2, T-4 and T-7 pass, since they pin behaviour
  the base already has. This run is the task's check, never a gate. Files: the two test files (AC-1,
  AC-2, AC-3, AC-4, AC-5).
- [x] 1.2 Add `digestPlan`, `planDigestAt` and `planRevisedSince` (H-1). Check: the command of 1.1
  passes T-5, and
  `node scripts/test-suite.mjs --test-name-pattern="^coordinator-loop-fixes AC-8 T5" plugins/openspec/hooks/deliver-check.test.mjs plugins/openspec/hooks/flow-check.test.mjs`
  passes (T51 to T59: the digest's bytes and the rules that read it). Files:
  `plugins/openspec/hooks/deliver-check.mjs` (AC-1, AC-3).
- [x] 1.3 Add the import, the fact and the rule (H-2). Check: the command of 1.1 passes T-1 to T-7, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/change-loop-declared.test.mjs`
  passes whole. Files: `plugins/openspec/hooks/flow-check.mjs` (AC-1, AC-2, AC-3, AC-4, AC-5).
- [x] 1.4 Append to `openspec/roadmap.md`, after its last line, one blank line, the heading
  `## Round 30: loop fixes found in round 29` and this line, editing no other line:

  ```text
  - [ ] readiness-after-plan-fix — found in round 29 by fast-suite and helper-conductor (their Workflow follow-up, 2026-11-28): once a task is ticked, a plan readiness that ran again and failed was never counted as fixed while the approval was stale (the `plan-revised` rule of `plugins/openspec/hooks/flow-check.mjs` needs `approvalOk`), so `change-loop.mjs next` kept handing the planner and never the readiness again. A commit that changes the plan digest since the commit of the failed `readiness.md` now hands the readiness again, whatever the approval's state, and the approval is asked again once it passes.
  ```

  Check: `git diff --numstat origin/main -- openspec/roadmap.md` prints `3	0	openspec/roadmap.md`
  (three lines added, none removed), and
  `node -e "import('./plugins/openspec/hooks/guard.mjs').then((g) => console.log(JSON.stringify(g.parseRoadmap(require('fs').readFileSync('openspec/roadmap.md', 'utf8')).find((r) => r.title.startsWith('Round 30')).items.map((i) => i.id))))"`
  prints `["readiness-after-plan-fix"]`. Files: `openspec/roadmap.md` (AC-6).
- [x] 1.5 The spec delta and the release note, written with the plan. Check:
  `openspec validate readiness-after-plan-fix --type change --strict` passes,
  `git diff --quiet origin/main -- openspec/specs/` exits 0 (the canonical spec is synced by the
  archive, never edited here), `release.md` names `devkit-openspec: patch` alone, and
  `node scripts/test-suite.mjs --own-files --test-name-pattern="^readiness-after-plan-fix "` prints no
  `refused:` line. Files: `openspec/changes/readiness-after-plan-fix/specs/change-stages/spec.md`,
  `openspec/changes/readiness-after-plan-fix/release.md` (edited only if a check fails).
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1,
  AC-2, AC-3, AC-4, AC-5, AC-6).

## 2. The real run

- [x] 2.1 Conductor: prove the failure path and the success path with the shipped `next` of this
  branch's worktree, in a scratch project under the session's scratchpad (outside the tree):
  `git init -q -b feat`; the worktree's `plugins/openspec/schemas` copied to `openspec/schemas`;
  `openspec/config.yaml` `schema: devkit\nship:\n  devkit: pr\n` (ship mode `pr`: under `plan` the loop ends at the implementation with the delivery by hand before it reads the approval, so step 5 could not show the approval asked again); a change `feat` (`.openspec.yaml`
  `schema: devkit\nx-devkit-flow: 2\n`) with passed `requirements.md`, `decisions.md`, `proposal.md`,
  `specs/s/spec.md`, `design.md`, `tasks.md` (1.1 ticked, 1.2 open), `readiness.md` (`- Status: APPROVED`)
  and `approval.md` recording the readiness hash and the plan digest (from `approvalState` and
  `planDigest` of the worktree's `deliver-check.mjs`), committed; and a `gh` stand-in first on `PATH`
  (a script under the scratch project's `bin/`) that answers `pr view` with exit 1 and
  `no pull requests found for branch "feat"` on stderr, and `pr list` with `[]`, as `fakeGh` of
  `plugins/openspec/hooks/test-fixtures.mjs` does (the scratch project has no remote). Then, running
  `node <worktree>/plugins/openspec/hooks/change-loop.mjs next --change feat --lang en` after each
  step: (1) `design.md` edited and committed: the readiness reviewer, out of date; (2) `readiness.md`
  `result=failed attempt=2`, committed: the planner, `fix-after-failure` (the failure path); (3)
  nothing more: the planner again; (4) `proposal.md` edited and committed: the readiness reviewer, out
  of date (the fix); (5) `readiness.md` `result=passed attempt=3`, `- Status: APPROVED`, committed: the
  end waiting for the owner's approval again (the success path). Save each step's label and output,
  as printed, to `openspec/changes/readiness-after-plan-fix/proof/real-run.txt`, before the first
  review round (CLAUDE.md, the real-run rule). Check: the file holds the five outputs in that order
  and `git status --short` shows only it under `proof/` (AC-1, AC-2, AC-3).

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/change-stages/spec.md` into `openspec/specs/change-stages/spec.md` and ticks the Round 30 line.
- A follow-up may name the release note as a fix of a readiness that failed after the start (it is
  not a plan file of the digest today; `proposal.md`, Non-goals).
