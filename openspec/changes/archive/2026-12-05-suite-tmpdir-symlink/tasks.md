<!-- devkit-stage tasks result=passed attempt=1 commit=1355d22b2bc570f659316739a0e35b2ce33399f5 -->
# Tasks

Change: `suite-tmpdir-symlink` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `1355d22b` on `main` `4cdd24e1`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4).

Work only in this change's worktree, on its branch. The implementer makes no design choice: the one
edited line and its comment are fixed in H-2. No product script is edited (AC-4); the only edited file
outside `openspec/changes/suite-tmpdir-symlink/` is
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`. No test is added, removed or renamed,
so `scripts/test-map.json` is not edited. No task bumps a version, edits a `CHANGELOG.md` line or a CI
pin, or writes an ADR: `release.md` carries the release (`packs: []`). `CLAUDE.md` is never edited.

Every run of this plan is a background command of the tool (never with a shell `&`), on the fake git
(no `DEVKIT_SUITE_GIT`). Before a run, `df -h /` shows free space, and while
`/var/tmp/devkit-suite/whole-suite.lock` exists no run starts (`while [ -e
/var/tmp/devkit-suite/whole-suite.lock ]; do sleep 30; done` first). The direct `node --test` runs of
AC-1 to AC-3 make their folders under the `TMPDIR` they are given and the file's `test-tmp.mjs` removes
them; `ls /var/tmp/devkit-suite/` after each run shows no new `devkit-*` folder of this run. The suite
gate is written without a prefix; on this machine it runs as
`env TMPDIR=/private/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` (the memory note on
the socket path; `scripts/test-suite.mjs` also falls back to `/private/tmp` by itself). Proof files are
saved, as printed, under `openspec/changes/suite-tmpdir-symlink/proof/`; scratch output lives in the
session's scratchpad, never in the tree. End every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `symlinked-tmpdir-case` | 1.1, 1.2, 1.3 |
| AC-2 | `real-tmpdir-case` | 1.3 |
| AC-3 | `whole-file-both-tmpdirs` | 1.1, 1.4 |
| AC-4 | `no-behaviour-change` | 1.2, 1.5, 1.6 |

## The how

**H-1 The defect, measured at the plan base (`1355d22b`).** `nextAction` of
`plugins/openspec/hooks/change-loop.mjs` takes the change's root from `locate`, which returns
`realpathSync(own.path)` for a worktree, `realpathSync(start)` for the checkout it runs in, or
`mainRoot(start)`, the parent of git's `--path-format=absolute --git-common-dir`, which git reports
resolved; `budgetOf` joins that root into `file`, so `params.file` of the `waiting-budget` end is a
resolved path (measured below). The fixture `cappedRun` of the test file returns `file: join(root, 'openspec', 'changes',
'feat', '.openspec.yaml')`, where `root` comes from `planChange`, made by `tmpFolder` under `tmpdir()`,
not resolved. With `TMPDIR=/var/tmp/devkit-suite` the two differ by the `/private` prefix. Runs of the
whole file alone at `1355d22b` on 2026-12-05 (about 48 s each):
`TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`
exits 1 with 165 tests, 164 pass, 1 fail (`change-budget AC-1 next at the cap prints the run line and the
end line and exits 1`, line 745, actual `/private/var/tmp/devkit-suite/devkit-deliver-<x>/openspec/changes/feat/.openspec.yaml`,
expected `/var/tmp/devkit-suite/devkit-deliver-<x>/...`); with `TMPDIR=/private/var/tmp/devkit-suite` it
exits 0 with 165 of 165. So the one case is the whole of AC-3's scope in this file.

**H-2 The edit.** In `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, test
`change-budget AC-1 next at the cap prints the run line and the end line and exits 1` (line 737), the
last assertion (line 745) becomes:

```js
  // The loop reports the change's resolved root (locate of change-loop.mjs), so the expected file is resolved too: TMPDIR may go through a symbolic link.
  assert.deepEqual([action.params.spent, action.params.cap, action.params.file], [1000, 1000, realpathSync(t.file)]);
```

`realpathSync` is already imported on line 6. The fixture `cappedRun`, its returned `file` and every
other test stay as they are: `change-budget AC-2 the reply says ...` compares the reply with the
action's own `params.file` and checks `endsWith('/openspec/changes/feat/.openspec.yaml')`, both
indifferent to the prefix; `change-budget AC-6 ...` reads no path. No product file, fixtures module or
`test-tmp.mjs` changes, so `CONTRIBUTING.md`'s two whole-suite runs for a fixtures change do not apply.

**H-3 Tests that pin the edited text.** `git grep -n "next at the cap"` at the plan base finds only the
test's own line 737 (and this change's records and the roadmap line); `git grep -n
"remote-state-budget"` finds comments and the stem lists of `plugins/openspec/hooks/test-suite.test.mjs`
(lines 1167, 1205, 1215, 1283), which name the file, not its content. The map's four `scanners`
(`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`) read every test file;
`test-tmp.test.mjs` refuses a raw `mkdtempSync` or `tmpdir()` call, and the edit adds neither. They are
selected by the gate (S8 of `selectTests`) and prove it.

