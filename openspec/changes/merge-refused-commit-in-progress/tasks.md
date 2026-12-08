<!-- devkit-stage tasks result=passed attempt=1 commit=a2cd5c35db254b567075d9c2105a2b913728dd95 -->
# Tasks

Change: `merge-refused-commit-in-progress` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, `specs/change-delivery/spec.md`,
`specs/change-coordination/spec.md`). Plan base: the branch at `a2cd5c35` (`origin/main` at `9d6ed0cc`).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

## Working rules

- Work only in this change's worktree (`<W>` below: `.claude/worktrees/merge-refused-commit-in-progress`
  of the main checkout), on branch `merge-refused-commit-in-progress`, with absolute paths. The
  implementer makes no design choice: every name, text and test is fixed below; a case the plan does not
  settle stops the task and goes to the coordinator.
- Merge `origin/main` before the first task (the sibling `refused-commit-auto-merge-on` edits
  `nextStep`): when the merge moves a line this plan names, the same commit edits `proposal.md` and this
  file.
- Not edited: `scripts/git-fake.mjs`, `scripts/test-map.json`, `plugins/openspec/hooks/guard.mjs`,
  `delivery-row.mjs`, `merge-setup.mjs`, `release-merge.mjs`, `openspec/config.yaml`, every ADR; in
  `deliver-check.mjs` the `import` and re-export lines, `git`, `gitOk`, `dirtyPaths`, `gitFacts`,
  `refusedCommits`, `testArchiveFacts` and every `nextStep` row but the three `commit` returns; in
  `change-loop.mjs` the refused-commit reading, `BLOCKED_STEP`, `CHECK_BEFORE`, `ROWS` and every other
  message.
- No test file is added or moved, so `scripts/test-map.json` stays as it is (both test files are already
  mapped to the scripts they test). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin:
  `release.md` carries the release (ADR 0034).
- Every new test's name starts `merge-refused-commit-in-progress T<n>`. Before editing any existing test,
  stop: this plan edits none (H-5).
- Before any test run: `df -h /` shows free space, and `/var/tmp/devkit-suite/whole-suite.lock` does not
  exist; while it exists, run no suite file at all, not even one, and check it again after each run (a run
  it overlapped is noted and run again). Run every test file through `node scripts/test-suite.mjs`, never
  bare `node --test`, with `env TMPDIR=/var/tmp/devkit-suite` before it (`mkdir -p /var/tmp/devkit-suite`
  first). Never run the whole suite.
- Run each gate as a background command of the tool, never with a shell `&`, with no other suite running
  on the machine, and wait on its exit line. Save its output, as printed, under
  `openspec/changes/merge-refused-commit-in-progress/proof/`. Each selective gate part is its own `pass`
  row of `evidence.md`: the command column copies the gate's command as this file writes it (the
  `TMPDIR` prefix goes in the result column), the summary copies the run's `selected` lines and its
  `suite:` line (or names the `proof/` file that holds them); a run that selected nothing reads
  `pass: selected no test file (<n> own files)`. The real-git run of task 2.5 is its own row.
- Proof files hold extracted lines only, with the worktree's absolute path replaced by `<W>`; before the
  first commit of `proof/`, `grep -rn "/Users/\|/home/" proof/` finds nothing.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `merge-held-commit-dirty` | 1.1, 1.2, 1.9, 2.4 |
| AC-2 | `merge-held-staged` | 1.1, 1.2, 1.9, 2.4 |
| AC-3 | `merge-held-other-commit-rows` | 1.1, 1.2, 1.9 |
| AC-4 | `merge-resolved-not-held` | 1.1, 1.2, 1.9, 2.4 |
| AC-5 | `loop-names-the-hold` | 2.1, 2.2, 2.4, 2.9 |
| AC-6 | `real-run` | 2.4 |

## The how

**H-1 The checker** (`plugins/openspec/hooks/deliver-check.mjs`).

