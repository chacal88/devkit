// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-upfront.test.mjs
// roadmap-coordinator, part 3 of 3 (suite-speed D-11; the others are roadmap-loop.test.mjs and roadmap-loop-followups.test.mjs): the check (waits, places, actions), the second half of the upfront sessions, the remote worker's roadmap side and change-state. What the three parts share is in roadmap-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import {
  put, commitAll, git, roundRepo, cleanEnvLoop as cleanEnv, agentAct, grillAct, endAct, ownerAct, ROUND, world, OFFLINE, FLAGS,
  roadmapText, projectWith, cmd, doRun, doNext, doStatus, jsonOf, runFileOf, stateOf, putRun, events, pinLine, addOpen,
} from './test-fixtures.mjs';
import * as guardModule from './guard.mjs';
import { render, GATE_OF_WHY, main as changeMain, openChange, thisMachine } from './change-loop.mjs';
import * as changeLoopModule from './change-loop.mjs';
import * as loopModule from './roadmap-loop.mjs';
import { classifyLines, decideRoadmap, boardOf } from './roadmap-loop.mjs';
import {
  HERE, sessionAct, githubAct, blockedAct, archivedAct, FLYING, say, changesOf, rowAt, inFlight, picture, lkSandbox,
  lkRun, lkStopInput, lkAgentInput, BRIEF, lkProject, LK_PLAN, LK_ENV, lkOpts, withTmp, nothingRecorded, agentOf, skillMd,
  sectionOf, lockFileOf, AT, stopOf, sd,
  implAct, upChange, approve, upBase, AT2, upPushed, PUSH_OPTS, conductedRun, helperNextOf,
} from './roadmap-loop-fixtures.mjs';

const pinFlow = (root, id, flow) => { put(root, { [`openspec/changes/${id}/.openspec.yaml`]: `schema: devkit\n${pinLine(flow)}` }); commitAll(root, `${id} follows flow ${flow}`); };

// ---- the check: waits, places, actions (design D-9)

test('upfront AC-14 staleWaits: a wait of a change that is not open is stale', () => {
  const stale = loopModule.staleWaits({ gone: [{ pid: 11, kind: 'session', at: AT }] }, { open: ['a'], archived: [] });
  assert.deepEqual(stale.map((w) => [w.id, w.pid]), [['gone', 11]]);
});

test('upfront AC-14 staleWaits: a wait of an archived change is stale, though its line is open', () => {
  const stale = loopModule.staleWaits({ a: [{ pid: 12, kind: 'github', at: AT }] }, { open: ['a'], archived: ['a'] });
  assert.deepEqual(stale.map((w) => [w.id, w.pid]), [['a', 12]]);
});

test('upfront AC-14 staleWaits: of one kind of one change every wait older than the newest is stale, and another kind is not a duplicate', () => {
  const waits = { a: [{ pid: 1, kind: 'session', at: AT }, { pid: 2, kind: 'session', at: AT2 }, { pid: 3, kind: 'github', at: AT }, { pid: 4, kind: 'session', at: '2026-11-21T09:00:00.000Z' }] };
  const stale = loopModule.staleWaits(waits, { open: new Set(['a']), archived: new Set() });
  assert.deepEqual(stale.map((w) => w.pid).sort(), [1, 4], 'the newest session wait and the github wait stay');
  assert.deepEqual(loopModule.staleWaits({ a: [{ pid: 5, kind: 'session', at: AT }] }, { open: ['a'], archived: [] }), [], 'a lone wait of an open change is kept');
  assert.deepEqual(loopModule.staleWaits({}, { open: [], archived: [] }), []);
});

// Class M (helper-conductor D-15): the same invariant on a conducted run (it records its task): the owner's start anyway records the changes the load holds
// (a `load` hold or a `load` queue entry) at that moment, which D-6 rule 5 reads as ready.
test('upfront AC-9 next: start anyway records the changes held by the load now, and a change held later is held again', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { task: { id: 'devkit-roadmap-tick-repo-1a2b3c4d', cron: '*/5 * * * *', at: AT }, places: 1, holds: { b: { kind: 'load', at: AT, recheckAt: null, params: {} } }, queued: { c: { at: AT, why: 'place' }, e: { at: AT, why: 'load' } } });
  const r = doNext(root, ['--start-anyway']);
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual([...stateOf(root).anyway].sort(), ['b', 'e'], 'only what the load holds, at that moment');
  const later = loopModule.placeDecision({ id: 'd', places: 1, occupied: {}, queued: {}, load: 95, limit: 80, anyway: stateOf(root).anyway, now: AT });
  assert.deepEqual([later.claimed, later.why], [false, 'load'], 'd, held later, is held again');
  const claimed = loopModule.placeDecision({ id: 'b', places: 1, occupied: {}, queued: { b: { at: AT, why: 'load' } }, load: 95, limit: 80, anyway: stateOf(root).anyway, now: AT2 });
  assert.deepEqual([claimed.claimed, claimed.anyway], [true, ['e']], 'b takes its place despite the load, once; e keeps its permission');
  const plain = projectWith(roadmapText('[ ] a'));
  putRun(plain, { places: 1 });
  doNext(plain, ['--start-anyway']);
  assert.deepEqual(stateOf(plain).anyway, [], 'a run that records no task records no permission');
});
// ================================================================ roadmap-sessions-upfront, phase 4: the grill's triage hand-off (design D-4, AC-4)

const TRIAGE_TYPE = 'devkit-core:requirements-triage';

// Invariant (AC-4, roadmapAgentDecision, roadmap-loop): the triage of an open change's grill is a hand-off of a role of the change's script, with a brief naming
// that change: it goes through RH3 and is marked under way, and a role the script does not list is refused. Class E (helper-conductor D-15): the session-per-change
// mode, which let the coordinating session hand the triage and nothing else, is gone; the one rule left is the script's.
// (T-19, D-13: change `a` records flow 2, as an open with this release does; with no pin it follows flow 1, which does not list the triage, D-17.)
test('upfront AC-4 lock agent: the coordinating session may hand requirements-triage with a brief naming an open change, and it is marked under way as any role of the script', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  pinFlow(root, 'a', 2);
  putRun(root, { places: 1 });
  const transcript = lkRun(1);
  const brief = 'Change a (devkit script), stage requirements: triage of the grill. Work only in /somewhere on branch a.';
  for (const type of [TRIAGE_TYPE, 'requirements-triage']) {
    const d = agentOf(lkAgentInput(root, transcript, type, brief));
    assert.deepEqual([d.decision, d.why, d.change], ['allow', 'script-role', 'a'], type);
  }
  assert.equal(stateOf(root).inflight.a.agentType, 'requirements-triage', 'the hand-off is marked under way, as any role of the script');
  assert.equal(agentOf(lkAgentInput(root, transcript, 'devkit-core:codebase-researcher', brief)).why, 'script-role', 'any helper of the requirements stage');
  assert.equal(agentOf(lkAgentInput(root, transcript, 'devkit-core:no-such-role', brief)).decision, 'refuse', 'a role the script does not list is refused');
});

// Invariant (change-version-pin D-3 x AC-4, roadmapAgentDecision, roadmap-loop): the helpers of the requirements stage are those of the flow
// the change follows (its pin), not of the flow installed after it opened.
test('upfront AC-4 lock agent: a helper of the requirements stage is read from the flow the change is pinned to', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const folder = join(root, 'openspec', 'schemas', 'devkit');
  const kept = JSON.parse(readFileSync(join(folder, 'flow.json'), 'utf8'));
  assert.deepEqual(kept.stages.find((s) => s.id === 'requirements').helpers, ['codebase-researcher', 'requirements-triage'], 'the fixture flow names both helpers');
  // The installed flow is the shipped version (the newest the reader reads); a is pinned to the one before it, which still names the researcher.
  const pinned = { ...kept, version: kept.version - 1 };
  const changed = { ...kept, stages: kept.stages.map((s) => (s.id === 'requirements' ? { ...s, helpers: ['requirements-triage'] } : s)) };
  put(root, {
    'openspec/schemas/devkit/flow.json': JSON.stringify(changed),
    [`openspec/schemas/devkit/flows/${pinned.version}.json`]: JSON.stringify(pinned),
    [`openspec/schemas/devkit/flows/${changed.version}.json`]: JSON.stringify(changed),
    'openspec/changes/a/.openspec.yaml': `schema: devkit\nx-devkit-flow: ${pinned.version}\n`,
  });
  commitAll(root, 'a newer flow is installed, a follows the one it opened with');
  putRun(root, { places: 1 });
  const brief = 'Change a (devkit script), stage requirements: triage of the grill. Work only in /somewhere on branch a.';
  const d = agentOf(lkAgentInput(root, lkRun(1), 'devkit-core:codebase-researcher', brief));
  assert.deepEqual([d.decision, d.why, d.change], ['allow', 'script-role', 'a'], 'the pinned flow names the researcher, the installed one no longer does');
});

// Invariant (change-version-pin D-3 x design D-5, partOfStage, change-loop): the part a stage belongs to is the one of the flow the change
// follows, so a newer installed flow that moves the stage does not move it for a change that opened before.
test('upfront partOfStage: the part of a stage is read from the flow the change is pinned to', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const folder = join(root, 'openspec', 'schemas', 'devkit');
  const kept = JSON.parse(readFileSync(join(folder, 'flow.json'), 'utf8'));
  assert.equal(kept.stages.find((s) => s.id === 'design').part, 'plan', 'the fixture flow puts design in the plan part');
  const pinned = { ...kept, version: kept.version - 1 };
  const changed = { ...kept, stages: kept.stages.map((s) => (s.id === 'design' ? { ...s, part: 'build' } : s)) };
  put(root, {
    'openspec/schemas/devkit/flow.json': JSON.stringify(changed),
    [`openspec/schemas/devkit/flows/${pinned.version}.json`]: JSON.stringify(pinned),
    [`openspec/schemas/devkit/flows/${changed.version}.json`]: JSON.stringify(changed),
    'openspec/changes/a/.openspec.yaml': `schema: devkit\nx-devkit-flow: ${pinned.version}\n`,
  });
  commitAll(root, 'a newer flow is installed, a follows the one it opened with');
  assert.equal(changeLoopModule.partOfStage({ root }, 'a', 'design'), 'plan', 'a follows the flow it opened with');
});

test('upfront AC-4 lock agent: the triage for a change not open is refused not-open', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putRun(root, { places: 1 });
  const d = agentOf(lkAgentInput(root, lkRun(1), TRIAGE_TYPE, BRIEF('zzz', 'requirements')));
  assert.deepEqual([d.decision, d.why, d.change], ['refuse', 'not-open', 'zzz']);
  assert.match(d.reason, /zzz is not one; the open changes are: a/);
  assert.deepEqual(stateOf(root).inflight, {});
});

