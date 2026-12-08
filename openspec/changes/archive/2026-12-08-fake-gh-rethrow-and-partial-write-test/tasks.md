<!-- devkit-stage tasks result=passed attempt=1 commit=56a1a0a0dc5a45861140c6742db4ca72d3f0bf3c -->
# Tasks

Change: `fake-gh-rethrow-and-partial-write-test` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `56a1a0a0` on `main` `39107512`; `origin/main` as last fetched is `39107512`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5). One phase.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Not edited: `plugins/openspec/hooks/test-fixtures.mjs`, `scripts/test-map.json`, every
existing line of `plugins/openspec/hooks/fixture-scripts.test.mjs`, every other test file, hook, skill,
agent, document, ADR and `openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI
pin, or writes an ADR: `release.md` carries the release (ADR 0034 decision 2).

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a
background command of the tool, never with a shell `&`. Before each run check
`pgrep -fa "[s]cripts/test-suite.mjs"`: while another suite run is going, start nothing. Every run takes
the machine slot: `mkdir -p /var/tmp/ds` once, then `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs
--concurrency=3 ...`; a command below is written without that prefix and option, and the run adds them.
Record `/proc/loadavg` next to each run (`<name>.load`). Save each run's output as printed under
`openspec/changes/fake-gh-rethrow-and-partial-write-test/proof/`, with every home path replaced by `~`
and the scratch folder's path by `<scratch>` before it is saved. Scratch files go to the session's
scratchpad, never into the tree; end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.6, 1.8 |
| AC-2 | 1.2, 1.4, 1.6, 1.8 |
| AC-3 | 1.2, 1.3, 1.4 |
| AC-4 | 1.1, 1.5, 1.8 |

## The how

**H-1 The base and the order of merges.** The predecessor `fake-gh-merged-list-exit-test` and the
siblings that edit `plugins/openspec/hooks/fixture-scripts.test.mjs` (`whole-write-eagain-test`,
`fixture-scripts-answer-forms`) are on the plan base already. Task 1.1 merges `origin/main` before the
block is written, so the block lands on top of whatever reached `main` since. The block is inserted as its
own lines right after the closing `});` of the test
`whole-write-eagain-test AC-1 AC-2 the node fake gh retries a stdout write ...` and before the comment
`// Invariant (AC-2): the fake compozy hands a large answer over whole ...`, with one blank line on each
side; it edits no existing line and no import line. If a merge of task 1.7 conflicts there, the resolution
keeps both sides' lines whole, the base's first, and changes no line of either. If a merge moves or
rewrites the loop of `ANSWER_SOURCE` (H-3), the `whole-write-eagain-test` test or the helpers H-2 relies
on (`drainSlowly`, `fakeGh`, `tmpFolder`), the same merge commit corrects `proposal.md` and `tasks.md`
(CLAUDE.md, the base-merge rules).

**H-2 The block (`plugins/openspec/hooks/fixture-scripts.test.mjs`, inserted as H-1 states).**

- Invariant: the whole-write loop of the fixture scripts retries `EAGAIN` only, and leaves at once on any
  other write error, naming it (AC-1); after a partial write it resumes at the first byte not yet written,
  so the answer arrives whole and in order (AC-2).
- Layer: the test fixtures, the `ANSWER_SOURCE` loop in the `FAKE_GH` script of
  `plugins/openspec/hooks/test-fixtures.mjs` that `fakeGh()` installs as `<bin>/gh-node.cjs`, run as a
  child process with a `--require` preload that replaces `fs.writeSync` for fd 1, as `EAGAIN_ONCE` does.
  The test calls `gh-node.cjs` with `process.execPath`, so the bash fast path is not the layer under test.
- Suite: `plugins/openspec/hooks/fixture-scripts.test.mjs`, in a process of its own; fast, in no `slow`
  list of `scripts/test-map.json`.

The block, as written (`test`, `assert`, `readFileSync`, `writeFileSync`, `join`, `fakeGh`, `tmpFolder`
and `drainSlowly` are in the file already; `withPreload` makes its folder through `tmpFolder`, so the
`test-tmp.test.mjs` scan is satisfied; no comment cites an ADR):

