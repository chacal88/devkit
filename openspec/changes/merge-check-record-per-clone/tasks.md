<!-- devkit-stage tasks result=passed attempt=1 commit=53e29e599fd6d3b80e0043f90126837c8835d166 -->
# Tasks

Change: `merge-check-record-per-clone` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md), the delta
[specs/change-coordination/spec.md](specs/change-coordination/spec.md)). Plan base: the branch at
`53e29e59`, cut from `origin/main` at `0c9f6b57`; `origin/main` is at `a2dc26d0` when the plan is
written (task 1.1 merges it).

Two phases: the read side first (the loop reads green only from the committed folder record, and the
review record lets its commit through), then the write side (the command commits the record) with its
documents; phase 2's tests drive the command and `next` through the reader phase 1 lands. Every check
passes on the uncommitted working tree (it compares with `git diff origin/main` and `git status`, never a
range ending at `HEAD`); the tests make their commits in their own scratch repositories. Test files run
through `node scripts/test-suite.mjs`, never a bare `node --test`. No task bumps a version, edits a
CHANGELOG line or a CI pin, or numbers an ADR: the delivery writes them from [release.md](release.md)
(ADR 0034).

**Suite rules** (every task that runs a test file, the gates included, and every agent brief that runs
one): check `df -h /` first; run no suite file while `/var/tmp/devkit-suite/whole-suite.lock` exists,
and check again after each run; start a run only when the 1-minute load average is under 8; run with
`env TMPDIR=/var/tmp/devkit-suite` and `--concurrency=3`; run it as a background command of the tool and
wait on its exit line, never with a shell `&`, and never `pkill` a run.

**Siblings.** implementer-hand-off-end and lite-plan-approval edit `change-loop.mjs` too. This change
edits only the functions and statements named under "The how"; the session merges `origin/main` before
the final verify (task 2.8), and runs the evidence gate again after any later merge of the base.

## The how (devkit-lite has no design stage)

**The merge-check record section of `plugins/openspec/hooks/change-loop.mjs`** (under
`// ---- the merge-check record (post-merge-validate D-2)`; every git call goes through `tryGit` or
`gitRun`, both on the seam `execGit`, ADR 0041):

- `mergeCheckFile(root, id)`, `MERGE_CHECK_RESULTS` and `redsAfter`: unchanged. The per-clone file stays
  where it is, written for every result as today (green still resets the count of reds there).
- New `export function parseMergeCheck(text, id, { folder = false } = {})`: today's validation of
  `readMergeCheck`, moved as it is (`JSON.parse`; an object; `version` 1; `change` is `id`; `merge` 40
  lowercase hex; `result` in `MERGE_CHECK_RESULTS`), then: with `folder`, the record is returned only when
  `result` is `green` (the folder shape carries no `reds` and no `fingerprint`); without it, today's
  `reds` and `fingerprint` checks follow. Anything that fails, a throw of `JSON.parse` on empty or
  truncated text included, returns `null`. This is the one validator of both shapes.
- `readMergeCheck(file, id)`: its body becomes the file read (a missing or unreadable file is `null`)
  and `return parseMergeCheck(text, id)`. Its signature and its answers do not change.
- New `export function mergeCheckRecordPath(root, dir)`: the folder record's path relative to the
  checkout, `relative(root, join(dir, 'merge-check.json'))` with `/` separators
  (`openspec/changes/<id>/merge-check.json` for an active change).
- New `export function mergeCheckRecordOf(root, dir, id, merge)`, the record `decide` reads: the folder
  record as committed at `HEAD`, `parseMergeCheck(tryGit(root, ['cat-file', 'blob', `HEAD:<path>`]), id,
  { folder: true })` (no blob, or a git error, gives `''` and so `null`), when its `merge` is `merge`;
  else the per-clone record `readMergeCheck(mergeCheckFile(root, id), id)`, except that a per-clone
  `green` reads as `null` (AC-5). The working-tree copy of the folder record is never read, so a record
  written and not committed is no record.