// ================================================================ remote-worker, phase 3: the claims, the machines setting, the board and the probe

// A project with a bare `origin` and a roadmap, and a second clone of it (the "other machine") in which each id of `claims` is opened for
// the machine named: its branch is pushed to `origin` with the claim. The main checkout fetches, so its remote-tracking refs are current.
// (The commits of `openChange` use the git identity of the fixtures module, `GIT_ENV` in test-fixtures.mjs.)
function remoteProject(lines, claims = {}) {
  const t = roundRepo({ roadmap: roadmapText(...lines), config: 'schema: devkit\n' });
  const dir = tmpFolder('devkit-roadmap-machine-');
  git(dir, 'clone', '-q', t.originDir, join(dir, 'clone'));
  const other = realpathSync(join(dir, 'clone'));
  mkdirSync(join(other, 'openspec', 'changes', 'archive'), { recursive: true });
  for (const [id, machine] of Object.entries(claims)) {
    openChange(other, id, { script: 'devkit', why: 'doubt', request: `Do ${id}\n`, lang: 'en', env: cleanEnv, machine });
  }
  git(t.main, 'fetch', '-q', 'origin');
  return { ...t, other };
}
const MACHINES_AVEL = JSON.stringify([{ host: 'avel', folder: '/home/me/repo', places: 2 }]);
const silentSsh = () => ({ status: 255, stdout: '', stderr: 'ssh: connect to host avel port 22: no route to host\n' });
const classesOf = (cwd, extra = {}) => Object.fromEntries(loopModule.collectRoadmap(cwd, { env: cleanEnv, lang: 'en', gh: OFFLINE, ...extra }).lines.map((l) => [l.id, l.cls]));

test('remote AC-5 status: a line open only on another machine is listed under way with its machine, never in the queue', () => {
  const t = remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: 'avel' });
  const r = doStatus(t.main);
  assert.equal(r.code, 0, r.stderr);
  const row = rowAt('aaa'.length + 3);
  assert.equal(r.stdout, [
    render('en', 'status-count', { open: 0, places: 1, queue: 1, archived: 0 }),
    '',
    render('en', 'status-running'),
    row('aaa', `${render('en', 'remote.open', { machine: 'avel' })} · avel`),
    render('en', 'status-queue'),
    row('bbb', render('en', 'queue.ready')),
    '',
  ].join('\n'));
  assert.equal(classesOf(t.main).aaa, 'elsewhere');
});

test('remote AC-5 status: GitHub unreadable prints the board with its line', () => {
  const t = remoteProject(['[ ] aaa'], {});
  git(t.main, 'remote', 'set-url', 'origin', join(t.originDir, 'missing'));
  const r = doStatus(t.main);
  assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(r.stdout.split('\n').slice(0, 2), [render('en', 'status-count', { open: 0, places: 1, queue: 1, archived: 0 }), render('en', 'status-claims-unreadable')]);
  assert.equal(doStatus(remoteProject(['[ ] aaa'], {}).main).stdout.includes(render('en', 'status-claims-unreadable')), false, 'a readable origin prints no such line');
});

test('remote AC-5 status: the machines block and the machine of each row', () => {
  const claim = (machine, placed) => ({ id: 'xxx', machine, places: null, placed });
  const lines = classifyLines(ROUND('[ ] aaa', '[ ] bbb', '[ ] ccc', '[ ] ddd'), {
    archived: new Set(), open: new Set(['aaa']), previous: new Set(), declared: {},
    elsewhere: new Map([['bbb', claim('avel', true)], ['ccc', claim('avel', false)], ['ddd', claim('avel', false)]]),
  });
  const answered = (id, where) => ({ id, where, icon: '📝', waitsForPlace: false });
  const f = {
    ...world({ places: 1, actions: { aaa: agentAct('aaa') }, lines: ['[ ] aaa'] }), lines, thisMachine: 'mac', claimsReadable: true,
    claims: { aaa: claim('mac', false), bbb: claim('avel', true), ccc: claim('avel', false), ddd: claim('avel', false) },
    machines: [{ name: 'avel', host: 'avel', folder: '/r', places: 2, answered: true, changes: [answered('bbb', 'Code review'), answered('ccc', 'Requirements'), answered('ddd', 'Proposal')] }],
  };
  const row = rowAt('mac (this one)'.length + 3);
  assert.equal(boardOf(f), [
    render('en', 'status-count-machines', { open: 4, queue: 0, archived: 0 }),
    '',
    render('en', 'status-machines'),
    row(render('en', 'machine.this', { name: 'mac' }), render('en', 'machine.row', { taken: 0, places: 1, open: 1 })),
    row('avel', render('en', 'machine.row', { taken: 1, places: 2, open: 3 })),
    render('en', 'status-running'),
    row('aaa', 'Proposal · mac'),
    row('bbb', 'Code review · avel'),
    row('ccc', 'Requirements · avel'),
    row('ddd', 'Proposal · avel'),
  ].join('\n'));
  const silent = { ...f, machines: [{ ...f.machines[0], answered: false, changes: [] }] };
  assert.match(boardOf(silent), new RegExp(`avel +${render('en', 'machine.no-answer')}\\n`));
  assert.match(boardOf({ ...f, lang: 'pt-BR' }), /Máquinas\n/);
});

test('remote AC-6 next: a line claimed on origin is never started, and its dependent waits', () => {
  const t = remoteProject(['[ ] aaa', '[ ] bbb', '[ ] ccc (after: aaa)'], { aaa: 'avel' });
  doRun(t.main, '3'); // records the run; the decision core these assertions pin is `next`'s (helper-conductor D-5)
  const r = doNext(t.main);
  assert.equal(r.code, 0, r.stderr);
  const d = jsonOf(r.stdout);
  assert.deepEqual(d.actions.map((a) => [a.change, a.kind]), [['bbb', 'start']]);
  assert.deepEqual(d.open, [], 'the claimed line fills no place');
  assert.deepEqual(classesOf(t.main), { aaa: 'elsewhere', bbb: 'ready', ccc: 'waiting' });
  assert.equal(loopModule.collectRoadmap(t.main, { env: cleanEnv, lang: 'en', gh: OFFLINE }).lines.find((l) => l.id === 'ccc').waitsFor, 'aaa');
  assert.equal(events(r.stdout).some((e) => /\baaa\b/.test(e)), false, 'no line says a started');
});

test('remote AC-6 next: a declared cannot-open of a line claimed elsewhere is dropped', () => {
  const t = remoteProject(['[ ] aaa'], { aaa: 'avel' });
  putRun(t.main, { declared: { aaa: { state: 'blocked', why: 'cannot-open', params: { error: 'taken' } } } });
  const r = doNext(t.main);
  assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(stateOf(t.main).declared, {}, 'the declared end left the run file');
  assert.equal(classesOf(t.main).aaa, 'elsewhere');
  assert.equal(events(r.stdout).some((e) => /could not be opened|blocked/i.test(e)), false);
});

test('remote AC-7 machines: unset, empty, [] and a placeholder read as unset', () => {
  for (const unset of [undefined, null, '', '  ', '[]', ' [ ] ', '${user_config.machines}']) assert.deepEqual(loopModule.parseMachines(unset), { machines: [] }, String(unset));
  const entry = { host: 'avel', folder: '/home/kaue/repos/devkit', places: 2 };
  assert.deepEqual(loopModule.parseMachines(JSON.stringify([entry, { host: 'a.b-c_1', folder: '/x y/z', places: 99 }])), { machines: [entry, { host: 'a.b-c_1', folder: '/x y/z', places: 99 }] });
});

test('remote AC-7 machines: an entry without a field is refused naming it, and nothing is written', () => {
  const bad = (text) => loopModule.parseMachines(text).error;
  assert.deepEqual(bad('avel:/home/kaue/repos/devkit:2'), { key: 'machines-unreadable', params: {} });
  assert.deepEqual(bad('{"host":"avel"}'), { key: 'machines-unreadable', params: {} });
  assert.deepEqual(bad('[{"host":"avel","folder":"/r"}]'), { key: 'machine-incomplete', params: { entry: 'avel', field: 'places' } });
  assert.deepEqual(bad('[{"host":"avel","places":2}]'), { key: 'machine-incomplete', params: { entry: 'avel', field: 'folder' } });
  assert.deepEqual(bad('[{"host":"avel","folder":"repo","places":2}]'), { key: 'machine-incomplete', params: { entry: 'avel', field: 'folder' } });
  assert.deepEqual(bad('[{"folder":"/r","places":2}]'), { key: 'machine-incomplete', params: { entry: '#1', field: 'host' } });
  assert.deepEqual(bad('[{"host":"-avel","folder":"/r","places":2}]'), { key: 'machine-incomplete', params: { entry: '-avel', field: 'host' } });
  assert.deepEqual(bad('["avel"]'), { key: 'machine-incomplete', params: { entry: '#1', field: 'host' } });
  for (const places of [0, 100, 1.5, '2']) assert.equal(bad(JSON.stringify([{ host: 'avel', folder: '/r', places }])).params.field, 'places', String(places));
  assert.deepEqual(bad('[{"host":"avel","folder":"/r","places":1},{"host":"avel","folder":"/s","places":1}]'), { key: 'machine-duplicate', params: { entry: 'avel' } });
  // The commands print the reply, exit 0 and read and write nothing else.
  const t = remoteProject(['[ ] aaa'], {});
  const before = picture(t.main);
  const calls = [];
  const ssh = (...a) => { calls.push(a); return silentSsh(); };
  const incomplete = '[{"host":"avel","folder":"/home/kaue/repos/devkit"}]';
  for (const [text, key, params] of [[incomplete, 'machine-incomplete', { entry: 'avel', field: 'places' }], ['avel:/r:2', 'machines-unreadable', {}]]) {
    for (const r of [doRun(t.main, '', { extra: ['--machines', text], ssh }), doNext(t.main, ['--machines', text], { ssh }), cmd(t.main, ['status', ...FLAGS, '--machines', text], { ssh })]) {
      assert.equal(r.code, 0, r.stderr);
      assert.equal(r.stdout, `${render('en', key, params)}\n`);
    }
  }
  assert.equal(existsSync(runFileOf(t.main)), false, 'no run file');
  assert.equal(picture(t.main), before);
  assert.deepEqual(calls, [], 'no machine was reached');
});

