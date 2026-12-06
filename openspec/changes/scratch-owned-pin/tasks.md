<!-- devkit-stage tasks result=passed attempt=1 commit=e6d1b399323ca47b6aae333ce44f9e545fc94010 -->
# Tasks

Change: `scratch-owned-pin` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
the branch at `e6d1b399`, which merged `origin/main` at `a2dc26d0`.

One phase: the test, the helper and the map, written test-first; nothing must be green before another
part can start. Every check passes on the uncommitted working tree (it compares with
`git diff origin/main` and `git status`, never a range ending at `HEAD`). Test files run through
`node scripts/test-suite.mjs`, never a bare `node --test`. No task bumps a version, edits a CHANGELOG
line or a CI pin, or numbers an ADR: the delivery writes them from [release.md](release.md) (ADR 0034).
The change adds no ADR, so no `train head` row is owed (ADR 0046).

## The how (devkit-lite has no design stage)

**Files and functions edited.**

| File | Kind | What |
|---|---|---|
| `plugins/openspec/hooks/train-head-scratch.mjs` | new | `export function addOwnedPinChange(p, id, opts)`, its constants `PIN`, `TASKS`, `READINESS` (not exported) |
| `plugins/openspec/hooks/train-head.test.mjs` | edit | two import lines and the test `train-head-gate S1 ...` at the end of the file, under its own section comment; no existing line changes |
| `scripts/test-map.json` | edit | `files["plugins/openspec/hooks/train-head-scratch.mjs"]` and `direct["plugins/openspec/hooks/train-head-scratch.mjs"]`, each `["plugins/openspec/hooks/train-head.test.mjs"]` |
| `plugins/openspec/hooks/test-suite.test.mjs` | edit | the line `'train-head-scratch.mjs': ['train-head'],` in `DIRECT_ENTRIES`, in alphabetical place after `'train-head.mjs'` |

No function of `deliver-check.mjs`, `change-loop.mjs`, `delivery-train-fixtures.mjs`, `test-fixtures.mjs`,
`train-head.mjs` or `train-loop.mjs` is edited; the helper only calls them.

**The helper** (`plugins/openspec/hooks/train-head-scratch.mjs`). A header comment says what the case is
(the owned-pin case of the scratch kind of train-head-gate, for a run that asks an implementer a fix
inside approved tasks) and that it is a test helper no hook runs. Imports: `join` (`node:path`),
`writeFileSync` (`node:fs`), `commitAll` (`./test-fixtures.mjs`), `addChange`, `prove`, `git`
(`./delivery-train-fixtures.mjs`), `approvalState`, `planDigest`, `namesReleaseTag`
(`./deliver-check.mjs`), `approvalText` (`./change-loop.mjs`). No spawn and no direct git call: every git
call goes through `git` of `delivery-train-fixtures.mjs`, so the seam and the fake git (ADR 0041) hold.

`addOwnedPinChange(p, id, { gates = [], pr = true, files = {}, at = null, branch = id, staged = false } = {})`:

1. Calls `addChange(p, id, { gates, pr, at, branch, staged, tasks: TASKS, files: { ...OWN, ...files } })`,
   where `OWN` is: `pin.test.mjs` = `PIN` (the text of `PIN` in `train-head.test.mjs`: exit 0 while
   `docs/adr/foo.md` exists, else 1), `docs/adr/foo.md` = `# foo\n`,
   `openspec/changes/<id>/decisions.md` = ``- ADR: `docs/adr/foo.md` — foo\n`` (the `ADR_FILES` form of
   the test file), and `openspec/changes/<id>/readiness.md` = `READINESS(id)`:
   `<!-- devkit-stage readiness result=passed attempt=1 commit=none -->\n# Readiness review: <id>\n\n## 1. Decision\n- Status: APPROVED\n- Ready to implement: yes\n`.
   `TASKS` is `DEFAULT_TASKS`'s text plus the line
   ``- [x] 1.2 Keep `pin.test.mjs` green: it pins the record `docs/adr/foo.md` by its unnumbered name, which the train's join numbers\n``.
   The caller's `files` come last, so a caller adds its release note (or overrides a file); the helper
   takes no `tasks` option, since the tasked pin is what the case is. `addChange` commits, proves,
   pushes and, with `pr`, opens the pull request with green checks.
2. `dir = join(entry.wt, 'openspec', 'changes', id)`; `a = approvalState(dir, { release: namesReleaseTag(entry.wt) })`,
   as `recordApproval` (`change-loop.mjs`) reads it.
3. Writes `<dir>/approval.md` = `approvalText({ id, attempt: 1, commit: git(entry.wt, 'rev-parse', 'HEAD'), readiness: a.readiness, plan: planDigest(dir), release: a.release ?? null, date: '2026-12-06', words: 'approved' })`:
   the text `record-approval` writes, with the `- Release note:` line exactly when the project names
   `devkit.release_tag`.
