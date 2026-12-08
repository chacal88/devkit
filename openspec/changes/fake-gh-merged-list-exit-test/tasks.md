<!-- devkit-stage tasks result=passed attempt=1 commit=ebbe54dadd793c52733f562e883ec17deedea445 -->
# Tasks

Change: `fake-gh-merged-list-exit-test` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `ebbe54da` on `main` `9d6ed0cc`; `origin/main` as last fetched is `9d6ed0cc`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5). One phase.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Not edited: `plugins/openspec/hooks/test-fixtures.mjs`, `scripts/test-map.json`, every
other test file, hook, skill, agent, document, ADR and `openspec/specs/`. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034 decision 2).

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a
background command of the tool, never with a shell `&`. Before each run check
`pgrep -fa "[s]cripts/test-suite.mjs"`: while another suite run is going, start nothing. A machine whose
`/tmp` is short of room runs with `env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`) and
`--concurrency=3`; a command below is written without that prefix, and the run adds it. Record
`/proc/loadavg` next to each run (`<name>.load`). Save each run's output as printed under
`openspec/changes/fake-gh-merged-list-exit-test/proof/`, with every home path replaced by `~` and the
scratch folder's path by `<scratch>` before it is saved. Scratch files go to the session's scratchpad,
never into the tree; end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.5, 1.7 |
| AC-2 | 1.2, 1.3 |
| AC-3 | 1.1, 1.4, 1.7 |

## The how

**H-1 The base and the order of merges.** The sibling changes `whole-write-eagain-test` and
`fixture-scripts-answer-forms` (same roadmap, `openspec/roadmaps/train.md`) edit
`plugins/openspec/hooks/fixture-scripts.test.mjs` and merge ahead of this change. Task 1.1 merges
`origin/main` before the test is written, so the test lands on top of whatever they brought. The new test
is its own block, appended after the last test of the file, with one blank line before its comment; it
edits no existing line and no import line. If a sibling reaches `origin/main` only after task 1.2, the
merge of task 1.6 can conflict only where both sides appended at the end of the file; the resolution keeps
both blocks whole, the sibling's first, and changes no line of either. If a merge moves or rewrites the
merged-list line of `test-fixtures.mjs` (H-3) or the imports H-2 relies on, the same merge commit corrects
`proposal.md` and `tasks.md` (CLAUDE.md, the base-merge rules).

**H-2 The test (`plugins/openspec/hooks/fixture-scripts.test.mjs`, appended).**

- Invariant: the merged-list answer of the node fake `gh` (`pr list --state merged` answered from an
  array `stdout` of the fixture `pr-list-state-merged`) leaves with the fixture's `exit` and the array
  projected to the fields `--json` asks for, as the fake's other answers do.
- Layer: the test fixtures, the `FAKE_GH` script of `plugins/openspec/hooks/test-fixtures.mjs` that
  `fakeGh()` installs as `<bin>/gh-node.cjs`, run as a child process. The test calls `gh-node.cjs` with
  `process.execPath`, so the bash fast path (`<bin>/gh`, which hands this call to `gh-node.cjs` anyway)
  is not the layer under test.
- Suite: `plugins/openspec/hooks/fixture-scripts.test.mjs`, in a process of its own; fast, in no `slow`
  list of `scripts/test-map.json`.

The block, as written (`test`, `assert`, `spawnSync`, `join` and `fakeGh` are imported by the file
already; `fakeGh()` makes its folder through `tmpFolder`, so the `test-tmp.test.mjs` scan is satisfied):