```js
// The preload of the rethrow case: every write on fd 1 throws EPIPE, recorded as 'x' in the counter file, up to 20 throws;
// then writes pass through, so a loop that retried every error ends instead of hanging the suite.
const EPIPE_ALWAYS = (counter) => `const fs = require('node:fs');
const writeSync = fs.writeSync;
let thrown = 0;
fs.writeSync = function (fd, ...rest) {
  if (fd === 1 && thrown < 20) {
    thrown += 1;
    fs.appendFileSync(${JSON.stringify(counter)}, 'x');
    throw Object.assign(new Error('EPIPE: broken pipe, write (simulated)'), { code: 'EPIPE' });
  }
  return writeSync.call(fs, fd, ...rest);
};
`;

// The preload of the partial-write case: the first write on fd 1 writes half of what it is asked and returns that count ('h'),
// the next one throws EAGAIN once ('x'), then writes pass through.
const HALF_THEN_EAGAIN = (counter) => `const fs = require('node:fs');
const writeSync = fs.writeSync;
let step = 0;
fs.writeSync = function (fd, ...rest) {
  if (fd === 1 && step === 0) {
    const [buffer, offset] = rest;
    const from = offset === undefined ? 0 : offset;
    const written = writeSync.call(fs, fd, buffer, from, Math.floor((buffer.length - from) / 2));
    step = 1;
    fs.appendFileSync(${JSON.stringify(counter)}, 'h');
    return written;
  }
  if (fd === 1 && step === 1) {
    step = 2;
    fs.appendFileSync(${JSON.stringify(counter)}, 'x');
    throw Object.assign(new Error('EAGAIN: resource temporarily unavailable, write (simulated)'), { code: 'EAGAIN' });
  }
  return writeSync.call(fs, fd, ...rest);
};
`;

// A 200 KiB answer whose bytes carry their position, so a repeated or skipped stretch changes the bytes, not only the length.
const ordered = Array.from({ length: 200 * 1024 }, (_, i) => 'abcdefghijklmnopqrstuvwxyz'[i % 26]).join('');

// Runs `pr checks 5` of the node fake gh script with the preload made by `source`, resolving the run and what the counter file holds.
async function withPreload(gh, script, source) {
  const folder = tmpFolder('devkit-preload-');
  const counter = join(folder, 'steps');
  writeFileSync(counter, '');
  const preload = join(folder, 'preload.cjs');
  writeFileSync(preload, source(counter));
  const run = await drainSlowly(process.execPath, ['--require', preload, script, 'pr', 'checks', '5'], gh.env);
  return { ...run, steps: readFileSync(counter, 'utf8') };
}

// Invariant (fake-gh-rethrow-and-partial-write-test AC-1): the whole-write loop retries EAGAIN only; any other write error leaves the script at once, named, with no retry.
// Layer: the ANSWER_SOURCE loop of the FAKE_GH script of test-fixtures.mjs (gh-node.cjs), run as a child process with a preload. Suite: this file, in a process of its own.
test('fake-gh-rethrow-and-partial-write-test AC-1 the node fake gh leaves on a stdout write that throws EPIPE, naming it, with no retry', async () => {
  const gh = fakeGh();
  gh.set('pr-checks', { stdout: 'ok', exit: 3 });
  const run = await withPreload(gh, join(gh.bin, 'gh-node.cjs'), EPIPE_ALWAYS);
  assert.equal(run.steps, 'x');
  assert.equal(run.status, 1);
  assert.match(run.stderr.toString(), /EPIPE/);
  assert.equal(run.stdout.toString(), '');
});

// Invariant (fake-gh-rethrow-and-partial-write-test AC-2): after a partial write the loop resumes at the first byte not yet written, so the answer arrives whole and in order.
// Layer: the ANSWER_SOURCE loop of the FAKE_GH script of test-fixtures.mjs (gh-node.cjs), run as a child process with a preload. Suite: this file, in a process of its own.
test('fake-gh-rethrow-and-partial-write-test AC-2 the node fake gh resumes after a half write and an EAGAIN and hands a 200 KiB answer over whole and in order, with its code', async () => {
  const gh = fakeGh();
  gh.set('pr-checks', { stdout: ordered, stderr: 'warn\n', exit: 3 });
  const run = await withPreload(gh, join(gh.bin, 'gh-node.cjs'), HALF_THEN_EAGAIN);
  assert.equal(run.steps, 'hx');
  assert.equal(run.status, 3);
  assert.equal(run.stdout.length, ordered.length);
  assert.ok(run.stdout.equals(Buffer.from(ordered)), 'stdout is the answer byte for byte');
  assert.equal(run.stderr.toString(), 'warn\n');
});
```

Why these values. AC-1: the fixture's exit `3` and stdout `ok` are what a loop that retried `EPIPE`
would leave with once the preload stops throwing; the script that rethrows dies of an uncaught exception
instead, which node ends with status `1` and its stack, `EPIPE` included, on stderr, before any byte
reaches stdout. The counter is read first, so the "no retry" claim is the assertion a retrying loop
breaks (`'x'` against 20 of them). AC-2: the half write leaves `at` at a byte that is not a multiple of 26
(102400 = 26 × 3938 + 12), so a write that restarts at byte 0 puts `a...` where `m...` belongs, and the
byte comparison fails even where the total length happens to match; the counter `hx` proves both the
partial write and the `EAGAIN` were met, so a preload that never fired cannot pass. The `steps` field and
the `withPreload` runner are new names; `EAGAIN_ONCE`, `eagainOnce` and their `throws` field stay as they
are.

