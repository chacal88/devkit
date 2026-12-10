# Design

Change: `refused-commit-auto-merge-one-scan` · Date: 2026-12-10 · Owner: the owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md)).
Plan base: the branch at `a70b223f` (`origin/main` at `fa134c42`). Line numbers are those of that base.

## Context

`refusedCommits(root, refs)` (`plugins/openspec/hooks/deliver-check.mjs` lines 378-395) is the scan: it
reads the git common directory and the toplevel (two `rev-parse`), lists both marker folders, resolves
each ref (`rev-parse --verify --quiet <ref>^{commit}`), reads the remote-tracking tips
(`for-each-ref --format=%(objectname) refs/remotes`, line 389, the only call of that form in the pack's
hooks), lists the unpushed range (`rev-list <tips> ^<remote tips>`, line 390), and gives the marked commits
of that range, oldest first, as `{ sha, lines }`.

`collectState` calls it twice in one run (`grep -n "refusedCommits\|refusedEarly" plugins scripts`, outside
the test file, finds only these three lines and the definition):

- line 3801, the early read (refused-commit-auto-merge-pr-mode D-1):
  `const refusedEarly = refusedCommits(root, ['HEAD', ...(two ? [`refs/heads/${id}-${testBranch}`] : [])]);`
- line 3816, the narrowing, under the comment of lines 3814-3815:
  `const refused = two && postMerge && refusedEarly.length ? refusedCommits(root, ['HEAD']) : refusedEarly;`

So a `two-prs` run after the merge with a held commit scans twice; every other run scans once. The docs
that name the function (`docs/adr/0048-push-after-refused-commit.md` line 48,
`docs/adr/0055-refused-marker-unwritable.md` lines 26 and 51) describe what it reads, which does not change.

## Decisions

