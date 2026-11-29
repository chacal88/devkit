// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs
// roadmap-loop-upfront.test.mjs, part 2 of 2 (fast-suite D-6): its sections "state-skips-unlocated: the board (phase 2, design D-4, D-7)", lines 983 to 1757 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in roadmap-loop-upfront-fixtures.mjs.
// The header of the file before the split: roadmap-coordinator, part 3 of 3 (suite-speed D-11; the others are roadmap-loop.test.mjs and roadmap-loop-followups.test.mjs): the check (waits, places, actions), the second half of the upfront sessions, the remote worker's roadmap side and change-state. What the three parts share is in roadmap-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { join, dirname } from 'node:path';
import {
  put, commitAll, git, SET_LOOP as SET, cleanEnvLoop as cleanEnv, agentAct, grillAct, endAct, ownerAct, OFFLINE, roadmapText, projectWith, cmd,
  doNext, doStatus, jsonOf, runFileOf, stateOf, putRun, events, addOpen,
} from './test-fixtures.mjs';
import * as guardModule from './guard.mjs';
import { render, HOOKS_DIR, main as changeMain, thisMachine } from './change-loop.mjs';
import * as changeLoopModule from './change-loop.mjs';
import * as loopModule from './roadmap-loop.mjs';
import { decideRoadmap, boardOf } from './roadmap-loop.mjs';
import {
  HERE, say, changesOf, inFlight, GUARD, LK_SESSION, lkSandbox, lkAssistant, lkRun, lkProject, LK_PLAN, lkHook, sessionSkillMd, sectionOf, deadPid,
  lockFileOf, AT, sessionWorld, stopOf, UP_SESSION, UP_TICKET, upTickets, upEntry, entryOf, labelOf, sd, implAct, upChange, approve, doSessionNext,
  upBase, sessionNextOf, upStopInput, AT2, upPushed, pushesOf, PUSH_OPTS,
} from './roadmap-loop-fixtures.mjs';
import {
  sleeper, stranger, alive, reap, waitOf, doCheck, archiveOn, startedIn, remoteProject, silentSsh, localSsh, avelSilent, machinesWorld, startsOf,
  placedOn, avelAnswers, claimOf,
} from './roadmap-loop-upfront-fixtures.mjs';
import { fakeGitFile, spawnNode, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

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

test('change-state AC-7 start: a change session starts with its state\'s title', () => {
  const r = decideRoadmap(sessionWorld({
    lines: ['[ ] a', '[ ] b', '[ ] c'], places: 3, actions: { a: agentAct('a'), b: grillAct('b'), c: ownerAct('c') },
  }));
  const titles = Object.fromEntries(r.actions.map((x) => [x.change, [x.title, x.input.title]]));
  assert.deepEqual(titles, { a: ['📝 a', '📝 a'], b: ['🙋 ❓ b', '🙋 ❓ b'], c: ['🙋 📝 c', '🙋 📝 c'] });
});

// ================================================================ roadmap-sessions-upfront, phase 5: the held state through changeState (design D-6, D-11)

// The state changeState derives for change `id` of a run with a session per change started at AT, with the records a decision left.
const heldStateOf = (action, records, waitsFor = null, lang = 'en') => changeLoopModule.changeState(
  action,
  changeLoopModule.runFactsOf({ changeSessions: true, startedSessions: { [action.change]: { at: AT } }, occupied: records.occupied, queued: records.queued, waitsFor: { [action.change]: waitsFor } }, action.change, { onRoadmap: true }),
  { lang },
);

test('upfront AC-10 session-next: every held action carries the state changeState derives, and its title and icon come from it', () => {
  const cases = [
    ['place', implAct('a'), { occupied: { b: { at: AT } } }, 'held-place', '⏳', '⏳ a'],
    ['load', implAct('a'), { load: 95 }, 'held-load', '⏳', '⏳ a'],
    ['after', agentAct('a', 'proposal'), { waitsFor: 'x' }, 'held-after', '⏳', '⏳ a'],
    ['owner', grillAct('a'), {}, 'grill', '❓', '🙋 ❓ a'],
  ];
  for (const [name, action, over, code, icon, title] of cases) {
    const r = sd(action, over);
    const h = r.action;
    assert.equal(h.kind, 'held', name);
    const expected = heldStateOf(action, r, over.waitsFor ?? null);
    assert.equal(expected.reason?.code, code, `${name}: the state's reason`);
    assert.deepEqual(h.state, expected, `${name}: the state is changeState's`);
    assert.deepEqual([h.sessionTitle, h.icon], [title, icon], name);
    assert.equal(h.sessionTitle, h.state.title, `${name}: the title is the state's`);
  }
  const ownerState = sd(grillAct('a')).action.state;
  assert.deepEqual([ownerState.state, ownerState.stateIcon, ownerState.stageIcon], ['waiting-for-owner', '🙋', '❓']);
  assert.equal(sd(ownerAct('a')).action.sessionTitle, '🙋 📝 a');
  assert.equal(sd(implAct('a')).action.state, undefined, 'a claimed change gets the change loop\'s action back, with no state of ours');
});

test('upfront AC-10 status: a held row is placed by the state\'s reason, in the queue with its words', () => {
  const impl = (id) => agentAct(id, 'implementation', { stageTitle: 'Implementation' });
  for (const lang of ['en', 'pt-BR']) {
    const facts = sessionWorld({
      lang, lines: ['[ ] a', '[ ] b', '[ ] c (after: a)', '[ ] d'], places: 1,
      actions: { a: impl('a'), b: impl('b'), c: agentAct('c'), d: impl('d') },
      startedSessions: Object.fromEntries(['a', 'b', 'c', 'd'].map((id) => [id, { at: AT }])),
      occupied: { a: { at: AT } }, queued: { b: { at: AT, why: 'place' }, d: { at: AT2, why: 'load' } }, waitsFor: { c: 'a' },
    });
    const rows = boardOf(facts).split('\n');
    const queueAt = rows.indexOf(render(lang, 'status-queue'));
    assert.ok(queueAt >= 0, `${lang}: the queue block`);
    for (const id of ['b', 'c', 'd']) {
      const s = heldStateOf(facts.actions[id], { occupied: facts.occupied, queued: facts.queued }, facts.waitsFor[id] ?? null, lang);
      assert.match(s.reason?.code ?? '', /^held-/, `${lang} ${id}: the state's reason`);
      const at = rows.indexOf(`  ${id.padEnd(4)}${s.reason.text}`);
      assert.ok(at > queueAt, `${lang} ${id}: ${s.reason.text}\n${rows.join('\n')}`);
    }
  }
});

test('upfront AC-10 command: the state command, session-next and the board agree on a change held for a place and one held for a dependency', () => {
  const placeRoot = upChange({ roadmap: ['[ ] a'], run: { occupied: { b: { at: AT } } } });
  approve(placeRoot);
  const next = jsonOf(doSessionNext(placeRoot).stdout);
  assert.deepEqual([next.kind, next.held.why, next.sessionTitle], ['held', 'place', '⏳ a']);
  const stateEntry = JSON.parse(changeLoopModule.main(['state', '--change', 'a', '--lang', 'en'], { cwd: placeRoot, env: cleanEnv, gh: OFFLINE }).stdout).changes[0];
  assert.deepEqual([stateEntry.state, stateEntry.reason.code, stateEntry.title], ['running', 'held-place', '⏳ a']);
  for (const key of ['state', 'reason', 'stage', 'stageTitle', 'phase', 'stageIcon', 'stateIcon', 'title']) assert.deepEqual(next.state[key], stateEntry[key], `place: ${key}`);
  assert.ok(doStatus(placeRoot).stdout.split('\n').includes(`  a   ${stateEntry.reason.text}`), doStatus(placeRoot).stdout);

  const { root, wt } = upBase({ archive: false });
  const afterNext = sessionNextOf(wt, 'b');
  assert.deepEqual([afterNext.kind, afterNext.held.why, afterNext.held.after], ['held', 'after', 'a']);
  const afterEntry = JSON.parse(changeLoopModule.main(['state', '--change', 'b', '--lang', 'en'], { cwd: wt, env: cleanEnv, gh: OFFLINE }).stdout).changes[0];
  assert.deepEqual([afterEntry.state, afterEntry.reason.code, afterEntry.reason.text, afterEntry.title], ['running', 'held-after', 'open, waits for a', '⏳ b']);
  for (const key of ['state', 'reason', 'stage', 'stageTitle', 'phase', 'stageIcon', 'stateIcon', 'title']) assert.deepEqual(afterNext.state[key], afterEntry[key], `after: ${key}`);
  const board = doStatus(root).stdout;
  assert.ok(board.split('\n').some((r) => r.startsWith('  b') && r.endsWith(afterEntry.reason.text)), board);
});

// ================================================================ roadmap-sessions-upfront, phase 7: the fixes of review round 1 (design D-16)

// A process that is still running a second after a decision that may have signalled it; false as soon as it exits.
const stillAlive = (child) => new Promise((resolve) => {
  if (!alive(child)) return resolve(false);
  const timer = setTimeout(() => resolve(alive(child)), 1000);
  return child.once('exit', () => { clearTimeout(timer); resolve(false); });
});

// Invariant (AC-12, finding 1): approval.md on origin is the record that the plan was pushed, so a tick of tasks.md asks no second push and an approval
// written again does. Layer: next command and push command. Suite: roadmap-loop.
test('upfront AC-12 next: ticks of tasks.md after the plan was pushed ask no second plan push, and an approval written again does', () => {
  const { root, origin } = upPushed();
  const approval = (attempt) => `<!-- devkit-stage approval result=passed attempt=${attempt} commit=none -->\n# Plan approval: a\n\n- Status: APPROVED\n`;
  const send = (what) => cmd(root, ['push', '--change', 'a', '--what', what, '--lang', 'en'], PUSH_OPTS);
  assert.equal(send('grill').code, 0);
  put(root, { 'openspec/changes/a/approval.md': approval(1) });
  const first = send('plan');
  assert.equal(first.code, 0, first.stdout + first.stderr);
  assert.deepEqual(pushesOf(doNext(root, ['--turn', 'typed'], PUSH_OPTS)), [], 'the plan and its approval are on origin');
  // The implementer ticks a box of tasks.md: left in the tree, then committed and not pushed. Neither asks a second push of the plan.
  const tasks = 'openspec/changes/a/tasks.md';
  put(root, { [tasks]: readFileSync(join(root, tasks), 'utf8').replace('- [ ] 1.1 a', '- [x] 1.1 a') });
  assert.deepEqual(pushesOf(doNext(root, ['--turn', 'typed'], PUSH_OPTS)), [], 'a tick left in the tree');
  commitAll(root, 'tick 1.1');
  assert.notEqual(git(root, 'rev-parse', 'HEAD'), git(origin, 'rev-parse', 'a'), 'the tick is committed and origin does not hold it');
  assert.deepEqual(pushesOf(doNext(root, ['--turn', 'typed'], PUSH_OPTS)), [], 'a tick committed and not pushed');
  // The owner approves the revised plan again: the new approval.md is not on origin, so the plan is pushed once more, with the tick.
  put(root, { 'openspec/changes/a/approval.md': approval(2) });
  assert.deepEqual(pushesOf(doNext(root, ['--turn', 'typed'], PUSH_OPTS)).map((a) => [a.change, a.what]), [['a', 'plan']]);
  const again = send('plan');
  assert.equal(again.code, 0, again.stdout + again.stderr);
  assert.match(git(origin, 'show', 'a:openspec/changes/a/approval.md'), /attempt=2/, 'origin holds the new approval');
  assert.match(git(origin, 'show', 'a:openspec/changes/a/tasks.md'), /- \[x\] 1\.1 a/, 'with the plan files');
  assert.deepEqual(pushesOf(doNext(root, ['--turn', 'typed'], PUSH_OPTS)), []);
});

// Invariant (AC-2, finding 2): a module that cannot load never refuses another skill, and the entry fails closed. Layer: the guard process in `skill`
// mode. Suite: roadmap-loop.
test('upfront AC-2 guard: guard.mjs skill lets another skill through without loading roadmap-loop.mjs, and refuses devkit-session when it cannot load', () => {
  const folder = tmpFolder('devkit-upfront-skill-');
  writeFileSync(join(folder, 'guard.mjs'), readFileSync(GUARD));
  writeFileSync(join(folder, 'roadmap-loop.mjs'), 'throw new Error(\'this module cannot load\');\n');
  const log = join(folder, 'hooks.jsonl');
  const call = (skill) => spawnNodeSync(process.execPath, [join(folder, 'guard.mjs'), 'skill'], {
    input: JSON.stringify({ session_id: UP_SESSION, cwd: folder, tool_name: 'Skill', tool_input: { skill } }), encoding: 'utf8', env: { ...process.env, ...SET, DEVKIT_HOOK_LOG: log },
  });
  const other = call('review-change');
  assert.equal(other.status, 0, other.stderr);
  const scoped = call('devkit-openspec:devkit-session');
  assert.equal(scoped.status, 2, scoped.stdout);
  assert.match(scoped.stderr, /\/devkit change <id>/, 'the reason names the owner\'s own command');
  assert.equal(call('devkit-session').status, 2, 'the bare name too');
  const records = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(records.map((r) => [r.mode, r.decision, r.why]), [['skill', 'allow', 'not-entry'], ['skill', 'refuse', 'unreadable'], ['skill', 'refuse', 'unreadable']]);
});

// Invariant (AC-14, finding 3): only a process started as the run's wait loop is signalled. Layer: isWaitProcess. Suite: roadmap-loop.
test('upfront AC-14 isWaitProcess: only a process started as roadmap-loop.mjs wait or session-wait is a wait loop', () => {
  const loop = join(HOOKS_DIR, 'roadmap-loop.mjs');
  const started = (...args) => spawnNode(process.execPath, ['-e', 'setTimeout(() => {}, 120000)', ...args], { stdio: 'ignore' });
  const children = { session: started(loop, 'session-wait'), github: started(loop, 'wait'), plain: started(), check: started(loop, 'check'), other: started(join(HOOKS_DIR, 'other.mjs'), 'wait'), longer: started(loop, 'waiting') };
  try {
    assert.equal(loopModule.isWaitProcess(children.session.pid), true, 'a session-wait child');
    assert.equal(loopModule.isWaitProcess(children.github.pid), true, 'a wait child');
    assert.equal(loopModule.isWaitProcess(children.plain.pid), false, 'a plain child');
    assert.equal(loopModule.isWaitProcess(children.check.pid), false, 'a child started as roadmap-loop.mjs check');
    assert.equal(loopModule.isWaitProcess(children.other.pid), false, 'a child started as other.mjs wait');
    assert.equal(loopModule.isWaitProcess(children.longer.pid), false, 'a child whose word only begins with wait');
  } finally { reap(...Object.values(children)); }
  assert.equal(loopModule.isWaitProcess(deadPid()), false, 'a dead pid');
  for (const pid of [0, -1, 1.5, '123', NaN, null, undefined]) assert.equal(loopModule.isWaitProcess(pid), false, `${String(pid)} is no pid`);
  const dead = deadPid();
  assert.equal(loopModule.waitAlive({ pid: dead, kind: 'session', at: AT }), false, 'waitAlive: a dead pid');
  assert.equal(loopModule.waitAlive({ pid: process.pid, kind: 'session', at: AT }), false, 'waitAlive: a live process that is no wait loop');
});

// Invariant (AC-14, finding 3): the check signals only a process that is still a wait loop, and forgets every stale entry. Layer: check. Suite: roadmap-loop.
test('upfront AC-14 check: a live process that is not a wait loop, recorded as a stale wait, is spared and forgotten', async () => {
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  const [lent, newer] = [stranger(), sleeper()];
  try {
    putRun(root, { changeSessions: true, places: 1, ...startedIn('a'), waits: { a: [waitOf(lent), waitOf(newer, 'session', AT2)] } });
    const r = doCheck(root);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.equal(await stillAlive(lent), true, 'a process that took the number is not signalled');
    assert.deepEqual(stateOf(root).waits.a.map((w) => w.pid), [newer.pid], 'and the record forgets it');
    assert.equal(alive(newer), true, 'the newest wait loop keeps running');
    assert.ok(!events(r.stdout).some((l) => /wait loops? of the run/.test(l)), `no wait loop was stopped: ${events(r.stdout).join('|')}`);
  } finally { reap(lent, newer); }
});

// Invariant (AC-15, finding 3): the end of the run signals no process that is not a wait loop, and the record forgets what it was asked to stop.
// Layer: decide. Suite: roadmap-loop.
test('upfront AC-15 decide: the end done spares a recorded pid that is not a wait loop and forgets it', async () => {
  const root = projectWith(roadmapText('[ ] z'));
  archiveOn(root, 'z');
  const lent = stranger();
  try {
    putRun(root, { changeSessions: true, places: 1, turn: 'typed', ...startedIn('z'), waits: { z: [waitOf(lent)] } });
    const r = doNext(root, ['--turn', 'typed']);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.equal(jsonOf(r.stdout).end.why, 'done');
    assert.equal(await stillAlive(lent), true, 'the process that took the number keeps running');
    assert.deepEqual(stateOf(root).waits, {}, 'and the run records no wait loop');
  } finally { reap(lent); }
});

// Invariant (AC-9, finding 4): a change no longer open holds no place and no queue entry. Layer: check. Suite: roadmap-loop.
test('upfront AC-9 check: a change that left the roadmap or was archived frees its place and its queue entry, and the change queued behind it takes the place', () => {
  const held = { changeSessions: true, places: 1, ...startedIn('b'), occupied: { gone: { at: AT } }, queued: { b: { at: AT2, why: 'place' } } };
  const left = projectWith(roadmapText('[ ] b'));
  addOpen(left, 'b');
  putRun(left, held);
  const r = doCheck(left);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual([Object.keys(stateOf(left).occupied), stateOf(left).queued], [['b'], {}], 'gone has no line: b takes the place');
  const archived = projectWith(roadmapText('[ ] gone', '[ ] b'));
  addOpen(archived, 'b');
  archiveOn(archived, 'gone');
  putRun(archived, held);
  const a = doCheck(archived);
  assert.equal(a.code, 0, a.stdout + a.stderr);
  assert.deepEqual([Object.keys(stateOf(archived).occupied), stateOf(archived).queued], [['b'], {}], 'gone is archived: b takes the place');
  const open = projectWith(roadmapText('[ ] gone', '[ ] b'));
  addOpen(open, 'gone');
  addOpen(open, 'b');
  putRun(open, { ...held, ...startedIn('b', 'gone') });
  doCheck(open);
  assert.deepEqual([Object.keys(stateOf(open).occupied), Object.keys(stateOf(open).queued)], [['gone'], ['b']], 'a change still open keeps its place');
});

// Invariant (AC-9, finding 4): the coordinating decision prunes the records of lines no longer open in a run with a session per change, and only there.
// Layer: next command. Suite: roadmap-loop.
test('upfront AC-9 next: a coordinating decision prunes the places and queue entries of lines no longer open, and a run without a session per change keeps them', () => {
  const records = () => ({ occupied: { a: { at: AT }, gone: { at: AT }, z: { at: AT } }, queued: { gone: { at: AT2, why: 'place' }, z: { at: AT2, why: 'load' } }, anyway: ['gone'] });
  const root = projectWith(roadmapText('[ ] a', '[ ] z'));
  addOpen(root, 'a');
  archiveOn(root, 'z');
  putRun(root, { changeSessions: true, places: 3, turn: 'typed', ...startedIn('a'), ...records() });
  const r = doNext(root, ['--turn', 'typed']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual([Object.keys(stateOf(root).occupied), stateOf(root).queued], [['a'], {}], 'only the open line keeps its record');
  assert.deepEqual(stateOf(root).anyway, ['gone'], 'anyway is no record of a place: it is not pruned');
  const plain = projectWith(roadmapText('[ ] a', '[ ] z'));
  addOpen(plain, 'a');
  archiveOn(plain, 'z');
  putRun(plain, { places: 3, turn: 'typed', ...records() });
  const p = doNext(plain, ['--turn', 'typed']);
  assert.equal(p.code, 0, p.stdout + p.stderr);
  assert.deepEqual([Object.keys(stateOf(plain).occupied).sort(), Object.keys(stateOf(plain).queued).sort()], [['a', 'gone', 'z'], ['gone', 'z']], 'a run with no session per change keeps them');
});

// Invariant (AC-14, finding 5): the check has the triage answer a grill whose requirements hold no triage section by the loop's own reader. Layer: check.
// Suite: roadmap-loop.
// (T-20, D-13: the changes the check gives a triage for, `c` and `d`, record flow 2; the others keep their files.)
test('upfront AC-14 check: a triage heading inside a fence or with words after it gives the triage action, and a plain heading does not', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] c', '[ ] d', '[ ] e'));
  for (const id of ['a', 'c', 'd', 'e']) addOpen(root, id, id === 'c' || id === 'd' ? 2 : null);
  const answer = '1. [scope] q → a (source: `x.md`)';
  const header = '<!-- devkit-stage requirements result=failed attempt=1 commit=none -->'; // a grill under way on the current script: no previous-script change, no passed stage
  put(root, {
    'openspec/changes/c/requirements.md': `${header}\n# Requirements\n\n\`\`\`md\n### Answered by triage\n\n${answer}\n\`\`\`\n`,
    'openspec/changes/d/requirements.md': `${header}\n# Requirements\n\n### Answered by triage (draft)\n\n${answer}\n`,
    'openspec/changes/e/requirements.md': `${header}\n# Requirements\n\n### Answered by triage\n\n${answer}\n`,
  });
  putRun(root, { changeSessions: true, places: 4, turn: 'typed', ...startedIn('a', 'c', 'd', 'e') });
  const r = doCheck(root);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const j = jsonOf(r.stdout);
  assert.equal(j.ask.change, 'a', 'a is the grill being asked');
  assert.deepEqual(events(r.stdout).filter((l) => l.includes('waits for your answers')).length, 4, 'a, c, d and e are all grills, none of the previous script');
  assert.deepEqual(j.actions.filter((a) => a.kind === 'triage').map((a) => a.change), ['c', 'd'], 'a fenced heading and a heading with words after it are no section; e has its triage');
});

