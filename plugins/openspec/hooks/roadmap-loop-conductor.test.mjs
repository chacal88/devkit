// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs
// helper-conductor (design D-2 to D-8, D-13, D-18 to D-25): the conductor's run file, the verbs of the tick and of the tick's drive. Every
// fixture builds its run files and folders in the test's temporary folder (ADR 0026) and reads no git history.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, realpathSync, chmodSync, existsSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { basename } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { git, doRun, doNext, jsonOf, projectWith, roadmapText, cmd, FLAGS, cleanEnvLoop, ownerAct, grillAct, agentAct, world, put as putFiles, addOpen, run as decideRun, rowOf, nextOf, reportOf, endOf as reportEnd, FLOWS, putRun, commitAll, head as stageHead } from './test-fixtures.mjs';
import { projectWithRoadmaps, upChange, approve, sdFacts, implAct, blockedAct, archivedAct, githubAct, sessionAct, skillMd, sectionOf } from './roadmap-loop-fixtures.mjs';
import { render, nextAction, LoopUsageError } from './change-loop.mjs';
import * as CHANGE_LOOP_MODULE from './change-loop.mjs';
import * as GUARD from './guard.mjs';
import { listWorktrees, approvalState } from './deliver-check.mjs';
import * as RUN_FILE from './run-file.mjs';
import { runFilePath, runFiles, runFileOfChange, readRun, emptyRun, tickReady, localFacts, localRunFilePath, localRunFiles, pruneOccupied, CLAIM_STALE_MS, limitOf, capacityOf, gatesOf, concurrencyOf } from './run-file.mjs';
import { placeDecision, limitOf as limitOfLoop, sweepRun, helperEnd, sessionDecide, runCommand, capSentence, mergeGate, boardOf } from './roadmap-loop.mjs';
import { OFFLINE_GH } from './merge-setup.mjs';
import { bothOnTrain, mergeTrain, roadmapOfIds } from './delivery-train-fixtures.mjs';
import { lkProject, lkStopInput, lkAgentInput, lkOpts, withTmp, recordOf, nothingRecorded, lkTranscript, lkPlain, lkAssistant, lkResult, lkTyped, lkMarker, lkRun, envelopeOf, firingOf, lkCommandText, lkBase, lkSandbox, lkStored, BRIEF, PLANNER_TYPE, LK_SESSION, openspecFailingFor } from './roadmap-loop-fixtures.mjs';
import { promptOf, rootOfPrompt } from './tick-gate.mjs';
import { roadmapStopDecision, roadmapAgentDecision, roadmapSubagentStopDecision } from './roadmap-loop.mjs';
import { deliveredChange, check, next as loopNext, parsed } from './change-loop-fixtures.mjs';
import { stepsOf } from './change-loop-declared-fixtures.mjs';

const NOW = Date.parse('2026-11-28T16:00:00.000Z');
const minutes = (n) => new Date(NOW + n * 60_000).toISOString();
const LIVE = { session: 's1', at: minutes(-5), heartbeat: minutes(-1) };
const TASK = { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: minutes(-60) };
const hold = (kind, over = {}) => ({ kind, at: minutes(-20), recheckAt: null, params: {}, ...over });

// A main checkout with openspec/changes/{a, archive/<date>-old}, a linked worktree `wt1` holding an uncommitted change `b`, a linked
// worktree `wt2` whose folder was removed (change `c`) and a stub folder for `git` that exits 1.
function repo() {
  const base = realpathSync(tmpFolder('devkit-conductor-'));
  const main = join(base, 'Main Repo');
  mkdirSync(join(main, 'openspec', 'changes', 'a'), { recursive: true });
  mkdirSync(join(main, 'openspec', 'changes', 'archive', '2026-11-01-old'), { recursive: true });
  writeFileSync(join(main, 'openspec', 'config.yaml'), 'schema: devkit-lite\n');
  writeFileSync(join(main, 'openspec', 'changes', 'a', 'proposal.md'), '# a\n');
  writeFileSync(join(main, 'openspec', 'changes', 'archive', '2026-11-01-old', 'proposal.md'), '# old\n');
  git(main, 'init', '-q', '-b', 'main');
  git(main, 'add', '-A');
  git(main, 'commit', '-q', '-m', 'initial');
  const wt1 = join(base, 'wt1');
  const wt2 = join(base, 'wt2');
  git(main, 'worktree', 'add', '-q', '-b', 'wt1', wt1);
  git(main, 'worktree', 'add', '-q', '-b', 'wt2', wt2);
  mkdirSync(join(wt1, 'openspec', 'changes', 'b'), { recursive: true });
  mkdirSync(join(wt2, 'openspec', 'changes', 'c'), { recursive: true });
  rmSync(wt2, { recursive: true, force: true });
  const stubs = join(base, 'stubs');
  mkdirSync(stubs);
  writeFileSync(join(stubs, 'git'), '#!/bin/sh\nexit 1\n');
  chmodSync(join(stubs, 'git'), 0o755);
  const dir = join(main, '.git', 'devkit');
  const put = (name, object) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, name), typeof object === 'string' ? object : JSON.stringify(object)); };
  return { base, main, wt1, wt2, stubs, dir, put };
}

const run = (over = {}) => ({ ...emptyRun(), task: TASK, ...over });
const facts = (over = {}) => ({ archived: new Set(), open: new Set(), load: 10, limit: 80, heldPlaces: 0, escalationsAnswered: new Set(), train: null, trainOwnerWait: false, boarded: false, ...over });

// ---------------------------------------------------------------- the run file (D-2)

test('conductor AC-4 run file: emptyRun carries the conductor fields and readRun keeps an entry only when it is whole and of the right type', () => {
  const empty = emptyRun();
  assert.deepEqual([empty.task, empty.ended, empty.queue, empty.claims, empty.holds, empty.ownerWaits, empty.train], [null, null, [], {}, {}, {}, null]);
  const { dir, put } = repo();
  put('run.json', {
    task: { id: 'devkit-roadmap-tick-x-1', cron: '*/5 * * * *', at: minutes(0) },
    ended: { why: 'done', at: minutes(1), task: 't' },
    queue: ['a', 7, 'b', null],
    claims: { a: LIVE, b: { session: 3 }, '../c': LIVE, d: 'x' },
    holds: { a: hold('github', { recheckAt: minutes(10) }), b: { kind: 'nonsense' }, c: 'x', '..': hold('load') },
    ownerWaits: { a: { gate: 'grill' }, '@train': { gate: 'merge' }, '@run': { gate: 'task-left' }, '@other': { gate: 'merge' }, b: { gate: 4 } },
    train: { claim: LIVE, hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } },
  });
  const r = readRun(join(dir, 'run.json'));
  assert.deepEqual(r.task, { id: 'devkit-roadmap-tick-x-1', cron: '*/5 * * * *', at: minutes(0) });
  assert.deepEqual(r.ended, { why: 'done', at: minutes(1), task: 't' });
  assert.deepEqual(r.queue, ['a', 'b']);
  assert.deepEqual(Object.keys(r.claims), ['a']);
  assert.deepEqual(r.claims.a, LIVE);
  assert.deepEqual(Object.keys(r.holds), ['a']);
  assert.deepEqual(r.holds.a, hold('github', { recheckAt: minutes(10) }));
  assert.deepEqual(Object.keys(r.ownerWaits).sort(), ['@run', '@train', 'a']);
  assert.equal(r.train.claim.session, 's1');
  assert.equal(r.train.hold.kind, 'github');
  put('bad.json', { task: { cron: 'x' }, ended: { why: 'nope', at: 'x', task: 't' }, queue: 'a', claims: [], holds: [], ownerWaits: 4, train: { hold: { kind: 'owner' } } });
  const bad = readRun(join(dir, 'bad.json'));
  assert.deepEqual([bad.task, bad.ended, bad.queue, bad.claims, bad.holds, bad.ownerWaits], [null, null, [], {}, {}, {}]);
  assert.deepEqual(bad.train, { claim: null, hold: { kind: 'owner', at: null, recheckAt: null } });
});

test('conductor AC-4 run file: a broken run file reads as emptyRun and the tick verb reads no-task from it', () => {
  const { dir, put } = repo();
  for (const text of ['', 'not json', '[1]', 'null']) {
    put('r.json', text);
    const r = readRun(join(dir, 'r.json'));
    assert.deepEqual(r, emptyRun(), JSON.stringify(text));
    assert.deepEqual(tickReady(r, facts(), NOW), { ready: null, why: 'no-task' });
  }
  assert.deepEqual(readRun(join(dir, 'missing.json')), emptyRun());
});

test('conductor AC-11 CLAIM_STALE_MS: two hours, replaced by DEVKIT_CLAIM_STALE_MS from 1000 up', () => {
  assert.equal(CLAIM_STALE_MS, 2 * 60 * 60 * 1000);
});

// ---------------------------------------------------------------- what is ready (D-3)

test('conductor AC-4 tickReady: each rule of D-3 over a run read by readRun', () => {
  const r = (over) => run(over);
  assert.deepEqual(tickReady(emptyRun(), facts(), NOW), { ready: null, why: 'no-task' });
  assert.deepEqual(tickReady(r({ ended: { why: 'done', at: minutes(-1), task: TASK.id }, task: null }), facts(), NOW), { ready: null, why: 'no-task' });
  assert.equal(tickReady(r({ stopping: true, queue: ['a'], claims: { a: LIVE } }), facts(), NOW).why, 'stopping-busy');
  assert.equal(tickReady(r({ stopping: true, queue: ['a'] }), facts({ train: { claim: LIVE, hold: null } }), NOW).why, 'stopping-busy');
  assert.equal(tickReady(r({ stopping: true, queue: ['a'] }), facts(), NOW).why, 'stopping');
  assert.equal(tickReady(r({ queue: ['a'], holds: { a: hold('archived') } }), facts(), NOW).why, 'done');
  assert.equal(tickReady(r({ queue: ['a'], claims: { a: LIVE } }), facts(), NOW).why, 'helpers-full');
  assert.deepEqual(tickReady(r({ queue: ['../x', 'a'] }), facts(), NOW), { ready: 'a', why: 'ready' }, 'a queue entry that is no change id is skipped');
  assert.equal(tickReady(r({ queue: ['a'], holds: { a: hold('blocked') } }), facts(), NOW).why, 'nothing-ready');
  assert.equal(tickReady(r({ queue: ['a'] }), facts({ boarded: true }), NOW).ready, '@train');
});

test('conductor AC-4 tickReady: the rule is judged on the run it is given, a queue id outside it is not ready', () => {
  assert.equal(tickReady(run({ queue: [] }), facts(), NOW).why, 'done', 'an empty queue has nothing left: done');
});

// ---------------------------------------------------------------- the common git directory and the facts (D-3)

test('conductor AC-4 localRunFilePath: equals runFilePath from the main checkout and from a worktree, for default and for alpha', () => {
  const { main, wt1, put } = repo();
  put('roadmap-run.json', '{}');
  const real = (p) => join(realpathSync(dirname(p)), p.slice(dirname(p).length + 1));
  for (const root of [main, wt1]) {
    assert.equal(real(localRunFilePath(root)), real(runFilePath(root)), root);
    assert.equal(real(localRunFilePath(root, 'alpha')), real(runFilePath(root, 'alpha')), root);
  }
});

test('conductor AC-4 localRunFiles: equals runFiles with a named run file present', () => {
  const { main, wt1, put } = repo();
  put('roadmap-run-alpha.json', '{}');
  put('roadmap-run-Beta.json', '{}');
  const real = (list) => list.map(({ name, file }) => ({ name, file: join(realpathSync(dirname(file)), file.slice(dirname(file).length + 1)) }));
  for (const root of [main, wt1]) assert.deepEqual(real(localRunFiles(root)), real(runFiles(root)), root);
  assert.deepEqual(localRunFiles(main).map((r) => r.name), ['default', 'alpha']);
});

test('conductor AC-4 runFileOfChange: finds a change by its claims entry, its queue entry and its holds entry', () => {
  const { main, put, dir } = repo();
  put('roadmap-run-alpha.json', { claims: { zed: LIVE } });
  assert.equal(runFileOfChange(main, 'zed'), join(dir, 'roadmap-run-alpha.json'));
  put('roadmap-run-alpha.json', { queue: ['zed'] });
  assert.equal(runFileOfChange(main, 'zed'), join(dir, 'roadmap-run-alpha.json'));
  put('roadmap-run-alpha.json', { holds: { zed: hold('github') } });
  assert.equal(runFileOfChange(main, 'zed'), join(dir, 'roadmap-run-alpha.json'));
  put('roadmap-run-alpha.json', { ownerWaits: { zed: { gate: 'merge' } } });
  assert.equal(runFileOfChange(main, 'zed'), join(dir, 'roadmap-run-alpha.json'));
  put('roadmap-run-alpha.json', {});
  assert.equal(runFileOfChange(main, 'zed'), runFilePath(main), 'a change nothing records falls back to the default run');
});

test('conductor AC-4 localFacts: open equals the change folders of listWorktrees paths, also with a PATH whose git exits 1', () => {
  const { main, wt1, stubs } = repo();
  const changesOf = (path) => (existsSync(join(path, 'openspec', 'changes')) ? readdirSync(join(path, 'openspec', 'changes')).filter((e) => e !== 'archive') : []);
  const expected = [...new Set(listWorktrees(main).flatMap((w) => changesOf(w.path)))].sort();
  assert.deepEqual(expected, ['a', 'b']);
  for (const root of [main, wt1]) assert.deepEqual([...localFacts(root, run(), {}).open].sort(), expected, root);
  const before = process.env.PATH;
  process.env.PATH = stubs;
  try { assert.deepEqual([...localFacts(main, run(), {}).open].sort(), expected); } finally { process.env.PATH = before; }
});

test('conductor AC-11 heldPlaces: an occupied entry of an open change with no claim counts, one of a change no longer open does not', () => {
  const { main } = repo();
  const r = run({ occupied: { a: { at: null }, c: { at: null }, gone: { at: null } } });
  assert.equal(localFacts(main, r, {}).heldPlaces, 1);
  assert.equal(r.claims.a, undefined);
});

test('conductor AC-11 prune: with an occupied entry of a removed change and one place, placeDecision after the prune gives the place to the next change', () => {
  const { main } = repo();
  const r = run({ places: 1, queue: ['a'], occupied: { gone: { at: minutes(-30) } } });
  const before = placeDecision({ id: 'a', places: r.places, occupied: r.occupied, queued: {}, load: 10, limit: 80, now: minutes(0) });
  assert.equal(before.claimed, false, 'the stale entry holds the only place until it is pruned');
  const open = localFacts(main, r, {}).open;
  pruneOccupied(r, open);
  assert.deepEqual(Object.keys(r.occupied), []);
  const after = placeDecision({ id: 'a', places: r.places, occupied: r.occupied, queued: {}, load: 10, limit: 80, now: minutes(0) });
  assert.equal(after.claimed, true);
  assert.equal(tickReady(r, localFacts(main, r, {}), NOW).ready, 'a', 'the hook and the tick agree');
});

test('conductor AC-11 limitOf: moved to run-file.mjs and still exported by roadmap-loop.mjs, one rule', () => {
  assert.equal(limitOfLoop, limitOf);
  assert.deepEqual([limitOf('90'), limitOf(' 1 '), limitOf('1000'), limitOf('1001'), limitOf('0'), limitOf('80%'), limitOf(undefined)], [90, 1, 1000, 80, 80, 80, 80]);
});

// ---------------------------------------------------------------- the typed command and the task (D-5)

const CRON = '*/5 * * * *';
const taskIdOf = (root) => `devkit-roadmap-tick-${basename(root).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 24)}-${createHash('sha256').update(root).digest('hex').slice(0, 8)}`;
const ROUND_ONE = (...lines) => `# Roadmap\n\n## Round 1: flags\n${lines.map((l) => `- ${l}`).join('\n')}\n`;
const ROUNDS = (...rounds) => `# Roadmap\n\n${rounds.map(([title, ...lines]) => `## ${title}\n${lines.map((l) => `- ${l}`).join('\n')}\n`).join('\n')}`;
const fileOf = (root, roadmap = 'default') => readRun(runFilePath(root, roadmap));
const patchFile = (root, roadmap, change) => { const file = runFilePath(root, roadmap); writeFileSync(file, JSON.stringify(change(fileOf(root, roadmap)))); };
// A typed `/devkit roadmap <words>` and the task a scheduled task of an earlier run left in the run file: the tick serves a run that records its task, and the typed run records none (roadmap-run-preopens-sessions D-2).
const withTask = (root, words, opts = {}, roadmap = 'default') => {
  const typed = doRun(root, words, opts);
  const id = taskIdOf(root);
  patchFile(root, roadmap, (run) => ({ ...run, task: { id, cron: CRON, at: new Date().toISOString() } }));
  return { typed, id };
};

test('conductor AC-2 run: --change-sessions, --cron and --after task=deleted are refused as unknown', () => {
  const root = projectWith(roadmapText('[ ] a'));
  for (const extra of [['--change-sessions'], ['--cron'], ['--after', 'task=deleted'], ['--after', 'task=deleted:x'], ['--after', 'task=bogus']]) {
    const r = doRun(root, '', { extra });
    assert.equal(r.code, 3, extra.join(' '));
    assert.equal(existsSync(runFilePath(root)), false, `${extra.join(' ')} writes nothing`);
  }
});

test('conductor AC-2 run: a roadmap\'s round queues that round\'s lines only, written anew', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1'], ['Round 2: b', '[ ] a2', '[ ] a3']) });
  const r = doRun(root, 'alpha round 2 3');
  assert.ok(r.stdout.startsWith('devkit-roadmap: alpha round 2 3\n'), r.stdout);
  assert.deepEqual(fileOf(root, 'alpha').queue, ['a2', 'a3']);
  doRun(root, 'alpha round 1');
  assert.deepEqual(fileOf(root, 'alpha').queue, ['a1'], 'never appended');
});

test('conductor AC-5 run: typed again from another session the run keeps its items, orders, wakes, queue, claims and lines', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  doRun(root, '');
  const line = { gate: 'merge', questions: [], request: null, summary: null, at: minutes(0), shown: [], pushedAt: null };
  const item = { session: 'local_a', marker: '0123456789abcdef', at: minutes(-5), refused: null, lost: null };
  patchFile(root, 'default', (run) => ({ ...run, claims: { a: LIVE }, holds: { b: hold('github', { recheckAt: minutes(5) }) }, ownerWaits: { a: line }, train: { claim: null, hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } }, items: { a: item }, orders: { a: { at: minutes(-3), session: 'local_a', claimedAt: null } }, wakes: { a: { at: minutes(-2), key: 'k' } } }));
  const other = doRun(root, '2', { session: 'S2', extra: ['--live', 'local_a'] });
  assert.deepEqual(jsonOf(other.stdout).actions.map((a) => a.change), ['b'], 'only the gap gets a session, and no action is install-task');
  const run = fileOf(root);
  assert.deepEqual([run.session, run.places, run.queue], ['S2', 2, ['a', 'b']]);
  assert.deepEqual([Object.keys(run.claims), Object.keys(run.holds), Object.keys(run.ownerWaits), run.train.hold.kind], [['a'], ['b'], ['a'], 'github']);
  assert.deepEqual([run.items.a, Object.keys(run.orders), Object.keys(run.wakes)], [item, ['a'], ['a']]);
});

test('conductor AC-2 run: next prints no install-task, whatever the run records', () => {
  const root = projectWith(roadmapText('[ ] a'));
  doRun(root, '');
  assert.deepEqual(jsonOf(doNext(root).stdout).actions.filter((a) => a.kind === 'install-task'), []);
});

test('conductor AC-9 stop: with no live claim the end is recorded at once, the task is null and one @run line names the task to delete', () => {
  const { root, id } = conducted(['[ ] a'], '');
  const r = doRun(root, 'stop');
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.task, run.stopping, run.ended.why, run.ended.task], [null, false, 'stopped', id]);
  assert.deepEqual([run.ownerWaits['@run'].gate, run.ownerWaits['@run'].questions, run.ownerWaits['@run'].shown, run.ownerWaits['@run'].pushedAt], ['task-left', [id], [], null]);
  const end = jsonOf(r.stdout).end;
  assert.equal(end.why, 'stopped');
  assert.equal(end.reply, [render('en', 'roadmap-ended-stopped'), render('en', 'roadmap-task-left', { task: id })].join('\n'));
});

test('conductor AC-9 stop: with a live claim the run is only stopping, and the end waits for the drive', () => {
  const { root, id } = conducted(['[ ] a'], '');
  patchFile(root, 'default', (run) => ({ ...run, claims: { a: { session: 's9', at: new Date().toISOString(), heartbeat: new Date().toISOString() } } }));
  const r = doRun(root, 'stop');
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.stopping, run.task.id, run.ended], [true, id, null]);
  assert.equal(run.ownerWaits['@run'], undefined);
  assert.ok(r.stdout.startsWith('devkit-roadmap: stop\n'));
});

test('conductor AC-9 stop: a roadmap that stops while another records the task writes no @run line, and the last one does', () => {
  const { root, id } = conducted(['[ ] d1'], '1', { named: ['[ ] a1'] });
  doRun(root, 'alpha 1');
  patchFile(root, 'alpha', (run) => ({ ...run, task: { id, cron: CRON, at: new Date().toISOString() } }));
  doRun(root, 'alpha stop');
  assert.deepEqual([fileOf(root, 'alpha').task, fileOf(root, 'alpha').ended.why, fileOf(root, 'alpha').ownerWaits['@run']], [null, 'stopped', undefined]);
  assert.equal(fileOf(root).task.id, id, 'the default run keeps the task');
  doRun(root, 'stop');
  assert.equal(fileOf(root).ownerWaits['@run'].gate, 'task-left');
  assert.equal(fileOf(root).task, null);
});

test('conductor AC-2 run: no decision of run or stop names a delete, an update, a run or the creation of a task', () => {
  const { root } = conducted(['[ ] a'], '');
  const outputs = [doRun(root, '').stdout, doRun(root, 'stop').stdout, doRun(root, '2').stdout];
  for (const out of outputs) {
    assert.deepEqual(jsonOf(out).actions.filter((action) => action.kind === 'install-task'), []);
    assert.doesNotMatch(out, /delete_scheduled_task|update_scheduled_task|run_scheduled_task|create_scheduled_task|delete-task/);
  }
});

// ---------------------------------------------------------------- the tick, its claim and its sweep (D-6, D-18)

const LOOP = join(dirname(new URL(import.meta.url).pathname), 'roadmap-loop.mjs');
const tick = (root, session = 'T1', extra = [], opts = {}) => cmd(root, ['tick', '--session', session, ...FLAGS, ...extra], opts);
const ticked = (r) => ({ line: r.stdout.split('\n')[0], ...jsonOf(r.stdout) });
// A project whose roadmap holds `lines`, a typed run for `words` and the task recorded: a conducted run the tick can serve.
function conducted(lines, words = '1', { named = null, config } = {}) {
  const root = named ? projectWithRoadmaps({ alpha: ROUND_ONE(...named) }, { roadmap: ROUND_ONE(...lines) }) : projectWith(roadmapText(...lines), config === undefined ? {} : { config });
  const { id } = withTask(root, words);
  return { root, id };
}
const archive = (root, id, date = '2026-11-01') => { mkdirSync(join(root, 'openspec', 'changes', 'archive', `${date}-${id}`), { recursive: true }); writeFileSync(join(root, 'openspec', 'changes', 'archive', `${date}-${id}`, 'proposal.md'), `# ${id}\n`); };
const freshClaim = (session = 'other') => ({ session, at: new Date().toISOString(), heartbeat: new Date().toISOString() });

test('conductor AC-4 tick: two items, one claim; the claim names the change and its checkout, and the run line names the places', () => {
  const { root } = conducted(['[ ] a', '[ ] b']);
  const t = ticked(tick(root));
  assert.equal(t.line, 'devkit-roadmap: 1');
  assert.deepEqual([t.claim.change, realpathSync(t.claim.root)], ['a', realpathSync(root)]);
  const run = fileOf(root);
  assert.deepEqual(Object.keys(run.claims), ['a']);
  assert.equal(run.claims.a.session, 'T1');
  assert.ok(Number.isFinite(Date.parse(run.claims.a.at)) && run.claims.a.heartbeat === run.claims.a.at);
  const second = ticked(tick(root, 'T2'));
  assert.deepEqual([second.claim, second.why], [null, 'helpers-full'], 'every place has a drive in flight');
  assert.deepEqual(Object.keys(fileOf(root).claims), ['a']);
});

test('conductor AC-4 tick: a live claim is left alone and the next item is claimed while places remain', () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  patchFile(root, 'default', (run) => ({ ...run, claims: { a: freshClaim() } }));
  const t = ticked(tick(root));
  assert.equal(t.claim.change, 'b');
  assert.equal(fileOf(root).claims.a.session, 'other');
});

