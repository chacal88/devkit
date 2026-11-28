// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs
// roadmap-loop-upfront.test.mjs, part 1 of 2 (fast-suite D-6): its sections "the check: waits, places, actions (design D-9)" to "change-state: phase 2, the board and the start title (design D-5, D-6, D-9)", lines 1 to 982 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in roadmap-loop-upfront-fixtures.mjs.
// The header of the file before the split: roadmap-coordinator, part 3 of 3 (suite-speed D-11; the others are roadmap-loop.test.mjs and roadmap-loop-followups.test.mjs): the check (waits, places, actions), the second half of the upfront sessions, the remote worker's roadmap side and change-state. What the three parts share is in roadmap-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, realpathSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import {
  put, commitAll, git, cleanEnvLoop as cleanEnv, agentAct, grillAct, endAct, ownerAct, ROUND, world, OFFLINE, FLAGS, roadmapText, projectWith, cmd,
  doRun, doNext, doStatus, jsonOf, runFileOf, stateOf, putRun, events, pinLine, addOpen,
} from './test-fixtures.mjs';
import { render, HOOKS_DIR, GATE_OF_WHY, main as changeMain, openChange, thisMachine } from './change-loop.mjs';
import * as changeLoopModule from './change-loop.mjs';
import * as loopModule from './roadmap-loop.mjs';
import { classifyLines, decideRoadmap, boardOf } from './roadmap-loop.mjs';
import {
  HERE, sessionAct, githubAct, blockedAct, archivedAct, FLYING, say, changesOf, rowAt, inFlight, picture, lkRun, lkStopInput, lkAgentInput, BRIEF,
  PLANNER_TYPE, lkProject, LK_ENV, lkOpts, withTmp, recordOf, nothingRecorded, agentOf, skillMd, sectionOf, AT, START_FIELDS, sessionWorld, AT2, JOB,
  gateLine,
} from './roadmap-loop-fixtures.mjs';
import {
  sleeper, alive, reap, waitOf, doCheck, archiveOn, startedIn, remoteProject, MACHINES_AVEL, silentSsh, localSsh, avelAnswers, avelSilent,
  machinesWorld, startsOf, placedOn,
} from './roadmap-loop-upfront-fixtures.mjs';

const pinFlow = (root, id, flow) => { put(root, { [`openspec/changes/${id}/.openspec.yaml`]: `schema: devkit\n${pinLine(flow)}` }); commitAll(root, `${id} follows flow ${flow}`); };

// ---- the check: waits, places, actions (design D-9)

// Invariant (D-13 T-17): a stale or doomed wait loop is stopped, a kept one keeps running, and a change's live wait counts as watching. Layer: check and
// decide. Suite: roadmap-loop. A wait loop is a process whose command line is the run's `roadmap-loop.mjs session-wait` or `wait` (D-9 step 1), so the
// sleeper spawns one; a `stranger()` is a plain process that no wait loop is.
const exited = (child) => new Promise((resolve) => { if (!alive(child)) return resolve(); const timer = setTimeout(resolve, 5000); return child.once('exit', () => { clearTimeout(timer); resolve(); }); });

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

test('upfront AC-14 check: a stale wait is killed and the newest of each kind kept', async () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] c', '[ ] z'));
  addOpen(root, 'a');
  addOpen(root, 'c');
  archiveOn(root, 'z');
  const [older, newer, other, archived] = [sleeper(), sleeper(), sleeper(), sleeper()];
  const dead = spawnSync(process.execPath, ['-e', '']).pid;
  try {
    putRun(root, {
      changeSessions: true, places: 2, ...startedIn('a', 'c'),
      waits: { a: [waitOf(older), waitOf(newer, 'session', AT2), waitOf(other, 'github')], z: [waitOf(archived)], c: [{ pid: dead, kind: 'session', at: AT, session: 'S-c' }] },
    });
    const r = doCheck(root);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    await Promise.all([exited(older), exited(archived)]);
    assert.deepEqual([alive(older), alive(archived), alive(newer), alive(other)], [false, false, true, true]);
    const waits = stateOf(root).waits;
    assert.deepEqual(waits.a.map((w) => w.pid).sort(), [newer.pid, other.pid].sort());
    assert.deepEqual([waits.z, waits.c], [undefined, undefined], 'an archived change\'s wait and a dead process leave the record');
    assert.ok(events(r.stdout).includes(say('roadmap-check-stopped-waits', { n: 2 })), events(r.stdout).join('|'));
  } finally { reap(older, newer, other, archived); }
});

