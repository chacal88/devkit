// node scripts/test-suite.mjs plugins/openspec/hooks/test-slots.test.mjs
// helper-conductor D-25 (AC-22): the machine's test-slot ledger, `test-slots.json` in the state folder. It drives the module's
// exports with `DEVKIT_STATE_DIR` a folder of the test, `gates` passed in, an injected `alive` and `sleep` and a recording `log`.
// The `test-run` verb of `roadmap-loop.mjs`, which is the module's one caller, is driven below as a process on a fixture clone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, dirname, basename } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { gitRepo, putRun, runFileOf, cleanEnvLoop } from './test-fixtures.mjs';
import { SLOTS_LOCK, SLOT_STEP_MS, slotsPaths, readSlots, tryTakeSlot, releaseSlots, waitForSlot } from './test-slots.mjs';
import * as SLOTS from './test-slots.mjs';

const NOW = new Date('2026-11-28T16:00:00.000Z');
const EMPTY = { version: 1, suite: null, trainWaiting: null, gates: [] };
const always = () => true;

function ledger({ clone = '/clone-a' } = {}) {
  const dir = tmpFolder('devkit-slots-');
  const env = { DEVKIT_STATE_DIR: dir };
  const take = (owner, kind, pid, over = {}) => tryTakeSlot({ owner, kind, clone, pid, gates: 2, env, alive: always, now: NOW, ...over });
  return { dir, env, take, read: () => readSlots({ env, alive: always, now: NOW }), file: join(dir, 'test-slots.json') };
}

test('capacity AC-22 constants: the lock and the 15-second step', () => {
  assert.deepEqual(SLOTS_LOCK, { stepMs: 100, waitMs: 5_000, staleMs: 60_000 });
  assert.equal(SLOT_STEP_MS, 15_000);
});

test('capacity AC-22 paths: DEVKIT_STATE_DIR, else XDG_STATE_HOME/devkit, else ~/.local/state/devkit', () => {
  assert.deepEqual(slotsPaths({ DEVKIT_STATE_DIR: '/s', XDG_STATE_HOME: '/x', HOME: '/h' }), { dir: '/s', ledger: '/s/test-slots.json', lock: '/s/test-slots.lock' });
  assert.equal(slotsPaths({ XDG_STATE_HOME: '/x', HOME: '/h' }).dir, '/x/devkit');
  assert.equal(slotsPaths({ HOME: '/h' }).dir, '/h/.local/state/devkit');
});

test('capacity AC-22 ledger: a missing one and one that does not parse read as empty, and reading writes nothing', () => {
  const { env, file } = ledger();
  assert.deepEqual(readSlots({ env, alive: always }), EMPTY);
  assert.equal(existsSync(file), false);
  writeFileSync(file, '{ not json');
  assert.deepEqual(readSlots({ env, alive: always }), EMPTY);
  writeFileSync(file, '[1]');
  assert.deepEqual(readSlots({ env, alive: always }), EMPTY);
  assert.equal(readFileSync(file, 'utf8'), '[1]');
});

test('capacity AC-22 suite: a second whole suite waits while the first holds the slot and takes it after the first is released', () => {
  const { take, read, env } = ledger();
  assert.deepEqual(take('a', 'suite', 101), { taken: true });
  assert.deepEqual(take('b', 'suite', 102), { taken: false, wait: 'devkit-test: waiting for a whole-suite slot (a)' });
  assert.equal(read().suite.pid, 101);
  releaseSlots({ pid: 101, env });
  assert.deepEqual(take('b', 'suite', 102), { taken: true });
  assert.deepEqual(
    { owner: read().suite.owner, pid: read().suite.pid, clone: read().suite.clone, at: read().suite.at },
    { owner: 'b', pid: 102, clone: '/clone-a', at: '2026-11-28T16:00:00.000Z' },
  );
});

test('capacity AC-22 train: a train suite waiting keeps a change suite from the slot, and the train takes it first once it is free', () => {
  const { take, read, env } = ledger();
  take('a', 'suite', 101);
  const wait = take('@train', 'suite', 200, { clone: '/clone-t' });
  assert.deepEqual(wait, { taken: false, wait: 'devkit-test: waiting for a whole-suite slot (a)' });
  assert.deepEqual(read().trainWaiting, { pid: 200, clone: '/clone-t', at: '2026-11-28T16:00:00.000Z' });
  releaseSlots({ pid: 101, env });
  assert.deepEqual(take('b', 'suite', 102), { taken: false, wait: "devkit-test: waiting for the train's suite" });
  assert.deepEqual(take('@train', 'suite', 200, { clone: '/clone-t' }), { taken: true });
  assert.equal(read().trainWaiting, null);
  assert.equal(read().suite.owner, '@train');
});