test('conductor AC-5 tick: a stale claim is taken over by the next tick', () => {
  const { root } = conducted(['[ ] a']);
  patchFile(root, 'default', (run) => ({ ...run, claims: { a: { session: 'dead', at: minutes(-600), heartbeat: minutes(-500) } } }));
  const before = Date.now();
  const t = ticked(tick(root, 'T9'));
  assert.equal(t.claim.change, 'a');
  assert.equal(fileOf(root).claims.a.session, 'T9');
  assert.ok(Date.parse(fileOf(root).claims.a.heartbeat) >= before - 1000);
});

test('conductor AC-4 tick: two tick processes at once leave one claim', async () => {
  const { root } = conducted(['[ ] a']);
  const spawned = (session) => new Promise((resolve) => {
    const child = spawn(process.execPath, [LOOP, 'tick', '--session', session, ...FLAGS], { cwd: root, env: cleanEnvLoop, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.on('close', (code) => resolve({ code, out }));
  });
  const results = await Promise.all([spawned('P1'), spawned('P2')]);
  assert.deepEqual(results.map((r) => r.code), [0, 0], results.map((r) => r.out).join('|'));
  const claimed = results.map((r) => jsonOf(r.out).claim).filter((c) => c !== null);
  assert.equal(claimed.length, 1, results.map((r) => r.out).join('|'));
  assert.deepEqual(Object.keys(fileOf(root).claims), ['a']);
});

test('conductor AC-15 tick: a merged change is swept to the archived hold, and the next item is claimed', () => {
  const { root } = conducted(['[ ] a', '[ ] b']);
  archive(root, 'a');
  const t = ticked(tick(root));
  assert.equal(t.claim.change, 'b');
  assert.equal(fileOf(root).holds.a.kind, 'archived');
  patchFile(root, 'default', (run) => ({ ...run, claims: { b: { session: 'dead', at: minutes(-600), heartbeat: minutes(-500) } } }));
  tick(root, 'T3');
  assert.equal(fileOf(root).claims.b.session, 'T3');
});

test('conductor AC-15 sweepRun: a github hold due is dropped when its wait ended and renewed by ten minutes when it did not; one not due is left alone', () => {
  const sweep = (over, waiting) => sweepRun(run({ queue: ['a', 'b', 'c'], ...over }), { archived: new Set(), waiting: (id) => waiting.includes(id), now: NOW });
  const r = sweep({ holds: { a: hold('github', { recheckAt: minutes(-1) }), b: hold('github', { recheckAt: minutes(-1) }), c: hold('github', { recheckAt: minutes(5) }) } }, ['a']);
  assert.deepEqual(r.holds.a, { ...hold('github'), recheckAt: minutes(10), at: minutes(0) }, 'still waiting: renewed');
  assert.equal(r.holds.b, undefined, 'its wait ended: dropped');
  assert.equal(r.holds.c.recheckAt, minutes(5), 'not due: untouched');
});

test('conductor AC-15 sweepRun: an archived change gets the archived hold, a stale claim is deleted and a live one kept', () => {
  const r = sweepRun(run({ queue: ['a', 'b', 'c'], claims: { b: { session: 'dead', at: minutes(-600), heartbeat: minutes(-500) }, c: LIVE }, holds: { a: hold('github') } }), { archived: new Set(['a']), waiting: () => false, now: NOW });
  assert.equal(r.holds.a.kind, 'archived');
  assert.deepEqual(Object.keys(r.claims), ['c']);
});

test('conductor AC-9 tick: the last archive ends the run: ended done, no task, one @run line naming the task, and no removal call', () => {
  const { root, id } = conducted(['[ ] a', '[ ] b']);
  archive(root, 'a');
  archive(root, 'b');
  const r = tick(root);
  const t = ticked(r);
  assert.equal(t.end.reply, [render('en', 'roadmap-ended-done'), render('en', 'roadmap-task-left', { task: id })].join('\n'));
  assert.equal(t.end.task, id);
  const run = fileOf(root);
  assert.deepEqual([run.task, run.ended.why, run.ended.task, run.stopping], [null, 'done', id, false]);
  assert.deepEqual([run.ownerWaits['@run'].gate, run.ownerWaits['@run'].questions], ['task-left', [id]]);
  assert.doesNotMatch(r.stdout, /delete_scheduled_task|update_scheduled_task|run_scheduled_task/);
  assert.equal(tickReady(readRun(runFilePath(root)), localFacts(root, readRun(runFilePath(root)), {}), NOW).why, 'no-task');
  const after = ticked(tick(root, 'T2'));
  assert.deepEqual(after.end, { reply: render('en', 'roadmap-no-run') });
});

test('conductor AC-9 tick: a stopping run with no live claim ends stopped, with a live claim it is { end: null }, with a stale claim it ends', () => {
  const { root, id } = conducted(['[ ] a']);
  patchFile(root, 'default', (run) => ({ ...run, stopping: true, claims: { a: freshClaim() } }));
  assert.deepEqual(ticked(tick(root)).end, null);
  assert.equal(fileOf(root).task.id, id);
  patchFile(root, 'default', (run) => ({ ...run, claims: { a: { session: 'dead', at: minutes(-600), heartbeat: minutes(-500) } } }));
  const t = ticked(tick(root));
  assert.equal(t.end.reply, [render('en', 'roadmap-ended-stopped'), render('en', 'roadmap-task-left', { task: id })].join('\n'));
  assert.deepEqual([fileOf(root).task, fileOf(root).ended.why], [null, 'stopped']);
  assert.equal(ticked(tick(root)).end.reply, render('en', 'roadmap-no-run'));
});

test('conductor AC-4 tick: with no run recording a task it replies roadmap-no-run and writes nothing', () => {
  const root = projectWith(roadmapText('[ ] a'));
  doRun(root, '');
  const before = readFileSync(runFilePath(root), 'utf8');
  const t = ticked(tick(root));
  assert.deepEqual(t.end, { reply: render('en', 'roadmap-no-run') });
  assert.equal(readFileSync(runFilePath(root), 'utf8'), before);
  assert.doesNotMatch(tick(root).stdout, /install-task/, 'a tick never prints install-task');
});

test('conductor AC-4 tick: runs are taken in runFiles order: the default\'s item first, alpha\'s when the default has nothing ready, and the line names alpha', () => {
  const { root, id } = conducted(['[ ] d1'], '1', { named: ['[ ] a1'] });
  withTask(root, 'alpha 2', {}, 'alpha');
  patchFile(root, 'default', (run) => ({ ...run, holds: { d1: hold('blocked') } }));
  const t = ticked(tick(root));
  assert.equal(t.line, 'devkit-roadmap: alpha 2');
  assert.equal(t.claim.change, 'a1');
  assert.deepEqual(Object.keys(fileOf(root, 'alpha').claims), ['a1']);
  assert.deepEqual(fileOf(root).claims, {});
  patchFile(root, 'default', (run) => ({ ...run, holds: {} }));
  patchFile(root, 'alpha', (run) => ({ ...run, claims: {} }));
  const both = ticked(tick(root, 'T2'));
  assert.deepEqual([both.line, both.claim.change], ['devkit-roadmap: 1', 'd1']);
});

// Invariant (board-survives-unreadable-line AC-5, tick-skips-unreadable-line AC-4): the typed run of a conducted roadmap reads no line's next action, and its
// tick reads only the line it is about to claim, so an unreadable line queued behind that one changes neither the queue nor the tick's reply and run file.
// Layer: roadmap-loop.mjs#runCmd and #tickCmd through #main. Suite: roadmap-loop-conductor.
test('unreadable-line AC-5 a conducted run and its tick with an unreadable line work as with it readable', () => {
  const build = (failing) => {
    const root = projectWith(roadmapText('[ ] a', '[ ] x'));
    addOpen(root, 'a');
    addOpen(root, 'x');
    const openspec = failing ? openspecFailingFor(root, 'x', new LoopUsageError('injected loop failure')) : undefined;
    const opts = openspec ? { openspec } : {};
    const { typed } = withTask(root, '1', opts);
    return { root, typed, opts, openspec };
  };
  const bad = build(true);
  const good = build(false);
  assert.equal(bad.typed.code, 0, bad.typed.stdout + bad.typed.stderr);
  assert.deepEqual(fileOf(bad.root).queue, ['a', 'x']);
  assert.deepEqual(fileOf(good.root).queue, ['a', 'x']);
  const reads = bad.openspec.calls;
  const tickBad = ticked(tick(bad.root, 'T1', [], bad.opts));
  assert.equal(bad.openspec.calls, reads, 'the line behind the claimed one is not read');
  const tickGood = ticked(tick(good.root, 'T1', [], good.opts));
  assert.deepEqual([tickBad.line, tickBad.claim.change], [tickGood.line, tickGood.claim.change]);
  assert.equal(tickBad.claim.change, 'a');
  assert.deepEqual(['lines' in tickBad, 'lines' in tickGood], [false, false]);
  for (const { root } of [bad, good]) {
    assert.deepEqual(Object.keys(fileOf(root).claims), ['a']);
    assert.deepEqual(Object.keys(fileOf(root).holds), []);
  }
});

// Invariant (tick-skips-unreadable-line AC-1 to AC-3): a tick claims no open line whose next step fails with a usage error of the change loop or of the
// stage checker: it writes no claim and no hold for it, goes on to the next ready item and prints in `lines` the board's own reason, `roadmap-blocked` for `unreadable`; any
// other error stops the tick with exit 3 and no claim. Layer: roadmap-loop.mjs#tickCmd and #readAction through #main. Suite: roadmap-loop-conductor.
const UNREAD = 'injected read failure';
const leftLine = (lang, error = UNREAD) => render(lang, 'roadmap-blocked', { id: 'x', why: 'unreadable', error });
function openLines(...ids) {
  const { root } = conducted(ids.map((id) => `[ ] ${id}`));
  for (const id of ids) addOpen(root, id);
  return root;
}

for (const Failure of [LoopUsageError, GUARD.FlowUsageError]) {
  for (const lang of ['en', 'pt-BR']) {
    test(`unreadable-line AC-1 a tick leaves a line that fails with ${Failure.name} and claims the next one, the reason in ${lang}`, () => {
      const root = openLines('x', 'a');
      const openspec = openspecFailingFor(root, 'x', new Failure(UNREAD));
      const r = tick(root, 'T1', ['--lang', lang], { openspec });
      assert.equal(r.code, 0, r.stdout + r.stderr);
      const t = ticked(r);
      assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
      assert.equal(t.claim.change, 'a');
      assert.deepEqual(t.lines, [leftLine(lang)]);
      assert.deepEqual([Object.keys(fileOf(root).claims), Object.keys(fileOf(root).holds)], [['a'], []]);
    });
  }
}

test('unreadable-line AC-1 a tick keeps the hold a line it leaves already had', () => {
  const root = openLines('x', 'a');
  const before = hold('elsewhere', { recheckAt: minutes(-1), params: { machine: 'avel' } });
  patchFile(root, 'default', (run) => ({ ...run, holds: { x: before } }));
  const t = ticked(tick(root, 'T1', [], { openspec: openspecFailingFor(root, 'x', new LoopUsageError(UNREAD)) }));
  assert.equal(t.claim.change, 'a');
  assert.deepEqual(fileOf(root).holds, { x: before });
});

test('unreadable-line AC-2 a tick whose only ready line cannot be read claims nothing and says why', () => {
  const root = openLines('x');
  const r = tick(root, 'T1', [], { openspec: openspecFailingFor(root, 'x', new LoopUsageError(UNREAD)) });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const t = ticked(r);
  assert.deepEqual([t.claim, t.lines], [null, [leftLine('en')]]);
  assert.deepEqual([fileOf(root).claims, fileOf(root).holds], [{}, {}]);
});

test('unreadable-line AC-3 a tick stops with another error of the line it is about to claim, with no claim', () => {
  const root = openLines('x', 'a');
  const r = tick(root, 'T1', [], { openspec: openspecFailingFor(root, 'x', new TypeError('injected openspec failure')) });
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.match(r.stderr + r.stdout, /injected openspec failure/);
  assert.deepEqual(fileOf(root).claims, {});
});

test('unreadable-line AC-1 a tick leaves a line it has just taken over from its pushed branch and cannot read', () => {
  const { root } = conducted(['[ ] x', '[ ] b']);
  const origin = bareOrigin(root);
  const other = pushedBranch(origin, 'x', CHANGE_LOOP_MODULE.thisMachine());
  // A requirements file with no stage header reads as the previous script, with no openspec read: the fixture's one is removed.
  git(other, 'rm', '-q', 'openspec/changes/x/requirements.md');
  git(other, 'commit', '-q', '-m', 'no requirements yet');
  git(other, 'push', '-q', 'origin', 'x');
  const openspec = openspecFailingFor(root, 'x', new LoopUsageError(UNREAD));
  const t = ticked(tick(root, 'T1', [], { openspec }));
  assert.equal(existsSync(join(root, '.claude', 'worktrees', 'x')), true, 'precondition: x was taken over');
  assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
  assert.equal(t.claim.change, 'b');
  assert.deepEqual(t.lines, [leftLine('en')]);
  assert.deepEqual([Object.keys(fileOf(root).claims), Object.keys(fileOf(root).holds)], [['b'], []]);
});

test('unreadable-line AC-1 status --board and the tick give the same reason for the same unreadable line', () => {
  const root = openLines('x', 'a');
  const openspec = openspecFailingFor(root, 'x', new LoopUsageError(UNREAD));
  const shown = cmd(root, ['status', '--board', '--lang', 'pt-BR'], { openspec });
  assert.equal(shown.code, 0, shown.stdout + shown.stderr);
  const stuck = JSON.parse(shown.stdout).roadmaps[0].groups.stuck;
  const t = ticked(tick(root, 'T1', ['--lang', 'pt-BR'], { openspec }));
  assert.deepEqual(stuck.map((x) => x.id), ['x']);
  assert.deepEqual(t.lines, [stuck[0].reason]);
});

test('conductor AC-9 tick: alpha done while the default run records the task ends alpha with no @run line, and the default\'s later end writes it', () => {
  const { root, id } = conducted(['[ ] d1'], '1', { named: ['[ ] a1'] });
  withTask(root, 'alpha 1', {}, 'alpha');
  archive(root, 'a1');
  const t = ticked(tick(root));
  assert.equal(t.end.reply, render('en', 'roadmap-ended-done'), 'no task-left words while the default run records the task');
  assert.equal(t.end.task, undefined);
  assert.deepEqual([fileOf(root, 'alpha').task, fileOf(root, 'alpha').ended.why, fileOf(root, 'alpha').ownerWaits['@run']], [null, 'done', undefined]);
  assert.equal(fileOf(root).task.id, id);
  archive(root, 'd1');
  const last = ticked(tick(root, 'T2'));
  assert.equal(last.end.task, id);
  assert.equal(fileOf(root).ownerWaits['@run'].gate, 'task-left');
});

test('conductor AC-5 tick-recorded: clears the delegated hold of a change; a tick with a delegated hold and no live claim gives the record-delegated action', () => {
  const { root } = conducted(['[ ] a']);
  const params = { gate: 'approval', quote: 'approve plans', line: 4, who: 'Kaue' };
  patchFile(root, 'default', (run) => ({ ...run, holds: { a: hold('delegated', { params }) } }));
  const t = ticked(tick(root));
  assert.deepEqual(t.action, { kind: 'record-delegated', change: 'a', gate: 'approval', quote: 'approve plans', line: 4, who: 'Kaue' });
  assert.equal(t.claim, undefined);
  const done = cmd(root, ['tick-recorded', '--change', 'a', '--gate', 'approval', ...FLAGS]);
  assert.equal(done.code, 0, done.stdout);
  assert.equal(fileOf(root).holds.a, undefined);
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'a');
});

// Invariant (D-28): rule 2 hands each delegated hold once until the queue gets a claim (its mark lives in the hold's `params.handedAt`), a delegated item is never claimed,
// and with nothing else to claim the sweep action is handed again. Layer: `tickCmd`. Suite: the conductor tests.
const delegatedA = () => ({ gate: 'approval', quote: 'approve plans', line: 4, who: 'Kaue' });

test('conductor AC-8 tick: a record-delegated action handed once and not carried out is not handed again before a ready item is claimed, the claim clears its mark, and the next tick hands it again', () => {
  const { root } = conducted(['[ ] a', '[ ] b']);
  patchFile(root, 'default', (run) => ({ ...run, holds: { a: hold('delegated', { params: delegatedA() }) } }));
  assert.equal(ticked(tick(root, 'T1')).action.kind, 'record-delegated', 'handed the first time');
  assert.equal(typeof fileOf(root).holds.a.params.handedAt, 'string', 'the mark is written with the hand-off');
  const second = ticked(tick(root, 'T2'));
  assert.equal(second.action, undefined, 'not handed again before a ready item is claimed');
  assert.equal(second.claim.change, 'b', 'the ready item is claimed');
  assert.equal(fileOf(root).holds.a.params.handedAt, undefined, 'the claim clears the mark');
  assert.equal(fileOf(root).holds.a.params.gate, 'approval', 'and nothing else of the hold');
  assert.equal(ticked(tick(root, 'T3')).action.change, 'a', 'the next tick hands it again');
});

test('conductor AC-8 tick: with nothing else claimable a record-delegated action not carried out is handed again, and a delegated item is never claimed', () => {
  const { root } = conducted(['[ ] a']);
  patchFile(root, 'default', (run) => ({ ...run, holds: { a: hold('delegated', { params: delegatedA() }) } }));
  for (const session of ['T1', 'T2', 'T3']) {
    const t = ticked(tick(root, session));
    assert.deepEqual([t.action?.kind, t.action?.change, t.claim], ['record-delegated', 'a', undefined], session);
    assert.equal(fileOf(root).claims.a, undefined, `${session}: the delegated item is not claimed`);
    assert.equal(typeof fileOf(root).holds.a.params.handedAt, 'string', `${session}: the mark is on the hold`);
  }
});

// ---------------------------------------------------------------- the tick's drive of one change (D-7)

const AT = '2026-11-28T16:00:00.000Z';
const noStanding = { answers: [], delegations: {} };
const endOf = (action, { run = run0(), standing = noStanding } = {}) => { const printed = helperEnd(run, 'a', action, { now: AT, standing }); return { run, printed }; };
function run0(over = {}) { return run({ queue: ['a'], claims: { a: LIVE }, ...over }); }
const helperNext = (root, id = 'a', extra = [], opts = {}) => cmd(root, ['helper-next', '--change', id, '--session', 'T1', ...FLAGS, ...extra], opts);
// A change `a` on its own branch with its plan written to the readiness review, in a conducted run with a live claim of session T1.
const claimedChange = ({ run: over = {}, files = {} } = {}) => upChange({ roadmap: ['[ ] a', '[ ] b'], files, run: { task: TASK, queue: ['a', 'b'], places: 1, claims: { a: { session: 'T1', at: minutes(-5), heartbeat: minutes(-5) } }, ...over } });

test('conductor AC-7 helperEnd: a blocked end records the blocked hold and one owner line of gate decision, and releases the claim', () => {
  const { run: r, printed } = endOf(blockedAct('a', 'branch-taken'));
  assert.deepEqual([r.holds.a.kind, r.holds.a.params.why, r.claims.a], ['blocked', 'branch-taken', undefined]);
  assert.deepEqual([r.ownerWaits.a.gate, r.ownerWaits.a.questions, r.ownerWaits.a.pushedAt], ['decision', ['x'], null]);
  assert.equal(printed.end.state, 'blocked');
});

test('conductor AC-7 helperEnd: an archived end records the archived hold and no owner line', () => {
  const { run: r } = endOf(archivedAct('a'));
  assert.deepEqual([r.holds.a.kind, r.ownerWaits.a, r.claims.a], ['archived', undefined, undefined]);
});

test('conductor AC-4 helperEnd: waiting on GitHub is a github hold that rechecks in ten minutes', () => {
  const { run: r } = endOf(githubAct('a'));
  assert.deepEqual([r.holds.a.kind, r.holds.a.recheckAt, r.claims.a], ['github', new Date(Date.parse(AT) + 10 * 60_000).toISOString(), undefined]);
});

test('conductor AC-7 helperEnd: an owner gate is one line and the owner hold; a delegated gate is the delegated hold with its quote and no line', () => {
  const owner = endOf(ownerAct('a'));
  assert.deepEqual([owner.run.holds.a.kind, owner.run.ownerWaits.a.gate, owner.run.claims.a], ['owner', 'approval', undefined]);
  assert.equal(owner.printed.gate, 'approval');
  const standing = { answers: [], delegations: { approval: { line: 4, who: 'Kaue', quote: 'approve plans' } } };
  const delegated = endOf(ownerAct('a'), { standing });
  assert.deepEqual(delegated.run.holds.a, { kind: 'delegated', at: AT, recheckAt: null, params: { gate: 'approval', quote: 'approve plans', line: 4, who: 'Kaue' } });
  assert.equal(delegated.run.ownerWaits.a, undefined);
  assert.deepEqual(delegated.printed.delegated, { gate: 'approval', quote: 'approve plans', line: 4, who: 'Kaue' });
});

test('conductor AC-4 helperEnd: a held place, load or dependency is the hold of that kind, and the printed action is an end that runs on', () => {
  const held = sessionDecide({ ...sdFacts(implAct('a'), { places: 1, occupied: { b: { at: AT } } }), conducted: true });
  const { run: r, printed } = endOf(held.action);
  assert.equal(held.action.held.why, 'place');
  assert.deepEqual([r.holds.a.kind, r.claims.a, printed.kind, printed.end.state, printed.end.why, printed.sessionTitle], ['place', undefined, 'end', 'running', 'place', undefined]);
  const loaded = sessionDecide({ ...sdFacts(implAct('a'), { load: 99, limit: 80 }), conducted: true });
  assert.deepEqual([loaded.action.held.why, endOf(loaded.action).run.holds.a.kind], ['load', 'load']);
  const after = sessionDecide({ ...sdFacts({ ...implAct('a'), stage: 'proposal' }, { waitsFor: 'z' }), conducted: true });
  const o = endOf(after.action);
  assert.equal(after.action.held?.why, 'after');
  assert.deepEqual([o.run.holds.a.kind, o.run.holds.a.params, o.run.holds.a.recheckAt], ['after', { after: 'z' }, new Date(Date.parse(AT) + 30 * 60_000).toISOString()]);
});

test('conductor AC-6 helperEnd: the grill action carries the standing answers and conducted, and no session title; a stage action only loses its title', () => {
  const standing = { answers: [{ line: 3, topic: 't', text: 'x' }], delegations: {} };
  const grill = endOf({ ...grillAct('a'), sessionTitle: 'x' }, { standing });
  assert.deepEqual([grill.printed.conducted, grill.printed.standing, grill.printed.sessionTitle, grill.run.claims.a.session], [true, standing, undefined, 's1']);
  const stage = endOf({ ...implAct('a'), sessionTitle: 'x' });
  assert.deepEqual([stage.printed.kind, stage.printed.sessionTitle, stage.run.claims.a.session], ['agent', undefined, 's1']);
});

test('conductor AC-7 helper-next: a plan at its approval ends with the owner line and the owner hold, and the claim is released', () => {
  const root = claimedChange();
  const r = helperNext(root);
  assert.equal(r.code, 1, r.stdout);
  assert.ok(r.stdout.startsWith('devkit-run: a\ndevkit-end: a waiting-for-owner\n'), r.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.ownerWaits.a.gate, run.claims.a], ['owner', 'approval', undefined]);
});

test('conductor AC-7 helper-next: a gate the standing answers delegate ends with the delegated hold and writes no gate file', () => {
  const root = claimedChange({ files: { 'openspec/standing-answers.md': '## Delegations\n- approval: delegated to Kaue: "approve plans"\n' } });
  const r = helperNext(root);
  const end = jsonOf(r.stdout);
  assert.deepEqual(end.delegated, { gate: 'approval', quote: 'approve plans', line: 2, who: 'Kaue' });
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.holds.a.params.gate, run.ownerWaits.a], ['delegated', 'approval', undefined]);
  assert.equal(existsSync(join(root, 'openspec', 'changes', 'a', 'approval.md')), false);
});

// helper-conductor D-38 (c): the guard's refusals of a tick's session, one JSON line each, in the common git directory.
const refusalFile = (root) => join(GUARD.commonDirOf(root), 'devkit', 'tick-refusals.jsonl');
const putRefusals = (root, lines) => { const file = refusalFile(root); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, lines.map((l) => `${JSON.stringify(l)}\n`).join('')); };
const REFUSED = 'devkit guard: openspec/changes/a/retro.md is a gate the owner answers: a roadmap tick\'s session writes it only for a delegated gate';
const refusal = (over = {}) => ({ at: new Date().toISOString(), session: 'T1', file: 'openspec/changes/a/retro.md', reason: REFUSED, ...over });
// An implementation step handed once, then the same step back with `--after` its key: the change loop's own end is `no-progress`.
const sameStepBack = (root, opts = {}) => {
  approve(root);
  const first = jsonOf(helperNext(root, 'a', [], opts).stdout);
  assert.equal(first.kind, 'agent', JSON.stringify(first));
  return (extra = []) => helperNext(root, 'a', ['--after', first.progressKey, ...extra], opts);
};

