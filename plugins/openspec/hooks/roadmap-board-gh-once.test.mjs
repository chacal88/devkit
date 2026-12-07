// The read-once scope of `status --board` (board-read-fits-pane-limit H-4). Run by `node scripts/test-suite.mjs`, in a process of its own; alone:
// `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`.
// Invariant: one `status --board` run asks `gh` each clone-wide read once and each other read-only call once per directory, prints the board it
// printed before, and no other verb does so (`status` and `next` still repeat a read, an injected `gh` receives every call). Layer: roadmap-loop.mjs#statusCmd through `main`, on a
// `deliveredChange` world whose `gh` is a logging shim in front of the fixture's fake. Suite: roadmap-board-gh-once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';
import { cmd, doNext } from './test-fixtures.mjs';
import { deliveredChange } from './change-loop-fixtures.mjs';
import { makeGh, readOnlyGhCall, clonewideGhCall, readOnceOpen, OFFLINE_GH } from './merge-setup.mjs';

fakeGitFile();

const ALPHA = { 'openspec/roadmaps/alpha.md': '# Roadmap\n\n## Round 1: x\n- [ ] a1\n' };

// The default roadmap lists `feat`, a change in delivery in its own worktree with a pull request on the fake `gh`; `alpha` is a second roadmap
// with a ready line. `shimEnv` puts a `gh` in front of the fake that logs `{ cwd, argv }` of every call to the file named by `GH_SHIM_LOG`.
function boardWorld() {
  const d = deliveredChange({ files: ALPHA });
  const folder = tmpFolder('devkit-gh-shim-');
  const shim = join(folder, 'gh');
  writeFileSync(shim, [
    '#!/usr/bin/env node',
    "const { appendFileSync, realpathSync } = require('node:fs');",
    "const { spawnSync } = require('node:child_process');",
    "appendFileSync(process.env.GH_SHIM_LOG, JSON.stringify({ cwd: realpathSync(process.cwd()), argv: process.argv.slice(2) }) + '\\n');",
    `const r = spawnSync(${JSON.stringify(join(d.gh.bin, 'gh'))}, process.argv.slice(2), { stdio: 'inherit' });`,
    'process.exit(r.status ?? 1);',
    '',
  ].join('\n'));
  chmodSync(shim, 0o755);
  const shimEnv = (label) => ({ ...d.env, PATH: `${folder}:${d.env.PATH}`, GH_SHIM_LOG: join(folder, `calls-${label}.log`) });
  const logOf = (label) => {
    const file = join(folder, `calls-${label}.log`);
    return existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  };
  return { d, shimEnv, logOf };
}

// The two keys of a log entry: by directory and arguments, and the scope's own rule (arguments alone for a clone-wide call).
const dirKey = (e) => JSON.stringify([e.cwd, e.argv]);
const readKey = (e) => JSON.stringify([clonewideGhCall(e.argv) ? null : e.cwd, e.argv]);
// The read-only entries a log holds more than once by `key` (each repeat once).
const repeated = (log, key) => {
  const seen = new Set();
  const again = [];
  for (const e of log.filter((x) => readOnlyGhCall(x.argv))) {
    const k = key(e);
    if (seen.has(k)) again.push(k); else seen.add(k);
  }
  return again;
};

// The baseline: an injected runner, which the scope never wraps, so every call is made as before this change.
const baseline = (w) => {
  const env = w.shimEnv('baseline');
  const r = cmd(w.d.t.main, ['status', '--board', '--lang', 'en'], { env, gh: makeGh(w.d.t.main, env) });
  return { r, log: w.logOf('baseline') };
};
// The board as the pane reads it: no `gh` injected, so the reads build their own runners, which consult the scope.
const board = (w) => {
  const env = w.shimEnv('board');
  const r = cmd(w.d.t.main, ['status', '--board', '--lang', 'en'], { env, gh: undefined });
  return { r, log: w.logOf('board') };
};

// Invariant: a clone-wide read repeated in one run reaches `gh` once from any folder, any other read once per folder. Layer: statusCmd through main.
// Suite: roadmap-board-gh-once.
test('board-read-fits-pane-limit B1: one status --board run asks each clone-wide read once and each other read once per directory', () => {
  const w = boardWorld();
  // The fixture does repeat reads when no scope is open: `status` (B4) shows it on this same world, and the red run of this file recorded it.
  const after = board(w);
  assert.equal(after.r.code, 0, after.r.stderr);
  assert.ok(after.log.some((e) => readOnlyGhCall(e.argv)), 'the board made no read-only call');
  assert.deepEqual(repeated(after.log, readKey), []);
});

