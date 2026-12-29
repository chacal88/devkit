// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs
// roadmap-loop-upfront.test.mjs, part 1 of 2 (fast-suite D-6): its sections "the check: waits, places, actions (design D-9)" to "change-state: phase 2, the board and the start title (design D-5, D-6, D-9)", lines 1 to 982 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in roadmap-loop-upfront-fixtures.mjs.
// The header of the file before the split: roadmap-coordinator, part 3 of 3 (suite-speed D-11; the others are roadmap-loop.test.mjs and roadmap-loop-followups.test.mjs): the check (waits, places, actions), the second half of the upfront sessions, the remote worker's roadmap side and change-state. What the three parts share is in roadmap-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { join, dirname } from 'node:path';
import {
  put, commitAll, git, cleanEnvLoop as cleanEnv, agentAct, grillAct, ownerAct, ROUND, world, OFFLINE, FLAGS, roadmapText, projectWith, cmd, doRun, doNext, doStatus, jsonOf, runFileOf, stateOf, putRun, events, pinLine, addOpen,
} from './test-fixtures.mjs';
import { render, GATE_OF_WHY, main as changeMain, openChange, thisMachine } from './change-loop.mjs';
import * as changeLoopModule from './change-loop.mjs';
import * as loopModule from './roadmap-loop.mjs';
import { commitDayOf } from './board-reads.mjs';
import { classifyLines, decideRoadmap, boardOf } from './roadmap-loop.mjs';
import {
  HERE, sessionAct, githubAct, blockedAct, archivedAct, FLYING, say, changesOf, rowAt, inFlight, picture, lkRun, lkStopInput, lkAgentInput, BRIEF, lkProject, LK_ENV, lkOpts, withTmp, nothingRecorded, agentOf, itemsOf, AT, AT2,
} from './roadmap-loop-fixtures.mjs';
import {
  remoteProject, MACHINES_AVEL, silentSsh, localSsh, avelAnswers, avelSilent, machinesWorld, startsOf, placedOn, claimOf,
} from './roadmap-loop-upfront-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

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

// Class M (helper-conductor D-15): the same invariant on a conducted run (it holds its items): the owner's start anyway records the changes the load holds
// (a `load` hold or a `load` queue entry) at that moment, which D-6 rule 5 reads as ready.
test('upfront AC-9 next: start anyway records the changes held by the load now, and a change held later is held again', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { items: itemsOf(['b']), places: 1, holds: { b: { kind: 'load', at: AT, recheckAt: null, params: {} } }, queued: { c: { at: AT, why: 'place' }, e: { at: AT, why: 'load' } } });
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
  assert.deepEqual(stateOf(plain).anyway, [], 'a run that is not conducted records no permission');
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
  const entry = { host: 'avel', folder: '/home/me/repos/devkit', places: 2 };
  assert.deepEqual(loopModule.parseMachines(JSON.stringify([entry, { host: 'a.b-c_1', folder: '/x y/z', places: 99 }])), { machines: [entry, { host: 'a.b-c_1', folder: '/x y/z', places: 99 }] });
});

test('remote AC-7 machines: an entry without a field is refused naming it, and nothing is written', () => {
  const bad = (text) => loopModule.parseMachines(text).error;
  assert.deepEqual(bad('avel:/home/me/repos/devkit:2'), { key: 'machines-unreadable', params: {} });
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
  const incomplete = '[{"host":"avel","folder":"/home/me/repos/devkit"}]';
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

// ---- change-state-other-machine: the probe's `state` and a remote row's state

// The entry `change-loop.mjs state --change <id>` prints in `cwd`, the whole entry (stage results and folder included).
const stateCmd = (cwd, id) => {
  const r = changeMain(['state', '--change', id, '--lang', 'en'], { cwd, env: cleanEnv, gh: OFFLINE });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout).changes[0];
};
// What a board row carries: the entry less its stage results, with the given folder (null for a row open on another machine).
const lessResults = (entry, root) => { const { stageResults, ...rest } = entry; return { ...rest, root }; };
const avelAt = (folder) => JSON.stringify([{ host: 'avel', folder, places: 2 }]);
const machinesAt = (host, folder) => JSON.stringify([{ host, folder, places: 2 }]);
const jsonBoardOf = (cwd, machines, ssh) => {
  const r = cmd(cwd, ['status', '--board', '--lang', 'en', '--machines', machines], { ssh });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout);
};
const openAt = (cwd, id, machine) => openChange(cwd, id, { script: 'devkit', why: 'doubt', request: `Do ${id}\n`, lang: 'en', env: cleanEnv, ...(machine ? { machine } : {}) });
const inProgressOf = (b) => b.roadmaps.find((r) => r.name === 'default').groups.inProgress;