// Invariant (AC-14, D-17): the check gives the triage only for a grill whose flow lists it: a change on flow 1 (no pin, or `x-devkit-flow: 1`) gets none, a
// change on flow 2 gets one when its requirements hold no triage section. Layer: check. Suite: roadmap-loop.
test('upfront AC-14 check: a grill of a change on flow 1 gives no triage action, and one on flow 2 does', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] c', '[ ] d'));
  const header = '<!-- devkit-stage requirements result=failed attempt=1 commit=none -->'; // a grill under way on the current script
  for (const [id, flow] of [['a', 2], ['b', null], ['c', 1], ['d', 2]]) {
    addOpen(root, id, flow);
    put(root, { [`openspec/changes/${id}/requirements.md`]: `${header}\n# Requirements\n` });
  }
  commitAll(root, 'the grills');
  putRun(root, { changeSessions: true, places: 4, turn: 'typed', ...startedIn('a', 'b', 'c', 'd') });
  const r = doCheck(root);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const j = jsonOf(r.stdout);
  assert.equal(j.ask.change, 'a', 'a is the grill being asked');
  assert.equal(events(r.stdout).filter((l) => l.includes('waits for your answers')).length, 4, 'all four are grills');
  assert.deepEqual(j.actions.filter((a) => a.kind === 'triage').map((a) => a.change), ['d'], 'b has no pin and c is on flow 1: no triage; d is on flow 2');
});