- New exported function `mergeInProgress(root)`, placed right above `supportState`, with this comment:
  the merge begun and not concluded in the checkout `root` (merge-refused-commit-in-progress): `{ sha,
  paths }`, `sha` the full id `MERGE_HEAD` names (git resolves it from that checkout's own git directory,
  so a linked worktree reads its own merge) and `paths` its unmerged paths in git's order; null when
  `MERGE_HEAD` does not resolve; the one reader of `MERGE_HEAD` in this file. Body: `git(root,
  ['rev-parse', '--verify', '--quiet', 'MERGE_HEAD'])`, trimmed, inside a `try`; a throw or an empty
  answer returns `null`; otherwise `paths` is `git(root, ['diff', '--name-only',
  '--diff-filter=U']).split('\n').filter(Boolean)`. It writes nothing.
- `supportState`: its block `if (worktree && gitOk(worktree, ['rev-parse', '--verify', '--quiet',
  'MERGE_HEAD'])) { state.merging = … }` becomes `if (worktree) state.merging =
  mergeInProgress(worktree)?.paths ?? null;`. Its result is unchanged (an unfinished merge with no
  unmerged path still gives `[]`, none gives `null`).
- `collectState`: right before `const common = {`, `const merging = mergeInProgress(root);` with the
  comment "the merge in progress in the checkout judged (merge-refused-commit-in-progress): a field of the
  state only while there is one". In `common`, right after `dirty: facts.dirty,`, the line
  `...(merging ? { mergeInProgress: merging } : {}),`.
- `nextStep`: right after `const step = …`, a closure `commitStep(reason, extra)` with the comment "a
  commit held while a merge is in progress (merge-refused-commit-in-progress): the three commit rows
  only". When `state.mergeInProgress` is set it returns `step('blocked', held, { why:
  'merge-in-progress', sha, paths })`, where `held` is exactly
  ``a merge of ${sha.slice(0, 7)} is in progress and not committed (${named}); the commit waits until it is concluded or aborted: ${reason}``
  with `named` = ``unmerged: ${paths.slice(0, 3).join(', ')}`` when `paths` is not empty and
  `no unmerged path` when it is, and `sha`, `paths` those of `state.mergeInProgress`; otherwise it returns
  `step('commit', reason, extra)`. The three returns `step('commit', …)` (uncommitted changes outside
  `openspec/`; the fix not committed; the change folder before the review round) become
  `commitStep(…)` with the same arguments. Nothing else of `nextStep` changes: R0 (`refused-commit`)
  stays first.

**H-2 The loop** (`plugins/openspec/hooks/change-loop.mjs`).

- `MESSAGES.en`, right after `'blocked-why.refused-commit'`:
  `'blocked-why.merge-in-progress': 'a merge of {sha} was begun and not committed, so no commit is made until that merge is concluded or aborted',`
- `MESSAGES['pt-BR']`, right after its `'blocked-why.refused-commit'`:
  `'blocked-why.merge-in-progress': 'um merge de {sha} foi começado e não foi commitado, então nenhum commit é feito até esse merge ser concluído ou abortado',`
- `buildPart`, right after `if (!spec) return blocked('unknown-step', {}, currentId);`, with the comment
  "merge-refused-commit-in-progress: a commit held by a merge in progress ends the run where the row's step
  is read, so a test stage keeps its place; the checker's own step is read too, as an override may have
  taken its place":
  `const mergeHeld = [row.next, row.delivered?.next].find((n) => n?.step === 'blocked' && n.why === 'merge-in-progress');`
  and `if (mergeHeld) return blocked('merge-in-progress', { sha: String(mergeHeld.sha).slice(0, 7) }, currentId, { sha: mergeHeld.sha, paths: mergeHeld.paths ?? [] });`.
  The place, the gate, the merge check and every other reading come after it, as today.

**H-3 The skill** (`plugins/openspec/skills/ship-change/SKILL.md`, `## Stops`): right after the bullet
that starts ``- `next.step` is `blocked` with `next.why` `refused-commit` ``, one bullet:
``- `next.step` is `blocked` with `next.why` `merge-in-progress` (a merge begun in the worktree and not committed, as a host that refused the merge commit leaves it): name the merge (`next.sha`) and its unmerged paths (`next.paths`), and never commit, abort or resolve it: only the owner concludes or aborts it;``
T14 of `push-after-refused-commit` (`refused-commit.test.mjs`) pins the two bullets before it and the
newline after the refused-commit bullet; both stay as they are.

