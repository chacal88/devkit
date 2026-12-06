<!-- devkit-stage tasks result=passed attempt=1 commit=ada0164984dcc45b0b378545120a5d4570f01c50 -->
# Tasks

Change: `train-pr-typed-and-roadmap-line` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (`proposal.md`, `requirements.md`, `release.md`, `specs/roadmap-conductor/spec.md`). Plan
base: `ada01649` on `main` `5cd90fd8`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-5).

Work only in this change's worktree, on its branch. The implementation is already drafted, uncommitted,
in the worktree: each task below re-verifies the draft against its H item and its check, fixes the
draft where it differs, and only then is ticked. Outside `openspec/changes/train-pr-typed-and-roadmap-line/`
the only files edited are `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard.test.mjs`
and `docs/openspec-flow.md`. No version, `CHANGELOG.md` line, CI pin or ADR number is written (ADR 0034:
the delivery reads `release.md`). No test file is added or moved, so `scripts/test-map.json` is not
edited. Before every test run below, check that `/var/tmp/devkit-suite/whole-suite.lock` does not exist
and wait (run nothing) while it does; check it again after the run, and if it appeared during the run,
run the step again once it is gone. No whole-suite run is made by this change.

## How

- **H-1 The site.** `guardBash`'s `gh pr create` loop in `plugins/openspec/hooks/guard.mjs`: after the
  slice case and after the `train/<n>` case (which `continue`s for every train head), and before
  `const ch = root && optedIn(root) && changeAt(root);`, one line:
  `if (root && optedIn(root) && roadmapOnlyHead(root, head)) continue;`, with a one-line comment above
  it naming the owner's roadmap-line pull request. `head` is the value the loop already computed with
  `prHead` (so `--head`, `-H`, `--head=` and an `<owner>:` prefix are read as for the train case, and
  with no flag it is the checkout's branch). The slice and train cases are not edited, and they run
  first, so their heads never reach the new line (AC-5).
- **H-2 The read.** One function `roadmapOnlyHead(root, head)` placed right above `prViolation`, not
  exported. It returns `false` when `defaultRef(root)` is null or `head` is empty; otherwise it runs
  `gitRead(root, ['diff', '--name-only', `${base}...${head}`])` (the git seam, ADR 0041 decision 1),
  splits the output on newlines with empty lines dropped, and returns `true` only when the list is not
  empty and every entry passes `isRoadmapFile` (the existing export of `guard.mjs`, ADR 0039 decision
  1: `openspec/roadmap.md`, or `openspec/roadmaps/<name>.md` with `isRoadmapName(<name>)`). Any thrown
  error returns `false`. So an empty diff, any other file, no default ref, a head git cannot resolve
  and a git failure all fall through to today's `changeAt` and `prViolation` (AC-2, AC-3). The
  three-dot range compares the head with its merge base, so a roadmap branch cut before later commits
  of `main` still lists only its own files. No other function is written; `isRoadmapFile`, `prHead`
  and `defaultRef` are reused unchanged.
- **H-3 The tests.** Nine tests appended at the end of `plugins/openspec/hooks/guard.test.mjs`, each
  named starting `roadmap line pr: `, preceded by a comment naming the change, the invariant (the
  head's changed files are all roadmap files; an empty diff, any other file, an unreadable comparison
  or a missing head keep today's judgement) and the layer (guard hook, `gh pr create`). They reuse the
  file's `activeSets`, `projectOf`, `prAs`, `put`, `commitAll` and `gitIn`, plus one helper
  `roadmapBranchWith(root, name, files, { origin = true })` (points `refs/remotes/origin/main` at
  `main` unless `origin` is false, creates `name` from `main`, commits `files` when there are any,
  switches back to `main`) and the constants `ROADMAP_PR(head)` and
  `SEVERAL = /several active OpenSpec changes \(item-g, item-k\)/`. The rows:

  | Test (after `roadmap line pr: `) | Input | Expected | AC |
  | --- | --- | --- | --- |
  | `a head that changes only roadmap files opens its pull request with two, one or no active change` | head `roadmap-line` changing `openspec/roadmaps/coordinator.md` and `openspec/roadmap.md`, for each of `activeSets` | exit 0 | AC-1 |
  | `the head from -H, --head= and <owner>:<branch> is judged by its files too` | the same head given as `-H roadmap-line`, `--head=roadmap-line`, `--head me:roadmap-line`, two active | exit 0 | AC-1 |
  | `one file outside the roadmap files keeps the several-changes refusal and, with one active change, the review refusal` | head `mixed` adding `README.md` too | two active: exit 2 and `SEVERAL`; one active: exit 2 and `change "item-g": review not approved` | AC-2, AC-5 |
  | `a file that only looks like a roadmap file is not one (a nested path, another folder, a non-markdown file)` | head changing only `openspec/roadmaps/sub/x.md`, `docs/roadmap.md` or `openspec/roadmaps/x.txt`, two active | `SEVERAL` | AC-2 |
  | `the diff is taken against the merge base, so a main that moved on after the branch was cut does not count as a change of the head` | head `roadmap-line` changing only a roadmap file; then `main` commits `README.md` and `origin/main` follows | exit 0 (red with a two-dot diff, shown in `proof/red-two-dot.txt`) | AC-1 |
  | `with no --head the checked-out branch is the head` | no `--head`, the roadmap-only branch checked out (exit 0) and a mixed branch checked out (`SEVERAL`) | as stated | AC-1, AC-2 |
  | `a file renamed into a roadmap file still counts as a change of its old path` | `notes.md` of `main` moved by `git mv` to `openspec/roadmaps/coordinator.md`, two active | exit 2 and `SEVERAL` (red before the diff read `-z --no-renames`, as `roadmapOnlyHead` now reads it, the form `sliceProblems` already uses) | AC-2 |
  | `an empty diff keeps the several-changes refusal` | head `empty` with no commit of its own, two active | exit 2 and `SEVERAL` | AC-2 |
  | `a comparison that cannot be read (no origin default branch, or a head that does not exist) keeps the several-changes refusal` | no `refs/remotes/origin/main`; head `no-such-branch` | `SEVERAL` | AC-3 |

- **H-4 The tests that already pin these rules.** Searched before this plan: `several active OpenSpec
  changes` is asserted only in `plugins/openspec/hooks/guard.test.mjs` among the suite's test files;
  its `gh pr create` rows run on change branches, `main`, slice branches or `train/<n>` heads, and none
  has a head whose diff from `origin/main` is roadmap files only, so none is edited. The "conductor
  train pr" tests of `train-pr-guard-several-changes` and the slice tests of the same file pin AC-5
  and are not edited. No test file reads the text of the "Review and evidence before the PR" row
  (searched for the row's title and for `whatever changes are active` in `plugins` and `scripts`), so
  the doc clause breaks no test. No message is added or changed: the new branch only lets through.
- **H-5 The document.** `docs/openspec-flow.md` line 370, the "Review and evidence before the PR" row:
  after its last clause (`... and is refused naming the missing or invalid record otherwise`), one
  clause is appended before the closing ` |`, written as one line:

  ```text
  ; a pull request whose head differs from the default branch only by roadmap files (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md`) is the owner's roadmap-line pull request and is judged by that alone, whatever changes are active, while an empty diff, any other file or a comparison that cannot be read keeps the judgement above
  ```

  No other line of the document changes.

## 1. The roadmap-line pull request (phase 1)

- [x] 1.1 The nine `roadmap line pr: ` tests of H-3 at the end of `plugins/openspec/hooks/guard.test.mjs`, with the helper `roadmapBranchWith`, the constants `ROADMAP_PR` and `SEVERAL` and the comment naming the invariant and the layer (AC-1, AC-2, AC-3, AC-5). Red first, as the coordinator asked: with the guard.mjs rule of 1.2 set aside (the file restored from `HEAD` into a scratch copy, never by a destructive Git command on the worktree), run the six tests and save the output to `openspec/changes/train-pr-typed-and-roadmap-line/proof/red.txt`: the two tests that expect a pass fail, and the four negatives pass because they pin today's judgement (a negative that fails here is wrong); then 1.2 puts the rule back and the green output goes to `proof/green.txt`. Check: `git diff -- plugins/openspec/hooks/guard.test.mjs` only appends lines after the test `loop-place-and-evidence-followups AC-6 with several active changes ...` (no existing line changed), and the file holds exactly the nine names of H-3's table.
- [x] 1.2 The rule in `plugins/openspec/hooks/guard.mjs` as H-1 and H-2 state (AC-1, AC-2, AC-3, AC-5): `roadmapOnlyHead` above `prViolation` and the one line with its comment before `changeAt` in the `gh pr create` loop. Check: `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern="^(roadmap line pr|conductor train pr)" plugins/openspec/hooks/guard.test.mjs` passes every test it selects (the six of 1.1 and the train ones); `git diff -- plugins/openspec/hooks/guard.mjs` adds no `import` line, exports nothing new, and changes no line of the slice or `train/<n>` cases.
- [x] 1.3 The clause of H-5 in the "Review and evidence before the PR" row of `docs/openspec-flow.md` (AC-4). Check: `python3 scripts/check.py` passes; `git diff -- docs/openspec-flow.md` changes only line 370, and the line holds `roadmap-line pull request` and `whatever changes are active` after `invalid record otherwise`.
- [x] 1.4 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, its `selected` lines and `suite:` line copied into the evidence row; covers AC-1, AC-2, AC-3, AC-4 and AC-5.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied; the archive ticks the
  roadmap line `train-pr-typed-and-roadmap-line` in `openspec/roadmaps/coordinator.md`.
- Verify the archived result.