**D-1 `heldOnHead`, the narrowing over the one scan's result.** A module-level export in
`deliver-check.mjs`, inserted after line 396 (the blank line after `refusedCommits`' closing brace) and
before the comment of `ownDiffPaths` (line 397), exactly these ten lines (the last one blank):

```js
// refused-commit-auto-merge-one-scan D-1: the commits of `held`, a list `refusedCommits` gave, that `head` reaches, in their order. After the
// merge a two-prs change judges its HEAD alone, and this narrows the run's one scan to it with no second scan. No head holds nothing; a commit
// git says `head` does not reach (exit 1) is dropped; any other git failure throws, as the scan's own git reads do.
export function heldOnHead(root, held, head) {
  if (!head) return [];
  return held.filter(({ sha }) => {
    try { git(root, ['merge-base', '--is-ancestor', sha, head]); return true; } catch (error) { if (error.status === 1) return false; throw error; }
  });
}

```

It reads git through the module's `git()` (line 230), so through the seam (ADR 0041); the fake answers
`merge-base --is-ancestor A B` (`scripts/git-fake.mjs` line 2100) with exit 1 for "not an ancestor", as git
does. `gitOk` (line 234) is not used: it answers false on every failure, which would drop a held commit
on a git error, where the second scan's `rev-list` threw (AC-4).

**D-2 The narrowing line.** In `collectState`, one comment line is inserted after line 3815 and line 3816
becomes the second line below:

```js
  // refused-commit-auto-merge-one-scan D-2: after the merge the early read is narrowed to HEAD (`heldOnHead`) instead of scanning git again.
  const refused = two && postMerge && refusedEarly.length ? heldOnHead(root, refusedEarly, facts.head) : refusedEarly;
```

The comments of lines 3798-3800 and 3814-3815 stay as they are (both still true). `facts.head` is
`rev-parse HEAD` read by `gitFacts` at the start of the same run (line 3790), `null` with no commit.

**D-3 Where the one result is kept: passed down, no cache.** `refusedEarly` is already a local of
`collectState`, read by `readAutoMerge` and by the narrowing; passing it to `heldOnHead` is one argument.
A per-run cache would need a key (root and refs) and a lifetime (one `collectState` call) that nothing in
the module holds today (`ownFiles` memoizes on `facts`, a different object), and a reader calling
`refusedCommits` with other refs would get a stale entry. Passing it down needs no new state.

**D-4 Why a filter by ancestry, and not a split scan that records each commit's refs.** The coordinator's
suggestion (a scan returning each commit with the refs that reach it, `refusedCommits` kept as a wrapper)
was weighed. It would run one `merge-base --is-ancestor` per held commit and per tip in every run with two
tips, including `two-prs` before the merge, where nothing is narrowed; it adds a field that must be
stripped before the state; and it edits `refusedCommits`, which every T1 test reads. The filter runs git
only where the narrowing applies (post-merge `two-prs` with a held commit), one call per held commit, and
leaves `refusedCommits` and its tests untouched.

**D-5 Equivalence with the second scan.** Within one `collectState` call nothing writes a marker, a ref or
`HEAD` (`collectState` "writes nothing", line 3784; the checkers never fetch, line 333), so both scans would
see the same markers `M`, the same remote tips `R` and the same `HEAD` `H`. Let `T` be the support tip.

- Set. The early read is `{x in M : x reachable from H or T, and from no r in R}`. The second scan was
  `{x in M : x reachable from H, and from no r in R}`, or `[]` when `H` does not resolve. Keeping the early
  read's commits that `H` reaches gives `{x in M : (H or T reaches x) and H reaches x and no r reaches x}`,
  which is the second scan's set; with no `H` both are `[]` (`heldOnHead` returns `[]` on a null head).
  `merge-base --is-ancestor x H` is true for `x = H`, as `rev-list H` lists `H`.
- Lines. The `lines` of each kept commit are the objects the early read built from the same marker file.
- Order. `heldOnHead` keeps the early read's order. Both reads list `rev-list`'s output reversed, which is
  descending commit date while every child is newer than its parents. A commit reachable from `H` only (not
  from `T`) is queued by the walk only from `H`'s side, so its place among the other `H`-side commits is the
  same with or without `T`. In the post-merge case the judged `HEAD` is the archive branch, cut from
  `origin/main` (`archiving()` in `plugins/openspec/hooks/test-fixtures.mjs` line 743, and the archive step
  itself), so its unpushed commits are not reachable from the support branch and the order is the second
  scan's. Declared limit: an unpushed commit reachable from both `HEAD` and the support branch, together
  with two held commits on `HEAD` that share a commit time or are dated before a parent, could be listed
  in another order. The set is the same either way; only which sha the `blocked` reason names first
  (`state.refused[0]`, line 3476) could differ. O-2 proves the order on two held commits of `HEAD`.
- Errors. A marker folder that cannot be listed throws in the early read, before the narrowing, as it did;
  a git failure of `merge-base` other than exit 1 throws out of `collectState`, as a failure of the second
  scan's `rev-list` did.

**D-6 No other edit.** The diff of `deliver-check.mjs` is 12 lines added and 1 deleted (`git diff --numstat`:
D-1's ten lines, D-2's comment line and its new line; the old line 3816 deleted). No spec delta
(`skip_specs: true`), no doc, no ADR, no message key, no report field. `scripts/test-map.json` is not edited:
no test file is added, and `plugins/openspec/hooks/refused-commit.test.mjs` is already listed under
`plugins/openspec/hooks/deliver-check.mjs` in both its `files` entry (line 851, the file at line 897) and its
`direct` entry (line 2061, the file at line 2074), so the gate selects it.

## Tests

Every new test's name starts `refused-commit-auto-merge-one-scan <id>`. Layer: `collectState` through a
`git` shim on `PATH` that logs each call's arguments and then runs the real git (O-1 to O-3), the existing
fixtures (`archiving()`, `scenario()` on the GitHub simulator, `prModeChange()` and `mergeReady()` on the
fake `gh`); `heldOnHead` (O-4). Suite: `refused-commit` (`plugins/openspec/hooks/refused-commit.test.mjs`),
in a new block appended at the end of the file, after refused-commit-auto-merge-budget B-8 (line 834).

Real git in both modes. The file calls `fakeGitFile()` (line 19): with `DEVKIT_SUITE_GIT` unset the suite
serves git from an in-memory fake, and `realGit(t)` (`scripts/git-fake.mjs` line 3821) takes it off for the
test; with `DEVKIT_SUITE_GIT=real` there is no fake and `realGit(t)` does nothing. Either way, once
`realGit(t)` ran, `execGit` (`plugins/openspec/hooks/guard.mjs` line 69) spawns `git` through
`execFileSync`, which looks the program up in `process.env.PATH` at each spawn; `deliver-check.mjs`'s `git()`
passes no `env`, so a shim put first on `process.env.PATH` sees every call the run makes. So each O test
starts with `realGit(t)`, before its fixture is built (a fixture built on the fake has no repository on
disk). The simulator's and the fake `gh`'s own git calls run with the `PATH` their `env` captured when the
fixture was made, so they are not logged; the count reads only the scan's remote read, whose form
(`for-each-ref --format=%(objectname) refs/remotes`) no other code of the run uses. The shim is the pattern
of git-seam-tests H-1 (`plugins/openspec/hooks/git-seam.test.mjs` line 492): a `/bin/sh` script that appends
`"$@"` to a log and `exec`s the real git found on `PATH`. A script written as a string is not a spawn, so
git-seam-tests C-11's scan of fake-served files finds nothing in the block.

Imports: none added. Reused from the file's scope: `test`, `assert`, `existsSync`, `readFileSync`,
`writeFileSync`, `join`, `tmpFolder`, `D`, `git`, `scenario`, `archiving`, `head`, `mergeReady`, `realGit`,
`LINES`, `mark`, `commit`, `pushed`, `featRepo`, `ON` and `prModeChange` (lines 5-17, 21-47 and 704-724).

The block, exactly (96 lines with its leading blank line):

```js

// refused-commit-auto-merge-one-scan (design D-1, D-2). Invariant: one run of collectState scans git for refused commits once (one
// `for-each-ref refs/remotes`, the scan's remote read), and after the merge a two-prs change's narrowing to HEAD gives what a scan on HEAD
// alone gives. Layer: collectState through a git on PATH that logs its arguments, then runs the real git; heldOnHead. Suite: this file.
const SCAN = / for-each-ref --format=%\(objectname\) refs\/remotes$/;
// Runs `run` with a git on PATH that logs each call's arguments, one call a line, before it runs the real git; gives run's value, the
// number of logged calls that are the scan's remote read, and the number of all logged calls. Real git only: each caller starts with realGit(t).
function counted(run) {
  const bin = tmpFolder('devkit-one-scan-bin-');
  const log = join(bin, 'calls.log');
  const real = process.env.PATH.split(':').map((d) => join(d, 'git')).find((p) => existsSync(p));
  writeFileSync(join(bin, 'git'), `#!/bin/sh\necho "$@" >> '${log}'\nexec '${real}' "$@"\n`, { mode: 0o755 });
  const before = process.env.PATH;
  process.env.PATH = `${bin}:${before}`;
  let value;
  try { value = run(); } finally { process.env.PATH = before; }
  const calls = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean) : [];
  return { value, scans: calls.filter((c) => SCAN.test(c)).length, calls: calls.length };
}