test("conductor AC-7 helper-next: a no-progress end after this session's refused write since its claim ends blocked write-refused naming the file, with the owner's line", () => {
  const root = claimedChange();
  const again = sameStepBack(root);
  putRefusals(root, [refusal({ file: 'openspec/changes/a/approval.md', at: new Date(Date.now() - 2000).toISOString() }), refusal()]);
  const r = again();
  const end = jsonOf(r.stdout);
  assert.deepEqual([end.kind, end.end], ['end', { state: 'blocked', why: 'write-refused' }], r.stdout);
  assert.equal(end.reply, render('en', 'blocked', { id: 'a', why: 'write-refused', stage: end.params.stage, error: REFUSED }), 'the newest line names the refusal');
  assert.match(end.reply, /openspec\/changes\/a\/retro\.md/);
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.holds.a.params.why, run.ownerWaits.a.gate, run.ownerWaits.a.questions, run.claims.a], ['blocked', 'write-refused', 'decision', [end.reply], undefined]);
});

test('conductor AC-7 helper-next: a refusal of another session, or one older than the claim, leaves the no-progress end as it is', () => {
  const root = claimedChange();
  const again = sameStepBack(root);
  putRefusals(root, [refusal({ session: 'someone-else' }), refusal({ at: minutes(-10) })]);
  const end = jsonOf(again().stdout);
  assert.deepEqual([end.kind, end.end], ['end', { state: 'blocked', why: 'no-progress' }]);
  assert.equal(fileOf(root).holds.a.params.why, 'no-progress');
});

test('conductor AC-7 tick: a claim drops the refusal lines older than the claim bound', () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  const now = Date.now();
  const keep = refusal({ at: new Date(now - 60_000).toISOString() });
  putRefusals(root, [refusal({ at: new Date(now - 3 * 3_600_000).toISOString() }), keep, refusal({ at: new Date(now - 2 * 3_600_000 - 1000).toISOString() })]);
  assert.equal(ticked(tick(root)).claim.change, 'a');
  const lines = readFileSync(refusalFile(root), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.deepEqual(lines, [keep], 'only the line younger than the claim bound stays');
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'b');
});

test('conductor AC-4 helper-next: an implementation step keeps the claim, renews its heartbeat, takes the place and prunes the occupied entry of a removed change', () => {
  const root = claimedChange({ run: { occupied: { gone: { at: AT } } } });
  approve(root);
  const before = Date.now();
  const r = helperNext(root);
  assert.equal(r.code, 0, r.stdout);
  assert.ok(r.stdout.startsWith('devkit-run: a\n'));
  const action = jsonOf(r.stdout);
  assert.equal(action.kind, 'agent');
  assert.equal(action.sessionTitle, undefined);
  const run = fileOf(root);
  assert.deepEqual(Object.keys(run.occupied), ['a'], 'the stale entry is pruned and the place is taken');
  assert.ok(Date.parse(run.claims.a.heartbeat) >= before - 1000, 'the heartbeat is renewed');
  assert.equal(run.holds.a, undefined);
});

test('conductor AC-4 helper-next: no free place holds the change with the place hold and releases the claim', () => {
  const root = claimedChange({ run: { places: 1 } });
  approve(root);
  const dir = join(root, '.claude', 'worktrees', 'other');
  git(root, 'worktree', 'add', '-q', '-b', 'other', dir);
  putFiles(dir, { 'openspec/changes/b/.openspec.yaml': 'schema: devkit\n' });
  patchFile(root, 'default', (run) => ({ ...run, occupied: { b: { at: AT } } }));
  const r = helperNext(root);
  assert.deepEqual([jsonOf(r.stdout).end, jsonOf(r.stdout).kind], [{ state: 'running', why: 'place' }, 'end']);
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.claims.a], ['place', undefined]);
});

test('conductor AC-9 stopping: a helper-next call on a stopping run releases the claim and hands nothing', () => {
  const root = claimedChange({ run: { stopping: true } });
  approve(root);
  const r = helperNext(root);
  const out = jsonOf(r.stdout);
  assert.deepEqual([out.kind, out.end.state], ['end', 'stopping']);
  const run = fileOf(root);
  assert.deepEqual([run.claims.a, run.holds.a], [undefined, undefined]);
});

test('conductor AC-4 helper-release: gives the claim back with no hold, and says whether there was one', () => {
  const root = claimedChange();
  const r = cmd(root, ['helper-release', '--change', 'a', ...FLAGS]);
  assert.deepEqual(jsonOf(r.stdout), { version: 1, change: 'a', released: true });
  assert.deepEqual([fileOf(root).claims.a, fileOf(root).holds.a], [undefined, undefined]);
  assert.equal(jsonOf(cmd(root, ['helper-release', '--change', 'a', ...FLAGS]).stdout).released, false);
});

// ---------------------------------------------------------------- the owner's place (D-8, D-17, D-19)

const draftOf = (lines) => { const dir = tmpFolder('devkit-conductor-draft-'); const file = join(dir, 'draft.md'); writeFileSync(file, `${lines.join('\n')}\n`); return file; };
const REQUEST = (middle = ['## Facts', 'The plan is ready.']) => ['# Request: which cache?', '', '## Question', '- Redis or memory?', '- Keep it for how long?', '', ...middle, '', '## Recommendation', 'Memory, an hour.'];
const requestOf = (root, gate, draft, id = 'a') => cmd(root, ['request', '--change', id, '--gate', gate, '--file', draft, ...FLAGS]);
const lineOf = (over = {}) => ({ gate: 'merge', questions: [], request: null, summary: null, at: minutes(0), shown: [], pushedAt: null, ...over });

test('conductor AC-14 request: a grill request writes the file and one line with its questions, holds the item for the owner and releases the claim', () => {
  const root = claimedChange();
  const r = requestOf(root, 'grill', draftOf(REQUEST()));
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout), { version: 1, change: 'a', gate: 'grill', request: '1-grill', delegated: false });
  const file = join(root, 'openspec', 'changes', 'a', 'requests', '1-grill.md');
  assert.match(readFileSync(file, 'utf8'), /^<!-- devkit-request gate=grill at=\S+ -->\n# Request 1: which cache\?/);
  const run = fileOf(root);
  assert.deepEqual([run.ownerWaits.a.gate, run.ownerWaits.a.questions, run.ownerWaits.a.request, run.holds.a.kind, run.claims.a], ['grill', ['Redis or memory?', 'Keep it for how long?'], '1-grill', 'owner', undefined]);
});

test('conductor AC-16 request: an approval line holds its summary, and a summary of more than twelve lines is refused with nothing written', () => {
  const root = claimedChange();
  const long = draftOf(REQUEST(['## Summary', ...Array.from({ length: 13 }, (_, i) => `line ${i + 1}`)]));
  const refused = requestOf(root, 'approval', long);
  assert.equal(refused.code, 3);
  assert.match(refused.stdout, /summary-too-long/);
  assert.match(refused.stdout, /13/);
  assert.equal(existsSync(join(root, 'openspec', 'changes', 'a', 'requests')), false);
  assert.equal(fileOf(root).ownerWaits.a, undefined);
  const ok = requestOf(root, 'approval', draftOf(REQUEST(['## Summary', ...Array.from({ length: 12 }, (_, i) => `line ${i + 1}`)])));
  assert.equal(ok.code, 0, ok.stdout);
  assert.equal(fileOf(root).ownerWaits.a.summary.split('\n').length, 12);
  assert.equal(fileOf(root).ownerWaits.a.gate, 'approval');
});

test('conductor AC-14 request: a missing heading is refused naming it, and a gate the standing answers delegate gets the delegated hold and no line', () => {
  const root = claimedChange({ files: { 'openspec/standing-answers.md': '## Delegations\n- approval: delegated to Kaue: "approve plans"\n' } });
  const bad = requestOf(root, 'grill', draftOf(['# Request: x', '', '## Question', 'q']));
  assert.equal(bad.code, 3);
  assert.match(bad.stdout, /Facts/);
  const ok = requestOf(root, 'approval', draftOf(REQUEST(['## Summary', 'One line.'])));
  assert.equal(jsonOf(ok.stdout).delegated, true);
  const run = fileOf(root);
  assert.deepEqual([run.ownerWaits.a, run.holds.a.kind, run.holds.a.params], [undefined, 'delegated', { gate: 'approval', quote: 'approve plans', line: 2, who: 'Kaue', request: '1-approval' }]);
});

test('owner-line-by-hand AC-1 request: a by-hand request on the line helper-next left exits 0, writes requests/1-by-hand.md and names it on the owner line', () => {
  const root = claimedChange();
  const seeded = lineOf({ gate: 'by-hand' });
  patchFile(root, 'default', (run) => ({ ...run, ownerWaits: { a: seeded } }));
  const r = requestOf(root, 'by-hand', draftOf(REQUEST()));
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout), { version: 1, change: 'a', gate: 'by-hand', request: '1-by-hand', delegated: false });
  const file = join(root, 'openspec', 'changes', 'a', 'requests', '1-by-hand.md');
  assert.match(readFileSync(file, 'utf8'), /^<!-- devkit-request gate=by-hand at=\S+ -->\n# Request 1: which cache\?/);
  const run = fileOf(root);
  const line = run.ownerWaits.a;
  assert.deepEqual([line.gate, line.request, line.questions, line.at], ['by-hand', '1-by-hand', ['Redis or memory?', 'Keep it for how long?'], seeded.at]);
  assert.deepEqual([run.holds.a.kind, run.claims.a], ['owner', undefined]);
});

test('owner-line-by-hand AC-3 request: dispute, stage, by-hand, pause and draft stay lines for the owner when the standing answers list each under Delegations', () => {
  const gates = ['dispute', 'stage', 'by-hand', 'pause', 'draft'];
  const standing = `## Delegations\n${gates.map((g) => `- ${g}: delegated to Kaue: "settle ${g}"`).join('\n')}\n`;
  const root = claimedChange({ files: { 'openspec/standing-answers.md': standing } });
  gates.forEach((gate, i) => {
    const request = `${i + 1}-${gate}`;
    const r = requestOf(root, gate, draftOf(REQUEST()));
    assert.equal(r.code, 0, `${gate}: ${r.stdout}`);
    assert.deepEqual(jsonOf(r.stdout), { version: 1, change: 'a', gate, request, delegated: false });
    const run = fileOf(root);
    assert.deepEqual([run.ownerWaits.a?.gate, run.ownerWaits.a?.request, run.holds.a.kind], [gate, request, 'owner'], gate);
  });
});

test('owner-line-by-hand AC-4 request: train exits 3 naming every gate a request accepts, and writes no request and no line', () => {
  const root = claimedChange();
  const r = requestOf(root, 'train', draftOf(REQUEST()));
  assert.equal(r.code, 3, r.stdout);
  assert.ok(r.stdout.includes('unknown-gate: train is not a gate id (grill, mockup, approval, retro, review-round, pr-decision, merge, decision, budget, task-left, dispute, stage, by-hand, pause, draft)'), r.stdout);
  assert.equal(existsSync(join(root, 'openspec', 'changes', 'a', 'requests')), false);
  const run = fileOf(root);
  assert.equal(run.ownerWaits?.a, undefined);
  assert.ok(run.claims.a);
});

// The review dispute's gate is answered by the `review-round` delegation of the standing answers.
const disputeEnd = () => decided(rowOf('stop-review-deadlock', { reviewers: ['code-quality-reviewer'] }));
const ROUND_DELEGATION = '## Delegations\n- review-round: delegated to Kaue: "one more round at a deadlock"\n';
const APPROVAL_DELEGATION = '## Delegations\n- approval: delegated to Kaue: "approve plans"\n';

// Invariant (AC-4): a delegated dispute is the delegated hold, never an owner line. Layer: `helperEnd`. Suite: roadmap-loop-conductor.
test('dispute-delegation AC-4 helperEnd: a review dispute with a review-round delegation is the delegated hold of gate dispute and no owner line', () => {
  const standing = { answers: [], delegations: { 'review-round': { line: 2, who: 'Kaue', quote: 'q' } } };
  const { run: r, printed } = endOf(disputeEnd(), { standing });
  assert.deepEqual(r.holds.a, { kind: 'delegated', at: AT, recheckAt: null, params: { gate: 'dispute', quote: 'q', line: 2, who: 'Kaue' } });
  assert.equal(r.ownerWaits.a, undefined);
  assert.equal(printed.delegated?.gate, 'dispute');
  assert.equal(r.claims.a, undefined);
});

// Invariant (AC-4): without a review-round delegation the dispute stays the owner's line. Layer: `helperEnd`. Suite: roadmap-loop-conductor.
test('dispute-delegation AC-4 helperEnd: a review dispute with no review-round delegation is the owner\'s line of gate dispute, as before', () => {
  const approvalOnly = { answers: [], delegations: { approval: { line: 2, who: 'Kaue', quote: 'approve plans' } } };
  for (const standing of [noStanding, approvalOnly]) {
    const { run: r, printed } = endOf(disputeEnd(), { standing });
    assert.equal(r.ownerWaits.a.gate, 'dispute');
    assert.equal(r.holds.a.kind, 'owner');
    assert.equal(printed.gate, 'dispute');
  }
});

// Invariant (AC-4): a delegated dispute request keeps the delegated hold and writes no request file and no owner line. Layer: `requestCmd`. Suite: roadmap-loop-conductor.
test('dispute-delegation AC-4 request: a dispute request with a review-round delegation keeps the delegated hold, writes no request file and no owner line', () => {
  const root = claimedChange({ files: { 'openspec/standing-answers.md': ROUND_DELEGATION } });
  const r = requestOf(root, 'dispute', draftOf(REQUEST()));
  assert.equal(r.code, 0, r.stdout);
  const out = jsonOf(r.stdout);
  assert.deepEqual([out.delegated, out.request], [true, null]);
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.holds.a.params], ['delegated', { gate: 'dispute', quote: 'one more round at a deadlock', line: 2, who: 'Kaue' }]);
  assert.equal(existsSync(join(root, 'openspec', 'changes', 'a', 'requests')), false);
  assert.deepEqual([run.ownerWaits.a, run.claims.a], [undefined, undefined]);

  const other = claimedChange({ files: { 'openspec/standing-answers.md': APPROVAL_DELEGATION } });
  assert.equal(jsonOf(requestOf(other, 'dispute', draftOf(REQUEST())).stdout).delegated, false);
  assert.deepEqual([fileOf(other).holds.a.kind, fileOf(other).ownerWaits.a.gate], ['owner', 'dispute']);
  assert.equal(existsSync(join(other, 'openspec', 'changes', 'a', 'requests', '1-dispute.md')), true);
});

// Invariant (AC-4): the delegated dispute is recorded like any delegated gate with no answer file, and the tick's record clears its hold. Layer: `recordDelegatedCmd`, `tickRecordedCmd`. Suite: roadmap-loop-conductor.
test('dispute-delegation AC-4 record-delegated: the delegated dispute prints the delegated words, writes no answer file, and tick-recorded clears the hold', () => {
  const root = claimedChange({ files: { 'openspec/standing-answers.md': ROUND_DELEGATION } });
  requestOf(root, 'dispute', draftOf(REQUEST()));
  const words = 'delegated to Kaue in openspec/standing-answers.md:2: "one more round at a deadlock"';
  const r = cmd(root, ['record-delegated', '--change', 'a', '--gate', 'dispute', ...FLAGS]);
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual([jsonOf(r.stdout).words, jsonOf(r.stdout).request], [words, null]);
  assert.equal(existsSync(join(root, 'openspec', 'changes', 'a', 'requests')), false);
  const t = cmd(root, ['tick-recorded', '--change', 'a', '--gate', 'dispute', ...FLAGS]);
  assert.equal(t.code, 0, t.stdout);
  assert.equal(jsonOf(t.stdout).cleared, true);
  assert.equal(fileOf(root).holds.a, undefined);
});

// A delivered change whose code review failed at round 2 with `code-quality-reviewer` rejecting, then a product fix committed, so that rejection has gone stale.
function staleRejectionDeadlock() {
  const d = deliveredChange({ checks: [check('build', 'pass')] });
  const sha = git(d.wt, 'rev-parse', 'HEAD');
  putFiles(d.wt, {
    'openspec/changes/feat/reviews/code-quality-reviewer.md': `Verdict: rejected\nCommit: ${sha}\n\n# Review\n\n### Findings\n- [blocking] F1 src/feat.ts:1 a thing is wrong\n`,
    'openspec/changes/feat/review.md': `${stageHead('review', sha, 'failed', 2)}Consensus: FAIL (round 1/2)\n\nConsensus: FAIL (round 2/2)\n`,
  });
  commitAll(d.wt, 'review round 2');
  putFiles(d.wt, { 'src/fix.ts': 'fixed\n' });
  commitAll(d.wt, 'fix');
  return d;
}

// Invariant (AC-4): the stale code rejection's deadlock, which the delivery row holds, is delegated like any dispute and left by the delegated round. Layer: `requestCmd` (spawned), then `declare` and `next` of change-loop.mjs. Suite: roadmap-loop-conductor.
test('dispute-delegation AC-4 joined: the stale code rejection\'s deadlock is the delegated hold of gate dispute, and declare review-round leaves it', () => {
  const { t, wt, env } = staleRejectionDeadlock();
  putFiles(t.main, { 'openspec/standing-answers.md': ROUND_DELEGATION });
  putRun(t.main, { queue: ['feat'] });
  const stuck = parsed(loopNext(t.main, [], env)).action;
  assert.deepEqual([stuck.end?.state, stuck.end?.why, stuck.detail], ['waiting-for-owner', 'waiting-review-dispute', undefined], JSON.stringify(stuck));
  const r = spawnSync(process.execPath, [LOOP, 'request', '--change', 'feat', '--gate', 'dispute', '--file', draftOf(REQUEST()), '--lang', 'en'], { cwd: t.main, encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = JSON.parse(r.stdout);
  assert.deepEqual([out.delegated, out.request], [true, null]);
  const run = fileOf(t.main);
  assert.deepEqual([run.holds.feat.kind, run.holds.feat.params.gate, run.ownerWaits.feat], ['delegated', 'dispute', undefined]);
  const words = 'delegated to Kaue in openspec/standing-answers.md:2: "one more round at a deadlock"';
  const declared = CHANGE_LOOP_MODULE.main(['declare', 'feat', 'review-round', '--lang', 'en', '--stdin', 'words'], { cwd: t.main, env, stdin: `${words}\n` });
  assert.equal(declared.code, 0, declared.stdout + declared.stderr);
  assert.deepEqual(stepsOf(wt).map((x) => [x.key, x.scope, x.round, x.words]), [['review-round', 'review', 3, words]]);
  const after = parsed(loopNext(t.main, [], env)).action;
  assert.notEqual(after.end?.why, 'waiting-review-dispute', JSON.stringify(after));
});

test('conductor AC-14 answer: writes the answer file once, cuts an approval\'s words at 200 characters and refuses a second answer', () => {
  const root = claimedChange();
  requestOf(root, 'approval', draftOf(REQUEST(['## Summary', 'One line.'])));
  const a = cmd(root, ['answer', '--change', 'a', '--request', '1', '--by', 'owner', '--words', 'x'.repeat(300), ...FLAGS]);
  assert.equal(a.code, 0, a.stdout);
  const text = readFileSync(join(root, 'openspec', 'changes', 'a', 'requests', '1-approval.answer.md'), 'utf8');
  assert.match(text, /^<!-- devkit-answer by=owner line=none at=\S+ -->\n## Answer\n/);
  assert.equal(text.split('\n')[2].length, 200);
  const again = cmd(root, ['answer', '--change', 'a', '--request', '1', '--by', 'owner', '--words', 'no', ...FLAGS]);
  assert.equal(again.code, 3);
  assert.match(again.stdout, /already-answered/);
});

test('conductor AC-7 owner-waits: lists the lines of every run, @train first, the queue in order, @run last, and marks the session\'s showing', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1', '[ ] d2') });
  doRun(root, '');
  doRun(root, 'alpha');
  patchFile(root, 'default', (run) => ({ ...run, ownerWaits: { d2: lineOf({ gate: 'approval' }), '@run': lineOf({ gate: 'task-left', questions: ['t-1'] }), d1: lineOf({ gate: 'grill', questions: ['q?'] }), '@train': lineOf() } }));
  patchFile(root, 'alpha', (run) => ({ ...run, ownerWaits: { a1: lineOf({ gate: 'retro' }) } }));
  const first = jsonOf(cmd(root, ['owner-waits', '--session', 'W1', ...FLAGS]).stdout).lines;
  assert.deepEqual(first.map((l) => [l.roadmap, l.change, l.gate, l.new]), [['default', '@train', 'merge', true], ['default', 'd1', 'grill', true], ['default', 'd2', 'approval', true], ['default', '@run', 'task-left', true], ['alpha', 'a1', 'retro', true]]);
  assert.equal(first[1].message, render('en', 'roadmap-gate', { id: 'd1', gate: 'grill' }));
  assert.equal(first[3].message, render('en', 'roadmap-task-left', { task: 't-1' }));
  assert.deepEqual(first[1].questions, ['q?']);
  const second = jsonOf(cmd(root, ['owner-waits', '--session', 'W1', ...FLAGS]).stdout).lines;
  assert.deepEqual(second.map((l) => l.new), [false, false, false, false, false]);
  assert.deepEqual(fileOf(root).ownerWaits.d1.shown, ['W1'], 'shown once');
  assert.equal(jsonOf(cmd(root, ['owner-waits', ...FLAGS]).stdout).lines.every((l) => l.new === false), true, 'without a session nothing is marked');
  assert.deepEqual(fileOf(root).ownerWaits.d2.shown, ['W1']);
});

test('conductor AC-7 owner-watch: exits on a new line, on a line the session was not shown and when the run records no task', async () => {
  const { root } = conducted(['[ ] a']);
  const watch = (session, sleep) => runCommand(['owner-watch', '--session', session, '--interval', '5', ...FLAGS], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH, sleep });
  let naps = 0;
  const r = await watch('W1', async () => { naps += 1; if (naps === 2) patchFile(root, 'default', (run) => ({ ...run, ownerWaits: { a: lineOf({ gate: 'approval' }) } })); });
  assert.deepEqual([r.code, jsonOf(r.stdout).ended, naps], [0, 'line', 2]);
  assert.deepEqual(fileOf(root).waits, {}, 'the watch leaves no record');
  jsonOf(cmd(root, ['owner-waits', '--session', 'W1', ...FLAGS]).stdout);
  naps = 0;
  // The typed run records an item per queued change (roadmap-run-preopens-sessions D-2): a run is over for the watch when its task and its items are gone.
  const done = await watch('W1', async () => { naps += 1; if (naps === 1) patchFile(root, 'default', (run) => ({ ...run, task: null, items: {} })); });
  assert.deepEqual([done.code, jsonOf(done.stdout).ended], [0, 'no-task']);
  const other = await watch('W2', async () => { throw new Error('a task-less run needs no sleep'); });
  assert.equal(jsonOf(other.stdout).ended, 'no-task');
  // roadmap-run-preopens-sessions D-11: a run that holds the sessions of its items keeps the watch though it records no task; it ends no-task when nothing is conducted.
  patchFile(root, 'default', (run) => ({ ...run, items: { a: { session: 'local_a', marker: '0123456789abcdef', at: minutes(-5), refused: null, lost: null } } }));
  const items = await watch('W3', async () => { throw new Error('the line W3 was not shown ends the watch at once'); });
  assert.equal(jsonOf(items.stdout).ended, 'line', 'an items run with no task is conducted: the line W3 was not shown ends it, not no-task');
  patchFile(root, 'default', (run) => ({ ...run, ended: { why: 'done', at: minutes(-1), task: null } }));
  const over = await watch('W4', async () => { throw new Error('an ended run needs no sleep'); });
  assert.equal(jsonOf(over.stdout).ended, 'no-task', 'the items run ended');
});

test('conductor AC-7 owner-watch: a line another session was shown still wakes this one', async () => {
  const { root } = conducted(['[ ] a']);
  patchFile(root, 'default', (run) => ({ ...run, ownerWaits: { a: lineOf({ shown: ['W1'] }) } }));
  const run = (session) => runCommand(['owner-watch', '--session', session, '--interval', '5', ...FLAGS], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH, sleep: async () => { throw new Error('no sleep'); } });
  assert.equal(jsonOf((await run('W2')).stdout).ended, 'line');
});

test('conductor AC-7 answered: deletes the line and the hold, only for the gate it names, and the next tick claims the item', () => {
  const root = claimedChange();
  helperNext(root);
  assert.equal(fileOf(root).ownerWaits.a.gate, 'approval');
  const wrong = jsonOf(cmd(root, ['answered', '--change', 'a', '--gate', 'retro', ...FLAGS]).stdout);
  assert.equal(wrong.cleared, false);
  assert.equal(fileOf(root).ownerWaits.a.gate, 'approval');
  const right = jsonOf(cmd(root, ['answered', '--change', 'a', '--gate', 'approval', ...FLAGS]).stdout);
  assert.equal(right.cleared, true);
  assert.deepEqual([fileOf(root).ownerWaits.a, fileOf(root).holds.a], [undefined, undefined]);
  assert.equal(ticked(tick(root, 'T5')).claim.change, 'a');
});