test('upfront AC-14 check: a freed place goes to the first queued change, and one with no live wait gets its idle line', async () => {
  const root = projectWith(roadmapText('[ ] b', '[ ] c'));
  addOpen(root, 'b');
  addOpen(root, 'c');
  const watcher = sleeper();
  try {
    putRun(root, { changeSessions: true, places: 1, ...startedIn('b', 'c'), queued: { c: { at: AT2, why: 'place' }, b: { at: AT, why: 'place' } }, waits: {} });
    const r = doCheck(root);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.deepEqual([Object.keys(stateOf(root).occupied), Object.keys(stateOf(root).queued)], [['b'], ['c']], 'the first to queue takes the place');
    assert.ok(events(r.stdout).includes(say('roadmap-check-idle', { id: 'b' })), events(r.stdout).join('|'));
    // The same with the change's own wait loop alive: it sees the place at its next poll, and no line asks for a message.
    putRun(root, { changeSessions: true, places: 1, ...startedIn('b', 'c'), queued: { b: { at: AT, why: 'place' } }, waits: { b: [waitOf(watcher, 'session', AT, 'S-b')] } });
    const watched = doCheck(root);
    assert.deepEqual(Object.keys(stateOf(root).occupied), ['b']);
    assert.ok(!events(watched.stdout).includes(say('roadmap-check-idle', { id: 'b' })));
    // A loaded machine hands no place.
    putRun(root, { changeSessions: true, places: 1, ...startedIn('b', 'c'), queued: { b: { at: AT, why: 'place' } } });
    doCheck(root, [], { load: 95 });
    assert.deepEqual([stateOf(root).occupied, stateOf(root).queued.b.why], [{}, 'load']);
  } finally { reap(watcher); }
});

// (T-20, D-13: the change the check gives a triage for, `b`, records flow 2; the others keep their files.)
test('upfront AC-14 check: its actions are only triage, archive-session, push and delete-check, and it starts no session on its event turn', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] e', '[ ] c', '[ ] d'));
  for (const id of ['a', 'b', 'e']) addOpen(root, id, id === 'b' ? 2 : null);
  put(root, { 'openspec/changes/e/requirements.md': '# Requirements\n\n### Answered by triage\n\n1. [scope] q → a (source: `x.md`)\n' });
  archiveOn(root, 'd');
  putRun(root, { changeSessions: true, places: 3, turn: 'typed', ...startedIn('a', 'b', 'e', 'd') });
  const r = doCheck(root);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const j = jsonOf(r.stdout);
  assert.equal(r.stdout.split('\n')[0], 'devkit-roadmap: 3');
  assert.ok(j.actions.every((a) => ['triage', 'archive-session', 'push', 'delete-check'].includes(a.kind)), j.actions.map((a) => a.kind).join(','));
  assert.deepEqual(j.actions.filter((a) => a.kind === 'triage').map((a) => [a.change, a.root, a.progressKey]), [['b', realpathSync(root), 'triage']], 'a is asked now, e has its triage');
  assert.deepEqual(j.actions.filter((a) => a.kind === 'archive-session').map((a) => a.change), ['d']);
  assert.equal(j.ask.change, 'a');
  assert.ok(events(r.stdout).includes(say('roadmap-waits-turn', { id: 'c' })), 'c starts at the owner\'s next message');
  assert.equal(stateOf(root).turn, 'event', 'the firing is no turn the owner typed');
  assert.equal(typeof stateOf(root).announced.c, 'string');
});

test('upfront AC-14 check: nothing changed prints no line and no end reply', () => {
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  putRun(root, { changeSessions: true, places: 1, ...startedIn('a') });
  const first = doCheck(root);
  assert.ok(events(first.stdout).includes(gateLine('a', 'grill')), events(first.stdout).join('|'));
  const quiet = doCheck(root);
  assert.equal(quiet.code, 0, quiet.stdout);
  assert.deepEqual(events(quiet.stdout), []);
  const j = jsonOf(quiet.stdout);
  assert.deepEqual([j.end, j.actions, j.lines], [null, [], []]);
});

test('upfront AC-14 decide: an archived line with a recorded session kills its recorded waits, then gives archive-session with its reason until session-archived is reported', async () => {
  const root = projectWith(roadmapText('[ ] z'));
  archiveOn(root, 'z');
  const waiter = sleeper();
  try {
    putRun(root, { changeSessions: true, places: 1, turn: 'typed', ...startedIn('z'), waits: { z: [waitOf(waiter)] } });
    const r = doNext(root, ['--turn', 'typed']);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    await exited(waiter);
    assert.equal(alive(waiter), false, 'the wait loop is stopped before the archive is asked');
    assert.equal(stateOf(root).waits.z, undefined);
    const [a] = jsonOf(r.stdout).actions.filter((x) => x.kind === 'archive-session');
    assert.deepEqual([a.change, a.title, a.input, a.progressKey], ['z', '📦 z', { reason: 'devkit roadmap: z is archived' }, 'session-archived']);
    assert.deepEqual(Object.keys(a.input), ['reason']);
    assert.ok(stateOf(root).tickets.z && stateOf(root).startedSessions.z, 'the entries stay until the session is archived');
    const again = doNext(root, ['--turn', 'typed']);
    assert.equal(jsonOf(again.stdout).actions.filter((x) => x.kind === 'archive-session').length, 1, 'asked again while not reported');
    const done = doNext(root, ['--turn', 'typed', '--after', 'z=session-archived']);
    assert.deepEqual(jsonOf(done.stdout).actions.filter((x) => x.kind === 'archive-session'), []);
    assert.ok(events(done.stdout).includes(say('roadmap-check-session-archived', { id: 'z' })), events(done.stdout).join('|'));
    assert.deepEqual([stateOf(root).tickets.z, stateOf(root).startedSessions.z], [undefined, undefined], 'the entries leave the record');
    assert.deepEqual(jsonOf(doNext(root, ['--turn', 'typed']).stdout).actions.filter((x) => x.kind === 'archive-session'), []);
  } finally { reap(waiter); }
});

