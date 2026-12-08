// node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs
// fixture-scripts: the fixture scripts of test-fixtures.mjs answer on stdout through one whole-write helper (fake-gh-writes-whole).
// Layer: the test fixtures (test-fixtures.mjs), read as source and run as child processes. Suite: this file, in a process of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeGh, simGitHub, fakeCompozy } from './test-fixtures.mjs';
import { tmpFolder } from './test-tmp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MODULE = readFileSync(join(HERE, 'test-fixtures.mjs'), 'utf8');
const big = 'x'.repeat(200 * 1024);

// Each line of `text` that writes on stdout other than through the helper, as `<line>: <text>`: a line holding one of these forms.
const stdoutForms = ['process.stdout.write', 'console.log(', 'process.stdout.end('];
const stdoutWrites = (text) => text.split('\n').flatMap((l, i) => (stdoutForms.some((f) => l.includes(f)) ? [`${i + 1}: ${l.trim()}`] : []));

// Spawns the command, holds its stdout unread for 300 ms, then reads both streams to the end.
function drainSlowly(command, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
    const out = [];
    const err = [];
    child.stdout.pause();
    child.stdout.on('data', (b) => out.push(b));
    child.stderr.on('data', (b) => err.push(b));
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout: Buffer.concat(out), stderr: Buffer.concat(err) }));
    setTimeout(() => child.stdout.resume(), 300);
  });
}

// Invariant (AC-4): a stdout write outside the helper, with an exit in the same line or the next, is what cuts an answer on a Mac.
test('fake-gh-writes-whole AC-4 no fixture script of test-fixtures.mjs writes on stdout outside the whole-write helper', () => {
  assert.equal(stdoutWrites('process.stdout.write(x); process.exit(0);').length, 1);
  assert.equal(stdoutWrites('process.stdout.write(x);\nprocess.exit(1);').length, 1);
  assert.deepEqual(stdoutWrites('answer(x, 1);'), []);
  assert.deepEqual(stdoutWrites(MODULE), []);
});

// Invariant (AC-1): a `console.log(` beside an exit cuts an answer on a Mac as `process.stdout.write` does, so the scan flags it too.
test('fixture-scripts-answer-forms AC-1 stdoutWrites flags console.log(', () => {
  assert.equal(stdoutWrites('console.log(x);\nprocess.exit(0);').length, 1);
  assert.deepEqual(stdoutWrites('answer(x, 1);'), []);
});

// Invariant (AC-1): a `process.stdout.end(` beside an exit cuts an answer on a Mac as `process.stdout.write` does, so the scan flags it too.
test('fixture-scripts-answer-forms AC-1 stdoutWrites flags process.stdout.end(', () => {
  assert.equal(stdoutWrites('process.stdout.end(x);\nprocess.exit(0);').length, 1);
  assert.deepEqual(stdoutWrites('answer(x, 1);'), []);
});

// Invariant (AC-3): the loop is written once and every fixture script carries it.
test('fake-gh-writes-whole AC-3 the whole-write loop is written once and every fixture script carries it', () => {
  const count = (text, part) => text.split(part).length - 1;
  const head = 'const answer = (v, code = 0, err = \'\') => {';
  assert.equal(count(MODULE, 'writeSync(1,'), 1);
  const gh = fakeGh();
  assert.equal(count(readFileSync(join(gh.bin, 'gh-node.cjs'), 'utf8'), head), 1);
  const sim = simGitHub({ origin: tmpFolder('devkit-fixture-scripts-') });
  const simText = readFileSync(join(sim.dir, 'bin', 'gh'), 'utf8');
  assert.equal(count(simText, head), 1);
  assert.equal(count(simText, 'const out = (v) => answer(v);'), 1);
  const c = fakeCompozy();
  assert.equal(count(readFileSync(c.bin, 'utf8'), head), 1);
});