**H-4 Estimate and risks.** Estimate: optimistic 0.5 h, likely 1 h, pessimistic 2 h, of which about
10 minutes are runs (two whole-file runs of about 48 s, two lone-case runs, the gate).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| before-run proof (1.1) | 0.1 | Testing | LOW |
| the edit (1.2) | 0.1 | Core | LOW |
| lone-case and whole-file proofs (1.3, 1.4) | 0.3 | Testing | LOW |
| AC-4 diff proof (1.5) | 0.1 | Testing | LOW |
| gate and evidence row (1.6) | 0.4 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A base merge before readiness changes the case or `locate` | LOW × LOW | the conductor merges `origin/main` before the readiness round; a merge that touches the file or `locate` redoes 1.1 to 1.5 on the merged head |
| A whole-file run under the symlinked `TMPDIR` fails another case after the merge | LOW × MEDIUM | 1.4 saves both runs; a new failure of the same kind in this file is fixed the same way in this change (AC-3), any other failure stops the task and is reported to the coordinator |
| The machine is loaded or a whole-suite lock is held | MEDIUM × LOW | the lock wait and `uptime` before each run; a timing has no criterion here |

Assumptions: the fake git is the default (ADR 0041), and on it, as on real git, the root `locate` gives
is resolved (H-1, measured at the plan base); `/var` is a symbolic link to `/private/var` on this
machine (macOS); the Linux CI has no such link, so CI does not exercise AC-1 (the guard test is out of
scope, `requirements.md`).

## 1. The fix and its proofs (phase 1)

- [x] 1.1 Before the edit, record the red run (AC-1, AC-3): `TMPDIR=/var/tmp/devkit-suite node --test
  plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, output as printed with a first line
  `# before the edit, at <git rev-parse HEAD>, TMPDIR=/var/tmp/devkit-suite` and a last line `# exit
  <code>`, saved as `openspec/changes/suite-tmpdir-symlink/proof/before-symlinked.txt`. This run is
  expected to fail; it is no gate. Check: the file ends `# exit 1`, and its summary reads `tests 165`,
  `pass 164`, `fail 1` with the failing case named and its `/private/var` against `/var` diff shown.
- [x] 1.2 Edit the assertion as H-2 states, in
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` only (AC-1, AC-4). Check: `git diff
  -- plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` shows one added comment line and
  one changed assertion line in that test, nothing else; `git status --short` lists no other file outside
  `openspec/changes/suite-tmpdir-symlink/`.
- [x] 1.3 The lone case under both `TMPDIR`s (AC-1, AC-2): run
  `TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern="^change-budget AC-1 next at the cap"
  plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, then the same with
  `TMPDIR=/private/var/tmp/devkit-suite`, both saved in
  `openspec/changes/suite-tmpdir-symlink/proof/lone-case.txt`, each section headed `# <command>` and ended
  `# exit <code>`. Check: both sections end `# exit 0` with `tests 1`, `pass 1`, `fail 0`.
- [x] 1.4 The whole file under both `TMPDIR`s (AC-3): `TMPDIR=/var/tmp/devkit-suite node --test
  plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, then the same with
  `TMPDIR=/private/var/tmp/devkit-suite`, saved as `proof/whole-file-symlinked.txt` and
  `proof/whole-file-resolved.txt`, each headed `# <command> at <git rev-parse HEAD>` and ended
  `# exit <code>`. Check: both end `# exit 0` with `tests 165`, `pass 165`, `fail 0`.
- [x] 1.5 The no-behaviour-change proof (AC-4): `git diff --name-only origin/main -- plugins scripts` and
  `git status --short -- plugins scripts`, saved with their commands in
  `openspec/changes/suite-tmpdir-symlink/proof/no-product-change.txt`. Check: the only path either lists
  is `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`.
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1,
  AC-3, AC-4); its `selected` lines and `suite:` line are its own `pass` row in `evidence.md` (the
  selection is the edited file and the four `scanners` of H-3).

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan); a
  merge that touches the edited file or `locate` of `change-loop.mjs` redoes 1.1 to 1.5 on the merged head.
- The pr-verifier writes `evidence.md`: AC-1 and AC-2 from `proof/lone-case.txt`, AC-3 from the two
  whole-file proofs with `proof/before-symlinked.txt` as the red run, AC-4 from
  `proof/no-product-change.txt`, and the gate as its own `pass` row with its `selected` and `suite:` lines.
- The retro adds a follow-up line for any other test file found comparing a `/var` path with a resolved
  one, and may propose the Linux guard test that builds its own symbolic link (`requirements.md`, out of
  scope).
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