test('refused-commit-auto-merge-one-scan O-1 two-prs after the merge with a refused commit held on HEAD: the run reads the remote-tracking refs once, and the commit still holds', (t) => {
  realGit(t);
  const s = archiving();
  pushed(s.wt, 'chore/archive-feat');
  const sha = commit(s.wt, 'work');
  mark(s.wt, sha);
  s.sim.setAutoMerge(s.basePr, 'merge');
  const { value: st, scans, calls } = counted(() => s.state());
  assert.ok(calls > 0, 'the shim logged the run\'s git calls');
  assert.equal(scans, 1, 'one scan in the run');
  assert.deepEqual(st.refused, [{ sha, lines: LINES }]);
  const n = D.nextStep(st);
  assert.deepEqual([n.step, n.number, n.why, n.sha], ['disable-auto-merge', s.basePr, 'refused-commit', sha], 'the archive pull request is judged: the run is after the merge');
});

test('refused-commit-auto-merge-one-scan O-2 two-prs after the merge: the narrowing gives what refusedCommits on HEAD gives, a commit held on the support branch alone holds nothing, and the commits on HEAD hold oldest first', (t) => {
  realGit(t);
  const s = archiving();
  const support = s.addWt('feat-develop', { from: 'feat' });
  const aside = commit(support, 'resolution');
  mark(support, aside);
  const early = ['HEAD', 'refs/heads/feat-develop'];
  assert.deepEqual(D.refusedCommits(s.wt, early).map((c) => c.sha), [aside], 'the early read holds the support commit');
  const alone = s.state();
  assert.equal(alone.refused, undefined, 'the support commit alone holds nothing');
  assert.deepEqual(D.refusedCommits(s.wt, ['HEAD']), [], 'as the read on HEAD alone gives');
  pushed(s.wt, 'chore/archive-feat');
  const first = commit(s.wt, 'one');
  const second = commit(s.wt, 'two');
  mark(s.wt, first, `${LINES[0]}\n`);
  mark(s.wt, second);
  assert.deepEqual(D.refusedCommits(s.wt, early).map((c) => c.sha).sort(), [aside, first, second].sort(), 'the early read holds all three');
  const both = s.state();
  assert.deepEqual(both.refused, D.refusedCommits(s.wt, ['HEAD']), 'the read on HEAD alone');
  assert.deepEqual(both.refused, [{ sha: first, lines: [LINES[0]] }, { sha: second, lines: LINES }], 'oldest first, the support commit left out');
});

