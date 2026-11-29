// node scripts/test-suite.mjs --test-name-pattern="^compozy-driver" plugins/openspec/hooks/compozy-driver.test.mjs
// compozy-driver D-2: the one module that calls CompozyOS. Every test runs the real module against a fake `compozy`
// binary (a node script in a temporary folder, given as COMPOZY_BIN); no test calls the real `compozy`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { fakeCompozy, gitRepo, git, cleanEnvLoop } from './test-fixtures.mjs';
import { snapshot } from './change-loop-fixtures.mjs';
import {
  readiness, liveRuns, startRun, pauseRun, resumeRun, cancelRun, pendingRequests, LIVE_STATES,
  TRAIN_LOOP, trainView, trainConfirm, trainStep, trainRetry, trainStart, main as driverMain,
} from './compozy-driver.mjs';
import { LoopUsageError, render, MESSAGES, mainRoot } from './change-loop.mjs';

const READY = {
  'workspace info': { stdout: { workspace: { name: 'devkit' } } },
  'loop inspect': { stdout: { name: 'devkit-change' } },
};
const MAIN = import.meta.dirname; // any folder that exists: the fake binary is spawned there

test('compozy-driver readiness: not-installed when the binary cannot be spawned, with its fixing command', () => {
  const k = fakeCompozy(READY);
  const env = { ...k.env, COMPOZY_BIN: join(k.dir, 'no-such-compozy') };
  const r = readiness(k.dir, { env });
  assert.deepEqual([r.ok, r.reason], [false, 'not-installed']);
  assert.equal(r.fix, 'brew install compozy/compozy/compozy');
});

test('compozy-driver readiness: daemon-stopped when the socket is absent, or a file nobody listens on', () => {
  const k = fakeCompozy(READY);
  const absent = readiness(k.dir, { env: k.env });
  assert.deepEqual([absent.ok, absent.reason, absent.fix], [false, 'daemon-stopped', 'compozy daemon start']);
  writeFileSync(join(k.home, 'daemon.sock'), 'not a socket');
  assert.equal(readiness(k.dir, { env: k.env }).reason, 'daemon-stopped', 'a file with no listener refuses the connection');
  assert.deepEqual(k.argvs().map((a) => a[0]), ['--version', '--version'], 'the check starts nothing: it only spawned the binary for --version');
});

test('compozy-driver readiness: workspace-unknown when workspace info exits non-zero, run in the main checkout', async (t) => {
  const k = fakeCompozy({ ...READY, 'workspace info': { code: 1, stderr: 'not registered\n' } });
  await k.daemon(t);
  const r = readiness(k.dir, { env: k.env });
  assert.deepEqual([r.ok, r.reason, r.fix], [false, 'workspace-unknown', `compozy workspace add ${k.dir}`]);
  const call = k.calls().find((c) => c.argv[0] === 'workspace');
  assert.deepEqual(call.argv, ['workspace', 'info', '-o', 'json']);
  assert.equal(call.cwd, realpathSync(k.dir));
});

test('compozy-driver readiness: kit-missing when the change loop is not in the workspace', async (t) => {
  const k = fakeCompozy({ ...READY, 'loop inspect': { code: 69, stderr: 'loop definition not found\n' } });
  await k.daemon(t);
  const r = readiness(k.dir, { env: k.env });
  assert.deepEqual([r.ok, r.reason], [false, 'kit-missing']);
  assert.match(r.fix, /\/devkit setup/);
  assert.deepEqual(k.argvs().find((a) => a[1] === 'inspect'), ['loop', 'inspect', '--name', 'devkit-change', '--workspace', k.dir, '-o', 'json']);
});

test('compozy-driver readiness: ready when the binary, the daemon, the workspace and the kit are all there', async (t) => {
  const k = fakeCompozy(READY);
  await k.daemon(t);
  assert.deepEqual(readiness(k.dir, { env: k.env }), { ok: true });
});