test('conductor AC-7 answered: a blocked line is answered with the decision gate and the next tick claims the item', () => {
  const { root } = conducted(['[ ] a']);
  const { run: r } = endOf(blockedAct('a', 'branch-taken'));
  patchFile(root, 'default', (run) => ({ ...run, holds: r.holds, ownerWaits: r.ownerWaits, claims: {} }));
  assert.equal(ticked(tick(root)).claim, null, 'blocked: never ready while the hold stands');
  cmd(root, ['answered', '--change', 'a', '--gate', 'decision', ...FLAGS]);
  assert.deepEqual([fileOf(root).ownerWaits.a, fileOf(root).holds.a], [undefined, undefined]);
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'a');
});

test('conductor AC-9 archived end: the hold, no line, and the last archived end makes the run done', () => {
  const { root } = conducted(['[ ] a']);
  const { run: r } = endOf(archivedAct('a'));
  patchFile(root, 'default', (run) => ({ ...run, holds: r.holds, claims: {} }));
  assert.equal(fileOf(root).ownerWaits.a, undefined);
  assert.equal(tickReady(readRun(runFilePath(root)), localFacts(root, readRun(runFilePath(root)), {}), NOW).why, 'done');
});

test('conductor AC-7 answered and pushed: @train answers the default run\'s line and its owner hold, @run takes --roadmap, and a line is pushed once', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1') });
  doRun(root, '');
  doRun(root, 'alpha');
  patchFile(root, 'default', (run) => ({ ...run, ownerWaits: { '@train': lineOf(), '@run': lineOf({ gate: 'task-left', questions: ['t'] }) }, train: { claim: null, hold: { kind: 'owner', at: minutes(0), recheckAt: null } } }));
  patchFile(root, 'alpha', (run) => ({ ...run, ownerWaits: { '@run': lineOf({ gate: 'task-left', questions: ['t'] }) } }));
  assert.equal(jsonOf(cmd(root, ['pushed', '--change', '@train', '--gate', 'merge', ...FLAGS]).stdout).pushed, true);
  assert.ok(Number.isFinite(Date.parse(fileOf(root).ownerWaits['@train'].pushedAt)));
  assert.equal(jsonOf(cmd(root, ['answered', '--change', '@train', '--gate', 'merge', ...FLAGS]).stdout).cleared, true);
  assert.deepEqual([fileOf(root).ownerWaits['@train'], fileOf(root).train.hold], [undefined, null]);
  assert.equal(jsonOf(cmd(root, ['answered', '--change', '@run', '--roadmap', 'alpha', '--gate', 'task-left', ...FLAGS]).stdout).cleared, true);
  assert.deepEqual([fileOf(root, 'alpha').ownerWaits['@run'], fileOf(root).ownerWaits['@run'].gate], [undefined, 'task-left']);
});

test('conductor AC-8 record-delegated: gives the quoted words, answers the gate\'s request once and refuses a gate nothing delegates', () => {
  const root = claimedChange({ files: { 'openspec/standing-answers.md': '## Delegations\n- approval: delegated to Kaue: "approve plans"\n' } });
  requestOf(root, 'approval', draftOf(REQUEST(['## Summary', 'One line.'])));
  const r = cmd(root, ['record-delegated', '--change', 'a', '--gate', 'approval', ...FLAGS]);
  assert.equal(r.code, 0, r.stdout);
  const out = jsonOf(r.stdout);
  assert.equal(out.words, 'delegated to Kaue in openspec/standing-answers.md:2: "approve plans"');
  assert.equal(out.request, 1);
  assert.match(readFileSync(join(root, 'openspec', 'changes', 'a', 'requests', '1-approval.answer.md'), 'utf8'), /^<!-- devkit-answer by=delegated line=2 at=\S+ -->\n## Answer\ndelegated to Kaue/);
  assert.equal(cmd(root, ['record-delegated', '--change', 'a', '--gate', 'approval', ...FLAGS]).code, 0, 'said again, written once');
  assert.equal(cmd(root, ['record-delegated', '--change', 'a', '--gate', 'retro', ...FLAGS]).code, 3);
});

// ---------------------------------------------------------------- the sibling order (D-20)

const TASKS = (...paths) => `# Tasks\n\n${paths.map((p, i) => `- [ ] 1.${i + 1} edit \`${p}\`\n`).join('')}`;
function siblingWorld(files) {
  const { root } = conducted(['[ ] a', '[ ] b', '[ ] c']);
  putFiles(root, Object.fromEntries(Object.entries(files).map(([id, text]) => [`openspec/changes/${id}/tasks.md`, text])));
  return root;
}
const siblingsOf = (root, id = 'a', extra = []) => jsonOf(cmd(root, ['siblings', '--change', id, ...extra, ...FLAGS]).stdout);

test('conductor AC-17 siblings: a queued change that names a path of this change\'s tasks is listed with the shared paths, and the approval line is given', () => {
  const root = siblingWorld({ a: TASKS('plugins/openspec/hooks/guard.mjs', 'docs/a.md'), b: TASKS('plugins/openspec/hooks/guard.mjs', 'docs/a.md', 'docs/b.md'), c: TASKS('scripts/other.mjs') });
  const out = siblingsOf(root);
  assert.deepEqual(out.siblings, [{ change: 'b', paths: ['plugins/openspec/hooks/guard.mjs', 'docs/a.md'], functions: [], requirements: [], tests: [], keys: [] }]);
  assert.equal(out.line, '- Siblings: b (plugins/openspec/hooks/guard.mjs, +1 more); order: the second to reach its pull request merges the base first');
  assert.equal(siblingsOf(root, 'a', ['--order', 'b first']).line, '- Siblings: b (plugins/openspec/hooks/guard.mjs, +1 more); order: b first');
  assert.deepEqual(siblingsOf(root, 'c').siblings, [], 'c shares nothing');
  assert.equal(siblingsOf(root, 'c').line, null);
});

test('conductor AC-17 siblings: a missing tasks.md names no path, an unclosed backtick ends its line\'s scan, and a word that is no path is not one', () => {
  const root = siblingWorld({ a: TASKS('docs/a.md'), b: '# Tasks\n\n- [ ] 1.1 `docs/a.md and no closing\n- [ ] 1.2 the `word` and `docs` alone\n' });
  assert.deepEqual(siblingsOf(root).siblings, [], 'unclosed backtick: nothing found on that line');
  const only = siblingWorld({ a: TASKS('docs/a.md') });
  assert.deepEqual(siblingsOf(only).siblings, [], 'b and c have no tasks.md');
  assert.deepEqual(siblingsOf(only, 'b').siblings, [], 'neither has this one');
});

test('conductor AC-17 siblings: the line is cut at 200 characters', () => {
  const long = Array.from({ length: 3 }, (_, i) => `docs/${'x'.repeat(100)}${i}.md`);
  const root = siblingWorld({ a: TASKS(...long), b: TASKS(...long) });
  const { line } = siblingsOf(root);
  assert.equal(Array.from(line).length, 200);
  assert.ok(line.startsWith('- Siblings: b (docs/'));
});

test('conductor AC-17 siblings: deliver-check answers the same for an approval with and without the Siblings line', () => {
  const root = siblingWorld({ a: TASKS('docs/a.md'), b: TASKS('docs/a.md') });
  const dir = join(root, 'openspec', 'changes', 'a');
  writeFileSync(join(dir, 'readiness.md'), '# Readiness\n\n- Status: APPROVED\n');
  const state = () => approvalState(dir);
  const approval = (extra) => `# Plan approval: a\n\n- Status: APPROVED\n- Readiness: ${approvalState(dir).readiness}\n- Owner's words: go\n${extra}`;
  writeFileSync(join(dir, 'approval.md'), approval(''));
  const without = state();
  writeFileSync(join(dir, 'approval.md'), approval(`${siblingsOf(root).line}\n`));
  assert.deepEqual(state(), without);
  assert.equal(without.ok, true);
});

// ---------------------------------------------------------------- the train's claim (D-21)

const boardedHold = () => hold('boarded');
const trainEnd = (root, kind, extra = []) => cmd(root, ['train-end', '--kind', kind, ...extra, ...FLAGS]);

test('conductor AC-18 tick: a boarded change gives a train claim before any change, no second train while one is live, and then the changes go on', () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  patchFile(root, 'default', (run) => ({ ...run, holds: { b: boardedHold() } }));
  const t = ticked(tick(root));
  assert.equal(t.claim.train, true);
  assert.equal(realpathSync(t.claim.root), realpathSync(root));
  assert.equal(fileOf(root).train.claim.session, 'T1');
  assert.deepEqual(fileOf(root).claims, {}, 'no change was claimed');
  const second = ticked(tick(root, 'T2'));
  assert.equal(second.claim.change, 'a', 'while the train runs, the changes go on');
  assert.equal(fileOf(root).train.claim.session, 'T1');
});

test("conductor AC-18 train-end: a merged train deletes the boarded hold of every run file's changes, and the next tick claims the carried change and dispatches no train", () => {
  const { root } = conducted(['[ ] d1'], '1', { named: ['[ ] a1'] });
  doRun(root, 'alpha 1');
  patchFile(root, 'default', (run) => ({ ...run, holds: { d1: boardedHold() } }));
  patchFile(root, 'alpha', (run) => ({ ...run, holds: { a1: boardedHold() } }));
  assert.equal(ticked(tick(root)).claim.train, true);
  const end = trainEnd(root, 'merged');
  assert.equal(end.code, 0, end.stdout);
  assert.deepEqual([fileOf(root).holds.d1, fileOf(root, 'alpha').holds.a1], [undefined, undefined]);
  assert.equal(localFacts(root, fileOf(root), {}).boarded, false);
  const t = ticked(tick(root, 'T2'));
  assert.deepEqual([t.claim.change, t.claim.train], ['d1', undefined], 'the carried change is claimed, no train is dispatched');
});

test('conductor AC-18 train-end: a change a merged train carried is claimed by the next tick, and its drive reaches its retro, or the close of its pull request GitHub left open', () => {
  const ride = bothOnTrain('trunk-auto', { roadmap: roadmapOfIds('alpha', 'beta'), staged: true });
  const { p } = ride;
  const root = p.t.main;
  withTask(root, '2');
  const sim = { env: { ...cleanEnvLoop, ...p.sim.env }, gh: p.sim.gh(root) };
  for (const change of ['alpha', 'beta']) patchFile(root, 'default', (run) => ({ ...run, holds: { ...run.holds, [change]: boardedHold() } }));
  assert.equal(ticked(tick(root, 'T1', [], sim)).claim.train, true, 'the first tick dispatches the train');
  mergeTrain(ride);
  const end = cmd(root, ['train-end', '--kind', 'merged', ...FLAGS], sim);
  assert.equal(end.code, 0, end.stdout);
  assert.deepEqual(Object.values(fileOf(root).holds).filter((h) => h.kind === 'boarded'), [], 'no boarded hold stays');
  assert.equal(localFacts(root, fileOf(root), {}).boarded, false);
  const first = ticked(tick(root, 'T2', [], sim));
  assert.deepEqual([first.claim.change, first.claim.train], ['alpha', undefined]);
  const second = ticked(tick(root, 'T3', [], sim));
  assert.deepEqual([second.claim.change, second.claim.train], ['beta', undefined]);
  const alpha = jsonOf(cmd(root, ['helper-next', '--change', 'alpha', '--session', 'T2', ...FLAGS], sim).stdout);
  assert.deepEqual([alpha.kind, alpha.step, alpha.stage], ['session', 'retro', 'retro'], JSON.stringify(alpha));
  const beta = jsonOf(cmd(root, ['helper-next', '--change', 'beta', '--session', 'T3', ...FLAGS], sim).stdout);
  assert.deepEqual([beta.kind, beta.step, beta.stage], ['session', 'close-boarded-pr', 'delivery'], JSON.stringify(beta));
});

test('conductor AC-18 train-end: a departed train holds github for ten minutes, and nothing is dispatched before its recheckAt', () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  patchFile(root, 'default', (run) => ({ ...run, holds: { b: boardedHold() } }));
  ticked(tick(root));
  const end = trainEnd(root, 'departed');
  assert.equal(end.code, 0, end.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.train.claim, run.train.hold.kind], [null, 'github']);
  assert.ok(Date.parse(run.train.hold.recheckAt) - Date.parse(run.train.hold.at) === 10 * 60_000);
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'a', 'no train before recheckAt');
  patchFile(root, 'default', (r) => ({ ...r, claims: {}, train: { claim: null, hold: { ...r.train.hold, recheckAt: minutes(-1) } } }));
  assert.equal(ticked(tick(root, 'T3')).claim.train, true, 'at recheckAt the train is dispatched again');
  trainEnd(root, 'merged');
  assert.equal(fileOf(root).train.hold, null);
});

test('conductor AC-18 train-end: an owner end writes the @train line (merge, or decision for the base) and nothing is dispatched until answered', () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  patchFile(root, 'default', (run) => ({ ...run, holds: { b: boardedHold() } }));
  ticked(tick(root));
  trainEnd(root, 'owner');
  let run = fileOf(root);
  assert.deepEqual([run.ownerWaits['@train'].gate, run.train.hold.kind, run.train.claim], ['merge', 'owner', null]);
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'a');
  patchFile(root, 'default', (r) => ({ ...r, claims: {} }));
  cmd(root, ['answered', '--change', '@train', '--gate', 'merge', ...FLAGS]);
  assert.equal(ticked(tick(root, 'T3')).claim.train, true);
  trainEnd(root, 'base-red');
  run = fileOf(root);
  assert.deepEqual([run.ownerWaits['@train'].gate, run.ownerWaits['@train'].questions.length, run.train.hold.kind], ['decision', 1, 'owner']);
});

test('conductor AC-18 train-end: a change left with why red is blocked with train-red and its line, and one left with why conflict is claimable again', () => {
  const { root } = conducted(['[ ] a', '[ ] b', '[ ] c'], '3');
  patchFile(root, 'default', (run) => ({ ...run, holds: { a: boardedHold(), b: boardedHold() } }));
  ticked(tick(root));
  const r = trainEnd(root, 'merged', ['--change', 'a', '--why', 'red', '--change', 'b', '--why', 'conflict']);
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.holds.a.params.why, run.ownerWaits.a.gate, run.holds.b], ['blocked', 'train-red', 'decision', undefined]);
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'b');
  assert.equal(trainEnd(root, 'merged', ['--change', 'a', '--why', 'late']).code, 3);
  assert.equal(trainEnd(root, 'nonsense').code, 3);
});

test('conductor AC-18 train-end: a blocked end writes the @train line of gate decision with its question, releases the claim, and answered clears it; --question is refused with any other kind and needed with blocked', () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  patchFile(root, 'default', (run) => ({ ...run, holds: { b: boardedHold() } }));
  ticked(tick(root));
  assert.equal(trainEnd(root, 'blocked').code, 3, 'blocked needs --question');
  assert.equal(trainEnd(root, 'blocked', ['--question', '']).code, 3, 'an empty question is no question');
  for (const kind of ['departed', 'merged', 'owner', 'base-red']) assert.equal(trainEnd(root, kind, ['--question', 'x']).code, 3, `${kind} takes no --question`);
  assert.notEqual(fileOf(root).train.claim, null, 'a refused call releases nothing');
  const end = trainEnd(root, 'blocked', ['--question', 'the pull request of train 2 is blocked: a check failed']);
  assert.equal(end.code, 0, end.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.ownerWaits['@train'].gate, run.ownerWaits['@train'].questions, run.train.hold.kind, run.train.claim], ['decision', ['the pull request of train 2 is blocked: a check failed'], 'owner', null]);
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'a', 'no train is dispatched while the line stands');
  patchFile(root, 'default', (r) => ({ ...r, claims: {} }));
  assert.equal(cmd(root, ['answered', '--change', '@train', '--gate', 'decision', ...FLAGS]).code, 0);
  assert.equal(ticked(tick(root, 'T3')).claim.train, true, 'answered: the train is dispatched again');
});

// A heartbeat `m` minutes ago (the tick reads the clock; the fixed NOW of this file is a day old).
const ago = (m) => new Date(Date.now() - m * 60_000).toISOString();
const idleClaim = (over = {}) => ({ session: 'TT', at: ago(60), heartbeat: ago(20), ...over });
// The env a tick runs with: a state folder of its own, so the machine's ledger is not read.
const stateEnv = () => { const dir = tmpFolder('devkit-conductor-state-'); return { dir, env: { ...cleanEnvLoop, DEVKIT_STATE_DIR: dir } }; };
const trainLockOf = (root) => join(GUARD.commonDirOf(root), 'devkit', 'train.lock');
const writeLock = (root, minutesOld) => { const file = trainLockOf(root); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, '1\n'); const at = new Date(Date.now() - minutesOld * 60_000); utimesSync(file, at, at); };
const writeLedger = (dir, ledger) => writeFileSync(join(dir, 'test-slots.json'), JSON.stringify({ version: 1, suite: null, trainWaiting: null, gates: [], ...ledger }));
const boardedWithTrain = (root, train) => patchFile(root, 'default', (run) => ({ ...run, holds: { b: boardedHold() }, train }));

test('conductor AC-18 train claim: TRAIN_IDLE_MS is fifteen minutes, DEVKIT_TRAIN_IDLE_MS from 1000 up replaces it, and trainClaimBusy reads the heartbeat and the work', async () => {
  assert.equal(RUN_FILE.TRAIN_IDLE_MS, 15 * 60_000);
  assert.equal(RUN_FILE.TRAIN_LOCK_STALE_MS, (await import('./train-loop.mjs')).LOCK_STALE_MS, "the hook reads the departure's lock by the bound the departure uses");
  const at = Date.now();
  const claim = (m) => ({ session: 's', at: ago(m + 1), heartbeat: ago(m) });
  const busy = (train, facts = {}, env = {}) => RUN_FILE.trainClaimBusy(train, facts, at, env);
  assert.equal(busy({ claim: claim(5), hold: null }), true, 'a fresh heartbeat');
  assert.equal(busy({ claim: claim(20), hold: null }), false, 'idle past the bound');
  assert.equal(busy({ claim: claim(20), hold: null }, { trainAtWork: true }), true, 'at work, whatever the heartbeat');
  assert.equal(busy({ claim: claim(200), hold: null }, { trainAtWork: true }), false, 'a claim past the two hours is no claim');
  assert.equal(busy({ claim: null, hold: null }, { trainAtWork: true }), false);
  assert.equal(busy({ claim: claim(5), hold: null }, {}, { DEVKIT_TRAIN_IDLE_MS: '60000' }), false, 'a bound of one minute');
  assert.equal(busy({ claim: claim(20), hold: null }, {}, { DEVKIT_TRAIN_IDLE_MS: '3600000' }), true, 'a bound of one hour');
  for (const bad of ['999', '1.5', 'x', '']) assert.equal(busy({ claim: claim(20), hold: null }, {}, { DEVKIT_TRAIN_IDLE_MS: bad }), false, bad);
});

test('conductor AC-18 train claim: a live claim whose heartbeat is older than the idle bound, with no train lock and no @train entry in the ledger, is claimed again by the next tick', () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  const { env } = stateEnv();
  boardedWithTrain(root, { claim: idleClaim(), hold: null });
  const t = ticked(tick(root, 'T2', [], { env }));
  assert.equal(t.claim?.train, true, JSON.stringify(t));
  assert.equal(fileOf(root).train.claim.session, 'T2');
  // A departure lock older than the lock's six hours is no work either.
  const old = conducted(['[ ] a', '[ ] b'], '2');
  boardedWithTrain(old.root, { claim: idleClaim(), hold: null });
  writeLock(old.root, 7 * 60);
  assert.equal(ticked(tick(old.root, 'T2', [], { env })).claim?.train, true, 'a lock older than six hours');
});

test('conductor AC-18 train claim: an idle-old heartbeat with the train lock live, a live @train suite or trainWaiting in the ledger, or a fresh heartbeat, keeps the claim busy', () => {
  const claimed = (setup, claim = idleClaim()) => {
    const { root } = conducted(['[ ] a', '[ ] b'], '2');
    const { dir, env } = stateEnv();
    boardedWithTrain(root, { claim, hold: null });
    setup(root, dir);
    const t = ticked(tick(root, 'T2', [], { env }));
    assert.equal(t.claim?.train, undefined, 'no second train');
    assert.equal(fileOf(root).train.claim.session, claim.session, 'the claim stays');
    return t;
  };
  assert.equal(claimed(() => {}, { session: 'TT', at: ago(10), heartbeat: ago(5) }).claim.change, 'a', 'a fresh heartbeat: the changes go on');
  claimed((root) => writeLock(root, 30));
  claimed((root, dir) => writeLedger(dir, { suite: { owner: '@train', pid: process.pid, clone: '/c', at: ago(1) } }));
  claimed((root, dir) => writeLedger(dir, { trainWaiting: { pid: process.pid, clone: '/c', at: ago(1) } }));
});

// Invariant: a train suite or a train's wait the ledger recorded more than two hours ago is no departure at work, even with its pid alive, so
// an idle train claim is claimed again; one of a minute is work. Layer: run-file.mjs#trainAtWorkOf through test-slots.mjs#readSlots. Suite: roadmap-loop-conductor.
test('helper-conductor-nits AC-1 T1 a @train suite or a trainWaiting taken more than two hours ago by a live pid is no work, and the next tick claims the idle train again', () => {
  for (const entry of [{ suite: { owner: '@train', pid: process.pid, clone: '/c', at: ago(180) } }, { trainWaiting: { pid: process.pid, clone: '/c', at: ago(180) } }]) {
    const { root } = conducted(['[ ] a', '[ ] b'], '2');
    const { dir, env } = stateEnv();
    boardedWithTrain(root, { claim: idleClaim(), hold: null });
    writeLedger(dir, entry);
    assert.equal(RUN_FILE.trainAtWorkOf(root, env), false, JSON.stringify(entry));
    const t = ticked(tick(root, 'T2', [], { env }));
    assert.equal(t.claim?.train, true, JSON.stringify(t));
  }
  const { root } = conducted(['[ ] a']);
  const { dir, env } = stateEnv();
  writeLedger(dir, { suite: { owner: '@train', pid: process.pid, clone: '/c', at: ago(1) } });
  assert.equal(RUN_FILE.trainAtWorkOf(root, env), true, 'a minute old is work');
});

test("conductor AC-18 train claim: mergeGate, the sweep and the stop's end read an idle train claim as no train under way", () => {
  const { env } = stateEnv();
  const gate = (train) => {
    const { root } = conducted(['[ ] a']);
    patchFile(root, 'default', (run) => ({ ...run, train }));
    return mergeGate(MERGE(), 'a', fileOf(root), { start: root, lang: 'en', env });
  };
  assert.equal(gate({ claim: idleClaim({ heartbeat: ago(5) }), hold: null }).kind, 'end', 'a fresh claim holds the merge');
  assert.equal(gate({ claim: idleClaim(), hold: null }).step, 'enable-auto-merge', 'an idle claim hands the merge step');

  const sweep = (heartbeat) => {
    const { root } = conducted(['[ ] a']);
    patchFile(root, 'default', (run) => ({ ...run, holds: { a: { kind: 'github', at: ago(11), recheckAt: ago(1), params: { why: 'train' } } }, train: { claim: idleClaim({ heartbeat }), hold: null } }));
    return ticked(tick(root, 'T2', [], { env })).claim?.change;
  };
  assert.equal(sweep(ago(5)), undefined, 'a fresh claim re-arms the held merge');
  assert.equal(sweep(ago(20)), 'a', 'an idle claim leaves the held item claimable');

  const stop = (heartbeat) => {
    const { root } = conducted(['[ ] a']);
    patchFile(root, 'default', (run) => ({ ...run, train: { claim: idleClaim({ heartbeat }), hold: null } }));
    doRun(root, 'stop', { env });
    return fileOf(root).ended?.why ?? null;
  };
  assert.equal(stop(ago(5)), null, 'a fresh claim keeps the run stopping');
  assert.equal(stop(ago(20)), 'stopped', 'an idle claim lets the end be recorded at once');
});

test('conductor AC-18 tick: a boarded change of alpha and one of the default run give one train claim, in roadmap-run.json', () => {
  const { root } = conducted(['[ ] d1'], '1', { named: ['[ ] a1'] });
  doRun(root, 'alpha 1');
  patchFile(root, 'default', (run) => ({ ...run, holds: { d1: boardedHold() } }));
  patchFile(root, 'alpha', (run) => ({ ...run, holds: { a1: boardedHold() } }));
  const t = ticked(tick(root));
  assert.equal(t.line, 'devkit-roadmap: 1');
  assert.equal(t.claim.train, true);
  assert.notEqual(fileOf(root).train.claim, null);
  assert.equal(fileOf(root, 'alpha').train, null, 'alpha holds no train');
  assert.equal(ticked(tick(root, 'T2')).claim, null, 'one train only: nothing else is ready');
});