test('remote AC-7 next: with machines unset the decision is today\'s', () => {
  const outputs = [[], ['--machines', ''], ['--machines', '[]'], ['--machines', '${user_config.machines}']].map((extra) => {
    const t = remoteProject(['[ ] aaa', '[ ] bbb'], {});
    return doNext(t.main, extra, { ssh: () => assert.fail('no machine is reached') });
  });
  assert.equal(outputs[0].code, 0, outputs[0].stderr);
  for (const o of outputs) assert.equal(o.stdout, outputs[0].stdout);
  assert.deepEqual(jsonOf(outputs[0].stdout).actions.map((a) => [a.change, a.kind]), [['aaa', 'start']]);
});

test('remote AC-12 status: a silent machine and its changes read no answer', () => {
  const t = remoteProject(['[ ] aaa', '[ ] bbb', '[ ] eee'], { aaa: 'avel', bbb: 'avel' });
  const calls = [];
  const r = cmd(t.main, ['status', ...FLAGS, '--machines', MACHINES_AVEL], { ssh: (host, argv, o) => { calls.push([host, argv[3]]); return silentSsh(host, argv, o); } });
  assert.equal(r.code, 0, r.stderr);
  const name = thisMachine();
  const noAnswer = render('en', 'machine.no-answer');
  const row = rowAt(Math.max(`${name} (this one)`.length, 'avel'.length) + 3);
  assert.equal(r.stdout, [
    render('en', 'status-count-machines', { open: 2, queue: 1, archived: 0 }),
    '',
    render('en', 'status-machines'),
    row(render('en', 'machine.this', { name }), render('en', 'machine.row', { taken: 0, places: 1, open: 0 })),
    row('avel', noAnswer),
    render('en', 'status-running'),
    row('aaa', `${noAnswer} · avel`),
    row('bbb', `${noAnswer} · avel`),
    render('en', 'status-queue'),
    row('eee', render('en', 'queue.ready')),
    '',
  ].join('\n'));
  assert.deepEqual(calls, [['avel', 'state']], 'avel was asked once, for its state');
});

// The "other machine" is this machine: the injected ssh runs what ssh would run there, with the pack installed by a fixture file.
function localSsh(calls = []) {
  const home = tmpFolder('devkit-roadmap-home-');
  mkdirSync(join(home, '.claude', 'plugins'), { recursive: true });
  writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify({
    version: 2, plugins: { 'devkit-openspec@devkit': [{ scope: 'user', installPath: join(HERE, '..'), version: '0.0.0' }] },
  }));
  return (host, argv, { input, timeout } = {}) => {
    calls.push({ host, argv, timeout });
    const r = spawnSync(process.execPath, argv.slice(1), { input, encoding: 'utf8', env: { ...cleanEnv, HOME: home }, cwd: HERE });
    return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
  };
}

test('remote AC-12 probe: state through the injected ssh returns the other clone\'s changes, and a failing ssh is no answer', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openChange(t.other, 'xxx', { script: 'devkit', why: 'doubt', request: 'Do x\n', lang: 'en', env: cleanEnv, machine: 'avel' });
  const calls = [];
  const ssh = localSsh(calls);
  const machine = { host: 'avel', folder: t.other, places: 2 };
  const ok = loopModule.askMachine(machine, 'state', [t.other, 'en'], { ssh });
  assert.equal(ok.ok, true, JSON.stringify(ok));
  assert.equal(ok.data.version, 1);
  assert.equal(ok.data.machine, thisMachine());
  assert.deepEqual(ok.data.changes.map((c) => [c.id, c.icon, c.waitsForPlace]), [['xxx', '❓', false]]);
  assert.ok(typeof ok.data.changes[0].where === 'string' && ok.data.changes[0].where.length > 0, 'where is a phrase');
  assert.deepEqual([calls[0].host, calls[0].argv.slice(0, 4), calls[0].timeout], ['avel', ['node', '--input-type=module', '-', 'state'], 20_000]);
  // A machine that fails, answers in another form or reports an error is no answer.
  for (const bad of [silentSsh, () => ({ status: 0, stdout: 'not json', stderr: '' }), () => ({ status: 0, stdout: '{"version":2}', stderr: '' }),
    () => ({ status: 3, stdout: '{"version":1,"error":"no pack"}', stderr: '' }), () => ({ status: 0, stdout: '{"version":1,"error":"no pack"}', stderr: '' })]) {
    assert.equal(loopModule.askMachine(machine, 'state', [t.other, 'en'], { ssh: bad }).ok, false);
  }
  // The roadmap's facts carry the answer, and none when the probe is off.
  const facts = loopModule.collectRoadmap(t.main, { env: cleanEnv, lang: 'en', gh: OFFLINE, machines: [machine], ssh });
  assert.deepEqual(facts.machines.map((m) => [m.name, m.host, m.folder, m.places, m.answered, m.changes.map((c) => c.id)]), [['avel', 'avel', t.other, 2, true, ['xxx']]]);
  const asked = calls.length;
  const off = loopModule.collectRoadmap(t.main, { env: cleanEnv, lang: 'en', gh: OFFLINE, machines: [machine], ssh, probe: false });
  assert.deepEqual(off.machines.map((m) => [m.answered, m.changes]), [[false, []]]);
  assert.equal(calls.length, asked, 'no ssh with the probe off');
  // `status --json` is what the probe runs: one object, with this clone's changes.
  const j = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(j.code, 0, j.stderr);
  assert.deepEqual(JSON.parse(j.stdout).changes.map((c) => c.id), ['xxx']);
});

// The probe run by itself, as ssh would run it: `installed` is the content of the other machine's installed_plugins.json (null: no
// file); a pack is a folder whose roadmap-loop.mjs is `script`. Returns the exit status and the parsed stdout.
function probeState({ installed, folder }) {
  const home = tmpFolder('devkit-probe-home-');
  mkdirSync(join(home, '.claude', 'plugins'), { recursive: true });
  if (installed !== null) writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), typeof installed === 'string' ? installed : JSON.stringify(installed));
  const r = spawnSync(process.execPath, [join(HERE, 'machine-probe.mjs'), 'state', folder, 'en'], { encoding: 'utf8', env: { ...cleanEnv, HOME: home }, cwd: HERE });
  return { status: r.status, out: JSON.parse(r.stdout) };
}
function fakePack(script) {
  const dir = tmpFolder('devkit-probe-pack-');
  mkdirSync(join(dir, 'hooks'), { recursive: true });
  writeFileSync(join(dir, 'hooks', 'roadmap-loop.mjs'), script);
  return dir;
}
const sayPack = (name) => fakePack(`process.stdout.write(JSON.stringify({ version: 1, pack: ${JSON.stringify(name)} }) + '\\n');\n`);

test('remote AC-12 probe: the installation is the project-scoped one at or above the folder, else the user-scoped one', () => {
  const folder = tmpFolder('devkit-probe-folder-');
  const user = sayPack('user');
  const project = sayPack('project');
  const elsewhere = sayPack('elsewhere');
  const entry = (scope, installPath, projectPath) => ({ scope, installPath, version: '0.0.0', ...(projectPath ? { projectPath } : {}) });
  const run = (list) => probeState({ installed: { version: 2, plugins: { 'devkit-openspec@devkit': list } }, folder });
  const packOf = (list) => { const r = run(list); assert.equal(r.status, 0, JSON.stringify(r.out)); return r.out.pack; };
  assert.equal(packOf([entry('user', user), entry('project', project, folder)]), 'project', 'project scope wins over user scope, whatever the order');
  assert.equal(packOf([entry('project', project, folder), entry('user', user)]), 'project');
  assert.equal(packOf([entry('user', user), entry('project', project, dirname(folder))]), 'project', 'a project path above the folder serves it');
  assert.equal(packOf([entry('user', user), entry('project', project, `${dirname(folder)}/`)]), 'project', 'a trailing slash still matches');
  assert.equal(packOf([entry('user', user), entry('project', elsewhere, `${folder}-other`)]), 'user', 'a sibling that shares the prefix does not serve it');
  assert.equal(packOf([entry('user', user), entry('project', elsewhere, join(folder, 'deeper'))]), 'user', 'a project path below the folder does not serve it');
});

test('remote AC-12 probe: the probe itself answers with an error and exit 3 when the pack is missing, the file unreadable or the status fails', () => {
  const folder = tmpFolder('devkit-probe-folder-');
  const failing = fakePack("process.stderr.write('boom happened\\nsecond line\\n'); process.exit(1);\n");
  const cases = [
    ['not installed', { version: 2, plugins: { 'other@x': [{ scope: 'user', installPath: '/x' }] } }, /pack is not installed/],
    ['no installPath', { version: 2, plugins: { 'devkit-openspec@devkit': [{ scope: 'user' }] } }, /pack is not installed/],
    ['no file', null, /installed_plugins\.json cannot be read/],
    ['not json', 'not json', /installed_plugins\.json cannot be read/],
    ['status fails', { version: 2, plugins: { 'devkit-openspec@devkit': [{ scope: 'user', installPath: failing }] } }, /^status failed in .*: boom happened$/],
  ];
  for (const [name, installed, why] of cases) {
    const r = probeState({ installed, folder });
    assert.equal(r.status, 3, name);
    assert.equal(r.out.version, 1, name);
    assert.match(r.out.error, why, name);
  }
});

// ================================================================ remote-worker, phase 4: placement, the session on another machine, the wake

const claimOf = (machine, over = {}) => ({ id: 'x', machine, places: 2, placed: false, ...over });
const avelAnswers = (changes = [], over = {}) => ({ name: 'avel', host: 'avel', folder: '/home/me/repo', places: 2, answered: true, changes, ...over });
const avelSilent = () => avelAnswers([], { answered: false });
// The facts of a decision with the machines setting set: `local` are this machine's open changes ({ id: action }), `claims` the claims on
// `origin` ({ id: claim }); a claimed id that is not local is open elsewhere.
function machinesWorld({ lines, local = {}, claims = {}, machines = [avelAnswers()], ...over }) {
  const elsewhere = new Map(Object.entries(claims).filter(([id]) => !(id in local)));
  const classified = classifyLines(ROUND(...lines), { archived: new Set(), open: new Set(Object.keys(local)), previous: new Set(), declared: {}, elsewhere });
  return {
    ...world({ places: 3, actions: local }), lines: classified, thisMachine: 'mac', claims, claimsReadable: true, machines, machinesText: MACHINES_AVEL,
    coordinator: 'S-main', placed: {}, ...over,
  };
}
const startsOf = (r) => r.actions.filter((a) => a.kind === 'start').map((a) => [a.change, a.machine, a.remote, a.places]);