test('compozy-driver readiness: the rows are checked in order, the first failure wins', async (t) => {
  const everyWrong = { ...READY, 'workspace info': { code: 1 }, 'loop inspect': { code: 1 } };
  const k = fakeCompozy(everyWrong);
  const missing = { ...k.env, COMPOZY_BIN: join(k.dir, 'no-such-compozy') };
  assert.equal(readiness(k.dir, { env: missing }).reason, 'not-installed', 'before the daemon');
  assert.equal(readiness(k.dir, { env: k.env }).reason, 'daemon-stopped', 'before the workspace');
  await k.daemon(t);
  assert.equal(readiness(k.dir, { env: k.env }).reason, 'workspace-unknown', 'before the kit');
  k.set({ ...everyWrong, 'workspace info': { stdout: {} } });
  assert.equal(readiness(k.dir, { env: k.env }).reason, 'kit-missing');
});

test('compozy-driver readiness: the socket is $COMPOZY_HOME/daemon.sock, and ~/.compozy when unset', async (t) => {
  const k = fakeCompozy(READY);
  await k.daemon(t);
  const home = tmpFolder('devkit-compozy-user-');
  const unset = { COMPOZY_BIN: k.bin, HOME: home };
  assert.equal(readiness(k.dir, { env: unset }).reason, 'daemon-stopped', 'nothing listens under the default home');
  assert.equal(readiness(k.dir, { env: k.env }).ok, true);
});

test('compozy-driver liveRuns: lists the loop run in the workspace and keeps the five live states', () => {
  const k = fakeCompozy({
    'loop runs': {
      stdout: {
        items: [
          { run_id: 'r1', status: 'running', inputs: { change_id: 'a' } },
          { run_id: 'r2', status: 'done', inputs: { change_id: 'a' } },
          { run_id: 'r3', status: 'queued' },
          { run_id: 'r4', status: 'watching', inputs: { change_id: 'b' } },
          { run_id: 'r5', status: 'needs-approval', inputs: {} },
          { run_id: 'r6', status: 'paused', inputs: { change_id: 'c' } },
          { run_id: 'r7', status: 'failed', inputs: {} },
          { run_id: 'r8', status: 'cancelled', inputs: {} },
        ],
      },
    },
  });
  const runs = liveRuns(MAIN, 'devkit-change', { env: k.env });
  assert.deepEqual(LIVE_STATES, ['queued', 'running', 'watching', 'needs-approval', 'paused']);
  assert.deepEqual(runs, [
    { runId: 'r1', status: 'running', inputs: { change_id: 'a' } },
    { runId: 'r3', status: 'queued', inputs: {} },
    { runId: 'r4', status: 'watching', inputs: { change_id: 'b' } },
    { runId: 'r5', status: 'needs-approval', inputs: {} },
    { runId: 'r6', status: 'paused', inputs: { change_id: 'c' } },
  ]);
  assert.deepEqual(k.argvs(), [['loop', 'runs', '--loop', 'devkit-change', '--workspace', MAIN, '-o', 'json']]);
});

test('compozy-driver startRun: one --input per input, --no-prompt, and the run id with the web url', () => {
  const k = fakeCompozy({ 'loop run': { stdout: { resolution_source: 'flag', run: { run_id: 'looprun-1' }, web_url: 'http://localhost:2123/loop-runs/looprun-1' } } });
  const r = startRun(MAIN, 'devkit-change', { change_id: 'feat', request: 'add a thing', lang: 'en' }, { env: k.env });
  assert.deepEqual(r, { runId: 'looprun-1', url: 'http://localhost:2123/loop-runs/looprun-1' });
  assert.deepEqual(k.argvs(), [['loop', 'run', '--name', 'devkit-change', '--workspace', MAIN, '--no-prompt', '-o', 'json',
    '--input', 'change_id=feat', '--input', 'request=add a thing', '--input', 'lang=en']]);
});

test('compozy-driver startRun: url is null when the reply has no web_url', () => {
  const k = fakeCompozy({ 'loop run': { stdout: { run: { run_id: 'looprun-2' } } } });
  assert.deepEqual(startRun(MAIN, 'devkit-change', { change_id: 'x' }, { env: k.env }), { runId: 'looprun-2', url: null });
});

test('compozy-driver startRun: a reply with no run id is an error', () => {
  const k = fakeCompozy({ 'loop run': { stdout: { web_url: 'http://x' } } });
  assert.throws(() => startRun(MAIN, 'devkit-change', {}, { env: k.env }), LoopUsageError);
});