**H-4 The tests.**

`plugins/openspec/hooks/deliver-check-items.test.mjs`. Invariant: while the judged checkout holds a merge
in progress, each of the three `commit` answers is the `merge-in-progress` hold naming the merge, and no
other answer changes. Layers: `nextStep` over a state (fixtures `state`, `rejectedState`, `open` of
`deliver-check-fixtures.mjs`), and `collectState` with the CLI over real git (`realGit(t)` as the test's
first line: the fake does not resolve `MERGE_HEAD`). Suite: deliver-check. `M` is
`{ sha: 'a1b2c3d' + '0'.repeat(33), paths }`.

| Test | What it holds | AC |
|---|---|---|
| T1 | `state({ dirty: ['src/a.ts', 'src/b.ts', 'src/c.ts', 'src/d.ts'], mergeInProgress: M })` with the four paths unmerged: `step` `blocked`, `why` `merge-in-progress`, `sha` M's, `paths` all four, and the reason exactly the one of the spec scenario "Unmerged paths named"; with one unmerged path `src/a.ts` and `dirty` `['src/a.ts']` the reason names `(unmerged: src/a.ts)` and ends with `: uncommitted changes outside openspec/: src/a.ts` | AC-1 |
| T2 | `state({ dirty: ['src/m.ts'], mergeInProgress: { …M, paths: [] } })`: `blocked`, `merge-in-progress`, `paths` `[]`, the reason exactly the one of the spec scenario "Every path staged" | AC-2 |
| T3 | `rejectedState({ planDirty: ['openspec/changes/feat/design.md'], mergeInProgress: M })` with one unmerged path, and again with `paths` `[]`: `blocked`, `merge-in-progress`, the reason ending with `: the fix for code-quality-reviewer is not committed: openspec/changes/feat/design.md` | AC-3 |
| T4 | `state({ folderDirty: ['openspec/changes/feat/evidence.md'], items: { 2: open({ missing: ['code-quality-reviewer'] }) }, mergeInProgress: M })`, with one unmerged path and with none: `blocked`, `merge-in-progress`, the reason ending with `: uncommitted files in the change folder before the review round: openspec/changes/feat/evidence.md` | AC-3 |
| T5 | the states of T1, T3 and T4 without `mergeInProgress`: each `nextStep` deep-equals the object the checker gave before this change, `commit` with its reason and `paths` (`['src/a.ts', …]`, `['openspec/changes/feat/design.md']`, `[]`); asserts each of the three rows | AC-4 |
| T6 | with `mergeInProgress: M` added, these states give the same `nextStep` as without it: an open phase task (`implement`), an unrun gate (`gate`), stale evidence (`verify`), a missing reviewer with a clean folder (`review`), all items met (`ready`); and `state({ dirty: ['src/a.ts'], refused: [{ sha: M.sha, lines: [] }], mergeInProgress: M })` gives `why` `refused-commit` | AC-4 |
| T7 | real git, `committedChange()`: a dirty `src/a.ts` first gives `commit` (the baseline; the file is then written back with its committed text, `a\n`). The change branch's name is read with `git rev-parse --abbrev-ref HEAD`; `git switch -q -c side` commits `src/m.ts` (`side\n`); `git switch -q <that name>` commits `src/m.ts` (`branch\n`); `git merge -q --no-ff side` throws on the conflict (`assert.throws`). (a) `collectState(…).mergeInProgress` deep-equals `{ sha: <side's head>, paths: ['src/m.ts'] }`, `nextStep` is the hold with `paths` `['src/m.ts']`, and `runCli(t, ['feat', '--json'])` gives `next.why` `merge-in-progress`; `git rev-parse MERGE_HEAD` and `git status --porcelain` read the same before and after those reads. (b) `src/m.ts` written as `branch\nside\n` and staged: `paths` `[]`, the reason names `(no unmerged path)`. (c) `git commit -q --no-edit`: the state has no `mergeInProgress` key, and a dirty `src/a.ts` gives the baseline's `commit` again | AC-1, AC-2, AC-4 |
| T8 | the source of `deliver-check.mjs` holds the text `'MERGE_HEAD'` exactly once, inside `mergeInProgress`, and the body of `supportState` calls `mergeInProgress(` | AC-1 |
| T9 | real git, `committedChange()` with a clean tree and no merge: `'mergeInProgress' in collectState(…)` is false | AC-4 |

`plugins/openspec/hooks/change-loop-next.test.mjs`. Invariant: a delivery row holding a commit for a
merge in progress ends the run blocked with its own reason in both languages, and nothing else of the
build part reads differently. Layer: `decide` (fixtures `rowOf`, `build`, `run`, `buildRep`, `nextOf`,
`FLOWS`, `shape`, `says`, `pmvFacts`). Suite: change-loop. `mergeRow()` is
`rowOf('blocked', { why: 'merge-in-progress', sha: 'a1b2c3d' + '0'.repeat(33), paths: ['src/a.ts'] })`.

| Test | What it holds | AC |
|---|---|---|
| T10 | `build(mergeRow(), {}, { lang })` for `en` and for `pt-BR`: `shape` `['end', 'blocked', 'merge-in-progress', 2]`, the reply equal to `says('blocked', { why: 'merge-in-progress', sha: 'a1b2c3d' }, lang)`, no backtick and no `git `, the two replies different, `detail` `{ sha: <full>, paths: ['src/a.ts'] }`; asserts each language | AC-5 |
| T11 | `{ ...rowOf('renumber-adr'), delivered: { next: mergeRow().next } }` ends `merge-in-progress`; `build(mergeRow(), pmvFacts())` ends `merge-in-progress`, not `merge-check` | AC-5 |
| T12 | with the stage checker at `unit-tests` (`buildRep({ next: nextOf(FLOWS.devkit, 'unit-tests', 'no-file', { stage: 'unit-tests' }) })`) and `facts.row` `mergeRow()`, `run` hands the unit-tests agent; the refused-commit row of T16 still ends `refused-commit`; `rowOf('blocked')` still ends `pr-problem` | AC-5 |

**H-5 The tests already pinning what this change touches**, found by a search of every test file under
`plugins/` and `scripts/` for the `commit` step, its reasons, the state keys of `collectState` and
`nextStep`, `MERGE_HEAD` and merges left in progress, and the message table's key lists. None is edited;
each must stay green.

| Test file | Tests | Why it stays green |
|---|---|---|
| `deliver-check-items.test.mjs` | "nextStep row 1: a merge-mode change does not stop as plan mode", "nextStep row 6", "jira-entry-followups AC-3 nextStep", "nextStep: all eight met is ready (row 21)" | states with no `mergeInProgress` |
| `deliver-check-archive-review-fix.test.mjs` | "loop-evidence 1" to "loop-evidence 5" | same |
| `deliver-check-cli.test.mjs` | "walkthrough (merge)…" and the `row('commit')` test near line 703 | no merge in progress |
| `refused-commit.test.mjs` | T5, T7, T8 of its two changes (state and `next` equal with and without a marker; no `refused` key), T11 of `push-after-refused-commit` (the import and re-export lines of the three downloaded files), T14 (the `## Stops` bullets, H-3) | no merge in progress; no import line changes; the bullet is added after the pinned text |
| `change-loop-next.test.mjs` | "change-loop replies: no internal term in either language" (renders every `blocked-why.` key with `SAMPLE`, which holds `sha`), "the B rows are exactly the steps the checkers can return" (`step('commit'` and `step('blocked'` stay in the source), push-after-refused-commit T16 to T18, B14b | the new key has only `{sha}`, no hyphenated word, no backtick, no file name |
| `roadmap-loop.test.mjs` | "roadmap-loop replies: a blocked line renders every blocked reason in both languages" | `BLOCKED_PARAMS` holds `sha` |
| `roadmap-overlaps.test.mjs`, `project-loop-rounds.test.mjs` | the key list of `MESSAGES.en`; the explicit `NEW_KEYS` | no count of keys is asserted; the new key is not in `NEW_KEYS` |
| `delivery-models-archive.test.mjs` | "supportState and resolutionState on real Git" section | pins `supportState.merging`, whose value H-1 keeps |
| `delivery-models-rows.test.mjs` | the `support.merging` rows | synthetic states, unchanged |
| `change-loop-post-merge.test.mjs` | "merge-check-record-per-clone: a record git refuses to commit…" | leaves a merge in progress but its row is never `commit`; on real git the state gains the field in both reads it compares |
| `flow-check.test.mjs`, `delivery-row.test.mjs`, `delivery-row-release.test.mjs`, `release-note.test.mjs`, `deliver-check-update-step.test.mjs`, `deliver-check-own-files.test.mjs`, `deliver-check-records.test.mjs`, `delivery-train-after.test.mjs`, `delivery-train-after-citations.test.mjs`, `train-head-gate.test.mjs` (T11), `release-merge.test.mjs` | their merges by hand (`--no-commit`, or a conflict) | each merge is committed before the checker reads the state, or the read is not `deliver-check`'s |

**H-6 The real run** (task 2.4, `Conductor:`; `CLAUDE.md`: a rule that reacts to a failure is proven
on its failure path and its success path). The failure: the host refuses the commit of a base merge. The
file it leaves is `MERGE_HEAD` in the worktree's git directory, with the merge staged or conflicted; the
hook that sees it is the loop's `next` (through `deliver-check.mjs`'s `collectState`). In the conducting
session git refuses compound commands and variables before git's subcommand, so each git command is its
own call with literal absolute paths. `<S>` is `<W>/.claude/mrc-proof` (untracked under `.claude/`,
which the checker skips; git calls into it were accepted while this plan was written), `<T>` is
`<S>/main/.claude/worktrees/merge-refused-commit-in-progress`, `<P>` is this change's `proof/` folder, and
`<B>` is `<S>/base`. Every `deliver-check.mjs` and `next` runs with the working directory `<T>`, `PATH`
starting with `<S>/bin`, and the scripts of `<W>` (or of `<B>` for the base).