test('capacity AC-22 train: while the train suite runs or waits a new gate waits, and takes a slot after the train is released', () => {
  const { take, read, env } = ledger();
  take('@train', 'suite', 200);
  assert.deepEqual(take('a', 'gate', 301), { taken: false, wait: "devkit-test: waiting for the train's suite" });
  releaseSlots({ pid: 200, env });
  assert.deepEqual(take('a', 'gate', 301), { taken: true });
  // a train that waits for the gate in flight also holds a new gate back
  assert.deepEqual(take('@train', 'suite', 201), { taken: false, wait: 'devkit-test: the train waits for 1 test runs to end' });
  assert.deepEqual(take('b', 'gate', 302), { taken: false, wait: "devkit-test: waiting for the train's suite" });
  assert.equal(read().gates.length, 1);
});

test('capacity AC-22 train: the train waits for the gates in flight and takes the slot once they are released, clearing its trainWaiting', () => {
  const { take, read, env } = ledger();
  take('a', 'gate', 301);
  take('b', 'gate', 302);
  assert.deepEqual(take('@train', 'suite', 200), { taken: false, wait: 'devkit-test: the train waits for 2 test runs to end' });
  assert.equal(read().trainWaiting.pid, 200);
  releaseSlots({ pid: 301, env });
  assert.equal(take('@train', 'suite', 200).taken, false);
  releaseSlots({ pid: 302, env });
  assert.deepEqual(take('@train', 'suite', 200), { taken: true });
  assert.deepEqual({ suite: read().suite.owner, waiting: read().trainWaiting }, { suite: '@train', waiting: null });
});

test('capacity AC-22 gates: a third gate waits at gates 2 with the count of runs in flight', () => {
  const { take } = ledger();
  assert.equal(take('a', 'gate', 301).taken, true);
  assert.equal(take('b', 'gate', 302).taken, true);
  assert.deepEqual(take('c', 'gate', 303), { taken: false, wait: 'devkit-test: waiting for a gate slot (2 of 2 in flight)' });
  assert.equal(take('c', 'gate', 303, { gates: 3 }).taken, true);
});

test('capacity AC-22 gates: a gate and a whole suite do not hold each other back when no train is involved', () => {
  const { take } = ledger();
  assert.equal(take('a', 'suite', 101).taken, true);
  assert.equal(take('b', 'gate', 301).taken, true);
});

test('capacity AC-22 dead pid: its slot is taken, the injected alive deciding', () => {
  const { take, read } = ledger();
  take('a', 'suite', 101);
  assert.equal(take('b', 'suite', 102, { alive: (pid) => pid !== 101 }).taken, true);
  assert.equal(read().suite.pid, 102);
  const dead = ledger();
  dead.take('a', 'gate', 301);
  dead.take('b', 'gate', 302);
  assert.equal(dead.take('c', 'gate', 303, { alive: (pid) => pid === 302 }).taken, true);
  assert.deepEqual(dead.read().gates.map((g) => g.pid), [302, 303]);
});

test('capacity AC-22 dead pid: with the default alive, a child that has exited holds no slot and this process does', () => {
  const { env, file } = ledger();
  const child = spawnSync(process.execPath, ['-e', '']);
  assert.equal(child.status, 0);
  const dead = child.pid;
  writeFileSync(file, JSON.stringify({ version: 1, suite: { owner: 'x', pid: dead, clone: '/c', at: 'a' }, trainWaiting: { pid: dead, clone: '/c', at: 'a' }, gates: [{ owner: 'y', pid: process.pid, clone: '/c', at: 'a' }, { owner: 'z', pid: dead, clone: '/c', at: 'a' }] }));
  const read = readSlots({ env });
  assert.deepEqual({ suite: read.suite, trainWaiting: read.trainWaiting, gates: read.gates.map((g) => g.owner) }, { suite: null, trainWaiting: null, gates: ['y'] });
  assert.equal(tryTakeSlot({ owner: 'b', kind: 'suite', clone: '/c', pid: process.pid, gates: 2, env, now: NOW }).taken, true);
});