test('upfront AC-14 next: --after <id>=session-archive-later keeps the entry, asks no second archive in that decision, says the line once, and a later decision asks again', () => {
  const root = projectWith(roadmapText('[ ] z'));
  archiveOn(root, 'z');
  putRun(root, { changeSessions: true, places: 1, turn: 'typed', ...startedIn('z') });
  const later = doNext(root, ['--turn', 'typed', '--after', 'z=session-archive-later']);
  assert.equal(later.code, 0, later.stdout);
  assert.deepEqual(jsonOf(later.stdout).actions.filter((x) => x.kind === 'archive-session'), []);
  assert.deepEqual(events(later.stdout).filter((l) => l === say('roadmap-check-archive-later', { id: 'z' })), [say('roadmap-check-archive-later', { id: 'z' })]);
  assert.ok(stateOf(root).tickets.z && stateOf(root).startedSessions.z, 'the entry is kept');
  const next = doNext(root, ['--turn', 'typed']);
  assert.equal(jsonOf(next.stdout).actions.filter((x) => x.kind === 'archive-session').length, 1, 'a later decision asks again');
  assert.deepEqual(events(next.stdout).filter((l) => l.includes('not archived yet')), [], 'the line is said once per state');
});

test('upfront AC-15 decide: the end done gives delete-check, archive-session per kept session and stop-own-tasks, and decide kills every recorded wait', async () => {
  const root = projectWith(roadmapText('[ ] y', '[ ] z'));
  archiveOn(root, 'y', 'z');
  const [one, two] = [sleeper(), sleeper()];
  try {
    putRun(root, { changeSessions: true, places: 1, turn: 'typed', cron: true, check: JOB, ...startedIn('y', 'z'), waits: { y: [waitOf(one)], q: [waitOf(two)] } });
    const r = doNext(root, ['--turn', 'typed']);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const j = jsonOf(r.stdout);
    assert.equal(j.end.why, 'done');
    assert.deepEqual(j.actions.map((a) => [a.kind, a.change]), [['delete-check', null], ['archive-session', 'y'], ['archive-session', 'z'], ['stop-own-tasks', null]]);
    assert.deepEqual(j.actions[0].input, { id: 'job-1' });
    await Promise.all([exited(one), exited(two)]);
    assert.deepEqual([alive(one), alive(two)], [false, false]);
    assert.deepEqual(stateOf(root).waits, {});
    const deleted = doNext(root, ['--turn', 'typed', '--check-deleted']);
    assert.equal(stateOf(root).check, null);
    assert.ok(!jsonOf(deleted.stdout).actions.some((a) => a.kind === 'delete-check'));
  } finally { reap(one, two); }
  // A stuck end kills the wait of a change that is still open, too.
  const stuck = projectWith(roadmapText('[ ] a'));
  addOpen(stuck, 'a');
  const open = sleeper();
  try {
    putRun(stuck, { changeSessions: true, places: 1, turn: 'typed', declared: { a: { state: 'blocked', why: 'not-opened', params: {} } }, waits: { a: [waitOf(open)] } });
    const s = doNext(stuck, ['--turn', 'typed']);
    assert.equal(jsonOf(s.stdout).end.why, 'stuck');
    await exited(open);
    assert.equal(alive(open), false);
  } finally { reap(open); }
});

test('upfront AC-15 decide: a stop kills only stale waits and keeps the sessions of changes that go on', async () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] c'));
  addOpen(root, 'a');
  archiveOn(root, 'c');
  const [going, finished] = [sleeper(), sleeper()];
  try {
    putRun(root, { changeSessions: true, places: 2, turn: 'typed', check: JOB, ...startedIn('a', 'c'), waits: { a: [waitOf(going)], c: [waitOf(finished)] } });
    const r = doRun(root, 'stop');
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const j = jsonOf(r.stdout);
    assert.equal(j.end.why, 'stopped');
    assert.deepEqual(j.actions.map((a) => [a.kind, a.change]), [['delete-check', null], ['archive-session', 'c']], 'no archive of a, and no task of a stopped');
    await exited(finished);
    assert.deepEqual([alive(going), alive(finished)], [true, false]);
    assert.deepEqual(Object.keys(stateOf(root).waits), ['a']);
  } finally { reap(going, finished); }
});

test('upfront AC-15 lock stop: a cleanup action left refuses the end of the turn once', () => {
  const root = projectWith(roadmapText('[ ] z'));
  archiveOn(root, 'z');
  putRun(root, { changeSessions: true, places: 1, turn: 'typed', cron: true, check: JOB, ...startedIn('z') });
  const transcript = lkRun(1);
  withTmp((tmp) => {
    const first = loopModule.roadmapStopDecision(lkStopInput(root, transcript), lkOpts());
    assert.deepEqual([first.decision, first.why], ['refuse', 'stage-ready']);
    assert.match(first.reason, /periodic check|archive/i, first.reason);
    assert.ok(recordOf(tmp));
    assert.equal(loopModule.roadmapStopDecision(lkStopInput(root, transcript), lkOpts()).decision, 'allow', 'once per state');
  });
});