test('compozy-driver pauseRun, resumeRun and cancelRun: act on the run id in the workspace', () => {
  const k = fakeCompozy({});
  pauseRun(MAIN, 'r1', { env: k.env });
  resumeRun(MAIN, 'r2', { env: k.env });
  cancelRun(MAIN, 'r3', { env: k.env });
  assert.deepEqual(k.argvs(), [
    ['loop', 'pause', '--run-id', 'r1', '--workspace', MAIN],
    ['loop', 'resume', '--run-id', 'r2', '--workspace', MAIN],
    ['loop', 'cancel', '--run-id', 'r3', '--workspace', MAIN],
  ]);
});

test('compozy-driver pendingRequests: the count of the pending items of the workspace', () => {
  const k = fakeCompozy({ 'loop requests': { stdout: { items: [{ node_id: 'a' }, { node_id: 'b' }, { node_id: 'c' }] } } });
  assert.equal(pendingRequests(MAIN, { env: k.env }), 3);
  assert.deepEqual(k.argvs(), [['loop', 'requests', '--workspace', MAIN, '-o', 'json']]);
  k.set({ 'loop requests': { stdout: { items: [] } } });
  assert.equal(pendingRequests(MAIN, { env: k.env }), 0);
});

test('compozy-driver: any other failure throws LoopUsageError with the first stderr line of the command', () => {
  const k = fakeCompozy({ 'loop runs': { code: 1, stderr: 'daemon exploded\nsecond line\n' }, 'loop pause': { code: 2, stderr: 'no such run\n' }, 'loop requests': { code: 1 } });
  assert.throws(() => liveRuns(MAIN, 'devkit-change', { env: k.env }), (e) => e instanceof LoopUsageError && e.message === 'daemon exploded');
  assert.throws(() => pauseRun(MAIN, 'zz', { env: k.env }), (e) => e instanceof LoopUsageError && e.message === 'no such run');
  assert.throws(() => pendingRequests(MAIN, { env: k.env }), (e) => e instanceof LoopUsageError && /exited 1/.test(e.message), 'no stderr: the exit status is named');
});

test('compozy-driver: a reply that is not JSON is an error, not an empty list', () => {
  const k = fakeCompozy({ 'loop runs': { stdout: 'oops' } });
  assert.throws(() => liveRuns(MAIN, 'devkit-change', { env: k.env }), LoopUsageError);
});

test('compozy-driver: the exec option replaces the process spawn, and the binary is compozy on PATH when COMPOZY_BIN is unset', () => {
  const seen = [];
  const exec = (cmd, args, o) => { seen.push([cmd, args, o.cwd]); return { status: 0, stdout: JSON.stringify({ items: [] }), stderr: '' }; };
  assert.deepEqual(liveRuns(MAIN, 'devkit-change', { env: {}, exec }), []);
  assert.deepEqual(seen, [['compozy', ['loop', 'runs', '--loop', 'devkit-change', '--workspace', MAIN, '-o', 'json'], MAIN]]);
});

// ================================================================ compozy-driver-gaps D-9: the train commands

const TRAIN_CONFIG = 'schema: devkit\ndevkit:\n  driver: compozy\n';
const ENV = cleanEnvLoop;
const result = (status, out) => ({ status, stdout: typeof out === 'string' ? out : JSON.stringify(out), stderr: '' });
const sessionAction = (key = 'push-train@1', command = ['git', 'push', 'origin', 'train/1']) => ({
  version: 1, kind: 'session', step: 'push-train', detail: { command }, reply: 'push the train', progressKey: key,
});
const endAction = (state, why, reply = `the ${why} reply`) => ({ version: 1, kind: 'end', step: why, detail: {}, reply, end: { state, why }, progressKey: `${why}@1` });