test('capacity AC-22 clones: two clone roots on one state folder share the whole-suite slot', () => {
  const dir = tmpFolder('devkit-slots-');
  const env = { DEVKIT_STATE_DIR: dir };
  const base = { kind: 'suite', gates: 2, env, alive: always, now: NOW };
  assert.equal(tryTakeSlot({ ...base, owner: 'a', clone: '/clone-a', pid: 101 }).taken, true);
  assert.deepEqual(tryTakeSlot({ ...base, owner: 'a', clone: '/clone-b', pid: 102 }), { taken: false, wait: 'devkit-test: waiting for a whole-suite slot (a)' });
  assert.equal(readSlots({ env, alive: always, now: NOW }).suite.clone, '/clone-a');
});

test('capacity AC-22 release: it removes that pid\'s suite, gate and trainWaiting entries and no other, and a missing ledger is no error', () => {
  const { env, file, read } = ledger();
  assert.doesNotThrow(() => releaseSlots({ pid: 1, env }));
  assert.equal(existsSync(file), false);
  writeFileSync(file, JSON.stringify({
    version: 1, suite: { owner: 'a', pid: 7, clone: '/c', at: 't' }, trainWaiting: { pid: 7, clone: '/c', at: 't' },
    gates: [{ owner: 'g', pid: 7, clone: '/c', at: 't' }, { owner: 'h', pid: 8, clone: '/c', at: 't' }],
  }));
  releaseSlots({ pid: 7, env });
  assert.deepEqual(read(), { version: 1, suite: null, trainWaiting: null, gates: [{ owner: 'h', pid: 8, clone: '/c', at: 't' }] });
  const other = ledger();
  writeFileSync(other.file, JSON.stringify({ version: 1, suite: { owner: 'a', pid: 9, clone: '/c', at: 't' }, trainWaiting: null, gates: [] }));
  releaseSlots({ pid: 7, env: other.env });
  assert.equal(other.read().suite.pid, 9);
});

test('capacity AC-22 wait: waitForSlot logs its first wait line once, nothing on later rounds, and sleeps the step between rounds', async () => {
  const { take, env } = ledger();
  take('a', 'suite', 101, { now: new Date() });
  const logs = [];
  const sleeps = [];
  let rounds = 0;
  const sleep = async (ms) => { sleeps.push(ms); if (++rounds === 3) releaseSlots({ pid: 101, env }); };
  await waitForSlot({ owner: 'b', kind: 'suite', clone: '/c', pid: 102, gates: 2, env, alive: always, sleep, log: (line) => logs.push(line) });
  assert.deepEqual(logs, ['devkit-test: waiting for a whole-suite slot (a)']);
  assert.deepEqual(sleeps, [SLOT_STEP_MS, SLOT_STEP_MS, SLOT_STEP_MS]);
  assert.equal(readSlots({ env, alive: always }).suite.pid, 102);
});

test('capacity AC-22 wait: a free slot resolves at once with no log and no sleep, and stepMs overrides the step', async () => {
  const { env } = ledger();
  const logs = [];
  const sleeps = [];
  await waitForSlot({ owner: 'a', kind: 'gate', clone: '/c', pid: 1, gates: 2, env, alive: always, sleep: async (ms) => sleeps.push(ms), log: (l) => logs.push(l) });
  assert.deepEqual({ logs, sleeps }, { logs: [], sleeps: [] });
  await waitForSlot({ owner: 'b', kind: 'gate', clone: '/c', pid: 2, gates: 1, env, alive: always, stepMs: 5, sleep: async (ms) => { sleeps.push(ms); releaseSlots({ pid: 1, env }); }, log: (l) => logs.push(l) });
  assert.deepEqual(sleeps, [5]);
  assert.deepEqual(logs, ['devkit-test: waiting for a gate slot (1 of 1 in flight)']);
});

test('capacity AC-22 ledger: a ledger written by a take is the version-1 shape on disk', () => {
  const { take, file } = ledger();
  take('a', 'gate', 301);
  const disk = JSON.parse(readFileSync(file, 'utf8'));
  assert.deepEqual(Object.keys(disk).sort(), ['gates', 'suite', 'trainWaiting', 'version']);
  assert.equal(disk.version, 1);
});

// ---------------------------------------------------------------- the test-run verb (D-25)