- New private `function commitMergeCheck(root, dir, id, merge)`: writes `{ version: 1, change: id, merge,
  result: 'green', at: new Date().toISOString() }` to `join(dir, 'merge-check.json')` with the existing
  atomic writer `saveWriteBack`, then `gitRun(root, ['add', '--', path])` and
  `gitRun(root, ['commit', '-q', '-m', `chore(openspec): merge check of ${id}`, '--', path])`, the form of
  the open and plan commits plus the pathspec, so nothing else staged or modified is taken. Returns `null`,
  or the message of the error it caught (`gitRun`'s `git commit failed: ...`, or a write error). It never
  resets, unstages or deletes anything: on a refused commit the record stays in the working tree (and in
  the index when `add` passed), where `mergeCheckRecordOf` does not read it.
- `mergeCheck(cwd, id, ...)`: keeps the result of `locateChange(root, id)` (today only tested) for its
  `dir`; after `mergeCheckResult`, a `green` result calls `commitMergeCheck(root, dir, id, merge)` before
  the per-clone write, and a returned message turns the result into `{ result: 'cannot-run', errors: null,
  error: 'the merge-check record was not committed: <message>' }`, so the per-clone file records
  `cannot-run` and keeps the reds (`redsAfter`), and the JSON answer says why. Red, cannot-run and `none`
  take no new path. The comment above it loses "Writes nothing in the worktree" and says that a green
  check writes and commits `merge-check.json` alone.
- `nextAction`: the statement `const mergeCheck = ...` (with its comment) computes the condition and
  `baseMergeOf` once and passes `record: mergeCheckRecordOf(found.root, dir, id, merge)` (`dir` is the
  change folder `nextAction` already holds). `decide`'s branch `const mc = facts.mergeCheck;`,
  `CHECK_BEFORE`, the `merge-defect` brief and `mergeCheckResult` are not edited.

**`plugins/openspec/hooks/deliver-check.mjs`**: `reviewRecord(id)` also accepts
`openspec/changes/<id>/merge-check.json`, and its comment names it. Effects: a not-approved verdict and
an approved one with an undisposed finding stay current through the record's commit (`readReviews`,
`verdictAllowed`, the merged pull request's check of the same rule), and an uncommitted record is not a
plan fix waiting for its commit (`planDirty`); `folderDirty` still lists it. `isOpenspec` already lets it
through for the evidence, the approved verdicts and the stage headers (`staleness`, `flow-check.mjs`).
`planDigest` reads only `.md` files, so the record never revises the plan. No other function is edited.

**Documents.** `docs/openspec-flow.md`, "The loop" paragraph: the sentence "The result is recorded in
`<git common dir>/devkit/merge-check/<id>.json`." becomes "A green result is recorded in
`openspec/changes/<id>/merge-check.json` and committed alone (`chore(openspec): merge check of <id>`), so
every clone of the pushed branch reads it at the same head; a red result or a check that cannot run is
recorded in `<git common dir>/devkit/merge-check/<id>.json`, with the count of reds, and commits
nothing." The Troubleshooting row "`/devkit change` ends blocked: the check of the plan after the merge
of the base could not run": its cause cell gains ", or git refused the commit of its green record
(the reply quotes git)" and its fix cell "Install or fix the CLI, or settle what git names, then
`/devkit change`". `plugins/openspec/README.md`, the `hooks/change-loop.mjs` row: "with `merge-check`,
its record in the git common directory," becomes "with `merge-check`, its record in the git common
directory and, on a green check, `merge-check.json` in the change folder, committed alone,". ADR 0017
is not edited.

**Pinned text and the map.** A search of `plugins/openspec/hooks/*.test.mjs`, `scripts/*.test.mjs`
and the docs for `mergeCheckFile`, `readMergeCheck`, `devkit/merge-check`, `merge-check/<id>`, `git common
dir`, `Writes nothing in the worktree`, `The result is recorded in`, `its record in the git common
directory`, `status', '--porcelain` and `pmvHeaderLines` finds only `change-loop-post-merge.test.mjs`:
`mergeCheckFile is in the git common directory ...` (per-clone path and shape, still true, not edited);
`the command on a valid change after a merge answers green, records it and changes no file` (E1);
`pmvHeaderLines`, used by four tests (E2); `next end to end offers the check, ...` (E3);
`the flow document names the merge-check step, ...` (E4, whose two existing assertions still hold). The
`merge-check` hits in `change-loop-compozy.test.mjs`, `change-loop-compozy-triage.test.mjs`,
`change-loop-declared-ends.test.mjs` (a red check only), `change-loop-next.test.mjs` and
`change-loop-remote-state-budget.test.mjs` pin the step, the `pmvFacts` shape and `decide`, none of which
changes; ADR 0017's pins (`roadmap-board.test.mjs` T-21, `change-loop-remote-state-locate.test.mjs`
`change-state ADR 0017: the documents follow`) read its header lines and headings, not its notes; the
verdict-currency tests of `deliver-check-records.test.mjs` write no `merge-check.json`.
`scripts/test-map.json` maps `change-loop.mjs` and `deliver-check.mjs` under `files` and `direct` and lists
the test file; no file is added or moved, so the map is not edited.