test('change-state-other-machine AC-1 status --json carries the state of a change this machine claims on origin, the entry state --change prints with root null', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', thisMachine());
  const j = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(j.code, 0, j.stderr);
  const entry = JSON.parse(j.stdout).changes[0];
  assert.deepEqual(Object.keys(entry), ['id', 'where', 'icon', 'waitsForPlace', 'state']);
  const full = stateCmd(t.other, 'xxx');
  assert.notEqual(full.root, null, 'the state command prints the folder');
  assert.deepEqual(entry.state, { ...full, root: null });
  assert.ok(Array.isArray(entry.state.stageResults), 'stageResults is kept');
});

test('change-state-other-machine AC-1 status --json carries the state of a change placed here, though its claim names another machine', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', 'avel');
  putRun(t.other, { occupied: { xxx: { at: AT } } });
  const j = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(j.code, 0, j.stderr);
  const entry = JSON.parse(j.stdout).changes.find((c) => c.id === 'xxx');
  assert.deepEqual(entry.state, { ...stateCmd(t.other, 'xxx'), root: null });
});

test('change-state-other-machine AC-1 a change no claim names and no run holds prints state null and its other keys as before', (ctx) => {
  realGit(ctx); // the fake git has no answer for `push --delete`
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', thisMachine());
  git(t.other, 'push', '-q', 'origin', '--delete', 'xxx');
  git(t.other, 'fetch', '-q', '--prune', 'origin'); // xxx is unfinished here with no branch on origin
  const j = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(j.code, 0, j.stderr);
  const entry = JSON.parse(j.stdout).changes.find((c) => c.id === 'xxx');
  assert.deepEqual(Object.keys(entry), ['id', 'where', 'icon', 'waitsForPlace', 'state']);
  assert.equal(entry.state, null);
  assert.equal(typeof entry.where, 'string');
  assert.notEqual(entry.where, '');
});

test('change-state-other-machine AC-1 a change another machine claims prints state null', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', 'avel');
  const j = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(j.code, 0, j.stderr);
  const entry = JSON.parse(j.stdout).changes.find((c) => c.id === 'xxx');
  assert.deepEqual(Object.keys(entry), ['id', 'where', 'icon', 'waitsForPlace', 'state']);
  assert.equal(entry.state, null);
});

test('change-state-other-machine AC-1 one selected change whose state cannot be read makes every state null, and status --json still exits 0 with its other keys unchanged', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', thisMachine());
  const openedY = openAt(t.other, 'yyy', thisMachine());
  const plain = (changes) => Object.fromEntries(changes.map((c) => [c.id, { id: c.id, where: c.where, icon: c.icon, waitsForPlace: c.waitsForPlace }]));
  const first = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(first.code, 0, first.stderr);
  const before = JSON.parse(first.stdout).changes;
  assert.deepEqual(before.map((c) => [c.id, c.state?.change]).sort(), [['xxx', 'xxx'], ['yyy', 'yyy']], 'both entries are read while both changes are readable');
  unlinkSync(join(openedY.worktree, 'openspec/changes/yyy/.openspec.yaml'));
  mkdirSync(join(openedY.worktree, 'openspec/changes/yyy/.openspec.yaml')); // a directory where the file was: the read fails for any uid
  const j = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(j.code, 0, j.stderr);
  const after = JSON.parse(j.stdout).changes;
  assert.deepEqual(after.map((c) => c.id).sort(), ['xxx', 'yyy']);
  assert.deepEqual(after.map((c) => c.state), [null, null], 'one unreadable selected change makes every state null, xxx included');
  const yyy = after.find((c) => c.id === 'yyy');
  assert.deepEqual([yyy.where, yyy.icon], ['', null]);
  assert.deepEqual(plain(after).xxx, plain(before).xxx, 'the other keys of xxx are those of the first run');
});

test('change-state-other-machine AC-1 the probe through the injected ssh carries the state of a change the other clone claims, root null', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', thisMachine());
  const ok = loopModule.askMachine({ host: 'avel', folder: t.other, places: 2 }, 'state', [t.other, 'en'], { ssh: localSsh([]) });
  assert.equal(ok.ok, true, JSON.stringify(ok));
  const state = ok.data.changes[0].state;
  assert.equal(state.change, 'xxx');
  assert.equal(state.root, null);
  assert.ok(Array.isArray(state.stageResults));
});

test('change-state-other-machine AC-1 a claim read with no machine name that no run holds prints state null', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', thisMachine());
  git(t.other, 'update-ref', 'refs/remotes/origin/xxx', 'refs/remotes/origin/xxx~1'); // the tracking ref is not current: with no gh the claim reads with no machine
  assert.equal(changeLoopModule.remoteClaims(t.other, { env: cleanEnv, gh: OFFLINE }).claims.get('xxx').machine, null, 'the setup: the claim names no machine');
  const j = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(j.code, 0, j.stderr);
  const entry = JSON.parse(j.stdout).changes.find((c) => c.id === 'xxx');
  assert.deepEqual(Object.keys(entry), ['id', 'where', 'icon', 'waitsForPlace', 'state']);
  assert.equal(entry.state, null);
});