// Invariant: the fixture's board asks at least one clone-wide read and one branch-dependent read, so B1's two halves are not vacuous; that the
// widened key spans two folders is U13-U16's (merge-setup.test.mjs): this fixture has one change worktree besides the main one. Layer: statusCmd
// through main, the board's shim log. Suite: roadmap-board-gh-once.
test('board-read-fits-pane-limit B6: the board asks clone-wide reads and branch-dependent reads', () => {
  const w = boardWorld();
  const after = board(w);
  assert.equal(after.r.code, 0, after.r.stderr);
  const reads = after.log.filter((x) => readOnlyGhCall(x.argv));
  assert.ok(reads.some((x) => clonewideGhCall(x.argv)), 'the board asked no clone-wide read');
  assert.ok(reads.some((x) => !clonewideGhCall(x.argv)), 'the board asked no branch-dependent read');
});

// Invariant: the memo changes how often `gh` is asked, not what the board says. Layer: statusCmd through main. Suite: roadmap-board-gh-once.
test('board-read-fits-pane-limit B2: the board is the same bytes with and without the memo', () => {
  const w = boardWorld();
  const before = baseline(w);
  const after = board(w);
  assert.equal(before.r.code, 0, before.r.stderr);
  assert.equal(after.r.code, 0, after.r.stderr);
  assert.equal(after.r.stdout, before.r.stdout);
  assert.deepEqual(JSON.parse(after.r.stdout).roadmaps.map((r) => r.name), ['default', 'alpha']);
});

// Invariant: only `status --board` opens the scope, and it is closed when `main` returns. Layer: statusCmd through main, an injected `gh` that
// reports `readOnceOpen()` at each call. Suite: roadmap-board-gh-once.
test('board-read-fits-pane-limit B3: only status --board runs its gh calls inside the scope', () => {
  const probe = (d) => {
    const seen = [];
    const gh = (args, opts) => { seen.push(readOnceOpen()); return makeGh(d.t.main, d.env)(args, opts); };
    return { seen, gh };
  };
  const a = boardWorld().d;
  const onBoard = probe(a);
  const board1 = cmd(a.t.main, ['status', '--board', '--lang', 'en'], { env: a.env, gh: onBoard.gh });
  assert.equal(board1.code, 0, board1.stderr);
  assert.ok(onBoard.seen.length > 0, 'status --board made no call');
  assert.ok(onBoard.seen.every((x) => x === true), 'a status --board call ran outside the scope');
  assert.equal(readOnceOpen(), false);

  const b = boardWorld().d;
  const onStatus = probe(b);
  cmd(b.t.main, ['status', '--lang', 'en'], { env: b.env, gh: onStatus.gh });
  assert.ok(onStatus.seen.length > 0, 'status made no call');
  assert.ok(onStatus.seen.every((x) => x === false), 'a status call ran inside the scope');
  assert.equal(readOnceOpen(), false);

  const c = boardWorld().d;
  const onNext = probe(c);
  doNext(c.t.main, [], { env: c.env, gh: onNext.gh });
  assert.ok(onNext.seen.length > 0, 'next made no call');
  assert.ok(onNext.seen.every((x) => x === false), 'a next call ran inside the scope');
  assert.equal(readOnceOpen(), false);
});

// Invariant: `gh` is called as before by every command but `status --board`. Layer: statusCmd and the next verb through main, the shim's log.
// Suite: roadmap-board-gh-once.
test('board-read-fits-pane-limit B4: status and next still repeat what the board asks once', () => {
  const w = boardWorld();
  const s = cmd(w.d.t.main, ['status', '--lang', 'en'], { env: w.shimEnv('status'), gh: undefined });
  assert.equal(s.code, 0, s.stderr);
  assert.ok(repeated(w.logOf('status'), dirKey).length > 0, 'status repeats no read-only call');

  const n = boardWorld();
  doNext(n.d.t.main, [], { env: n.shimEnv('next'), gh: undefined });
  assert.ok(repeated(n.logOf('next'), dirKey).length > 0, 'next repeats no read-only call');
});

// Invariant: an injected `gh` is never wrapped, so it receives every call, and `OFFLINE_GH` keeps its identity. Layer: statusCmd through main.
// Suite: roadmap-board-gh-once.
test('board-read-fits-pane-limit B5: a gh handed to status --board receives every call', () => {
  const w = boardWorld();
  const env = w.shimEnv('injected');
  const received = [];
  const inner = makeGh(w.d.t.main, env);
  const counting = (args, opts) => { received.push(args); return inner(args, opts); };
  const via = cmd(w.d.t.main, ['status', '--board', '--lang', 'en'], { env, gh: counting });
  assert.equal(via.code, 0, via.stderr);
  assert.ok(received.some((a) => readOnlyGhCall(a)), 'the injected runner received no read-only call');
  // Every call reaches the injected runner, repeats included (the runner it builds inside the scope may still remember its own).
  const keys = received.filter((a) => readOnlyGhCall(a)).map((a) => JSON.stringify(a));
  assert.ok(keys.length > new Set(keys).size, 'the injected runner did not receive a repeated read');
  const offline = cmd(w.d.t.main, ['status', '--board', '--lang', 'en'], { env: w.d.env, gh: OFFLINE_GH });
  assert.equal(offline.code, 0, offline.stderr);
  assert.ok(Array.isArray(JSON.parse(offline.stdout).roadmaps));
});