```js
// Invariant (fake-gh-merged-list-exit-test AC-1): the merged-list answer of the node fake gh leaves with the fixture's exit code, as its other answers do.
// Layer: the FAKE_GH script of test-fixtures.mjs (gh-node.cjs), run as a child process. Suite: this file, in a process of its own.
test('fake-gh-merged-list-exit-test AC-1 the node fake gh answers a merged list with the fixture exit code and the projected array', () => {
  const gh = fakeGh();
  gh.set('pr-list-state-merged', { stdout: [{ number: 7, title: 't' }, { number: 8, title: 'u' }], exit: 4 });
  const list = spawnSync(process.execPath, [join(gh.bin, 'gh-node.cjs'), 'pr', 'list', '--state', 'merged', '--json', 'number'], { env: gh.env, encoding: 'utf8' });
  assert.equal(list.status, 4);
  assert.equal(list.stdout, '[{"number":7},{"number":8}]');
  assert.equal(list.stderr, '');
});
```

The exit `4` is distinct from `0` (the value a dropped `fx.exit` gives), `1` (a crash of the script) and
`99` (the fake's no-fixture answer); the stdout assertion keeps a crash with a non-zero status from
passing. With `--json number` the call resolves the key `pr-list-state-merged` and the file
`pr-list-state-merged.json`, so it takes the merged-list branch, not the plain fixture answer.

| Test | AC | Green on `origin/main` | Red on the mutated copy (H-3) |
|---|---|---|---|
| `fake-gh-merged-list-exit-test AC-1 the node fake gh answers a merged list with the fixture exit code and the projected array` | AC-1, AC-2 | yes | yes: `actual: 0, expected: 4` |

Checked on a scratch copy at the plan base (not saved; task 1.3 makes the recorded proof): the five tests
of the file pass on the current module; with the line mutated the new test fails with `actual: 0`,
`expected: 4` and the four `fake-gh-writes-whole` tests pass.

**H-3 The red proof (AC-2).** The line under test, in `FAKE_GH` of `test-fixtures.mjs` (line ~154 at the
plan base):
`if (Array.isArray(fx.stdout)) answer(JSON.stringify(fx.stdout.map(project)), fx.exit === undefined ? 0 : fx.exit);`.
The worktree's `test-fixtures.mjs` is never edited, not even for a moment. The proof runs on a scratch
copy of the working tree:

1. `S=<scratchpad>/red-tree`; `mkdir -p "$S"`; from the worktree root
   `tar --exclude=./.git -cf - . | tar -xf - -C "$S"` (the copy carries the uncommitted new test;
   `test-fixtures.mjs` imports hooks and `scripts/git-fake.mjs`, so the whole tree is copied, not the
   two files).
2. In the copy only, replace that line's answer call by `answer(JSON.stringify(fx.stdout.map(project)));`
   (the `fx.exit` argument dropped); `grep -c "fx.stdout.map(project)));" "$S/plugins/openspec/hooks/test-fixtures.mjs"`
   prints `1`.
3. From `$S`, `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs`; it exits 1.
4. Save its output, redacted (`sed -e "s#$S#<scratch>#g" -e "s#$HOME#~#g"`), as
   `proof/red-merged-list-exit.txt` with `proof/red-merged-list-exit.load`, then remove `$S`.

The `evidence.md` row of that run reads `pass: red on the mutated scratch copy as the plan expects`
with the measured numbers (the new test failing on `actual: 0, expected: 4`, the other tests passing),
never `fail`.

**H-4 The selection.** The own files are `plugins/openspec/hooks/fixture-scripts.test.mjs` and the
change's own folder (excluded, ADR 0036 decision 2). Read from `selectTests` of
`scripts/test-suite.mjs` at the plan base: the test file selects itself (rule S1) and the five scanners
of the map (rule S8: `git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`), the same
six files in the direct tier (ADR 0037 decision 5) and the full one. In this one-phase plan the phase's
gate is the last phase's gate, the evidence gate, `node scripts/test-suite.mjs --own-files`; the direct
tier runs once before it (task 1.5), and each is its own `pass` row in `evidence.md` (ADR 0036 decision
4). The map links `fixture-scripts.test.mjs` under the `shared` key of `test-fixtures.mjs` already, so
`scripts/test-map.json` is not edited (AC-3). Grep at the plan base: no test pins the test names or the
count of `fixture-scripts.test.mjs`; the other `pr-list-state-merged` fixture with an `exit`
(`deliver-check-archive-phase.test.mjs` line 82, no array) is untouched.

**H-5 Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| A sibling's merge conflicts with the appended block | MEDIUM × LOW | the block is appended and touches no existing line (H-1); task 1.6 merges right before the evidence gate and keeps both blocks |
| A sibling rewrites the merged-list line, so the red mutation of H-3 no longer matches | LOW × MEDIUM | step 2 of H-3 checks the mutated line by `grep -c`; a miss stops the task and the merge commit corrects this plan (H-1) |
| The proof leaks a home or scratch path into the public repository | LOW × MEDIUM | step 4 of H-3 redacts before saving; task 1.3's check greps the proof for the home path |
| The fake's routing changes so `--json number` reaches the plain fixture answer | LOW × LOW | that answer also exits with `fx.exit`, but its stdout would be the whole array; the stdout assertion turns red |

## 1. The merged-list exit test (one phase)

- [ ] 1.1 Conductor: merge `origin/main` into the branch (it brings `whole-write-eagain-test` and `fixture-scripts-answer-forms` when they have merged) and, if it moved a file or a line this plan names, correct `proposal.md` and `tasks.md` in the same commit (H-1; AC-3); check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `grep -cF "answer(JSON.stringify(fx.stdout.map(project)), fx.exit === undefined ? 0 : fx.exit);" plugins/openspec/hooks/test-fixtures.mjs` prints `1`.
- [x] 1.2 Append the test of H-2 to `plugins/openspec/hooks/fixture-scripts.test.mjs` as its own block after the file's last test, with no other edit (AC-1, AC-2); check: `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` passes with `fake-gh-merged-list-exit-test AC-1` among its passing tests, output saved as `proof/green-fixture-scripts.txt`, and `git diff origin/main -- plugins/openspec/hooks/fixture-scripts.test.mjs` shows only added lines.
- [x] 1.3 The red proof of H-3 on a scratch copy of the working tree, `fx.exit` dropped from the merged-list line of the copy's `test-fixtures.mjs` only (AC-2); check: `proof/red-merged-list-exit.txt` shows `fake-gh-merged-list-exit-test AC-1` failing on `actual: 0` and `expected: 4` and every other test of the file passing; `grep -c "$HOME" openspec/changes/fake-gh-merged-list-exit-test/proof/red-merged-list-exit.txt` prints `0`; `git diff --quiet origin/main -- plugins/openspec/hooks/test-fixtures.mjs` exits 0; the scratch copy is removed; the run's `evidence.md` row reads `pass: red on the mutated scratch copy as the plan expects` with its numbers.
- [x] 1.4 The scope check (AC-3); check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/fixture-scripts.test.mjs` and `openspec/changes/fake-gh-merged-list-exit-test/`, and `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/test-fixtures.mjs` exits 0.
- [x] 1.5 The direct tier (H-4; AC-1): run `node scripts/test-suite.mjs --own-files --direct`; check: it passes, its `tier: direct`, `selected` and `suite:` lines saved as `proof/gate-1-own-files-direct.txt` with `proof/gate-1-own-files-direct.load`, its own `pass` row in `evidence.md`.
- [x] 1.6 Conductor: right before the evidence gate, merge `origin/main` again when it moved since task 1.1, resolving a conflict in `fixture-scripts.test.mjs` as H-1 states; if the merge brought a change to an own file, run tasks 1.2 and 1.5 again (outputs replaced); check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate fake-gh-merged-list-exit-test --type change --strict` green (AC-1, AC-3); the selective part's `selected` and `suite:` lines saved as `proof/gate-1-own-files.txt` with `proof/gate-1-own-files.load`, its own `pass` row in `evidence.md`.

## Workflow follow-up

- No real run of a stage agent: the change adds a test of a fixture, not what an agent writes, and no
  plan rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- Archive the change after the review bench approves and the train merges it.