// A fake train checker and a fake step command, given as `spawn`: `state.action` answers `next` (a function of the argv when
// it needs to), `state.run` answers every other command. Every call is recorded with its cwd.
function trainSpawn(action, run = () => result(0, '')) {
  const state = { action, run, calls: [] };
  state.spawn = (command, args, o) => {
    state.calls.push({ command, args, cwd: o.cwd });
    if (args[0]?.endsWith('train-loop.mjs')) {
      const a = typeof state.action === 'function' ? state.action(args) : state.action;
      return result(a.kind === 'session' ? 0 : 1, a);
    }
    return state.run(command, args);
  };
  state.nexts = () => state.calls.filter((c) => c.args[0]?.endsWith('train-loop.mjs'));
  state.ran = () => state.calls.filter((c) => !c.args[0]?.endsWith('train-loop.mjs'));
  return state;
}
const trainProject = (config = TRAIN_CONFIG) => gitRepo({ config });
const trainRecordFile = (root) => join(root, '.git', 'devkit-compozy', 'train', 'record.json');
const recordOf = (root) => JSON.parse(readFileSync(trainRecordFile(root), 'utf8'));
const view = (root, t, opts = {}) => trainView(root, { lang: 'en', guard: false, env: ENV, spawn: t.spawn, ...opts });

test('compozy-driver-gaps AC-3 trainView: each train action maps to its kind, with the checker\'s step, key and reply', () => {
  const root = trainProject();
  const cases = [
    [sessionAction(), 'step'],
    [endAction('waiting-on-github', 'train-checks'), 'github'],
    [endAction('waiting-for-owner', 'train-ready'), 'owner'],
    [endAction('waiting-for-owner', 'train-nothing'), 'done'],
    [endAction('blocked', 'train-blocked'), 'blocked'],
  ];
  for (const [action, kind] of cases) {
    const t = trainSpawn(action);
    assert.deepEqual(view(root, t), { version: 1, kind, step: action.step, progress_key: action.progressKey, reply: action.reply }, kind);
    assert.equal(t.nexts()[0].cwd, realpathSync(mainRoot(root)), 'the checker runs in the main checkout');
    assert.deepEqual(t.nexts()[0].args.slice(1), ['next', '--lang', 'en'], 'no --after without a handed key');
  }
});

test('compozy-driver-gaps AC-3 trainView: a checker that prints no JSON is a LoopUsageError', () => {
  const root = trainProject();
  const spawn = () => result(3, 'boom');
  assert.throws(() => trainView(root, { lang: 'en', env: ENV, spawn }), LoopUsageError);
});

test('compozy-driver-gaps AC-3 trainConfirm: records the handed key only for a step view, and exits 1 with the current view otherwise', () => {
  const root = trainProject();
  const t = trainSpawn(sessionAction('k1'));
  const v = view(root, t);
  const ok = trainConfirm(root, v, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.deepEqual([ok.code, ok.view], [0, v]);
  assert.equal(recordOf(root).handed.key, 'k1');
  const stale = trainConfirm(root, { ...v, progress_key: 'other' }, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.deepEqual(t.nexts().at(-1).args.slice(1), ['next', '--lang', 'en', '--after', 'k1'], 'confirm asks with --after the handed key once one is handed');
  assert.equal(stale.code, 1);
  assert.equal(stale.view.progress_key, 'k1', 'it prints the current view');
  t.action = endAction('waiting-for-owner', 'train-ready');
  const owner = view(root, t);
  assert.equal(trainConfirm(root, owner, { lang: 'en', env: ENV, spawn: t.spawn }).code, 0);
  assert.equal(recordOf(root).handed, null, 'a view that is not a step clears the handed key');
});

test('compozy-driver-gaps AC-3 trainConfirm: a record changed by a concurrent step between the read and the update is not overwritten', () => {
  const root = trainProject();
  const t = trainSpawn(sessionAction('k1'));
  const v = view(root, t);
  let interleaved = false;
  const racing = (command, args, o) => {
    const out = t.spawn(command, args, o);
    if (!interleaved && args[0]?.endsWith('train-loop.mjs')) {
      interleaved = true; // a train-step records its failure after confirm read the record and ran the checker
      mkdirSync(dirname(trainRecordFile(root)), { recursive: true });
      writeFileSync(trainRecordFile(root), JSON.stringify({ version: 1, handed: null, failed: { key: 'k1', reply: 'push failed', at: 'now' } }));
    }
    return out;
  };
  const r = trainConfirm(root, v, { lang: 'en', env: ENV, spawn: racing });
  assert.ok(interleaved);
  assert.equal(r.code, 1, 'the answer is stale, like a stale key');
  assert.equal(r.view.kind, 'blocked', 'it prints the view the changed record gives');
  assert.deepEqual(recordOf(root), { version: 1, handed: null, failed: { key: 'k1', reply: 'push failed', at: 'now' } }, 'the concurrent record is untouched');
});

test('compozy-driver-gaps AC-3 trainStep: runs detail.command exactly as given, in the main checkout, with no added flag', () => {
  const root = trainProject();
  const command = ['git', '-C', root, 'push', 'origin', 'train/1'];
  const t = trainSpawn(sessionAction('k1', command));
  trainConfirm(root, view(root, t), { lang: 'en', env: ENV, spawn: t.spawn });
  const r = trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.equal(r.code, 0);
  assert.deepEqual(t.ran().map((c) => [c.command, c.args, c.cwd]), [['git', command.slice(1), realpathSync(mainRoot(root))]]);
  assert.ok(!t.ran().some((c) => c.args.includes('--force')));
  assert.equal(recordOf(root).failed, null);
});

test('compozy-driver-gaps AC-3 trainStep: refuses a view whose key is not the handed one, and runs nothing', () => {
  const root = trainProject();
  const t = trainSpawn(sessionAction('k1'));
  const none = trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.equal(none.code, 1, 'nothing was handed');
  trainConfirm(root, view(root, t), { lang: 'en', env: ENV, spawn: t.spawn });
  t.action = sessionAction('k2');
  assert.equal(trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn }).code, 1, 'the checker now names another step');
  t.action = endAction('waiting-for-owner', 'train-ready');
  assert.equal(trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn }).code, 1, 'the checker names no step');
  assert.deepEqual(t.ran(), []);
});