// Invariant (AC-9, finding 6): the stop of a change session reaches changeSessionStopDecision through the real hook. Layer: the guard process in `stop`
// mode. Suite: roadmap-loop. (It pins phase 2's behaviour: it passes on the code it was written against.)
test('upfront AC-9 lock stop: guard.mjs stop lets a claimed change session held for a place stop with a held log line, and refuses a session that did not claim the ticket', () => {
  const log = join(lkSandbox(), 'hooks.jsonl');
  const env = { TMPDIR: lkSandbox(), DEVKIT_HOOK_LOG: log, CLAUDE_PLUGIN_OPTION_LANGUAGE: 'en' };
  const held = upChange({ run: { tickets: upTickets('a', { claimedBy: LK_SESSION }), occupied: { b: { at: AT } } } });
  approve(held);
  const before = readFileSync(runFileOf(held), 'utf8');
  const stop = lkHook('stop', upStopInput(held), env);
  assert.equal(stop.code, 0, stop.err);
  assert.equal(readFileSync(runFileOf(held), 'utf8'), before, 'the stop writes nothing');
  const other = upChange({ run: { tickets: upTickets('a', { claimedBy: 'S-other' }), occupied: { b: { at: AT } } } });
  approve(other);
  const refused = lkHook('stop', upStopInput(other), { ...env, TMPDIR: lkSandbox() });
  assert.equal(refused.code, 2, refused.out);
  assert.match(refused.err, /implementation/i, 'the reason names the stage that is ready');
  const records = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(records.map((x) => [x.mode, x.decision, x.why, x.change]), [['stop', 'allow', 'held', 'a'], ['stop', 'refuse', 'stage-ready', 'a']]);
});

