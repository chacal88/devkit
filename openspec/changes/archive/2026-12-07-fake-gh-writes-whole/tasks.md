<!-- devkit-stage tasks result=passed attempt=1 commit=65493a0d8433ae773fa59962a1a8f8dd0b72ee1c -->
# Tasks

Change: `fake-gh-writes-whole` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `65493a0d` on `main` `1faf5682`; `origin/main` at `ea12f76e`. Script:
`devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Not edited: `FAKE_GH_FAST`, the stderr answers (`fail` of `SIM_GH`, the no-fixture answer
of `FAKE_GH`), every other `*-fixtures.mjs` module, every existing test file, every hook, skill, agent,
document, ADR and `openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or
writes an ADR: `release.md` carries the release (ADR 0034).

**How every test run is made (the Avell).** Through `node scripts/test-suite.mjs`, never bare
`node --test`, as `mkdir -p /var/tmp/ds && env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 ...`,
as a background command of the tool, never with a shell `&`. Before each run check
`pgrep -fa "[s]cripts/test-suite.mjs$"`: while a whole-suite run (a train's) is going, start nothing.
Record `/proc/loadavg` next to each run. Save each run's output as printed under
`openspec/changes/fake-gh-writes-whole/proof/`. A gate command below is written without that prefix; the
run adds it. Scratch files go to the session's scratchpad, never into the tree; end every task with
`git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.4, 1.7, 2.2 |
| AC-2 | 1.2, 1.5, 1.7, 2.2 |
| AC-3 | 1.2, 1.3, 1.7, 2.2 |
| AC-4 | 1.2, 1.3, 1.4, 1.5, 1.7, 2.2 |
| AC-5 | 1.6, 1.7, 2.2, 2.3 |

## The how

**H-1 The base.** `origin/main` (`ea12f76e`) is 14 commits past the branch's base `1faf5682`; none of them
touches `plugins/openspec/hooks/test-fixtures.mjs`, and their `scripts/test-map.json` edit adds links to
the `files` key of `train-loop`/`train-head` only. Task 1.1 merges it. If a later `origin/main` moves a
file or a line this plan names (the four write sites, the `shared` key), the same merge commit corrects
`proposal.md` and `tasks.md` (CLAUDE.md, the base-merge rules).

**H-2 The helper (`plugins/openspec/hooks/test-fixtures.mjs`).** Right before `const FAKE_GH =` (line
~103), add a comment and one module constant (not exported), written with `String.raw` so its text is
the script source as typed. Its text holds no backslash, no backtick and no `${`, so it can be put inside
both a `String.raw` literal and a plain template literal unchanged:

```js
// The one way a fixture script answers and leaves (fake-gh-writes-whole), put in each script by a ${ANSWER_SOURCE} substitution:
// the stdout answer goes out through fd 1 in a loop retried on EAGAIN, so it is whole before the exit (on a Mac a pipe takes
// 64 KiB, and a write followed at once by an exit cuts a larger answer short); then the stderr answer, if any; then the exit.
const ANSWER_SOURCE = String.raw`const answer = (v, code = 0, err = '') => {
  const { writeSync } = require('node:fs');
  const bytes = Buffer.from(typeof v === 'string' ? v : JSON.stringify(v));
  for (let at = 0; at < bytes.length;) {
    try { at += writeSync(1, bytes, at); } catch (e) { if (e.code !== 'EAGAIN') throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5); }
  }
  if (err) process.stderr.write(err);
  process.exit(code);
};`;
```

Each script puts `${ANSWER_SOURCE}` on its own line right after its last `require` line. `FAKE_GH`
and `FAKE` are plain template literals, so their own `\\n` escapes stay as they are and the substitution
puts in the helper's text as is. `SIM_GH` is a `String.raw` literal, where `${...}` is still a
substitution, so the same line works there. The helper takes `writeSync` from `node:fs` itself, so it
depends on no name of the script (`FAKE_GH` and `FAKE` call `require('fs')`, `SIM_GH`
`require('node:fs')`). The name `answer` is free in all three scripts (grep at the plan base: the only
`answer` in the module is the host function `answerLine`, line ~348, outside every script). The text holds
`writeSync(1,` once and `process.stdout.write` nowhere.

**H-3 The three scripts.** Each edit keeps every byte on stdout and stderr, and every exit code, as at the
base:

- `FAKE_GH` merged-body answer (line ~131): `if (hit) answer(JSON.stringify(project(hit)));`
- `FAKE_GH` merged-list answer (line ~140): `if (Array.isArray(fx.stdout)) answer(JSON.stringify(fx.stdout.map(project)), fx.exit === undefined ? 0 : fx.exit);`
- `FAKE_GH` `finish` (lines ~147-151) becomes
  `const finish = () => answer(fx.stdout === undefined ? '' : typeof fx.stdout === 'string' ? fx.stdout : JSON.stringify(fx.stdout), fx.exit === undefined ? 0 : fx.exit, fx.stderr);`.
  The order stays stdout, then stderr, then the exit. `if (fx.sleep) setTimeout(finish, fx.sleep); else finish();`
  stays as it is, so the sleep path answers through the helper too. An undefined `stdout` writes zero
  bytes, as before. `fx.stderr` is written only when truthy, as before.
- `SIM_GH` (lines ~518-525): the comment and the local `out` loop are replaced by `${ANSWER_SOURCE}`
  (placed right after `const cp = require('node:child_process');`) and, where `out` was,
  `const out = (v) => answer(v);`. The twenty `out(...)` call sites and `fail` stay as they are.
- `FAKE` (lines ~770-771): the stdout line and `process.exitCode = ...` become
  `answer(r.stdout === undefined ? '' : typeof r.stdout === 'string' ? r.stdout : JSON.stringify(r.stdout), r.code === undefined ? 0 : r.code);`.
  The `if (r.stderr) process.stderr.write(r.stderr);` line stays before it, so stderr still comes first.
  `process.exit(code)` ends with the same status as `process.exitCode = code` did: the script has no
  pending work after the write.

**H-4 The tests (`plugins/openspec/hooks/fixture-scripts.test.mjs`, new).** Header, like
`test-map-skills.test.mjs`:
`// node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs`,
`// fixture-scripts: the fixture scripts of test-fixtures.mjs answer on stdout through one whole-write helper (fake-gh-writes-whole).`,
`// Layer: the test fixtures (test-fixtures.mjs), read as source and run as child processes. Suite: this file, in a process of its own.`
The file imports `fakeGh`, `simGitHub` and `fakeCompozy` from `./test-fixtures.mjs`, and `tmpFolder` from
`./test-tmp.mjs`. It makes every folder through those helpers, never `mkdtempSync` or `tmpdir()`, which
the `test-tmp.test.mjs` scan refuses. It starts children with `spawn`/`spawnSync` of `node:child_process`.
It does not call `fakeGitFile()`: no test here runs git, so the git-seam fake-aware scan does not apply.
It reads the module as `readFileSync(join(HERE, 'test-fixtures.mjs'), 'utf8')`. A local helper
`drainSlowly(command, args, env)` spawns with `stdio: ['ignore', 'pipe', 'pipe']`, pauses `stdout` at once,
waits 300 ms, resumes, then collects `stdout` and `stderr` as Buffers. It resolves
`{ status, stdout, stderr }` on `close`. Each test states its invariant in a comment:

| Test | Invariant (AC) | Red at the base |
|---|---|---|
| T-1 `fake-gh-writes-whole AC-4 no fixture script of test-fixtures.mjs writes on stdout outside the whole-write helper` | A local `stdoutWrites(text)` returns `<line>: <text>` for each line that holds `process.stdout.write`. First it is shown to fail where it should: it flags `process.stdout.write(x); process.exit(0);`, flags `process.stdout.write(x);\nprocess.exit(1);` (a write, then a bare exit) and passes `answer(x, 1);`. Then `stdoutWrites(<the module>)` is `[]`. Any write on stdout outside the helper fails, so a write and an exit, in one line or two, are both refused (AC-4). | Red: lines ~131, ~140, ~148 and ~770 |
| T-2 `fake-gh-writes-whole AC-3 the whole-write loop is written once and every fixture script carries it` | The module's text holds `writeSync(1,` exactly once. The script that `fakeGh()` installs (`<bin>/gh-node.cjs`), the one `simGitHub({ origin: tmpFolder('devkit-fixture-scripts-') })` installs (`<dir>/bin/gh`) and the one `fakeCompozy()` installs (`.bin`) each hold `const answer = (v, code = 0, err = '') => {` exactly once. The `simGitHub` script holds `const out = (v) => answer(v);` (AC-3). | Red: no script holds the helper |
| T-3 `fake-gh-writes-whole AC-1 the node fake gh hands a 200 KiB answer over whole through a slowly drained pipe, with its code` | `big = 'x'.repeat(200 * 1024)`; `gh = fakeGh()`; `gh.set('pr-list-state-merged', { stdout: [{ number: 7, title: 't', body: big }] })`. (a) The merged-body answer: `drainSlowly(join(gh.bin, 'gh'), ['pr', 'view', '7', '--json', 'body'], gh.env)`; the bash fast path hands it to `gh-node.cjs`. It gives status 0 and stdout `JSON.stringify({ body: big })`. (b) The merged-list answer: `['pr', 'list', '--state', 'merged', '--json', 'number,body']` gives status 0 and stdout `JSON.stringify([{ number: 7, body: big }])`. (c) The fixture answer on the sleep path: `gh.set('pr-checks', { stdout: big, stderr: 'warn\n', exit: 3, sleep: 20 })`, then `drainSlowly(process.execPath, [join(gh.bin, 'gh-node.cjs'), 'pr', 'checks', '5'], gh.env)`. It gives status 3, stdout `big` and stderr `warn\n` (AC-1). | Red on the Avell at the base (the merged-body answer arrived at 146176 of 204800 bytes); green after |
| T-4 `fake-gh-writes-whole AC-2 the fake compozy hands a 200 KiB answer over whole and keeps its answers and codes` | `c = fakeCompozy({ 'loop runs': { stdout: big, stderr: 'e', code: 3 }, 'workspace info': { stdout: { workspace: { name: 'w' } } } })`. `drainSlowly(c.bin, ['loop', 'runs'], { ...process.env, ...c.env })` gives status 3, stdout `big` and stderr `e`. `spawnSync(c.bin, ['workspace', 'info'])` gives status 0 and stdout `{"workspace":{"name":"w"}}`. `spawnSync(c.bin, ['other', 'call'])` gives status 0 and empty stdout (AC-2). | Green at the base and after (a small drain keeps it whole) |

The red evidence at the base is T-1, T-2 and T-3 (proof/red-fixture-scripts.txt): the cut shows on this
Avell too, where the node fake `gh` hands over 146176 of 204800 bytes. T-4 is green at the base and keeps
the compozy fake's bytes and codes. On a Mac the same tests prove the cut is gone.

**H-5 The test map (`scripts/test-map.json`).** The new test must be linked, or the runner refuses the
map (M6: a suite test that nothing links to; importing a shared helper is not a link). The `shared` key
`"plugins/openspec/hooks/test-fixtures.mjs": []` becomes
`"plugins/openspec/hooks/test-fixtures.mjs": ["plugins/openspec/hooks/fixture-scripts.test.mjs"]`, in
the same task that adds the file. The file is fast and goes in no `slow` list. Grep at the plan base: no test
pins that entry's list. `test-suite.test.mjs` (line ~1291) only asserts that the key exists, and
`git-seam.test.mjs` (line ~514) reads only the `git-fake` keys.

**H-6 The selection.** Measured at the plan base with `selectTests` of `scripts/test-suite.mjs`, the own
path `test-fixtures.mjs` selects the same 21 fast files in both tiers (S3, plus S8's four scanners).
`compozy-driver.test.mjs`, `git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs` and
`test-tmp.test.mjs` are among them. The new file selects itself (S1) and the scanners again (S8). No
slow file is selected (ADR 0036 decision 2). The slow suites that use the three fakes directly or through
`deliver-check-fixtures.mjs`, `deliver-check-archive-fixtures.mjs` or `delivery-train-fixtures.mjs` are
30 files, `delivery-train-next.test.mjs`, `change-loop-compozy.test.mjs`,
`change-loop-declared-ends.test.mjs` and `change-loop-post-merge.test.mjs` among them. AC-5 names the
first and the `change-loop` suites, so task 1.6 runs those four by name with `compozy-driver.test.mjs`.
The whole-suite runs of task 2.3 run all 30.

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| `process.exit` in `FAKE` ends a reply differently than `process.exitCode` | LOW × MEDIUM | T-4 pins status, stdout and stderr; `compozy-driver.test.mjs` is in every gate; task 1.6 runs the `change-loop-compozy` suite |
| The git-seam tokenizer misreads the new `${ANSWER_SOURCE}` substitutions inside `String.raw` | LOW × LOW | `git-seam.test.mjs` is selected by every gate (S3/S8) |
| A large answer blocks the child while `drainSlowly` holds the pipe | LOW × LOW | the hold is 300 ms; the helper waits 5 ms per `EAGAIN` and the reader resumes |
| The whole-suite runs of task 2.3 stall the Avell | MEDIUM × MEDIUM | conductor's task, after the gates, on the Avell only, with the coordinator's slot and no other suite running |

## 1. The shared whole-write helper

- [x] 1.1 Conductor: merge `origin/main` (at least `ea12f76e`) into the branch and, if it moved a file or line this plan names, correct `proposal.md` and `tasks.md` in the same commit (H-1); check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.2 Write `plugins/openspec/hooks/fixture-scripts.test.mjs` with T-1 to T-4 (H-4) and link it in `scripts/test-map.json` (H-5), then run the file alone (the red half, AC-1, AC-2, AC-3, AC-4); check: `proof/red-fixture-scripts.txt` shows T-1 failing on the four write lines, T-2 failing on the missing helper, T-3 failing on the cut answer (a short stdout), T-4 passing, and no other failure.
- [x] 1.3 Add `ANSWER_SOURCE` before `FAKE_GH` in `plugins/openspec/hooks/test-fixtures.mjs` and switch `SIM_GH` to it (H-2, H-3; AC-3, AC-4); check: `grep -c "writeSync(1," plugins/openspec/hooks/test-fixtures.mjs` prints `1`, and a run of `plugins/openspec/hooks/delivery-train-next.test.mjs` passes, P9 N3 `train-record-body-bound AC-1` among its tests (output saved).
- [x] 1.4 Switch the three stdout answers of `FAKE_GH` to `answer` (H-3; AC-1, AC-4); check: `grep -n "process.stdout.write" plugins/openspec/hooks/test-fixtures.mjs` lists only the `FAKE` line, and T-3 passes in a run of the new file.
- [x] 1.5 Switch `FAKE` to `answer` (H-3; AC-2, AC-4); check: a run of `plugins/openspec/hooks/fixture-scripts.test.mjs plugins/openspec/hooks/compozy-driver.test.mjs` passes all of T-1 to T-4 and every `compozy-driver` test (output saved).
- [x] 1.6 Run the slow suites of AC-5 by name (H-6): `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs plugins/openspec/hooks/compozy-driver.test.mjs` (AC-5); check: it passes, with each file's test count equal to its count at the plan base, output saved as `proof/ac5-named-suites.txt`.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2, AC-3, AC-4, AC-5); the run's `tier: direct`, `selected` and `suite:` lines saved under `proof/`, its own `pass` row in `evidence.md`.

## 2. Validation

- [x] 2.1 Run `env TMPDIR=/var/tmp/ds DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/fixture-scripts.test.mjs` (the touched test file on real git); check: it passes, output saved as `proof/real-git-fixture-scripts.txt`, its own row in `evidence.md`.
- [x] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate fake-gh-writes-whole --type change --strict` (AC-1, AC-2, AC-3, AC-4, AC-5); each selective part is its own `pass` row in `evidence.md` with its `selected` lines and `suite:` line.
- [x] 2.3 Conductor: the runs `CONTRIBUTING.md` asks of a change to a fixtures module, before the first review round (AC-5). First the whole suite once with no `TMPDIR` override, in the machine's default environment (`node scripts/test-suite.mjs`). Then once from a developer's Claude Code session with its own `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set. Both run on the Avell alone, with the coordinator's slot (the Mac runs the trains). Otherwise they run on the Avell with no other suite running and the load recorded. Check: both pass, outputs under `proof/` (`gate-whole-default-env.txt`, `gate-whole-leaked-env.txt`) with the machine and SHA in their `evidence.md` rows.

## Workflow follow-up

- No real run of a stage agent: the change alters test fixtures, not what an agent writes, and no plan
  rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- Archive the change after the review bench approves and the train merges it.