test('compozy-driver-gaps AC-3 trainStep: a non-zero exit with the departure\'s JSON reply records the failure, and the next view is blocked with it', () => {
  const root = trainProject();
  const t = trainSpawn(sessionAction('k1'), () => result(1, { version: 1, result: 'red', reply: 'the train is red: suite failed' }));
  trainConfirm(root, view(root, t), { lang: 'en', env: ENV, spawn: t.spawn });
  const r = trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.equal(r.code, 1);
  assert.deepEqual([recordOf(root).failed.key, recordOf(root).failed.reply], ['k1', 'the train is red: suite failed']);
  const next = view(root, t, { guard: true });
  assert.deepEqual([next.kind, next.reply], ['blocked', 'the train is red: suite failed']);
  const redo = trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.equal(redo.code, 1, 'a failed step is not run again');
  assert.equal(t.ran().length, 1);
});

test('compozy-driver-gaps AC-3 trainStep: a non-zero exit with no JSON records nothing, and the next view is the checker\'s own changed-nothing end', () => {
  const root = trainProject();
  const t = trainSpawn((args) => (args.includes('--after') ? endAction('blocked', 'train-blocked', 'push-train was done and changed nothing') : sessionAction('k1')), () => ({ status: 1, stdout: 'not json', stderr: 'denied' }));
  trainConfirm(root, view(root, t), { lang: 'en', env: ENV, spawn: t.spawn });
  const r = trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.equal(r.code, 0);
  assert.equal(recordOf(root).failed, null);
  const next = view(root, t, { guard: true });
  assert.deepEqual([next.kind, next.reply], ['blocked', 'push-train was done and changed nothing']);
});

test('compozy-driver-gaps AC-3 trainRetry: clears the handed key and the failure', () => {
  const root = trainProject();
  const t = trainSpawn(sessionAction('k1'), () => result(1, { reply: 'red' }));
  trainConfirm(root, view(root, t), { lang: 'en', env: ENV, spawn: t.spawn });
  trainStep(root, { lang: 'en', env: ENV, spawn: t.spawn });
  assert.ok(recordOf(root).failed);
  trainRetry(root);
  assert.deepEqual([recordOf(root).handed, recordOf(root).failed], [null, null]);
});

test('compozy-driver-gaps AC-3 train record: lives under the git common directory and writes nothing under any checkout', () => {
  const root = trainProject();
  const before = [snapshot(root), git(root, 'status', '--porcelain')];
  const t = trainSpawn(sessionAction('k1'));
  trainConfirm(root, view(root, t), { lang: 'en', env: ENV, spawn: t.spawn });
  assert.ok(existsSync(trainRecordFile(root)));
  assert.equal(recordOf(root).version, 1);
  assert.deepEqual([snapshot(root), git(root, 'status', '--porcelain')], before);
});