test('upfront AC-9 next: start anyway records the changes queued by the load now, and a change queued later is held again', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { changeSessions: true, places: 1, turn: 'typed', queued: { b: { at: AT, why: 'load' }, c: { at: AT, why: 'place' } } });
  const r = doNext(root, ['--turn', 'typed', '--start-anyway']);
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(stateOf(root).anyway, ['b'], 'only what the load holds, at that moment');
  const later = loopModule.placeDecision({ id: 'd', places: 1, occupied: {}, queued: {}, load: 95, limit: 80, anyway: stateOf(root).anyway, now: AT });
  assert.deepEqual([later.claimed, later.why], [false, 'load'], 'd, queued later, is held again');
  const claimed = loopModule.placeDecision({ id: 'b', places: 1, occupied: {}, queued: { b: { at: AT, why: 'load' } }, load: 95, limit: 80, anyway: stateOf(root).anyway, now: AT2 });
  assert.deepEqual([claimed.claimed, claimed.anyway], [true, []], 'b takes its place despite the load, once');
  const plain = projectWith(roadmapText('[ ] a'));
  putRun(plain, { places: 1, turn: 'typed' });
  doNext(plain, ['--turn', 'typed', '--start-anyway']);
  assert.deepEqual(stateOf(plain).anyway, [], 'a run without a session per change records no permission');
});

test('upfront AC-13 skill: the periodic check names CronCreate, CronList, CronDelete, archive_session and TaskStop, re-creates a missing check, and approves nothing', () => {
  const md = skillMd();
  const roadmap = sectionOf(md, '## Roadmap', '## Status');
  const first = roadmap.indexOf('### A session per change');
  const second = roadmap.indexOf('### Every change in this session');
  const one = roadmap.slice(roadmap.indexOf('1. Run the call below'), first);
  assert.ok(one.includes('select:CronCreate'), 'step 1 loads the cron tool before run');
  assert.ok(one.includes('`--cron`'), 'and adds the flag when it loads');
  const part = roadmap.slice(first, second);
  for (const text of [
    'select:CronList', '`CronList`', '`--check-gone`', '`CronCreate` with the action\'s `input` exactly as given', '--check-id <job id>', '`--check-refused`', '`CronDelete` with `{ id }`', '`--check-deleted`',
    'select:mcp__ccd_session_mgmt__archive_session', '`mcp__ccd_session_mgmt__archive_session` with `{ session_id, reason }`', '--after <id>=session-archived', '--after <id>=session-archive-later',
    '`TaskStop`', '`push`', '`schedule-check`', '`delete-check`', '`archive-session`', '`stop-own-tasks`', '`triage`',
  ]) assert.ok(part.includes(text), `the part says ${text}`);
  const check = roadmap.slice(roadmap.indexOf('### The periodic check'));
  assert.ok(check.startsWith('### The periodic check'), 'the subsection exists');
  for (const text of ['`devkit-roadmap-check:`', 'roadmap-loop.mjs check --lang ${user_config.language} --load-limit ${user_config.load_limit}', '`CronList`', '`--check-gone`', '`schedule-check`', 'a job already gone is no error', 'ends the turn with no message']) {
    assert.ok(check.includes(text), `the subsection says ${text}`);
  }
  assert.match(check, /write(s)? no `approval\.md` and no retro answer/);
  assert.match(check, /hand(s)? no stage/);
  assert.match(check, /start(s)? no session/);
  const never = md.slice(md.indexOf('## Never'));
  assert.ok(never.includes('Create a cron or any scheduled wake-up, except the one periodic check of a roadmap run that `roadmap-loop.mjs` asks for, which only the run\'s end deletes.'));
  // The one message tool is remote-worker's `wake` item (a change waiting for a place on its machine, told to go on); the check sends no message of its own.
  const wakeItem = md.split('\n').find((l) => l.startsWith('- `wake`:')) ?? '';
  assert.doesNotMatch(md.replace(wakeItem, ''), /wake_when_done|SendMessage/, 'no wake-up field and no message tool outside the wake item');
  assert.ok(check.includes('`wake`') && !/SendMessage/.test(check), 'the check carries out a wake as the part above says, and names no message tool itself');
});

test('upfront AC-16 skill: no section before the Roadmap names a scheduling tool', () => {
  const md = skillMd();
  const before = md.slice(0, md.indexOf('## Roadmap'));
  assert.ok(before.length > 1000, 'the sections of one change are read');
  assert.doesNotMatch(before, /CronCreate|CronList|CronDelete|ScheduleWakeup|schedule-check|wake_when_done/);
  const session = readFileSync(join(HERE, '..', 'skills', 'devkit-session', 'SKILL.md'), 'utf8');
  assert.doesNotMatch(session, /CronCreate|CronList|CronDelete|ScheduleWakeup|schedule-check/, 'the change session schedules nothing either');
});

// ================================================================ roadmap-sessions-upfront, phase 4: the grill's triage hand-off (design D-4, AC-4)

const TRIAGE_TYPE = 'devkit-core:requirements-triage';