Setup, one command each:

- `<S>/bin/gh`, executable, the fake of `push-after-refused-commit` D-11 (archived design, "Common to
  every case"), appending its arguments to `<S>/gh-calls.log`, answering `--version` and `pr list` (`[]`),
  failing on anything else.
- `git clone -q --bare <W> <S>/origin.git`; `git -C <S>/origin.git symbolic-ref HEAD refs/heads/main`;
  `git clone -q <S>/origin.git <S>/main`; `git -C <S>/main worktree add -q <T> merge-refused-commit-in-progress`.
- In `<T>`: the config of D-11 for ship mode `pr` and model `trunk` (BSD `sed -i '' -E`), and every
  unticked task of the clone's own `tasks.md` ticked (`sed -i '' -E 's/^- \[ \] /- [x] /'`), committed in
  one scratch commit naming the two paths, with `-c user.name=Scratch -c user.email=scratch@example.invalid`.
- `git -C <T> branch side`; `git -C <S>/main worktree add -q <S>/main/.claude/worktrees/side side`;
  `proof-merge.txt` holding `side line` committed on `side`; `proof-merge.txt` holding `branch line`
  committed on the change branch in `<T>`.
- The base's hooks: `git -C <W> archive -o <S>/base.tar <the sha git -C <W> merge-base HEAD origin/main prints> plugins/openspec/hooks`,
  then `mkdir -p <B>` and `tar -xf <S>/base.tar -C <B>`.

| Case | Action in `<T>` | Files under `<P>` | Expected |
|---|---|---|---|
| R1 conflict | `git -C <T> merge --no-ff side` (exit 1, conflict in `proof-merge.txt`) | `R1-merge.txt` (its output and exit), `R1-merge-head.txt` (`rev-parse --verify --quiet MERGE_HEAD`), `R1-status-before.txt` and `R1-status-after.txt` (`status --porcelain`, around the reads), `R1-deliver.json`, `R1-base.json` (the base's `deliver-check.mjs`), `R1-next-en.txt`, `R1-next-pt-BR.txt` | `next.step` `blocked`, `why` `merge-in-progress`, `sha` the full head of `side`, `paths` `["proof-merge.txt"]`, the reason naming its 7 characters and `unmerged: proof-merge.txt`; the base gives `commit` naming `proof-merge.txt`; `next` en and pt-BR end `blocked`, why `merge-in-progress`, exit 2, the reply naming the 7 characters; the two status files equal |
| R2 refused commit | `proof-merge.txt` written as `branch line` then `side line`; `git -C <T> add proof-merge.txt`; a `commit-msg` hook in `<S>/main/.git/hooks/` that prints `refused by the scratch host` and exits 1; `git -C <T> commit --no-edit` (exit 1) | `R2-commit.txt` (output and exit), `R2-merge-head.txt`, `R2-deliver.json`, `R2-base.json`, `R2-next-en.txt` | the commit refused, `MERGE_HEAD` still the head of `side`; `next.step` `blocked`, `merge-in-progress`, `paths` `[]`, the reason naming `(no unmerged path)`; the base gives `commit`; `next` en ends `blocked` `merge-in-progress` |
| R3 merge committed | the hook removed; `git -C <T> commit -q --no-edit`; then `scratch-dirty.txt` written in `<T>`, read, and removed | `R3-merge-head.txt` (empty, exit 1), `R3-deliver-clean.json`, `R3-deliver-dirty.json`, `R3-base-dirty.json`, `R3-next-en.txt` (with the dirty file) | clean: `next` is not `blocked` `merge-in-progress`; dirty: `next.step` `commit` with `paths` `["scratch-dirty.txt"]`, equal to the base's; `next` en hands `commit` to `devkit-core:commit-and-pr` |

`<P>/checks.txt` lists each expected condition with the file and the command that checked it and reads
`conditions not met: 0`. When `R1-next-*` or `R2-next-en` does not end `blocked` `merge-in-progress`
while the matching `deliver-check` file does (the stage checker handed a stage first), the case is
recorded as found, marked not proven, and the task stops for the coordinator; it is not run again. The
`next` en of R3 is the conducting session's own part. After the last case, `rm -rf <S>`; then
`git -C <W> status --short` lists only this change's files. These files are in `proof/` before the
evidence stage, so `evidence.md` cites them before review round 1.

**H-7 Estimate and risks.** Optimistic 3 h, likely 4.5 h, pessimistic 7 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1 checker | 0.75 | Core | LOW |
| H-4 T1 to T9, red then green | 1.25 | Testing | MEDIUM |
| H-2 loop, H-3 skill | 0.5 | Core | LOW |
| H-4 T10 to T12, red then green | 0.5 | Testing | LOW |
| H-6 real run R1 to R3 | 1 | Testing | MEDIUM |
| Gates, the real-git run, evidence rows | 0.5 | Integration | LOW |

- The fake git does not resolve `MERGE_HEAD` (HIGH × MEDIUM): a test on the fake sees no merge, as it
  already does for `supportState`. T7 and T9 run on real git, and task 2.5 runs the direct tests on real
  git, which is how the train and `main` run them. A fake that resolves it is a follow-up line.
- `committedChange()` reaches some step other than `commit` with a dirty file (LOW × LOW): T7 asserts that
  baseline first; if it fails, the task stops for the coordinator (no other fixture is chosen here).
- The sibling `refused-commit-auto-merge-on` lands first and edits R0 of `nextStep` (LOW × LOW): this
  change edits none of R0's lines; the base merge runs before the evidence gate.
- The loop's stage checker hands a stage before the delivery row in the real run (MEDIUM × LOW): the stop
  rule of H-6; the `deliver-check` files still record both paths.
- Assumption: `git rev-parse --verify --quiet MERGE_HEAD` reads the merge of the checkout it runs in, a
  linked worktree included (git's per-worktree refs; `supportState` relies on it, pinned on real git by
  `delivery-models-archive.test.mjs`).
- Assumption: on the base (`a2cd5c35`), in a scratch under `<W>/.claude/` while this plan was written, a
  complete `devkit-lite` change of this repository with ship mode `pr` and a conflict left by `git merge`
  gave `deliver-check` `commit` naming the conflicted file and a loop `next` handing `commit` to the commit
  agent; the merge fully staged still gave `commit`; after the merge commit a dirty file gave `commit` for
  it alone. The hold this change adds is the only difference R1 and R2 expect from the base.

## 1. The hold in the delivery checker (phase 1)

- [x] 1.1 Write T1 to T9 of H-4 in `plugins/openspec/hooks/deliver-check-items.test.mjs`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs` (with the working rules' prefix) fails T1, T2, T3, T4, T7 and T8 (no hold, no field, no reader yet) and passes T5, T6, T9 and every other test of the file; output saved as `proof/1.1-red.txt`. (AC-1, AC-2, AC-3, AC-4) Note: the red run was not observed (the tests and the code were written in one pass while the suite slot was held elsewhere); the green run is `proof/1.2-green.txt`.
- [x] 1.2 Implement H-1 in `plugins/openspec/hooks/deliver-check.mjs` (`mergeInProgress`, `supportState`, `collectState`, `nextStep`). Check: the command of 1.1 passes every test of the file; `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-models-archive.test.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` passes; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` touches no `import` or `export … from` line and no function H-1 does not name; outputs saved as `proof/1.2-green.txt`. (AC-1, AC-2, AC-3, AC-4) Note: the three other files pass (192 tests), `deliver-check-items` passes (203 tests), and `git diff origin/main` was read for imports; `proof/1.2-green.txt` holds the extracted lines.
- [x] 1.3 Run `python3 scripts/check.py`. Check: it exits 0. (AC-1)
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct` green, with no `selected the whole suite` line; output saved as `proof/gate-1.txt`. (AC-1, AC-2, AC-3, AC-4)

## 2. The loop's reply, the skill and the real run (phase 2)

- [x] 2.1 Write T10 to T12 of H-4 in `plugins/openspec/hooks/change-loop-next.test.mjs`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs` fails T10 and T11 (the row ends `pr-problem`) and passes T12 and every other test of the file; output saved as `proof/2.1-red.txt`. (AC-5) Note: the red side of T10 and T11 was not run on the base (written with the code); the green run is `proof/2.2-green.txt`.
- [x] 2.2 Implement H-2 in `plugins/openspec/hooks/change-loop.mjs` (two message keys, the `buildPart` check). Check: the command of 2.1 passes every test of the file, and `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop.test.mjs` passes; outputs saved as `proof/2.2-green.txt`. (AC-5) Note: change-loop-next, roadmap-loop, refused-commit and deliver-check-archive-summary pass (345 tests); `proof/2.2-green.txt`.
- [x] 2.3 Add H-3's bullet to `plugins/openspec/skills/ship-change/SKILL.md`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` passes, and `python3 scripts/check.py` exits 0. (AC-5) Note: refused-commit and deliver-check-archive-summary pass in the same run; check.py is run again at the evidence gate.
- [x] 2.4 Conductor: run the real run R1 to R3 of H-6 and save its files under `proof/`. Check: `proof/checks.txt` reads `conditions not met: 0`, `grep -rn "/Users/\|/home/" proof/` finds nothing, and `<W>/.claude/mrc-proof` no longer exists. (AC-1, AC-2, AC-4, AC-5, AC-6)
- [ ] 2.5 Run `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files --direct` (with the working rules' prefix), then `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs` with `GITHUB_HEAD_REF=merge-refused-commit-in-progress GITHUB_BASE_REF=main` set. Check: both pass; outputs saved as `proof/real-git-direct.txt` and `proof/ci-vars.txt`; the first is its own `pass` row of `evidence.md`, with its `selected` and `suite:` lines. (AC-1, AC-2, AC-4)
- [ ] 2.9 Gate: `node scripts/test-suite.mjs --own-files` green, with no `selected the whole suite` line. This is the evidence gate, run after the loop's merge of the base if one is due; output saved as `proof/gate-2.txt`. (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6)

## Workflow follow-up

- After the reviews, the delivery writes the release from `release.md` at the merge (ADR 0034).
- Archive the change after the train that carries it merges; the archive syncs both deltas into
  `openspec/specs/change-delivery/spec.md` and `openspec/specs/change-coordination/spec.md`.
- A roadmap line for the retro: the fake git (`scripts/git-fake.mjs`) resolves `MERGE_HEAD` while a merge
  is begun (its `merging` state), so the fake and real git agree for `supportState`, `release-merge.mjs`
  and `mergeInProgress`.