test('compozy-driver-gaps AC-3 command line: train-view, train-confirm, train-step and train-retry print their JSON and exit as the design says', () => {
  const root = trainProject();
  const t = trainSpawn(sessionAction('k1'));
  const opts = { cwd: root, env: ENV, spawn: t.spawn };
  const v = driverMain(['train-view', '--lang', 'en'], opts);
  assert.equal(v.code, 0);
  const parsed = JSON.parse(v.stdout);
  assert.equal(parsed.kind, 'step');
  assert.equal(driverMain(['train-confirm', '--lang', 'en', '--view', v.stdout], opts).code, 0);
  assert.equal(driverMain(['train-confirm', '--lang', 'en', '--view', JSON.stringify({ ...parsed, kind: 'owner' })], opts).code, 1);
  assert.equal(driverMain(['train-step', '--lang', 'en'], opts).code, 0);
  assert.equal(driverMain(['train-retry'], opts).code, 0);
  assert.equal(driverMain(['train-bogus'], opts).code, 2);
  assert.equal(driverMain(['train-view', '--lang', 'en'], { ...opts, spawn: () => result(3, 'boom') }).code, 2, 'a checker with no JSON is a usage error');
});

// ---- train-start (AC-2)

const TRAIN_READY = {
  'workspace info': { stdout: { workspace: { name: 'devkit' } } },
  'loop inspect': { stdout: { name: 'devkit-train' } },
  'loop runs': { stdout: { items: [] } },
  'loop run': { stdout: { run: { run_id: 'looprun-t1' }, web_url: 'http://localhost:2123/loop-runs/looprun-t1' } },
};
async function startProject(t, { replies = {}, action = sessionAction('depart@1', ['node', 'train-loop.mjs', 'depart']), config = TRAIN_CONFIG, daemon = true } = {}) {
  const root = trainProject(config);
  const k = fakeCompozy({ ...TRAIN_READY, ...replies });
  if (daemon) await k.daemon(t);
  const train = trainSpawn(action);
  const run = () => trainStart(root, { lang: 'en', env: { ...ENV, ...k.env }, spawn: train.spawn });
  return { root, k, train, run };
}
const startedTrain = (k) => k.argvs().filter((a) => a[0] === 'loop' && a[1] === 'run');

test('compozy-driver-gaps AC-2 trainStart: one boarded change starts one run of devkit-train and says where to follow it', async (t) => {
  const p = await startProject(t);
  const r = p.run();
  assert.equal(r.code, 0);
  assert.deepEqual([r.body.version, r.body.mode, r.body.runId, r.body.url], [1, 'compozy-train-started', 'looprun-t1', 'http://localhost:2123/loop-runs/looprun-t1']);
  assert.equal(r.body.reply, render('en', 'compozy-train-started', { url: 'http://localhost:2123/loop-runs/looprun-t1' }));
  assert.deepEqual(startedTrain(p.k), [['loop', 'run', '--name', 'devkit-train', '--workspace', mainRoot(p.root), '--no-prompt', '-o', 'json', '--input', 'lang=en']]);
  assert.equal(startedTrain(p.k).length, 1);
  assert.deepEqual(p.train.nexts()[0].args.slice(1), ['next', '--lang', 'en'], 'the start asks the checker with no --after');
});

test('compozy-driver-gaps AC-2 trainStart: a reply with no url says the run id', async (t) => {
  const p = await startProject(t, { replies: { 'loop run': { stdout: { run: { run_id: 'looprun-t2' } } } } });
  const r = p.run();
  assert.equal(r.body.mode, 'compozy-train-started');
  assert.equal(r.body.reply, render('en', 'compozy-train-started-no-url', { run: 'looprun-t2' }));
});

test('compozy-driver-gaps AC-2 trainStart: nothing boarded starts nothing and says the checker\'s reply', async (t) => {
  const p = await startProject(t, { action: endAction('waiting-for-owner', 'train-nothing', 'nothing is boarded') });
  const r = p.run();
  assert.deepEqual([r.code, r.body.mode, r.body.reply, r.body.runId], [3, 'train-nothing', 'nothing is boarded', null]);
  assert.equal(startedTrain(p.k).length, 0);
});