| Test | AC | Green on `origin/main` | Red on the mutated copy |
|---|---|---|---|
| `fake-gh-rethrow-and-partial-write-test AC-1 the node fake gh leaves on a stdout write that throws EPIPE, naming it, with no retry` | AC-1, AC-3 | yes | M-1: `run.steps` 20 `x` against `'x'` |
| `fake-gh-rethrow-and-partial-write-test AC-2 the node fake gh resumes after a half write and an EAGAIN and hands a 200 KiB answer over whole and in order, with its code` | AC-2, AC-3 | yes | M-2: the stdout length or byte assertion |

**H-3 The red proofs (AC-3).** The line under test, in `ANSWER_SOURCE` of `test-fixtures.mjs` (line 110 at
the plan base):
`try { at += writeSync(1, bytes, at); } catch (e) { if (e.code !== 'EAGAIN') throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5); }`.
The worktree's `test-fixtures.mjs` is never edited, not even for a moment. Each proof runs on its own
scratch copy of the working tree, made after task 1.2 so it carries the uncommitted block:

1. `S=<scratchpad>/red-<name>`; `mkdir -p "$S"`; from the worktree root
   `tar --exclude=./.git -cf - . | tar -xf - -C "$S"` (`test-fixtures.mjs` imports hooks and
   `scripts/git-fake.mjs`, so the whole tree is copied, not the two files).
2. In the copy only, apply the mutation, then check it by `grep -cF` on
   `"$S/plugins/openspec/hooks/test-fixtures.mjs"`:
   - M-1 (`<name>` = `rethrow`): delete `if (e.code !== 'EAGAIN') throw e; ` from that line (every error
     retried); `grep -cF "if (e.code !== 'EAGAIN') throw e;"` prints `0` and
     `grep -cF "catch (e) { Atomics.wait("` prints `1`.
   - M-2 (`<name>` = `resume-offset`): replace `at += writeSync(1, bytes, at);` by
     `at += writeSync(1, bytes);` (every write from byte 0); `grep -cF "writeSync(1, bytes, at)"` prints
     `0` and `grep -cF "at += writeSync(1, bytes);"` prints `1`.