test('remote AC-8 next: this machine is skipped while loaded, and a start is held only when nothing can take it', () => {
  const loaded = { load: 90, limit: 80 };
  // Class M (helper-conductor D-13): no machine but this one takes a start, so a loaded this machine holds it whatever the listed machines answer.
  const toAvel = decideRoadmap(machinesWorld({ lines: ['[ ] r1', '[ ] r2'], ...loaded }));
  assert.deepEqual(changesOf(toAvel), [['r1', 'hold']], 'the loaded machine takes none, and an answering machine takes none for it');
  const none = decideRoadmap(machinesWorld({ lines: ['[ ] r1', '[ ] r2'], machines: [avelSilent()], ...loaded }));
  assert.deepEqual(changesOf(none), [['r1', 'hold']], 'no machine can take the first ready line');
  assert.ok(none.lines.includes(say('roadmap-held', { id: 'r1', load: 90, limit: 80 })), none.lines.join('|'));
  const anyway = decideRoadmap(machinesWorld({ lines: ['[ ] r1'], machines: [avelSilent()], startAnyway: true, ...loaded }));
  assert.deepEqual(startsOf(anyway), [['r1', 'mac', false, 'run']], 'start anyway puts this machine back');
  const alone = decideRoadmap(machinesWorld({ lines: ['[ ] r1', '[ ] r2'] }));
  assert.deepEqual(startsOf(alone), [['r1', 'mac', false, 'run'], ['r2', 'mac', false, 'run']]);
  assert.deepEqual(changesOf(decideRoadmap(machinesWorld({ lines: ['[ ] r1'], ...loaded }))), [['r1', 'hold']]);
  // The board says it when nothing can take a ready line.
  const board = (f) => boardOf(f);
  assert.ok(board(machinesWorld({ lines: ['[ ] r1'], machines: [avelSilent()], ...loaded })).includes(render('en', 'queue.no-machine')));
  assert.ok(board(machinesWorld({ lines: ['[ ] r1'], ...loaded })).includes(render('en', 'queue.no-machine')), 'avel answers but takes no start');
});

test('remote AC-9 next: the run file keeps placed, which another session keeps and --fresh clears', () => {
  const t = remoteProject(['[ ] rrr'], { rrr: 'avel' });
  const machines = JSON.stringify([{ host: 'avel', folder: t.other, places: 2 }]);
  const ssh = localSsh();
  putRun(t.main, { starting: ['rrr'] });
  const first = doNext(t.main, ['--machines', machines], { ssh });
  assert.equal(first.code, 0, first.stderr);
  assert.deepEqual(jsonOf(first.stdout).actions, [], 'a change another machine claimed gets no start here, and no session anywhere (helper-conductor D-13)');
  assert.equal(stateOf(t.main).placed.rrr.machine, 'avel');
  const after = doNext(t.main, ['--machines', machines], { ssh });
  assert.equal(after.code, 0, after.stderr);
  assert.equal(stateOf(t.main).placed.rrr.machine, 'avel', 'kept while its line is open elsewhere');
  const other = doRun(t.main, '', { session: 'S2', extra: ['--machines', machines], ssh });
  assert.equal(other.code, 0, other.stderr);
  assert.equal(stateOf(t.main).placed.rrr?.machine, 'avel', 'a run from another session keeps it');
  const fresh = doRun(t.main, '', { session: 'S3', extra: ['--fresh', '--machines', machines], ssh });
  assert.equal(fresh.code, 0, fresh.stderr);
  assert.deepEqual(stateOf(t.main).placed, {}, '--fresh clears it');
  // A file of the earlier form, or a damaged field, reads as nothing placed.
  putRun(t.main, { placed: { rrr: 'avel', 'not an id!': { machine: 'avel' }, ok: { machine: 'avel', at: AT }, bad: { machine: 3 } } });
  assert.deepEqual(Object.keys(loopModule.readRun(runFileOf(t.main)).placed), ['ok']);
  putRun(t.main, {});
  assert.deepEqual(loopModule.readRun(runFileOf(t.main)).placed, {});
});

test('remote AC-9 checkout: the worktree is made on the other clone from its branch', () => {
  const t = remoteProject(['[ ] rrr'], {});
  openChange(t.main, 'rrr', { script: 'devkit', why: 'doubt', request: 'Do rrr\n', lang: 'en', env: cleanEnv, machine: 'avel', places: '2', remote: true });
  assert.equal(git(t.main, 'branch', '--list', 'rrr'), '', 'the open left no local branch');
  assert.equal(git(t.other, 'branch', '--list', 'rrr'), '', 'the other clone has none either');
  const machines = JSON.stringify([{ host: 'avel', folder: t.other, places: 2 }]);
  const calls = [];
  const run = (extra = [], opts = {}) => cmd(t.main, ['checkout', '--change', 'rrr', '--lang', 'en', '--machines', machines, ...extra], { ssh: localSsh(calls), ...opts });
  const worktree = join(t.other, '.claude', 'worktrees', 'rrr');
  const r = run();
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { version: 1, change: 'rrr', machine: 'avel', worktree });
  assert.equal(git(worktree, 'rev-parse', '--abbrev-ref', 'HEAD'), 'rrr');
  assert.equal(git(worktree, 'rev-parse', 'HEAD'), git(t.main, 'ls-remote', 'origin', 'refs/heads/rrr').split('\t')[0], 'from the claim\'s branch');
  assert.equal(existsSync(join(worktree, 'openspec', 'changes', 'rrr', '.openspec.yaml')), true);
  assert.deepEqual([calls[0].host, calls[0].argv.slice(0, 4), calls[0].argv.slice(4), calls[0].timeout], ['avel', ['node', '--input-type=module', '-', 'checkout'], [t.other, 'rrr'], 120_000]);
  assert.deepEqual(JSON.parse(run().stdout), { version: 1, change: 'rrr', machine: 'avel', worktree }, 'asked again, it is the same worktree');
  // Refusals: no claim, a machine that is not listed, a machine that fails. Exit 3, the reply names the change, and nothing is written locally.
  const refusals = [
    ['no claim', cmd(t.main, ['checkout', '--change', 'nothing', '--lang', 'en', '--machines', machines], { ssh: localSsh() })],
    ['not listed', cmd(t.main, ['checkout', '--change', 'rrr', '--lang', 'en', '--machines', JSON.stringify([{ host: 'other', folder: '/x', places: 1 }])], { ssh: localSsh() })],
    ['ssh fails', run([], { ssh: silentSsh })],
  ];
  for (const [name, r] of refusals) {
    assert.equal(r.code, 3, name);
    const reply = JSON.parse(r.stdout).reply;
    assert.match(reply, /I could not make the folder of (nothing|rrr) on /, name);
  }
  assert.match(JSON.parse(refusals[2][1].stdout).reply, /no route to host/);
  assert.equal(existsSync(runFileOf(t.main)), false, 'nothing is written locally');
  assert.equal(cmd(t.main, ['checkout', '--change', 'rrr', '--lang', 'en', '--machines', 'avel:/r:2'], { ssh: localSsh() }).stdout, `${render('en', 'machines-unreadable')}\n`);
});

test('remote AC-12 next: a silent machine gets no change, and its placed change no session', () => {  // class M: the session start and the run that waits on a machine are gone (D-13)
  const claims = { rrr: claimOf('avel') };
  const f = machinesWorld({ lines: ['[ ] rrr', '[ ] bbb'], claims, machines: [avelSilent()], placed: { rrr: { machine: 'avel', at: AT } } });
  const r = decideRoadmap(f);
  assert.deepEqual(changesOf(r), [['bbb', 'start']], 'no session for rrr');
  assert.deepEqual(startsOf(r), [['bbb', 'mac', false, 'run']], 'the new change stays on this machine');
  assert.ok(r.lines.includes(say('roadmap-machine-silent', { machine: 'avel' })), r.lines.join('|'));
  assert.equal(r.state.announced['machine:avel'], 'silent');
  assert.equal(r.lines.some((l) => /rrr/.test(l) && /started/i.test(l)), false);
  const again = decideRoadmap({ ...f, announced: r.state.announced });
  assert.equal(again.lines.includes(say('roadmap-machine-silent', { machine: 'avel' })), false, 'once per silence');
  // It answers again: the record goes, so a later silence is said again; its placed change still gets no session (helper-conductor D-13).
  const back = decideRoadmap({ ...f, machines: [avelAnswers()], announced: r.state.announced });
  assert.equal(back.state.announced['machine:avel'], undefined);
  assert.deepEqual(changesOf(back).filter(([id]) => id === 'rrr'), []);
});

test('remote locks stop: no ssh from the stop hook, and a start only another machine could take does not refuse the stop', () => {
  const t = remoteProject(['[ ] rr'], {});
  openChange(t.other, 'rr', { script: 'devkit', why: 'doubt', request: 'Do rr\n', lang: 'en', env: cleanEnv, machine: 'avel' }); // pushed after this clone's fetch
  putRun(t.main, { places: 1, placed: { rr: { machine: 'avel', at: AT } } });
  const transcript = lkRun(1);
  const routes = [];
  const gh = (args) => { routes.push(args[1] ?? ''); return OFFLINE(); };
  const ssh = () => assert.fail('the stop hook never reaches another machine');
  withTmp((tmp) => {
    const d = loopModule.roadmapStopDecision(lkStopInput(t.main, transcript), lkOpts({ env: { ...LK_ENV, CLAUDE_PLUGIN_OPTION_MACHINES: MACHINES_AVEL }, gh, ssh }));
    assert.deepEqual([d.decision, d.why], ['allow', 'nothing-ready'], 'the placed change of a machine nobody asked has no session to start here');
    nothingRecorded(tmp);
  });
  assert.deepEqual(routes.filter((r) => /changes\/rr/.test(r)), [], 'the claims are read with one ls-remote and no gh call');
});

// ---------------------------------------------------------------- change-state: phase 2, the board and the start title (design D-5, D-6, D-9)

// The board text as { id: [block, row text] }, block one of owner, running, blocked, queue, outside.
const BLOCK_KEYS = { 'status-owner': 'owner', 'status-running': 'running', 'status-blocked': 'blocked', 'status-queue': 'queue', 'status-outside': 'outside' };
const placedOn = (text, lang = 'en') => {
  const headings = Object.fromEntries(Object.entries(BLOCK_KEYS).map(([key, block]) => [render(lang, key), block]));
  const out = {};
  let block = null;
  for (const line of text.split('\n')) {
    if (headings[line]) { block = headings[line]; continue; }
    const m = /^ {2}(\S+?) +(.*)$/.exec(line);
    if (m && block) out[m[1]] = [block, m[2]];
  }
  return out;
};
const boardRow = (facts, id = 'a', lang = 'en') => placedOn(boardOf({ ...facts, lang }), lang)[id];

