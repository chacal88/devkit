<!-- devkit-stage tasks result=passed attempt=1 commit=369eb1fe6cdd8253d5b38d4e57e496305c524d2a -->
# Tasks

Change: `train-pr-guard-several-changes` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `release.md`, `specs/roadmap-conductor/spec.md`). Plan base:
`369eb1fe` on `main` `0c9f6b57`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: the
messages, the read and the import are fixed in H-2 to H-5. Outside `openspec/changes/train-pr-guard-several-changes/`
the only files edited are `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard.test.mjs`
and `docs/openspec-flow.md`. No version, `CHANGELOG.md` line, CI pin or ADR number is written (ADR 0034:
the delivery reads `release.md`). Before every test run below, check that
`/var/tmp/devkit-suite/whole-suite.lock` does not exist and wait (run nothing) while it does; check it
again after the run, and if it appeared during the run, run the step again once it is gone. No
whole-suite run is made by this change.

## How

- **H-1 The site.** `guardBash`'s `gh pr create` loop, `plugins/openspec/hooks/guard.mjs` lines 1819 to
  1830 at the plan base: the head is read (`prHead`), a head matching `^train\/\d+$` reads
  `liveTrainClaim(root)`, the holder with no role `continue`s, and a live claim or `inTick(input)` is
  refused with the existing text. Today the rest falls through to `changeAt(root)` and `prViolation`.
  After this change, a train head that reaches past the two existing lines (so no live claim and not in
  a tick) is judged by H-4 alone and never reaches `changeAt` or `prViolation`. The loop does not wait
  for H-4: it records the head in a list `trainHeads` and `continue`s, and after the loop `guardBash`
  returns `judgeTrainHeads(trainHeads)` when the list is not empty (H-2). So every other segment is
  judged in order and synchronously as today, and the train head's verdict comes after the loop's: a
  command that holds a train head and a segment another rule refuses is refused by the other rule
  first. The two existing lines and the comment's
  reference to D-39 stay. The comment above them gains one clause: outside a conducted train the
  train's pull request is judged by its record (this change).
- **H-2 The import.** `parseTrainRecord` (`plugins/openspec/hooks/deliver-check.mjs` line 1402) is
  reused unchanged, reached by `await import('./deliver-check.mjs')` inside the train branch only, as
  `ci()` already does (`guard.mjs` lines 2203 to 2216). `guardBash` stays a plain `function`: it
  returns `undefined` on every path but one, and a promise only when `trainHeads` is not empty, that
  is `judgeTrainHeads(trainHeads)`, an `async function` that awaits `trainRecordProblem` (async, H-4)
  for each head and calls `block` on the first problem. Its callers, every one (searched in
  `plugins`, `scripts`, `docs` and `.compozy`): the dispatch line `else if (mode === 'bash')
  guardBash(readStdin())` (`guard.mjs` line 2236) is the only one, and the tests reach it through the
  spawned process, never by import (`guardBash` is not exported). That line is not edited and stays
  unawaited, as its comment requires: the promise it drops is the one whose pending import keeps the
  process alive, so the hook's exit path waits for it (node exits when the loop drains, or at
  `block`'s `process.exit(2)`). An unhandled rejection exits 1, as an uncaught throw does today. No static import is added to
  `guard.mjs`. The dynamic import runs after both modules have loaded, so no ESM cycle is evaluated
  half-way. Rejected: a static `import { parseTrainRecord } from './deliver-check.mjs'`. It contradicts
  the rule that `guard.mjs` imports no module of the pack (helper-conductor D-39 point 1; the comment at
  `guard.mjs` lines 2203 to 2205), and it loads `deliver-check.mjs` and `merge-setup.mjs` on every
  hook call. Rejected: a new `plugins/openspec/hooks/train-record.mjs`. `guard.mjs` or
  `deliver-check.mjs` would import a file that consumer CI does not download: the template downloads
  three files (`plugins/openspec/skills/devkit/templates/devkit-reviews.yml` lines 21 to 23), and
  `push-after-refused-commit`'s release note kept that invariant. If the dynamic import does not work
  as stated, the implementer stops and reports to the coordinator, and does not create a new module.