4. `commitAll(entry.wt, 'approval of <id>')`, then `prove(entry.wt, id, gates, at, { staged })` again so
   the evidence and reviews name the new head (the `addChange` contract: work, evidence and reviews at
   its head), then `git(entry.wt, 'push', '-q', 'origin', branch)`.
5. Returns `{ ...entry, dir }` (`p.changes[id]` stays `addChange`'s entry).

The approval is computed from the files on disk after `addChange`'s commit, so it binds the readiness and
the release note the branch holds. The branch's order (code, evidence, approval, evidence) differs from a
real change's (approval before code); no reader of the case reads that order.

**The map.** The helper is a script under a suite folder, so `node scripts/test-suite.mjs --own-files`
refuses a map that does not cover it (M5); its `files` key lists `train-head.test.mjs`, the one test file
that imports it, and its `direct` key the same (M8: an exact `files` key, a subset of its list).
`fast-suite AC-8 the repository's map gives each hook script its direct entry`
(`test-suite.test.mjs`) pins `map.direct` to `DIRECT_ENTRIES` and needs every `.mjs` under
`plugins/openspec/hooks/` that is neither a test nor named `*-fixtures.mjs` in `DIRECT_ENTRIES` or
`NO_DIRECT`, so `DIRECT_ENTRIES` gains the helper's line. The test now imports `deliver-check.mjs` itself;
the hub keys `deliver-check.mjs` and `change-loop.mjs` are pinned exactly by `KEPT_HUB_READERS`
(`test-map-hub-links AC-3`, `AC-4`) and already leave out `train-head.test.mjs`, a slow file that reaches
both through `delivery-train-fixtures.mjs`; this change edits neither hub, so it leaves both keys and the
pinned lists as they are (CONTRIBUTING.md: a hub key lists only such readers, the train runs the rest).

**Pinned text.** No message, reason code, output field or `TEXT` key changes. A search of the test files
for the names the change adds or relies on (`train-head-scratch`, `addOwnedPinChange`, `DIRECT_ENTRIES`,
`NO_DIRECT`, `map.direct`, `approvalText`, `approvalState`) finds: `test-suite.test.mjs`
(`DIRECT_ENTRIES`, edited by 1.2; `selective-tests-by-map-2 AC-9 AC-2 T-16 ...`, which reads the map
through `mapProblems` and is not edited; the hub tests, not edited), and the `approvalText` and
`approvalState` tests of `change-loop-declared-ends.test.mjs`, `change-loop-guard-modes.test.mjs` and the
loop fixtures, which pin those functions, not edited and not changed by a helper that only calls them.
`PIN` exists twice after the change (`train-head.test.mjs` and the helper): a later edit of the pin's
text edits both.

**Estimate**: 1 h optimistic, 2 h likely, 3.5 h pessimistic (the slow `train-head.test.mjs` run and a
fake-git refusal are the slow parts).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| Test S1 (red) | 0.5 | Testing | LOW |
| Helper `addOwnedPinChange` | 0.75 | Core | LOW |
| Map keys and `DIRECT_ENTRIES` line | 0.25 | Integration | LOW |
| Proof runs and evidence gate | 0.5 | Testing | LOW |

**Risks.** (1) The fake git refuses a form the helper or the test uses (LOW × LOW): every git call goes
through `git` of `delivery-train-fixtures.mjs` and `addChange`, which `delivery-train-next.test.mjs`
already runs on the fake; `ls-tree -r --name-only <rev> -- <path>` is in the fake's table; task 1.3 runs
the file on real git too. (2) The fake and real `ls-tree` print several paths in different orders (LOW ×
LOW): the test compares sorted lines. (3) A sibling change edits `train-head.test.mjs`,
`test-suite.test.mjs` or `test-map.json` (LOW × LOW): every edit here is an addition at an end of a list
or file, so a conflict is local; the session merges the base before the review round and runs the gate
again. (4) The base changes `approvalText` or `approvalState` (LOW × MEDIUM): the helper calls them and
copies no approval text, so the case follows; S1 fails if the two stop agreeing.

**Assumptions.** (a) `approvalState(dir)` with no option reads the project's own release setting
(`deliver-check.mjs`, the comment above `approvalState`, D-22), so the test reads it as every reader
does. (b) A project built with `configOf({ key: keyOf(...) })` of `train-head.test.mjs` names
`devkit.release_tag: package.json`, so `namesReleaseTag` is true and the approval carries the release
note line. (c) `addChange` commits every file it puts and pushes the branch (`delivery-train-fixtures.mjs`),
so the pin is tracked by the change's branch and absent from `origin/main`.

## Tests

| Id | Test name | Invariant | Layer | AC |
|---|---|---|---|---|
| S1 | `train-head-gate S1 the owned-pin scratch case reads as approved with its pin tasked and tracked by its branch, and a changed readiness.md is no longer approved` | in a train project of the scratch kind (`configOf({ key: keyOf('node pin.test.mjs') })`; base files `package.json`, `CHANGELOG.md`, `shared.txt`, no `pin.test.mjs`), `addOwnedPinChange(p, 'alpha', { files: { 'openspec/changes/alpha/release.md': NOTE } })` gives: `approvalState(dir)` with `ok` true, `status` `'APPROVED'`, `recordedRelease` equal to `release` and not null; a line of `<dir>/tasks.md` matching ``/^\s*- \[[ xX]\] \d+\.\d+ .*`pin\.test\.mjs`/``; the sorted lines of `git ls-tree -r --name-only alpha -- pin.test.mjs openspec/changes/alpha/approval.md` in the worktree equal to both paths; `git ls-tree -r --name-only origin/main -- pin.test.mjs` in the main checkout empty. Then one line appended to `<dir>/readiness.md`: `approvalState(dir).ok` false and its `recorded` differs from its `readiness` | `train-head-scratch.mjs#addOwnedPinChange` read through `deliver-check.mjs#approvalState`; suite `train-head.test.mjs`, on the fake git by default | AC-1, AC-2 |
| M1 | `fast-suite AC-8 the repository's map gives each hook script its direct entry` (existing) | `map.direct` equals `DIRECT_ENTRIES` with the helper's line, and the helper has a decision | the data of `scripts/test-map.json`; suite `test-suite.test.mjs` | AC-3 |
| M2 | `selective-tests-by-map-2 AC-9 AC-2 T-16 the repository's own map has no problem, ...` (existing, not edited) | the edited map has no M1 to M8 problem | `scripts/test-suite.mjs#mapProblems`; suite `test-suite.test.mjs` | AC-3 |

S1 sits after J4, under a section comment naming its invariant, its layer and its suite (CLAUDE.md). It
imports `approvalState` from `./deliver-check.mjs` and `addOwnedPinChange` from
`./train-head-scratch.mjs`, and uses the file's `project`, `configOf`, `keyOf`, `NOTE`, `CL`, `entry`,
`git`, `readFileSync`, `writeFileSync` and `join`.

| AC | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.4 |
| AC-2 | 1.1, 1.2, 1.4 |
| AC-3 | 1.2, 1.4 |

## 1. The owned-pin case, its test and the map (phase 1)

- [x] 1.1 Red (AC-1, AC-2): in `plugins/openspec/hooks/train-head.test.mjs` the two import lines and S1, as "Tests" says; no other line of the file changes. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs --test-name-pattern="^train-head-gate S1 "` exits non-zero and its output names the missing module `train-head-scratch.mjs` (the red half: a task, not a gate); `git diff origin/main -- plugins/openspec/hooks/train-head.test.mjs` shows added lines only.
- [x] 1.2 Green (AC-1, AC-2, AC-3): `plugins/openspec/hooks/train-head-scratch.mjs` with `addOwnedPinChange` as "The how" says; in `scripts/test-map.json` the helper's `files` and `direct` keys; in `plugins/openspec/hooks/test-suite.test.mjs` the helper's `DIRECT_ENTRIES` line. Check: the 1.1 command exits 0 with S1 passing; `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --test-name-pattern="^(fast-suite AC-8 |selective-tests-by-map-2 AC-9 AC-2 T-16 )"` exits 0 with both tests passing; `git status --short` lists the new helper untracked and only the four files of "The how" changed outside `openspec/`.
- [x] 1.3 Conductor: the touched test file alone, `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` and `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs`, each exit 0 (every existing case and S1), and `openspec validate scratch-owned-pin --type change --strict`, exit 0, their outputs saved under `openspec/changes/scratch-owned-pin/proof/`.
- [ ] 1.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, its `selected` lines (among them `selected plugins/openspec/hooks/train-head.test.mjs by ...` naming `plugins/openspec/hooks/train-head-scratch.mjs`) and its `suite:` line saved under `openspec/changes/scratch-owned-pin/proof/`; covers AC-1, AC-2, AC-3.
- [ ] 1.5 Conductor: hand the proof to `devkit-core:pr-verifier`, which writes `evidence.md` with one row per gate part (the `--own-files` run, `check.py`, the test file alone on the fake and on real git, the validate run) and one per acceptance criterion (AC-1 to AC-3), committed before the first review round.

## Workflow follow-up

- No whole-suite run on the branch: the delivery train runs `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py` at the merge.
- Before `enable-auto-merge`, the delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry and no ADR number to write.
- The archive ticks the `scratch-owned-pin` line of `openspec/roadmaps/train.md`.
- A real implementer run on the case (requirements.md, Out of scope) is a later change's work; the retro may propose its roadmap line.