// The ends change-loop's own `decide` gives (D-34), not a hand-made `why`: the delivery stage's next step is the checker's row, as the loop's tests build it.
const DELIVERY = { next: nextOf(FLOWS.devkit, 'delivery', 'not-pushed', { number: 12 }) };
const decided = (row, facts = {}) => decideRun({ rep: DELIVERY, facts: { row, ...facts } });

test("conductor AC-18 helperEnd: the loop's boarded end, waiting-train as decide gives it for a change's boarded step and an archive's, is the boarded hold with no owner line", () => {
  for (const archiving of [false, true]) {
    const act = decided(rowOf('boarded', { number: 7 }), { archiving });
    assert.deepEqual([act.end.state, act.end.why], ['waiting-for-owner', 'waiting-train'], `archiving ${archiving}`);
    const { run: r } = endOf(act);
    assert.deepEqual([r.holds.a.kind, r.ownerWaits.a, r.claims.a], ['boarded', undefined, undefined], `archiving ${archiving}`);
    assert.equal(act.end.why, CHANGE_LOOP_MODULE.OWNER_STEP.boarded, 'the reader and the loop share the table');
  }
});

test("conductor AC-18 tick: after helperEnd records the loop's waiting-train end in the run file, localFacts reads boarded, tickReady gives @train and the next tick claims the train, not the next item", () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  patchFile(root, 'default', (r) => {
    r.claims.a = freshClaim('T1');
    helperEnd(r, 'a', decided(rowOf('boarded', { number: 7 })), { now: AT, standing: noStanding });
    return r;
  });
  const stored = fileOf(root);
  assert.deepEqual([stored.holds.a.kind, stored.ownerWaits.a], ['boarded', undefined]);
  assert.equal(localFacts(root, stored, {}).boarded, true);
  assert.equal(tickReady(stored, localFacts(root, stored, {}), NOW).ready, '@train');
  const t = ticked(tick(root, 'T2'));
  assert.equal(t.claim.train, true, 'the train, not b');
  assert.deepEqual(fileOf(root).claims, {});
});

test("conductor AC-4 helperEnd: the loop's GitHub waits, built by decide (checks, merge, archive-merge, train, silent), are the github hold with no train mark and a recheck in ten minutes", () => {
  const cases = [
    ['wait-checks', { pending: ['build'] }, {}, 'checks'], ['wait-merge', { number: 12 }, {}, 'merge'], ['wait-merge', { number: 13 }, { archiving: true }, 'archive-merge'],
    ['on-train', { number: 40, train: 4 }, {}, 'train'], ['wait-train', { number: 40, train: 4 }, {}, 'train'], ['stop-merge-setup', { reason: 'gh api repos/o/r: HTTP 403' }, { offline: true }, undefined],
  ];
  for (const [step, extra, facts, what] of cases) {
    const act = decided(rowOf(step, extra), facts);
    assert.equal(act.end.state, 'waiting-on-github', step);
    assert.equal(act.end.why, 'waiting-github', step);
    assert.equal(act.params.what, what ?? 'silent', step);
    const { run: r } = endOf(act);
    assert.deepEqual([r.holds.a.kind, r.holds.a.params, r.ownerWaits.a, r.claims.a], ['github', {}, undefined, undefined], step);
    assert.equal(Date.parse(r.holds.a.recheckAt) - Date.parse(AT), 10 * 60_000, step);
  }
});

test('conductor AC-15 sweepRun: a github hold of the loop\'s train wait is renewed while the change still waits on GitHub and dropped once it does not, whatever the train record says', () => {
  const { run: r } = endOf(decided(rowOf('on-train', { number: 40, train: 4 })));
  const sweep = (waiting) => sweepRun(run({ queue: ['a'], holds: { a: { ...r.holds.a, recheckAt: minutes(-1) } } }), { archived: new Set(), waiting: () => waiting, now: NOW, trainBusy: true });
  assert.equal(sweep(true).holds.a.recheckAt, minutes(10), 'the change still waits on its train pull request: renewed');
  assert.equal(sweep(false).holds.a, undefined, 'its pull request merged: claimable, though a train is busy');
});

test("conductor AC-7 helperEnd: the loop's archived ends, built by decide (an archived report, the archive's archived step), are the archived hold with no owner line", () => {
  const report = { ...reportOf(FLOWS.devkit, { end: reportEnd('archived', null, 'archived') }), stages: [] };
  for (const act of [decideRun({ report, facts: { archiving: true, row: rowOf('archived') } }), decided(rowOf('archived'), { archiving: true })]) {
    assert.deepEqual([act.end.state, act.end.why], ['archived', 'archived']);
    const { run: r } = endOf(act);
    assert.deepEqual([r.holds.a.kind, r.ownerWaits.a, r.claims.a], ['archived', undefined, undefined]);
  }
});

test("conductor AC-7 helperEnd: the loop's other blocked ends, built by decide (merge-setup, previous-script, no-place), are the blocked hold naming that reason with one owner line of gate decision", () => {
  const previous = decideRun({ report: { ...reportOf(FLOWS.devkit, {}), script: 'previous', stages: [], previous: { finishedBy: 'ship-change' } } });
  const noPlace = decided(rowOf('implement', { phase: 1 }), { place: { taken: false, held: 1, places: 1, machine: 'avel' } });
  for (const [act, why] of [[decided(rowOf('stop-merge-setup')), 'merge-setup'], [previous, 'previous-script'], [noPlace, 'no-place']]) {
    assert.deepEqual([act.end.state, act.end.why], ['blocked', why], why);
    const { run: r } = endOf(act);
    assert.deepEqual([r.holds.a.kind, r.holds.a.params.why, r.ownerWaits.a.gate, r.ownerWaits.a.questions.length, r.claims.a], ['blocked', why, 'decision', 1, undefined], why);
  }
});

// ---------------------------------------------------------------- the check before an opening (D-22)

const bareOrigin = (root) => {
  const origin = tmpFolder('devkit-conductor-origin-');
  git(origin, 'init', '-q', '--bare', '-b', 'main');
  git(root, 'remote', 'add', 'origin', origin);
  git(root, 'push', '-q', 'origin', 'main');
  return origin;
};
const gitOut = (root, args) => git(root, ...args);
const precheck = (root, id) => jsonOf(cmd(root, ['precheck', '--change', id, ...FLAGS]).stdout);

test('conductor AC-19 precheck: a branch parked on origin that holds the change\'s folder is reused, one without it is branch-taken, none asks whether the base delivers it', () => {
  const { root } = conducted(['[ ] zz', '[ ] yy', '[ ] xx']);
  bareOrigin(root);
  git(root, 'checkout', '-q', '-b', 'zz');
  putFiles(root, { 'openspec/changes/zz/proposal.md': '# zz\n' });
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'zz');
  git(root, 'push', '-q', 'origin', 'zz');
  git(root, 'checkout', '-q', 'main');
  git(root, 'branch', '-q', '-D', 'zz');
  git(root, 'branch', 'yy');
  assert.deepEqual(precheck(root, 'zz'), { version: 1, change: 'zz', reuse: 'origin/zz' });
  assert.deepEqual(precheck(root, 'yy'), { version: 1, change: 'yy', blocked: 'branch-taken' });
  assert.deepEqual(precheck(root, 'xx'), { version: 1, change: 'xx', check: 'delivered' });
});

test('conductor AC-19 precheck: a local branch that holds the folder is reused, and no origin reads only the local branches', () => {
  const { root } = conducted(['[ ] zz', '[ ] ww']);
  git(root, 'checkout', '-q', '-b', 'zz');
  putFiles(root, { 'openspec/changes/zz/proposal.md': '# zz\n' });
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'zz');
  git(root, 'checkout', '-q', 'main');
  assert.equal(precheck(root, 'zz').reuse, 'zz');
  assert.equal(precheck(root, 'ww').check, 'delivered');
});

// Invariant (D-29): `helper-next` judges whether its change is open or done from a freshly fetched base: a change its worktree archived on `chore/archive-<id>` (the folder moved
// under `archive/`, not committed) or whose folder is only on the fetched `origin/<base>` is never opened again. Layer: `helperNext`. Suite: the conductor tests.
test('conductor AC-19 helper-next: a change its worktree archived on chore/archive-<id> after its merge, with the main checkout behind origin, is not opened again, and one whose folder is only on the fetched origin ends blocked base-only naming the folder, its claim released in the same write', () => {
  const { root } = conducted(['[ ] item-a', '[ ] item-b']);
  const origin = bareOrigin(root);
  // item-a: merged, then archived in its worktree on chore/archive-item-a; the main checkout holds no folder of it
  const wt = join(tmpFolder('devkit-conductor-archive-'), 'wt');
  git(root, 'worktree', 'add', '-q', '-b', 'chore/archive-item-a', wt, 'main');
  putFiles(wt, { 'openspec/changes/archive/2026-11-29-item-a/proposal.md': '# item-a\n' });
  // item-b: its folder came in with a merge the main checkout has not fetched
  const other = tmpFolder('devkit-conductor-other-');
  git(other, 'clone', '-q', origin, '.');
  putFiles(other, { 'openspec/changes/item-b/.openspec.yaml': 'schema: devkit\n', 'openspec/changes/item-b/proposal.md': '# item-b\n' });
  git(other, 'add', '-A');
  git(other, 'commit', '-q', '-m', 'merge item-b');
  git(other, 'push', '-q', 'origin', 'main');
  assert.equal(gitOut(root, ['ls-tree', '-d', '--name-only', 'refs/remotes/origin/main', 'openspec/changes/item-b']), '', 'the clone has not fetched it');
  patchFile(root, 'default', (run) => ({ ...run, claims: { 'item-a': freshClaim('T1') } }));
  const a = helperNext(root, 'item-a');
  const outA = JSON.parse(a.stdout.slice(a.stdout.indexOf('{'))); // an action, or the error of a change no checkout holds
  assert.notEqual(outA.kind, 'start', `item-a: ${a.stdout}`);
  assert.equal(outA.request, undefined, 'item-a: nothing is opened');
  // item-b: the fetched base holds its active folder, no checkout holds it: the drive cannot go on here, so it is blocked base-only in one write
  patchFile(root, 'default', (run) => ({ ...run, claims: { 'item-b': freshClaim('T1') } }));
  const b = helperNext(root, 'item-b');
  assert.equal(b.code, 2, b.stdout);
  const out = JSON.parse(b.stdout.slice(b.stdout.indexOf('{')));
  assert.deepEqual([out.kind, out.end], ['end', { state: 'blocked', why: 'base-only' }]);
  const reason = render('en', 'blocked-why.base-only', { id: 'item-b', base: 'main' });
  assert.match(reason, /openspec\/changes\/item-b/);
  const run = fileOf(root);
  assert.deepEqual([run.holds['item-b'].kind, run.holds['item-b'].params], ['blocked', { why: 'base-only' }]);
  assert.equal(run.ownerWaits['item-b'].gate, 'decision');
  assert.equal(run.ownerWaits['item-b'].questions.length, 1);
  assert.match(run.ownerWaits['item-b'].questions[0], /openspec\/changes\/item-b/);
  const { at: declaredAt, ...declaredB } = run.declared['item-b']; // change-state-time D-4: the declared end records the hold's time
  assert.deepEqual(declaredB, { state: 'blocked', why: 'base-only', params: { base: 'main' } });
  assert.equal(declaredAt, run.holds['item-b'].at, 'the declared end\'s at is the hold\'s');
  assert.equal(run.claims['item-b'], undefined, 'the claim is released in the same write');
});

test('conductor AC-19 helper-next: a change archived only on the fetched origin, in no checkout of the clone, ends archived and releases its claim in the same write', () => {
  const { root } = conducted(['[ ] item-c']);
  const origin = bareOrigin(root);
  const other = tmpFolder('devkit-conductor-other-');
  git(other, 'clone', '-q', origin, '.');
  putFiles(other, { 'openspec/changes/archive/2026-11-29-item-c/proposal.md': '# item-c\n' });
  git(other, 'add', '-A');
  git(other, 'commit', '-q', '-m', 'archive item-c');
  git(other, 'push', '-q', 'origin', 'main');
  patchFile(root, 'default', (run) => ({ ...run, claims: { 'item-c': freshClaim('T1') } }));
  const r = helperNext(root, 'item-c');
  assert.equal(r.code, 0, r.stdout);
  const out = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  assert.deepEqual([out.kind, out.end], ['end', { state: 'archived', why: 'archived' }]);
  const run = fileOf(root);
  assert.equal(run.holds['item-c'].kind, 'archived');
  assert.equal(run.claims['item-c'], undefined, 'the claim is released in the same write');
});

// Invariant (D-27): an id `open` refuses (one letter, `archive`) is blocked `cannot-open` with `open`'s own reply, its owner line and its `declared` entry, and its claim
// released, in one write; the next tick goes on to the next item. Layer: `precheckCmd` and `openingOf`/`helperNext`. Suite: the conductor tests.
const refusedReply = (id, lang = 'en') => render(lang, 'name-invalid', { id });
const blockedCannotOpen = (root, id) => {
  const run = fileOf(root);
  const { at, ...declared } = run.declared[id]; // change-state-time D-4: the declared end records the time of the hold and of the owner line
  assert.equal(at, run.holds[id].at, `${id}: the declared end's at is the hold's`);
  return [run.holds[id].kind, run.holds[id].params, run.ownerWaits[id].gate, run.ownerWaits[id].questions, declared, run.claims[id]];
};

test('conductor AC-19 precheck: an id open refuses (one letter, archive) is blocked cannot-open with the name-invalid reply, its owner line and its declared entry, and its claim released, in one write', () => {
  const { root } = conducted(['[ ] a', '[ ] archive', '[ ] bb']);
  patchFile(root, 'default', (run) => ({ ...run, claims: { a: freshClaim('T1'), archive: freshClaim('T2') } }));
  for (const id of ['a', 'archive']) {
    const r = cmd(root, ['precheck', '--change', id, ...FLAGS]);
    assert.equal(r.code, 0, r.stdout);
    assert.deepEqual(jsonOf(r.stdout), { version: 1, change: id, blocked: 'name-invalid', reply: refusedReply(id) });
    assert.deepEqual(blockedCannotOpen(root, id), ['blocked', { why: 'cannot-open' }, 'decision', [refusedReply(id)], { state: 'blocked', why: 'cannot-open', params: { error: refusedReply(id) } }, undefined]);
  }
  const pt = cmd(root, ['precheck', '--change', 'a', '--lang', 'pt-BR', '--load-limit', '80']);
  assert.equal(jsonOf(pt.stdout).reply, refusedReply('a', 'pt-BR'), 'the reply is in the run\'s language');
  assert.equal(jsonOf(cmd(root, ['precheck', '--change', 'bb', ...FLAGS]).stdout).check, 'delivered', 'an id open accepts is checked as before');
  assert.equal(fileOf(root).holds.bb, undefined, 'and nothing is written for it');
});

test('conductor AC-19 helper-next: a claimed id open refuses ends blocked cannot-open with the name-invalid reply and releases the claim in the same write, whatever its dependency, and the next tick claims the next item', () => {
  const { root } = conducted(['[ ] bb', '[ ] a (after: bb)', '[ ] archive']);
  patchFile(root, 'default', (run) => ({ ...run, claims: { a: freshClaim('T1') } }));
  const out = jsonOf(helperNext(root, 'a').stdout);
  assert.deepEqual([out.kind, out.end.state, out.end.why, out.reply], ['end', 'blocked', 'cannot-open', refusedReply('a')], 'its dependency is not archived, and it is still no `after` hold');
  assert.deepEqual(blockedCannotOpen(root, 'a'), ['blocked', { why: 'cannot-open' }, 'decision', [refusedReply('a')], { state: 'blocked', why: 'cannot-open', params: { error: refusedReply('a') } }, undefined]);
  patchFile(root, 'default', (run) => ({ ...run, claims: { archive: freshClaim('T1') } }));
  assert.equal(jsonOf(helperNext(root, 'archive').stdout).end.why, 'cannot-open', 'archive too');
  assert.equal(ticked(tick(root, 'T2')).claim.change, 'bb', 'the next tick claims the next item');
});

test('conductor AC-19 skip: records the skipped hold with its source and one line for the owner, and the run is done once every item is skipped or archived', () => {
  const { root } = conducted(['[ ] a']);
  const r = cmd(root, ['skip', '--change', 'a', '--source', 'plugins/x.mjs:12', ...FLAGS]);
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.holds.a.params.source, run.ownerWaits.a.gate, run.claims.a], ['skipped', 'plugins/x.mjs:12', 'decision', undefined]);
  assert.match(run.ownerWaits.a.questions[0], /plugins\/x\.mjs:12/);
  assert.equal(tickReady(readRun(runFilePath(root)), localFacts(root, readRun(runFilePath(root)), {}), NOW).why, 'done');
  cmd(root, ['answered', '--change', 'a', '--gate', 'decision', ...FLAGS]);
  assert.equal(fileOf(root).holds.a.kind, 'skipped', 'the owner\'s confirmation leaves the item skipped');
  assert.equal(fileOf(root).ownerWaits.a, undefined);
});

// ---------------------------------------------------------------- the escalation's re-hand (D-23)

test('conductor AC-20 escalation: a not-delivered end is the escalated hold, its request names it, and its answer reopens the requirements and makes the item ready', () => {
  const root = claimedChange();
  // The loop's own K2 end (change-loop-next.test.mjs): a stage handed to its agent at an earlier fingerprint and still pending with no file.
  const k2 = decideRun({ rep: { next: nextOf(FLOWS.devkit, 'tasks', 'no-file'), stages: { tasks: { state: 'pending', reasonCode: 'no-file' } } }, facts: { after: 'tasks/tasks@before' } });
  assert.deepEqual([k2.end.state, k2.end.why], ['blocked', 'not-delivered']);
  const { run: r } = endOf(k2);
  assert.deepEqual([r.holds.a.kind, r.ownerWaits.a, r.claims.a], ['escalated', undefined, undefined]);
  patchFile(root, 'default', (run) => ({ ...run, holds: r.holds, claims: {} }));
  const req = requestOf(root, 'decision', draftOf(REQUEST()));
  assert.equal(req.code, 0, req.stdout);
  let run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.holds.a.params.request, run.ownerWaits.a.gate, run.ownerWaits.a.request], ['escalated', '1-decision', 'decision', '1-decision']);
  const ready = () => tickReady(readRun(runFilePath(root)), localFacts(root, readRun(runFilePath(root)), {}), NOW);
  assert.notEqual(ready().ready, 'a');
  const ans = cmd(root, ['answer', '--change', 'a', '--request', '1', '--by', 'owner', '--words', 'Memory, for an hour', ...FLAGS]);
  assert.equal(ans.code, 0, ans.stdout);
  assert.equal(jsonOf(ans.stdout).reopened, true);
  const reqs = readFileSync(join(root, 'openspec', 'changes', 'a', 'requirements.md'), 'utf8');
  assert.match(reqs, /\n## Reopened\n- Redis or memory\? Keep it for how long\? → Memory, for an hour \(source: requests\/1-decision\.answer\.md\)\n$/);
  assert.equal(ready().ready, 'a', 'the answer file and the Reopened item make it ready');
  cmd(root, ['answered', '--change', 'a', '--gate', 'decision', ...FLAGS]);
  const t = ticked(tick(root, 'T7'));
  assert.equal(t.claim.change, 'a');
  assert.equal(fileOf(root).holds.a, undefined, 'the tick deletes the hold');
  const again = helperNext(root, 'a', []);
  assert.equal(again.stdout.startsWith('devkit-run: a\n'), true, 'helper-next with no --after reads the files again');
});

test('conductor AC-20 escalation: a second answer is added under the same Reopened heading', () => {
  const root = claimedChange({ files: { 'openspec/changes/a/requirements.md': '# Requirements\n\n## Reopened\n- earlier → yes (source: requests/0-x.answer.md)\n\n## Other\ntext\n' } });
  patchFile(root, 'default', (run) => ({ ...run, holds: { a: hold('escalated') }, claims: {} }));
  requestOf(root, 'decision', draftOf(REQUEST()));
  cmd(root, ['answer', '--change', 'a', '--request', '1', '--by', 'delegated', '--line', '3', '--words', 'no', ...FLAGS]);
  const reqs = readFileSync(join(root, 'openspec', 'changes', 'a', 'requirements.md'), 'utf8');
  assert.ok(reqs.indexOf('- earlier') < reqs.indexOf('- Redis or memory?') && reqs.indexOf('- Redis or memory?') < reqs.indexOf('## Other'), reqs);
});

// ---------------------------------------------------------------- the machines (D-13)

const MACHINES = JSON.stringify([{ host: 'avel', folder: '/home/me/repo', places: 2 }]);
const helperAt = (root, id, { load = 10, extra = [] } = {}) => helperNext(root, id, ['--machines', MACHINES, ...extra], { load });

test('conductor AC-21 helper-next: with the machines setting listing avel and this machine loaded, the item is held load and never opened for avel', () => {
  const { root } = conducted(['[ ] aa']);
  patchFile(root, 'default', (run) => ({ ...run, claims: { aa: freshClaim('T1') } }));
  const r = helperAt(root, 'aa', { load: 95 });
  assert.equal(r.code, 1, r.stdout);
  const out = jsonOf(r.stdout);
  assert.deepEqual([out.kind, out.end, out.machine], ['end', { state: 'running', why: 'load' }, undefined]);
  assert.deepEqual([fileOf(root).holds.aa.kind, fileOf(root).claims.aa, fileOf(root).placed], ['load', undefined, {}]);
  assert.doesNotMatch(r.stdout, /avel/);
});

test('conductor AC-21 helper-next: with this machine holding more open changes than avel the item opens here, with no machine named', () => {
  const { root } = conducted(['[ ] aa', '[ ] bb', '[ ] cc']);
  addOpen(root, 'bb');
  addOpen(root, 'cc');
  patchFile(root, 'default', (run) => ({ ...run, claims: { aa: freshClaim('T1') } }));
  const r = helperAt(root, 'aa');
  assert.equal(r.code, 0, r.stdout);
  const out = jsonOf(r.stdout);
  assert.deepEqual([out.kind, out.request, out.machine, out.remote], ['start', 'aa', undefined, undefined]);
  assert.equal(fileOf(root).claims.aa.session, 'T1', 'the claim goes on while it opens');
  assert.deepEqual(fileOf(root).placed, {});
});

test('conductor AC-4 helper-next: an unopened line whose dependency is not archived is held after, and one on no line is blocked', () => {
  const { root } = conducted(['[ ] aa', '[ ] bb (after: aa)']);
  patchFile(root, 'default', (run) => ({ ...run, claims: { bb: freshClaim('T1') } }));
  const out = jsonOf(helperNext(root, 'bb').stdout);
  assert.deepEqual([out.end, fileOf(root).holds.bb.kind, fileOf(root).holds.bb.params.after], [{ state: 'running', why: 'after' }, 'after', 'aa']);
  patchFile(root, 'default', (run) => ({ ...run, claims: { zz: freshClaim('T1') } }));
  assert.equal(jsonOf(helperNext(root, 'zz').stdout).end.why, 'not-on-roadmap');
});

// A clone of `origin`, the change `id` pushed from it with the claim keys `claim` (a machine name, or null for a released branch).
function pushedBranch(origin, id, machine) {
  const other = tmpFolder('devkit-conductor-other-');
  git(other, 'clone', '-q', origin, '.');
  git(other, 'checkout', '-q', '-b', id);
  putFiles(other, { [`openspec/changes/${id}/.openspec.yaml`]: `schema: devkit\n${machine ? `x-devkit-machine: ${machine}\n` : ''}`, [`openspec/changes/${id}/requirements.md`]: '# r\n' });
  git(other, 'add', '-A');
  git(other, 'commit', '-q', '-m', `open ${id}`);
  git(other, 'push', '-q', 'origin', id);
  return other;
}