- **H-3 The messages.** Each is passed to `block` as written, with `<n>` the head's number and `<m>` the
  record's `n`:
  - M-absent: `the pull request of train/<n> needs its train record: the branch train/<n> holds no openspec/trains/<n>.md`
  - M-number: `the pull request of train/<n> needs its train record: openspec/trains/<n>.md on train/<n> is the record of train <m>`
  - M-error: `the pull request of train/<n> needs its train record: openspec/trains/<n>.md on train/<n> cannot be read (<error>)`, with `<error>` the `error` string `parseTrainRecord` returned
  - M-reader: `the pull request of train/<n> needs its train record: deliver-check.mjs, which reads it, could not be loaded beside guard.mjs (<message>)`, with `<message>` the import error's `message`
  None of them contains `several active OpenSpec changes`.
- **H-4 The read.** One function of `guard.mjs`, `trainRecordProblem(root, n)`, placed after
  `liveTrainClaim`. It is not exported, and it is the only caller of the read. It returns null or one
  of H-3's texts, in this order:
  1. The folder is `dirname(commonDirOf(root))`, the clone's main checkout, whose refs every worktree
     shares. A null common dir gives M-absent.
  2. It reads `gitRead(folder, ['show', 'train/<n>:openspec/trains/<n>.md'])` (`guard.mjs` line 402,
     through the git seam, ADR 0041 decision 1), the same branch-and-path form `train-loop.mjs` checks
     with `cat-file -e` (lines 525 and 896). Any failure (no branch, no file) gives M-absent.
  3. The import of H-2: a failure gives M-reader.
  4. `parseTrainRecord(text)` with an `error` gives M-error. This covers an empty file, a missing or
     malformed header line, and a fenced block that never closes: the reader already returns an
     `error` for each, and no parser is written or moved.
  5. A record whose `n` is not `<n>` gives M-number. Otherwise the result is null.
- **H-5 The test fixture.** In `guard.test.mjs`, beside `TRAIN_PR` (line 2639), one constant
  `TRAIN_RECORD = (n) => ...` holds the smallest record `parseTrainRecord` reads: the line
  `<!-- devkit-train n=<n> base=main result=passed -->`, a `## Boarded` heading, the six-cell header row
  `Order | Kind | Change | Pull request | Head | Boarded at`, its `---` row and one row
  `1 | change | item-g | #81 | <forty 1s> | 2026-12-06T10:00:00Z`, with the id and the head in
  backticks. It is written inline, not imported from `delivery-train-fixtures.mjs`, so the guard's test
  file loads no delivery module. One helper `trainBranchWith(root, n, files, { archive })` creates
  `train/<n>` from `main` with `gitIn`, writes `files` (`put`) and, when `archive` is set, moves each
  active change folder under `openspec/changes/archive/2026-12-06-<id>/`. It commits (`commitAll`) and
  switches back to `main`. An unreadable record is `TRAIN_RECORD(3)` without its first line, which
  `parseTrainRecord` reports as `the train record does not start with the <!-- devkit-train ... --> line`.