// Invariant (AC-4, roadmapAgentDecision, roadmap-loop): in a run with a session per change the coordinating session hands the triage
// of an open change's grill and nothing else, and the hand-off marks nothing under way.
// (T-19, D-13: change `a` records flow 2, as an open with this release does; with no pin it follows flow 1, which does not list the triage, D-17.)
test('upfront AC-4 lock agent: the coordinating session may hand requirements-triage with a brief naming an open change, and marks nothing under way', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  pinFlow(root, 'a', 2);
  putRun(root, { places: 1, changeSessions: true });
  const transcript = lkRun(1);
  const brief = 'Change a (devkit script), stage requirements: triage of the grill. Work only in /somewhere on branch a.';
  for (const type of [TRIAGE_TYPE, 'requirements-triage']) {
    const d = agentOf(lkAgentInput(root, transcript, type, brief));
    assert.deepEqual([d.decision, d.why, d.change], ['allow', 'grill-helper', 'a'], type);
  }
  assert.deepEqual(stateOf(root).inflight, {}, 'nothing is marked under way');
  assert.equal(agentOf(lkAgentInput(root, transcript, PLANNER_TYPE, brief)).why, 'own-sessions', 'a stage agent of the same brief is still refused');
  assert.equal(agentOf(lkAgentInput(root, transcript, 'devkit-core:codebase-researcher', brief)).why, 'grill-helper', 'any helper of the requirements stage');
  assert.equal(agentOf(lkAgentInput(root, transcript, 'devkit-openspec:requirements-triage', brief)).why, 'own-sessions', 'another pack\'s prefix');
  putRun(root, { places: 1 });
  assert.equal(agentOf(lkAgentInput(root, transcript, TRIAGE_TYPE, brief)).why, 'script-role', 'without the mode the hand-off goes through RH3 and is marked as before');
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
  putRun(root, { places: 1, changeSessions: true });
  const brief = 'Change a (devkit script), stage requirements: triage of the grill. Work only in /somewhere on branch a.';
  const d = agentOf(lkAgentInput(root, lkRun(1), 'devkit-core:codebase-researcher', brief));
  assert.deepEqual([d.decision, d.why, d.change], ['allow', 'grill-helper', 'a'], 'the pinned flow names the researcher, the installed one no longer does');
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

test('upfront AC-4 lock agent: the triage with no brief is refused own-sessions', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putRun(root, { places: 1, changeSessions: true });
  const transcript = lkRun(1);
  for (const prompt of ['do it', undefined, 'Change (devkit script), stage requirements: x']) {
    const d = agentOf(lkAgentInput(root, transcript, TRIAGE_TYPE, prompt));
    assert.deepEqual([d.decision, d.why, d.change], ['refuse', 'own-sessions', null], String(prompt));
  }
  assert.deepEqual(stateOf(root).inflight, {});
});

test('upfront AC-4 lock agent: the triage for a change not open is refused not-open', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putRun(root, { places: 1, changeSessions: true });
  const d = agentOf(lkAgentInput(root, lkRun(1), TRIAGE_TYPE, BRIEF('zzz', 'requirements')));
  assert.deepEqual([d.decision, d.why, d.change], ['refuse', 'not-open', 'zzz']);
  assert.match(d.reason, /zzz is not one; the open changes are: a/);
  assert.deepEqual(stateOf(root).inflight, {});
});