test('refused-commit-auto-merge-one-scan O-3 a run with no two-prs narrowing reads the remote-tracking refs once: pr mode, merge mode, and two-prs before the merge, each with a refused commit held', (t) => {
  realGit(t);
  const cases = [];
  const pr = prModeChange();
  cases.push(['pr mode', pr.sha, counted(() => pr.collect({ autoMergeRequest: ON }).state)]);
  const m = mergeReady();
  pushed(m.root, 'feat');
  const merged = commit(m.root, 'work');
  mark(m.root, merged);
  cases.push(['merge mode', merged, counted(() => D.collectState(m.root, 'feat', { env: m.env }))]);
  const s = scenario();
  s.openBoth();
  const support = s.addWt('feat-develop', { from: 'feat' });
  const aside = commit(support, 'resolution');
  mark(support, aside);
  cases.push(['two-prs before the merge', aside, counted(() => s.state())]);
  for (const [label, sha, { value, scans, calls }] of cases) {
    assert.ok(calls > 0, `${label}: the shim logged the run's git calls`);
    assert.equal(scans, 1, `${label}: one scan in the run`);
    assert.deepEqual(value.refused, [{ sha, lines: LINES }], `${label}: the commit holds`);
  }
});

test('refused-commit-auto-merge-one-scan O-4 heldOnHead keeps, in their order, the commits the head reaches, holds nothing with no head or nothing held, and throws when git cannot answer', (t) => {
  realGit(t);
  const root = featRepo();
  const a = commit(root, 'a');
  git(root, 'switch', '-q', '-c', 'side');
  const c = commit(root, 'c');
  git(root, 'switch', '-q', 'feat');
  const b = commit(root, 'b');
  const top = head(root);
  const held = [{ sha: a, lines: [] }, { sha: c, lines: LINES }, { sha: b, lines: [LINES[0]] }];
  assert.deepEqual(D.heldOnHead(root, held, top), [held[0], held[2]], 'the commits the head reaches, in their order; the side commit is dropped');
  assert.deepEqual(D.heldOnHead(root, [held[2], held[0]], top), [held[2], held[0]], 'the order given is kept');
  assert.deepEqual(D.heldOnHead(root, held, null), [], 'no head holds nothing');
  assert.deepEqual(D.heldOnHead(root, [], top), [], 'nothing held');
  assert.throws(() => D.heldOnHead(root, [{ sha: '0'.repeat(40), lines: [] }], top), (error) => typeof error.status === 'number' && error.status !== 1, 'a commit git cannot read throws');
});
```

Notes on the block. O-1's last assertion shows the run took the post-merge branch: before the merge the
checker judges the change pull request, and only after it the archive pull request `s.basePr`
(refused-commit-auto-merge-test-archive-pr C-1, line 641, reads the same step). O-2's first and fourth
assertions show the early read held what the narrowing then drops, so the narrowing ran; its sorted
comparison of the three-commit early read does not depend on the order of commits on two branches. O-3's
three runs share one test and are asserted each, under its own label. O-4's commit `c` is on a branch `feat`
never reaches; the all-zero sha is a commit git cannot read, so `merge-base` exits 128.

### Test table (each AC variant and what proves it)

| AC | Variant | Proof | Red at the base |
|---|---|---|---|
| AC-1 | `two-prs` after the merge, commit held on `HEAD`: one `for-each-ref refs/remotes` in the run | O-1 (`scans` 1, the commit held, the archive pull request judged) | yes (`scans` 2) |
| AC-1 | red when the second scan is back | M1: O-1 red | n/a (mutation, task 1.5) |
| AC-2 | a commit held on the support branch alone holds nothing after the merge | O-2, first part (and P-5, unchanged) | no (the base's second scan gives the same) |
| AC-2 | a commit held on `HEAD` still holds after the merge | O-2, second part (two commits, oldest first, equal to `refusedCommits(s.wt, ['HEAD'])`), and O-1 | no |
| AC-2 | the narrowing is what removes the support commit | M2: O-2 and P-5 red | n/a (mutation, task 1.5) |
| AC-2 | the filter keeps order, drops an unreached commit, holds nothing with no head or nothing held, throws on a git failure | O-4, one assertion each | yes (`heldOnHead` is not a function) |
| AC-3 | `pr` mode, commit held: one scan | O-3, case `pr mode` | no (green at the base) |
| AC-3 | `merge` mode, commit held: one scan | O-3, case `merge mode` | no (green at the base) |
| AC-3 | `two-prs` before the merge, commit held on the support branch: one scan | O-3, case `two-prs before the merge` | no (green at the base) |
| AC-4 | every existing test of `refusedCommits` passes unchanged | push-after-refused-commit T1 to T5, refused-marker-unwritable T1 to T4, green in task 1.4 and at the gate | no |
| AC-4 | every existing test of the refused-commit state passes unchanged | the rest of `refused-commit.test.mjs` (T6 to T15, refused-marker-unwritable T5 to T8, R-1 to R-8, Q-1 to Q-4, C-1, P-1 to P-7, B-8), green in task 1.4 and at the gate | no |

O-3 asserts each of its three cases separately (`calls`, `scans` and `refused` per label). O-4 asserts each
of its five cases with its own labelled assertion.

The red run of task 1.2 fails exactly O-1 and O-4; O-2, O-3 and every existing test of the file pass at
the base (O-2 and O-3 are green at the base: they pin what the base already does, and the mutations prove
them).

### Mutations

Each is applied alone to `plugins/openspec/hooks/deliver-check.mjs` after task 1.3, run with
`node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`, then restored (the file's
`git diff --numstat` against the base reads `12 1` again). The list is a floor (docs/conventions.md); the
evidence row lists the mutations actually run.

- M1, the second scan back: D-2's code line becomes the base's line 3816,
  `const refused = two && postMerge && refusedEarly.length ? refusedCommits(root, ['HEAD']) : refusedEarly;`.
  Expected failing tests, exactly: O-1.
- M2, the filter dropped: D-2's code line becomes `const refused = refusedEarly;`. Expected failing tests,
  exactly: O-2, refused-commit-auto-merge-pr-mode P-5.
- M3, every git failure drops the commit: in `heldOnHead`, `if (error.status === 1) return false; throw error;`
  becomes `return false;`. Expected failing tests, exactly: O-4.
- M4, no head guard: in `heldOnHead`, the line `if (!head) return [];` is deleted. Expected failing tests,
  exactly: O-4.

A failing set other than the one named stops the task and goes to the coordinator with the failing names.

### Tests that pin the replaced line or `refusedCommits`' calls

Searched with `grep -rn "refusedCommits\|refusedEarly" plugins scripts`, `grep -rln "for-each-ref" plugins scripts`
(test files that name the remote read), and `grep -rn "readFileSync(join(here, 'deliver-check.mjs')" plugins`
(tests that read `deliver-check.mjs` as text).

| Test | Invariant, layer, suite | What changes |
|---|---|---|
| `refused-commit.test.mjs` push-after-refused-commit T1 to T5, refused-marker-unwritable T1 to T4 (and the bare and folder cases at lines 412, 418 and 471) | what `refusedCommits` gives for markers, remotes, refs and worktrees; `refusedCommits`; `refused-commit` | unchanged: `refusedCommits` is not edited |
| `refused-commit.test.mjs` refused-commit-auto-merge-pr-mode P-4, P-5 | the early read on the support branch before the merge, and the narrowing after it; `collectState`; `refused-commit` | unchanged; P-5 now passes through `heldOnHead` and turns red under M2 |
| `refused-commit.test.mjs` refused-commit-auto-merge-test-archive-pr C-1 | a held commit on the archive branch of a two-prs change, post-merge; `collectState`; `refused-commit` | unchanged; passes through `heldOnHead` (the commit is on `HEAD`) |
| `refused-commit.test.mjs` T6 to T15, refused-marker-unwritable T5 to T8, R-1 to R-8, Q-1 to Q-4, P-1 to P-3, P-6, P-7, B-8 | the hold, its steps and texts; `nextStep`, `collectState` or the Markdown; `refused-commit` | unchanged: none runs the post-merge `two-prs` narrowing with a support-only commit |
| `deliver-check-items.test.mjs` merge-refused-commit-in-progress T8; `deliver-check-cli.test.mjs` line 687; `deliver-check-archive-summary.test.mjs` line 45; `release-note.test.mjs` line 973 and AC-9; `refused-commit.test.mjs` T11 (line 209) | the text of `deliver-check.mjs`: `'MERGE_HEAD'` once, the `step('...')` names, no `step('merged'`, the relative imports | unchanged: D-1 and D-2 add no step, no `'MERGE_HEAD'` and no import |
| `delivery-train-*.test.mjs`, `change-loop-release-note.test.mjs`, `git-fake.test.mjs` F-1 (`for-each-ref` in their own git reads) | their own refs; their own layers and suites | unchanged: none counts the checker's `for-each-ref` |

No existing test counts `collectState`'s git calls, so no existing pin of two scans exists to edit. The
test ids O-1 to O-4 are new in the file.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| A split scan returning each commit with the refs that reach it, `refusedCommits` kept as a wrapper (the coordinator's suggestion) | It adds a `merge-base` per commit and per tip to every two-tip run, the pre-merge one included, a field to strip before the state, and an edit of `refusedCommits` (D-4) |
| A per-run cache of `refusedCommits` keyed by root and refs | The second call asks other refs, so a cache keyed by refs would still scan; one keyed by root alone would answer a `HEAD`-only read with the support branch's commits. A local passed down is enough (D-3) |
| Return the remote tips from the scan and run `rev-list HEAD ^<tips>` in the narrowing | It still walks the unpushed range a second time, which the requirement counts as the scan; the order would be exact by construction, but the cost the line removes would stay |
| `gitOk(root, ['merge-base', '--is-ancestor', sha, 'HEAD'])` in the narrowing line | `gitOk` answers false on every failure, so a git error would release a held commit; the base threw. `heldOnHead` keeps exit 1 apart from other failures (D-1) |
| Count the scan with a counting runner installed through `useGit` | The runner would have to spawn git itself in a fake-served test file, which git-seam-tests C-11 refuses; a shim on `PATH` reaches the same calls with no spawn in the file |

## Implementation plan

Order: tests (red first) → `heldOnHead` and the narrowing line → green runs (default and real git) →
mutations → roadmap tick → validation and the gate.

- **Per surface.** `plugins/openspec/hooks/deliver-check.mjs` (D-1, D-2);
  `plugins/openspec/hooks/refused-commit.test.mjs` (the O block); `openspec/roadmaps/train.md` (one tick).
  No worker, panel, CompozyOS kit, core pack, doc or spec file.
- **Files.** Modify: `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/refused-commit.test.mjs`,
  `openspec/roadmaps/train.md`. Create: the `proof/` files only. Delete: none.
- **Estimate.** Optimistic 1.5 h, likely 2.5 h, pessimistic 4 h (a base merge that brings
  `deliver-check.mjs` and a gate rerun).

| Component | Hours | Type | Risk |
|---|---|---|---|
| O block, red run | 0.75 | Testing | LOW |
| `heldOnHead` and the narrowing line | 0.25 | Core | LOW |
| Green runs (default and real git), mutations M1 to M4 | 0.75 | Testing | LOW |
| Roadmap tick, validation, the gate | 0.75 | Testing | LOW |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| The shim misses calls because some code passes an `env` whose `PATH` lacks it | LOW × MEDIUM | `deliver-check.mjs`'s `git()` passes no `env` (line 231); `calls > 0` is asserted in each run, and the red run must show `scans` 2 for O-1, which proves the shim sees the scan |
| A sibling merged into `origin/main` edits `collectState`'s refused lines or `refusedCommits` before this change lands | LOW × MEDIUM | The loop's merge of the base before the gate (task 2.3); a moved line is corrected in `proposal.md`, `design.md` and `tasks.md` in the merge commit, and the checks of 1.3 and 1.4 run again |
| The real git found first on `PATH` is a wrapper that changes the logged form | LOW × LOW | The shim logs its own `"$@"`, before any wrapper runs; the regex is anchored on the end of the line only |
| An order difference in the declared limit of D-5 shows up in a real run | LOW × LOW | The set is the same; only the first sha named could differ; a real case goes to a follow-up line |
| The roadmap tick conflicts with a sibling's edit of `openspec/roadmaps/train.md` | MEDIUM × LOW | The tick changes one character of this change's own line; a conflict keeps every tick (docs/conventions.md) |
| A sibling takes the next devkit-openspec patch number first | HIGH × LOW | `release.md` holds no number; the delivery numbers it at the merge against `origin/main` then (ADR 0034) |

**Assumptions.** Lines 3801 and 3816 are the only calls of `refusedCommits` in production code (the grep
in Context); `deliver-check.mjs`'s `git()` passes no `env` (line 231); `archiving()`, `scenario()`,
`prModeChange()`, `mergeReady()` and `featRepo()` build their repositories on real git after `realGit(t)`
(P-4, P-5 and C-1 do so today; `prModeChange()` and `mergeReady()` run on real git in a
`DEVKIT_SUITE_GIT=real` run); `ON` and `prModeChange` are in scope at the end of the file (lines 704 and 709).
If one differs, the task stops.

**Dependencies.** `push-after-refused-commit`, `refused-marker-unwritable` and
`refused-commit-auto-merge-pr-mode` (all archived, on `origin/main`).

## Rollback

Put back the base's line 3816 and remove `heldOnHead` and the O block: the run scans twice again, with the
same answer. No data, marker or GitHub state is written by the change.