3. From `$S`, `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` (with the
   machine slot's prefix and option); it exits 1.
4. Save its output, redacted (`sed -e "s#$S#<scratch>#g" -e "s#$HOME#~#g"`), as `proof/red-<name>.txt`
   with `proof/red-<name>.load`, then remove `$S`.

Expected: under M-1 the AC-1 test fails on `run.steps` and the AC-2 test passes (its only error is
`EAGAIN`); under M-2 the AC-2 test fails on the stdout length or byte assertion and the AC-1 test passes
(the rethrow stays). The other tests of the file are expected to pass under both; if one is red too, the
row names it and the assertion it failed on, and the task still passes as long as the test of the
mutation is red on the assertion named here. The `evidence.md` row of each run reads
`pass: red on the mutated scratch copy as the plan expects` with the measured numbers (the failing test
and its assertion, the count of passing tests), never `fail`.

**H-4 The selection.** The own files are `plugins/openspec/hooks/fixture-scripts.test.mjs` and the
change's own folder (excluded, ADR 0036 decision 2). Read from `selectTests` of `scripts/test-suite.mjs`
and the map at the plan base: the test file selects itself (rule S1) and the five scanners of the map's
`scanners` list (`git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`), the same six
files in the direct tier (ADR 0037 decision 5) and the full one. In this one-phase plan the phase's gate
is the last phase's gate, the evidence gate, `node scripts/test-suite.mjs --own-files`; the direct tier
runs once before it (task 1.6), and each is its own `pass` row in `evidence.md` (ADR 0036 decision 4). The
map links `fixture-scripts.test.mjs` under the `shared` key of `test-fixtures.mjs` already and no file is
added or moved, so `scripts/test-map.json` is not edited (AC-4). Grep at the plan base: no test pins the
test names or the count of `fixture-scripts.test.mjs`.

**H-5 Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| Under M-1 the mutated loop spins and the run hangs | LOW × MEDIUM | `EPIPE_ALWAYS` stops throwing after 20 calls (about 100 ms of 5 ms waits), so the mutated run ends with the fixture's answer and the counter shows the 20 retries |
| The real half write of `HALF_THEN_EAGAIN` throws `EAGAIN` itself (a full non-blocking pipe) | LOW × LOW | the preload advances its step only after the real write returns, so a thrown `EAGAIN` is retried by the loop and the counter still reads `hx`; the pipe is empty at the first write, so a partial count, not a throw, is what a full pipe gives |
| A base merge rewrites the loop line, so a mutation of H-3 no longer matches | LOW × MEDIUM | step 2 of H-3 checks each mutation by `grep -cF`; a miss stops the task and the merge commit corrects this plan (H-1) |
| The 200 KiB byte comparison prints a huge diff into the proof | LOW × LOW | the length assertion comes first and the byte check is `assert.ok` with a fixed message, so a red run prints numbers and the message, not the answer |
| The proof leaks a home or scratch path into the public repository | LOW × MEDIUM | step 4 of H-3 redacts before saving; tasks 1.3 and 1.4 grep the proof for the home path |
| Another red test under M-2 (a partial write of a real pipe restarting at 0 in `fake-gh-writes-whole AC-1`) | LOW × LOW | H-3 records it as measured; the task's check reads the target test's assertion only |

## 1. The rethrow and partial-write tests (one phase)

- [x] 1.1 Conductor: merge `origin/main` into the branch and, if it moved a file or a line this plan names, correct `proposal.md` and `tasks.md` in the same commit (H-1; AC-4); check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `grep -cF "try { at += writeSync(1, bytes, at); } catch (e) { if (e.code !== 'EAGAIN') throw e;" plugins/openspec/hooks/test-fixtures.mjs` prints `1`.
- [x] 1.2 Insert the block of H-2 into `plugins/openspec/hooks/fixture-scripts.test.mjs` where H-1 places it, with no other edit (AC-1, AC-2, AC-3 green half); check: `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` passes with both `fake-gh-rethrow-and-partial-write-test AC-1` and `AC-2` among its passing tests, output saved as `proof/green-fixture-scripts.txt` with `proof/green-fixture-scripts.load`, and `git diff origin/main -- plugins/openspec/hooks/fixture-scripts.test.mjs` shows only added lines.
- [x] 1.3 The red proof M-1 of H-3 on a scratch copy of the working tree, the rethrow dropped from the copy's `test-fixtures.mjs` only (AC-1, AC-3); check: `proof/red-rethrow.txt` shows `fake-gh-rethrow-and-partial-write-test AC-1` failing on the `run.steps` assertion and the AC-2 test passing; `grep -c "$HOME" openspec/changes/fake-gh-rethrow-and-partial-write-test/proof/red-rethrow.txt` prints `0`; `git diff --quiet origin/main -- plugins/openspec/hooks/test-fixtures.mjs` exits 0; the scratch copy is removed; the run's `evidence.md` row reads `pass: red on the mutated scratch copy as the plan expects` with its numbers.
- [x] 1.4 The red proof M-2 of H-3 on a fresh scratch copy, the resume offset dropped from the copy's `test-fixtures.mjs` only (AC-2, AC-3); check: `proof/red-resume-offset.txt` shows `fake-gh-rethrow-and-partial-write-test AC-2` failing on the stdout length or byte assertion and the AC-1 test passing; `grep -c "$HOME" openspec/changes/fake-gh-rethrow-and-partial-write-test/proof/red-resume-offset.txt` prints `0`; `git diff --quiet origin/main -- plugins/openspec/hooks/test-fixtures.mjs` exits 0; the scratch copy is removed; the run's `evidence.md` row reads `pass: red on the mutated scratch copy as the plan expects` with its numbers.
- [x] 1.5 The scope check (AC-4); check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/fixture-scripts.test.mjs` and `openspec/changes/fake-gh-rethrow-and-partial-write-test/`, and `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/test-fixtures.mjs` exits 0.
- [x] 1.6 The direct tier (H-4; AC-1, AC-2): run `node scripts/test-suite.mjs --own-files --direct`; check: it passes, its `tier: direct`, `selected` and `suite:` lines saved as `proof/gate-1-own-files-direct.txt` with `proof/gate-1-own-files-direct.load`, its own `pass` row in `evidence.md`.
- [x] 1.7 Conductor: right before the evidence gate, merge `origin/main` again when it moved since task 1.1, resolving a conflict in `fixture-scripts.test.mjs` as H-1 states; if the merge brought a change to an own file or to `test-fixtures.mjs`, run tasks 1.2 to 1.4 and 1.6 again (outputs replaced); check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate fake-gh-rethrow-and-partial-write-test --type change --strict` green (AC-1, AC-2, AC-4); the selective part's `selected` and `suite:` lines saved as `proof/gate-1-own-files.txt` with `proof/gate-1-own-files.load`, its own `pass` row in `evidence.md`.

## Workflow follow-up

- No real run of a stage agent: the change adds tests of a fixture, not what an agent writes, and no
  plan rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- Archive the change after the review bench approves and the train merges it.