// Invariant (AC-9, finding 7): of two sessions that reach the last place at once, the one that finds it taken under the lock is held. Layer: sessionNext.
// Suite: roadmap-loop. (It pins phase 2's behaviour: it passes on the code it was written against.)
test('upfront AC-9 session-next: the place is decided again on the run file as read under its lock, so of two sessions only one takes the last place', () => {
  const root = upChange();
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
  const action = loopModule.sessionNext(root, 'a', { env: cleanEnv, lang: 'en', load: 10, limit: 80, gh: OFFLINE, write: true, lockSleep });
  assert.equal(calls.length, 1, 'the call waited for the lock once');
  assert.deepEqual([action.kind, action.held?.why], ['held', 'place'], 'the place a first read found free was taken: the decision is made again');
  assert.deepEqual([Object.keys(stateOf(root).occupied), Object.keys(stateOf(root).queued), stateOf(root).queued.a?.why], [['b'], ['a'], 'place']);
});

// The first message of the session the roadmap run started on 2026-11-22 for this change, as the transcript recorded it (Claude Code 2.1.326):
// its text line for line, every absolute path of the owner's machine as `<home>/...`, every app session id as `local_<n>` and the names of the
// owner's two machines as `<machine-1>` and `<machine-2>` (the repository is public). The record's other keys keep their values. It begins with a
// note of the host (the list of linked sessions) before the started form, and its task is a hand-written brief, not `/devkit change <id>`.
const REAL_STARTED_2026_11_22 = {
  type: 'user',
  isSidechain: false,
  promptSource: 'sdk',
  turnOrigin: 'host_synthetic',
  entrypoint: 'claude-desktop',
  version: '2.1.326',
  userType: 'external',
  message: {
    role: 'user',
    content: [
  '<system-reminder>',
  'Linked sessions now (status, not an instruction): rcf = local_<n> (done, PR #47); msff = local_<n> (done, PR #46); rwp = local_<n> (done, PR #56); sr = local_<n> (done, PR #58); msfp = local_<n> (done, PR #51); dm = local_<n> (idle); pp = local_<n> (done, PR #55); rmc = local_<n> (idle); rof = local_<n> (working); cvp = local_<n> (working); cs = local_<n> (working); cb = local_<n> (working); ca = local_<n> (working). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches.',
  '</system-reminder>',
  '',
  'Background (from the session that started this one):',
  'The owner is delivering the whole devkit roadmap (`chacal88/devkit`, public, every file in English) with one app session per change across two machines, the <machine-1> and a Linux worker (<machine-2>). To go faster, every ready change was opened at once: all grills and plans run now with the owner, and a coordinating session lets at most two changes per machine implement at the same time.',
  '',
  'Task:',
  'You hold the already-open devkit change `roadmap-sessions-upfront` (devkit script; its `requirements.md` holds the request, round 18d of `openspec/roadmap.md`, added by PR 60). The coordinating roadmap session on <machine-1> opened it and started you. This very run (every change opened at once, a coordinating session holding the places by message) is the manual version of what this change builds: use what the owner sees in it as grill input.',
  '',
  'First message to the owner, in Brazilian Portuguese: one line on who started you and why (the owner asked to open every ready change at once), then ask them to type `/devkit-openspec:devkit change roadmap-sessions-upfront` here. The devkit skill only runs when the owner types it; do not run its flow by hand.',
  '',
  'Once the owner has typed it, follow the skill one stage at a time. Rules:',
  '- Grill with the owner one question at a time. The owner follows from the phone, so end every message that waits on them with the question and its options in plain text. Plan approval and retro answers come only from the owner\'s own message.',
  '- Rename this session\'s title by stage: ❓ requirements, 📝 plan, 🛠️ code, 🔍 review, 🚀 delivery, 📦 archive, ⏳ waiting for a place.',
  '- **Place limit:** after the owner approves the plan, do NOT start the implementation. Set the title to ⏳ and end the turn, saying in one line that the change waits for a free place. The coordinating session sends a message here when a place frees; only then implement. The grill and the plan never wait.',
  '- Never use a trailing `&`; start long runs (the guard suite takes about 13 minutes) with the Bash tool\'s background option. Never leave a wait loop running after its turn: stop your own background loops before you end a stage.',
  '- Many sibling changes touch the same hooks and release files. Version and ADR-number collisions are resolved at your release step, against `origin/main` of that day. Auto-merge as the flow says.',
  '- Write only in this worktree.',
  '',
  'Shared notes folder for this group of sessions (outside the repo; read siblings\' notes there, leave hand-over notes or large findings there instead of pasting them into messages): <home>/Library/Application Support/Claude/side-session-notes/local_<n>'
    ].join('\n'),
  },
};