test('change-state AC-6 board: each state\'s row sits in its block', async (t) => {
  const GH = (what) => ['running', render('en', 'running.github', { what })];
  const declaredBlocked = { a: { state: 'blocked', why: 'cannot-open', params: { error: 'x' } } };
  const cases = [
    ['waiting for the owner', world({ lines: ['[ ] a'], actions: { a: ownerAct('a') } }), ['owner', render('en', 'gate.approval')]],
    ['running', world({ lines: ['[ ] a'], actions: { a: agentAct('a') } }), ['running', 'Proposal']],
    ['waiting on the checks', world({ lines: ['[ ] a'], actions: { a: githubAct('a', 'checks') } }), GH('checks')],
    ['GitHub did not answer', world({ lines: ['[ ] a'], actions: { a: githubAct('a', 'silent') } }), ['running', 'waiting on GitHub (GitHub did not answer)']],
    ['blocked', world({ lines: ['[ ] a'], actions: { a: blockedAct('a', 'tests-red', { phase: 2 }) } }), ['blocked', 'the tests of phase 2 failed']],
    ['a declared blocked end with no folder', world({ lines: ['[ ] a'], declared: declaredBlocked }), ['blocked', 'it could not be opened (x)']],
    ['a declared wait for the owner', world({ lines: ['[ ] a'], actions: { a: agentAct('a') }, declared: { a: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: {} } } }), ['owner', render('en', `gate.${GATE_OF_WHY['waiting-pr-decision']}`)]],
    ['a stage in flight', world({ lines: ['[ ] a'], inflight: { a: FLYING } }), ['running', 'proposal']],
  ];
  for (const [label, facts, row] of cases) await t.test(label, () => assert.deepEqual(boardRow(facts), row));
  const archived = world({ lines: ['[ ] a', '[ ] b'], places: 2, actions: { a: archivedAct('a'), b: agentAct('b') } });
  assert.equal(boardRow(archived, 'a'), undefined, 'the archived entry is in no block');
  assert.deepEqual(boardRow(archived, 'b'), ['running', 'Proposal']);
});

test('change-state AC-6 board parity: every entry kind of entriesOf keeps its block and its words', async (t) => {
  const phased = { ...agentAct('a'), detail: { phase: 2 } };
  const cases = [
    // [label, facts, [block, text] in en, [block, text] in pt-BR]
    ['agent', world({ lines: ['[ ] a'], actions: { a: agentAct('a') } }), ['running', 'Proposal'], ['running', 'Proposal']],
    ['agent with a phase', world({ lines: ['[ ] a'], actions: { a: phased }, phaseTotals: { a: 3 } }), ['running', 'Proposal, phase 2 of 3'], ['running', 'Proposal, fase 2 de 3']],
    ['session step', world({ lines: ['[ ] a'], actions: { a: sessionAct('a') } }), ['running', 'Code review'], ['running', 'Code review']],
    ['wait', world({ lines: ['[ ] a'], actions: { a: githubAct('a', 'merge') } }), ['running', 'waiting on GitHub (the merge of the pull request)'], ['running', 'esperando o GitHub (o merge do pull request)']],
    ['grill', world({ lines: ['[ ] a'], actions: { a: grillAct('a') } }), ['owner', 'your answers about its request'], ['owner', 'as suas respostas sobre o pedido']],
    ['owner wait', world({ lines: ['[ ] a'], actions: { a: ownerAct('a') } }), ['owner', 'your approval of the plan'], ['owner', 'a sua aprovação do plano']],
    ['blocked', world({ lines: ['[ ] a'], actions: { a: blockedAct('a', 'tests-red', { phase: 2 }) } }), ['blocked', 'the tests of phase 2 failed'], ['blocked', 'os testes da fase 2 falharam']],
    ['stage in flight', world({ lines: ['[ ] a'], inflight: { a: FLYING } }), ['running', 'proposal'], ['running', 'proposal']],
    ['wait in flight', world({ lines: ['[ ] a'], inflight: { a: { kind: 'wait', what: 'checks', at: AT } } }), ['running', 'waiting on GitHub (the checks of the pull request)'], ['running', 'esperando o GitHub (os checks do pull request)']],
    ['declared blocked', world({ lines: ['[ ] a'], declared: { a: { state: 'blocked', why: 'cannot-open', params: { error: 'x' } } } }), ['blocked', 'it could not be opened (x)'], ['blocked', 'não foi possível abrir (x)']],
  ];
  for (const [label, facts, en, pt] of cases) {
    await t.test(label, () => {
      assert.deepEqual(boardRow(facts, 'a', 'en'), en, 'en');
      assert.deepEqual(boardRow(facts, 'a', 'pt-BR'), pt, 'pt-BR');
    });
  }
  await t.test('archived', () => assert.equal(boardRow(world({ lines: ['[ ] a'], actions: { a: archivedAct('a') } })), undefined));
});

test('change-state AC-6 status and state agree: each open roadmap change\'s block is its state\'s', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] c', '[ ] d'));
  for (const id of ['a', 'b', 'c', 'd']) addOpen(root, id);
  putRun(root, {
    places: 4,
    inflight: { b: inFlight('proposal'), d: { kind: 'wait', what: 'merge', at: AT } },
    declared: { c: { state: 'blocked', why: 'tests-red', params: { phase: 1 } } },
  });
  const board = placedOn(doStatus(root).stdout);
  assert.deepEqual(Object.fromEntries(Object.entries(board).map(([id, [block]]) => [id, block])), { a: 'owner', b: 'running', c: 'blocked', d: 'running' });
  const r = changeMain(['state', '--lang', 'en'], { cwd: root, env: cleanEnv, gh: OFFLINE });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const BLOCK_OF = { 'waiting-for-owner': 'owner', blocked: 'blocked', running: 'running', 'waiting-on-github': 'running' };
  const states = Object.fromEntries(JSON.parse(r.stdout).changes.map((e) => [e.change, BLOCK_OF[e.state]]));
  assert.deepEqual(states, Object.fromEntries(Object.entries(board).map(([id, [block]]) => [id, block])));
});

// ---------------------------------------------------------------- state-skips-unlocated: the board (phase 2, design D-4, D-7)