**Estimate**: 4 h optimistic, 6 h likely, 10 h pessimistic (the second-clone test on the fake GitHub
and the real-git run are the slow parts).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| `parseMergeCheck`, `readMergeCheck`, `mergeCheckRecordPath`, `mergeCheckRecordOf`, the `nextAction` read | 1.5 | Core | LOW |
| `reviewRecord` | 0.5 | Core | LOW |
| Phase 1 tests T1 to T5 | 1.5 | Testing | MEDIUM |
| `commitMergeCheck`, `mergeCheck` | 1 | Core | MEDIUM |
| Phase 2 tests T6 to T9, edits E1 to E4 | 2 | Testing | MEDIUM |
| Documents | 0.5 | Documentation | LOW |
| Real-git run, real run on this branch, proof | 1 | Integration | MEDIUM |

**Risks.** (1) A consumer project's pre-commit hook, commit signing or ignore rule refuses the record's
commit (LOW × MEDIUM): the run ends blocked `merge-check-failed` quoting git, never a silent skip
(T8). (2) The fake git and real git differ on a pathspec commit or on a partial commit during a merge
(LOW × MEDIUM): task 2.7 runs the test file on real git. (3) A sibling edits the same statements of
`nextAction` or `mergeCheck` (MEDIUM × LOW): edits stay inside the named functions, and task 2.8 merges
the base before the final verify. (4) A hand edit of the committed record forges a green (LOW × LOW): no
worse than the per-clone file, which any shell could write; out of scope.

**Assumptions.** The fake git answers `commit -q -m <m> -- <path>` and refuses a partial commit during a
merge with status 128 (`cmdCommit` in `scripts/git-fake.mjs`), and answers `merge --no-commit`
(`cmdMerge`); `cat-file blob <rev>:<path>` is already used by `planDigestAt`. `deliveredChange` records
its evidence and reviews at a commit before any merge, so a record commit that staled them would change
`next`'s end (requirements.md, AC-4).

## Addition, not a move