- **H-6 The documents.** `docs/openspec-flow.md` line 310, the sentence ending `... a session that is no
  tick's with no live train claim keeps the rule of the table (a typed \`/devkit train\` is not
  widened).`, becomes: with no live train claim, a session that is no tick's opens it when the branch
  `train/<n>` holds its record `openspec/trains/<n>.md` of train `<n>`, whatever changes are active and
  in whichever folder of the clone, and is refused naming the missing or invalid record otherwise. Line
  370's `gh pr create` row gains the same clause after `... while a tick or a live train claim is in
  play`. No test reads either sentence (searched below).

## Tests

**Search of the replaced rule (a).** Every suite was searched (`plugins/*/hooks/*.test.mjs`,
`plugins/core/skills/*/scripts/*.test.mjs`, `scripts/`, `.compozy/`) for `several active OpenSpec
changes`, `opened only by the tick`, `train's live claim`, `--head train`, `head train/`, `prViolation`,
`liveTrainClaim`, `keeps the rule of the table` and `is not widened`. Only `guard.test.mjs` pins the
guard's `train/<n>` rule. Read and found not to pin it:
`plugins/openspec/hooks/deliver-check-items.test.mjs:148` (`gh pr create --fill` in a `gitRepo` on
`main`: the head is `main`, no train) and the `gh pr create` tests of
`plugins/openspec/hooks/project-loop-start.test.mjs` (lines 348, 401, 417, 457, 464: slice branches,
judged by the slice contract before the train rule). `plugins/openspec/hooks/delivery-train-next.test.mjs:98`
asserts the command `open-train-pr` gives, not the guard's verdict. `guard.test.mjs:2865` asserts the
several-changes text for an unreadable patch, not a pull request. `guard.test.mjs:2638` is a comment.

**Each test's invariant, layer and suite (b).** Layer: the `PreToolUse` `Bash` hook `guard.mjs bash`,
spawned as a process (`run`, `prAs`). Suite: `plugins/openspec/hooks/guard.test.mjs`, section "conductor
train pr" (lines 2638 to 2710). It runs on the git its runner gives (ADR 0041): the fake under
`scripts/test-suite.mjs`, which answers `show <rev>:<path>` and `worktree add` (`scripts/git-fake.mjs`
`cmdShow`, line 2121), and real git in the lone runs of 1.2, 1.4 and 1.6 and on the train. "Before"
is the plan base and "after" is this change. T0 to T8 are new or rewritten; K1 to K4 are kept unedited.

| Id | Test (name starts `conductor train pr:`) | Invariant | AC | Before | After |
|---|---|---|---|---|---|
| T0 | rewrites line 2689's test: `with no live train claim, a session that is no tick's opens train/<n>'s pull request on its record, with two, one or no active change` | outside a conducted train, a train's pull request with a valid record passes whatever changes are active | AC-1 | fails (two: several-changes; one: review not approved) | passes |
| T1 | `with no live train claim and outside a tick, no train/<n> branch or a branch with no record is refused naming the record, with two or no active change` | no record, no pass; the several-changes text never answers a train head | AC-2 | fails (several-changes; none: passes) | passes, M-absent |
| T2 | `... a record of another train is refused naming its number` | the record must be the head's own | AC-2 | fails | passes, M-number with 4 |
| T3 | `... a record parseTrainRecord cannot read is refused with its reason` | an unreadable record is no record | AC-2 | fails | passes, M-error |
| T4 | `... guard.mjs alone, without deliver-check.mjs, refuses the train's pull request naming the reader` (a copy as line 286's test makes) | the guard fails closed when it cannot read the record | AC-2 | fails (several-changes) | passes, M-reader |
| T5 | `with no live train claim and outside a tick, a head that is no train keeps the several-changes refusal` (`--head feat`, `--head=train/x`) | only `^train/\d+$` heads leave the change rule | AC-3 | passes | passes |
| T6 | `a valid record does not open train/<n>'s pull request to another session while the claim is live, nor to a tick's session with no claim` | the record never overrides the claim and tick rules | AC-4 | passes | passes |
| T7 | `the root checkout and the train's worktree give the same verdict on the same input` (`train/3` with a record and the changes archived, `train/4` archived with no record, each with a linked worktree) | the verdict does not depend on the folder | AC-5 | fails (root refused, worktree passes) | passes |
| K1 | line 2644 (the holder passes with two or one active change) | the holder's pull request passes whatever is active | AC-4 | passes | passes, not edited |
| K2 | line 2652 (the head's forms; `feat` and `train/x` keep the change rule with a claim and a tick) | the head is read the same way | AC-3 | passes | passes, not edited |
| K3 | line 2665 (refusals to others, agents, ticks with no claim, stale or named-roadmap claims) | the D-39 refusal is unchanged | AC-4 | passes | passes, not edited |
| K4 | line 2698 (a change branch's pull request while the train claim is live) | a change's pull request keeps the change rule | AC-3 | passes | passes, not edited |

T1 also asserts `doesNotMatch(/several active OpenSpec changes/)` on each refusal, and so do T2 to T4.
T6 builds `train/3` with `TRAIN_RECORD(3)` and asserts `TRAIN_REFUSAL` for the two cases. T7 asserts that
the exit codes are equal and the stderr texts identical between the two folders, for each of `train/3`
(both 0) and `train/4` (both 2, M-absent).

## Risks, assumptions, effort

| Risk | P × I | Mitigation |
|---|---|---|
| The deferred train verdict changes the order of an exit for another segment | LOW × MEDIUM | `guardBash` stays synchronous for every other branch; only a command with a train head returns a promise, judged after the loop; `block` calls `process.exit(2)` as before; 1.11 runs the real hook on a command another rule refuses; the whole of `guard.test.mjs` runs alone in 1.6 |
| The dynamic import fails under the fake git preload or a symlinked plugin path | LOW × MEDIUM | `ci()` already imports the same file the same way and its symlink test passes (line 286); H-2 stops the work rather than widening it |
| A train branch deleted locally while its worktree is kept is refused M-absent | LOW × LOW | the loop gives `open-train-pr` only with the train's worktree on its branch (`train-loop.mjs` lines 906 to 912); the refusal names the record, and the train's drive ends blocked as for any refusal |
| A sibling change edits `guardBash` before this one merges | LOW × MEDIUM | the conductor merges `origin/main` before the readiness round (Workflow follow-up) |

Assumptions: refs live in the common dir and every worktree of a clone shares them, so the read from
the main checkout gives the same answer in every folder (git's worktree model). `parseTrainRecord`'s
`n` is a `Number`, compared with the head's number read as a `Number`. Every train the loop pushes
holds its record (`train-loop.mjs` lines 896 to 899). The fake git answers every git command the new
tests give (`switch -c`, `mv`, `worktree add`, `show <rev>:<path>`); a command it refuses fails the test
naming it (ADR 0041 decision 3), and the implementer then reports to the coordinator rather than
changing the fake.

Estimate: optimistic 3 h, likely 4 h, pessimistic 6 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| T0 to T7 and the fixture (1.1, 1.2) | 1.5 | Testing | LOW |
| The rule in `guard.mjs` (1.4) | 1 | Core | LOW |
| `docs/openspec-flow.md` (1.5) | 0.25 | Documentation | LOW |
| The real runs and the lone run (1.3, 1.6, 1.7) | 0.75 | Testing | LOW |
| The gate (1.9) | 0.5 | Testing | LOW |

## 1. The train's pull request judged by its record (phase 1, test-first)

- [x] 1.1 Write T0 to T7 and H-5's fixture in `plugins/openspec/hooks/guard.test.mjs`, in the
  "conductor train pr" section. Rewrite line 2689's test as T0 and leave K1 to K4 unedited (AC-1 to
  AC-5). Check: `git diff --stat -- plugins` lists only `guard.test.mjs`, and `git diff` on it changes
  no line of K1 to K4.
- [x] 1.2 The red run, before any edit of `guard.mjs` (expected to fail; no gate): `env
  TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern="^conductor train pr"
  plugins/openspec/hooks/guard.test.mjs`. Save its output, headed `# <command> at <git rev-parse HEAD>`
  and ended `# exit <code>`, as `openspec/changes/train-pr-guard-several-changes/proof/red.txt`.
  Check: it ends `# exit 1`; T0, T1, T2, T3, T4 and T7 fail; T5, T6 and K1 to K4 pass.
- [x] 1.3 The real run before the edit (AC-5, the defect). Run the worktree's own
  `plugins/openspec/hooks/guard.mjs bash` with real git in a fresh temporary folder outside the
  repository (`mktemp -d`). The folder holds a clone `clone` made by `git init -q -b main`, holding
  `openspec/config.yaml` (`schema: devkit`) and two active changes `item-g` and `item-k` (each a
  `.openspec.yaml` with `schema: devkit`), committed. Branch `train/3` archives both folders under
  `openspec/changes/archive/2026-12-06-<id>/` and adds `openspec/trains/3.md` (H-5's record of train 3).
  Branch `train/4` archives both with no record. Each branch has a linked worktree (`git worktree add`),
  and no `devkit/roadmap-run.json` exists in the common dir, so there is no claim. Each run pipes
  `{"cwd":"<folder>","tool_name":"Bash","tool_input":{"command":"gh pr create --base main --head train/<n> --title t --body-file x"},"session_id":"S-proof"}`
  into it with `DEVKIT_BRANCH`, `DEVKIT_CHANGE`, `GITHUB_HEAD_REF` and `DEVKIT_BYPASS` unset and no
  `transcript_path`, so the session is not in a tick. There are four runs: (`clone`, `train/3`),
  (`train/3`'s worktree, `train/3`), (`clone`, `train/4`) and (`train/4`'s worktree, `train/4`). Save
  each command, its stdout, its stderr and `# exit <code>`, with the setup commands, as
  `openspec/changes/train-pr-guard-several-changes/proof/real-run-before.txt`. Check: both `clone`
  runs exit 2 with `several active OpenSpec changes (item-g, item-k)`, and both worktree runs exit 0
  (the verdicts differ).
- [x] 1.4 The rule in `plugins/openspec/hooks/guard.mjs` as H-1 to H-4 state (AC-1 to AC-4): the
  `trainHeads` list and `judgeTrainHeads` (`guardBash` stays sync), the dynamic import in the train branch, `trainRecordProblem` and the four
  messages. Check: `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern="^conductor train
  pr" plugins/openspec/hooks/guard.test.mjs` passes every test it selects; `git diff --
  plugins/openspec/hooks/guard.mjs` adds no `import ... from` line and does not make `guardBash` `async`.
- [x] 1.5 The two sentences of `docs/openspec-flow.md` as H-6 states (AC-1, AC-2, AC-5). Check:
  `python3 scripts/check.py` passes; `git diff -- docs/openspec-flow.md` changes only lines 310 and 370.
- [x] 1.6 The touched test file alone: `env TMPDIR=/var/tmp/devkit-suite node --test
  plugins/openspec/hooks/guard.test.mjs`. Save its output, headed as in 1.2, as
  `openspec/changes/train-pr-guard-several-changes/proof/guard-test-alone.txt`. Check: it ends `#
  exit 0` with `fail 0`. No other test file is touched, so no other lone run is owed (`deliver-check.mjs`
  and `train-loop.mjs` are not edited).
- [x] 1.7 The real run after the edit (AC-5, AC-1, AC-2): the four runs of 1.3, on a setup built the
  same way, with the edited `guard.mjs`. Save them as
  `openspec/changes/train-pr-guard-several-changes/proof/real-run-after.txt`. Check: both `train/3`
  runs exit 0; both `train/4` runs exit 2 with the same stderr, M-absent for `train/4`; no run prints
  `several active OpenSpec changes`.
- [x] 1.8 The scope check: run `git diff --name-only origin/main` and `git status --short`, with their
  commands, and save them as `openspec/changes/train-pr-guard-several-changes/proof/scope.txt`. Check:
  outside `openspec/changes/train-pr-guard-several-changes/` the only paths are
  `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard.test.mjs` and
  `docs/openspec-flow.md`, and `scripts/test-map.json` is not among them (no test file added or moved).
- [x] 1.10 The spec delta states the refusal of a train head with no record, no live claim and no
  active change as its own scenario (the coordinator's requirement). Check:
  `specs/roadmap-conductor/spec.md` has the scenario "No record and no active change".
- [x] 1.11 A real hook run of a refusal for an unrelated rule, before and after the edit. Same
  temporary-folder method as 1.3 (real git, no claim, no tick, the variables unset): in `clone`, pipe
  `{"cwd":"<clone>","tool_name":"Bash","tool_input":{"command":"git push origin main"},"session_id":"S-proof"}`
  into `guard.mjs bash` and keep the exit code and stderr (if `git push origin main` is not refused
  there, use another refusal the guard gives today, found by running it, and say which). Run it once
  with `guard.mjs` of the plan base (`git show HEAD:plugins/openspec/hooks/guard.mjs` copied beside
  its `deliver-check.mjs` and `merge-setup.mjs` in a scratch folder) and once with the edited file.
  Add a third run of the same kind: one command holding both the refused unrelated segment and
  `gh pr create --head train/3`, which must exit 2 with the unrelated message in both runs. Save
  everything as `openspec/changes/train-pr-guard-several-changes/proof/real-run-unrelated.txt`. Check:
  exit code and stderr of the unrelated refusals are identical before and after; the real-run-after
  run of 1.7 for `train/3` exits 0 after its import resolved (the process waited for the promise).
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files && python3 scripts/check.py`
  green (AC-1 to AC-5). Run it as a background command of the tool and only while
  `/var/tmp/devkit-suite/whole-suite.lock` does not exist. Its `selected` lines and `suite:` line are
  their own `pass` row in `evidence.md`.

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan). A
  merge that brings an edit of `guardBash`, of `parseTrainRecord` or of the "conductor train pr"
  section moves H-1's line numbers and the test table in the same commit as the merge, and redoes 1.2
  if it lands before the edit, or 1.6, 1.7 and 1.9 if it lands after.
- The pr-verifier writes `evidence.md`. AC-1 to AC-4 come from `proof/guard-test-alone.txt` (T0 to T6,
  K1 to K4), with `proof/red.txt` as the red run. AC-5 comes from T7, `proof/real-run-before.txt` and
  `proof/real-run-after.txt`. The gate is its own `pass` row with its `selected` and `suite:` lines,
  and the lone run is its own row.
- The delivery reads `release.md` (`devkit-openspec: patch`) and writes the version, the `CHANGELOG.md`
  entry and the CI pin at the merge.
- The train runs the whole suite on real git at the merge.
- The other D-39 follow-up (the owner's roadmap-line pull request on a branch named after no change,
  with several active change folders) stays a roadmap line; this change does not touch it.