test('compozy-driver-gaps AC-2 trainStart: a blocked train starts nothing and says the checker\'s reason', async (t) => {
  const p = await startProject(t, { action: endAction('blocked', 'train-blocked', 'the train is blocked: a lock') });
  const r = p.run();
  assert.deepEqual([r.code, r.body.mode, r.body.reply], [3, 'train-blocked', 'the train is blocked: a lock']);
  assert.equal(startedTrain(p.k).length, 0);
});

test('compozy-driver-gaps AC-2 trainStart: a live devkit-train run answers compozy-train-running and starts no second', async (t) => {
  const p = await startProject(t, { replies: { 'loop runs': { stdout: { items: [{ run_id: 'looprun-t9', status: 'running', inputs: { lang: 'en' } }] } } } });
  const r = p.run();
  assert.deepEqual([r.code, r.body.mode, r.body.runId], [0, 'compozy-train-running', 'looprun-t9']);
  assert.equal(r.body.reply, render('en', 'compozy-train-running', { run: 'looprun-t9' }));
  assert.equal(startedTrain(p.k).length, 0);
  assert.deepEqual(p.k.argvs().find((a) => a[1] === 'runs').slice(0, 4), ['loop', 'runs', '--loop', 'devkit-train']);
});

test('compozy-driver-gaps AC-2 trainStart: kit-missing looks for the train loop and says the kit is not installed', async (t) => {
  const p = await startProject(t, { replies: { 'loop inspect': { code: 69, stderr: 'loop definition not found' } } });
  const r = p.run();
  assert.deepEqual([r.code, r.body.mode], [3, 'compozy-unavailable']);
  assert.equal(r.body.reply, render('en', 'compozy-kit-missing', {}));
  assert.deepEqual(p.k.argvs().find((a) => a[1] === 'inspect').slice(0, 4), ['loop', 'inspect', '--name', 'devkit-train']);
  assert.equal(startedTrain(p.k).length, 0);
  assert.deepEqual(p.train.calls, [], 'the checker is not asked');
});

test('compozy-driver-gaps AC-2 trainStart: the project gate refuses as start does, before anything is asked', async (t) => {
  const p = await startProject(t, { config: 'devkit:\n  driver: compozy\n' });
  const r = p.run();
  assert.deepEqual([r.code, r.body.mode], [3, 'not-set-up']);
  assert.deepEqual(p.k.calls(), []);
  assert.deepEqual(p.train.calls, []);
});

test('compozy-driver-gaps AC-2 train-start command line: prints the start body as JSON and exits with its code', async (t) => {
  const p = await startProject(t);
  const r = driverMain(['train-start', '--lang', 'en'], { cwd: p.root, env: { ...ENV, ...p.k.env }, spawn: p.train.spawn });
  assert.equal(r.code, 0);
  assert.equal(JSON.parse(r.stdout).mode, 'compozy-train-started');
});

test('compozy-driver-gaps AC-2 messages: the three train keys exist in both languages with their placeholders', () => {
  assert.equal(TRAIN_LOOP, 'devkit-train');
  for (const lang of ['en', 'pt-BR']) {
    assert.match(MESSAGES[lang]['compozy-train-started'], /\{url\}/);
    assert.match(MESSAGES[lang]['compozy-train-started-no-url'], /\{run\}/);
    assert.match(MESSAGES[lang]['compozy-train-running'], /\{run\}/);
  }
});

test('compozy-driver-gaps config: the ADRs line names the compozy-driver-gaps entry amending 0023 and 0024, and it is not the last entry', () => {
  const config = readFileSync(join(import.meta.dirname, '..', '..', '..', 'openspec', 'config.yaml'), 'utf8');
  const line = config.split('\n').find((l) => l.trimStart().startsWith('ADRs:'));
  assert.ok(line, 'config.yaml has an ADRs: line');
  const entries = line.split('; ');
  const at = entries.findIndex((e) => e.startsWith('ADR [compozy-driver-gaps]'));
  assert.ok(at >= 0, 'the ADRs line has the compozy-driver-gaps entry');
  assert.match(entries[at], /amends 0023 and 0024/);
  assert.ok(at < entries.length - 1, 'a later entry (multi-roadmaps) still ends the line');
});