// Invariant (AC-1, AC-2, finding 8): the entry reads the real first message of a started session through its host note, refuses its hand-written task, and
// claims it once the run's task and start line stand in its envelope. Layer: startedTaskOf and entryDecision. Suite: roadmap-loop.
test('upfront AC-1 entry: the real first message of a started session is read through its host note, background, Task line and task, refused for its hand-written task, and with the run\'s task put in refused for want of a start line and claimed with one', () => {
  const content = REAL_STARTED_2026_11_22.message.content;
  assert.ok(content.startsWith('<system-reminder>\n'), 'the message begins with a note of the host');
  const task = guardModule.startedTaskOf(content);
  assert.ok(task, 'the started form is read after the host note');
  assert.equal(task[0].startsWith('You hold the already-open devkit change'), true, 'the task is the hand-written brief');
  assert.equal(task.join('\n'), content.slice(content.indexOf('You hold the already-open devkit change')), 'from the brief to the closing notes paragraph');
  assert.ok(task.at(-1).startsWith('Shared notes folder'), 'the closing notes paragraph ends it');
  const record = (text) => JSON.stringify({ ...REAL_STARTED_2026_11_22, message: { ...REAL_STARTED_2026_11_22.message, content: text } });
  const real = upEntry({ lines: [record(content), lkAssistant()] });
  const refused = entryOf(real);
  assert.deepEqual(labelOf(refused), ['refuse', 'not-started'], 'a hand-written brief is no /devkit change task');
  assert.equal(stateOf(real.root).tickets.a.claimedBy, null, 'nothing was claimed');
  // The run's own start in the same envelope: its task and, below it, its start line.
  const head = content.slice(0, content.indexOf('You hold the already-open devkit change'));
  const closing = content.slice(content.indexOf('Shared notes folder'));
  const envelope = (...taskLines) => `${head}${taskLines.map((l) => `${l}\n`).join('')}\n${closing}`;
  const noStart = upEntry({ lines: [record(envelope('/devkit-openspec:devkit change a')), lkAssistant()] });
  assert.deepEqual(labelOf(entryOf(noStart)), ['refuse', 'no-ticket'], 'the run\'s task with no start line');
  const started = upEntry({ lines: [record(envelope('/devkit-openspec:devkit change a', `devkit-start: a ${UP_TICKET}`)), lkAssistant()] });
  const claimed = entryOf(started);
  assert.deepEqual([claimed.decision, claimed.why, claimed.change], ['allow', 'claimed', 'a']);
  assert.equal(stateOf(started.root).tickets.a.claimedBy, UP_SESSION, 'the first session claims the ticket');
});