// The setup of this section (design D-7): change `x`'s active folder only in a worktree on branch `side`, nothing of `x` in the main
// checkout; `a` is an ordinary open change of the main checkout. Layers: the board, the roadmap decision and the roadmap stop lock, over
// `collectRoadmap`; suite: roadmap-loop. Every phrase comes from `render`, never a literal.
const unplacedProject = ({ lines = ['[ ] a', '[ ] x'], changes = { a: {} }, branch = 'side' } = {}) => {
  const root = lkProject(lines, changes);
  const wt = join(root, '.claude', 'worktrees', branch);
  git(root, 'worktree', 'add', '-q', '-b', branch, wt);
  const c0 = git(wt, 'rev-parse', 'HEAD');
  put(wt, {
    'openspec/changes/x/.openspec.yaml': 'schema: devkit\n',
    ...Object.fromEntries(['requirements', 'decisions'].map((stage) => [`openspec/changes/x/${LK_PLAN[stage]}`, `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n# ${stage}\n`])),
  });
  return { root, side: realpathSync(wt) };
};
const wrongBranchText = (lang) => render(lang, 'blocked-why.wrong-branch');
const BLOCK_OF_STATE = { 'waiting-for-owner': 'owner', blocked: 'blocked', running: 'running', 'waiting-on-github': 'running' };
const stateEntriesOf = (root, lang = 'en') => {
  const r = changeMain(['state', '--lang', lang], { cwd: root, env: cleanEnv, gh: OFFLINE });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return Object.fromEntries(JSON.parse(r.stdout).changes.map((e) => [e.change, e]));
};
const boardOfRoot = (root, lang = 'en') => {
  const r = cmd(root, ['status', '--lang', lang, '--load-limit', '80']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return r.stdout;
};

test('unlocated 2: the board lists an unplaced roadmap line under Blocked and the others as before', () => {
  const { root } = unplacedProject();
  const before = placedOn(boardOfRoot(lkProject(['[ ] a', '[ ] x'], { a: {} })));
  const board = placedOn(boardOfRoot(root));
  assert.deepEqual(board.x, ['blocked', wrongBranchText('en')]);
  assert.deepEqual(board.a, before.a, 'a reads as on the same project without the worktree');
  assert.notEqual(board.a[0], 'blocked');
});

test('unlocated 2: the board in Brazilian Portuguese', () => {
  const { root } = unplacedProject();
  const text = boardOfRoot(root, 'pt-BR');
  assert.ok(text.split('\n').includes(render('pt-BR', 'status-blocked')), text);
  assert.deepEqual(placedOn(text, 'pt-BR').x, ['blocked', wrongBranchText('pt-BR')]);
  assert.notEqual(wrongBranchText('pt-BR'), wrongBranchText('en'));
});

test('unlocated 2: the board and the state command agree on every open roadmap change, and on x\'s words', () => {
  const { root } = unplacedProject();
  const board = placedOn(boardOfRoot(root));
  const states = stateEntriesOf(root);
  assert.deepEqual(Object.keys(board).sort(), ['a', 'x']);
  for (const id of ['a', 'x']) assert.equal(board[id][0], BLOCK_OF_STATE[states[id].state], `${id}: the block is the state's`);
  assert.equal(board.x[1], states.x.reason.text, 'x\'s words are the state\'s reason text');
});

test('unlocated 2: a roadmap decision says once that x stopped and hands a\'s stage', () => {
  const { root } = unplacedProject();
  putRun(root, { places: 2 });
  const first = doNext(root);
  assert.equal(first.code, 0, first.stdout + first.stderr);
  const stopped = say('roadmap-blocked-others', { id: 'x', why: 'wrong-branch' });
  assert.deepEqual(events(first.stdout).filter((l) => l === stopped), [stopped], 'x\'s stop is said once, with the others going on');
  assert.deepEqual(jsonOf(first.stdout).actions.map((x) => [x.change, x.kind]), [['a', 'agent']]);
  const second = doNext(root);
  assert.equal(second.code, 0, second.stdout + second.stderr);
  assert.deepEqual(events(second.stdout), [], 'a second decision repeats no line');
});

test('unlocated 2: the roadmap stop lock refuses for a\'s ready stage with x unplaced', () => {
  const { root } = unplacedProject();
  putRun(root, { places: 2 });
  const { d } = stopOf(root, lkRun(2));
  assert.deepEqual([d.decision, d.change], ['refuse', 'a'], d.reason ?? d.why);
  assert.match(d.reason, /the change a has the stage proposal ready/);
});

test('unlocated 2: the roadmap stop lock lets the stop through when x is the only open line', () => {
  const { root } = unplacedProject({ lines: ['[ ] x'], changes: {} });
  putRun(root, { places: 1 });
  const { d } = stopOf(root, lkRun(1));
  assert.deepEqual([d.decision, d.why], ['allow', 'nothing-ready'], d.reason ?? d.why);
});

test('unlocated 2: a placed roadmap line reads as before', () => {
  const { root } = unplacedProject({ branch: 'x' });
  const board = placedOn(boardOfRoot(root));
  const s = changeLoopModule.changeState(changeLoopModule.nextAction(root, 'x', { env: cleanEnv, lang: 'en', gh: OFFLINE }), null, { lang: 'en' });
  assert.notEqual(board.x[0], 'blocked', 'x is placed: its worktree is on the branch x');
  assert.deepEqual(board.x, [BLOCK_OF_STATE[s.state], render('en', 'running.stage', { title: s.stageTitle })]);
});

test('unlocated 2: the board follows the run file first for an unplaced line, as the state command does', async (t) => {
  const { root } = unplacedProject();
  await t.test('a declared end of x wins over the stand-in', () => {
    putRun(root, { places: 2, declared: { x: { state: 'blocked', why: 'tests-red', params: { phase: 1 } } } });
    const row = placedOn(boardOfRoot(root)).x;
    const s = stateEntriesOf(root).x;
    assert.deepEqual(row, ['blocked', render('en', 'blocked-why.tests-red', { phase: 1 })]);
    assert.deepEqual([s.state, s.reason.code, row[1]], ['blocked', 'tests-red', s.reason.text]);
  });
  await t.test('a stage of x in flight reads as running', () => {
    putRun(root, { places: 2, inflight: { x: inFlight('design') } });
    const row = placedOn(boardOfRoot(root)).x;
    const s = stateEntriesOf(root).x;
    assert.deepEqual([s.state, s.stage], ['running', 'design']);
    assert.deepEqual(row, [BLOCK_OF_STATE[s.state], render('en', 'running.stage', { title: s.stageTitle })]);
  });
});

// ================================================================ roadmap-sessions-upfront, phase 5: the held state through changeState (design D-6, D-11)

// The state changeState derives for a change of a conducted run that records the hold `why` (with `after` for a dependency), as the drive's held end leaves it (S13).
const heldStateOf = (action, why, after = null, lang = 'en') => changeLoopModule.changeState(
  action,
  changeLoopModule.runFactsOf({ task: { id: 'devkit-roadmap-tick-repo-1a2b3c4d', cron: '*/5 * * * *', at: AT }, holds: { [action.change]: { kind: why, at: AT, recheckAt: null, params: after === null ? {} : { after } } } }, action.change, { onRoadmap: true }),
  { lang },
);

// Class M (helper-conductor D-15): the held end `sessionDecide` gives the drive, whose gate case (`owner`) is the owner line's now (S10).
test('upfront AC-10 helper-next: every held end carries the state changeState derives, and its title and icon come from it', () => {
  const cases = [
    ['place', implAct('a'), { occupied: { b: { at: AT } } }, 'held-place', '⏳', '⏳ a'],
    ['load', implAct('a'), { load: 95 }, 'held-load', '⏳', '⏳ a'],
    ['after', agentAct('a', 'proposal'), { waitsFor: 'x' }, 'held-after', '⏳', '⏳ a'],
  ];
  for (const [name, action, over, code, icon, title] of cases) {
    const r = sd(action, over);
    const h = r.action;
    assert.equal(h.kind, 'held', name);
    const expected = heldStateOf(action, h.held.why, over.waitsFor ?? null);
    assert.equal(expected.reason?.code, code, `${name}: the state's reason`);
    assert.deepEqual(h.state, expected, `${name}: the state is changeState's`);
    assert.deepEqual([h.sessionTitle, h.icon], [title, icon], name);
    assert.equal(h.sessionTitle, h.state.title, `${name}: the title is the state's`);
  }
  assert.equal(sd(grillAct('a')).action.kind, 'grill', 'a gate is no hold of the place rule: the drive ends there with the owner line');
  assert.equal(sd(implAct('a')).action.state, undefined, 'a claimed change gets the change loop\'s action back, with no state of ours');
});

// Class M (helper-conductor D-15): the board of a conducted run, whose holds are the run file's own.
test('upfront AC-10 status: a held row is placed by the state\'s reason, in the queue with its words', () => {
  const impl = (id) => agentAct(id, 'implementation', { stageTitle: 'Implementation' });
  const task = { id: 'devkit-roadmap-tick-repo-1a2b3c4d', cron: '*/5 * * * *', at: AT };
  const holds = {
    b: { kind: 'place', at: AT, recheckAt: null, params: {} }, c: { kind: 'after', at: AT, recheckAt: null, params: { after: 'a' } }, d: { kind: 'load', at: AT2, recheckAt: null, params: {} },
  };
  for (const lang of ['en', 'pt-BR']) {
    const facts = world({
      lang, lines: ['[ ] a', '[ ] b', '[ ] c (after: a)', '[ ] d'], places: 1,
      actions: { a: impl('a'), b: impl('b'), c: agentAct('c'), d: impl('d') },
      run: { task, claims: {}, holds, ownerWaits: {} },
    });
    const rows = boardOf(facts).split('\n');
    const queueAt = rows.indexOf(render(lang, 'status-queue'));
    assert.ok(queueAt >= 0, `${lang}: the queue block`);
    for (const id of ['b', 'c', 'd']) {
      const s = heldStateOf(facts.actions[id], holds[id].kind, holds[id].params.after ?? null, lang);
      assert.match(s.reason?.code ?? '', /^held-/, `${lang} ${id}: the state's reason`);
      const at = rows.indexOf(`  ${id.padEnd(4)}${s.reason.text}`);
      assert.ok(at > queueAt, `${lang} ${id}: ${s.reason.text}\n${rows.join('\n')}`);
    }
  }
});

// Class M (helper-conductor D-15): driven through `helper-next` of a conducted run, whose held end keeps the state `changeState` derives.
test('upfront AC-10 command: the state command, helper-next and the board agree on a change held for a place and one held for a dependency', () => {
  const placeRoot = upChange({ roadmap: ['[ ] a'], run: conductedRun(['a'], { occupied: { b: { at: AT } } }) });
  addOpen(placeRoot, 'b'); // an occupied entry of a change that is not open is pruned before the place rule (D-3)
  approve(placeRoot);
  const next = helperNextOf(placeRoot, 'a');
  assert.deepEqual([next.kind, next.end.why, next.held.why, next.state.title], ['end', 'place', 'place', '⏳ a']);
  const stateEntry = JSON.parse(changeLoopModule.main(['state', '--change', 'a', '--lang', 'en'], { cwd: placeRoot, env: cleanEnv, gh: OFFLINE }).stdout).changes[0];
  assert.deepEqual([stateEntry.state, stateEntry.reason.code, stateEntry.title], ['running', 'held-place', '⏳ a']);
  for (const key of ['state', 'reason', 'stage', 'stageTitle', 'phase', 'stageIcon', 'stateIcon', 'title']) assert.deepEqual(next.state[key], stateEntry[key], `place: ${key}`);
  assert.ok(doStatus(placeRoot).stdout.split('\n').includes(`  a   ${stateEntry.reason.text}`), doStatus(placeRoot).stdout);

  const { root, wt } = upBase({ archive: false, conducted: true });
  putRun(root, conductedRun(['b'], { places: 2 }));
  const afterNext = helperNextOf(wt, 'b');
  assert.deepEqual([afterNext.kind, afterNext.end.why, afterNext.held.why, afterNext.held.after], ['end', 'after', 'after', 'a']);
  const afterEntry = JSON.parse(changeLoopModule.main(['state', '--change', 'b', '--lang', 'en'], { cwd: wt, env: cleanEnv, gh: OFFLINE }).stdout).changes[0];
  assert.deepEqual([afterEntry.state, afterEntry.reason.code, afterEntry.reason.text, afterEntry.title], ['running', 'held-after', 'open, waits for a', '⏳ b']);
  for (const key of ['state', 'reason', 'stage', 'stageTitle', 'phase', 'stageIcon', 'stateIcon', 'title']) assert.deepEqual(afterNext.state[key], afterEntry[key], `after: ${key}`);
  const board = doStatus(root).stdout;
  assert.ok(board.split('\n').some((r) => r.startsWith('  b') && r.endsWith(afterEntry.reason.text)), board);
});

// ================================================================ roadmap-sessions-upfront, phase 7: the fixes of review round 1 (design D-16)

// Invariant (AC-12, finding 1): a plan push carries the plan files as they are, a tick of tasks.md included, and an approval written again is pushed again.
// Layer: push command. Suite: roadmap-loop. Class M (helper-conductor D-15): the push action `next` gave a run with a session per change is gone.
test('upfront AC-12 push: the plan push carries the ticks of tasks.md, and an approval written again is pushed again', () => {
  const { root, origin } = upPushed();
  const approval = (attempt) => `<!-- devkit-stage approval result=passed attempt=${attempt} commit=none -->\n# Plan approval: a\n\n- Status: APPROVED\n`;
  const send = (what) => cmd(root, ['push', '--change', 'a', '--what', what, '--lang', 'en'], PUSH_OPTS);
  assert.equal(send('grill').code, 0);
  put(root, { 'openspec/changes/a/approval.md': approval(1) });
  const first = send('plan');
  assert.equal(first.code, 0, first.stdout + first.stderr);
  // The implementer ticks a box of tasks.md and commits it; origin does not hold it yet.
  const tasks = 'openspec/changes/a/tasks.md';
  put(root, { [tasks]: readFileSync(join(root, tasks), 'utf8').replace('- [ ] 1.1 a', '- [x] 1.1 a') });
  commitAll(root, 'tick 1.1');
  assert.notEqual(git(root, 'rev-parse', 'HEAD'), git(origin, 'rev-parse', 'a'), 'the tick is committed and origin does not hold it');
  // The owner approves the revised plan again: the plan is pushed once more, with the tick.
  put(root, { 'openspec/changes/a/approval.md': approval(2) });
  const again = send('plan');
  assert.equal(again.code, 0, again.stdout + again.stderr);
  assert.match(git(origin, 'show', 'a:openspec/changes/a/approval.md'), /attempt=2/, 'origin holds the new approval');
  assert.match(git(origin, 'show', 'a:openspec/changes/a/tasks.md'), /- \[x\] 1\.1 a/, 'with the plan files');
});

// Invariant (AC-9, finding 4): the places of changes no longer open are pruned before the place rule runs, and `anyway` is no record of a place.
// Layer: helper-next command. Suite: roadmap-loop. Class M (helper-conductor D-15): the drive of a conducted run prunes `occupied` (D-3).
test('upfront AC-9 helper-next: a call prunes the places of changes no longer open before the place rule, and keeps the anyway', () => {
  const root = upChange({ roadmap: ['[ ] a'], run: conductedRun(['a'], { places: 1, occupied: { gone: { at: AT } }, anyway: ['gone'] }) });
  approve(root);
  const next = helperNextOf(root, 'a');
  assert.notEqual(next.kind, 'end', `the place of gone is free, so a takes it: ${JSON.stringify(next.end)}`);
  assert.deepEqual(Object.keys(stateOf(root).occupied), ['a'], 'only the open line keeps its record');
  assert.deepEqual(stateOf(root).anyway, ['gone'], 'anyway is no record of a place: it is not pruned');
});

// Invariant (AC-9, finding 7): of two sessions that reach the last place at once, the one that finds it taken under the lock is held. Layer: helperNext.
// Suite: roadmap-loop. (It pins phase 2's behaviour: it passes on the code it was written against.)
test('upfront AC-9 helper-next: the place is decided again on the run file as read under its lock, so of two sessions only one takes the last place', () => {
  const root = upChange({ run: conductedRun(['a']) });
  addOpen(root, 'b'); // the other session's place is a change that is open (an entry of a closed one is pruned, D-3)
  approve(root);
  const lock = lockFileOf(root);
  mkdirSync(dirname(lock), { recursive: true });
  writeFileSync(lock, '');
  const calls = [];
  const lockSleep = () => { // the other session takes the place while this one waits for the lock
    calls.push(1);
    if (calls.length > 1) return;
    writeFileSync(runFileOf(root), JSON.stringify({ ...stateOf(root), occupied: { b: { at: AT } } }));
    rmSync(lock);
  };
  const action = loopModule.helperNext(root, 'a', { env: cleanEnv, lang: 'en', load: 10, limit: 80, gh: OFFLINE, lockSleep });
  assert.equal(calls.length, 1, 'the call waited for the lock once');
  assert.deepEqual([action.kind, action.held?.why], ['end', 'place'], 'the place a first read found free was taken: the decision is made again');
  assert.deepEqual([Object.keys(stateOf(root).occupied), Object.keys(stateOf(root).queued), stateOf(root).queued.a?.why], [['b'], ['a'], 'place']);
});

// Invariant (AC-8, finding 9): after a merge of the default branch that conflicts, the drive declares the end blocked, so no later helper-next hands the merge again.
// Layer: the skill's text and the loop's reply command. Suite: roadmap-loop. Class M (helper-conductor D-15): the text is the tick's drive in the devkit skill.
test('upfront AC-8 skill: after a merge-base exit 3 the tick\'s drive declares the end blocked with base-conflict', () => {
  const item = skillMd().split('\n').find((l) => l.includes('A `merge-base` step runs `detail.command`'));
  assert.ok(item, 'the drive names the merge-base step');
  assert.ok(item.includes('on exit 3 records'), 'it says when');
  assert.ok(item.includes('change-loop.mjs" reply blocked --param id=<id> --param why=base-conflict --param error='), 'it names the declaration');
  assert.ok(item.includes('--lang <the note\'s language>'), 'in the person\'s language');
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  const r = changeMain(['reply', 'blocked', '--param', 'id=a', '--param', 'why=base-conflict', '--param', 'error=x', '--lang', 'en'], { cwd: root, env: cleanEnv, gh: OFFLINE });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(r.stdout.split('\n')[0], 'devkit-end: a blocked');
  assert.ok(r.stdout.includes(render('en', 'blocked-why.base-conflict', { error: 'x' })), r.stdout);
});

// Invariant (AC-1, AC-2, review round 1): ADR 0021 is accepted by the owner's words in approval.md with its amendments of ADR 0004 and ADR 0010's decision 8,
// its Notes and the config line follow, and the changelog calls the new subcommands by name and the two actions actions. Layer: the documents. Suite: roadmap-loop.
test('upfront ADR 0021: the documents follow', () => {
  const REPO = join(HERE, '..', '..', '..');
  const read = (...p) => readFileSync(join(REPO, ...p), 'utf8');
  const flat = (text) => text.replace(/\s+/g, ' ');
  const name = '0021-a-roadmap-run-opens-every-change-at-its-start.md';
  const adr = read('docs', 'adr', name);
  assert.match(adr, /^- Status: superseded by ADR /m); // class E (helper-conductor D-15, D-16): ADR 0021 is superseded; the number of the record is the delivery's
  const changes = join(REPO, 'openspec', 'changes');
  const archived = existsSync(join(changes, 'archive')) ? readdirSync(join(changes, 'archive')).filter((d) => /^\d{4}-\d{2}-\d{2}-roadmap-sessions-upfront$/.test(d)).sort() : [];
  const approvalPath = existsSync(join(changes, 'roadmap-sessions-upfront', 'approval.md')) ? join(changes, 'roadmap-sessions-upfront', 'approval.md') : join(changes, 'archive', archived.at(-1) ?? '', 'approval.md');
  const approval = readFileSync(approvalPath, 'utf8');
  const date = approval.match(/^- Date: (\d{4}-\d{2}-\d{2})$/m)?.[1];
  const words = approval.match(/^- Owner's words: "(.+)"$/m)?.[1].replaceAll('`', '');
  assert.ok(date && words, 'approval.md has its date and the owner\'s words');
  const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(adr, new RegExp(`^- Accepted by: the owner, on ${date}, in the message that approved the plan of the change: \`${escaped(words)}\`; recorded in \`openspec/changes/roadmap-sessions-upfront/approval\\.md\`$`, 'm'));
  const amends = flat(adr.slice(adr.indexOf('- Amends:'), adr.indexOf('\n\n', adr.indexOf('- Amends:'))));
  assert.match(amends, /ADR 0004 \(0004-devkit-per-project\.md\)/, 'it amends ADR 0004');
  assert.match(amends, /ADR 0010 \(0010-openspec-as-the-harness\.md\)[^;]*decision 8/, 'and ADR 0010\'s decision 8');
  const decision = flat(sectionOf(adr, '## Decision', '## Consequences'));
  for (const word of ['renumber', 'follow-up']) assert.ok(decision.includes(word), `the Decision says ${word}`);
  const link = `[ADR 0021](${name})`;
  const adr4 = read('docs', 'adr', '0004-devkit-per-project.md');
  assert.ok(adr4.split('\n').slice(0, 8).includes(`- Amended by ADR 0021 (${name})`), 'ADR 0004 has the Amended by line in its header');
  const note4 = flat(adr4.slice(adr4.indexOf('Note (roadmap-sessions-upfront')));
  assert.ok(adr4.includes('Note (roadmap-sessions-upfront'), 'ADR 0004 has the Note');
  assert.ok(note4.split(' Note (')[0].includes(link), 'the Note links ADR 0021');
  const adr10 = read('docs', 'adr', '0010-openspec-as-the-harness.md');
  const note10 = flat(adr10.slice(adr10.indexOf('Note (roadmap-sessions-upfront'))).split(' Note (')[0];
  assert.ok(adr10.includes('Note (roadmap-sessions-upfront'), 'ADR 0010 has the Note');
  assert.ok(/decision 8/i.test(note10) && note10.replaceAll('`', '').includes('a lone /devkit change'), 'ADR 0010\'s Note names decision 8 and the lone change');
  const adrs = read('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.ok(adrs.includes('amends 0004, 0006, 0010, 0011, 0013, 0014, 0017 and 0020'), 'the ADRs line names the amended ADRs');
  const log = read('CHANGELOG.md');
  const entryStart = log.indexOf('## 0.37.0');
  const entry = flat(log.slice(entryStart, log.indexOf('\n## ', entryStart + 1)));
  const subcommands = /New subcommands:([^.]*)\./.exec(entry)?.[1] ?? '';
  for (const sub of ['session-next', 'session-wait', 'merge-base', 'push', 'check']) assert.ok(subcommands.includes(`\`${sub}\``), `the entry names ${sub} a subcommand`);
  for (const action of ['schedule-check', 'delete-check']) {
    assert.ok(!subcommands.includes(action), `${action} is no subcommand`);
    assert.ok(entry.includes(`\`${action}\``), `the entry still names ${action}`);
  }
});

// ================================================================ roadmap-sessions-upfront over remote-worker: the second merge of main

// Invariant (the run file): the places held (`occupied`, { at }) and the changes opened for another machine (`placed`, { machine, at }) are two records:
// readRun keeps each in its own shape, and both outlive the session that started the run. Layer: readRun and OUTLIVES. Suite: guard.
test('upfront merge run file: occupied and placed are two records that readRun keeps apart, and both outlive a session', () => {
  const root = projectWith(null);
  mkdirSync(dirname(runFileOf(root)), { recursive: true });
  const read = (obj) => { writeFileSync(runFileOf(root), JSON.stringify(obj)); return loopModule.readRun(runFileOf(root)); };
  const both = read({ occupied: { a: { at: AT } }, placed: { b: { machine: 'avel', at: AT } } });
  assert.deepEqual([both.occupied, both.placed], [{ a: { at: AT } }, { b: { machine: 'avel', at: AT } }]);
  const crossed = read({ occupied: { a: { machine: 'avel', at: AT } }, placed: { b: { at: AT } } });
  assert.deepEqual([crossed.occupied, crossed.placed], [{ a: { at: AT } }, {}], 'a place held names no machine, and a change opened elsewhere must');
  for (const key of ['occupied', 'placed']) assert.ok(changeLoopModule.OUTLIVES.includes(key), `${key} outlives the session that started the run`);
  assert.deepEqual(Object.keys(loopModule.readRun(join(lkSandbox(), 'none.json'))).filter((k) => ['occupied', 'placed'].includes(k)).sort(), ['occupied', 'placed']);
});

// Invariant (the machines setting over the one-opening rule): with the setting set an opening goes to this machine only, and a loaded machine holds it whatever the
// listed machines answer. Layer: decideRoadmap. Suite: guard. Class M (helper-conductor D-13): no machine but this one takes a start.
test('upfront merge placement: with the machines setting set a loaded machine opens none and its start is held, whatever the listed machines answer', () => {
  const lines = ['[ ] r1', '[ ] r2 (after: r1)'];
  assert.deepEqual(startsOf(decideRoadmap(machinesWorld({ lines }))), [['r1', 'mac', false, 'run']], 'this machine opens the ready line, the waiting one waits for it');
  assert.deepEqual(startsOf(decideRoadmap(machinesWorld({ lines, load: 90, limit: 80 }))), [], 'the loaded machine takes none, and an answering one takes none for it');
  const held = decideRoadmap(machinesWorld({ lines, machines: [avelSilent()], load: 90, limit: 80 }));
  assert.deepEqual(startsOf(held), [], 'no machine can take them');
  assert.deepEqual(changesOf(held), [['r1', 'hold']]);
});

// ================================================================ roadmap-sessions-upfront beside remote-worker: the places of this machine (phase 9, design D-18)

// The ids are two letters long because a claim on `origin` is read only for a change name (`NAME` of the change loop): `aa` is the change session under test,
// `bb`, `cc` and `dd` are other changes of this machine.
const D18_YAML = `schema: devkit\nx-devkit-machine: ${thisMachine()}\nx-devkit-places: run\n`;
const D18_APPROVAL = '# Approval\n\n- Status: APPROVED\n';

// Change `aa` on its branch (its plan approved only once the test calls `approve`) with the claim of this machine on the run's own count, `places: 1`, an `origin`
// that holds only main, and each of `others` (changes of this machine with the same claim) with its branch and approval.md on that `origin`, pushed from a second clone.
function d18Project({ roadmap = ['[ ] aa'], others = [] }) {
  const root = upChange({ id: 'aa', roadmap, files: { 'openspec/changes/aa/.openspec.yaml': D18_YAML }, run: conductedRun(['aa'], { places: 1 }) });
  const origin = tmpFolder('devkit-d18-origin-');
  git(origin, 'init', '-q', '--bare', '-b', 'main');
  git(root, 'remote', 'add', 'origin', origin);
  git(root, 'push', '-q', 'origin', 'main');
  const clones = tmpFolder('devkit-d18-clone-');
  const other = join(clones, 'clone');
  git(clones, 'clone', '-q', origin, other);
  for (const id of others) {
    git(other, 'checkout', '-q', '-b', id, 'origin/main');
    put(other, { [`openspec/changes/${id}/.openspec.yaml`]: D18_YAML, [`openspec/changes/${id}/approval.md`]: D18_APPROVAL });
    commitAll(other, `plan ${id}`);
    git(other, 'push', '-q', 'origin', id);
  }
  git(root, 'fetch', '-q', 'origin');
  return { root, origin, other };
}
const d18Claims = (root) => Object.fromEntries(changeLoopModule.remoteClaims(root, { env: cleanEnv, gh: OFFLINE }).claims);
// This machine's row of the board of a conducted run over the claims `origin` holds and the run's `occupied`: the text before the open count.
function d18Row(root, { occupied = {}, ids = ['aa', 'bb'] }) {
  const f = machinesWorld({
    lines: ids.map((id) => `[ ] ${id}`), local: Object.fromEntries(ids.map((id) => [id, agentAct(id)])), places: 1, claims: d18Claims(root), occupied, queued: {}, thisMachine: thisMachine(),
    run: { task: { id: 'devkit-roadmap-tick-repo-1a2b3c4d', cron: '*/5 * * * *', at: AT }, claims: {}, holds: {}, ownerWaits: {} },
  });
  const name = render('en', 'machine.this', { name: thisMachine() });
  const row = boardOf(f).split('\n').find((l) => l.trim().startsWith(name));
  return row.trim().slice(name.length).trim().split(' · ')[0];
}
const d18Taken = (taken) => render('en', 'machine.row', { taken, places: 1, open: 0 }).split(' · ')[0];
const d18Shape = (action) => [action.kind, action.stage, action.step ?? action.end?.why ?? action.held?.why ?? null];
const d18Next = (root) => helperNextOf(root, 'aa');

// Invariant: a place of this machine frees with the load stages, whatever its claim on origin, and the board of a conducted run counts the run's own places only.
// Layer: sessionDecide, boardOf. Suite: roadmap-loop. Class M (helper-conductor D-15, D-13): the run file's `occupied` is the count; the claims of origin fill none.
test('upfront D-18 place: a place of this machine frees when its change leaves the load stages, whatever its claim on origin', () => {
  const { root } = d18Project({ roadmap: ['[ ] aa', '[ ] cc'] });
  approve(root, 'aa');
  addOpen(root, 'cc');
  git(root, 'push', '-q', 'origin', 'aa');
  assert.equal(d18Claims(root).aa.placed, true, 'the claim of aa is placed on origin');
  const delivery = endAct('aa', 'waiting-on-github', 'waiting-github', { what: 'merge' }, { stage: 'delivery', stageTitle: 'Delivery' });
  const freed = sd(delivery, { occupied: { aa: { at: AT } }, queued: { cc: { at: AT, why: 'place' } } });
  assert.deepEqual([freed.occupied, Object.keys(freed.queued)], [{}, ['cc']], 'the delivery drops the place of aa and keeps cc queued');
  assert.equal(d18Row(root, { occupied: freed.occupied, ids: ['aa', 'cc'] }), d18Taken(0), 'the board reads no place taken while the claim of aa is placed');
});

// Invariant: a change of the run takes its place by `occupied`, a change another run or session claimed on origin fills none of them, and the board shows the run's count.
// Layer: helper-next and boardOf. Suite: roadmap-loop. Class M (helper-conductor D-15, D-13): the two counts of a run with a session per change are one.
test('upfront D-18 place: a change of the run does not wait for one another claimed on origin, and the board\'s row reads the run\'s places only', () => {
  const { root } = d18Project({ others: ['dd'] });
  approve(root, 'aa');
  git(root, 'push', '-q', 'origin', 'aa');
  const taken = d18Next(root);
  assert.deepEqual(d18Shape(taken), ['agent', 'implementation', 'implement'], JSON.stringify(taken));
  assert.deepEqual(Object.keys(stateOf(root).occupied), ['aa'], 'aa took its place by occupied');
  assert.equal(d18Row(root, { occupied: stateOf(root).occupied, ids: ['aa', 'dd'] }), d18Taken(1), 'aa by occupied, and dd by its claim fills none: one of one');
});

// Invariant: ADR 0021 records its place beside ADR 0020 (Amends and a Note), ADR 0020 names ADR 0021, and the documents qualify the triage by flow and state the two counts.
// Layer: the documents. Suite: roadmap-loop.
test('upfront D-18 docs: ADR 0021 names ADR 0020 in its Amends and a Note, ADR 0020 is amended by ADR 0021, and ADR 0010\'s Note and the config rule qualify the triage by flow', () => {
  const REPO = join(HERE, '..', '..', '..');
  const read = (...p) => readFileSync(join(REPO, ...p), 'utf8');
  const flat = (text) => text.replace(/\s+/g, ' ');
  const plain = (text) => flat(text).replaceAll('`', '');
  const [n20, n21] = ['0020-a-change-can-run-on-another-machine.md', '0021-a-roadmap-run-opens-every-change-at-its-start.md'];
  const adr21 = read('docs', 'adr', n21);
  const amends = flat(adr21.slice(adr21.indexOf('- Amends:'), adr21.indexOf('\n\n', adr21.indexOf('- Amends:'))));
  assert.ok(amends.includes(`ADR 0020 (${n20}), decisions 5 and 8, for a change of this machine whose session claimed the run's ticket`), 'the Amends entry');
  const start = adr21.indexOf('Note (roadmap-sessions-upfront and remote-worker, 2026-11-23)');
  assert.ok(start > adr21.indexOf('## Decision') && start < adr21.indexOf('## Consequences'), 'the second Note sits after the Decision and before the Consequences');
  const note = plain(adr21.slice(start, adr21.indexOf('## Consequences')));
  for (const part of [`[ADR 0020](${n20})`, 'gets no ticket', 'no hook reaches that machine (ADR 0020 decision 7)', 'takes its place from the run\'s own count', 'ends blocked with the reason no-place, titled ⏳ <id>',
    'decision 4 keeps one session cron', 'this machine can hold more places than the run\'s number', 'the board\'s row of this machine then reads above it', 'ADR 0020\'s other decisions hold as written']) {
    assert.ok(note.includes(part), `the Note says: ${part}`);
  }
  const adr20 = read('docs', 'adr', n20);
  assert.ok(adr20.split('\n').slice(0, 8).includes(`- Amended by ADR 0021 (${n21})`), 'ADR 0020 has the Amended by line in its header');
  assert.match(adr20, /^- Status: accepted$/m);
  const noteAt = adr20.indexOf('Note (roadmap-sessions-upfront, 2026-11-23)');
  assert.ok(noteAt > adr20.indexOf('9. ADR 0010 decisions 1 to 8') && noteAt < adr20.indexOf('## Consequences'), 'ADR 0020\'s Note sits after the Decision list and before the Consequences');
  const note20 = plain(adr20.slice(noteAt, adr20.indexOf('## Consequences')));
  for (const part of [`[ADR 0021](${n21})`, 'from the run file, not from origin', 'one session cron', 'The status and the decisions above stay']) assert.ok(note20.includes(part), `ADR 0020's Note says: ${part}`);
  const adr10 = read('docs', 'adr', '0010-openspec-as-the-harness.md');
  const note10 = plain(adr10.slice(adr10.indexOf('Note (roadmap-sessions-upfront'))).split(' Note (')[0];
  assert.ok(note10.includes('of a change that follows flow version 2 or later of its script, the requirements-triage agent answers those first'), 'ADR 0010\'s Note qualifies the triage by flow');
  assert.ok(note10.includes('a change on flow 1 keeps its grill with no triage until the owner moves it (ADR 0021\'s Note)'), 'and says what flow 1 keeps');
  const rule = read('openspec', 'config.yaml').split('\n').find((l) => l.includes('Ask the owner every question that nothing written settles'));
  assert.ok(rule.includes('only in the grill of a change that follows flow version 2 or later of its script; in a change on flow 1 the owner answers every question.'), 'the config rule qualifies the triage by flow');
  const sentence = 'With the machines setting set, a change session of this machine on the run\'s ticket takes its place from the run\'s own count, and its plan on origin is no place taken; '
    + 'a change counted from origin (another machine\'s, or one of this machine whose session claimed no ticket) keeps ADR 0020\'s places, so with both kinds at once this machine can hold more places than the run\'s number, '
    + 'and the board\'s row of this machine then reads above it.';
  for (const file of ['coordination-design.md']) { // helper-conductor D-16 (class E): the flow page's paragraph is rewritten for the conductor; the design page keeps this one with a dated line
    const paragraph = plain(read('docs', file).split('\n').find((l) => l.startsWith('**Opening every change at the start')));
    assert.ok(paragraph.includes(sentence), `${file} holds the sentence in its paragraph "Opening every change at the start"`);
  }
  const log = read('CHANGELOG.md');
  const entryStart = log.indexOf('## 0.37.0');
  const entry = plain(log.slice(entryStart, log.indexOf('\n## ', entryStart + 1)));
  const bullet = entry.slice(entry.indexOf('**devkit-openspec** 0.33.0'), entry.indexOf('- **devkit-core** 0.14.0'));
  assert.ok(bullet.includes('With the machines setting set, a change session of this machine on the run\'s ticket takes its place from the run\'s own count: its plan on origin is no place taken, and the board\'s row of this machine counts those places '
    + 'and the places of this machine\'s changes counted from origin, which a run with both kinds at once can take above the run\'s number.'), 'the 0.33.0 bullet of the changelog holds the sentence');
});