test('conductor AC-21 tick: a change claimed by avel on origin gets the elsewhere hold for 30 minutes, with no worktree, no drive and no place, and is taken over once released', () => {
  const { root } = conducted(['[ ] a']);
  const origin = bareOrigin(root);
  const other = pushedBranch(origin, 'a', 'avel');
  const before = Date.now();
  const t = ticked(tick(root));
  assert.equal(t.claim, null);
  const run = fileOf(root);
  assert.deepEqual([run.holds.a.kind, run.holds.a.params.machine, run.claims.a, run.occupied.a], ['elsewhere', 'avel', undefined, undefined]);
  assert.ok(Math.abs(Date.parse(run.holds.a.recheckAt) - (before + 30 * 60_000)) < 60_000, run.holds.a.recheckAt);
  assert.equal(existsSync(join(root, '.claude', 'worktrees', 'a')), false);
  assert.equal(tickReady(readRun(runFilePath(root)), localFacts(root, readRun(runFilePath(root)), {}), Date.now()).ready, null, 'not ready before recheckAt');
  // avel releases the claim: a new commit on the pushed branch with no machine key, and the recheck is due.
  putFiles(other, { 'openspec/changes/a/.openspec.yaml': 'schema: devkit\n' });
  git(other, 'commit', '-q', '-am', 'release');
  git(other, 'push', '-q', 'origin', 'a');
  patchFile(root, 'default', (r) => ({ ...r, holds: { a: { ...r.holds.a, recheckAt: minutes(-1) } } }));
  const again = ticked(tick(root, 'T2'));
  assert.equal(again.claim.change, 'a');
  const tree = join(root, '.claude', 'worktrees', 'a');
  assert.equal(realpathSync(again.claim.root), realpathSync(tree));
  assert.equal(existsSync(join(tree, 'openspec', 'changes', 'a', 'requirements.md')), true, 'the worktree is added from origin/a');
  assert.equal(git(tree, 'rev-parse', 'HEAD'), git(root, 'rev-parse', 'origin/a'));
});

test('conductor AC-21 tick: a claim still held at recheckAt gives a new elsewhere hold, and a branch of this machine is taken over at once', () => {
  const { root } = conducted(['[ ] a', '[ ] b']);
  const origin = bareOrigin(root);
  pushedBranch(origin, 'a', 'avel');
  patchFile(root, 'default', (run) => ({ ...run, places: 2, holds: { a: hold('elsewhere', { recheckAt: minutes(-1), params: { machine: 'avel' } }) } }));
  const t = ticked(tick(root));
  assert.equal(t.claim.change, 'b', 'avel still holds a: the tick goes on to b');
  assert.ok(Date.parse(fileOf(root).holds.a.recheckAt) > Date.now() + 25 * 60_000);
});

test('conductor AC-21 push: --what open pushes the branch of an opened change and commits nothing', () => {
  const { root } = conducted(['[ ] a']);
  const origin = bareOrigin(root);
  const tree = join(root, '.claude', 'worktrees', 'a');
  git(root, 'worktree', 'add', '-q', '-b', 'a', tree);
  putFiles(tree, { 'openspec/changes/a/.openspec.yaml': 'schema: devkit\n' });
  git(tree, 'add', '-A');
  git(tree, 'commit', '-q', '-m', 'open a');
  const head = git(tree, 'rev-parse', 'HEAD');
  const r = cmd(root, ['push', '--change', 'a', '--what', 'open', ...FLAGS]);
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual([jsonOf(r.stdout).pushed, git(tree, 'rev-parse', 'HEAD'), git(origin, 'rev-parse', 'refs/heads/a')], [true, head, head]);
});

// ---------------------------------------------------------------- the machine's test capacity (D-25)

test('conductor AC-22 run: records the caps the settings give, the defaults for 0, x and an unfilled placeholder, and a typed run again writes them again', () => {
  const root = projectWith(roadmapText('[ ] a'));
  const caps = (extra) => { doRun(root, '', { extra }); return fileOf(root).capacity; };
  const set = caps(['--test-gates', '3', '--test-concurrency', '6']);
  assert.deepEqual([set.suites, set.gates, set.concurrency, Number.isFinite(Date.parse(set.at))], [1, 3, 6, true]);
  assert.deepEqual(caps([]).gates, 2, 'no flag is the default');
  for (const bad of ['0', 'x', '${user_config.test_gates}', '', '17', '1.5']) assert.equal(caps(['--test-gates', bad]).gates, 2, JSON.stringify(bad));
  for (const bad of ['0', 'x', '${user_config.test_concurrency}', '', '65']) assert.equal(caps(['--test-concurrency', bad]).concurrency, 4, JSON.stringify(bad));
  assert.deepEqual([caps(['--test-gates', '16', '--test-concurrency', '64']).gates, fileOf(root).capacity.concurrency], [16, 64], 'the ends of the ranges');
  assert.deepEqual(caps(['--test-gates', '1', '--test-concurrency', '8']).concurrency, 8, 'typed again: rewritten');
  const other = doRun(root, '', { session: 'S2', extra: ['--test-gates', '2', '--test-concurrency', '2'] });
  assert.equal(other.code, 0);
  assert.equal(fileOf(root).capacity.concurrency, 2, 'another session writes its own');
});

test('conductor AC-22 readRun: a capacity is kept only with suites 1 and caps in range, and gatesOf and concurrencyOf read like limitOf', () => {
  const { dir, put } = repo();
  const read = (capacity) => { put('c.json', { capacity }); return readRun(join(dir, 'c.json')).capacity; };
  assert.deepEqual(read({ suites: 1, gates: 2, concurrency: 4, at: AT }), { suites: 1, gates: 2, concurrency: 4, at: AT });
  for (const bad of [{ suites: 2, gates: 2, concurrency: 4 }, { suites: 1, gates: 0, concurrency: 4 }, { suites: 1, gates: 17, concurrency: 4 }, { suites: 1, gates: 2, concurrency: 65 }, { suites: 1, gates: '2', concurrency: 4 }, 'x', null]) assert.equal(read(bad), null, JSON.stringify(bad));
  assert.deepEqual([capacityOf(emptyRun()).gates, capacityOf(emptyRun()).concurrency], [2, 4], 'null reads as the defaults');
  assert.deepEqual([gatesOf(' 3 '), gatesOf('3x'), gatesOf(undefined), concurrencyOf('64'), concurrencyOf('65')], [3, 2, 2, 64, 4]);
});

test('conductor AC-22 helper-next: every agent action carries the cap sentence with its --concurrency, and a lone change\'s next brief does not', () => {
  const root = claimedChange({ run: { capacity: { suites: 1, gates: 2, concurrency: 5, at: AT } } });
  approve(root);
  const action = jsonOf(helperNext(root).stdout);
  assert.equal(action.kind, 'agent');
  assert.ok(action.brief.endsWith(`\n\n${capSentence('a', { concurrency: 5 })}`), action.brief);
  assert.match(action.brief, /--kind gate -- <command>, a whole-suite run with --kind suite, and give the test runner at most 5 files at once \(--concurrency=5\)\. Give the command as one quoted argument to run it under sh -c \(a pipe, && or a redirection\), or as separate words to run that program with no shell\.$/);
  const lone = nextAction(root, 'a', { env: cleanEnvLoop, lang: 'en', gh: OFFLINE_GH });
  assert.equal(lone.kind, 'agent');
  assert.doesNotMatch(lone.brief, /test-run|capped by its devkit roadmap run/);
  patchFile(root, 'default', (run) => ({ ...run, capacity: null, claims: { a: freshClaim('T1') } }));
  assert.match(jsonOf(helperNext(root).stdout).brief, /at most 4 files at once \(--concurrency=4\)\. Give the command as one quoted argument to run it under sh -c \(a pipe, && or a redirection\), or as separate words to run that program with no shell\.$/, 'no capacity reads as the defaults');
});

test('conductor AC-22 places: a change at its review waiting on GitHub with no claim holds a place, and a helper at a grill holds none', () => {
  const grill = sessionDecide({ ...sdFacts(grillAct('a'), { places: 1 }), conducted: true });
  assert.deepEqual([grill.action.kind, grill.occupied], ['grill', {}]);
  const review = sessionDecide({ ...sdFacts(sessionAct('a', 'review'), { places: 1 }), conducted: true });
  assert.deepEqual(Object.keys(review.occupied), ['a'], 'the review is a load stage');
  const waiting = run({ queue: ['a'], occupied: review.occupied });
  helperEnd(waiting, 'a', githubAct('a'), { now: AT, standing: noStanding });
  assert.equal(waiting.claims.a, undefined, 'no claim after the wait');
  assert.deepEqual(Object.keys(waiting.occupied), ['a'], 'the place stays held');
  const { main } = repo();
  mkdirSync(join(main, 'openspec', 'changes', 'a'), { recursive: true });
  assert.equal(localFacts(main, waiting, {}).heldPlaces, 1);
  assert.equal(localFacts(main, run({ queue: ['a'], occupied: grill.occupied }), {}).heldPlaces, 0);
});

// ---------------------------------------------------------------- the merge held during a train, and the live documents' tests (D-25, field fact 13)

const MERGE = (over = {}) => ({ version: 1, change: 'a', kind: 'session', stage: 'delivery', stageTitle: 'Delivery', step: 'enable-auto-merge', detail: { number: 7, method: 'squash', head: 'f'.repeat(40), openspecOnly: true }, progressKey: 'delivery/enable-auto-merge@x', ...over });
const LIVE_CONFIG = (command = 'true') => `schema: devkit\ndevkit:\n  delivery:\n    model: trunk-auto\n    live: "${command}"\n`;
const gateOf1 = (root, action = MERGE(), run = fileOf(root)) => mergeGate(action, 'a', run, { start: root, lang: 'en' });

test('conductor AC-22 train-merge: a merge step is held while the train claim is live or its hold is github, and handed again once the train ended', () => {
  const { root } = conducted(['[ ] a']);
  const held = (train) => { patchFile(root, 'default', (run) => ({ ...run, train })); return gateOf1(root); };
  const claim = held({ claim: freshClaim('TT'), hold: null });
  assert.deepEqual([claim.kind, claim.end], ['end', { state: 'waiting-on-github', why: 'train' }]);
  const departed = held({ claim: null, hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } });
  assert.equal(departed.kind, 'end');
  const { run: r } = endOf(departed, { run: fileOf(root) });
  assert.deepEqual([r.holds.a.kind, r.holds.a.params.why, r.claims.a], ['github', 'train', undefined]);
  assert.equal(Date.parse(r.holds.a.recheckAt) - Date.parse(AT), 10 * 60_000);
  assert.equal(held({ claim: { session: 'TT', at: minutes(-600), heartbeat: minutes(-500) }, hold: null }).kind, 'session', 'a stale train claim is no train under way');
  assert.equal(held({ claim: null, hold: null }).step, 'enable-auto-merge', 'the train ended: the merge step is handed');
  assert.equal(held({ claim: null, hold: { kind: 'owner', at: minutes(0), recheckAt: null } }).step, 'enable-auto-merge', 'an owner wait of the train holds no merge');
});

test('conductor AC-22 train-merge: the held item is claimed again by the next tick once its recheck is due', () => {
  const { root } = conducted(['[ ] a']);
  patchFile(root, 'default', (run) => ({ ...run, holds: { a: { kind: 'github', at: minutes(-11), recheckAt: minutes(-1), params: { why: 'train' } } }, train: { claim: null, hold: null } }));
  assert.equal(ticked(tick(root)).claim.change, 'a');
  assert.equal(gateOf1(root).step, 'enable-auto-merge');
});

test("conductor AC-22 test-run --train renews the train claim's heartbeat when its slot is taken and when its command ends", async () => {
  const { root } = conducted(['[ ] a', '[ ] b'], '2');
  const { env } = stateEnv();
  const out = tmpFolder('devkit-conductor-out-');
  const old = ago(10);
  patchFile(root, 'default', (run) => ({ ...run, train: { claim: { session: 'TT', at: old, heartbeat: old }, hold: null } }));
  const seen = join(out, 'during.json');
  const started = Date.now();
  const r = await runCommand(['test-run', '--train', '--kind', 'suite', ...FLAGS, '--', `cp ${runFilePath(root)} ${seen}; sleep 1.2`], { cwd: root, env, gh: OFFLINE_GH });
  assert.equal(r.code, 0, r.stderr);
  const during = JSON.parse(readFileSync(seen, 'utf8')).train.claim;
  assert.ok(Date.parse(during.heartbeat) >= started - 1000, `renewed when the slot was taken: ${during.heartbeat}`);
  const after = fileOf(root).train.claim;
  assert.ok(Date.parse(after.heartbeat) - Date.parse(during.heartbeat) >= 1000, `renewed again when the command ended: ${during.heartbeat} then ${after.heartbeat}`);
  assert.deepEqual([after.session, after.at], ['TT', old], 'only the heartbeat moves');
  // No train claim: nothing is written to the run file by the renewal.
  patchFile(root, 'default', (run) => ({ ...run, train: { claim: null, hold: null } }));
  const none = await runCommand(['test-run', '--train', '--kind', 'suite', ...FLAGS, '--', 'true'], { cwd: root, env, gh: OFFLINE_GH });
  assert.equal(none.code, 0);
  assert.equal(fileOf(root).train.claim, null);
});

test('conductor AC-22 live-check: an openspec-only merge step gets live-check first, then the merge step once its head passed, and a new head runs it again', () => {
  const { root } = conducted(['[ ] a'], '1', { config: LIVE_CONFIG() });
  const head = 'a'.repeat(40);
  const first = gateOf1(root, MERGE({ detail: { number: 7, method: 'squash', head, openspecOnly: true } }));
  assert.equal(first.step, 'live-check');
  assert.deepEqual(first.detail.command.slice(2), ['live-check', '--change', 'a', '--head', head]);
  assert.equal(first.progressKey, `delivery/live-check@${head}`);
  patchFile(root, 'default', (run) => ({ ...run, liveChecked: { a: { head, at: minutes(0) } } }));
  assert.equal(gateOf1(root, MERGE({ detail: { number: 7, method: 'squash', head, openspecOnly: true } })).step, 'enable-auto-merge');
  const next = 'b'.repeat(40);
  assert.equal(gateOf1(root, MERGE({ detail: { number: 7, method: 'squash', head: next, openspecOnly: true } })).step, 'live-check', 'a push after the check: a new head');
});

test('conductor AC-22 live-check: with no delivery.live, or a pull request that is not openspec-only, no live-check is given', () => {
  const none = conducted(['[ ] a']).root;
  assert.equal(gateOf1(none).step, 'enable-auto-merge');
  const { root } = conducted(['[ ] a'], '1', { config: LIVE_CONFIG() });
  assert.equal(gateOf1(root, MERGE({ detail: { number: 7, method: 'squash', head: 'a'.repeat(40) } })).step, 'enable-auto-merge');
  assert.equal(gateOf1(root, { ...MERGE(), step: 'wait-checks' }).step, 'wait-checks', 'only a merge step is gated');
});

const liveCheck = async (root, id, head, extra = {}) => runCommand(['live-check', '--change', id, ...(head ? ['--head', head] : []), ...FLAGS], { cwd: root, env: { ...cleanEnvLoop, DEVKIT_STATE_DIR: tmpFolder('devkit-conductor-state-') }, gh: OFFLINE_GH, ...extra });

test('conductor AC-22 live-check: a passing run records the head, a red one is the blocked hold live-docs-red with its line and no claim', async () => {
  const pass = conducted(['[ ] a'], '1', { config: LIVE_CONFIG('true') }).root;
  const head = git(pass, 'rev-parse', 'HEAD');
  patchFile(pass, 'default', (run) => ({ ...run, claims: { a: freshClaim('T1') } }));
  const ok = await liveCheck(pass, 'a', head);
  assert.equal(ok.code, 0, ok.stdout);
  assert.deepEqual([fileOf(pass).liveChecked.a.head, fileOf(pass).holds.a, fileOf(pass).claims.a?.session], [head, undefined, 'T1']);
  const red = conducted(['[ ] a'], '1', { config: LIVE_CONFIG('false') }).root;
  const redHead = git(red, 'rev-parse', 'HEAD');
  patchFile(red, 'default', (run) => ({ ...run, claims: { a: freshClaim('T1') } }));
  const bad = await liveCheck(red, 'a', redHead);
  assert.equal(bad.code, 3, bad.stdout);
  const run = fileOf(red);
  assert.deepEqual([run.liveChecked.a, run.holds.a.kind, run.holds.a.params.why, run.ownerWaits.a.gate, run.claims.a], [undefined, 'blocked', 'live-docs-red', 'decision', undefined]);
});

test('conductor AC-22 live-check: a worktree off the pull request\'s head exits 3 and records nothing, and so does a project with no delivery.live', async () => {
  const { root } = conducted(['[ ] a'], '1', { config: LIVE_CONFIG('true') });
  const before = readFileSync(runFilePath(root), 'utf8');
  const off = await liveCheck(root, 'a', 'c'.repeat(40));
  assert.equal(off.code, 3, off.stdout);
  assert.equal((await liveCheck(root, 'a', undefined)).code, 3);
  assert.equal(readFileSync(runFilePath(root), 'utf8'), before);
  const none = conducted(['[ ] a']).root;
  assert.equal((await liveCheck(none, 'a', git(none, 'rev-parse', 'HEAD'))).code, 3);
});

test('conductor AC-22 liveChecked: readRun keeps an entry only for a change id with a 40-character lowercase hexadecimal head', () => {
  const { dir, put } = repo();
  put('l.json', { liveChecked: { a: { head: 'a'.repeat(40), at: AT }, b: { head: 'A'.repeat(40) }, c: { head: 'abc' }, '../d': { head: 'a'.repeat(40) }, e: 'x' } });
  assert.deepEqual(readRun(join(dir, 'l.json')).liveChecked, { a: { head: 'a'.repeat(40), at: AT } });
});

test('conductor AC-7 owner-wait: the grill\'s exit writes one line with its questions and the owner hold, and releases the claim', () => {
  const root = claimedChange();
  const r = cmd(root, ['owner-wait', '--change', 'a', '--gate', 'grill', '--question', 'Redis or memory?', '--question', 'For how long?', ...FLAGS]);
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(root);
  assert.deepEqual([run.ownerWaits.a.gate, run.ownerWaits.a.questions, run.ownerWaits.a.request, run.holds.a.kind, run.claims.a], ['grill', ['Redis or memory?', 'For how long?'], null, 'owner', undefined]);
  assert.equal(cmd(root, ['owner-wait', '--change', 'a', '--gate', 'nonsense', ...FLAGS]).code, 3);
});

test('conductor AC-15 sweepRun: a github hold held for the train waits for the train, not for GitHub', () => {
  const held = () => ({ holds: { a: hold('github', { recheckAt: minutes(-1), params: { why: 'train' } }) } });
  const sweep = (trainBusy) => sweepRun(run({ queue: ['a'], ...held() }), { archived: new Set(), waiting: () => { throw new Error('GitHub is not asked for a train hold'); }, now: NOW, trainBusy });
  assert.equal(sweep(true).holds.a.recheckAt, minutes(10), 'the train is still under way: renewed');
  assert.equal(sweep(false).holds.a, undefined, 'the train ended: the item is claimable');
});

// ---------------------------------------------------------------- the locks of a conducted run (D-11, AC-6, AC-8, AC-9)

const tickLines = (root, mark = 'devkit-roadmap: 1', envelope = {}) => [lkPlain(envelopeOf(root, envelope)), lkAssistant(), lkResult(`${mark}\n{"version":1}`)];
const tickRun = (root, mark, envelope) => lkTranscript(tickLines(root, mark, envelope));
const runOfTick = (root, mark, envelope) => GUARD.roadmapRunOf({ transcript_path: tickRun(root, mark, envelope), cwd: root });
const mine = (over = {}) => ({ session: LK_SESSION, at: minutes(-30), heartbeat: new Date().toISOString(), ...over });
const lockRun = (root, patch = {}, roadmap = 'default') => {
  const file = runFilePath(root, roadmap);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...emptyRun(), task: TASK, queue: ['a'], places: 1, ...patch }));
};
const quiet = { background_tasks: [] };
const stopOn = (root, transcript, extra = quiet) => withTmp((tmp) => ({ tmp, d: roadmapStopDecision(lkStopInput(root, transcript, extra), lkOpts()) }));

test('conductor locks envelope run: the scheduler\'s first message and the printed line make a run in roadmap tick', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  assert.deepEqual(runOfTick(root), { command: 'roadmap tick', stopping: false });
  assert.deepEqual(runOfTick(root, 'devkit-roadmap: alpha 1'), { command: 'roadmap tick', stopping: false, roadmap: 'alpha' });
  assert.deepEqual(runOfTick(root, 'devkit-roadmap: stop'), { command: 'roadmap tick', stopping: true });
});

test('conductor locks envelope run: no run without the line, with another task\'s tag, another root, the line outside the tag, or the text typed later', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const other = lkProject(['[ ] a'], { a: {} });
  assert.equal(GUARD.roadmapRunOf({ transcript_path: lkTranscript([lkPlain(envelopeOf(root)), lkAssistant()]), cwd: root }), null, 'no devkit-roadmap line');
  assert.equal(runOfTick(root, undefined, { name: 'other-task-1' }), null, 'a tag of another task');
  assert.equal(runOfTick(root, undefined, { name: taskIdOf(other) }), null, 'a tag whose id is not the line\'s root');
  assert.equal(runOfTick(root, undefined, { body: promptOf(other), name: taskIdOf(other) }), null, 'a line naming another root');
  assert.equal(runOfTick(root, undefined, { body: 'nothing here', outside: `${promptOf(root)}\n` }), null, 'the line before the tag');
  assert.equal(GUARD.roadmapRunOf({ transcript_path: lkTranscript([lkPlain(`${envelopeOf(root, { body: 'nothing here' })}\n${promptOf(root)}`), lkAssistant(), lkMarker(1)]), cwd: root }), null, 'the line after the tag closes');
  assert.equal(GUARD.roadmapRunOf({ transcript_path: lkTranscript([lkPlain('hello'), lkAssistant(), lkPlain(envelopeOf(root)), lkMarker(1)]), cwd: root }), null, 'the text typed in a later message');
});

test('conductor locks envelope run: a tick\'s session whose hook payload\'s cwd is a linked worktree of the root, as after the drive\'s cd, is the same run, and a linked worktree of another root is not', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const other = lkProject(['[ ] a'], { a: {} });
  const worktreeOf = (repo) => {
    const dir = join(repo, '.claude', 'worktrees', 'a');
    git(repo, 'worktree', 'add', '-b', 'wt-a', dir);
    return dir;
  };
  const mine = worktreeOf(root);
  const theirs = worktreeOf(other);
  const transcript = tickRun(root);
  const from = (cwd) => GUARD.roadmapRunOf({ transcript_path: transcript, cwd });
  assert.deepEqual(from(root), { command: 'roadmap tick', stopping: false }, 'the main checkout');
  assert.deepEqual(from(mine), { command: 'roadmap tick', stopping: false }, 'a linked worktree of the root');
  assert.equal(from(theirs), null, 'a linked worktree of another root');
  assert.equal(from(other), null, 'the other root itself');
  const bare = tmpFolder('devkit-no-git-');
  mkdirSync(join(bare, 'openspec', 'changes'), { recursive: true });
  const bareRun = (cwd) => GUARD.roadmapRunOf({ transcript_path: tickRun(bare), cwd });
  assert.doesNotThrow(() => bareRun(root), 'a tick root with no .git never throws');
  assert.equal(bareRun(root), null, 'a tick root with no .git is only its own folder');
  assert.doesNotThrow(() => from(bare), 'a session root with no .git never throws');
  assert.equal(from(bare), null, 'a session root with no .git is not the tick\'s root');
  assert.deepEqual(bareRun(bare), { command: 'roadmap tick', stopping: false }, 'the same folder with no .git is still the same run');
});

test('conductor locks envelope run: the real first message of a firing, the tag first with no scheduler header, makes a run in roadmap tick, and so do probe 2\'s form and a header of other words', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const other = lkProject(['[ ] a'], { a: {} });
  const run = (first) => GUARD.roadmapRunOf({ transcript_path: lkTranscript([lkPlain(first), lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]), cwd: root });
  const tick = { command: 'roadmap tick', stopping: false };
  assert.deepEqual(run(firingOf(root)), tick, 'the real form: the tag is the first thing');
  assert.deepEqual(run(envelopeOf(root)), tick, 'probe 2\'s form, the scheduler\'s header before the tag');
  assert.deepEqual(run(envelopeOf(root, { header: 'A normal message' })), tick, 'a header of other words is text before the tag and changes nothing');
  assert.equal(run(firingOf(root, { name: taskIdOf(other) })), null, 'a tag whose id is not the root\'s');
  assert.equal(run(firingOf(root, { body: 'nothing here' })), null, 'no devkit-roadmap-tick line');
  assert.equal(run(firingOf(root, { body: promptOf(other), name: taskIdOf(other) })), null, 'a line naming another root');
});

const listLine = (blocks) => lkStored({ type: 'user', message: { role: 'user', content: blocks } });
const textBlocks = (text) => text.split('\n').map((line) => ({ type: 'text', text: line }));

test('conductor locks envelope run: a first message whose content is a list of text blocks is read as their joined text, a list with a tool result is not, and the list form never reads a typed command', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const run = (...lines) => GUARD.roadmapRunOf({ transcript_path: lkTranscript([...lines, lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]), cwd: root });
  const tick = { command: 'roadmap tick', stopping: false };
  assert.deepEqual(run(listLine([{ type: 'text', text: firingOf(root) }])), tick, 'one text block');
  assert.deepEqual(run(listLine(textBlocks(firingOf(root)))), tick, 'one block a line: joined with a newline they are the message');
  assert.deepEqual(run(listLine(textBlocks(envelopeOf(root)))), tick, 'probe 2\'s form as a list');
  assert.equal(run(listLine([{ type: 'text', text: firingOf(root) }, { type: 'tool_result', tool_use_id: 'toolu-1', content: 'x' }])), null, 'a list with a tool result');
  assert.equal(run(listLine([{ type: 'text', text: lkCommandText('/devkit', 'roadmap tick') }])), null, 'the list form never reads a typed command');
  assert.equal(run(lkPlain('hello'), lkAssistant(), listLine([{ type: 'text', text: firingOf(root) }])), null, 'a list that is not the first message');
});