const LOOP = fileURLToPath(new URL('./roadmap-loop.mjs', import.meta.url));
const ITEMS = { a: { session: 'local_a', marker: '0123456789abcdef', at: NOW.toISOString(), refused: null, lost: null } };
const sleepMs = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// A clone with a run file that records an item and the caps `capacity`, and a state folder of its own for the ledger.
function clone(options = {}) {
  const items = 'items' in options ? options.items : ITEMS; // `items: undefined` is no run file at all, `items: {}` a run file with no item
  const capacity = 'capacity' in options ? options.capacity : { suites: 1, gates: 2, concurrency: 3, at: NOW.toISOString() };
  const root = gitRepo({ config: 'schema: devkit\n', files: { 'openspec/roadmap.md': '# Roadmap\n\n## Round 1: x\n- [ ] a\n' } });
  if (items !== undefined) putRun(root, { items, capacity, queue: ['a'] });
  const state = tmpFolder('devkit-slots-state-');
  return { root, state, env: { ...cleanEnvLoop, DEVKIT_STATE_DIR: state }, out: tmpFolder('devkit-slots-out-') };
}

function testRun(world, args, { cwd = world.root } = {}) {
  const child = spawn(process.execPath, [LOOP, 'test-run', ...args], { cwd, env: world.env, stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  let stdout = '';
  child.stderr.on('data', (d) => { stderr += d; });
  child.stdout.on('data', (d) => { stdout += d; });
  const done = new Promise((resolve) => { child.on('close', (code, signal) => resolve({ code, signal, stdout, stderr })); });
  return { child, done };
}

async function until(check, what) {
  for (let i = 0; i < 200; i++) { if (check()) return; await sleepMs(50); }
  assert.fail(`timed out waiting for ${what}`);
}

test('capacity AC-22 test-run: no run file, or no item in any run file, runs the command at once with no slot', async () => {
  for (const world of [clone({ items: undefined }), clone({ items: {} })]) {
    const { done } = testRun(world, ['--change', 'a', '--kind', 'gate', '--', `echo ran > ${join(world.out, 'ran')}`]);
    const r = await done;
    assert.equal(r.code, 0, r.stderr);
    assert.equal(readFileSync(join(world.out, 'ran'), 'utf8'), 'ran\n');
    assert.equal(existsSync(join(world.state, 'test-slots.json')), false, 'no ledger was made');
  }
});

test('capacity AC-22 test-run: a command given as several words runs as that program with no shell, each word whole', async () => {
  const world = clone({ items: undefined });
  const out = join(world.out, 'words');
  const r = await testRun(world, ['--change', 'a', '--kind', 'gate', '--', 'sh', '-c', `printf "%s\\n" a > ${out}`]).done;
  assert.equal(r.code, 0, r.stderr);
  assert.equal(readFileSync(out, 'utf8'), 'a\n');
  const five = await testRun(world, ['--change', 'a', '--kind', 'gate', '--', process.execPath, '-e', 'process.exit(5)']).done;
  assert.equal(five.code, 5, five.stderr);
});

test('capacity AC-22 test-run: one argument after -- runs under sh -c, its pipe and redirection kept', async () => {
  const world = clone({ items: undefined });
  const out = join(world.out, 'one');
  const r = await testRun(world, ['--change', 'a', '--kind', 'gate', '--', `printf "%s\\n" a | grep a > ${out}`]).done;
  assert.equal(r.code, 0, r.stderr);
  assert.equal(readFileSync(out, 'utf8'), 'a\n');
});

test('capacity AC-22 test-run: with an item it takes its slot, the child sees the files cap, and the exit code is the child\'s', async () => {
  const world = clone();
  const seen = join(world.out, 'seen');
  const r = await testRun(world, ['--change', 'a', '--kind', 'gate', '--', `echo $DEVKIT_TEST_CONCURRENCY > ${seen}; exit 7`]).done;
  assert.equal(r.code, 7, r.stderr);
  assert.equal(readFileSync(seen, 'utf8'), '3\n');
  assert.deepEqual(readSlots({ env: world.env }).gates, [], 'the slot is given back');
});

test('capacity AC-22 test-run: a whole suite takes the suite slot while it runs, and a train\'s suite takes it with owner @train', async () => {
  const world = clone();
  const marks = join(world.out, 'held');
  const probe = `node -e "const l=JSON.parse(require('fs').readFileSync('${join(world.state, 'test-slots.json')}','utf8')); require('fs').writeFileSync('${marks}', JSON.stringify(l.suite))"`;
  assert.equal((await testRun(world, ['--change', 'a', '--kind', 'suite', '--', probe]).done).code, 0);
  const held = JSON.parse(readFileSync(marks, 'utf8'));
  assert.deepEqual([held.owner, typeof held.pid], ['a', 'number']);
  assert.equal((await testRun(world, ['--train', '--kind', 'suite', '--', probe]).done).code, 0);
  assert.equal(JSON.parse(readFileSync(marks, 'utf8')).owner, '@train');
  assert.equal(readSlots({ env: world.env }).suite, null);
});

test('capacity AC-22 test-run: with only roadmap-run-alpha.json recording an item, a default change\'s gate is capped by alpha\'s caps', async () => {
  const world = clone({ items: undefined });
  mkdirSync(dirname(runFileOf(world.root)), { recursive: true });
  writeFileSync(join(dirname(runFileOf(world.root)), 'roadmap-run-alpha.json'), JSON.stringify({ version: 1, items: ITEMS, capacity: { suites: 1, gates: 1, concurrency: 5, at: NOW.toISOString() } }));
  const seen = join(world.out, 'seen');
  const r = await testRun(world, ['--change', 'a', '--kind', 'gate', '--', `echo $DEVKIT_TEST_CONCURRENCY > ${seen}`]).done;
  assert.equal(r.code, 0, r.stderr);
  assert.equal(readFileSync(seen, 'utf8'), '5\n');
});

test('capacity AC-22 test-run: a run whose capacity is null is capped at the defaults of two gates and four files', async () => {
  const world = clone({ capacity: null });
  const seen = join(world.out, 'seen');
  await testRun(world, ['--change', 'a', '--kind', 'gate', '--', `echo $DEVKIT_TEST_CONCURRENCY > ${seen}`]).done;
  assert.equal(readFileSync(seen, 'utf8'), '4\n');
});

test('capacity AC-22 test-run: SIGTERM frees the slot and ends the child, and the process exits 143', async () => {
  const world = clone();
  const { child, done } = testRun(world, ['--change', 'a', '--kind', 'gate', '--', 'sleep 30']);
  await until(() => readSlots({ env: world.env }).gates.some((g) => g.pid === child.pid), 'the slot to be taken');
  child.kill('SIGTERM');
  const r = await done;
  assert.equal(r.code, 143, r.stderr);
  assert.deepEqual(readSlots({ env: world.env }).gates.filter((g) => g.pid === child.pid), []);
});

test('capacity AC-22 test-run: no -- or an empty command exits 3 with nothing taken, and so does a missing kind', async () => {
  const world = clone();
  for (const args of [['--change', 'a', '--kind', 'gate'], ['--change', 'a', '--kind', 'gate', '--'], ['--change', 'a', '--kind', 'other', '--', 'true'], ['--train', '--change', 'a', '--kind', 'suite', '--', 'true'], ['--change', 'a', '--kind', 'gate', '--', '', 'true'], ['--change', 'a', '--kind', 'gate', '--', '  '], ['--change', '', '--kind', 'gate', '--', 'true'], ['--kind', 'gate', '--change', '--', 'true'], ['--', 'true']]) {
    const r = await testRun(world, args).done;
    assert.equal(r.code, 3, `${args.join(' ')}: ${r.stdout}`);
  }
  assert.equal(existsSync(join(world.state, 'test-slots.json')), false);
});

// ================================================================ suite-slot-outside-a-run
// Invariant: a `test-run` that names neither a change nor the train takes its slot of the machine's ledger in every clone, conducted or
// not, owned by its worktree's folder name, at 2 gates and no files cap of its own outside a run and at the run's caps inside one; every
// other form, and a test command run without `test-run`, takes no slot outside a run. Layer: roadmap-loop.mjs#testRunCmd, driven as a
// process on a fixture clone, against test-slots.mjs. Suite: test-slots.

// A world whose env holds no DEVKIT_TEST_CONCURRENCY, whatever the run of this file was started with.
function uncapped(world) {
  delete world.env.DEVKIT_TEST_CONCURRENCY;
  return world;
}

// The calls of one test. Each holding command waits for its own release file; when the test ends, every release file whose folder still exists is written and
// every call still alive is ended, so a failed assertion leaves no process behind.
function calls(t, world) {
  const releases = [];
  const children = [];
  t.after(() => {
    for (const file of releases) if (existsSync(dirname(file))) writeFileSync(file, '');
    for (const child of children) child.kill('SIGTERM');
  });
  const start = (args, over = {}) => {
    const { child, done } = testRun({ ...world, env: { ...world.env, ...over } }, args);
    children.push(child);
    let stderr = '';
    child.stderr.on('data', (d) => { stderr += d; });
    return { child, done, stderr: () => stderr };
  };
  const holding = (name, before, after = '') => {
    const file = join(world.out, `release-${name}`);
    releases.push(file);
    return { command: `${before}; while [ ! -e ${file} ]; do sleep 0.1; done${after}`, release: () => writeFileSync(file, '') };
  };
  return { start, holding };
}

const textOf = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');

test('suite-slot-outside-a-run AC-1 T-1 test-run: with no run file two typed whole-suite calls run one after the other, the second waits naming the worktree folder, and no slot is left', async (t) => {
  const world = uncapped(clone({ items: undefined }));
  const { start, holding } = calls(t, world);
  const order = join(world.out, 'order');
  const first = holding('a', `echo a-start >> ${order}`, `; echo a-end >> ${order}`);
  const a = start(['--kind', 'suite', '--', first.command]);
  await until(() => readSlots({ env: world.env }).suite?.pid === a.child.pid && textOf(order) === 'a-start\n', 'A to hold the suite slot');
  assert.equal(readSlots({ env: world.env }).suite.owner, basename(world.root));
  const b = start(['--kind', 'suite', '--', `echo b-start >> ${order}`]);
  const line = `devkit-test: waiting for a whole-suite slot (${basename(world.root)})`;
  await until(() => b.stderr().includes(line), 'B to wait for the suite slot');
  assert.equal(textOf(order), 'a-start\n');
  first.release();
  const [ra, rb] = await Promise.all([a.done, b.done]);
  assert.equal(ra.code, 0, ra.stderr);
  assert.equal(rb.code, 0, rb.stderr);
  assert.equal(textOf(order), 'a-start\na-end\nb-start\n');
  assert.equal(rb.stderr.split(line).length - 1, 1, rb.stderr);
  const left = readSlots({ env: world.env });
  assert.deepEqual([left.suite, left.trainWaiting, left.gates], [null, null, []]);
});

test('suite-slot-outside-a-run AC-2 T-2 test-run: with no run file two typed gates run at once, a third waits at 2 of 2, and the call sets no DEVKIT_TEST_CONCURRENCY', async (t) => {
  const world = uncapped(clone({ items: undefined }));
  const { start, holding } = calls(t, world);
  const seenBy = (name) => join(world.out, `seen-${name}`);
  const write = (name) => `echo \${DEVKIT_TEST_CONCURRENCY-unset} > ${seenBy(name)}`;
  const first = holding('a', write('a'));
  const second = holding('b', write('b'));
  const a = start(['--kind', 'gate', '--', first.command]);
  const b = start(['--kind', 'gate', '--', second.command]);
  const held = () => readSlots({ env: world.env }).gates;
  await until(() => [a, b].every((call) => held().some((g) => g.pid === call.child.pid)), 'A and B to hold a gate slot each');
  assert.deepEqual(held().map((g) => g.owner), [basename(world.root), basename(world.root)]);
  const marker = join(world.out, 'ran-c');
  const c = start(['--kind', 'gate', '--', `echo ran > ${marker}`]);
  await until(() => c.stderr().includes('devkit-test: waiting for a gate slot (2 of 2 in flight)'), 'C to wait for a gate slot');
  c.child.kill('SIGTERM');
  const rc = await c.done;
  assert.equal(rc.code, 143, rc.stderr);
  assert.equal(existsSync(marker), false, "C's command never ran");
  first.release();
  second.release();
  const [ra, rb] = await Promise.all([a.done, b.done]);
  assert.equal(ra.code, 0, ra.stderr);
  assert.equal(rb.code, 0, rb.stderr);
  assert.equal(textOf(seenBy('a')), 'unset\n');
  assert.equal(textOf(seenBy('b')), 'unset\n');
  const d = await start(['--kind', 'gate', '--', write('d')], { DEVKIT_TEST_CONCURRENCY: '7' }).done;
  assert.equal(d.code, 0, d.stderr);
  assert.equal(textOf(seenBy('d')), '7\n');
  const left = readSlots({ env: world.env });
  assert.deepEqual([left.gates, left.suite], [[], null]);
});

test('suite-slot-outside-a-run AC-3 T-3 test-run: inside a conducted run a typed gate waits by the run\'s gates, and a typed gate and a typed suite get its concurrency', async (t) => {
  const world = uncapped(clone({ capacity: { suites: 1, gates: 1, concurrency: 5, at: NOW.toISOString() } }));
  const { start, holding } = calls(t, world);
  const seenBy = (name) => join(world.out, `seen-${name}`);
  const write = (name) => `echo $DEVKIT_TEST_CONCURRENCY > ${seenBy(name)}`;
  const first = holding('a', write('a'));
  const a = start(['--kind', 'gate', '--', first.command]);
  await until(() => readSlots({ env: world.env }).gates.some((g) => g.pid === a.child.pid), 'A to hold the gate slot');
  const b = start(['--kind', 'gate', '--', `echo ran > ${join(world.out, 'ran-b')}`]);
  await until(() => b.stderr().includes('devkit-test: waiting for a gate slot (1 of 1 in flight)'), 'B to wait for a gate slot');
  b.child.kill('SIGTERM');
  const rb = await b.done;
  assert.equal(rb.code, 143, rb.stderr);
  first.release();
  const ra = await a.done;
  assert.equal(ra.code, 0, ra.stderr);
  assert.equal(textOf(seenBy('a')), '5\n');
  const suite = await start(['--kind', 'suite', '--', write('suite')]).done;
  assert.equal(suite.code, 0, suite.stderr);
  assert.equal(textOf(seenBy('suite')), '5\n');
  const left = readSlots({ env: world.env });
  assert.deepEqual([left.gates, left.suite], [[], null]);
});

test('suite-slot-outside-a-run AC-4 T-4 test-run: with no conducted run --change and --train run at once, make no ledger and leave a held one as it was', async (t) => {
  for (const [label, items] of [['no run file', undefined], ['a run file with no item', {}]]) {
    for (const form of [['--change', 'a', '--kind', 'suite'], ['--train', '--kind', 'suite']]) {
      const what = `${label}, ${form.join(' ')}`;
      const world = uncapped(clone({ items }));
      const { start } = calls(t, world);
      const file = join(world.state, 'test-slots.json');
      const free = join(world.out, 'ran-free');
      const first = await start([...form, '--', `echo ran > ${free}`]).done;
      assert.equal(first.code, 0, `${what}: ${first.stderr}`);
      assert.equal(textOf(free), 'ran\n', what);
      assert.equal(existsSync(file), false, `${what}: no ledger was made`);
      const written = JSON.stringify({ version: 1, suite: { owner: 'x', pid: process.pid, clone: '/clone-x', at: new Date().toISOString() }, trainWaiting: null, gates: [] });
      writeFileSync(file, written);
      const beside = join(world.out, 'ran-beside');
      const second = await start([...form, '--', `echo ran > ${beside}`]).done;
      assert.equal(second.code, 0, `${what}: ${second.stderr}`);
      assert.equal(textOf(beside), 'ran\n', what);
      assert.doesNotMatch(second.stderr, /devkit-test:/, what);
      assert.equal(readFileSync(file, 'utf8'), written, `${what}: the held ledger is as it was`);
    }
  }
});

// ================================================================ helper-conductor-nits (AC-1)
// Invariant: an entry of the ledger (`suite`, `trainWaiting`, each of `gates`) holds its slot while its pid is alive and its `at`, when it
// reads as a date, is at most two hours before the clock; an empty or unreadable `at` is judged by the pid alone; a reader and a taker judge
// alike. Layer: test-slots.mjs#liveOnly, through readSlots, tryTakeSlot and waitForSlot. Suite: test-slots.
const TWO_HOURS = 2 * 60 * 60 * 1000;
const atAgo = (ms) => new Date(NOW.getTime() - ms).toISOString();
const KINDS = ['suite', 'trainWaiting', 'gates'];
// A ledger whose file holds one entry of `kind`, pid 101, taken at `at`.
function aged(kind, at) {
  const l = ledger();
  const entry = { pid: 101, clone: '/c', at };
  writeFileSync(l.file, JSON.stringify({ version: 1, suite: kind === 'suite' ? { owner: 'x', ...entry } : null, trainWaiting: kind === 'trainWaiting' ? entry : null, gates: kind === 'gates' ? [{ owner: 'g', ...entry }] : [] }));
  return l;
}
const heldIn = (read, kind) => (kind === 'gates' ? read.gates.length === 1 : read[kind] !== null);
// What a second run asks against each kind, and the wait it gets while the entry holds.
const ASK = {
  suite: { args: ['b', 'suite', 102], wait: 'devkit-test: waiting for a whole-suite slot (x)' },
  trainWaiting: { args: ['b', 'suite', 102], wait: "devkit-test: waiting for the train's suite" },
  gates: { args: ['c', 'gate', 303, { gates: 1 }], wait: 'devkit-test: waiting for a gate slot (1 of 1 in flight)' },
};

test('helper-conductor-nits AC-1 S0 SLOT_MAX_AGE_MS is two hours', () => {
  assert.equal(SLOTS.SLOT_MAX_AGE_MS, TWO_HOURS);
});

test('helper-conductor-nits AC-1 S1 readSlots drops a suite, trainWaiting or gate entry of a live pid taken more than two hours ago', () => {
  for (const kind of KINDS) {
    const l = aged(kind, atAgo(TWO_HOURS + 1));
    assert.equal(heldIn(readSlots({ env: l.env, alive: always, now: NOW }), kind), false, kind);
  }
});

test('helper-conductor-nits AC-1 S2 readSlots keeps each kind taken exactly two hours ago', () => {
  for (const kind of KINDS) {
    const l = aged(kind, atAgo(TWO_HOURS));
    assert.equal(heldIn(readSlots({ env: l.env, alive: always, now: NOW }), kind), true, kind);
  }
});

test('helper-conductor-nits AC-1 S3 readSlots keeps each kind with an empty at, its pid deciding', () => {
  for (const kind of KINDS) {
    const l = aged(kind, '');
    assert.equal(heldIn(readSlots({ env: l.env, alive: always, now: NOW }), kind), true, `${kind} alive`);
    assert.equal(heldIn(readSlots({ env: l.env, alive: () => false, now: NOW }), kind), false, `${kind} dead`);
  }
});

test('helper-conductor-nits AC-1 S4 readSlots keeps each kind with an at that is no date, its pid deciding', () => {
  for (const kind of KINDS) {
    const l = aged(kind, 'not a date');
    assert.equal(heldIn(readSlots({ env: l.env, alive: always, now: NOW }), kind), true, `${kind} alive`);
    assert.equal(heldIn(readSlots({ env: l.env, alive: () => false, now: NOW }), kind), false, `${kind} dead`);
  }
});

test('helper-conductor-nits AC-1 S5 tryTakeSlot takes the slot past each kind taken more than two hours ago and writes the ledger without it', () => {
  for (const kind of KINDS) {
    const l = aged(kind, atAgo(TWO_HOURS + 1));
    assert.deepEqual(l.take(...ASK[kind].args), { taken: true }, kind);
    const written = JSON.parse(readFileSync(l.file, 'utf8'));
    if (kind === 'suite') assert.equal(written.suite.pid, 102, kind);
    if (kind === 'trainWaiting') {
      assert.equal(written.trainWaiting, null, kind);
      assert.equal(written.suite.pid, 102, kind);
    }
    if (kind === 'gates') assert.deepEqual(written.gates.map((g) => g.pid), [303], kind);
  }
});

for (const [n, label, at] of [['S6', 'taken exactly two hours ago', atAgo(TWO_HOURS)], ['S7', 'with an empty at', ''], ['S8', 'with an at that is no date', 'not a date']]) {
  test(`helper-conductor-nits AC-1 ${n} tryTakeSlot waits for each kind ${label}`, () => {
    for (const kind of KINDS) {
      const l = aged(kind, at);
      assert.deepEqual(l.take(...ASK[kind].args), { taken: false, wait: ASK[kind].wait }, kind);
    }
  });
}

test('helper-conductor-nits AC-1 S9 readSlots with no clock judges at the real time', () => {
  const old = aged('suite', new Date(Date.now() - TWO_HOURS - 60_000).toISOString());
  assert.equal(readSlots({ env: old.env, alive: always }).suite, null);
  const fresh = aged('suite', new Date(Date.now() - 60_000).toISOString());
  assert.equal(readSlots({ env: fresh.env, alive: always }).suite.pid, 101);
});

test('helper-conductor-nits AC-1 S10 waitForSlot takes on its first round the slot past a whole suite taken more than two hours ago, logging and sleeping nothing', async () => {
  const l = aged('suite', new Date(Date.now() - 3 * TWO_HOURS / 2).toISOString());
  const logs = [];
  const sleeps = [];
  const sleep = async (ms) => { sleeps.push(ms); releaseSlots({ pid: 101, env: l.env }); };
  await waitForSlot({ owner: 'b', kind: 'suite', clone: '/c', pid: 102, gates: 2, env: l.env, alive: always, sleep, log: (line) => logs.push(line) });
  assert.deepEqual(logs, []);
  assert.deepEqual(sleeps, []);
  assert.equal(readSlots({ env: l.env, alive: always }).suite.pid, 102);
});