// Invariant (AC-4, D-17): the coordinating session's hand-off of the triage follows the flow the change follows: a change on flow 1 (no pin, or
// `x-devkit-flow: 1`) has no triage among its grill's helpers, so the hand-off is refused own-sessions as any other, while the grill's other
// helper stays allowed; a change on flow 2 is allowed. Layer: `roadmapAgentDecision` RH6. Suite: roadmap-loop.
test('upfront AC-4 lock agent: the coordinating session\'s triage for a change on flow 1 is refused own-sessions', () => {
  const brief = 'Change a (devkit script), stage requirements: triage of the grill. Work only in /somewhere on branch a.';
  for (const pin of [null, 1]) {
    const root = lkProject(['[ ] a'], { a: {} });
    pinFlow(root, 'a', pin);
    putRun(root, { places: 1, changeSessions: true });
    const transcript = lkRun(1);
    for (const type of [TRIAGE_TYPE, 'requirements-triage']) {
      const d = agentOf(lkAgentInput(root, transcript, type, brief));
      assert.deepEqual([d.decision, d.why, d.change], ['refuse', 'own-sessions', 'a'], `${type} on flow ${pin ?? 'none'}`);
    }
    assert.deepEqual(stateOf(root).inflight, {}, 'nothing is marked under way');
    assert.equal(agentOf(lkAgentInput(root, transcript, 'devkit-core:codebase-researcher', brief)).why, 'grill-helper', 'the other helper of the flow-1 grill stays allowed');
  }
  const root = lkProject(['[ ] a'], { a: {} });
  pinFlow(root, 'a', 2);
  putRun(root, { places: 1, changeSessions: true });
  const d = agentOf(lkAgentInput(root, lkRun(1), TRIAGE_TYPE, brief));
  assert.deepEqual([d.decision, d.why, d.change], ['allow', 'grill-helper', 'a'], 'a change on flow 2');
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
  const r = doRun(t.main, '3');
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
const waitingOnAvel = (id) => ({ id, where: 'Waiting for a place', icon: '⏳', waitsForPlace: true });

test('remote AC-8 next: each ready line goes to the answering machine with the fewest open changes', () => {
  const f = machinesWorld({ lines: ['[ ] aaa', '[ ] r1', '[ ] r2', '[ ] r3'], local: { aaa: agentAct('aaa') } });
  assert.deepEqual(startsOf(decideRoadmap(f)), [['r1', 'avel', true, 2], ['r2', 'mac', false, 'run'], ['r3', 'avel', true, 2]],
    'this machine holds one, avel none: avel first, then the tie goes to this machine, then avel again');
  // Changes open on a machine, local or claimed, count; a machine with more open changes gets the next one last.
  const loadedAvel = machinesWorld({ lines: ['[ ] x', '[ ] y', '[ ] z'], claims: { x: claimOf('avel'), y: claimOf('avel') } });
  assert.deepEqual(startsOf(decideRoadmap(loadedAvel)), [['z', 'mac', false, 'run']], 'avel holds two claimed changes');
  const here = machinesWorld({ lines: ['[ ] x', '[ ] z'], claims: { x: claimOf('mac') } });
  assert.deepEqual(startsOf(decideRoadmap(here)), [['z', 'avel', true, 2]], 'a change claimed by this machine counts here');
  // Each start carries the fields the skill passes to open.
  const first = decideRoadmap(f).actions.find((a) => a.change === 'r1');
  assert.deepEqual([first.kind, first.request, first.progressKey], ['start', 'r1', 'start']);
});

test('remote AC-8 next: this machine is skipped while loaded, and a start is held only when nothing can take it', () => {
  const loaded = { load: 90, limit: 80 };
  const toAvel = decideRoadmap(machinesWorld({ lines: ['[ ] r1', '[ ] r2'], ...loaded }));
  assert.deepEqual(startsOf(toAvel), [['r1', 'avel', true, 2], ['r2', 'avel', true, 2]], 'the loaded machine takes none');
  assert.equal(toAvel.actions.some((a) => a.kind === 'hold'), false);
  const none = decideRoadmap(machinesWorld({ lines: ['[ ] r1', '[ ] r2'], machines: [avelSilent()], ...loaded }));
  assert.deepEqual(changesOf(none).filter(([, kind]) => kind !== 'wake'), [['r1', 'hold']], 'no machine can take the first ready line');
  assert.ok(none.lines.includes(say('roadmap-held', { id: 'r1', load: 90, limit: 80 })), none.lines.join('|'));
  const anyway = decideRoadmap(machinesWorld({ lines: ['[ ] r1'], machines: [avelSilent()], startAnyway: true, ...loaded }));
  assert.deepEqual(startsOf(anyway), [['r1', 'mac', false, 'run']], 'start anyway puts this machine back');
  // A host that cannot start sessions uses no other machine: a change there could run only in a session of its own (D-8).
  const alone = decideRoadmap(machinesWorld({ lines: ['[ ] r1', '[ ] r2'], changeSessions: false }));
  assert.deepEqual(startsOf(alone), [['r1', 'mac', false, 'run'], ['r2', 'mac', false, 'run']]);
  assert.deepEqual(changesOf(decideRoadmap(machinesWorld({ lines: ['[ ] r1'], changeSessions: false, ...loaded }))), [['r1', 'hold']]);
  // The board says it when nothing can take a ready line.
  const board = (f) => boardOf(f);
  assert.ok(board(machinesWorld({ lines: ['[ ] r1'], machines: [avelSilent()], ...loaded })).includes(render('en', 'queue.no-machine')));
  assert.ok(board(machinesWorld({ lines: ['[ ] r1'], changeSessions: false, ...loaded })).includes(render('en', 'queue.no-machine')), 'avel answers but cannot start sessions');
  assert.equal(board(machinesWorld({ lines: ['[ ] r1'], ...loaded })).includes(render('en', 'queue.no-machine')), false);
});

const RRR_CWD = '/home/me/repo/.claude/worktrees/rrr';
test('remote AC-9 next: a placed change gets a session-start with its checkout, target ssh, host and the remote cwd, only on a typed turn', () => {
  const claims = { rrr: claimOf('avel') };
  const placed = { rrr: { machine: 'avel', at: AT } };
  const r = decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims, placed }));
  assert.deepEqual(r.actions, [{
    change: 'rrr', kind: 'session-start', machine: 'avel', cwd: RRR_CWD, title: '❓ rrr', progressKey: 'session-start',
    checkout: ['node', join(HOOKS_DIR, 'roadmap-loop.mjs'), 'checkout', '--change', 'rrr', '--machines', MACHINES_AVEL, '--lang', 'en'],
    input: {
      initiation: 'user_asked', context: 'fresh', title: '❓ rrr', name: 'rrr', cwd: RRR_CWD, use_worktree: false, prompt: '/devkit-openspec:devkit change rrr',
      background: loopModule.sessionBackground({ id: 'rrr', root: RRR_CWD, branch: 'rrr', coordinator: 'S-main', lang: 'en' }), target: 'ssh', host: 'avel',
    },
  }]);
  // A change placed on another machine has no action read here, so its start carries no `model` (stage-models D-6: a session recorded with no model is never switched).
  assert.deepEqual(Object.keys(r.actions[0].input).sort(), [...START_FIELDS.filter((k) => k !== 'model'), 'host', 'target'].sort());
  // Not recorded as placed by this run, a session already started, or a machine that does not list it: none.
  assert.deepEqual(decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims })).actions, []);
  assert.deepEqual(decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims, placed, startedSessions: { rrr: { at: AT } } })).actions, []);
  assert.deepEqual(decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims: { rrr: claimOf('other') }, placed })).actions, []);
  // The start the previous call handed, found claimed now, is placed at once and recorded.
  const handed = decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims, starting: ['rrr'] }));
  assert.deepEqual(changesOf(handed), [['rrr', 'session-start']]);
  assert.deepEqual(handed.state.placed, { rrr: 'avel' });
  // On a turn nobody typed it waits, and says so.
  const event = decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims, placed, turn: 'event' }));
  assert.deepEqual(event.actions, []);
  assert.ok(event.lines.includes(say('roadmap-waits-turn-on', { id: 'rrr', machine: 'avel' })), event.lines.join('|'));
  // The host reported it started: a line, the change recorded, and no second action.
  const started = decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims, placed, after: { rrr: 'session-start' } }));
  assert.deepEqual(started.actions, []);
  assert.ok(started.lines.includes(say('roadmap-session-started-on', { id: 'rrr', machine: 'avel' })), started.lines.join('|'));
  assert.deepEqual(started.state.sessionsStarted.map((e) => e.id), ['rrr']); // each entry is { id, model } (stage-models D-6); a change placed on another machine carries no model
  assert.ok(started.state.openLines.includes('rrr'), 'the record of a started session is kept while the line is open elsewhere');
});