test('change-state-other-machine AC-1 when the run files cannot be read no change counts as placed here: every state is null and status --json still exits 0 with its other keys', () => {
  const t = remoteProject(['[ ] aaa'], {});
  openAt(t.other, 'xxx', 'avel');
  openAt(t.other, 'yyy', 'avel');
  putRun(t.other, { occupied: { xxx: { at: AT } } });
  const plain = (changes) => Object.fromEntries(changes.map((c) => [c.id, { id: c.id, where: c.where, icon: c.icon, waitsForPlace: c.waitsForPlace }]));
  const first = cmd(t.other, ['status', '--json', '--lang', 'en']);
  assert.equal(first.code, 0, first.stderr);
  const before = JSON.parse(first.stdout).changes;
  assert.equal(before.find((c) => c.id === 'xxx').state?.change, 'xxx', 'the placed-here side reads xxx while the run files are readable');
  const j = cmd(t.other, ['status', '--json', '--lang', 'en'], { runIndex: () => { throw new Error('unreadable run files'); } });
  assert.equal(j.code, 0, j.stderr);
  const after = JSON.parse(j.stdout).changes;
  assert.deepEqual(after.map((c) => c.state), after.map(() => null), 'no change counts as placed here');
  assert.deepEqual(plain(after), plain(before), 'the other keys are those of the first run');
});

test('change-state-other-machine AC-2 AC-4 status --board with a machine that answered: the remote row carries its state less stageResults, root null, and the machine is asked once', () => {
  const me = thisMachine(); // both clones run on this host: the other clone's probe reads aaa's claim as its own
  const t = remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: me });
  openAt(t.main, 'bbb');
  const calls = [];
  const rows = Object.fromEntries(inProgressOf(jsonBoardOf(t.main, machinesAt(me, t.other), localSsh(calls))).map((r) => [r.id, r]));
  assert.equal(rows.aaa.machine, me);
  assert.deepEqual(rows.aaa.state, lessResults(stateCmd(t.other, 'aaa'), null));
  const own = stateCmd(t.main, 'bbb');
  assert.deepEqual(rows.bbb.state, lessResults(own, own.root));
  assert.deepEqual(calls.map((c) => [c.host, c.argv[3]]), [[me, 'state']], 'the machine was asked once');
});

test('change-state-other-machine AC-3 status --board with a machine that does not answer: the remote row\'s state is null', () => {
  const t = remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: 'avel' });
  assert.deepEqual(inProgressOf(jsonBoardOf(t.main, avelAt(t.other), silentSsh)), [{ id: 'aaa', machine: 'avel', phases: null, state: null }]);
});

test('change-state-other-machine AC-3 an older probe with no state: the remote row\'s state is null and the text board reads its where as before', () => {
  const t = remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: 'avel' });
  const older = () => ({ status: 0, stdout: '{"version":1,"machine":"avel","changes":[{"id":"aaa","where":"Proposal","icon":null,"waitsForPlace":false}]}\n', stderr: '' });
  assert.deepEqual(inProgressOf(jsonBoardOf(t.main, avelAt(t.other), older)), [{ id: 'aaa', machine: 'avel', phases: null, state: null }]);
  const text = cmd(t.main, ['status', '--lang', 'en', '--machines', avelAt(t.other)], { ssh: older });
  assert.equal(text.code, 0, text.stderr);
  assert.match(text.stdout, /^ *aaa +Proposal · avel$/m);
});

test('change-state-other-machine AC-2 AC-3 an outside change open only on another machine carries that machine\'s answer for it, and null when it is silent', () => {
  const me = thisMachine();
  const t = remoteProject(['[ ] aaa'], { zzz: me });
  const calls = [];
  const answered = jsonBoardOf(t.main, machinesAt(me, t.other), localSsh(calls));
  const day = commitDayOf(git(t.main, 'cat-file', '-p', 'refs/remotes/origin/zzz'));
  assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(answered.outside, [{ id: 'zzz', machine: me, phases: null, state: lessResults(stateCmd(t.other, 'zzz'), null), lastCommit: day }]);
  assert.deepEqual(calls.map((c) => [c.host, c.argv[3]]), [[me, 'state']], 'one state call');
  assert.deepEqual(jsonBoardOf(t.main, machinesAt(me, t.other), silentSsh).outside, [{ id: 'zzz', machine: me, phases: null, state: null, lastCommit: day }]);
});

// The probe run by itself, as ssh would run it: `installed` is the content of the other machine's installed_plugins.json (null: no
// file); a pack is a folder whose roadmap-loop.mjs is `script`. Returns the exit status and the parsed stdout.
function probeState({ installed, folder }) {
  const home = tmpFolder('devkit-probe-home-');
  mkdirSync(join(home, '.claude', 'plugins'), { recursive: true });
  if (installed !== null) writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), typeof installed === 'string' ? installed : JSON.stringify(installed));
  const r = spawnNodeSync(process.execPath, [join(HERE, 'machine-probe.mjs'), 'state', folder, 'en'], { encoding: 'utf8', env: { ...cleanEnv, HOME: home }, cwd: HERE });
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