// Invariant (AC-1): the node fake gh hands over a large answer whole, with its code and its stderr.
test('fake-gh-writes-whole AC-1 the node fake gh hands a 200 KiB answer over whole through a slowly drained pipe, with its code', async () => {
  const gh = fakeGh();
  gh.set('pr-list-state-merged', { stdout: [{ number: 7, title: 't', body: big }] });
  const body = await drainSlowly(join(gh.bin, 'gh'), ['pr', 'view', '7', '--json', 'body'], gh.env);
  assert.equal(body.status, 0);
  assert.equal(body.stdout.toString(), JSON.stringify({ body: big }));
  const list = await drainSlowly(join(gh.bin, 'gh'), ['pr', 'list', '--state', 'merged', '--json', 'number,body'], gh.env);
  assert.equal(list.status, 0);
  assert.equal(list.stdout.toString(), JSON.stringify([{ number: 7, body: big }]));
  gh.set('pr-checks', { stdout: big, stderr: 'warn\n', exit: 3, sleep: 20 });
  const slept = await drainSlowly(process.execPath, [join(gh.bin, 'gh-node.cjs'), 'pr', 'checks', '5'], gh.env);
  assert.equal(slept.status, 3);
  assert.equal(slept.stdout.toString(), big);
  assert.equal(slept.stderr.toString(), 'warn\n');
});

// The preload of the EAGAIN case: the first write on fd 1 throws EAGAIN once and is recorded in the counter file.
const EAGAIN_ONCE = (counter) => `const fs = require('node:fs');
const writeSync = fs.writeSync;
let thrown = false;
fs.writeSync = function (fd, ...rest) {
  if (fd === 1 && !thrown) {
    thrown = true;
    fs.appendFileSync(${JSON.stringify(counter)}, 'x');
    throw Object.assign(new Error('EAGAIN: resource temporarily unavailable, write (simulated)'), { code: 'EAGAIN' });
  }
  return writeSync.call(fs, fd, ...rest);
};
`;

// Runs the node fake gh script with the preload, resolving the run and what the counter file holds.
async function eagainOnce(gh, script) {
  const folder = tmpFolder('devkit-eagain-');
  const counter = join(folder, 'throws');
  writeFileSync(counter, '');
  const preload = join(folder, 'eagain-once.cjs');
  writeFileSync(preload, EAGAIN_ONCE(counter));
  const run = await drainSlowly(process.execPath, ['--require', preload, script, 'pr', 'checks', '5'], gh.env);
  return { ...run, throws: readFileSync(counter, 'utf8') };
}

// Invariant (whole-write-eagain-test AC-1, AC-2): the whole-write loop retries a stdout write that throws EAGAIN, so the answer still arrives whole.
test('whole-write-eagain-test AC-1 AC-2 the node fake gh retries a stdout write that throws EAGAIN once and hands a 200 KiB answer over whole, with its code', async () => {
  const gh = fakeGh();
  gh.set('pr-checks', { stdout: big, stderr: 'warn\n', exit: 3 });
  const run = await eagainOnce(gh, join(gh.bin, 'gh-node.cjs'));
  assert.equal(run.throws, 'x');
  assert.equal(run.status, 3);
  assert.equal(run.stdout.toString(), big);
  assert.equal(run.stderr.toString(), 'warn\n');
});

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

// Invariant (AC-2): the fake compozy hands a large answer over whole and keeps its answers and codes.
test('fake-gh-writes-whole AC-2 the fake compozy hands a 200 KiB answer over whole and keeps its answers and codes', async () => {
  const c = fakeCompozy({ 'loop runs': { stdout: big, stderr: 'e', code: 3 }, 'workspace info': { stdout: { workspace: { name: 'w' } } } });
  const env = { ...process.env, ...c.env };
  const runs = await drainSlowly(c.bin, ['loop', 'runs'], env);
  assert.equal(runs.status, 3);
  assert.equal(runs.stdout.toString(), big);
  assert.equal(runs.stderr.toString(), 'e');
  const info = spawnSync(c.bin, ['workspace', 'info'], { env, encoding: 'utf8' });
  assert.equal(info.status, 0);
  assert.equal(info.stdout, '{"workspace":{"name":"w"}}');
  const other = spawnSync(c.bin, ['other', 'call'], { env, encoding: 'utf8' });
  assert.equal(other.status, 0);
  assert.equal(other.stdout, '');
});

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