test('remote AC-9 next: the run file keeps placed, which another session keeps and --fresh clears', () => {
  const t = remoteProject(['[ ] rrr'], { rrr: 'avel' });
  const machines = JSON.stringify([{ host: 'avel', folder: t.other, places: 2 }]);
  const ssh = localSsh();
  putRun(t.main, { changeSessions: true, turn: 'typed', starting: ['rrr'] });
  const first = doNext(t.main, ['--turn', 'typed', '--machines', machines], { ssh });
  assert.equal(first.code, 0, first.stderr);
  const action = jsonOf(first.stdout).actions[0];
  assert.deepEqual([action.change, action.kind, action.machine, action.input.host, action.input.cwd], ['rrr', 'session-start', 'avel', 'avel', join(t.other, '.claude', 'worktrees', 'rrr')]);
  assert.equal(stateOf(t.main).placed.rrr.machine, 'avel');
  const after = doNext(t.main, ['--turn', 'typed', '--after', 'rrr=session-start', '--machines', machines], { ssh });
  assert.equal(after.code, 0, after.stderr);
  assert.deepEqual(Object.keys(stateOf(t.main).startedSessions), ['rrr']);
  assert.equal(stateOf(t.main).placed.rrr.machine, 'avel', 'kept while its line is open elsewhere');
  const other = doRun(t.main, '', { session: 'S2', extra: ['--change-sessions', '--machines', machines], ssh });
  assert.equal(other.code, 0, other.stderr);
  assert.equal(stateOf(t.main).placed.rrr?.machine, 'avel', 'a run from another session keeps it');
  const fresh = doRun(t.main, '', { session: 'S3', extra: ['--fresh', '--change-sessions', '--machines', machines], ssh });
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

test('remote AC-11 next: a freed place gives one wake per state for the first waiting change', () => {
  const waiting = [waitingOnAvel('w1'), waitingOnAvel('w2')];
  const claims = { w1: claimOf('avel', { places: 1 }), w2: claimOf('avel', { places: 1 }) };
  const holder = { h: claimOf('avel', { places: 1, placed: true }) };
  const build = ({ claims: extra = {}, ...over } = {}) => machinesWorld({ lines: ['[ ] w1', '[ ] w2'], machines: [avelAnswers(waiting)], claims: { ...claims, ...extra }, ...over });
  const wakesOf = (r) => r.actions.filter((a) => a.kind === 'wake');
  const held = decideRoadmap(build({ claims: holder }));
  assert.deepEqual(wakesOf(held), [], 'the place is held by h');
  const freed = decideRoadmap(build());
  assert.deepEqual(wakesOf(freed), [{ change: 'w1', kind: 'wake', machine: 'avel', message: '/devkit-openspec:devkit change w1', progressKey: 'wake' }], 'one, for the first in file order');
  assert.ok(freed.lines.includes(say('roadmap-woken', { id: 'w1', machine: 'avel' })), freed.lines.join('|'));
  assert.equal(freed.state.announced.w1, 'woken:0');
  assert.deepEqual(wakesOf(decideRoadmap(build({ announced: freed.state.announced }))), [], 'never two for one state');
  // Another change takes the place: the record of the wake is dropped, so the next freeing wakes again.
  const taken = decideRoadmap(build({ claims: holder, announced: freed.state.announced }));
  assert.equal(taken.state.announced.w1, undefined);
  assert.deepEqual(wakesOf(decideRoadmap(build({ announced: taken.state.announced }))).map((a) => a.change), ['w1']);
  // A wake starts no session: it is not held back on a turn nobody typed.
  assert.deepEqual(wakesOf(decideRoadmap(build({ turn: 'event' }))).map((a) => a.change), ['w1']);
  // A change waiting on this machine is woken too, with this machine's places from the run.
  const local = machinesWorld({
    lines: ['[ ] w0'], local: { w0: endAct('w0', 'blocked', 'no-place', { machine: 'mac', taken: 1, places: 1 }) }, claims: { w0: claimOf('mac', { places: 'run' }) }, machines: [avelAnswers()], places: 1,
  });
  assert.deepEqual(wakesOf(decideRoadmap(local)), [{ change: 'w0', kind: 'wake', machine: 'mac', message: '/devkit-openspec:devkit change w0', progressKey: 'wake' }]);
  assert.deepEqual(wakesOf(decideRoadmap({ ...local, claims: { w0: claimOf('mac', { places: 'run' }), h: claimOf('mac', { placed: true }) } })), []);
  // A machine that does not answer shows no waiting change.
  assert.deepEqual(wakesOf(decideRoadmap(build({ machines: [avelSilent()] }))), []);
});

test('remote AC-11 next: no wake without session mode', () => {
  const f = machinesWorld({
    lines: ['[ ] w0', '[ ] w1'], local: { w0: endAct('w0', 'blocked', 'no-place', { machine: 'mac', taken: 0, places: 1 }) },
    claims: { w0: claimOf('mac', { places: 'run' }), w1: claimOf('avel', { places: 1 }) }, machines: [avelAnswers([waitingOnAvel('w1')])], places: 1,
  });
  assert.deepEqual(decideRoadmap({ ...f, changeSessions: true }).actions.filter((a) => a.kind === 'wake').map((a) => [a.change, a.machine]), [['w0', 'mac'], ['w1', 'avel']], 'one per machine in session mode');
  const plain = decideRoadmap({ ...f, changeSessions: false });
  assert.deepEqual(plain.actions.filter((a) => a.kind === 'wake'), []);
  assert.equal(plain.lines.some((l) => l.includes(render('en', 'roadmap-woken', { id: 'w0', machine: 'mac' }))), false);
});

test('remote AC-12 next: a silent machine gets no change, and its placed change no session', () => {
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
  // It answers again: the record goes, so a later silence is said again, and its placed change gets its session.
  const back = decideRoadmap({ ...f, machines: [avelAnswers()], announced: r.state.announced });
  assert.equal(back.state.announced['machine:avel'], undefined);
  assert.deepEqual(changesOf(back).filter(([id]) => id === 'rrr'), [['rrr', 'session-start']]);
  // The run does not end while the changes of a listed machine are only out of reach.
  const quiet = decideRoadmap(machinesWorld({ lines: ['[ ] rrr'], claims, machines: [avelSilent()], placed: { rrr: { machine: 'avel', at: AT } }, startedSessions: { rrr: { at: AT } } }));
  assert.equal(quiet.end, null);
});

test('remote locks stop: no ssh from the stop hook, and a start only another machine could take does not refuse the stop', () => {
  const t = remoteProject(['[ ] rr'], {});
  openChange(t.other, 'rr', { script: 'devkit', why: 'doubt', request: 'Do rr\n', lang: 'en', env: cleanEnv, machine: 'avel' }); // pushed after this clone's fetch
  putRun(t.main, { places: 1, changeSessions: true, turn: 'typed', placed: { rr: { machine: 'avel', at: AT } } });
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
  assert.match(loopModule.readyText({ change: 'w1', kind: 'wake' }), /w1[^.]*place[^.]*free/);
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
    ['no session of its own', sessionWorld({ lines: ['[ ] a'], actions: { a: ownerAct('a') } }), ['running', 'no session of its own yet: it starts at your next message']],
    ['a stage in flight', world({ lines: ['[ ] a'], inflight: { a: FLYING } }), ['running', 'proposal']],
  ];
  for (const [label, facts, row] of cases) await t.test(label, () => assert.deepEqual(boardRow(facts), row));
  const archived = world({ lines: ['[ ] a', '[ ] b'], places: 2, actions: { a: archivedAct('a'), b: agentAct('b') } });
  assert.equal(boardRow(archived, 'a'), undefined, 'the archived entry is in no block');
  assert.deepEqual(boardRow(archived, 'b'), ['running', 'Proposal']);
});

test('change-state AC-6 board parity: every entry kind of entriesOf keeps its block and its words', async (t) => {
  const phased = { ...agentAct('a'), detail: { phase: 2 } };
  const started = { a: { at: AT } };
  const OWN = { 'no session': 'no session of its own yet: it starts at your next message' };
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
    ['session mode, no session', sessionWorld({ lines: ['[ ] a'], actions: { a: agentAct('a') } }), ['running', OWN['no session']], ['running', 'ainda sem sessão própria: começa na sua próxima mensagem']],
    ['session mode, own session at the approval', sessionWorld({ lines: ['[ ] a'], actions: { a: ownerAct('a') }, startedSessions: started }), ['owner', 'your approval of the plan'], ['owner', 'a sua aprovação do plano']],
    ['session mode, own session blocked', sessionWorld({ lines: ['[ ] a'], actions: { a: blockedAct('a', 'tests-red', { phase: 2 }) }, startedSessions: started }), ['blocked', 'the tests of phase 2 failed'], ['blocked', 'os testes da fase 2 falharam']],
    ['session mode, own session under way', sessionWorld({ lines: ['[ ] a'], actions: { a: agentAct('a') }, startedSessions: started }), ['running', 'Proposal'], ['running', 'Proposal']],
    ['session mode, own session waiting on GitHub', sessionWorld({ lines: ['[ ] a'], actions: { a: githubAct('a', 'checks') }, startedSessions: started }), ['running', 'waiting on GitHub (the checks of the pull request)'], ['running', 'esperando o GitHub (os checks do pull request)']],
    ['session mode, declared blocked', sessionWorld({ lines: ['[ ] a'], declared: { a: { state: 'blocked', why: 'cannot-open', params: { error: 'x' } } } }), ['blocked', 'it could not be opened (x)'], ['blocked', 'não foi possível abrir (x)']],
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