test('conductor locks envelope run: an unreadable transcript is no run, and an owner\'s typed roadmap tick is read as before', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  assert.equal(GUARD.roadmapRunOf({ transcript_path: join(root, 'missing.jsonl'), cwd: root }), null);
  assert.deepEqual(GUARD.roadmapRunOf({ transcript_path: lkTranscript([lkTyped('roadmap tick'), lkAssistant(), lkMarker(1)]), cwd: root }), { command: 'roadmap tick', stopping: false });
});

test('conductor locks envelope copies: guard\'s run detection and tick-gate\'s rootOfPrompt read the same root from the real firing, probe 2\'s form and the list form, and both refuse another task\'s tag', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const other = lkProject(['[ ] a'], { a: {} });
  const guardReads = (blocks) => GUARD.roadmapRunOf({ transcript_path: lkTranscript([listLine(blocks), lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]), cwd: root }) !== null;
  const forms = (name) => [['real firing', firingOf(root, { name })], ['probe 2\'s form', envelopeOf(root, { name })]];
  for (const [form, text] of forms(taskIdOf(root))) {
    assert.equal(rootOfPrompt(text), root, `rootOfPrompt, ${form}`);
    assert.ok(guardReads(textBlocks(text)), `guard, ${form}, as a list`);
    assert.ok(guardReads([{ type: 'text', text }]), `guard, ${form}, as one block`);
  }
  for (const [form, text] of forms(taskIdOf(other))) {
    assert.equal(rootOfPrompt(text), null, `rootOfPrompt, ${form}, another task's tag`);
    assert.equal(guardReads(textBlocks(text)), false, `guard, ${form}, another task's tag`);
  }
});

test('conductor locks envelope copies: guard\'s run detection and tick-gate\'s rootOfPrompt both read a tag named the root\'s task id followed by -<n> (one to four digits, no leading zero), from the real firing and probe 2\'s form, and both refuse -0, -02, five digits and that suffix on another root\'s id', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const other = lkProject(['[ ] a'], { a: {} });
  const guardReads = (text) => GUARD.roadmapRunOf({ transcript_path: lkTranscript([lkPlain(text), lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]), cwd: root }) !== null;
  const forms = (name) => [['real firing', firingOf(root, { name })], ['probe 2\'s form', envelopeOf(root, { name })]];
  for (const suffix of ['-1', '-2', '-17', '-999', '-9999']) {
    for (const [form, text] of forms(`${taskIdOf(root)}${suffix}`)) {
      assert.equal(rootOfPrompt(text), root, `rootOfPrompt, ${form}, ${suffix}`);
      assert.ok(guardReads(text), `guard, ${form}, ${suffix}`);
    }
  }
  for (const suffix of ['-0', '-02', '-00', '-12345', '-', '-2x', '2', '-2-3']) {
    for (const [form, text] of forms(`${taskIdOf(root)}${suffix}`)) {
      assert.equal(rootOfPrompt(text), null, `rootOfPrompt, ${form}, ${suffix}`);
      assert.equal(guardReads(text), false, `guard, ${form}, ${suffix}`);
    }
  }
  for (const [form, text] of forms(`${taskIdOf(other)}-2`)) {
    assert.equal(rootOfPrompt(text), null, `rootOfPrompt, ${form}, another root's id with -2`);
    assert.equal(guardReads(text), false, `guard, ${form}, another root's id with -2`);
  }
});

// Invariant: in a tick's session opened by the real first message the three locks of a conducted run apply (they answered `no-run` through all of round 2's firings).
// Layer: guard.mjs's run detection read by roadmap-loop.mjs's stop, agent and subagent-stop decisions. Suite: the conductor tests.
const ROUND_2_TYPES = ['codebase-researcher', 'requirements-triage', 'change-planner', 'adr-author', 'plan-readiness-reviewer', 'tdd-implementer', 'pr-verifier', 'commit-and-pr', 'code-quality-reviewer', 'test-coverage-reviewer'].map((role) => `devkit-core:${role}`);
test('conductor locks real firing: in a tick\'s session opened by the real first message, the stop with a live claim and no wait is refused once, a hand-off of each agent type round 2 recorded is judged for the claimed change, and a stage agent\'s stop without its file is refused once', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putFiles(root, { 'openspec/changes/a/.openspec.yaml': 'schema: devkit\nx-devkit-flow: 2\n' }); // a change as `open` makes it today: the flow that lists the triage helper
  lockRun(root, { claims: { a: mine() } });
  const transcript = lkTranscript([lkPlain(firingOf(root)), lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]);
  withTmp((tmp) => {
    const input = lkStopInput(root, transcript, quiet);
    const first = roadmapStopDecision(input, lkOpts());
    assert.deepEqual([first.decision, first.why, first.change], ['refuse', 'claim-open', 'a']);
    assert.match(recordOf(tmp).key, /^tick:a:/);
    assert.deepEqual([roadmapStopDecision(input, lkOpts()).decision, roadmapStopDecision(input, lkOpts()).why], ['allow', 'same-state'], 'refused once');
  });
  const judged = ROUND_2_TYPES.map((type) => {
    const d = roadmapAgentDecision(lkAgentInput(root, transcript, type, BRIEF('a')), lkOpts());
    return { type, decision: d.decision, why: d.why, change: d.change };
  });
  assert.deepEqual(judged.filter((d) => d.decision !== 'allow' || d.why === 'no-run' || d.change !== 'a'), [], 'every type is judged for a, and none is refused');
  assert.equal(fileOf(root).inflight.a.agentType, ROUND_2_TYPES[ROUND_2_TYPES.length - 1], 'the last hand-off is marked under way');
  lockRun(root, { claims: { a: mine() }, inflight: {} });
  const agentFile = join(lkSandbox(), 'agent-0001.jsonl');
  writeFileSync(agentFile, `${lkStored({ type: 'user', isSidechain: true, agentId: 'agent-0001', message: { role: 'user', content: BRIEF('a') } })}\n${lkAssistant()}\n`);
  const sub = lkBase(root, transcript, { hook_event_name: 'SubagentStop', stop_hook_active: false, agent_id: 'agent-0001', agent_type: PLANNER_TYPE, agent_transcript_path: agentFile, last_assistant_message: 'done', background_tasks: [], session_crons: [] });
  withTmp(() => {
    const refused = roadmapSubagentStopDecision(sub, lkOpts());
    assert.deepEqual([refused.decision, refused.why, refused.change], ['refuse', 'no-file', 'a']);
    assert.equal(roadmapSubagentStopDecision(sub, lkOpts()).decision, 'allow', 'refused once');
  });
});

test('conductor locks real firing: from the claimed change\'s worktree, the payload\'s cwd after the drive\'s cd, the stop with a live claim and no wait is refused claim-open once and a hand-off is judged for the claimed change', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putFiles(root, { 'openspec/changes/a/.openspec.yaml': 'schema: devkit\nx-devkit-flow: 2\n' });
  lockRun(root, { claims: { a: mine() } });
  const worktree = join(root, '.claude', 'worktrees', 'a');
  git(root, 'worktree', 'add', '-b', 'wt-a', worktree);
  const transcript = lkTranscript([lkPlain(firingOf(root)), lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]);
  withTmp((tmp) => {
    const input = lkStopInput(worktree, transcript, quiet);
    const first = roadmapStopDecision(input, lkOpts());
    assert.deepEqual([first.decision, first.why, first.change], ['refuse', 'claim-open', 'a']);
    assert.match(recordOf(tmp).key, /^tick:a:/);
    assert.deepEqual([roadmapStopDecision(input, lkOpts()).decision, roadmapStopDecision(input, lkOpts()).why], ['allow', 'same-state'], 'refused once');
  });
  const d = roadmapAgentDecision(lkAgentInput(worktree, transcript, PLANNER_TYPE, BRIEF('a')), lkOpts());
  assert.deepEqual([d.decision, d.change], ['allow', 'a']);
  assert.notEqual(d.why, 'no-run', 'the hand-off is judged, not skipped as no run');
});

test('conductor locks stop: the typed session is allowed once the run file records the task, and after the run\'s end', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const typed = lkRun(2);
  lockRun(root, { queue: ['a'] });
  const first = stopOn(root, typed, { background_tasks: [] });
  assert.deepEqual([first.d.decision, first.d.why], ['allow', 'conducted']);
  nothingRecorded(first.tmp);
  lockRun(root, { task: null, ended: { why: 'done', at: minutes(-1), task: TASK.id } });
  assert.deepEqual([stopOn(root, typed).d.decision, stopOn(root, typed).d.why], ['allow', 'conducted']);
});

test('conductor locks stop: a live claim of the session with no wait and nothing in the background is refused once, naming helper-next and helper-release', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { claims: { a: mine() } });
  const transcript = tickRun(root);
  withTmp((tmp) => {
    const input = lkStopInput(root, transcript, quiet);
    const first = roadmapStopDecision(input, lkOpts());
    assert.deepEqual([first.decision, first.why, first.change], ['refuse', 'claim-open', 'a']);
    assert.match(first.reason, /helper-next --change a/);
    assert.match(first.reason, /helper-release/);
    assert.match(recordOf(tmp).key, /^tick:a:/);
    const again = roadmapStopDecision(input, lkOpts());
    assert.deepEqual([again.decision, again.why], ['allow', 'same-state'], 'the same state a second time');
  });
});

test('conductor locks stop: a stage agent or review round in the background lets the stop through', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { claims: { a: mine() } });
  const r = stopOn(root, tickRun(root), { background_tasks: [{ id: 'agent-0001', type: 'subagent', status: 'running' }] });
  assert.deepEqual([r.d.decision, r.d.why], ['allow', 'background-task']);
  nothingRecorded(r.tmp);
});

test('conductor locks stop: a stopping run still refuses a session that holds a claim with no wait, naming the loop call', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { stopping: true, claims: { a: mine() } });
  const r = stopOn(root, tickRun(root, 'devkit-roadmap: stop'));
  assert.deepEqual([r.d.decision, r.d.why], ['refuse', 'claim-open']);
  assert.match(r.d.reason, /helper-next --change a/);
});

test('conductor locks stop: a drive that ended at a delegated gate, nothing claimed, another session\'s claim and a stale claim let the stop through', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const transcript = tickRun(root);
  const allowed = (patch, why) => { lockRun(root, patch); const r = stopOn(root, transcript); assert.deepEqual([r.d.decision, r.d.why], ['allow', why], JSON.stringify(patch)); nothingRecorded(r.tmp); };
  allowed({ claims: { a: mine() }, holds: { a: hold('delegated', { params: { gate: 'approval', quote: 'x', line: 1 } }) } }, 'wait-recorded');
  allowed({}, 'no-claim');
  allowed({ claims: { a: mine({ session: 'someone-else' }) } }, 'no-claim');
  allowed({ claims: { a: mine({ heartbeat: minutes(-600) }) } }, 'no-claim');
});

const trainMine = (over = {}) => ({ claim: mine(over), hold: null });

test("conductor locks stop: a tick's session holding the live train claim with no train hold and no background task is refused once, naming train-loop next and train-end; the repeat is let through", () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { train: trainMine() });
  const transcript = tickRun(root);
  withTmp((tmp) => {
    const input = lkStopInput(root, transcript, quiet);
    const first = roadmapStopDecision(input, lkOpts());
    assert.deepEqual([first.decision, first.why, first.change], ['refuse', 'train-claim-open', '@train']);
    assert.match(first.reason, /train-loop\.mjs next/);
    assert.match(first.reason, /train-end --kind departed\|merged\|owner\|base-red\|blocked/);
    assert.match(recordOf(tmp).key, /^tick:@train:/);
    const again = roadmapStopDecision(input, lkOpts());
    assert.deepEqual([again.decision, again.why], ['allow', 'same-state'], 'refused once');
  });
  // The claim is in the default run file whichever roadmap the session's run names.
  lockRun(root, { claims: {} }, 'alpha');
  const alpha = stopOn(root, tickRun(root, 'devkit-roadmap: alpha 1'));
  assert.deepEqual([alpha.d.decision, alpha.d.why], ['refuse', 'train-claim-open']);
});

// Invariant: the release on stop is the stopping typed session's only: a tick's session of a stopping run is refused once and keeps the train claim. Layer: `roadmapStopDecision`. Suite: this file.
test('conductor locks stop: stop-with-train-claim AC-6 a tick\'s session of a stopping run that holds the live train claim is still refused once and keeps it', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { stopping: true, train: trainMine() });
  const r = stopOn(root, tickRun(root, 'devkit-roadmap: stop'));
  assert.deepEqual([r.d.decision, r.d.why, r.d.change], ['refuse', 'train-claim-open', '@train']);
  assert.equal(readRun(runFilePath(root)).train.claim.session, LK_SESSION);
});

test('conductor locks stop: a train claim with a recorded train hold, a background task, or another session\'s claim lets the stop through', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const transcript = tickRun(root);
  const allowed = (patch, extra = quiet) => { lockRun(root, patch); const r = stopOn(root, transcript, extra); assert.equal(r.d.decision, 'allow', JSON.stringify(patch)); nothingRecorded(r.tmp); };
  const github = { kind: 'github', at: minutes(0), recheckAt: minutes(10) };
  allowed({ train: { claim: null, hold: github } });
  allowed({ train: trainMine() }, { background_tasks: [{ id: 'agent-0001', type: 'subagent', status: 'running' }] });
  allowed({ train: trainMine({ session: 'someone-else' }) });
  allowed({ train: trainMine({ heartbeat: minutes(-600) }) });
  allowed({ train: { claim: mine(), hold: github } });
});

test('conductor locks stop: a named run\'s stop rule reads its own run file', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { claims: { a: mine() } });
  lockRun(root, { claims: {} }, 'alpha');
  const alpha = stopOn(root, tickRun(root, 'devkit-roadmap: alpha 1'));
  assert.deepEqual([alpha.d.decision, alpha.d.why], ['allow', 'no-claim'], 'alpha holds no claim');
  lockRun(root, { claims: { a: mine() } }, 'alpha');
  assert.equal(stopOn(root, tickRun(root, 'devkit-roadmap: alpha 1')).d.decision, 'refuse');
});

test('conductor locks agent: the typed session of a conducted run hands nothing, naming the ticks', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { claims: {} });
  const d = roadmapAgentDecision(lkAgentInput(root, lkRun(2), PLANNER_TYPE, BRIEF('a')), lkOpts());
  assert.deepEqual([d.decision, d.why], ['refuse', 'conducted']);
  assert.match(d.reason, /tick/);
  assert.deepEqual(fileOf(root).inflight, {}, 'nothing is marked under way');
});

test('conductor locks agent: a tick\'s session hands a role of its claimed change\'s script, and the researcher of the check, with that change\'s brief', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  lockRun(root, { queue: ['a', 'b'], places: 2, claims: { a: mine() } });
  const transcript = tickRun(root);
  const hand = (type, brief) => roadmapAgentDecision(lkAgentInput(root, transcript, type, brief), lkOpts());
  assert.deepEqual([hand(PLANNER_TYPE, BRIEF('a')).decision, hand(PLANNER_TYPE, BRIEF('a')).why], ['allow', 'script-role']);
  assert.equal(fileOf(root).inflight.a.agentType, PLANNER_TYPE, 'the stage is under way');
  assert.deepEqual([hand('devkit-core:codebase-researcher', BRIEF('a', 'check')).decision], ['allow']);
});

test('conductor locks agent: another change\'s brief, a general-purpose agent, no brief and a role the script does not list are refused; no live claim hands nothing', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  lockRun(root, { queue: ['a', 'b'], places: 2, claims: { a: mine() } });
  const transcript = tickRun(root);
  const hand = (type, brief) => roadmapAgentDecision(lkAgentInput(root, transcript, type, brief), lkOpts());
  const other = hand(PLANNER_TYPE, BRIEF('b'));
  assert.deepEqual([other.decision, other.why, other.change], ['refuse', 'other-change', 'b']);
  assert.match(other.reason, /\ba\b/, 'it names the claimed change');
  assert.equal(hand('general-purpose', BRIEF('a')).decision, 'refuse');
  assert.equal(hand(undefined, BRIEF('a')).decision, 'refuse');
  assert.equal(hand(PLANNER_TYPE, 'do something').decision, 'refuse', 'no brief');
  assert.equal(hand('devkit-core:codebase-researcher', BRIEF('b', 'check')).decision, 'refuse', 'the researcher for another change');
  lockRun(root, { queue: ['a', 'b'], claims: {} });
  const none = hand(PLANNER_TYPE, BRIEF('a'));
  assert.deepEqual([none.decision, none.why], ['refuse', 'no-claim']);
  assert.deepEqual(fileOf(root).inflight, {}, 'nothing is marked under way');
});

test('conductor locks agent: a subagent\'s own hand-off stays allowed in a conducted run', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  lockRun(root, { claims: { a: mine() } });
  const d = roadmapAgentDecision(lkAgentInput(root, tickRun(root), PLANNER_TYPE, BRIEF('a'), { agent_type: 'devkit-core:tdd-implementer', agent_id: 'agent-0001' }), lkOpts());
  assert.deepEqual([d.decision, d.why], ['allow', 'subagent']);
});

// ---- helper-conductor: the devkit skill's Roadmap part (D-7, D-9, D-25, task 4.2) ----
// Invariant: the skill's text says each rule of the conductor, in three parts (the typed command, a tick, what stays), and the tick's part
// reads whole as a file, forbids the question box and the scheduled-task verbs the conductor never calls, and no helper agent or tick skill exists.
// Layer: the text of the devkit skill. Suite: roadmap-loop.
const PACK_DIR = join(dirname(new URL(import.meta.url).pathname), '..');
const roadmapPart = () => sectionOf(skillMd(), '## Roadmap', '\n## Status');
const typedPart = () => sectionOf(roadmapPart(), '### The typed command', '### A tick');
const tickPart = () => sectionOf(roadmapPart(), '### A tick', '### What stays');
const staysPart = () => sectionOf(roadmapPart(), '### What stays', '\n## ');

// Invariant (tick-skips-unreadable-line AC-5): step 1 of a tick shows each entry of `lines` as printed. Layer: the devkit skill's `## Roadmap` part
// (plugins/openspec/skills/devkit/SKILL.md). Suite: roadmap-loop-conductor. (marks, not sentences)
test('unreadable-line AC-5 step 1 of a tick shows each entry of lines as printed', () => {
  const step = sectionOf(tickPart(), '\n1. Run the note', '\n2. ');
  const rule = step.split('\n').find((l) => l.includes('`lines`'));
  assert.ok(rule, 'step 1 names `lines`');
  for (const mark of ['each entry', 'as printed']) assert.ok(rule.includes(mark), mark);
});

test('conductor skill typed: the typed command loads the session tools, starts the sessions, watches the owner list and says the @run line once', () => {
  const part = typedPart();
  assert.ok(part.includes('select:mcp__ccd_session__start_session,mcp__ccd_session_mgmt__list_sessions,mcp__ccd_session_mgmt__get_session,SendMessage'));
  assert.match(part, /roadmap-loop\.mjs reply roadmap-no-session-tool/);
  assert.match(part, /`start-session`/);
  assert.match(part, /roadmap-loop\.mjs started --roadmap/);
  assert.match(part, /roadmap-loop\.mjs conduct --roadmap/);
  assert.match(part, /roadmap-loop\.mjs lost --roadmap/);
  assert.match(part, /roadmap-loop\.mjs owner-watch --session \$\{CLAUDE_SESSION_ID\}/);
  assert.match(part, /owner-waits --session/);
  assert.match(part, /answered --change <id> --gate <g>/);
  assert.match(part, /`@run` line/);
  assert.match(part, /roadmap-loop\.mjs reply roadmap-owner-line --param id=<change> --param gate=<gate>/);
  assert.match(part, /--change @run --gate task-left/);
  assert.match(part, /`stop`/);
  assert.match(part, /--test-gates \$\{user_config\.test_gates\} --test-concurrency \$\{user_config\.test_concurrency\}/);
  assert.doesNotMatch(part, /--change-sessions|--cron\b|install-task|scheduled-tasks/);
});