// Invariant (AC-8, finding 9): after a merge of the default branch that conflicts, the change session declares the end blocked, so no later session-next
// hands the merge again. Layer: the skill's text and the loop's reply command. Suite: roadmap-loop.
test('upfront AC-8 skill: after a merge-base exit 3 the change session declares the end blocked with base-conflict and ends the run', () => {
  const item = sectionOf(sessionSkillMd(), '## Loop', '## Never').split('\n').find((l) => l.startsWith('3. '));
  assert.ok(item, 'Loop item 3');
  assert.ok(item.includes('exits 3'), 'it says when');
  assert.ok(item.includes('change-loop.mjs reply blocked --param id=<id> --param why=base-conflict --param error='), 'it names the declaration');
  assert.ok(item.includes('--lang ${user_config.language}'), 'in the person\'s language');
  assert.match(item, /shows its reply and ends the run/);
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
  assert.match(adr, /^- Status: accepted$/m);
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

// Invariant (the machines setting over the one-opening rule): with the setting set the load picks the machine, so a loaded machine opens no change
// and an opening is held when no machine answers; the lines waiting for a dependency open with the ready ones. Layer: decideRoadmap. Suite: guard.
test('upfront merge placement: with the machines setting set a run with a session per change opens the waiting lines with the ready ones, a loaded machine opens none', () => {
  const lines = ['[ ] r1', '[ ] r2 (after: r1)'];
  assert.deepEqual(startsOf(decideRoadmap(machinesWorld({ lines }))), [['r1', 'mac', false, 'run'], ['r2', 'avel', true, 2]], 'both open, the waiting line too');
  assert.deepEqual(startsOf(decideRoadmap(machinesWorld({ lines, load: 90, limit: 80 }))), [['r1', 'avel', true, 2], ['r2', 'avel', true, 2]], 'the loaded machine takes none');
  const held = decideRoadmap(machinesWorld({ lines, machines: [avelSilent()], load: 90, limit: 80 }));
  assert.deepEqual(startsOf(held), [], 'no machine can take them');
  assert.deepEqual(changesOf(held).filter(([, kind]) => kind !== 'wake'), [['r1', 'hold']]);
});

// Invariant (the entry ticket): a session started on another machine cannot be claimed there (that machine's hook reads its own run file), so the
// start carries the typed form alone, no `devkit-start:` line, and the run records no ticket for it. Layer: next. Suite: guard.
test('upfront merge ticket: a session start for a change opened on another machine carries no ticket and the run records none', () => {
  const t = remoteProject(['[ ] rrr'], { rrr: 'avel' });
  const machines = JSON.stringify([{ host: 'avel', folder: t.other, places: 2 }]);
  putRun(t.main, { changeSessions: true, turn: 'typed', starting: ['rrr'] });
  const r = doNext(t.main, ['--turn', 'typed', '--machines', machines], { ssh: localSsh() });
  assert.equal(r.code, 0, r.stderr);
  const action = jsonOf(r.stdout).actions[0];
  assert.deepEqual([action.change, action.kind, action.input.prompt], ['rrr', 'session-start', '/devkit-openspec:devkit change rrr']);
  assert.deepEqual(stateOf(t.main).tickets, {}, 'no ticket recorded for it');
});

// Invariant (the periodic check over the machines setting): the check decides over the same machines as `next`, so the cron prompt and the command
// carry the setting; an unreadable one is refused as `next` refuses it. Layer: checkPrompt and check. Suite: guard.
test('upfront merge check: the periodic check carries the machines setting it was scheduled with and refuses an unreadable one', () => {
  const text = JSON.stringify([{ host: 'avel', folder: '/home/me/repo', places: 2 }]);
  assert.ok(loopModule.checkPrompt('en', 80, text).includes(`check --lang en --load-limit 80 --machines '${text}'`));
  assert.equal(loopModule.checkPrompt('en', 80).includes('--machines'), false, 'no setting, no flag');
  const t = remoteProject(['[ ] aaa'], {});
  const calls = [];
  const r = doCheck(t.main, ['--machines', 'avel:/r:2'], { ssh: (...a) => { calls.push(a); return silentSsh(); } });
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.stdout, `${render('en', 'machines-unreadable')}\n`);
  assert.deepEqual(calls, [], 'no machine was reached');
  assert.equal(existsSync(runFileOf(t.main)), false, 'nothing was written');
});

// ================================================================ roadmap-sessions-upfront beside remote-worker: the places of this machine (phase 9, design D-18)

// The ids are two letters long because a claim on `origin` is read only for a change name (`NAME` of the change loop): `aa` is the change session under test,
// `bb`, `cc` and `dd` are other changes of this machine.
const D18_YAML = `schema: devkit\nx-devkit-machine: ${thisMachine()}\nx-devkit-places: run\n`;
const D18_APPROVAL = '# Approval\n\n- Status: APPROVED\n';
const d18Tickets = (claimed, unclaimed = []) => Object.assign({}, ...claimed.map((id) => upTickets(id, { claimedBy: `S-${id}` })), ...unclaimed.map((id) => upTickets(id, { claimedBy: null })));

// Change `aa` on its branch (its plan approved only once the test calls `approve`) with the claim of this machine on the run's own count, `places: 1`, an `origin`
// that holds only main, and each of `others` (changes of this machine with the same claim) with its branch and approval.md on that `origin`, pushed from a second clone.
function d18Project({ roadmap = ['[ ] aa'], tickets, others = [] }) {
  const root = upChange({ id: 'aa', roadmap, files: { 'openspec/changes/aa/.openspec.yaml': D18_YAML }, run: { places: 1, tickets } });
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
const d18Next = (root, over = {}) => loopModule.sessionNext(root, 'aa', { env: cleanEnv, lang: 'en', gh: OFFLINE, ...over });
const d18Claims = (root) => Object.fromEntries(changeLoopModule.remoteClaims(root, { env: cleanEnv, gh: OFFLINE }).claims);
// This machine's row of the board over the claims `origin` holds, the run's `occupied` and its tickets: the text before the open count.
function d18Row(root, { occupied = {}, tickets, ids = ['aa', 'bb'] }) {
  const f = machinesWorld({
    lines: ids.map((id) => `[ ] ${id}`), local: Object.fromEntries(ids.map((id) => [id, agentAct(id)])), places: 1, claims: d18Claims(root), occupied, queued: {}, tickets, thisMachine: thisMachine(),
  });
  const name = render('en', 'machine.this', { name: thisMachine() });
  const row = boardOf(f).split('\n').find((l) => l.trim().startsWith(name));
  return row.trim().slice(name.length).trim().split(' · ')[0];
}
const d18Taken = (taken) => render('en', 'machine.row', { taken, places: 1, open: 0 }).split(' · ')[0];
const d18Shape = (action) => [action.kind, action.stage, action.step ?? action.end?.why ?? action.held?.why ?? null];

// Invariant: one gate and one count for a change session of this machine on the run's ticket: `occupied` alone, whether its plan is on `origin` or not; the board's
// row counts the same places. Layer: placeFacts (through sessionNext) and boardOf. Suite: roadmap-loop.
test('upfront D-18 place: a change session of this machine on the run\'s ticket takes its place from occupied only, before and after its plan push', () => {
  const tickets = d18Tickets(['aa', 'bb']);
  const { root } = d18Project({ tickets, others: ['bb'] });
  approve(root, 'aa');
  const run = (occupied) => putRun(root, { changeSessions: true, places: 1, tickets, occupied });
  run({});
  const free = d18Next(root);
  assert.deepEqual(d18Shape(free), ['agent', 'implementation', 'implement'], `before the push, the plan of bb on origin fills the run's number and aa still gets its hand-off: ${JSON.stringify(free)}`);
  run({ bb: { at: AT } });
  const wait = d18Next(root);
  assert.deepEqual([wait.kind, wait.held?.why, wait.sessionTitle], ['held', 'place', '⏳ aa'], 'before the push, occupied holds bb: aa waits for a place');
  git(root, 'push', '-q', 'origin', 'aa');
  run({});
  assert.deepEqual(d18Shape(d18Next(root)), ['agent', 'implementation', 'implement'], 'after the push, the hand-off');
  run({ bb: { at: AT } });
  const after = d18Next(root);
  assert.deepEqual([after.kind, after.held?.why, after.sessionTitle], ['held', 'place', '⏳ aa'], 'after the push, the wait');
  assert.equal(d18Claims(root).aa.placed, true, 'the plans of aa and bb are both on origin');
  assert.equal(d18Row(root, { occupied: { aa: { at: AT } }, tickets }), d18Taken(1), 'occupied holds aa alone: one place taken of one');
});

// Invariant: a place of this machine frees with the load stages, whatever its claim on origin, and no record of an archived change holds one. Layer: sessionDecide,
// boardOf, checkCmd. Suite: roadmap-loop.
test('upfront D-18 place: a place of this machine frees when its change leaves the load stages, whatever its claim on origin, and nothing of it counts once archived', () => {
  const tickets = d18Tickets(['aa', 'cc']);
  const { root } = d18Project({ roadmap: ['[ ] aa', '[ ] cc'], tickets });
  approve(root, 'aa');
  addOpen(root, 'cc');
  git(root, 'push', '-q', 'origin', 'aa');
  assert.equal(d18Claims(root).aa.placed, true, 'the claim of aa is placed on origin');
  const delivery = endAct('aa', 'waiting-on-github', 'waiting-github', { what: 'merge' }, { stage: 'delivery', stageTitle: 'Delivery' });
  const freed = sd(delivery, { occupied: { aa: { at: AT } }, queued: { cc: { at: AT, why: 'place' } } });
  assert.deepEqual([freed.occupied, Object.keys(freed.queued)], [{}, ['cc']], 'the delivery drops the place of aa and keeps cc queued');
  assert.equal(d18Row(root, { occupied: freed.occupied, tickets, ids: ['aa', 'cc'] }), d18Taken(0), 'the board reads no place taken while the claim of aa is placed');
  putRun(root, { changeSessions: true, places: 1, turn: 'typed', ...startedIn('aa', 'cc'), occupied: freed.occupied, queued: freed.queued });
  const checked = doCheck(root);
  assert.equal(checked.code, 0, checked.stdout + checked.stderr);
  assert.deepEqual([Object.keys(stateOf(root).occupied), stateOf(root).queued], [['cc'], {}], 'the check\'s locked update gives cc the place');
  archiveOn(root, 'aa');
  putRun(root, { changeSessions: true, places: 1, turn: 'typed', ...startedIn('aa', 'cc'), occupied: { aa: { at: AT }, cc: { at: AT } }, queued: {} });
  const archived = doCheck(root);
  assert.equal(archived.code, 0, archived.stdout + archived.stderr);
  assert.deepEqual(Object.keys(stateOf(root).occupied), ['cc'], 'pruneRecords keeps nothing of the archived aa');
  assert.equal(d18Claims(root).aa, undefined, 'the claim of an archived change is not read');
});

// Invariant: the fix never loosens the gate of a change that `sessionDecide` does not hold: a change whose ticket no session claimed meets the claims on origin.
// Layer: placeFacts (through sessionNext) and boardOf. Suite: roadmap-loop. (It pins today's gate: it passes before the change.)
test('upfront D-18 place: a change of this machine whose ticket no session claimed keeps the remote-worker gate', () => {
  const tickets = d18Tickets([], ['aa', 'bb']);
  const { root, origin } = d18Project({ tickets, others: ['bb'] });
  approve(root, 'aa');
  const full = d18Next(root);
  assert.deepEqual(d18Shape(full), ['end', 'implementation', 'no-place'], JSON.stringify(full));
  assert.deepEqual([full.params.taken, full.params.places], [1, 1], 'the plan of bb on origin fills the one place');
  assert.equal(d18Row(root, { tickets }), d18Taken(1), 'bb is counted by its claim');
  git(origin, 'branch', '-q', '-D', 'bb');
  git(root, 'fetch', '-q', '--prune', 'origin');
  assert.deepEqual(d18Shape(d18Next(root)), ['session', 'implementation', 'take-place'], 'with bb gone the place is free: take-place');
});

// Invariant: the two counts stay apart (a claimed change counts `occupied`, an unclaimed one the claims on origin) and the board shows both. Layer: sessionDecide and
// boardOf. Suite: roadmap-loop. (It pins today's two counts: it passes before the change.)
test('upfront D-18 place: a claimed change does not wait for an unclaimed one, and the board\'s row then reads above the number', () => {
  const tickets = d18Tickets(['aa'], ['dd']);
  const { root } = d18Project({ tickets, others: ['dd'] });
  approve(root, 'aa');
  git(root, 'push', '-q', 'origin', 'aa');
  const taken = d18Next(root, { write: true });
  assert.deepEqual(d18Shape(taken), ['agent', 'implementation', 'implement'], JSON.stringify(taken));
  assert.deepEqual(Object.keys(stateOf(root).occupied), ['aa'], 'aa took its place by occupied');
  assert.equal(d18Row(root, { occupied: stateOf(root).occupied, tickets, ids: ['aa', 'dd'] }), render('en', 'machine.row', { taken: 2, places: 1, open: 0 }).split(' · ')[0], 'aa by occupied and dd by its claim: two of one');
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
  for (const file of ['openspec-flow.md', 'coordination-design.md']) {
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

// Invariant: a change whose hold the run file records is no waiting change a freed place wakes. Layer: decideRoadmap (pure). Suite: roadmap-loop.
test('blocked-why-held AC-5 a freed place wakes no change whose hold the run file records', () => {
  const world = (over = {}) => machinesWorld({
    lines: ['[ ] w0'], local: { w0: endAct('w0', 'blocked', 'no-place', { machine: 'mac', taken: 1, places: 1 }) }, claims: { w0: claimOf('mac', { places: 'run' }) },
    machines: [avelAnswers()], places: 1, ...over,
  });
  const wakesOf = (r) => r.actions.filter((a) => a.kind === 'wake');
  const freed = decideRoadmap(world());
  assert.deepEqual(wakesOf(freed).map((a) => a.change), ['w0']);
  const held = decideRoadmap(world({ declared: { w0: { state: 'blocked', why: 'held', params: {} } } }));
  assert.deepEqual(wakesOf(held), []);
  assert.equal(held.lines.some((l) => l.includes(render('en', 'roadmap-woken', { id: 'w0', machine: 'mac' }))), false);
});