ADR 0017's post-merge-validate note records the owner's 2026-11-23 choice of the git common directory
for the record, and it stays true as written: the per-clone record there stays and keeps the red and
cannot-run results, the count of reds and the green copy that resets that count. This change adds a
committed green record in the change folder that every clone reads first. The ADR is not edited and
gets no note (the coordinator cut the note on 2026-12-06). AC-4 also needs `reviewRecord` in
`deliver-check.mjs` (the requirements' assumption covers only the approved verdicts).

## Tests

All in `plugins/openspec/hooks/change-loop-post-merge.test.mjs`, under a new section comment
`merge-check-record-per-clone` after "post-merge-validate, phase 2", with its invariant: a green check of
a merge is a fact of the branch, committed in the change folder and read only as committed; red and
cannot-run stay per clone. Layer: the loop's merge-check command and record read, and the delivery
checker's review record. Suite: this file. Each test builds its repositories with `pmvRepo`, `pmvMerge`,
`pmvDelivered` and `pmvMergeDelivered`; a folder record committed by hand uses `put` and `commitAll`.

| Id | Test name | Invariant | Layer | AC |
|---|---|---|---|---|
| T1 | `merge-check-record-per-clone: parseMergeCheck takes a whole green folder record of the change and readMergeCheck reads the per-clone file as before` | with `folder`, `{version 1, change, merge, result green, at}` is taken; empty, truncated, not JSON, an array, version 2, another change, a short sha, a non-hex sha, `red`, `cannot-run` and an unknown result each give `null`; without `folder` the same green record gives `null` (no reds, no fingerprint); `readMergeCheck` of a whole per-clone file equals `parseMergeCheck` of its text | `parseMergeCheck`, `readMergeCheck` | AC-3 |
| T2 | `merge-check-record-per-clone: mergeCheckRecordOf reads green only from the folder record committed at HEAD for the merge the branch holds` | a committed green record of the merge is returned; one of another merge, one only in the working tree (untracked), and a committed record that is empty, truncated or of another change each give `null` with no per-clone file | `mergeCheckRecordOf` | AC-3 |
| T3 | `merge-check-record-per-clone: a per-clone green is never green, a per-clone red or cannot-run still reaches the loop` | per-clone green of the merge with no folder record gives `null`; per-clone red and cannot-run of the merge are returned as written; a committed green of the merge wins over a per-clone red of it; a committed green of an older merge leaves the per-clone red of the newest | `mergeCheckRecordOf` | AC-5, AC-6 |
| T4 | `merge-check-record-per-clone: next skips the check for a committed folder record of the merge and asks it when only the per-clone file says green` | on `pmvDelivered` after `pmvMergeDelivered` with a spec that keeps the delta valid: a per-clone green written by hand gives the `merge-check` step; a folder record of that merge committed by hand (and the pull request's head moved with `pmvHead`) gives the step the change gives with no merge | `nextAction` through `next` | AC-5, AC-2 |
| T5 | `merge-check-record-per-clone: a commit of the merge-check record alone leaves the evidence and every verdict current; a commit of a plan file does not` | with an evidence `Commit:` line and verdicts approved, rejected, and approved with an undisposed `[important]` finding recorded at one commit, a later commit of only `merge-check.json` leaves `staleness` of the evidence `null` and every `readReviews` `why` `null`; a later commit of `proposal.md` stales the rejected and the open-finding verdicts and leaves the evidence current | `deliver-check.mjs#reviewRecord` through `staleness`, `readReviews` | AC-4 |
| T6 | `merge-check-record-per-clone: a green check commits merge-check.json alone and leaves the other changes of the worktree as they were` | one new commit on the head before the command, subject `chore(openspec): merge check of feat`, its only path the folder record; the record's keys are exactly `version`, `change`, `merge`, `result`, `at` with `1`, `feat`, the merge, `green` and an ISO time; a modified tracked file and a staged new file keep their `git status --porcelain` lines; the per-clone record is green with 0 reds | `mergeCheck`, `commitMergeCheck` | AC-1 |
| T7 | `merge-check-record-per-clone: a red check, a check that cannot run and a branch with no merge commit nothing` | for each: `HEAD` and `git status --porcelain` as before and no `merge-check.json` in the change folder; the red count and `cannot-run` per-clone records as `post-merge-validate 1` pins them | `mergeCheck` | AC-6 |
| T8 | `merge-check-record-per-clone: a record git refuses to commit is a check that cannot run, and next ends blocked naming git` | with a committed merge and a second merge in progress (`merge --no-ff --no-commit`), a green validation answers `cannot-run` with an error naming the record and git's partial-commit refusal, `HEAD` unchanged, the per-clone record `cannot-run`, `mergeCheckRecordOf` not green; on `pmvDelivered` the same, then `next --after <the step's progress key>` ends blocked `merge-check-failed`, exit 2 | `mergeCheck`, `commitMergeCheck`, `nextAction` | AC-6 |
| T9 | `merge-check-record-per-clone: a second clone of the pushed branch is not asked at the same head and is asked after a new merge of the base` | on `pmvDelivered`: green, then `git push origin feat`; the bare origin's `feat` tree holds the record (`cat-file blob feat:openspec/changes/feat/merge-check.json`, green, the merge); a second clone of the origin on `feat`, with the fake GitHub answering its head, gets no `merge-check` from `next`; after origin's `main` moves and that clone merges it, `next` gives `merge-check` with the new merge's sha | `mergeCheck`, `nextAction` through `next` | AC-2, AC-1 |

Edits of existing tests in the same file (each keeps its invariant; the named layer is the loop's
merge-check command):

| Id | Test | Edit | AC |
|---|---|---|---|
| E1 | `post-merge-validate 1: the command on a valid change after a merge answers green, records it and changes no file` | renamed `... answers green, records it and commits only its folder record`; the fingerprint assertion uses the `HEAD` taken before the command; asserts `HEAD^` is that `HEAD` and the new commit's only path is the record; the `git status --porcelain` and stage-header assertions stay | AC-1 |
| E2 | the helper `pmvHeaderLines` (used by E1, `a merge that brings a scenario ...`, and `next end to end offers the check, ...` through `pmvStageLines`) | drops the files that hold no `devkit-stage` line, so the committed record (no header) is not a new entry; a file that loses its header still shows | AC-1 |
| E3 | `post-merge-validate 2: next end to end offers the check, hands the red to the planner, spends no header, and goes on once the delta is fixed` | after the green check, `next` gives the delivery's push step (the record's commit is not on the pull request yet), not `merge-check`; after `pmvHead(d)` it gives the wanted end, which also shows the evidence and the reviews stayed current | AC-1, AC-4 |
| E4 | `post-merge-validate 3: the flow document names the merge-check step, its two Troubleshooting rows and no longer asks the session to run the check by hand` | also asserts the new "A green result is recorded in `openspec/changes/<id>/merge-check.json` and committed alone" sentence, the cannot-run row's git cause, and the README's "on a green check, `merge-check.json` in the change folder, committed alone"; the existing assertions stay | AC-1 |

| AC | Tasks |
|---|---|
| AC-1 | 2.2, 2.3, 2.5, 2.6, 2.9 |
| AC-2 | 1.4, 2.4, 2.9 |
| AC-3 | 1.2, 1.4, 1.5 |
| AC-4 | 1.3, 1.5, 2.3, 2.9 |
| AC-5 | 1.2, 1.4, 1.5 |
| AC-6 | 2.2, 2.4, 2.9 |

## 1. The read side and the review record (phase 1)

- [x] 1.1 Conductor: merge `origin/main` into the branch (the plan base moved to `a2dc26d0`); check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `git diff origin/main --stat` lists only `openspec/changes/merge-check-record-per-clone/` files.
- [ ] 1.2 The validator and the record reader (AC-3, AC-5): `parseMergeCheck`, the new body of `readMergeCheck`, `mergeCheckRecordPath` and `mergeCheckRecordOf` in `plugins/openspec/hooks/change-loop.mjs`, and the `const mergeCheck =` statement of `nextAction`, as "The how" says; T1, T2, T3 and the new section comment in `plugins/openspec/hooks/change-loop-post-merge.test.mjs`. Check: `node scripts/test-suite.mjs --test-name-pattern="^merge-check-record-per-clone:"` green with T1 to T3 among the passing tests, and `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs` green (every `post-merge-validate` test unchanged), both under the suite rules; `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` touches only the merge-check record section and that statement.
- [ ] 1.3 The review record (AC-4): `reviewRecord` in `plugins/openspec/hooks/deliver-check.mjs` and its comment; T5 in the same test file. Check: the `--test-name-pattern` run of 1.2 green with T5 among the passing tests, under the suite rules; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` shows only `reviewRecord`.
- [ ] 1.4 The loop end to end (AC-5, AC-2, AC-3): T4 in the same test file. Check: the `--test-name-pattern` run of 1.2 green with T4 among the passing tests, under the suite rules.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green under the suite rules, its `selected` lines and its `suite:` line saved under `openspec/changes/merge-check-record-per-clone/proof/` for the phase gate's `pass` row in `evidence.md`; covers AC-3, AC-4, AC-5.

## 2. The write side, its documents and the proof (phase 2)

- [ ] 2.1 The commit of a green check (AC-1, AC-6): `commitMergeCheck` and the edits of `mergeCheck` (its `dir`, the green path, the refused-commit result, its comment) in `plugins/openspec/hooks/change-loop.mjs`, as "The how" says. Check: `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` adds no edit outside the merge-check record section and the `nextAction` statement of 1.2.
- [ ] 2.2 The command's tests (AC-1, AC-6): T6, T7, T8 in `plugins/openspec/hooks/change-loop-post-merge.test.mjs`. Check: `node scripts/test-suite.mjs --test-name-pattern="^merge-check-record-per-clone:"` green with T6 to T8 among the passing tests, under the suite rules.
- [ ] 2.3 The existing tests the commit changes (AC-1, AC-4): E1, E2, E3 in the same file. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs` green under the suite rules, E1 under its new name.
- [ ] 2.4 The second clone (AC-2, AC-1, AC-6): T9 in the same file. Check: the `--test-name-pattern` run of 2.2 green with T9 among the passing tests, under the suite rules.
- [ ] 2.5 The documents (AC-1): the "The loop" sentence and the cannot-run Troubleshooting row of `docs/openspec-flow.md`, the `hooks/change-loop.mjs` row of `plugins/openspec/README.md`, as "The how" says; E4 in the same test file. Check: `node scripts/test-suite.mjs --test-name-pattern="^post-merge-validate 3:"` green under the suite rules, and `python3 scripts/check.py` exits 0.
- [ ] 2.6 Conductor: the real run on this branch, after 1.1's merge: run the worktree's own `node plugins/openspec/hooks/change-loop.mjs merge-check merge-check-record-per-clone --lang en` (the step the loop gives before `verify`) and save its JSON answer and `git show --name-only --format=%s HEAD` under `openspec/changes/merge-check-record-per-clone/proof/`; check: the answer is `green` with the merge 1.1 made, and the commit's subject is `chore(openspec): merge check of merge-check-record-per-clone` with `openspec/changes/merge-check-record-per-clone/merge-check.json` as its only path. A run in another clone of the pushed branch is the next change's dogfood, not proof here.
- [ ] 2.7 Conductor: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs` green under the suite rules (the pathspec commit and the partial-commit refusal on real git), its output saved under `openspec/changes/merge-check-record-per-clone/proof/`, and `openspec validate merge-check-record-per-clone --type change --strict` exit 0, its output saved there too.
- [ ] 2.8 Conductor: merge `origin/main` again when it moved since 1.1, then run 2.6's command again when that merge added a merge commit (the new merge has no record yet), and repeat 2.7.
- [ ] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green under the suite rules, its `selected` lines and its `suite:` line saved under `openspec/changes/merge-check-record-per-clone/proof/`; covers AC-1, AC-2, AC-4, AC-6.
- [ ] 2.10 Conductor: hand the proof to `devkit-core:pr-verifier`, which writes `evidence.md` with one `pass` row per gate part (the `--own-files --direct` run of 1.5, the `--own-files` run of 2.9, each `check.py`, the real-git run and the validate run of 2.7) and one row per acceptance criterion (AC-1 to AC-6, AC-1 also citing the real run of 2.6), committed before the first review round.

## Workflow follow-up

- No whole-suite run on the branch: the delivery train runs `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py` at the merge.
- The dispatcher's scratch clone reading the committed record at the same head is the next conducted change's dogfood.
- Archive the change after the review bench approves it and the train delivers it.