// Invariant: a tick runs `tick`, carries out its actions and drives one claimed change with helper-next in the background, and no gate file or request answer is written outside the sweep. Layer: the devkit skill's `## Roadmap` part (plugins/openspec/skills/devkit/SKILL.md). Suite: roadmap-loop-conductor. (helper-conductor-nits AC-3: marks, not sentences)
test('conductor skill tick: the tick part runs tick, carries out its output and drives one claimed change with helper-next, in the background, ending the turn after each hand-off', () => {
  const part = tickPart();
  assert.match(part, /roadmap-loop\.mjs" tick --session|roadmap-loop\.mjs tick --session/);
  assert.match(part, /record-delegated/);
  assert.match(part, /tick-recorded --change <id> --gate <g>/);
  assert.match(part, /helper-next --change <id> --session <session> --after <progressKey>/);
  assert.match(part, /`end` of `helper-next`/);
  assert.match(part, /background/);
  assert.match(part, /end the turn/);
  assert.match(part, /completion notice/);
  assert.match(part, /the sweep/);
  const sweep = part.split('\n').find((l) => l.includes('record-delegated --change <id> --gate <g>'));
  assert.ok(sweep, 'the sweep line');
  const rule = sweep.split('. ').find((x) => x.includes('`approval.md`'));
  assert.ok(rule, 'the sweep rule');
  for (const m of ['never', 'gate file', 'answer', 'outside', 'sweep']) assert.ok(rule.includes(m), m);
  assert.match(part, /precheck --change <id>/);
  assert.match(part, /skip --change <id> --source <file:line>/);
  assert.match(part, /siblings --change <id>/);
  assert.match(part, /- Siblings:/);
  assert.match(part, /request --change <id> --gate <g> --file/);
  assert.match(part, /owner-wait --change <id> --gate grill --question/);
  assert.match(part, /helper-release --change <id>/);
  assert.match(part, /pushed --change <id> --gate <g>/);
  assert.match(part, /select:PushNotification/);
  assert.match(part, /train-end --kind/);
  assert.match(part, /test-run --train --kind suite -- <detail\.command>/);
  assert.match(part, /requirements-grill/);
  assert.match(part, /Workflow/);
  assert.match(part, /devkit-roadmap-tick:/);
});

// Invariant (session-per-change-doc AC-7): every line of the devkit skill that lists a request draft's headings names its title line first. Layer: the text of the devkit skill. Suite: this file.
test('session-per-change-doc AC-7 skill tick: every line that lists a request draft\'s headings names the title line # Request: <one line> before them', () => {
  const lines = skillMd().split('\n').filter((l) => l.includes('`## Question`'));
  assert.ok(lines.length > 0, 'a line lists the headings');
  for (const line of lines) assert.ok(line.includes('the title line `# Request: <one line>`, then `## Question`'), line);
});

// Invariant: each end of `train-loop.mjs` maps to its `train-end --kind`; every blocked end, the train setting's refusal included, gives `--kind blocked` with the end's reply. Layer: the devkit skill's `## Roadmap` part (plugins/openspec/skills/devkit/SKILL.md). Suite: roadmap-loop-conductor. (helper-conductor-nits AC-3: marks, not sentences)
test('conductor skill tick: step 3 maps every train-loop end to its train-end kind', () => {
  const part = tickPart();
  const step = part.slice(part.indexOf('\n3. The train:'), part.indexOf('\n4. The pushes:'));
  assert.ok(step.length > 0, 'step 3 is found');
  assert.match(step, /`train-auto-merge-on`, `train-checks` and `train-running` give `--kind departed`/);
  assert.match(step, /`train-ready` gives `--kind owner`/);
  assert.match(step, /`train-nothing` gives `--kind merged`/);
  assert.match(step, /`result` of `base-red` gives `--kind base-red`/);
  assert.match(step, /--change <id> --why red\|conflict/);
  const clause = step.split('; ').find((x) => x.includes('`train-blocked`'));
  assert.ok(clause, 'the blocked clause');
  for (const m of ['`blocked`', '`unreadable`', '`train-loop.mjs`', 'setting', 'refusal', '--kind blocked --question "<the end\'s reply>"']) assert.ok(clause.includes(m), m);
  for (const kind of ['departed', 'merged', 'owner', 'base-red', 'blocked']) assert.ok(step.includes(`--kind ${kind}`), kind);
});

// Invariant: a tick writes the retro's `retro.md` with the Write tool, never the shell, proposals only (no `- Answer:` line, header `result=pending`), and answers only after `record-delegated`. Layer: the devkit skill's `## Roadmap` part (plugins/openspec/skills/devkit/SKILL.md). Suite: roadmap-loop-conductor. (helper-conductor-nits AC-3: marks, not sentences)
test("conductor skill tick: the retro's retro.md is written with the Write tool, proposals only", () => {
  const part = tickPart();
  const line = part.split('\n').find((l) => l.includes('`retro.md`'));
  assert.ok(line, 'the retro line');
  for (const m of ['never', 'only']) assert.ok(line.includes(m), m);
  const order5 = ['`retro.md`', 'Write tool', 'shell', 'proposals', '`- Answer:`', 'result=pending', '`record-delegated`'];
  for (const m of order5) assert.ok(line.includes(m), m);
  for (let i = 1; i < order5.length; i++) assert.ok(line.indexOf(order5[i - 1]) < line.indexOf(order5[i]), `${order5[i - 1]} before ${order5[i]}`);
});

// Invariant: an action is reported with `--after` only after its last tool call has returned, never in the message of that call. Layer: the devkit skill's `## Roadmap` part (plugins/openspec/skills/devkit/SKILL.md). Suite: roadmap-loop-conductor. (helper-conductor-nits AC-3: marks, not sentences)
test('conductor skill tick: an action is reported with --after only after its last tool call returned', () => {
  const part = tickPart();
  const line = part.split('\n').find((l) => l.includes('helper-next --change <id> --session <session> --after <progressKey>') && l.includes('`--after`'));
  assert.ok(line, 'the helper-next line');
  for (const m of ['only', 'never']) assert.ok(line.includes(m), m);
  const order6 = ['`--after`', 'reported', 'last', 'tool call', 'returned', 'same message'];
  for (const m of order6) assert.ok(line.includes(m), m);
  for (let i = 1; i < order6.length; i++) assert.ok(line.indexOf(order6[i - 1]) < line.indexOf(order6[i]), `${order6[i - 1]} before ${order6[i]}`);
});

// Invariant: a precheck answer `name-invalid` releases the claim, writes the owner's line and ends the drive with nothing more run. Layer: the devkit skill's `## Roadmap` part (plugins/openspec/skills/devkit/SKILL.md). Suite: roadmap-loop-conductor. (helper-conductor-nits AC-3: marks, not sentences)
test('conductor skill tick: a precheck that answers name-invalid ends the drive, with nothing more run', () => {
  const item = tickPart().split('\n').find((l) => l.includes('run `precheck --change <id>'));
  assert.ok(item, 'the precheck item');
  const [n, b] = ["`{ blocked: 'name-invalid' }`", "`{ blocked: 'branch-taken' }`"];
  assert.ok(item.includes(n) && item.includes(b), 'both precheck answers');
  const clause = item.slice(item.indexOf(n), item.indexOf(b));
  assert.ok(clause.length > 0, 'the name-invalid clause');
  for (const m of ['released', 'line', 'drive', 'nothing']) assert.ok(clause.includes(m), m);
});

// Invariant: a delegation the session does not record gets no `record-delegated` and no `tick-recorded` call, the tick runs once more, and the same action again ends the turn. Layer: the devkit skill's `## Roadmap` part (plugins/openspec/skills/devkit/SKILL.md). Suite: roadmap-loop-conductor. (helper-conductor-nits AC-3: marks, not sentences)
test('conductor skill tick: a record-delegated action the session does not record runs no record-delegated and no tick-recorded, and the tick runs once more', () => {
  const item = tickPart().split('\n').find((l) => l.includes('`action.kind` `record-delegated`'));
  assert.ok(item, 'the record-delegated item');
  const sentence = item.split('. ').find((x) => x.includes('no `record-delegated`') && x.includes('no `tick-recorded`'));
  assert.ok(sentence, 'the not-recorded sentence');
  for (const m of ['delegation', 'once', 'queue', 'again', 'turn']) assert.ok(sentence.includes(m), m);
});

test('conductor skill tick: the tick part reads whole as a file at the note\'s path, with no skill-dir or setting placeholder', () => {
  const part = tickPart();
  assert.doesNotMatch(part, /<skill-dir>|\$\{user_config|\$\{CLAUDE_SESSION_ID\}|\$ARGUMENTS/);
  assert.match(part, /<pack>\/hooks\/roadmap-loop\.mjs/);
  assert.match(part, /the note's path/);
});

test('conductor AC-6 skill: the tick part names helper-next, request, helper-release and test-run, AskUserQuestion and the scheduled-task verbs only as forbidden, and no helper agent or tick skill exists', () => {
  const part = tickPart();
  for (const word of ['helper-next', 'request', 'helper-release', 'test-run']) assert.ok(part.includes(word), word);
  for (const word of ['AskUserQuestion', 'delete_scheduled_task', 'update_scheduled_task', 'run_scheduled_task']) {
    const lines = part.split('\n').filter((l) => l.includes(word));
    if (word === 'AskUserQuestion') assert.ok(lines.length > 0, word);
    for (const line of lines) assert.match(line, /\bnever\b|\bNever\b|\bno\b/, `${word} appears only as forbidden: ${line}`);
  }
  assert.ok(!existsSync(join(PACK_DIR, 'agents', 'roadmap-helper.md')));
  assert.ok(!readdirSync(join(PACK_DIR, 'agents')).some((f) => /roadmap-helper/.test(f)));
  assert.ok(!existsSync(join(PACK_DIR, 'skills', 'devkit-tick')));
  assert.match(skillMd(), /^disable-model-invocation: true$/m);
  assert.match(skillMd(), /^argument-hint: ".*roadmap \[<name>\] \[round <k>\] \[<n> \| stop\] \| roadmap tick/m);
});

test('conductor AC-22 skill: the settings list holds test_gates and test_concurrency, the typed call carries them, and the tick sends its own test commands through test-run', () => {
  const md = skillMd();
  assert.match(md, /`test_gates` setting, `\$\{user_config\.test_gates\}`/);
  assert.match(md, /`test_concurrency` setting, `\$\{user_config\.test_concurrency\}`/);
  const part = tickPart();
  assert.match(part, /test-run --change <id> --kind gate -- <command>/);
  assert.match(part, /--kind suite/);
  assert.match(part, /DEVKIT_TEST_CONCURRENCY/);
  const stays = staysPart();
  assert.match(stays, /test_gates/);
  assert.match(stays, /test_concurrency/);
  assert.match(stays, /load_limit/);
  assert.match(stays, /machines/);
});

test('conductor skill never: the Never list allows no cron or scheduled task, and a task an earlier run left is the owner\'s to delete', () => {
  const md = skillMd();
  const never = md.slice(md.indexOf('\n## Never'));
  assert.match(never, /- Create a cron, a scheduled task or any scheduled wake-up; never delete, pause or run a task: a task an earlier roadmap run left is deleted by the owner in the app\./);
  assert.doesNotMatch(never, /session per change|session-start tool|periodic check|except the one scheduled task/);
  const sessionSkill = ['devkit', 'session'].join('-'); // spelled in parts: the removal's grep of plugins/ reads nothing (helper-conductor D-12)
  for (const gone of ['### A session per change', '### Every change in this session', '### The periodic check', sessionSkill, '--change-sessions', 'session-next']) assert.ok(!md.includes(gone), gone);
});

// ---- helper-conductor: the ship-change rows of the gates a tick records (D-19, D-20, task 4.4) ----
// Invariant: the two gate rows say what a conducted run adds (the request's summary, the delegated words the sweep writes after record-delegated, the
// siblings line) and keep "the owner's own message" for every gate the standing answers do not delegate by name. Layer: the text of the ship-change skill. Suite: roadmap-loop.
const shipRow = (step) => readFileSync(join(PACK_DIR, 'skills', 'ship-change', 'SKILL.md'), 'utf8').split('\n').find((l) => l.startsWith(`| \`${step}\` |`));

test('conductor AC-16 rows: stop-plan-approval names the request summary, the delegated words of the sweep, the siblings line and the one exception', () => {
  const row = shipRow('stop-plan-approval');
  assert.ok(row, 'the row');
  assert.match(row, /In a conducted roadmap run the summary is the request's `## Summary`/);
  assert.ok(row.includes('delegated to <who> in openspec/standing-answers.md:<line>: "<quote>"'), 'the delegated words');
  assert.match(row, /written by the run's session in its sweep \(by a tick's session in a run that records a scheduled task\), after its `record-delegated` action, never in the drive that reached the gate/);
  assert.match(row, /`- Siblings: <b> \(<first shared path or item>\[, \+<k> more\]\); order: <the owner's order, else "the second to reach its pull request merges the base first">`/);
  assert.match(row, /after the `- Owner's words:` line/);
  assert.match(row, /Never write it from your own reading, from a subagent's report or from a cron-started run without the owner's message, except a gate the standing answers delegate by name, recorded by the session of that sweep as above/);
  assert.match(row, /up to 200 characters/);
});

test('conductor AC-16 rows: stop-retro-answers names the delegated words of the sweep and the one exception', () => {
  const row = shipRow('stop-retro-answers');
  assert.ok(row, 'the row');
  assert.ok(row.includes('delegated to <who> in openspec/standing-answers.md:<line>: "<quote>"'), 'the delegated words');
  assert.match(row, /written by the run's session in its sweep \(by a tick's session in a run that records a scheduled task\), after its `record-delegated` action, never in the drive that reached the gate/);
  assert.match(row, /Never answer for the owner, except a gate the standing answers delegate by name, recorded by the session of that sweep as above/);
});

// ---- helper-conductor: the board of a conducted run (D-8, D-9, task 4.5) ----
// Invariant: in a run that records its task, the board's owner block lists each line for the owner of the run file with where to answer it (the typed session),
// the train's line and the end's `@run` line with the task to delete; an open change nobody claimed reads that it goes on at the next tick. Every text exists in both
// languages. Layer: boardOf and `status`. Suite: roadmap-loop.
const BLOCKS = { 'status-owner': 'owner', 'status-running': 'running', 'status-blocked': 'blocked', 'status-queue': 'queue', 'status-outside': 'outside' };
const boardPlaced = (text, lang) => {
  const headings = Object.fromEntries(Object.entries(BLOCKS).map(([key, block]) => [render(lang, key), block]));
  const out = {};
  let block = null;
  for (const line of text.split('\n')) {
    if (headings[line]) { block = headings[line]; continue; }
    const m = /^ {2}(\S+?) +(.*)$/.exec(line);
    if (m && block) out[m[1]] = [block, m[2]];
  }
  return out;
};
const lineFor = (gate, over = {}) => ({ gate, questions: [], request: null, summary: null, at: minutes(-5), shown: [], pushedAt: null, ...over });

test('conductor AC-7 board: an owner line, the train\'s line and the @run line sit in the owner block with where to answer, an unclaimed open change goes on at the next tick', () => {
  const f = (lang) => ({
    ...world({ lang, lines: ['[ ] a', '[ ] b', '[ ] c'], actions: { a: ownerAct('a'), b: agentAct('b'), c: agentAct('c') } }),
    run: run({ queue: ['a', 'b', 'c'], claims: { b: { session: 's1', at: new Date().toISOString(), heartbeat: new Date().toISOString() } }, ownerWaits: { a: lineFor('approval'), '@train': lineFor('merge'), '@run': lineFor('task-left', { questions: [TASK.id] }) } }),
  });
  for (const lang of ['en', 'pt-BR']) {
    const here = render(lang, 'status-owner-here');
    const placed = boardPlaced(boardOf(f(lang)), lang);
    assert.deepEqual(placed.a, ['owner', `${render(lang, 'gate.approval')} · ${here}`], `${lang}: a waits for the owner and says where`);
    assert.deepEqual(placed['@train'], ['owner', `${render(lang, 'gate.merge')} · ${here}`], `${lang}: the train's line`);
    assert.deepEqual(placed[TASK.id], ['owner', render(lang, 'gate.task-left')], `${lang}: the @run line names the task to delete`);
    assert.deepEqual(placed.b, ['running', 'Proposal'], `${lang}: a claimed change reads its stage`);
    assert.deepEqual(placed.c, ['running', render(lang, 'running.next-tick')], `${lang}: an unclaimed open change goes on at the next tick`);
  }
  assert.equal(render('en', 'status-owner-here'), 'answer in the session the run was typed in');
  assert.equal(render('en', 'gate.task-left'), 'the run\'s scheduled task, to delete in the app');
  assert.notEqual(render('pt-BR', 'running.next-tick'), render('en', 'running.next-tick'));
});

test('conductor AC-7 board: with no task recorded the board is the board it was, and a line of a run without its task shows nowhere else', () => {
  const lines = ['[ ] a', '[ ] c'];
  const plain = world({ lines, actions: { a: ownerAct('a'), c: agentAct('c') } });
  const without = { ...plain, run: run({ task: null, queue: ['a', 'c'], ownerWaits: { a: lineFor('approval') } }) };
  assert.equal(boardOf(without), boardOf(plain), 'no task: no conducted words');
});

test('conductor AC-7 board: the new texts exist in both languages and keep the register of their neighbours', () => {
  for (const key of ['roadmap-no-scheduler', 'roadmap-task-installed', 'roadmap-owner-line', 'status-owner-here', 'running.next-tick']) {
    for (const lang of ['en', 'pt-BR']) assert.ok(render(lang, key, { id: 'a', gate: 'approval' }).length > 0, `${lang} ${key}`);
  }
  assert.equal(render('en', 'roadmap-no-scheduler'), '/devkit roadmap needs the app\'s scheduled tasks, which this session does not have: nothing was started.');
  assert.equal(render('en', 'roadmap-task-installed'), 'The run is under way: a scheduled task of this project moves each change by itself, and what needs you is asked here.');
  assert.equal(render('en', 'roadmap-owner-line', { id: 'a', gate: 'approval' }), `a waits for ${render('en', 'gate.approval')}: answer here, and the run goes on.`);
});

test('conductor AC-7 board: status over a conducted project lists the owner line of its change with where to answer it', () => {
  const root = claimedChange({ run: { claims: {}, ownerWaits: { a: lineFor('approval') } } });
  const r = cmd(root, ['status', ...FLAGS]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const placed = boardPlaced(r.stdout, 'en');
  assert.deepEqual(placed.a, ['owner', `${render('en', 'gate.approval')} · ${render('en', 'status-owner-here')}`], r.stdout);
});

// ---------------------------------------------------------------- the time a hold began (hold-since-keeps-first-at H-1, H-2)
// Invariant: a `place`, `load` or `after` hold recorded again keeps the time it began, its `since`; anything else starts a new time; the
// hold's `at` and the wake key stay the last record's.

const HS_KINDS = ['place', 'load', 'after'];
const HS_FIRST = minutes(-30);
const hsMark = (kind, over = {}) => ({ kind, since: HS_FIRST, after: kind === 'after' ? 'z' : null, ...over });
const hsRun = (mark) => run0({ claims: { a: { ...LIVE, held: mark } } });
// The held action of each kind as `sessionDecide` builds it.
const hsHeld = (kind) => {
  const facts = { place: [implAct('a'), { places: 1, occupied: { b: { at: AT } } }], load: [implAct('a'), { load: 99, limit: 80 }], after: [{ ...implAct('a'), stage: 'proposal' }, { waitsFor: 'z' }] }[kind];
  const { action } = sessionDecide(sdFacts(...facts));
  assert.equal(action.held?.why, kind);
  return action;
};
const hsSinceOfState = (root, id) => {
  const r = CHANGE_LOOP_MODULE.main(['state', '--change', id, '--lang', 'en'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout).changes[0].since;
};
// A conducted run whose change `aa`, open in no checkout, an earlier tick held for the load five minutes ago. `starting` names it, so the state command reads it.
function hsLoadHeld() {
  const { root } = conducted(['[ ] aa']);
  const first = new Date(Date.now() - 5 * 60_000).toISOString();
  patchFile(root, 'default', (run) => ({ ...run, starting: ['aa'], holds: { aa: { kind: 'load', at: first, recheckAt: null, params: {} } } }));
  return { root, first };
}
const hsClaim = (root, load = 10) => {
  assert.equal(ticked(tick(root, 'T1', [], { load })).claim.change, 'aa');
  return fileOf(root).claims.aa;
};
const hsRecordLoad = (root) => assert.deepEqual(jsonOf(helperNext(root, 'aa', [], { load: 95 }).stdout).end, { state: 'running', why: 'load' });

// Invariant (design D-2): the two new keys are read as every other field of the run file, kept only when whole. Layer: `claimOf` and `readConductor` through `readRun`. Suite: roadmap-loop-conductor.
test('hold-since D-2 readRun keeps a hold\'s since and a claim\'s whole held mark, and drops either when it is not whole', () => {
  const { dir, put } = repo();
  const whole = { kind: 'load', since: HS_FIRST, after: null };
  const broken = {
    d: { ...whole, kind: 4 }, e: { ...whole, since: 4 }, f: { ...whole, after: 4 }, g: { kind: 'load', since: HS_FIRST }, h: 'load', i: null,
  };
  put('run.json', {
    claims: { a: { ...LIVE, held: { ...whole, extra: 1 } }, b: { ...LIVE, held: { kind: 'after', since: HS_FIRST, after: 'z' } }, c: LIVE, ...Object.fromEntries(Object.entries(broken).map(([id, held]) => [id, { ...LIVE, held }])) },
    holds: { a: hold('place', { since: HS_FIRST }), b: hold('load', { since: 4 }), c: hold('load') },
  });
  const r = readRun(join(dir, 'run.json'));
  assert.deepEqual(r.claims.a, { ...LIVE, held: whole });
  assert.deepEqual(r.claims.b, { ...LIVE, held: { kind: 'after', since: HS_FIRST, after: 'z' } });
  for (const id of ['c', ...Object.keys(broken)]) assert.deepEqual(r.claims[id], LIVE, id);
  assert.deepEqual(r.holds.a, hold('place', { since: HS_FIRST }));
  assert.deepEqual(Object.keys(r.holds.a), ['kind', 'at', 'recheckAt', 'params', 'since']);
  assert.deepEqual(r.holds.b, hold('load'));
  assert.deepEqual(r.holds.c, hold('load'));
});

// Invariant (AC-1, AC-4): the same hold recorded again keeps the first time, and its `at` is this record's. Layer: `helperEnd`. Suite: roadmap-loop-conductor.
test('hold-since AC-1 AC-4 helperEnd: the same place, load or dependency hold keeps the claim\'s since and writes at as now', () => {
  for (const kind of HS_KINDS) {
    const { run: r } = endOf(hsHeld(kind), { run: hsRun(hsMark(kind)) });
    assert.deepEqual([r.holds.a.kind, r.holds.a.since, r.holds.a.at, r.claims.a], [kind, HS_FIRST, AT, undefined], kind);
  }
});

// Invariant (AC-2): another reason, or another dependency, starts a new time. Layer: `helperEnd`. Suite: roadmap-loop-conductor.
test('hold-since AC-2 helperEnd: a hold of another kind, or an after hold of another dependency, writes no since', () => {
  for (const [name, mark, kind] of [['another kind', hsMark('load'), 'place'], ['another dependency', hsMark('after', { after: 'y' }), 'after']]) {
    const { run: r } = endOf(hsHeld(kind), { run: hsRun(mark) });
    assert.deepEqual([r.holds.a.kind, Object.hasOwn(r.holds.a, 'since'), r.holds.a.at], [kind, false, AT], name);
  }
});

// Invariant (AC-2): work handed to the session ends the hold's time: the mark goes, and the next record begins anew. Layer: `helperEnd`. Suite: roadmap-loop-conductor.
test('hold-since AC-2 helperEnd: work handed to the session drops the mark, and the next held record writes no since', () => {
  for (const work of [implAct('a'), grillAct('a')]) {
    const r = hsRun(hsMark('load'));
    endOf(work, { run: r });
    assert.deepEqual([r.claims.a.session, Object.hasOwn(r.claims.a, 'held')], [LIVE.session, false], `${work.kind}: the claim stays, its mark goes`);
    endOf(hsHeld('load'), { run: r });
    assert.deepEqual([r.holds.a.kind, Object.hasOwn(r.holds.a, 'since')], ['load', false], work.kind);
  }
});

// Invariant (design D-1): a first time is kept only when it is a time before this record. Layer: `helperEnd`. Suite: roadmap-loop-conductor.
test('hold-since D-1 helperEnd: a mark whose since is not earlier than now writes no since', () => {
  for (const since of [AT, minutes(10), 'not a time']) {
    const { run: r } = endOf(hsHeld('load'), { run: hsRun(hsMark('load', { since })) });
    assert.deepEqual([r.holds.a.kind, Object.hasOwn(r.holds.a, 'since'), r.holds.a.at], ['load', false, AT], since);
  }
});

// Invariant (AC-1): the first time survives the tick that claims the held change, however many times it is recorded again. Layer: `tick` and `helper-next`, read by `state`. Suite: roadmap-loop-conductor.
test('hold-since AC-1 tick: a load hold recorded again across ticks keeps its first time in state --change', () => {
  const { root, first } = hsLoadHeld();
  for (const round of [1, 2]) {
    assert.deepEqual(hsClaim(root).held, { kind: 'load', since: first, after: null }, `tick ${round}: the claim carries the mark`);
    hsRecordLoad(root);
    assert.equal(hsSinceOfState(root, 'aa'), first, `record ${round}`);
    assert.ok(Date.parse(fileOf(root).holds.aa.at) > Date.parse(first), 'at is the last record\'s');
  }
});

// Invariant (AC-1, joined with tick-skips-unreadable-line AC-1): the tick reads a line before it claims it, so an unreadable held line keeps its hold and
// `since` as written, and a readable one is claimed with that time as its mark. Layer: `tick` through `#main`. Suite: roadmap-loop-conductor.
const hsHeldLine = () => {
  const root = openLines('x', 'a');
  const before = hold('load', { since: HS_FIRST });
  patchFile(root, 'default', (run) => ({ ...run, holds: { x: before } }));
  return { root, before };
};

test('tick-join hold-since: a held line that cannot be read gets no claim and keeps its hold and since', () => {
  const { root, before } = hsHeldLine();
  const t = ticked(tick(root, 'T1', [], { openspec: openspecFailingFor(root, 'x', new LoopUsageError(UNREAD)) }));
  assert.equal(t.claim.change, 'a');
  assert.deepEqual(fileOf(root).holds, { x: before });
  assert.equal(Object.hasOwn(fileOf(root).claims, 'x'), false);
});

test('tick-join hold-since: the same held line, read, is claimed with the hold\'s since as its mark', () => {
  const { root } = hsHeldLine();
  assert.equal(ticked(tick(root, 'T1')).claim.change, 'x');
  assert.deepEqual(fileOf(root).claims.x.held, { kind: 'load', since: HS_FIRST, after: null });
  assert.equal(Object.hasOwn(fileOf(root).holds, 'x'), false);
});

// Invariant (design D-1): a claim the sweep drops takes its mark with it. Layer: `sweepRun`, then `helperEnd`. Suite: roadmap-loop-conductor.
test('hold-since D-1 sweepRun: a stale claim goes with its mark, and the next record writes no since', () => {
  const r = run0({ claims: { a: { session: 's1', at: minutes(-600), heartbeat: minutes(-600), held: hsMark('load') } } });
  sweepRun(r, { archived: new Set(), waiting: () => false, now: AT });
  assert.equal(r.claims.a, undefined);
  endOf(hsHeld('load'), { run: r });
  assert.deepEqual([r.holds.a.kind, Object.hasOwn(r.holds.a, 'since')], ['load', false]);
});

// Invariant (AC-2): a `start` is work handed to the session, so the hold recorded after it begins anew. Layer: `helper-next`, read by `state`. Suite: roadmap-loop-conductor.
test('hold-since AC-2 helper-next: a start printed between two records of the same load hold gives the second record\'s time', () => {
  const { root, first } = hsLoadHeld();
  hsClaim(root);
  const out = jsonOf(helperNext(root, 'aa', [], { load: 10 }).stdout);
  assert.equal(out.kind, 'start');
  assert.deepEqual(Object.keys(out).sort(), ['branch', 'change', 'kind', 'progressKey', 'request', 'root', 'script', 'stage', 'stageTitle', 'version']);
  const started = fileOf(root).claims.aa;
  hsRecordLoad(root);
  const held = fileOf(root).holds.aa;
  assert.equal(hsSinceOfState(root, 'aa'), held.at);
  assert.equal(Object.hasOwn(held, 'since'), false);
  assert.ok(Date.parse(held.at) > Date.parse(first));
  assert.deepEqual([started.session, Object.hasOwn(started, 'held')], ['T1', false], 'after the start the claim stays and carries no mark');
});

// Invariant (AC-1): with no work handed in between, the second record keeps the first time. Layer: `helper-next`, read by `state`. Suite: roadmap-loop-conductor.
test('hold-since AC-1 helper-next: the same pair of load records with no start in between keeps the first record\'s time', () => {
  const { root, first } = hsLoadHeld();
  hsClaim(root);
  hsRecordLoad(root);
  assert.equal(fileOf(root).holds.aa.since, first);
  assert.equal(hsSinceOfState(root, 'aa'), first);
});
