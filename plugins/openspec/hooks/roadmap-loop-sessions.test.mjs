// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs
// roadmap-run-preopens-sessions (design D-1 to D-13, D-15's new tests): the typed run that starts one waiting session per roadmap item, the item's turn, the run's
// turn that orders and wakes, and the run file's new fields. Every fixture builds its run files and folders in the test's temporary folder and reads no git history.
import { GATE_IDS } from './standing-answers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, realpathSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { git, doRun, jsonOf, projectWith, roadmapText, cmd, FLAGS, put as putFiles, addOpen, cleanEnvLoop, commitAll, head, agentAct } from './test-fixtures.mjs';
import { runCommand, updateRun } from './roadmap-loop.mjs';
import { OFFLINE_GH } from './merge-setup.mjs';
import { projectWithRoadmaps, skillMd, sectionOf, lkProject, lkTranscript, lkPlain, lkAssistant, lkResult, lkRun, lkTyped, lkSkillBody, lkAgentInput, stopOf, agentOf, recordOf, nothingRecorded, BRIEF, PLANNER_TYPE, LK_SESSION, lkHook, lkStopInput, lkSandbox, sd, implAct, upChange, approve, MARKER, ITEM, itemTurn, openspecFailingFor } from './roadmap-loop-fixtures.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { isRoadmapName, FlowUsageError } from './guard.mjs';
import * as RUN_FILE from './run-file.mjs';
import * as loopModule from './roadmap-loop.mjs';
import { emptyRun, readRun, runFilePath, runLockPath, endRun, localFacts } from './run-file.mjs';
import { fitTitle } from './title-fixtures.mjs';
// The names this change adds are read through the module, so a missing one fails its own test with a TypeError and not the file's whole link.
const isConducted = (run) => RUN_FILE.isConducted(run);
const orderReady = (run, facts, now) => RUN_FILE.orderReady(run, facts, now);
const wakeDue = (run, facts, now) => RUN_FILE.wakeDue(run, facts, now);
const giveTitle = (run, id, session, title, now) => RUN_FILE.giveTitle(run, id, session, title, now);
const renamesDue = (run, titleOf, now) => RUN_FILE.renamesDue(run, titleOf, now);
import * as changeLoopModule from './change-loop.mjs';
import { OUTLIVES, MESSAGES, render, modelsOf, HOOKS_DIR, runFactsOf, LoopUsageError } from './change-loop.mjs';
import { main as changeLoopMain } from './change-loop.mjs';
import { helperNextOf } from './roadmap-loop-fixtures.mjs';
import * as ROADMAP_LOOP from './roadmap-loop.mjs';

const NOW = Date.parse('2026-12-06T12:00:00.000Z');
const minutes = (n) => new Date(NOW + n * 60_000).toISOString();
const TASK = { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: minutes(-60) };
const hold = (kind, over = {}) => ({ kind, at: minutes(-20), recheckAt: null, params: {}, ...over });

const fileOf = (root, roadmap = 'default') => readRun(runFilePath(root, roadmap));
const rawOf = (root, roadmap = 'default') => { try { return readFileSync(runFilePath(root, roadmap), 'utf8'); } catch { return null; } };
const putRun = (root, object, roadmap = 'default') => {
  const file = runFilePath(root, roadmap);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof object === 'string' ? object : JSON.stringify(object));
};
const patchFile = (root, roadmap, change) => putRun(root, change(fileOf(root, roadmap)), roadmap);

// ---------------------------------------------------------------- the run file (D-1)

// Invariant (AC-1, AC-6): the run file's three new fields are read as every other field of the conductor, an entry kept only when whole. Layer: `readConductor`. Suite: this file.
test('sessions T-1 run file: emptyRun holds items, orders and wakes empty; readRun keeps an entry only when whole; an end copies no task', () => {
  const empty = emptyRun();
  assert.deepEqual([empty.items, empty.orders, empty.wakes], [{}, {}, {}]);
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, {
    items: {
      a: ITEM(),
      b: ITEM({ session: null, refused: 'cap reached' }),
      c: ITEM({ lost: minutes(-1) }),
      d: ITEM({ marker: 'ABCDEF0123456789' }),
      e: ITEM({ marker: '0123' }),
      f: 'x',
      '../g': ITEM(),
      h: ITEM({ session: 7 }),
      i: ITEM({ at: 4 }),
      j: ITEM({ refused: 4 }),
      k: ITEM({ lost: 4 }),
    },
    orders: { a: { at: minutes(-3), session: 'local_a', claimedAt: null }, b: { at: minutes(-3), session: 'local_b', claimedAt: minutes(-2) }, c: { at: 3, session: 'x', claimedAt: null }, d: { at: minutes(-3), session: 4, claimedAt: null }, '../e': { at: minutes(-3), session: 'x', claimedAt: null }, f: 'x', g: { at: minutes(-3), session: 'x', claimedAt: 4 } },
    wakes: { a: { at: minutes(-1), key: 'local_a|free@x' }, b: { at: 4, key: 'k' }, c: { at: minutes(-1), key: 4 }, '../d': { at: minutes(-1), key: 'k' }, e: 'x' },
    ended: { why: 'done', at: minutes(1), task: null },
  });
  const r = fileOf(root);
  assert.deepEqual(Object.keys(r.items), ['a', 'b', 'c'], 'items: whole entries only (a marker is 16 lowercase hex digits, session a string or null)');
  assert.deepEqual(r.items.b, { session: null, marker: MARKER, at: minutes(-5), refused: 'cap reached', lost: null });
  assert.equal(r.items.c.lost, minutes(-1));
  assert.deepEqual(Object.keys(r.orders), ['a', 'b'], 'orders: whole entries only');
  assert.deepEqual(r.orders.b, { at: minutes(-3), session: 'local_b', claimedAt: minutes(-2) });
  assert.deepEqual(r.orders.a.claimedAt, null);
  assert.deepEqual(Object.keys(r.wakes), ['a'], 'wakes: whole entries only');
  assert.deepEqual(r.ended, { why: 'done', at: minutes(1), task: null }, 'the end an earlier version wrote is kept, its task null');
  putRun(root, { ended: { why: 'done', at: minutes(1), task: 4 } });
  assert.deepEqual(fileOf(root).ended, { why: 'done', at: minutes(1), task: null }, 'whatever the task holds');
  for (const text of ['', 'not json', '[1]', 'null']) {
    putRun(root, text);
    assert.deepEqual(readRun(runFilePath(root)), emptyRun(), JSON.stringify(text));
  }
});

test('sessions T-1 OUTLIVES: items, orders and wakes outlive the session that typed the run', () => {
  for (const key of ['items', 'orders', 'wakes']) assert.ok(OUTLIVES.includes(key), key);
});

// Invariant (AC-1, AC-6, AC-7): one predicate says a run is conducted, with the end test. Layer: `isConducted`, `localFacts`, `endRun`. Suite: this file.
test('sessions T-2 isConducted: items with no end are conducted, a task beside them or not; a task alone, neither, or items whose end is set, is not', () => {
  assert.equal(isConducted({ ...emptyRun(), task: TASK }), false);
  assert.equal(isConducted({ ...emptyRun(), task: TASK, items: { a: ITEM() } }), true);
  assert.equal(isConducted({ ...emptyRun(), items: { a: ITEM() }, ended: null }), true);
  assert.equal(isConducted(emptyRun()), false);
  assert.equal(isConducted({ ...emptyRun(), items: { a: ITEM() }, ended: { why: 'done', at: minutes(1), task: null } }), false);
  assert.equal(isConducted({ ...emptyRun(), items: {}, ended: null }), false, 'items empty');
});

test('sessions T-2 isConducted: a run typed again after its end, its queued items kept and ended cleared, is conducted', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, { items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, queue: ['a', 'b'], ended: { why: 'done', at: minutes(1), task: null } });
  assert.equal(isConducted(fileOf(root)), false);
  const r = doRun(root, '1', { session: 'S1' });
  assert.equal(r.code, 0, r.stdout);
  assert.equal(isConducted(fileOf(root)), true);
});

test('sessions T-2 endRun: a conducted run ends with its end and stopping cleared and no @run line; one that is not conducted is left as it is', () => {
  const items = { ...emptyRun(), items: { a: ITEM() }, stopping: true };
  endRun(items, 'done', minutes(2));
  assert.deepEqual(items.ended, { why: 'done', at: minutes(2), task: null });
  assert.equal(items.stopping, false);
  assert.deepEqual(items.ownerWaits, {}, 'no @run line');
  assert.deepEqual(Object.keys(items.items), ['a'], 'the items stay');
  assert.equal(isConducted(items), false);
  for (const run of [emptyRun(), { ...emptyRun(), task: TASK }]) {
    const before = structuredClone(run);
    endRun(run, 'done', minutes(2));
    assert.deepEqual(run, before);
  }
  const ended = { ...emptyRun(), items: { a: ITEM() }, ended: { why: 'done', at: minutes(1) } };
  endRun(ended, 'stopped', minutes(2));
  assert.deepEqual(ended.ended, { why: 'done', at: minutes(1) }, 'an ended items run is not ended again');
});

test('sessions T-2 localFacts boarded: an items run with a boarded hold counts; the same run ended, a file with no items, and one with a task alone, are judged by isConducted', () => {
  const root = projectWith(roadmapText('[ ] a'));
  const boarded = { a: hold('boarded') };
  const facts = () => localFacts(root, emptyRun(), {});
  putRun(root, { items: { a: ITEM() }, holds: boarded });
  assert.equal(facts().boarded, true, 'an items run with a boarded hold');
  putRun(root, { items: { a: ITEM() }, holds: boarded, ended: { why: 'done', at: minutes(1), task: null } });
  assert.equal(facts().boarded, false, 'the same run ended');
  putRun(root, { holds: boarded });
  assert.equal(facts().boarded, false, 'neither task nor items');
  putRun(root, { task: TASK, holds: boarded });
  assert.equal(facts().boarded, false, 'a task alone');
  putRun(root, { items: { a: ITEM() }, holds: { a: hold('github') } });
  assert.equal(facts().boarded, false, 'an items run with no boarded hold');
});

// ---------------------------------------------------------------- the typed run and `started` (D-2, D-3, D-4)

const ROUNDS = (...rounds) => `# Roadmap\n\n${rounds.map(([title, ...lines]) => `## ${title}\n${lines.map((l) => `- ${l}`).join('\n')}\n`).join('\n')}`;
const archive = (root, id, date = '2026-11-01') => { mkdirSync(join(root, 'openspec', 'changes', 'archive', `${date}-${id}`), { recursive: true }); writeFileSync(join(root, 'openspec', 'changes', 'archive', `${date}-${id}`, 'proposal.md'), `# ${id}\n`); };
const startsOf = (r) => jsonOf(r.stdout).actions.filter((a) => a.kind === 'start-session');
const SHA4 = (id) => createHash('sha256').update(id).digest('hex').slice(0, 4);
const started = (root, body, roadmap = 'default', extra = []) => cmd(root, ['started', '--roadmap', roadmap, ...FLAGS, ...extra], { stdin: typeof body === 'string' ? body : JSON.stringify(body) });
const recorded = (root, words = '', extra = []) => cmd(root, ['run', '--recorded', ...FLAGS, ...extra], { stdin: words });
const bareOrigin = (root) => {
  const origin = tmpFolder('devkit-sessions-origin-');
  git(origin, 'init', '-q', '--bare', '-b', 'main');
  git(root, 'remote', 'add', 'origin', origin);
  git(root, 'push', '-q', 'origin', 'main');
  return origin;
};
const pushedBranch = (origin, id, machine) => {
  const other = tmpFolder('devkit-sessions-other-');
  git(other, 'clone', '-q', origin, '.');
  git(other, 'checkout', '-q', '-b', id);
  putFiles(other, { [`openspec/changes/${id}/.openspec.yaml`]: `schema: devkit\n${machine ? `x-devkit-machine: ${machine}\n` : ''}`, [`openspec/changes/${id}/requirements.md`]: '# r\n' });
  git(other, 'add', '-A');
  git(other, 'commit', '-q', '-m', `open ${id}`);
  git(other, 'push', '-q', 'origin', id);
};

// Invariant (AC-1, AC-2): a typed run starts one session per item with D-3's input, records each item with its own marker, and records no task. Layer: `runCmd`, `itemPromptOf`. Suite: this file.
test('sessions T-3 run: two pending items give two start-session actions with exactly D-3\'s fields, distinct markers and no task', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b2'));
  const r = doRun(root, '2', { session: 'S1' });
  assert.equal(r.code, 0, r.stdout);
  assert.ok(r.stdout.startsWith('devkit-roadmap: 2\n'), r.stdout);
  assert.ok(!r.stdout.includes('install-task'));
  const starts = startsOf(r);
  assert.deepEqual(starts.map((s) => [s.change, s.kind]), [['a', 'start-session'], ['b2', 'start-session']]);
  const run = fileOf(root);
  const M = changeLoopModule.thisMachine();
  assert.equal(run.task, null);
  assert.deepEqual(Object.keys(run.items), ['a', 'b2']);
  assert.notEqual(run.items.a.marker, run.items.b2.marker);
  for (const s of starts) {
    const item = run.items[s.change];
    assert.match(item.marker, /^[0-9a-f]{16}$/);
    assert.deepEqual({ ...item, marker: 'm', at: 'x' }, { session: null, marker: 'm', at: 'x', refused: null, lost: null });
    assert.deepEqual(Object.keys(s.input), ['initiation', 'title', 'name', 'prompt', 'background', 'context', 'use_worktree', 'model', 'wake_when_done']);
    assert.equal(s.input.initiation, 'user_asked');
    assert.equal(s.input.title, fitTitle(`💤 ${M} · request · ${s.change}`));
    assert.equal(s.input.name, `${s.change}-${SHA4(s.change)}`);
    assert.ok(s.input.name.length <= 24 && /^[a-z0-9-]+$/.test(s.input.name));
    assert.equal(s.input.context, 'fresh');
    assert.equal(s.input.use_worktree, false);
    assert.equal(s.input.wake_when_done, true);
    assert.equal(s.input.model, modelsOf(root, join(root, 'openspec', 'changes', s.change)).requirements.replace('[1m]', ''));
    assert.equal(s.input.background, `Started by the devkit roadmap run of default that the owner typed in session S1, for the item ${s.change}. It waits for the run's order and asks the owner nothing.`);
    assert.ok(s.input.background.length >= 80);
    const prompt = s.input.prompt.split('\n');
    assert.equal(prompt.length, 3);
    assert.equal(prompt[0], `devkit-roadmap-item: default ${s.change} ${item.marker}`);
    assert.equal(prompt[1], `This session is the session of the roadmap item ${s.change} of the devkit roadmap run; it waits for its order and asks nothing.`);
    assert.equal(prompt[2], `Run: node "${HOOKS_DIR}/roadmap-loop.mjs" item-turn --roadmap default --change ${s.change} --marker ${item.marker} --session "$CLAUDE_CODE_SESSION_ID" --lang en --load-limit 80, then do what the part "An item's session" of ${HOOKS_DIR}/../skills/devkit/SKILL.md says for its output; with no output, change nothing and end the turn.`);
  }
});

test('sessions T-3 run: the name keeps an id of 30 characters to 19, the title to 59, and any character outside a-z, 0-9 and the dash becomes a dash', () => {
  const long = 'Alpha.Beta_gamma-delta-epsilon-zeta-eta-theta-iota'; // long enough to be cut whatever this machine's name
  const root = projectWith(roadmapText(`[ ] ${long}`));
  const [s] = startsOf(doRun(root, ''));
  assert.equal(s.input.name, `${long.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 19)}-${SHA4(long)}`);
  assert.equal(s.input.name.length, 24);
  assert.equal([...s.input.title].length, 59);
  assert.ok(s.input.title.startsWith(fitTitle(`💤 ${changeLoopModule.thisMachine()} · request · `)), s.input.title);
});

test('sessions T-3 run: a named roadmap names itself in the prompt and the background', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) });
  const [s] = startsOf(doRun(root, 'alpha'));
  assert.equal(s.input.prompt.split('\n')[0], `devkit-roadmap-item: alpha a1 ${fileOf(root, 'alpha').items.a1.marker}`);
  assert.ok(s.input.background.includes('run of alpha that'));
  assert.ok(s.input.prompt.includes('item-turn --roadmap alpha --change a1 '));
});

test('sessions T-3 run: the queue, the places and the run line are as before, and a places change is said', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[x] c'));
  const r = doRun(root, '2');
  const out = jsonOf(r.stdout);
  assert.deepEqual([out.places, out.open, out.stopping, out.lines, out.ask, out.end, out.noSession], [2, [], false, [], null, null, []]);
  assert.deepEqual([fileOf(root).places, fileOf(root).queue, fileOf(root).ended, fileOf(root).stopping], [2, ['a', 'b'], null, false]);
  const again = doRun(root, '3', { session: 'S1' });
  assert.ok(again.stdout.includes('▸ '), 'the places change is said');
});

// Invariant (AC-1): an item that is ticked, archived or of another round gets no session. Layer: `runCmd`. Suite: this file.
test('sessions T-4 run: ticked, archived and other-round lines get no action', () => {
  const root = projectWith(ROUNDS(['Round 1: a', '[ ] a', '[x] ticked', '[ ] gone'], ['Round 2: b', '[ ] other']));
  archive(root, 'gone');
  const starts = startsOf(doRun(root, 'round 1'));
  assert.deepEqual(starts.map((s) => s.change), ['a']);
  assert.deepEqual(Object.keys(fileOf(root).items), ['a']);
});

// Invariant (AC-3): an item whose `after:` is not archived still gets its session (it waits for its order, which the run gives when `after:` is archived). Layer: `sessionNeed`. Suite: this file.
test('sessions T-5 run: an item whose after is not archived gets a session', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b (after: a)'));
  assert.deepEqual(startsOf(doRun(root, '')).map((s) => s.change), ['a', 'b']);
});

// Invariant (AC-9): no session is started for an item another machine holds, and nothing is recorded for it. Layer: `sessionNeed`. Suite: this file.
test('sessions T-6 run: an item placed on another machine, and one origin shows another machine claims, get no action and one unlisted line each', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] c'));
  putRun(root, { placed: { a: { machine: 'avel', at: minutes(-5) } } });
  const origin = bareOrigin(root);
  pushedBranch(origin, 'b', 'avel');
  const r = doRun(root, '3');
  const out = jsonOf(r.stdout);
  assert.deepEqual(out.actions.map((a) => a.change), ['c']);
  assert.deepEqual(out.noSession, [{ change: 'a', why: 'machine-unlisted' }, { change: 'b', why: 'machine-unlisted' }]);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unlisted', { id: 'a', machine: 'avel' })).length - 1, 1);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unlisted', { id: 'b', machine: 'avel' })).length - 1, 1);
  assert.deepEqual(Object.keys(fileOf(root).items), ['c'], 'nothing is recorded for them');
});

test('sessions T-6 run: an item with a folder here gets a session even when a placed record names another machine', () => {
  const root = projectWith(roadmapText('[ ] a'));
  mkdirSync(join(root, 'openspec', 'changes', 'a'), { recursive: true });
  writeFileSync(join(root, 'openspec', 'changes', 'a', 'proposal.md'), '# a\n');
  putRun(root, { placed: { a: { machine: 'avel', at: minutes(-5) } } });
  assert.deepEqual(startsOf(doRun(root, '')).map((s) => s.change), ['a']);
});

// Invariant (AC-7): the typed run clears its own file's task and says it once; another run's task is left. Layer: `runCmd`. Suite: this file.
test('sessions T-7 run: a task its own run file recorded is cleared and named once; another run file\'s task is left; tick is a roadmap name', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) }, { roadmap: roadmapText('[ ] d1') });
  putRun(root, { task: TASK });
  const r = doRun(root, '');
  assert.equal(fileOf(root).task, null);
  assert.equal(r.stdout.split(render('en', 'roadmap-task-left', { task: TASK.id })).length - 1, 1);
  putRun(root, { task: TASK });
  const alpha = doRun(root, 'alpha');
  assert.equal(fileOf(root).task.id, TASK.id, 'the default run file\'s task is left alone');
  assert.equal(fileOf(root, 'alpha').task, null);
  assert.ok(!alpha.stdout.includes(TASK.id), 'another run file\'s task is not named');
  assert.equal(isRoadmapName('tick'), true);
});

test('sessions T-7 run: a run file that records no task says nothing of a task', () => {
  const root = projectWith(roadmapText('[ ] a'));
  assert.ok(!doRun(root, '').stdout.includes(render('en', 'roadmap-task-left', { task: 'x' }).slice(0, 30)));
});

// Invariant (AC-6): a typed run again starts only the gaps; the live flags are the whole answer. Layer: `sessionNeed`, `runCmd`. Suite: this file.
test('sessions T-8 run again with --live: a session a --live names is kept; one no --live names, while another is named, gets a new marker', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, { items: { a: ITEM({ session: 'local_a' }), b: ITEM({ session: 'local_b', marker: 'bbbbbbbbbbbbbbbb' }) } });
  const r = doRun(root, '2', { extra: ['--live', 'local_a'] });
  assert.deepEqual(startsOf(r).map((s) => s.change), ['b']);
  const run = fileOf(root);
  assert.deepEqual(run.items.a, ITEM({ session: 'local_a' }));
  assert.notEqual(run.items.b.marker, 'bbbbbbbbbbbbbbbb');
  assert.equal(run.items.b.session, null);
});

test('sessions T-8 run again with neither flag: every recorded session counts as closed and gets a new marker', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, { items: { a: ITEM({ session: 'local_a' }), b: ITEM({ session: 'local_b', marker: 'bbbbbbbbbbbbbbbb' }) } });
  assert.deepEqual(startsOf(doRun(root, '2')).map((s) => s.change), ['a', 'b']);
  assert.notEqual(fileOf(root).items.a.marker, MARKER);
});

test('sessions T-8 run again: a refused, a lost, a never reported and a new line each get an action, even with every other session live', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] c', '[ ] d', '[ ] e'));
  putRun(root, { items: { a: ITEM({ session: null, refused: 'cap' }), b: ITEM({ lost: minutes(-1) }), c: ITEM({ session: null }), d: ITEM({ session: 'local_d' }) } });
  const r = doRun(root, '5', { extra: ['--live', 'local_a', '--live', 'local_b', '--live', 'local_d'] });
  assert.deepEqual(startsOf(r).map((s) => s.change), ['a', 'b', 'c', 'e']);
  assert.deepEqual(fileOf(root).items.d, ITEM({ session: 'local_d' }), 'the live one is kept');
  assert.equal(fileOf(root).items.b.lost, null, 'a lost item gets a new entry');
});

test('sessions T-8 run again after the run\'s end: ended is cleared, the entries of an id no longer queued are dropped, a queued item keeps its session and its order', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, {
    ended: { why: 'done', at: minutes(-1), task: null }, queue: ['a', 'b', 'gone'],
    items: { a: ITEM({ session: 'local_a' }), gone: ITEM({ session: 'local_g' }) },
    orders: { a: { at: minutes(-9), session: 'local_a', claimedAt: null }, gone: { at: minutes(-9), session: 'local_g', claimedAt: null } },
    wakes: { a: { at: minutes(-8), key: 'k' }, gone: { at: minutes(-8), key: 'k' } },
  });
  const r = doRun(root, '2', { session: 'S2', extra: ['--live', 'local_a'] });
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(root);
  assert.equal(run.ended, null);
  assert.deepEqual(Object.keys(run.items).sort(), ['a', 'b']);
  assert.deepEqual(Object.keys(run.orders), ['a']);
  assert.deepEqual(Object.keys(run.wakes), ['a']);
  assert.equal(run.items.a.session, 'local_a');
  assert.deepEqual(startsOf(r).map((s) => s.change), ['b']);
});

test('sessions T-8 run again: an ordered item whose session is replaced keeps its order', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { items: { a: ITEM({ lost: minutes(-1) }) }, orders: { a: { at: minutes(-9), session: 'local_a', claimedAt: null } } });
  doRun(root, '1');
  assert.deepEqual(fileOf(root).orders.a, { at: minutes(-9), session: 'local_a', claimedAt: null });
});

// Invariant (AC-6): a run typed when the host could not say which sessions are open keeps the recorded ones. Layer: `sessionNeed`. Suite: this file.
test('sessions T-9 run with --live-unknown: recorded sessions are kept and said once; an unrecorded id is still started', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, { items: { a: ITEM({ session: 'local_a' }) } });
  const r = doRun(root, '2', { extra: ['--live-unknown'] });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(startsOf(r).map((s) => s.change), ['b']);
  assert.equal(r.stdout.split(render('en', 'roadmap-sessions-kept')).length - 1, 1);
  assert.deepEqual(fileOf(root).items.a, ITEM({ session: 'local_a' }));
});

test('sessions T-9 run with --live-unknown: a lost or unreported entry is still started, and no kept session gives no line', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, { items: { a: ITEM({ lost: minutes(-1) }), b: ITEM({ session: null }) } });
  const r = doRun(root, '2', { extra: ['--live-unknown'] });
  assert.deepEqual(startsOf(r).map((s) => s.change), ['a', 'b']);
  assert.ok(!r.stdout.includes(render('en', 'roadmap-sessions-kept')));
});

test('sessions T-9 run: --live naming every recorded session keeps them with no kept line', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { items: { a: ITEM({ session: 'local_a' }) } });
  const r = doRun(root, '1', { extra: ['--live', 'local_a'] });
  assert.deepEqual(startsOf(r), []);
  assert.ok(!r.stdout.includes(render('en', 'roadmap-sessions-kept')));
});

test('sessions T-9 run: --live-unknown with --live is a usage error and the run file is untouched', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { items: { a: ITEM({ session: 'local_a' }) } });
  const before = rawOf(root);
  const r = doRun(root, '1', { extra: ['--live-unknown', '--live', 'local_a'] });
  assert.equal(r.code, 3, r.stdout);
  assert.equal(rawOf(root), before);
});

// Invariant (AC-1, AC-6): `started` records what the host answered and nothing it was not asked. Layer: `startedCmd`, `runCmd`. Suite: this file.
test('sessions T-10 started: records a session and a refusal, ignores an unknown id and an id already holding a session, and says both', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] c'));
  doRun(root, '3');
  const r = started(root, [{ change: 'a', session: 'local_a' }, { change: 'b', refused: 'too many open sessions' }, { change: 'zz', session: 'local_z' }]);
  assert.equal(r.code, 0, r.stdout);
  const out = jsonOf(r.stdout);
  assert.deepEqual([out.version, out.started, out.refused, out.ignored], [1, ['a'], [{ change: 'b', error: 'too many open sessions' }], ['zz']]);
  assert.ok(out.lines.includes(render('en', 'roadmap-no-session-refused', { id: 'b', error: 'too many open sessions' })));
  assert.ok(out.lines.includes(render('en', 'roadmap-sessions-under-way', { count: 1 })));
  const run = fileOf(root);
  assert.equal(run.items.a.session, 'local_a');
  assert.equal(run.items.b.refused, 'too many open sessions');
  assert.equal(run.items.b.session, null);
  assert.equal(run.items.c.session, null);
  const again = jsonOf(started(root, [{ change: 'a', session: 'local_other' }, { change: 'b', session: 'local_b' }, { change: 'c', session: 'local_c' }]).stdout);
  assert.deepEqual([again.started, again.ignored], [['c'], ['a', 'b']]);
  assert.equal(fileOf(root).items.a.session, 'local_a', 'a recorded session is not replaced');
  assert.equal(fileOf(root).items.b.session, null, 'a refused entry is not replaced either');
});

test('sessions T-10 started: a body that is no JSON array exits 3 and writes nothing', () => {
  const root = projectWith(roadmapText('[ ] a'));
  doRun(root, '1');
  const before = rawOf(root);
  for (const body of ['{"change":"a","session":"local_a"}', '"text"', '{not json', '']) {
    const r = started(root, body);
    assert.equal(r.code, 3, body);
    assert.equal(rawOf(root), before, body);
  }
});

test('sessions T-10 run: an --after is an unknown option and writes nothing', () => {
  const root = projectWith(roadmapText('[ ] a'));
  for (const extra of [['--after', 'task=installed:x'], ['--after', 'task=refused']]) {
    const r = doRun(root, '', { extra });
    assert.equal(r.code, 3, extra.join(' '));
    assert.equal(existsSync(runFilePath(root)), false);
  }
});

// Invariant (AC-7): no scheduled task is asked for. Layer: the verbs' outputs. Suite: this file.
test('sessions T-28 no output of run or started names install-task, a scheduled task or a cron', () => {
  const root = projectWith(roadmapText('[ ] a'));
  for (const r of [doRun(root, ''), started(root, [{ change: 'a', session: 'local_a' }]), doRun(root, '', { extra: ['--live', 'local_a'] })]) {
    assert.ok(!/install-task|create_scheduled_task|cronExpression|scheduled task/.test(r.stdout), r.stdout);
  }
});

// Invariant (AC-1, AC-6): `run --recorded` lists what the skill must look up and writes nothing. Layer: `runCmd`. Suite: this file.
test('sessions T-29 run --recorded: prints the recorded sessions in key order, omits a null session and a lost one, and writes nothing', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] c', '[ ] d'));
  putRun(root, { queue: ['a'], items: { d: ITEM({ session: 'local_d' }), a: ITEM({ session: 'local_a' }), b: ITEM({ session: null }), c: ITEM({ lost: minutes(-1), session: 'local_c' }) } });
  const before = rawOf(root);
  const r = recorded(root);
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(JSON.parse(r.stdout), { version: 1, recorded: [{ change: 'd', session: 'local_d' }, { change: 'a', session: 'local_a' }] });
  assert.equal(rawOf(root), before);
});

test('sessions T-29 run --recorded: the words read a named roadmap\'s run file, not the default one\'s', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) }, { roadmap: roadmapText('[ ] d1') });
  putRun(root, { items: { d1: ITEM({ session: 'local_d' }) } });
  putRun(root, { items: { a1: ITEM({ session: 'local_a' }) } }, 'alpha');
  assert.deepEqual(JSON.parse(recorded(root, 'alpha').stdout).recorded, [{ change: 'a1', session: 'local_a' }]);
  assert.deepEqual(JSON.parse(recorded(root, '').stdout).recorded, [{ change: 'd1', session: 'local_d' }]);
});

test('sessions T-29 run --recorded: with no run file none is created and the list is empty; an unknown roadmap and none say so with nothing written', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) }, { roadmap: roadmapText('[ ] d1') });
  assert.deepEqual(JSON.parse(recorded(root).stdout), { version: 1, recorded: [] });
  assert.equal(existsSync(runFilePath(root)), false);
  const unknown = recorded(root, 'nosuch');
  assert.ok(unknown.stdout.includes('nosuch'), unknown.stdout);
  assert.equal(existsSync(runFilePath(root)), false);
  const bare = projectWith(null);
  assert.equal(recorded(bare).stdout.trim(), render('en', 'roadmap-none'));
  assert.equal(existsSync(runFilePath(bare)), false);
});

test('sessions T-29 run --recorded: needs no --session, and --live or --live-unknown with it is a usage error', () => {
  const root = projectWith(roadmapText('[ ] a'));
  assert.equal(recorded(root).code, 0);
  assert.equal(recorded(root, '', ['--live', 'local_a']).code, 3);
  assert.equal(recorded(root, '', ['--live-unknown']).code, 3);
});

// ---------------------------------------------------------------- the item's turn (D-5)

const turnOf = (r) => ({ line: r.stdout.split('\n')[0], ...jsonOf(r.stdout) });
const ORDER = (over = {}) => ({ at: new Date().toISOString(), session: 'local_a', claimedAt: null, ...over });
const fresh = (session = 'other') => ({ session, at: new Date().toISOString(), heartbeat: new Date().toISOString() });
const ordered = (extra = {}, lines = ['[ ] a']) => {
  const root = projectWith(roadmapText(...lines));
  putRun(root, { queue: ['a'], items: { a: ITEM() }, orders: { a: ORDER() }, ...extra });
  return root;
};

const UNREAD = 'injected read failure';

// Invariant (AC-2): a session that is not the recorded one does nothing. Layer: `itemTurnCmd`. Suite: this file.
test('sessions T-11 item-turn: another marker, or no item, is replaced and the run file is byte-equal', () => {
  const root = ordered();
  const before = rawOf(root);
  const r = itemTurn(root, 'a', { marker: 'ffffffffffffffff' });
  assert.equal(r.code, 0, r.stdout);
  const out = turnOf(r);
  assert.deepEqual([out.line, out.wait, out.reply], ['devkit-roadmap: 1', 'replaced', render('en', 'roadmap-session-replaced', { id: 'a' })]);
  assert.equal(rawOf(root), before);
  assert.equal(turnOf(itemTurn(root, 'zz')).wait, 'replaced', 'an id the run does not record');
  assert.equal(rawOf(root), before);
});

// Invariant (AC-2): with no order the session prints the waiting line and writes nothing, creating no folder, branch or worktree. Layer: `itemTurnCmd`. Suite: this file.
test('sessions T-12 item-turn: no order gives the waiting line with the run line first, the run file byte-equal, and no folder, branch or worktree', () => {
  const root = ordered({ orders: {} });
  const before = rawOf(root);
  const branches = git(root, 'branch', '--list');
  const worktrees = git(root, 'worktree', 'list');
  const out = turnOf(itemTurn(root, 'a'));
  assert.deepEqual([out.line, out.wait, out.reply], ['devkit-roadmap: 1', 'order', render('en', 'roadmap-session-waiting', { id: 'a' })]);
  assert.equal(rawOf(root), before);
  assert.equal(existsSync(join(root, 'openspec', 'changes', 'a')), false);
  assert.equal(existsSync(join(root, '.claude', 'worktrees', 'a')), false);
  assert.equal(git(root, 'branch', '--list'), branches);
  assert.equal(git(root, 'worktree', 'list'), worktrees);
});

test('sessions T-12 item-turn: a named roadmap names itself on the run line', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) });
  putRun(root, { queue: ['a1'], items: { a1: ITEM() } }, 'alpha');
  assert.equal(turnOf(itemTurn(root, 'a1', { roadmap: 'alpha' })).line, 'devkit-roadmap: alpha 1');
});

// Invariant (AC-3, AC-4): an ordered session with nothing in its way takes the claim and the order is marked taken up. Layer: `itemTurnCmd`. Suite: this file.
test('sessions T-13 item-turn: ordered, no claim, no hold gives the claim for --session, claimedAt set and the root printed', () => {
  const root = ordered();
  const before = Date.now();
  const out = turnOf(itemTurn(root, 'a', { session: 'local_a' }));
  assert.deepEqual(Object.keys(out.claim), ['change', 'root']);
  assert.equal(out.claim.change, 'a');
  assert.equal(realpathSync(out.claim.root), realpathSync(root), 'the main checkout when the change has no folder');
  const run = fileOf(root);
  assert.equal(run.claims.a.session, 'local_a');
  assert.equal(run.claims.a.at, run.claims.a.heartbeat);
  assert.ok(Date.parse(run.claims.a.at) >= before - 1000);
  assert.equal(run.orders.a.claimedAt, run.claims.a.at);
});

test('sessions T-13 item-turn: a change with its own folder prints that checkout', () => {
  const root = ordered();
  mkdirSync(join(root, 'openspec', 'changes', 'a'), { recursive: true });
  writeFileSync(join(root, 'openspec', 'changes', 'a', 'proposal.md'), '# a\n');
  assert.equal(realpathSync(turnOf(itemTurn(root, 'a')).claim.root), realpathSync(root));
});

test('sessions T-14 item-turn: a live claim of another session is claimed and writes nothing; a live claim of this session is the claim again', () => {
  const root = ordered({ claims: { a: fresh('other') } });
  const before = rawOf(root);
  const out = turnOf(itemTurn(root, 'a'));
  assert.equal(out.wait, 'claimed');
  assert.equal(out.claim, undefined);
  assert.equal(rawOf(root), before);
  putRun(root, { queue: ['a'], items: { a: ITEM() }, orders: { a: ORDER() }, claims: { a: fresh('local_a') } });
  const again = turnOf(itemTurn(root, 'a', { session: 'local_a' }));
  assert.equal(again.claim.change, 'a');
  assert.equal(fileOf(root).claims.a.session, 'local_a');
});

test('sessions T-14 item-turn: a stale claim of another session does not hold the item', () => {
  const root = ordered({ claims: { a: { session: 'other', at: minutes(-600), heartbeat: minutes(-600) } } });
  assert.equal(turnOf(itemTurn(root, 'a')).claim.change, 'a');
  assert.equal(fileOf(root).claims.a.session, 'local_a');
});

test('sessions T-15 item-turn: a hold that is not ready gives held with the paused reply and writes nothing', () => {
  const future = new Date(Date.now() + 3_600_000).toISOString();
  const root = ordered({ holds: { a: hold('github', { recheckAt: future }) } });
  const before = rawOf(root);
  const out = turnOf(itemTurn(root, 'a'));
  assert.deepEqual([out.wait, out.hold, out.reply], ['held', 'github', render('en', 'roadmap-session-paused', { id: 'a' })]);
  assert.equal(rawOf(root), before);
  for (const kind of ['blocked', 'archived', 'boarded', 'skipped']) {
    putRun(root, { queue: ['a'], items: { a: ITEM() }, orders: { a: ORDER() }, holds: { a: hold(kind) } });
    assert.deepEqual([kind, turnOf(itemTurn(root, 'a')).wait], [kind, 'held']);
  }
});

test('sessions T-15 item-turn: a ready hold gives the claim and is deleted', () => {
  const root = ordered({ holds: { a: hold('github', { recheckAt: minutes(-600) }) } });
  assert.equal(turnOf(itemTurn(root, 'a')).claim.change, 'a');
  assert.equal(fileOf(root).holds.a, undefined);
  putRun(root, { queue: ['a'], items: { a: ITEM() }, orders: { a: ORDER() }, holds: { a: hold('delegated') } });
  assert.equal(turnOf(itemTurn(root, 'a')).claim.change, 'a');
});

test('sessions T-16 item-turn: a stopping run gives stopping and no claim; a stopping run whose live claim is this session\'s goes on', () => {
  const root = ordered({ stopping: true });
  const before = rawOf(root);
  const out = turnOf(itemTurn(root, 'a'));
  assert.deepEqual([out.wait, out.reply], ['stopping', render('en', 'roadmap-stopping')]);
  assert.equal(rawOf(root), before);
  putRun(root, { queue: ['a'], stopping: true, items: { a: ITEM() }, orders: { a: ORDER() }, claims: { a: fresh('local_a') } });
  assert.equal(turnOf(itemTurn(root, 'a')).claim.change, 'a');
});

// Invariant (AC-3): a session whose line cannot be read waits, says why and writes nothing. Layer: `itemTurnCmd`. Suite: this file.
test('sessions T-45 unreadable line: item-turn of an open line it cannot read waits, says why and writes nothing', () => {
  for (const Failure of [LoopUsageError, FlowUsageError]) {
    const root = ordered();
    addOpen(root, 'a');
    const before = rawOf(root);
    const out = turnOf(itemTurn(root, 'a', { openspec: openspecFailingFor(root, 'a', new Failure(UNREAD)) }));
    assert.deepEqual([out.wait, out.reply, out.claim], ['unreadable', render('en', 'roadmap-blocked', { id: 'a', why: 'unreadable', error: UNREAD }), undefined], Failure.name);
    assert.equal(rawOf(root), before, Failure.name);
  }
});

// Invariant (AC-3): a readable open line is claimed as before. Layer: `itemTurnCmd`. Suite: this file.
test('sessions T-45 unreadable line: item-turn of an open line it can read gives the claim', () => {
  const root = ordered();
  addOpen(root, 'a');
  assert.equal(turnOf(itemTurn(root, 'a')).claim.change, 'a');
});

// Invariant (AC-3): a session holding the item's live claim goes on with it, whatever the read says. Layer: `itemTurnCmd`. Suite: this file.
test('sessions T-45 unreadable line: item-turn of a session holding its own live claim goes on without reading the line', () => {
  const root = ordered({ claims: { a: fresh('local_a') } });
  addOpen(root, 'a');
  assert.equal(turnOf(itemTurn(root, 'a', { openspec: openspecFailingFor(root, 'a', new LoopUsageError(UNREAD)) })).claim.change, 'a');
});

// Invariant (AC-3): a change that is not open yet is never read. Layer: `itemTurnCmd`. Suite: this file.
test('sessions T-45 unreadable line: item-turn of a line whose change is not open gives the claim without reading it', () => {
  const root = ordered();
  assert.equal(turnOf(itemTurn(root, 'a', { openspec: openspecFailingFor(root, 'a', new LoopUsageError(UNREAD)) })).claim.change, 'a');
});

// ---------------------------------------------------------------- orderReady and wakeDue (D-8, D-9)

const runWith = (over = {}) => ({ ...emptyRun(), queue: ['a'], items: { a: ITEM() }, ...over });
const factsWith = (over = {}) => ({ archived: new Set(), open: new Set(), load: 10, limit: 80, heldPlaces: 0, escalationsAnswered: new Set(), train: null, trainOwnerWait: false, boarded: false, waiting: new Set(), trainFirst: false, ...over });
const READY = (run = runWith(), facts = factsWith()) => orderReady(run, facts, NOW);
const LIVE = { session: 's1', at: minutes(-5), heartbeat: minutes(-1) };

// Invariant (AC-3): one test per condition of D-8, each with its negative. Layer: `orderReady`. Suite: this file.
test('sessions T-17 orderReady: the baseline orders the one ready item', () => {
  assert.deepEqual(READY(), ['a']);
});

test('sessions T-17 orderReady condition 1: the train first gives no order', () => {
  assert.deepEqual(READY(runWith(), factsWith({ trainFirst: true })), []);
  assert.deepEqual(READY(runWith(), factsWith({ trainFirst: false })), ['a']);
});

test('sessions T-17 orderReady condition 2: a stopping run gives no order', () => {
  assert.deepEqual(READY(runWith({ stopping: true })), []);
});

test('sessions T-17 orderReady condition 3: an item that is not queued, or is archived, gets none', () => {
  assert.deepEqual(READY(runWith({ queue: [] })), []);
  assert.deepEqual(READY(runWith(), factsWith({ archived: new Set(['a']) })), []);
});

test('sessions T-17 orderReady condition 3: an archived, skipped, blocked or boarded hold is never ready, a ready delegated hold is', () => {
  for (const kind of ['archived', 'skipped', 'blocked', 'boarded']) assert.deepEqual([kind, READY(runWith({ holds: { a: hold(kind) } }))], [kind, []]);
  assert.deepEqual(READY(runWith({ holds: { a: hold('delegated') } })), ['a']);
});

test('sessions T-17 orderReady condition 3: a due github hold is ready, one not due is not', () => {
  assert.deepEqual(READY(runWith({ holds: { a: hold('github', { recheckAt: minutes(-1) }) } })), ['a']);
  assert.deepEqual(READY(runWith({ holds: { a: hold('github', { recheckAt: minutes(30) }) } })), []);
});

test('sessions T-17 orderReady condition 3: a place hold is ready only while heldPlaces is below the places', () => {
  const held = runWith({ holds: { a: hold('place') }, places: 2 });
  assert.deepEqual(READY(held, factsWith({ heldPlaces: 2 })), []);
  assert.deepEqual(READY(held, factsWith({ heldPlaces: 1 })), ['a']);
});

test('sessions T-17 orderReady condition 3: an item that holds a live claim gets none', () => {
  assert.deepEqual(READY(runWith({ claims: { a: { ...LIVE, heartbeat: new Date(NOW - 60_000).toISOString() } }, places: 2 })), []);
});

test('sessions T-17 orderReady condition 4: an item with no session, or a lost one, gets none', () => {
  assert.deepEqual(READY(runWith({ items: { a: ITEM({ session: null }) } })), []);
  assert.deepEqual(READY(runWith({ items: { a: ITEM({ lost: minutes(-1) }) } })), []);
  assert.deepEqual(READY(runWith({ items: {} })), []);
});

test('sessions T-17 orderReady condition 5: an item ordered already gets no second order', () => {
  assert.deepEqual(READY(runWith({ orders: { a: { at: minutes(-1), session: 'local_a', claimedAt: null } } })), []);
  assert.deepEqual(READY(runWith({ orders: { a: { at: minutes(-1), session: 'local_a', claimedAt: minutes(-1) } } })), []);
});

test('sessions T-17 orderReady condition 6: an item whose after is not archived gets none', () => {
  assert.deepEqual(READY(runWith(), factsWith({ waiting: new Set(['a']) })), []);
});

test('sessions T-17 orderReady condition 7: a load at the limit gives no order, below it does, and start anyway does at any load', () => {
  assert.deepEqual(READY(runWith(), factsWith({ load: 80 })), []);
  assert.deepEqual(READY(runWith(), factsWith({ load: 79 })), ['a']);
  assert.deepEqual(READY(runWith({ anyway: ['a'] }), factsWith({ load: 200 })), ['a']);
});

test('sessions T-17 orderReady condition 8: a live claim fills the place, a second place frees it', () => {
  const claims = { b: { ...LIVE, heartbeat: new Date(NOW - 60_000).toISOString() } };
  assert.deepEqual(READY(runWith({ queue: ['a', 'b'], claims, places: 1 })), []);
  assert.deepEqual(READY(runWith({ queue: ['a', 'b'], claims, places: 2 })), ['a']);
});

test('sessions T-17 orderReady condition 8: a pending order fills the place, a stale pending order frees it', () => {
  const orders = (at) => ({ b: { at, session: 'local_b', claimedAt: null } });
  const base = { queue: ['a', 'b'], items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, places: 1 };
  assert.deepEqual(READY(runWith({ ...base, orders: orders(new Date(NOW - 60_000).toISOString()) })), []);
  assert.deepEqual(READY(runWith({ ...base, orders: orders(new Date(NOW - 3 * 3_600_000).toISOString()) })), ['a']);
  assert.deepEqual(READY(runWith({ ...base, orders: { b: { at: new Date(NOW - 60_000).toISOString(), session: 'local_b', claimedAt: minutes(-1) } } })), ['a'], 'an order taken up is a claim or nothing');
});

test('sessions T-17 orderReady condition 8: an occupied place with no live claim fills no place; a claimed change that is also occupied fills one', () => {
  assert.deepEqual(READY(runWith({ queue: ['a', 'b'], occupied: { b: { at: minutes(-1) } }, places: 1 })), ['a']);
  const claims = { b: { ...LIVE, heartbeat: new Date(NOW - 60_000).toISOString() } };
  assert.deepEqual(READY(runWith({ queue: ['a', 'b'], claims, occupied: { b: { at: minutes(-1) } }, places: 2 })), ['a'], 'counted once');
});

test('sessions T-17 orderReady condition 8: an order whose id holds a live claim counts once, and two ready items with one place give one order', () => {
  const claims = { b: { ...LIVE, heartbeat: new Date(NOW - 60_000).toISOString() } };
  const orders = { b: { at: new Date(NOW - 60_000).toISOString(), session: 'local_b', claimedAt: null } };
  assert.deepEqual(READY(runWith({ queue: ['a', 'b'], claims, orders, places: 2, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) } })), ['a']);
  assert.deepEqual(READY(runWith({ queue: ['a', 'b'], items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, places: 1 })), ['a']);
  assert.deepEqual(READY(runWith({ queue: ['a', 'b'], items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, places: 2 })), ['a', 'b']);
});

// Invariant (AC-5): one test per condition of D-9, each with its negative. Layer: `wakeDue`. Suite: this file.
const WOKEN = (run, facts = factsWith()) => wakeDue(run, facts, NOW);
const ordRun = (over = {}) => runWith({ orders: { a: { at: minutes(-30), session: 'local_a', claimedAt: minutes(-20) } }, ...over });

test('sessions T-18 wakeDue: an ordered item with no hold and no wake is woken with the free key', () => {
  assert.deepEqual(WOKEN(ordRun()), [{ id: 'a', key: `local_a|free@${minutes(-20)}` }]);
});

test('sessions T-18 wakeDue: an item with no order is not woken', () => {
  assert.deepEqual(WOKEN(runWith()), []);
});

test('sessions T-18 wakeDue: an item that holds a live claim is not woken', () => {
  assert.deepEqual(WOKEN(ordRun({ claims: { a: { ...LIVE, heartbeat: new Date(NOW - 60_000).toISOString() } } })), []);
});

test('sessions T-18 wakeDue: a hold that is not ready does not wake; a ready hold does, with its own key', () => {
  assert.deepEqual(WOKEN(ordRun({ holds: { a: hold('github', { recheckAt: minutes(30) }) } })), []);
  const ready = hold('github', { recheckAt: minutes(-1) });
  assert.deepEqual(WOKEN(ordRun({ holds: { a: ready } })), [{ id: 'a', key: `local_a|github@${ready.at}` }]);
  assert.deepEqual(WOKEN(ordRun({ holds: { a: hold('blocked') } })), []);
});

test('sessions T-18 wakeDue: the same key twice wakes once, a new key wakes again', () => {
  const key = `local_a|free@${minutes(-20)}`;
  assert.deepEqual(WOKEN(ordRun({ wakes: { a: { at: minutes(-10), key } } })), []);
  assert.deepEqual(WOKEN(ordRun({ wakes: { a: { at: minutes(-10), key: 'other' } } })), [{ id: 'a', key }]);
});

test('sessions T-18 wakeDue: an order not yet taken up is the message of its own turn, unless it went to an earlier session', () => {
  assert.deepEqual(WOKEN(runWith({ orders: { a: { at: minutes(-1), session: 'local_a', claimedAt: null } } })), []);
  assert.deepEqual(WOKEN(runWith({ orders: { a: { at: minutes(-1), session: 'local_old', claimedAt: null } } })), [{ id: 'a', key: 'local_a|free@null' }]);
});

test('sessions T-18 wakeDue: an archived item, a lost session and an item with no session are not woken', () => {
  assert.deepEqual(WOKEN(ordRun(), factsWith({ archived: new Set(['a']) })), []);
  assert.deepEqual(WOKEN(ordRun({ items: { a: ITEM({ lost: minutes(-1) }) } })), []);
  assert.deepEqual(WOKEN(ordRun({ items: { a: ITEM({ session: null }) } })), []);
});

// The wake-up bound. `BOUND` is a literal, not the module's constant, so these tests fail for the behaviour and not for a missing export.
const BOUND = 30 * 60_000;

// Invariant (AC-2): under 30 minutes a recorded wake-up is not repeated for the same state. Layer: `wakeDue`. Suite: this file.
test('sessions T-43 wake bound: wakeDue gives nothing for the same key under 30 minutes old', () => {
  const key = `local_a|free@${minutes(-20)}`;
  for (const at of [new Date(NOW - BOUND + 1000).toISOString(), minutes(-1)]) assert.deepEqual(WOKEN(ordRun({ wakes: { a: { at, key } } })), [], at);
});

// Invariant (AC-1): at and past 30 minutes the same state is woken again. Layer: `wakeDue`. Suite: this file.
test('sessions T-43 wake bound: wakeDue gives the same key again at 30 minutes old and after', () => {
  const key = `local_a|free@${minutes(-20)}`;
  for (const at of [new Date(NOW - BOUND).toISOString(), minutes(-90)]) assert.deepEqual(WOKEN(ordRun({ wakes: { a: { at, key } } })), [{ id: 'a', key }], at);
});

// Invariant (AC-1): a record whose time cannot be read counts as past the bound. Layer: `wakeDue`. Suite: this file.
test('sessions T-43 wake bound: wakeDue counts a recorded time that does not parse as past the bound', () => {
  const key = `local_a|free@${minutes(-20)}`;
  for (const at of ['not-a-time', '']) assert.deepEqual(WOKEN(ordRun({ wakes: { a: { at, key } } })), [{ id: 'a', key }], JSON.stringify(at));
});

// Invariant (AC-3): a changed state wakes at once, whatever the record's age. Layer: `wakeDue`. Suite: this file.
test('sessions T-43 wake bound: wakeDue gives a new key at once, from a fresh record or an old one', () => {
  const key = `local_a|free@${minutes(-20)}`;
  for (const at of [minutes(-1), minutes(-90)]) assert.deepEqual(WOKEN(ordRun({ wakes: { a: { at, key: 'other' } } })), [{ id: 'a', key }], at);
});

// Invariant (AC-4): an item no longer due is never woken again. Layer: `wakeDue`. Suite: this file.
test('sessions T-43 wake bound: wakeDue gives no wake to an item no longer due, however old or unreadable its record', () => {
  const free = `local_a|free@${minutes(-20)}`;
  const github = hold('github', { recheckAt: minutes(30) });
  const blocked = hold('blocked');
  const variants = [
    ['a live claim', { claims: { a: { session: 'other', at: minutes(-1), heartbeat: minutes(-1) } } }],
    ['a github hold not due', { holds: { a: github } }, `local_a|github@${github.at}`],
    ['a blocked hold', { holds: { a: blocked } }, `local_a|blocked@${blocked.at}`],
    ['no order', { orders: {} }],
    ['a lost session', { items: { a: ITEM({ lost: minutes(-1) }) } }],
    ['no session', { items: { a: ITEM({ session: null }) } }],
    ['archived', {}, free, factsWith({ archived: new Set(['a']) })],
    ['no longer queued', { queue: [] }],
  ];
  for (const [name, over, key = free, facts = factsWith()] of variants) {
    for (const at of [minutes(-90), 'not-a-time']) assert.deepEqual(WOKEN(ordRun({ ...over, wakes: { a: { at, key } } }), facts), [], `${name}, at ${at}`);
  }
});

// Invariant (AC-1): the bound is 30 minutes. Layer: `run-file.mjs`. Suite: this file.
test('sessions T-43 wake bound: WAKE_REDO_MS is thirty minutes', () => {
  assert.equal(RUN_FILE.WAKE_REDO_MS, 30 * 60_000);
});

// The order given again (AC-1): an order no session took up is given again once it is `BOUND` old. `UNTAKEN` is that order of `a`.
const UNTAKEN = (at, over = {}) => ({ a: { at, session: 'local_a', claimedAt: null, ...over } });

// Invariant (AC-1): under 30 minutes an order is not given again. Layer: `orderReady`. Suite: this file.
test('sessions T-44 order redo: orderReady gives no order again under 30 minutes', () => {
  for (const at of [new Date(NOW - BOUND + 1000).toISOString(), minutes(-1)]) assert.deepEqual(READY(runWith({ orders: UNTAKEN(at) })), [], at);
});

// Invariant (AC-1): at and past 30 minutes an unclaimed order to the current session is given again. Layer: `orderReady`. Suite: this file.
test('sessions T-44 order redo: orderReady gives the unclaimed order to the current session again at 30 minutes and after', () => {
  for (const at of [new Date(NOW - BOUND).toISOString(), minutes(-90)]) assert.deepEqual(READY(runWith({ orders: UNTAKEN(at) })), ['a'], at);
});

// Invariant (AC-1): an order time that cannot be read counts as past the bound. Layer: `orderReady`. Suite: this file.
test('sessions T-44 order redo: orderReady counts an order time that does not parse as past the bound', () => {
  for (const at of ['not-a-time', '']) assert.deepEqual(READY(runWith({ orders: UNTAKEN(at) })), ['a'], JSON.stringify(at));
});

// Invariant (AC-1): an order a session took up is never given again. Layer: `orderReady`. Suite: this file.
test('sessions T-44 order redo: orderReady gives no order again once a session took it up', () => {
  assert.deepEqual(READY(runWith({ orders: UNTAKEN(minutes(-90), { claimedAt: minutes(-80) }) })), []);
});

// Invariant (AC-1): an order to an earlier session is not given again; `wakeDue` wakes that item. Layer: `orderReady`, `wakeDue`. Suite: this file.
test('sessions T-44 order redo: orderReady gives no order again to an item whose order went to an earlier session, which wakeDue still wakes', () => {
  const run = runWith({ orders: UNTAKEN(minutes(-90), { session: 'local_old' }) });
  assert.deepEqual(READY(run), []);
  assert.deepEqual(WOKEN(run), [{ id: 'a', key: 'local_a|free@null' }]);
});

// Invariant (AC-1): the order given again does not take a place from itself; every other pending order still does. Layer: `orderReady`. Suite: this file.
test('sessions T-44 order redo: the order\'s own entry takes no place from it, another pending order does', () => {
  const items = { a: ITEM(), b: ITEM({ session: 'local_b' }) };
  const late = minutes(-40);
  const b = (at) => ({ b: { at, session: 'local_b', claimedAt: null } });
  assert.deepEqual(READY(runWith({ places: 1, orders: UNTAKEN(late) })), ['a'], 'its own entry alone, one place');
  const two = (places, atOfB) => READY(runWith({ queue: ['a', 'b'], items, places, orders: { ...UNTAKEN(late), ...b(atOfB) } }));
  assert.deepEqual(two(1, minutes(-1)), [], 'b\'s pending order fills the one place');
  assert.deepEqual(two(2, minutes(-1)), ['a'], 'a second place');
  assert.deepEqual(two(2, late), ['a', 'b'], 'each entry is left out of its own count only');
});

// Invariant (AC-1): the order given again meets every condition of a first order. Layer: `orderReady`. Suite: this file.
test('sessions T-44 order redo: an order given again meets every condition of a first order', () => {
  const variants = [
    ['load at the limit', {}, { load: 80, limit: 80 }],
    ['waiting', {}, { waiting: new Set(['a']) }],
    ['a github hold not due', { holds: { a: hold('github', { recheckAt: minutes(30) }) } }],
    ['a blocked hold', { holds: { a: hold('blocked') } }],
    ['stopping', { stopping: true }],
    ['the train first', {}, { trainFirst: true }],
    ['archived', {}, { archived: new Set(['a']) }],
    ['a live claim', { claims: { a: LIVE } }],
    ['a lost session', { items: { a: ITEM({ lost: minutes(-1) }) } }],
  ];
  for (const [name, over, facts = {}] of variants) assert.deepEqual(READY(runWith({ orders: UNTAKEN(minutes(-40)), ...over }), factsWith(facts)), [], name);
  assert.deepEqual(READY(runWith({ orders: UNTAKEN(minutes(-40)), anyway: ['a'] }), factsWith({ load: 200 })), ['a'], 'start anyway');
});

// Invariant (AC-2): a line that cannot be read gets no order and takes no place. Layer: `orderReady`. Suite: this file.
test('sessions T-45 unreadable line: orderReady leaves an id its read gives an error for, takes no place for it and orders the next', () => {
  const run = runWith({ queue: ['x', 'a'], places: 1, items: { x: ITEM({ session: 'local_x' }), a: ITEM() } });
  assert.deepEqual(READY(run, factsWith({ readError: (id) => (id === 'x' ? UNREAD : undefined) })), ['a']);
  assert.deepEqual(READY(run, factsWith({ readError: () => undefined })), ['x']);
});

// Invariant (AC-2): only a candidate that passed every other check is read. Layer: `orderReady`. Suite: this file.
test('sessions T-45 unreadable line: orderReady reads only a pending order for the place count and an id that passed every other check', () => {
  const read = [];
  const readError = (id) => { read.push(id); return undefined; };
  assert.deepEqual(READY(runWith(), factsWith({ readError })), ['a']);
  assert.deepEqual(read, ['a'], 'the ready item is read once');
  const variants = [
    ['archived', {}, { archived: new Set(['a']) }],
    ['a hold not ready', { holds: { a: hold('github', { recheckAt: minutes(30) }) } }],
    ['no session', { items: { a: ITEM({ session: null }) } }],
    ['held by the load', {}, { load: 80, limit: 80 }],
    ['the place is full', { places: 1, claims: { b: LIVE } }],
  ];
  for (const [name, over, facts = {}] of variants) {
    read.length = 0;
    assert.deepEqual(READY(runWith(over), factsWith({ ...facts, readError })), [], name);
    assert.deepEqual(read, [], name);
  }
  read.length = 0;
  assert.deepEqual(READY(runWith({ orders: UNTAKEN(minutes(-1)) }), factsWith({ readError })), []);
  assert.deepEqual(read, ['a'], 'a pending order is read for the place count, and not again as a candidate');
});

// Invariant (AC-2): a line that cannot be read gets no wake-up, and only a due wake reads. Layer: `wakeDue`. Suite: this file.
test('sessions T-45 unreadable line: wakeDue gives no wake to an id its read gives an error for, and reads only an id whose wake is due', () => {
  const key = `local_a|free@${minutes(-20)}`;
  assert.deepEqual(WOKEN(ordRun(), factsWith({ readError: () => UNREAD })), []);
  assert.deepEqual(WOKEN(ordRun(), factsWith({ readError: () => undefined })), [{ id: 'a', key }]);
  const read = [];
  assert.deepEqual(WOKEN(ordRun({ wakes: { a: { at: minutes(-1), key } } }), factsWith({ readError: (id) => { read.push(id); return undefined; } })), []);
  assert.deepEqual(read, []);
});

// ---------------------------------------------------------------- conduct, lost and the shared sweep (D-6, D-7)

const conduct = (root, { session = 'S1', roadmap = 'default', load, openspec } = {}) => cmd(root, ['conduct', '--roadmap', roadmap, '--session', session, ...FLAGS], { load, openspec });
const conducted = (r) => ({ line: r.stdout.split('\n')[0], ...jsonOf(r.stdout) });
const sessionOf = (id) => `local_${id}`;
// A project whose roadmap holds `lines` and whose default run file is an items run with one recorded session per id.
function itemsRoot(ids, over = {}, { roadmap = null } = {}) {
  const root = projectWith(roadmap ?? roadmapText(...ids.map((id) => `[ ] ${id}`)));
  putRun(root, { queue: ids, places: 2, items: Object.fromEntries(ids.map((id) => [id, ITEM({ session: sessionOf(id) })])), ...over });
  return root;
}
const messageOf = (id, { roadmap = 'default', marker = MARKER, lang = 'en', limit = 80 } = {}) => `The devkit roadmap run has news for ${id}: read your files again with your item turn.\nRun: node "${HOOKS_DIR}/roadmap-loop.mjs" item-turn --roadmap ${roadmap} --change ${id} --marker ${marker} --session "$CLAUDE_CODE_SESSION_ID" --lang ${lang} --load-limit ${limit}, then do what the part "An item's session" of ${HOOKS_DIR}/../skills/devkit/SKILL.md says for its output.`;

// Invariant (AC-3, AC-5): the order is recorded before it is printed, says only "read your files", and is given once. Layer: `conductCmd`, `itemMessageOf`. Suite: this file.
test('sessions T-19 conduct: a ready item is ordered once, the order recorded with the message D-7 states, and a second call gives none', () => {
  const root = itemsRoot(['a']);
  const r = conducted(conduct(root));
  assert.equal(r.line, 'devkit-roadmap: 2');
  assert.deepEqual(r.actions, [{ kind: 'order', change: 'a', to: 'local_a', message: messageOf('a'), summary: 'devkit: a may go on' }]);
  assert.deepEqual([r.version, r.lines, r.end], [1, [], null]);
  assert.match(r.actions[0].message.split('\n')[0], /^The devkit roadmap run has news for a: /);
  const order = fileOf(root).orders.a;
  assert.deepEqual([order.session, order.claimedAt, typeof order.at], ['local_a', null, 'string']);
  assert.deepEqual(conducted(conduct(root)).actions, [], 'a second call gives no order');
});

test('sessions T-19 conduct: two ready items with two places are ordered in queue order, with one place only the first', () => {
  const two = itemsRoot(['a', 'b']);
  assert.deepEqual(conducted(conduct(two)).actions.map((a) => a.change), ['a', 'b']);
  const one = itemsRoot(['a', 'b'], { places: 1 });
  assert.deepEqual(conducted(conduct(one)).actions.map((a) => a.change), ['a']);
});

test('sessions T-19 conduct: a ready item with the load at the limit gets no order and one held line naming the load and the limit', () => {
  const root = itemsRoot(['a']);
  const before = rawOf(root);
  const r = conducted(conduct(root, { load: 80 }));
  assert.deepEqual(r.actions, []);
  assert.deepEqual(r.lines, [`▸ ${render('en', 'roadmap-held-unordered', { id: 'a', load: 80, limit: 80 })}`]);
  assert.deepEqual(fileOf(root).orders, {}, 'orders unchanged');
  assert.equal(rawOf(root), before, 'the run file is untouched');
});

// Invariant (load-and-machines-stale-texts AC-2): an item not yet ordered, which start anyway never reaches, is held with no offer of it. Layer: `roadmap-loop.mjs#conductCmd`. Suite: this file.
test('load-and-machines-stale-texts AC-2 conduct: a ready item not yet ordered with the load above the limit gets one roadmap-held-unordered line, with no offer to start anyway, in en and pt-BR', () => {
  for (const lang of ['en', 'pt-BR']) {
    const root = itemsRoot(['a']);
    const r = conducted(lang === 'en'
      ? conduct(root, { load: 95 })
      : cmd(root, ['conduct', '--roadmap', 'default', '--session', 'S1', '--lang', 'pt-BR', '--load-limit', '80'], { load: 95 }));
    assert.deepEqual(r.actions, [], lang);
    const line = `▸ ${render(lang, 'roadmap-held-unordered', { id: 'a', load: 95, limit: 80 })}`;
    assert.deepEqual(r.lines, [line], lang);
    for (const part of ['a', '95%', '80%']) assert.ok(line.includes(part), `${lang} names ${part}`);
    assert.doesNotMatch(line, /start anyway/i, lang);
    assert.doesNotMatch(line, /mesmo assim/i, lang);
  }
});

test('sessions T-19 conduct: load below the limit gives the order and no line', () => {
  const r = conducted(conduct(itemsRoot(['a']), { load: 79 }));
  assert.deepEqual([r.actions.length, r.lines], [1, []]);
});

test('sessions T-19 conduct: an item in the start-anyway list is ordered at any load, with no line', () => {
  const r = conducted(conduct(itemsRoot(['a'], { anyway: ['a'] }), { load: 200 }));
  assert.deepEqual([r.actions.length, r.lines], [1, []]);
});

test('sessions T-19 conduct: a loaded item whose after is not archived gets no order and no line', () => {
  const root = itemsRoot(['a', 'b'], {}, { roadmap: roadmapText('[ ] a', '[ ] b (after: a)') });
  patchFile(root, 'default', (run) => ({ ...run, items: { b: run.items.b }, queue: ['a', 'b'] }));
  const r = conducted(conduct(root, { load: 95 }));
  assert.deepEqual(r.actions, []);
  assert.deepEqual(r.lines, []);
});

// Invariant (AC-3, AC-5): the train is claimed first, for the run's session, only while it is free. Layer: `conductCmd`. Suite: this file.
test('sessions T-20 conduct: a boarded change gives the train claim for --session in the default run file, one train action and no order', () => {
  const root = itemsRoot(['a', 'b'], { holds: { a: hold('boarded') } });
  const r = conducted(conduct(root, { session: 'RUN1' }));
  assert.deepEqual(r.actions.map((a) => a.kind), ['train']);
  const train = fileOf(root).train;
  assert.equal(train.claim.session, 'RUN1');
  assert.equal(train.hold, null);
  assert.deepEqual(fileOf(root).orders, {}, 'the train first: no order in that call');
});

test('sessions T-20 conduct: a boarded change while another session holds a live train claim gives no train claim and no train action, and a ready item is still ordered', () => {
  const claim = fresh('other');
  const root = itemsRoot(['a', 'b'], { holds: { a: hold('boarded') }, train: { claim, hold: null } });
  const trainBefore = JSON.stringify(fileOf(root).train);
  const r = conducted(conduct(root, { session: 'RUN1' }));
  assert.deepEqual(r.actions.map((a) => [a.kind, a.change]), [['order', 'b']]);
  assert.equal(JSON.stringify(fileOf(root).train), trainBefore);
});

// Invariant: a delegated hold is handed by `conduct` once, again only after a `conduct` that took the train's claim, and the item's claim drops it. Layer: `conductCmd`, `itemTurnCmd`.
// Suite: this file.
test('tick-leftover-code-removal delegated: conduct hands a delegated hold once, again after it claims the train, and item-turn claims the change and drops the hold', () => {
  const delegated = hold('delegated', { params: { gate: 'plan', quote: 'ok', line: 'k', who: 'owner' } });
  const root = itemsRoot(['a', 'b'], { holds: { a: delegated }, orders: { a: ORDER() } });
  const handed = () => conducted(conduct(root, { session: 'RUN1' })).actions.filter((a) => a.kind === 'record-delegated').map((a) => a.change);
  assert.deepEqual(handed(), ['a'], 'unrecorded: handed');
  assert.deepEqual(handed(), [], 'not handed again');
  const standing = JSON.parse(rawOf(root));
  putRun(root, { ...standing, holds: { ...standing.holds, b: hold('boarded') } });
  const claiming = conducted(conduct(root, { session: 'RUN1' }));
  assert.deepEqual(claiming.actions.map((a) => a.kind).filter((k) => k === 'train' || k === 'record-delegated'), ['train'], 'this call takes the train claim');
  assert.deepEqual(handed(), ['a'], 'handed again after the train claim');
  assert.equal(turnOf(itemTurn(root, 'a')).claim?.change, 'a');
  assert.deepEqual([fileOf(root).holds.a, fileOf(root).claims.a.session], [undefined, 'local_a']);
});

test('sessions T-20 conduct: with no boarded change there is no train action', () => {
  assert.deepEqual(conducted(conduct(itemsRoot(['a']))).actions.map((a) => a.kind), ['order']);
});

// Invariant (AC-5): a delegated gate is recorded by the run's session, once per claim. Layer: `sweepAndDelegate`. Suite: this file.
test('sessions T-21 conduct: a delegated hold gives the record-delegated action and the handedAt mark, once', () => {
  const delegated = hold('delegated', { params: { gate: 'plan', quote: 'ok', line: 'k', who: 'owner' } });
  const root = itemsRoot(['a'], { holds: { a: delegated } });
  const r = conducted(conduct(root));
  assert.deepEqual(r.actions, [{ kind: 'record-delegated', change: 'a', gate: 'plan', quote: 'ok', line: 'k', who: 'owner' }]);
  assert.ok(typeof fileOf(root).holds.a.params.handedAt === 'string');
  const again = conducted(conduct(root));
  assert.ok(!again.actions.some((a) => a.kind === 'record-delegated'), 'handed once');
});

// Invariant (AC-3): the run ends when every item is archived or when a stop has nothing left to wait for. Layer: `conductCmd`, `runCmd`, `endRun`. Suite: this file.
test('sessions T-22 conduct: every item archived ends the run done with no task, no @run line, and the run is no longer conducted', () => {
  const root = itemsRoot(['a', 'b']);
  archive(root, 'a');
  archive(root, 'b');
  const r = conducted(conduct(root));
  assert.deepEqual(r.end, { why: 'done', reply: render('en', 'roadmap-ended-done') });
  const run = fileOf(root);
  assert.deepEqual([run.ended.why, run.ended.task, run.ownerWaits['@run']], ['done', null, undefined]);
  assert.equal(isConducted(run), false);
  assert.deepEqual(r.actions, []);
});

test('sessions T-22 conduct: stopping with no live claim ends the run stopped; with a live claim it does not end', () => {
  const root = itemsRoot(['a'], { stopping: true });
  const r = conducted(conduct(root));
  assert.deepEqual(r.end, { why: 'stopped', reply: render('en', 'roadmap-ended-stopped') });
  assert.equal(fileOf(root).ended.why, 'stopped');
  const busy = itemsRoot(['a'], { stopping: true, claims: { a: fresh('local_a') } });
  assert.equal(conducted(conduct(busy)).end, null);
  assert.equal(fileOf(busy).ended, null);
});

test('sessions T-22 run stop: an items run with no live claim ends stopped with task null and no task line; an ended items run goes to the legacy stop', () => {
  const root = itemsRoot(['a']);
  const r = doRun(root, 'stop');
  assert.equal(r.code, 0, r.stdout);
  const out = jsonOf(r.stdout);
  assert.deepEqual([out.end.why, out.end.reply], ['stopped', render('en', 'roadmap-ended-stopped')]);
  assert.deepEqual([fileOf(root).ended.why, fileOf(root).ended.task], ['stopped', null]);
  const again = doRun(root, 'stop');
  assert.equal(again.code, 0, again.stdout);
  assert.equal(fileOf(root).stopping, true, 'an ended items run is stopped the legacy way: stopping is set');
  assert.equal(fileOf(root).ended.why, 'stopped', 'and its end is left as it was');
  assert.ok(again.stdout.includes(render('en', 'roadmap-stopping')));
});

test('sessions T-22 run stop: an items run with a live claim stays stopping and says so', () => {
  const root = itemsRoot(['a'], { claims: { a: fresh('local_a') } });
  const r = doRun(root, 'stop');
  assert.equal(jsonOf(r.stdout).end, null);
  assert.equal(fileOf(root).stopping, true);
  assert.equal(fileOf(root).ended, null);
});

// Invariant (AC-3): the sweep of `conduct` marks, renews and drops the holds and claims. Layer: `sweepAndDelegate`. Suite: this file.
test('sessions T-23 conduct: an archived change gets the archived hold, a stale claim is deleted, a due github hold of a change that does not wait is dropped', () => {
  const root = itemsRoot(['a', 'b', 'c']);
  archive(root, 'a');
  addOpen(root, 'b');
  patchFile(root, 'default', (run) => ({ ...run, holds: { b: hold('github', { recheckAt: minutes(-600) }) }, claims: { c: { session: 'old', at: minutes(-900), heartbeat: minutes(-900) } } }));
  conduct(root);
  const run = fileOf(root);
  assert.equal(run.holds.a.kind, 'archived');
  assert.equal(run.holds.b, undefined);
  assert.equal(run.claims.c, undefined);
});

// Invariant (AC-6): a session the host could not reach is marked lost; the order stays. Layer: `lostCmd`. Suite: this file.
const lost = (root, id, extra = []) => cmd(root, ['lost', '--roadmap', 'default', '--change', id, ...FLAGS, ...extra]);
test('sessions T-24 lost: marks the session lost, keeps the order and the wake, prints the lost line; a typed run starts a new session that conduct wakes', () => {
  const root = itemsRoot(['a'], { orders: { a: ORDER({ claimedAt: null }) }, wakes: { a: { at: minutes(-1), key: 'k' } } });
  const r = lost(root, 'a');
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout), { version: 1, lost: 'a', lines: [render('en', 'roadmap-no-session-lost', { id: 'a', command: '/devkit roadmap' })] });
  const run = fileOf(root);
  assert.equal(typeof run.items.a.lost, 'string');
  assert.deepEqual([Object.keys(run.orders), Object.keys(run.wakes)], [['a'], ['a']]);
  assert.deepEqual(conducted(conduct(root)).actions, [], 'a lost session is neither ordered nor woken');
  assert.deepEqual(startsOf(doRun(root, '2')).map((s) => s.change), ['a']);
  started(root, [{ change: 'a', session: 'local_new' }]);
  const woken = conducted(conduct(root));
  assert.deepEqual(woken.actions.map((a) => [a.kind, a.change, a.to]), [['wake', 'a', 'local_new']]);
  assert.equal(woken.actions[0].message, messageOf('a', { marker: fileOf(root).items.a.marker }));
  assert.equal(woken.actions[0].summary, 'devkit: a may go on');
  assert.equal(fileOf(root).wakes.a.key, 'local_new|free@null');
});

test('sessions T-24 lost: an unknown id, an item with no session and an item already lost write nothing and print lost null', () => {
  const root = itemsRoot(['a', 'b'], { items: { a: ITEM({ session: null }), b: ITEM({ lost: minutes(-1) }) } });
  const before = rawOf(root);
  for (const id of ['zz', 'a', 'b']) {
    const r = lost(root, id);
    assert.equal(r.code, 0, r.stdout);
    assert.deepEqual(jsonOf(r.stdout), { version: 1, lost: null, ignored: id, lines: [] }, id);
    assert.equal(rawOf(root), before, id);
  }
});

test('sessions T-24 lost: a --change that is no change id is a usage error and writes nothing', () => {
  const root = itemsRoot(['a']);
  const before = rawOf(root);
  assert.equal(lost(root, '../x').code, 3);
  assert.equal(rawOf(root), before);
});

// The wake-up bound through `conduct`, which reads the real clock, so these records follow it.
const ago = (m) => new Date(Date.now() - m * 60_000).toISOString();
// Invariant (AC-2): under 30 minutes `conduct` prints no wake and leaves the record. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-43 wake bound: conduct prints no wake for the same key recorded under 30 minutes ago and leaves wakes.a as it was', () => {
  const claimedAt = ago(40);
  const key = `local_a|free@${claimedAt}`;
  const record = { at: ago(29), key };
  const root = itemsRoot(['a'], { orders: { a: ORDER({ claimedAt }) }, wakes: { a: record } });
  assert.deepEqual(conducted(conduct(root)).actions, []);
  assert.deepEqual(fileOf(root).wakes.a, record);
});

// Invariant (AC-1): at or past the bound `conduct` prints the wake again and records its time. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-43 wake bound: conduct prints the wake again for the same key recorded 30 minutes ago or more, rewrites wakes.a.at, and a next call prints none', () => {
  const claimedAt = ago(40);
  const key = `local_a|free@${claimedAt}`;
  const record = { at: ago(31), key };
  const root = itemsRoot(['a'], { orders: { a: ORDER({ claimedAt }) }, wakes: { a: record } });
  assert.deepEqual(conducted(conduct(root)).actions, [{ kind: 'wake', change: 'a', to: 'local_a', message: messageOf('a'), summary: 'devkit: a may go on' }]);
  const written = fileOf(root).wakes.a;
  assert.equal(written.key, key);
  assert.ok(Date.parse(written.at) > Date.parse(record.at), written.at);
  assert.ok(Math.abs(Date.now() - Date.parse(written.at)) < 60_000, written.at);
  assert.deepEqual(conducted(conduct(root)).actions, [], 'a next call gives none');
  assert.deepEqual(fileOf(root).wakes.a, written);
});

// Invariant (AC-3): a changed state wakes at once through `conduct`. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-43 wake bound: conduct wakes a new key at once, from a record a minute old or ninety minutes old', () => {
  for (const age of [1, 90]) {
    const claimedAt = ago(40);
    const key = `local_a|free@${claimedAt}`;
    const root = itemsRoot(['a'], { orders: { a: ORDER({ claimedAt }) }, wakes: { a: { at: ago(age), key: 'k' } } });
    assert.deepEqual(conducted(conduct(root)).actions.map((a) => [a.kind, a.change, a.to]), [['wake', 'a', 'local_a']], `${age} minutes`);
    assert.equal(fileOf(root).wakes.a.key, key, `${age} minutes`);
  }
});

// Invariant (AC-4): `conduct` never repeats a wake-up for an item no longer due. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-43 wake bound: conduct prints no wake for an item with a live claim, a hold not ready, no order, a lost session or an archived change, however old its record', () => {
  const claimedAt = ago(40);
  const free = `local_a|free@${claimedAt}`;
  // One root per variant: the ordered and once claimed item `a`, with a 90-minute-old record of `key`.
  const check = (name, { ids = ['a'], key = free, over = {}, arrange = () => {} } = {}) => {
    const record = { at: ago(90), key };
    const root = itemsRoot(ids, { orders: { a: ORDER({ claimedAt }) }, wakes: { a: record }, ...over });
    arrange(root);
    const { actions } = conducted(conduct(root));
    assert.deepEqual(actions.filter((a) => a.kind === 'wake' && a.change === 'a'), [], name);
    assert.deepEqual(fileOf(root).wakes.a, record, name);
    return { root, actions: actions.map((a) => [a.kind, a.change]) };
  };

  check('a live claim', { over: { claims: { a: fresh('local_a') } } });

  const blocked = hold('blocked');
  const held = check('a hold not ready', { key: `local_a|blocked@${blocked.at}`, over: { holds: { a: blocked } } });
  assert.equal(fileOf(held.root).holds.a.kind, 'blocked', 'the sweep kept the hold');

  assert.deepEqual(check('no order', { over: { orders: {} } }).actions, [['order', 'a']], 'no order');
  assert.deepEqual(check('a lost session', { over: { items: { a: ITEM({ session: 'local_a', lost: ago(5) }) } } }).actions, [], 'a lost session');
  assert.deepEqual(check('archived', { ids: ['a', 'b'], arrange: (root) => archive(root, 'a') }).actions, [['order', 'b']], 'archived');
});

// Invariant (AC-1): `conduct` gives an order no session took up again after 30 minutes, once, in the same record. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-44 order redo: conduct gives the same order again 30 minutes or more after it, records its time, and a next call gives none', () => {
  const at = ago(31);
  const root = itemsRoot(['a'], { orders: { a: ORDER({ at }) } });
  assert.deepEqual(conducted(conduct(root)).actions, [{ kind: 'order', change: 'a', to: 'local_a', message: messageOf('a'), summary: 'devkit: a may go on' }]);
  const { orders } = fileOf(root);
  assert.deepEqual(Object.keys(orders), ['a'], 'one record for the item');
  assert.deepEqual([orders.a.session, orders.a.claimedAt], ['local_a', null]);
  assert.ok(Date.parse(orders.a.at) > Date.parse(at), orders.a.at);
  assert.ok(Math.abs(Date.now() - Date.parse(orders.a.at)) < 60_000, orders.a.at);
  assert.deepEqual(conducted(conduct(root)).actions, [], 'a next call gives none');
  assert.deepEqual(fileOf(root).orders.a, orders.a);
});

// Invariant (AC-1): under 30 minutes `conduct` gives no order and leaves the record. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-44 order redo: conduct gives no order again under 30 minutes and leaves orders.a as it was', () => {
  const record = ORDER({ at: ago(29) });
  const root = itemsRoot(['a'], { orders: { a: record } });
  assert.deepEqual(conducted(conduct(root)).actions, []);
  assert.deepEqual(fileOf(root).orders.a, record);
});

// Invariant (AC-1): an order time that cannot be read counts as past the bound through `conduct`. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-44 order redo: conduct gives the order again when its recorded time does not parse', () => {
  const root = itemsRoot(['a'], { orders: { a: ORDER({ at: 'not-a-time' }) } });
  assert.deepEqual(conducted(conduct(root)).actions.map((a) => [a.kind, a.change]), [['order', 'a']]);
});

// The order and wake actions of a `conduct` call; a rename is not compared.
const sentBy = (actions) => actions.filter((a) => a.kind === 'order' || a.kind === 'wake').map((a) => [a.kind, a.change]);
const unreadLine = (id) => render('en', 'roadmap-blocked', { id, why: 'unreadable', error: UNREAD });

// Invariant (AC-2): an open line that cannot be read gets no order and no place, says why, and the next line is ordered. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-45 unreadable line: conduct gives an open line it cannot read no order, says why and orders the next', () => {
  for (const Failure of [LoopUsageError, FlowUsageError]) {
    const root = itemsRoot(['x', 'a'], { places: 1 });
    addOpen(root, 'x');
    addOpen(root, 'a');
    const openspec = openspecFailingFor(root, 'x', new Failure(UNREAD));
    const r = conducted(conduct(root, { openspec }));
    assert.ok(openspec.calls > 0, Failure.name);
    assert.deepEqual(sentBy(r.actions), [['order', 'a']], Failure.name);
    assert.deepEqual(r.lines, [unreadLine('x')], Failure.name);
    assert.equal(fileOf(root).orders.x, undefined, Failure.name);
  }
});

// Invariant (AC-2): an open line that cannot be read gets no wake-up and no wake record. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-45 unreadable line: conduct gives an open line it cannot read no wake-up and leaves its wakes entry', () => {
  const root = itemsRoot(['x'], { orders: { x: ORDER({ session: 'local_x', claimedAt: ago(40) }) } });
  addOpen(root, 'x');
  const r = conducted(conduct(root, { openspec: openspecFailingFor(root, 'x', new LoopUsageError(UNREAD)) }));
  assert.deepEqual(r.actions.filter((a) => a.kind === 'wake'), []);
  assert.equal(fileOf(root).wakes.x, undefined);
  assert.deepEqual(r.lines, [unreadLine('x')]);
});

// Invariant (AC-2): a line whose change is not open is ordered without being read. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-45 unreadable line: conduct orders a line whose change is not open without reading it', () => {
  const root = itemsRoot(['a']);
  const r = conducted(conduct(root, { openspec: openspecFailingFor(root, 'a', new LoopUsageError(UNREAD)) }));
  assert.deepEqual(sentBy(r.actions), [['order', 'a']]);
  assert.deepEqual(r.lines, []);
});

// Invariant (AC-2): another error of a read stops the call with nothing recorded. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-45 unreadable line: conduct stops with exit 3 and records no order on another error of a line it reads', () => {
  const root = itemsRoot(['x']);
  addOpen(root, 'x');
  const r = conduct(root, { openspec: openspecFailingFor(root, 'x', new TypeError('injected openspec failure')) });
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.deepEqual(fileOf(root).orders, {});
});

// Invariant (AC-2): a line that cannot be read takes no place, also while it holds an unclaimed order, under the redo bound or past it. Layer: `orderReady`, `conductCmd` through `cmd`. Suite: this file.
test('sessions T-45 unreadable line: an unreadable line that holds an unclaimed order takes no place, at 0 and 40 minutes', () => {
  const items = { x: ITEM({ session: 'local_x' }), a: ITEM() };
  const readError = (id) => (id === 'x' ? UNREAD : undefined);
  for (const age of [0, 40]) {
    const pure = runWith({ queue: ['x', 'a'], places: 1, items, orders: { x: { at: minutes(-age), session: 'local_x', claimedAt: null } } });
    assert.deepEqual(READY(pure, factsWith({ readError })), ['a'], `orderReady, ${age} minutes`);
    const root = itemsRoot(['x', 'a'], { places: 1, orders: { x: ORDER({ session: 'local_x', at: ago(age) }) } });
    addOpen(root, 'x');
    const r = conducted(conduct(root, { openspec: openspecFailingFor(root, 'x', new LoopUsageError(UNREAD)) }));
    assert.deepEqual(sentBy(r.actions), [['order', 'a']], `conduct, ${age} minutes`);
    assert.deepEqual(r.lines, [unreadLine('x')], `${age} minutes`);
  }
});

// Invariant (AC-2): the load's held line names the ready line and the unreadable one is still said after it. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-45 unreadable line: conduct says the load holds the ready line and still names the unreadable one', () => {
  const root = itemsRoot(['x', 'a']);
  addOpen(root, 'x');
  const r = conducted(conduct(root, { load: 95, openspec: openspecFailingFor(root, 'x', new LoopUsageError(UNREAD)) }));
  assert.deepEqual(r.actions.filter((a) => a.kind === 'order' || a.kind === 'wake'), []);
  assert.deepEqual(r.lines, [`▸ ${render('en', 'roadmap-held-unordered', { id: 'a', load: 95, limit: 80 })}`, unreadLine('x')]);
});

// Invariant (AC-5): a conduct call acts on its own roadmap's run file. Layer: `conductCmd`. Suite: this file.
test('sessions T-25 conduct --roadmap alpha: orders only alpha\'s items and leaves the default run file byte-equal', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) }, { roadmap: roadmapText('[ ] d1') });
  putRun(root, { queue: ['a1'], items: { a1: ITEM({ session: 'local_a1' }) } }, 'alpha');
  putRun(root, { queue: ['d1'], items: { d1: ITEM({ session: 'local_d1' }) } });
  const before = rawOf(root);
  const r = conducted(conduct(root, { roadmap: 'alpha' }));
  assert.equal(r.line, 'devkit-roadmap: alpha 1');
  assert.deepEqual(r.actions.map((a) => [a.kind, a.change]), [['order', 'a1']]);
  assert.equal(r.actions[0].message, messageOf('a1', { roadmap: 'alpha' }));
  assert.equal(rawOf(root), before);
});

// roadmap-loop-sessions-nits T1. Invariant (item-sessions-other-machines D-17): `conduct` reads `--machines` on every call: an empty, `[]` or unfilled setting runs as with none, and a malformed one gives the setting's reply, the one every other command gives, and writes nothing. Layer: `roadmap-loop.mjs#conductCmd`, `machinesOf`. Suite: this file.
test('roadmap-loop-sessions-nits T1 conduct reads --machines: an unset value runs as with none and a malformed one writes nothing', () => {
  const none = conducted(conduct(itemsRoot(['a'])));
  for (const value of ['', '[]', '${user_config.machines}']) {
    const r = cmd(itemsRoot(['a']), ['conduct', '--roadmap', 'default', '--session', 'S1', ...FLAGS, '--machines', value]);
    assert.equal(r.code, 0, `code: ${value} ${r.stdout}`);
    assert.deepEqual(conducted(r), none, `as with none: ${value}`);
  }
  const root = itemsRoot(['a']);
  const before = rawOf(root);
  for (const value of ['nope', '[{"host":"bad host","folder":"/r","places":2}]']) {
    const reply = cmd(root, ['status', ...FLAGS, '--machines', value]);
    const r = cmd(root, ['conduct', '--roadmap', 'default', '--session', 'S1', ...FLAGS, '--machines', value]);
    assert.deepEqual([r.code, r.stdout], [reply.code, reply.stdout], `the setting's reply: ${value}`);
    assert.equal(rawOf(root), before, `run file: ${value}`);
  }
});

test('sessions T-28 conduct: no output names install-task, a scheduled task or a cron', () => {
  const root = itemsRoot(['a']);
  assert.ok(!/install-task|create_scheduled_task|cronExpression|scheduled task/.test(conduct(root).stdout));
  assert.ok(!/install-task|create_scheduled_task|cronExpression|scheduled task/.test(lost(root, 'a').stdout));
});

// ---------------------------------------------------------------- session-titles: the run file's titles, the start and held titles, the item's own title and the renames (design D-6 to D-10)

const UUID = '7f3c2a10-0000-4000-8000-00000000000a';
const thisBox = () => changeLoopModule.thisMachine();
const titleRec = (id, title) => ({ session: sessionOf(id), title, at: minutes(-10) });
const inAnHour = () => new Date(Date.now() + 3_600_000).toISOString();
const renamesOf = (actions) => actions.filter((a) => a.kind === 'rename');
const renameTo = (id, title) => ({ kind: 'rename', change: id, to: sessionOf(id), title });
// The change `id` in the main checkout, its requirements written: it stands at its plan.
const atPlan = (root, id) => {
  const c0 = git(root, 'rev-parse', 'HEAD');
  putFiles(root, { [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit\n', [`openspec/changes/${id}/requirements.md`]: `${head('requirements', c0)}# requirements\n` });
  commitAll(root, `plan ${id}`);
};

test('session-titles T15 AC-7 run file: emptyRun holds no title; readRun keeps a whole title entry only; titles outlive the run\'s session', () => {
  assert.deepEqual(emptyRun().titles, {});
  const root = projectWith(roadmapText('[ ] a'));
  const whole = { session: 'local_a', title: 'x', at: minutes(-1) };
  putRun(root, { titles: { a: whole, b: { ...whole, title: 7 }, c: { session: 'local_c', title: 'x' }, '../d': whole, e: 'x' } });
  assert.deepEqual(fileOf(root).titles, { a: whole });
  assert.ok(OUTLIVES.includes('titles'));
});

test('session-titles T16 AC-1 AC-5 run: each start input is titled with the waiting mark, this machine and the request word, its keys unchanged', () => {
  for (const [lang, word] of [['en', 'request'], ['pt-BR', 'pedido']]) {
    const root = projectWith(roadmapText('[ ] a', '[ ] b'));
    const starts = startsOf(cmd(root, ['run', '--lang', lang, '--load-limit', '80', '--session', 'S1']));
    assert.deepEqual(starts.map((s) => s.input.title), ['a', 'b'].map((id) => fitTitle(`💤 ${thisBox()} · ${word} · ${id}`)), lang);
    for (const s of starts) assert.deepEqual(Object.keys(s.input), ['initiation', 'title', 'name', 'prompt', 'background', 'context', 'use_worktree', 'model', 'wake_when_done']);
  }
});

test('session-titles T17 AC-7 started: the start title is recorded for a started session and nothing for a refused one', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  doRun(root, '2');
  started(root, [{ change: 'a', session: 'local_a' }, { change: 'b', refused: 'too many open sessions' }]);
  const { titles } = fileOf(root);
  assert.deepEqual(Object.keys(titles), ['a']);
  assert.deepEqual([titles.a.session, titles.a.title], ['local_a', fitTitle(`💤 ${thisBox()} · request · a`)]);
  assert.match(titles.a.at, /^\d{4}-\d{2}-\d{2}T/);
});

test('session-titles T18 AC-6 AC-7 helper-next: only the item\'s own session, known by its live claim and its order, is given the title, once', () => {
  const titleRun = (over = {}) => {
    const root = itemsRoot(['a'], { orders: { a: ORDER() }, claims: { a: fresh(UUID) }, ...over });
    atPlan(root, 'a');
    return root;
  };
  const call = (root, session) => {
    const out = jsonOf(cmd(root, ['helper-next', '--change', 'a', '--session', session, ...FLAGS]).stdout);
    assert.equal(out.kind, 'agent', JSON.stringify(out));
    return out;
  };
  const root = titleRun();
  const title = fitTitle(`🏃 ${thisBox()} · plan · a`);
  assert.equal(call(root, UUID).sessionTitle, title);
  const record = fileOf(root).titles.a;
  assert.deepEqual([record.session, record.title], ['local_a', title], 'recorded under the item\'s local_ id');
  assert.equal('sessionTitle' in call(root, UUID), false, 'the same title is not given twice');
  assert.deepEqual(fileOf(root).titles.a, record);
  const old = new Date(Date.now() - 10 * 3_600_000).toISOString();
  const none = [
    ['the local_ id, not the claim\'s', {}, 'local_a'],
    ['a claim with no order', { orders: {}, claims: { a: fresh('T1') } }, 'T1'],
    ['a lost session', { items: { a: ITEM({ lost: minutes(-1) }) } }, UUID],
    ['a stale claim', { claims: { a: { session: UUID, at: old, heartbeat: old } } }, UUID],
  ];
  for (const [name, over, session] of none) {
    const other = titleRun(over);
    assert.equal('sessionTitle' in call(other, session), false, name);
    assert.deepEqual(fileOf(other).titles, {}, name);
  }
});

test('session-titles T19 AC-7 conduct: each idle item whose title moved is renamed, recorded before it is printed, once', () => {
  const M = thisBox();
  const orderOf = (id) => [id, ORDER({ session: sessionOf(id) })];
  const root = itemsRoot(['a', 'c', 's', 'g', 'b', 'r', 'l'], {
    orders: Object.fromEntries(['g', 'b', 'r', 'l'].map(orderOf)),
    holds: {
      s: hold('skipped'), g: hold('github', { recheckAt: inAnHour() }), b: hold('boarded'),
      r: hold('blocked', { params: { why: 'train-red' } }), l: hold('blocked', { params: { why: 'live-docs-red' } }),
    },
    titles: {
      ...Object.fromEntries(['a', 'c', 's', 'g', 'b'].map((id) => [id, titleRec(id, `devkit: ${id}`)])),
      r: titleRec('r', fitTitle(`🚂 ${M} · delivery #12 · r`)), l: titleRec('l', fitTitle(`🏃 ${M} · delivery · l`)),
    },
  });
  atPlan(root, 'g');
  atPlan(root, 'b');
  archive(root, 'c');
  const next = changeLoopModule.main(['next', '--change', 'b', '--lang', 'en'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH });
  const boarded = jsonOf(next.stdout).sessionTitle;
  assert.equal(typeof boarded, 'string', next.stdout);
  const due = [
    renameTo('a', fitTitle(`💤 ${M} · request · a`)), renameTo('c', fitTitle(`🏁 ${M} · archiving · c`)), renameTo('s', fitTitle(`🏁 ${M} · archiving · s`)),
    renameTo('g', fitTitle(`🏃 ${M} · plan · g`)), renameTo('b', boarded), renameTo('r', fitTitle(`🙋 ${M} · delivery #12 · r`)), renameTo('l', fitTitle(`🙋 ${M} · delivery · l`)),
  ];
  assert.deepEqual(renamesOf(conducted(conduct(root)).actions), due);
  const { titles } = fileOf(root);
  for (const a of due) assert.deepEqual([titles[a.change].session, titles[a.change].title], [a.to, a.title], a.change);
  assert.deepEqual(renamesOf(conducted(conduct(root)).actions), [], 'a second call gives no rename');
});

test('session-titles T20 AC-6 AC-7 conduct: an item with no record, a lost or another session, a live claim or a hold of its own drive is not renamed', () => {
  const M = thisBox();
  const delegated = { gate: 'plan', quote: 'ok', line: 'k', who: 'owner' };
  const kinds = [['owner'], ['place'], ['load'], ['after', { after: 'ctl' }], ['delegated', delegated], ['escalated'], ['blocked', { why: 'tests-red' }]];
  const held = kinds.flatMap(([kind, params = {}]) => [true, false].map((ordered) => ({ id: `${kind}-${ordered ? 'on' : 'off'}`, kind, params, ordered })));
  assert.equal(held.length, 14);
  // `ctl` is the control: idle with a moved title, so the run does rename in this call.
  const ids = ['ctl', 'norecord', 'lost', 'moved', 'claimed', 'shown', ...held.map((h) => h.id)];
  const root = itemsRoot(ids, {
    items: Object.fromEntries(ids.map((id) => [id, ITEM({ session: sessionOf(id), lost: id === 'lost' ? minutes(-1) : null })])),
    claims: { claimed: fresh(sessionOf('claimed')) },
    orders: Object.fromEntries(held.filter((h) => h.ordered).map((h) => [h.id, ORDER({ session: sessionOf(h.id) })])),
    holds: { shown: hold('blocked', { params: { why: 'train-red' } }), ...Object.fromEntries(held.map((h) => [h.id, hold(h.kind, { params: h.params })])) },
    titles: {
      ...Object.fromEntries(ids.filter((id) => id !== 'norecord').map((id) => [id, titleRec(id, `devkit: ${id}`)])),
      moved: { ...titleRec('moved', 'devkit: moved'), session: 'local_old' },
      shown: titleRec('shown', fitTitle(`🙋 ${M} · delivery · shown`)),
    },
  });
  assert.deepEqual(renamesOf(conducted(conduct(root)).actions), [renameTo('ctl', fitTitle(`💤 ${M} · request · ctl`))]);
  const taskRoot = projectWith(roadmapText('[ ] a'));
  putRun(taskRoot, { task: TASK, queue: ['a'], titles: { a: titleRec('a', 'devkit: a') } });
  const task = conduct(taskRoot);
  assert.equal(task.code, 0, task.stdout);
  assert.deepEqual(renamesOf(conducted(task).actions), [], 'a run file with a task and no items is no conducted run: no rename');
});

test('session-titles T21 AC-7 conduct: the turn that ends the run also gives its renames', () => {
  const root = itemsRoot(['a'], { titles: { a: titleRec('a', 'devkit: a') } });
  archive(root, 'a');
  const r = conducted(conduct(root));
  assert.deepEqual(r.actions, [renameTo('a', fitTitle(`🏁 ${thisBox()} · archiving · a`))]);
  assert.deepEqual(r.end, { why: 'done', reply: render('en', 'roadmap-ended-done') });
  assert.equal(fileOf(root).ended.why, 'done');
});

test('session-titles T22 AC-6 AC-7 conduct: renames go only to the items\' recorded sessions, and come before a delegated gate\'s action', () => {
  const run = '7f3c2a10-0000-4000-8000-0000000000aa';
  const titlesOf = (ids) => Object.fromEntries(ids.map((id) => [id, titleRec(id, `devkit: ${id}`)]));
  const root = itemsRoot(['a', 'b', 'c'], { titles: titlesOf(['a', 'b', 'c']) });
  const to = renamesOf(conducted(conduct(root, { session: run })).actions).map((a) => a.to);
  assert.deepEqual(to, Object.values(fileOf(root).items).map((item) => item.session));
  assert.equal(to.length, 3);
  assert.equal(to.includes(run), false);
  const delegated = itemsRoot(['a', 'd'], { holds: { d: hold('delegated', { params: { gate: 'plan', quote: 'ok', line: 'k', who: 'owner' } }) }, titles: titlesOf(['a']) });
  assert.deepEqual(conducted(conduct(delegated)).actions.map((a) => [a.kind, a.change]), [['rename', 'a'], ['record-delegated', 'd']]);
});

test('session-titles T23 AC-2 AC-8 sessionDecide: a held action keeps its title with the waiting mark, the state its own; the merge-base action keeps its title', () => {
  const M = thisBox();
  const build = implAct('a', { sessionTitle: fitTitle(`🏃 ${M} · build · a`) });
  const plan = agentAct('a', 'proposal', { sessionTitle: fitTitle(`🏃 ${M} · plan · a`) });
  const rows = [
    ['place', build, { occupied: { b: { at: minutes(0) } } }],
    ['load', build, { load: 95 }],
    ['after', plan, { waitsFor: 'x' }],
  ];
  for (const [why, action, over] of rows) {
    const h = sd(action, over).action;
    assert.equal(h.held?.why, why);
    assert.equal(h.sessionTitle, action.sessionTitle.replace('🏃', '💤'), why);
    assert.equal(h.state.title, '⏳ a', why);
  }
  const merge = sd(plan, { notInHead: true }).action;
  assert.deepEqual([merge.step, merge.sessionTitle], ['merge-base', plan.sessionTitle]);
});

test('session-titles T24 AC-7 run file: a written run keeps its titles, and a rename is due from what was read back', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { items: { a: ITEM() } });
  const file = runFilePath(root);
  const at = minutes(-1);
  updateRun(file, (run) => { giveTitle(run, 'a', 'local_a', 'first', at); return run; });
  updateRun(file, (run) => run);
  assert.deepEqual(JSON.parse(rawOf(root)).titles, { a: { session: 'local_a', title: 'first', at } });
  assert.deepEqual(renamesDue(fileOf(root), () => 'second', NOW), [{ id: 'a', to: 'local_a', title: 'second' }]);
  assert.deepEqual(renamesDue(fileOf(root), () => 'first', NOW), [], 'the recorded title is not due again');
});

// ---------------------------------------------------------------- the skill (D-12)

const roadmapPart = () => sectionOf(skillMd(), '## Roadmap', '\n## Status');
const typedPart = () => sectionOf(roadmapPart(), '### The typed command', '### The drive');
const itemPart = () => sectionOf(roadmapPart(), '### An item\'s session', '\n## Status');
const staysPart = () => sectionOf(roadmapPart(), '### What stays', '### An item\'s session');
const trainPart = () => sectionOf(skillMd(), '## Train', '\n## Setup');

// Invariant (AC-1 to AC-7): the typed part of the skill says each call of the typed run, in order, with the host tools' exact inputs. Layer: the text of the devkit skill. Suite: this file.
test('sessions T-27 skill typed: loads the four host tools, says the no-tool reply, and asks run --recorded before any session tool', () => {
  const part = typedPart();
  assert.ok(part.includes('select:mcp__ccd_session__start_session,mcp__ccd_session_mgmt__list_sessions,mcp__ccd_session_mgmt__get_session,SendMessage'));
  assert.match(part, /does not load, run `node <skill-dir>\/\.\.\/\.\.\/hooks\/roadmap-loop\.mjs reply roadmap-no-session-tool/);
  assert.ok(part.indexOf('run --recorded') > 0 && part.indexOf('run --recorded') < part.indexOf('mcp__ccd_session_mgmt__list_sessions` once'));
  assert.match(part, /With no recorded session, no live flag is added and no session tool is called/);
  assert.match(part, /`roadmap-none`: ask it with AskUserQuestion/);
});

test('sessions T-27 skill typed: lists only the run\'s family with the host\'s input and reads sessionId and state', () => {
  const part = typedPart();
  assert.ok(part.includes('{ "linked": true, "include_archived": false, "limit": 100 }'));
  assert.ok(part.includes('`sessionId`') && part.includes('`"failed"`'));
  assert.match(part, /add `--live <id>`/);
  assert.doesNotMatch(part, /"limit": 500/);
  assert.doesNotMatch(part, /\{ "include_archived"/, 'no list_sessions input without linked');
  assert.doesNotMatch(part, /\{ "limit"/);
});

test('sessions T-27 skill typed: every case that sends a recorded session to the lookup is named, and the lookup reads state and live', () => {
  const part = typedPart();
  for (const text of ['the list holds 100 rows', 'its answer is not a JSON array', 'the tool errs or does not load', 'outside this session\'s family']) assert.ok(part.includes(text), text);
  assert.ok(part.includes('mcp__ccd_session_mgmt__get_session` with `{ "session_id": "<id>" }`'));
  assert.match(part, /add `--live <id>` when its\s+row's `state` is not `"failed"` and its `live` is true/);
  assert.match(part, /An answer that errs or is no row adds\s+nothing/);
});

test('sessions T-27 skill typed: --live-unknown only when get_session does not load', () => {
  const chunks = typedPart().split(/\n\s*- /);
  const bullet = chunks.find((c) => c.startsWith('Only when `mcp__ccd_session_mgmt__get_session` does not load'));
  assert.ok(bullet, 'the bullet');
  assert.ok(bullet.includes('--live-unknown'));
  assert.deepEqual(chunks.filter((c) => c !== bullet && c.includes('--live-unknown')).length, 0, 'no other bullet adds the flag');
});

test('sessions T-27 skill typed: starts each session with its input exactly, only on the typed turn, then calls started, say the lines, and conduct', () => {
  const part = typedPart();
  assert.match(part, /call `mcp__ccd_session__start_session` with its `input` exactly/);
  assert.match(part, /never on a report's, a notification's or a continuation's/);
  assert.ok(part.includes('roadmap-loop.mjs started --roadmap'));
  assert.match(part, /DEVKIT_STARTED/);
  assert.match(part, /Run `node <skill-dir>\/\.\.\/\.\.\/hooks\/roadmap-loop\.mjs conduct --roadmap/);
  assert.match(part, /`order` and `wake` with `SendMessage`/);
  assert.match(part, /a send that errs runs `node [^`]*roadmap-loop\.mjs lost --roadmap/);
  assert.match(part, /`record-delegated` action/);
  assert.match(part, /`train` as "The drive" step 3, in this session/);
  assert.match(part, /Every later turn of this session while its run is under way[^]*starts with `conduct`/);
  assert.match(part, /A turn that is not the owner's typed `\/devkit roadmap` starts no session/);
});

test('sessions T-27 skill typed: keeps the owner\'s one place, start anyway and stop, and names no scheduled task', () => {
  const part = typedPart();
  assert.match(part, /roadmap-loop\.mjs owner-watch --session \$\{CLAUDE_SESSION_ID\}/);
  assert.match(part, /owner-waits --session/);
  assert.match(part, /answered --change <id> --gate <g>/);
  assert.match(part, /reply roadmap-owner-line --param id=<change> --param gate=<gate>/);
  assert.doesNotMatch(part, /@run|task-left/);
  assert.match(part, /--start-anyway/);
  assert.match(part, /`stop`/);
  assert.match(part, /--test-gates \$\{user_config\.test_gates\} --test-concurrency \$\{user_config\.test_concurrency\}/);
  assert.match(part, /`detail\.readiness` and `detail\.plan`/);
  assert.doesNotMatch(part, /install-task|create_scheduled_task|list_scheduled_tasks|scheduled-tasks|--after task=|--change-sessions|--cron\b/);
  assert.match(part, /never creates a scheduled task or a cron/);
});

test('sessions T-27 skill item part: runs item-turn, says the wait reply, drives a claim with the rules that win, and never asks', () => {
  const part = itemPart();
  assert.match(part, /first message begins `devkit-roadmap-item:`/);
  assert.match(part, /`item-turn` call of its latest message/);
  assert.match(part, /`wait`: say `reply` and end the turn, nothing else/);
  assert.match(part, /`claim`: drive the change as "The drive" step 2/);
  assert.match(part, /`"\$CLAUDE_CODE_SESSION_ID"`/);
  assert.match(part, /a `start` action's `open` is the go-ahead\s+of the owner's typed `\/devkit roadmap`/);
  assert.match(part, /a `review` step runs `review-change` on its `agents` path/);
  assert.match(part, /at the drive's end, end the turn/);
  assert.match(part, /Never: ask the owner, call AskUserQuestion, start a session, create a cron or a\s+task, open the change or create a worktree, branch or file before `item-turn` gives a claim, or\s+write a gate file or a request's answer/);
});

// Invariant (mediator-from-item-session AC-1): the claim bullet of an item's session names the overlap check of "The drive" step 2 and the mediator it hands, before the title sentence. Layer: the text of the devkit skill. Suite: this file.
const ITEM_MEDIATOR = 'The overlap check of "The drive" step 2 runs in this session too: it hands `devkit-openspec:overlap-mediator` for its claimed change, one group at a time, as that step says.';
test('mediator-from-item-session AC-1 skill item part: the claim bullet runs the overlap check of The drive step 2 and hands the overlap mediator for its claimed change', () => {
  const bullet = itemPart().split('\n').find((l) => l.startsWith('- `claim`:'));
  assert.ok(bullet.includes(ITEM_MEDIATOR), ITEM_MEDIATOR);
  assert.ok(bullet.indexOf(ITEM_MEDIATOR) < bullet.indexOf('The session\'s title is set'));
});

test('sessions T-27 skill: What stays counts places by claims and orders, Train says the run\'s session dispatches it, Never carries the new items', () => {
  assert.match(staysPart(), /counted by the claims and the orders not yet taken up/);
  assert.match(trainPart(), /the run's session dispatches the train, as the typed command's step 5 says/);
  const md = skillMd();
  const never = md.slice(md.indexOf('\n## Never'));
  assert.ok(never.includes('- Create a cron, a scheduled task or any scheduled wake-up; never delete, pause or run a task: a task an earlier roadmap run left is deleted by the owner in the app.'));
  assert.ok(never.includes('- In an item\'s session: ask the owner, call AskUserQuestion, start a session, act before `item-turn` gives a claim, write a gate file or a request answer, write product code, or run a test command outside `test-run`.'));
  assert.match(never, /start a session on a turn that is not the owner's typed \/devkit roadmap/);
  assert.match(never, /- In a drive: ask the owner, call AskUserQuestion, start a session, write a gate file or a request answer outside the sweep, write product code, or run a test command outside `test-run`\./);
});

test('sessions T-27 skill: the frontmatter stays typed-only', () => {
  const md = skillMd();
  assert.equal((md.match(/disable-model-invocation: true/g) ?? []).length, 1);
});

// roadmap-loop-sessions-nits T2. Invariant: the skill holds exactly one `conduct` call, which carries the session, the language, the load limit and the machines setting. Layer: skill text, `plugins/openspec/skills/devkit/SKILL.md`. Suite: this file.
test('roadmap-loop-sessions-nits T2 skill: the conduct command carries the session, the language, the load limit and the machines', () => {
  const lines = skillMd().split('\n').filter((l) => l.includes('roadmap-loop.mjs conduct'));
  assert.equal(lines.length, 1);
  const call = lines[0].match(/`(node [^`]*roadmap-loop\.mjs conduct[^`]*)`/)?.[1];
  assert.equal(call, 'node <skill-dir>/../../hooks/roadmap-loop.mjs conduct --roadmap <name, or default> --session ${CLAUDE_SESSION_ID} --lang ${user_config.language} --load-limit ${user_config.load_limit} --machines \'${user_config.machines}\'');
});

// ---------------------------------------------------------------- the message keys (D-13)

const NEW_KEYS = {
  'roadmap-no-session-tool': '/devkit roadmap needs the app\'s session tools, which this session does not have: nothing was started.',
  'roadmap-sessions-under-way': 'The run is under way: {count} sessions wait for their order, each starts its change when its turn comes, and what needs you is asked here.',
  'roadmap-session-waiting': '{id} waits for its order from the roadmap run.',
  'roadmap-session-paused': '{id} waits: the roadmap run wakes this session when it can go on.',
  'roadmap-session-replaced': 'This session is no longer the session of {id}: it does nothing more.',
  'roadmap-no-session-refused': '{id} has no session: the app refused to start it ({error}).',
  'roadmap-no-session-lost': '{id} lost its session: type {command} again to start a new one.',
  'roadmap-sessions-kept': 'The sessions already started were kept: this session could not check which are still open.',
};

// Invariant (AC-1, AC-2, AC-6, AC-9): the eight texts the verbs print exist in both languages, the en ones as the design states them. Layer: `MESSAGES`. Suite: this file.
test('sessions T-26 the eight keys: en exactly as D-13, pt-BR present and different, rendered with their own parameters', () => {
  for (const [key, text] of Object.entries(NEW_KEYS)) {
    assert.equal(MESSAGES.en[key], text, key);
    assert.equal(typeof MESSAGES['pt-BR'][key], 'string', `${key} in pt-BR`);
    assert.notEqual(MESSAGES['pt-BR'][key], text, `${key} is translated`);
    assert.ok(!/^(blocked-why\.|waiting-|gate\.|why\.)/.test(key), key);
  }
  assert.equal(render('en', 'roadmap-session-waiting', { id: 'a' }), 'a waits for its order from the roadmap run.');
  assert.equal(render('en', 'roadmap-sessions-under-way', { count: 3 }), 'The run is under way: 3 sessions wait for their order, each starts its change when its turn comes, and what needs you is asked here.');
  assert.ok(render('pt-BR', 'roadmap-no-session-refused', { id: 'a', error: 'cap' }).includes('cap'));
});

// ---------------------------------------------------------------- the stop and hand-off locks of an item's session (D-10, T-34, T-35)

const STARTED_FORM = (task) => `Background (from the session that started this one):\nStarted by the devkit roadmap run of default.\n\nTask:\n${task}`;
// The transcript of an item's session for `a` after its `item-turn` printed the run line.
const itemRun = (id = 'a') => lkTranscript([lkPlain(STARTED_FORM(`devkit-roadmap-item: default ${id} ${MARKER}`)), lkAssistant(), lkResult('devkit-roadmap: 1\n{"wait":"order"}')]);
const mineClaim = (over = {}) => ({ session: LK_SESSION, at: minutes(-30), heartbeat: new Date().toISOString(), ...over });
// An items run file: `a` and `b` queued, their sessions recorded, `patch` over it.
const itemsRun = (root, patch = {}) => putRun(root, { ...emptyRun(), queue: ['a', 'b'], places: 2, items: { a: ITEM(), b: ITEM({ session: 'local_b', marker: 'fedcba9876543210' }) }, ...patch });
const quietInput = { background_tasks: [] };

// Invariant (AC-5): an item's session that holds a live claim with no recorded wait is refused once at its stop; a waiting session, one with no claim and the typed session of an items run stop freely. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions T-34 stop: an item\'s session with a live claim and no wait is refused once, naming helper-next and helper-release', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { claims: { a: mineClaim() } });
  const first = stopOf(root, itemRun(), { extra: quietInput });
  assert.deepEqual([first.d.decision, first.d.why, first.d.change], ['refuse', 'claim-open', 'a']);
  assert.match(first.d.reason, /helper-next --change a/);
  assert.match(first.d.reason, /helper-release --change a/);
  assert.match(recordOf(first.tmp).key, /^drive:a:/);
});

test('sessions T-34 stop: an item\'s session allows its stop with a recorded wait, a stage in the background, no claim, another session\'s claim or a stale claim', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  const allowed = (patch, why, extra = quietInput) => {
    itemsRun(root, patch);
    const r = stopOf(root, itemRun(), { extra });
    assert.deepEqual([r.d.decision, r.d.why], ['allow', why], JSON.stringify(patch));
    nothingRecorded(r.tmp);
  };
  allowed({ claims: { a: mineClaim() }, holds: { a: hold('github', { recheckAt: minutes(10) }) } }, 'wait-recorded');
  allowed({ claims: { a: mineClaim() } }, 'background-task', { background_tasks: [{ id: 'agent-0001', type: 'subagent', status: 'running' }] });
  allowed({ claims: {} }, 'no-claim');
  allowed({ claims: { a: mineClaim({ session: 'someone-else' }) } }, 'no-claim');
  allowed({ claims: { a: mineClaim({ heartbeat: minutes(-600) }) } }, 'no-claim');
});

test('sessions T-34 stop: a stopping run still refuses an item\'s session that holds a claim with no wait; an item\'s session of a run with no items is let through', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { claims: { a: mineClaim() }, stopping: true });
  const stopping = stopOf(root, itemRun(), { extra: quietInput });
  assert.deepEqual([stopping.d.decision, stopping.d.why], ['refuse', 'claim-open']);
  putRun(root, { ...emptyRun(), queue: ['a'], places: 1 });
  const bare = stopOf(root, itemRun(), { extra: quietInput });
  assert.deepEqual([bare.d.decision, bare.d.why], ['allow', 'not-conducted'], 'no items, no task: an item\'s session is no run of the legacy loop');
  nothingRecorded(bare.tmp);
});

test('sessions T-34 stop: the typed session of an items run is allowed, before and after the run\'s end', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { claims: { a: mineClaim({ session: 'someone-else' }) } });
  const first = stopOf(root, lkRun(2), { extra: quietInput });
  assert.deepEqual([first.d.decision, first.d.why], ['allow', 'conducted']);
  nothingRecorded(first.tmp);
  itemsRun(root, { ended: { why: 'done', at: minutes(-1), task: null } });
  assert.equal(stopOf(root, lkRun(2), { extra: quietInput }).d.why, 'conducted', 'an ended items run');
});

test('sessions T-34 stop: the typed session of an items run that holds the live train claim with no train hold is refused once, then allowed', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { train: { claim: mineClaim(), hold: null } });
  const first = stopOf(root, lkRun(2), { extra: quietInput });
  assert.deepEqual([first.d.decision, first.d.why, first.d.change], ['refuse', 'train-claim-open', '@train']);
  assert.match(first.d.reason, /train-loop\.mjs next/);
  assert.match(first.d.reason, /train-end/);
  assert.match(recordOf(first.tmp).key, /^drive:@train:/);
});

test('sessions T-34 stop: the typed session of an items run with a train hold, a background task, another session\'s train claim or a stale one is allowed', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  const allowed = (train, why, extra = quietInput) => {
    itemsRun(root, { train });
    const r = stopOf(root, lkRun(2), { extra });
    assert.deepEqual([r.d.decision, r.d.why], ['allow', why], JSON.stringify(train));
    nothingRecorded(r.tmp);
  };
  allowed({ claim: mineClaim(), hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } }, 'wait-recorded');
  allowed({ claim: mineClaim(), hold: null }, 'background-task', { background_tasks: [{ id: 'agent-0001', type: 'subagent', status: 'running' }] });
  allowed({ claim: mineClaim({ session: 'someone-else' }), hold: null }, 'conducted');
  allowed({ claim: mineClaim({ heartbeat: minutes(-600) }), hold: null }, 'conducted');
});

// The transcript of the typed session of an items run whose run word is `stop`.
const stoppingRun = lkTranscript([lkTyped('roadmap'), lkSkillBody(), lkAssistant(), lkResult('devkit-roadmap: stop\n{"version":1}')]);
// A project of two open changes whose items run holds the train claim `claim` under the train hold `trainHold`.
const holdingTrain = (claim = mineClaim(), trainHold = null) => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { train: { claim, hold: trainHold } });
  return root;
};
const stoppingStop = (root, extra = quietInput) => stopOf(root, stoppingRun, { extra });
const decided = (r) => [r.d.decision, r.d.why];

// tick-leftover-code-removal (AC-2). Invariant: a run file that records only a task holds no session's stop: a session with no claim is decided as with no run file. Layer:
// `roadmapStopDecision`. Suite: this file.
test('tick-leftover-code-removal stop: a run file that records only a task decides the stop of a session with no claim as a run file that records nothing does', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  for (const [who, transcript] of [['the typed session', lkRun(2)], ["an item's session", itemRun()]]) {
    putRun(root, emptyRun());
    const bare = stopOf(root, transcript, { extra: quietInput }).d;
    putRun(root, { ...emptyRun(), task: TASK });
    assert.deepEqual(stopOf(root, transcript, { extra: quietInput }).d, bare, who);
  }
});

// Invariant: the stop of a stopping run's typed session is allowed at once (RS1) and releases the train claim it holds, so no claim stays behind. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions T-42 stop-with-train-claim AC-1: the typed session of a stopping items run that holds the live train claim with no train hold is allowed at once and releases the claim', () => {
  const root = holdingTrain();
  const r = stoppingStop(root);
  assert.deepEqual(decided(r), ['allow', 'stopping']);
  assert.deepEqual(fileOf(root).train, { claim: null, hold: null });
  nothingRecorded(r.tmp);
});

// Invariant: the claim lives in the default run file whichever roadmap the run names, so a named run's stop releases it there. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-1: the typed session of a stopping named run releases the train claim of the default run file', () => {
  const root = holdingTrain();
  const named = lkTranscript([lkTyped('roadmap alpha stop'), lkSkillBody('roadmap alpha stop'), lkAssistant(), lkResult('devkit-roadmap: alpha stop\n{"version":1}')]);
  assert.deepEqual(decided(stopOf(root, named, { extra: quietInput })), ['allow', 'stopping']);
  assert.deepEqual(fileOf(root).train, { claim: null, hold: null });
  assert.equal(existsSync(runFilePath(root, 'alpha')), false, 'no run file of the named roadmap is made');
});

// Invariant: the release takes the claim only; the train's hold, a github wait or an owner wait, stays as it was. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-1: the release keeps the train hold as it was, a github wait and an owner wait', () => {
  const holds = [{ kind: 'github', at: minutes(0), recheckAt: minutes(10) }, { kind: 'owner', at: minutes(0), recheckAt: null }];
  for (const trainHold of holds) {
    const root = holdingTrain(mineClaim(), trainHold);
    assert.deepEqual(decided(stoppingStop(root)), ['allow', 'stopping'], trainHold.kind);
    assert.deepEqual(fileOf(root).train, { claim: null, hold: trainHold }, trainHold.kind);
  }
});

// Invariant: a released claim holds the train no longer: a ready train is claimable at once, not after the idle bound. Layer: `roadmapStopDecision` and `trainReady`. Suite: this file.
test('sessions stop-with-train-claim AC-2: after the release a ready train is claimable at once, before the idle bound', () => {
  const root = holdingTrain();
  const ready = () => RUN_FILE.trainReady({ boarded: true, train: fileOf(root).train }, Date.now());
  assert.equal(ready(), false, 'a claim with a fresh heartbeat holds the train');
  stoppingStop(root);
  assert.equal(ready(), true);
});

// Invariant: a stopping session releases its own claim only; another session's claim is not written. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-3: another session\'s train claim is left as it was', () => {
  const root = holdingTrain(mineClaim({ session: 'someone-else' }));
  const before = rawOf(root);
  assert.deepEqual(decided(stoppingStop(root)), ['allow', 'stopping']);
  assert.equal(rawOf(root), before);
});

// Invariant: a task in the session's background keeps the claim; the stop that follows with nothing in the background releases it. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-4: with a task in the background the claim is kept, and the next stop with none releases it', () => {
  const root = holdingTrain();
  const before = rawOf(root);
  const busy = stoppingStop(root, { background_tasks: [{ id: 'agent-0001', type: 'subagent', status: 'running' }] });
  assert.deepEqual(decided(busy), ['allow', 'stopping']);
  assert.equal(rawOf(root), before);
  assert.deepEqual(decided(stoppingStop(root)), ['allow', 'stopping']);
  assert.equal(fileOf(root).train.claim, null);
});

// Invariant: a run file locked by another call never traps the stopping session: the stop is allowed, the claim is kept and the lock is left. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-5: a locked run file leaves the stop allowed and the claim kept', () => {
  const root = holdingTrain();
  const lock = runLockPath(runFilePath(root));
  writeFileSync(lock, '');
  const before = rawOf(root);
  const started = Date.now();
  assert.deepEqual(decided(stoppingStop(root)), ['allow', 'stopping']);
  assert.ok(Date.now() - started < 10_000, 'the stop does not wait for the lock beyond its bound');
  assert.equal(rawOf(root), before);
  assert.equal(existsSync(lock), true, 'the other call\'s lock is left');
});

// Invariant: a run file that cannot be read never turns the stop into a refusal and is not rewritten. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-5: a run file that cannot be read leaves the stop allowed and the file as it was', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  putRun(root, '{"train": ');
  assert.deepEqual(decided(stoppingStop(root)), ['allow', 'stopping']);
  assert.equal(rawOf(root), '{"train": ');
});

// Invariant: a stop with no claim to release creates no run file. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-6: a stopping typed session with no default run file creates none', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  assert.equal(existsSync(runFilePath(root)), false);
  assert.deepEqual(decided(stoppingStop(root)), ['allow', 'stopping']);
  assert.equal(existsSync(runFilePath(root)), false);
});

// Invariant: the release is the stopping typed session's only: an item's session of a stopping run and a typed session of a run not stopping are refused once and keep the claim. Layer: `roadmapStopDecision`. Suite: this file.
test('sessions stop-with-train-claim AC-6: an item\'s session of a stopping run and a typed session of a run not stopping still refuse once and keep the train claim', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  const refusedKeeping = (patch, transcript, who) => {
    itemsRun(root, { ...patch, train: { claim: mineClaim(), hold: null } });
    assert.deepEqual(decided(stopOf(root, transcript, { extra: quietInput })), ['refuse', 'train-claim-open'], who);
    assert.equal(fileOf(root).train.claim.session, LK_SESSION, who);
  };
  refusedKeeping({ stopping: true }, itemRun(), 'an item\'s session of a stopping run');
  refusedKeeping({}, lkRun(2), 'the typed session of a run not stopping');
});

// Invariant: the installed `Stop` hook releases the claim and lets the stopping session end its turn. Layer: `guard.mjs stop`. Suite: this file.
test('sessions stop-with-train-claim AC-1: through guard.mjs stop the stopping typed session\'s stop exits 0 and the run file\'s train claim is null', () => {
  const root = holdingTrain();
  const log = join(lkSandbox(), 'hooks.jsonl');
  const r = lkHook('stop', lkStopInput(root, stoppingRun, quietInput), { TMPDIR: lkSandbox(), DEVKIT_HOOK_LOG: log, CLAUDE_PLUGIN_OPTION_LANGUAGE: 'en' });
  assert.equal(r.code, 0, r.err);
  const records = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.deepEqual(records.map((x) => [x.mode, x.decision, x.why]), [['stop', 'allow', 'stopping']]);
  assert.equal(fileOf(root).train.claim, null);
});

// Invariant (AC-5): an item's session hands only a role of its claimed change's script, with that change's brief; with no live claim it hands nothing; the typed session of an items run hands nothing. Layer: `roadmapAgentDecision`. Suite: this file.
test('sessions T-35 hand-off: an item\'s session with no live claim hands nothing, and nothing is marked under way', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { claims: {} });
  const none = agentOf(lkAgentInput(root, itemRun(), PLANNER_TYPE, BRIEF('a')));
  assert.deepEqual([none.decision, none.why], ['refuse', 'no-claim']);
  itemsRun(root, { claims: { a: mineClaim({ session: 'someone-else' }) } });
  assert.equal(agentOf(lkAgentInput(root, itemRun(), PLANNER_TYPE, BRIEF('a'))).why, 'no-claim', 'another session\'s claim');
  assert.deepEqual(fileOf(root).inflight, {});
});

test('sessions T-35 hand-off: an item\'s session with a claim hands the roles of its change\'s script and the researcher, with that change\'s brief only', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { claims: { a: mineClaim() } });
  const hand = (type, brief) => agentOf(lkAgentInput(root, itemRun(), type, brief));
  const planner = hand(PLANNER_TYPE, BRIEF('a'));
  assert.deepEqual([planner.decision, planner.why], ['allow', 'script-role']);
  assert.equal(fileOf(root).inflight.a.agentType, PLANNER_TYPE, 'the stage is under way');
  assert.equal(hand('devkit-core:codebase-researcher', BRIEF('a', 'check')).decision, 'allow');
  const other = hand(PLANNER_TYPE, BRIEF('b'));
  assert.deepEqual([other.decision, other.why, other.change], ['refuse', 'other-change', 'b']);
  assert.equal(hand('general-purpose', BRIEF('a')).decision, 'refuse');
  assert.equal(hand(PLANNER_TYPE, 'do something').decision, 'refuse', 'no brief');
});

test('sessions T-35 hand-off: the typed session of an items run hands nothing; a subagent\'s own hand-off stays allowed', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { claims: { a: mineClaim() } });
  const typed = agentOf(lkAgentInput(root, lkRun(2), PLANNER_TYPE, BRIEF('a')));
  assert.deepEqual([typed.decision, typed.why], ['refuse', 'conducted']);
  assert.deepEqual(fileOf(root).inflight, {}, 'nothing is marked under way');
  const sub = agentOf(lkAgentInput(root, itemRun(), PLANNER_TYPE, BRIEF('a'), { agent_type: 'devkit-core:tdd-implementer', agent_id: 'agent-0001' }));
  assert.deepEqual([sub.decision, sub.why], ['allow', 'subagent']);
});

// Invariant (session-per-change-doc AC-5): each refusal of a conducted run's hand-off names the item session, and no tick. Layer: roadmapAgentDecision. Suite: this file.
test('session-per-change-doc AC-5 hand-off: each refusal of a conducted run\'s hand-off names the item session and no tick', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  const refusalOf = (transcript, brief, claims) => {
    itemsRun(root, { claims });
    return agentOf(lkAgentInput(root, transcript, PLANNER_TYPE, brief));
  };
  const cases = [
    ['conducted', refusalOf(lkRun(2), BRIEF('a'), { a: mineClaim() })],
    ['no-claim', refusalOf(itemRun(), BRIEF('a'), {})],
    ['no-brief', refusalOf(itemRun(), 'do something', { a: mineClaim() })],
    ['other-change', refusalOf(itemRun(), BRIEF('b'), { a: mineClaim() })],
  ];
  for (const [why, got] of cases) {
    assert.deepEqual([got.decision, got.why], ['refuse', why]);
    assert.match(got.reason, why === 'conducted' ? /the item sessions/ : /(an|this) item's/, why);
    assert.doesNotMatch(got.reason, /tick|driver/i, why);
  }
});

// Invariant (merge of origin/main, overlap-mediator H-9 joined with D-11): the read-only overlap mediator is handed by a driver's session (an item's) holding its change's claim, with that change's brief, outside the stages; the typed session of an items run, an item's session with no claim or with another change's brief hands it no more than any role. Layer: `roadmapAgentDecision`. Suite: this file.
test('sessions T-35 hand-off: an item\'s session with a claim hands the overlap mediator with its change\'s brief, allowed as mediator, and nothing is marked under way', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { claims: { a: mineClaim() } });
  const mediate = (id) => `Change ${id} (devkit script), stage overlap: mediate group a+b.\n{"key":"a+b"}`;
  for (const type of ['devkit-openspec:overlap-mediator', 'overlap-mediator']) {
    const d = agentOf(lkAgentInput(root, itemRun(), type, mediate('a')));
    assert.deepEqual([d.decision, d.why, d.change], ['allow', 'mediator', 'a'], type);
  }
  assert.deepEqual(fileOf(root).inflight, {}, 'nothing is marked under way');
  const other = agentOf(lkAgentInput(root, itemRun(), 'devkit-openspec:overlap-mediator', mediate('b')));
  assert.deepEqual([other.decision, other.why, other.change], ['refuse', 'other-change', 'b'], 'another change\'s brief');
});

test('sessions T-35 hand-off: the typed session of an items run and an item\'s session with no claim hand the overlap mediator no more than a stage role', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  const brief = 'Change a (devkit script), stage overlap: mediate group a+b.\n{"key":"a+b"}';
  itemsRun(root, { claims: { a: mineClaim() } });
  const typed = agentOf(lkAgentInput(root, lkRun(2), 'devkit-openspec:overlap-mediator', brief));
  assert.deepEqual([typed.decision, typed.why], ['refuse', 'conducted'], 'the typed session');
  itemsRun(root, { claims: {} });
  const none = agentOf(lkAgentInput(root, itemRun(), 'devkit-openspec:overlap-mediator', brief));
  assert.deepEqual([none.decision, none.why], ['refuse', 'no-claim'], 'an item\'s session with no live claim');
});

test('sessions T-35 hand-off: the typed session of an ended items run is no conducted run: it is not refused as conducted', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  itemsRun(root, { ended: { why: 'done', at: minutes(-1), task: null } });
  assert.notEqual(agentOf(lkAgentInput(root, lkRun(2), PLANNER_TYPE, BRIEF('a'))).why, 'conducted');
});

// ---------------------------------------------------------------- the other readers of a conducted run (D-11, T-37, T-41)

const ENDED = { why: 'done', at: minutes(-1), task: null };
const ownerLine = (over = {}) => ({ gate: 'approval', questions: [], request: null, summary: null, at: minutes(0), shown: [], pushedAt: null, ...over });
// The project of one open change `a` whose default run file is `patch` over an items run (`a`'s session recorded).
const itemsProject = (patch = {}) => {
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  putRun(root, { ...emptyRun(), queue: ['a'], places: 1, items: { a: ITEM() }, ...patch });
  return root;
};
const watchOf = (root, sleep) => runCommand(['owner-watch', '--session', 'W1', '--interval', '5', ...FLAGS], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH, sleep });
const NO_SLEEP = async () => { throw new Error('a run that is over needs no sleep'); };

// Invariant (AC-5): the owner-watch goes on while a run is conducted, an items run included, and ends `no-task` when none is. Layer: `ownerWatchCmd`. Suite: this file.
test('sessions T-37 owner-watch: an items run keeps the watch until a line the session was not shown appears', async () => {
  const root = itemsProject();
  let naps = 0;
  const r = await watchOf(root, async () => { naps += 1; if (naps === 2) patchFile(root, 'default', (run) => ({ ...run, ownerWaits: { a: ownerLine() } })); });
  assert.deepEqual([r.code, jsonOf(r.stdout).ended, naps], [0, 'line', 2], 'it went on watching until the line');
});

test('sessions T-37 owner-watch: an ended items run and a run that holds no item end the watch no-task', async () => {
  const ended = await watchOf(itemsProject({ ended: ENDED }), NO_SLEEP);
  assert.equal(jsonOf(ended.stdout).ended, 'no-task', 'an ended items run');
  const bare = await watchOf(itemsProject({ items: {} }), NO_SLEEP);
  assert.equal(jsonOf(bare.stdout).ended, 'no-task', 'no task and no item');
});

// Invariant (AC-5): the test slots and caps of a run apply to its items run; a run that is over leaves the command uncapped. Layer: `testRunCmd`. Suite: this file.
test('sessions T-37 test-run: an items run caps the command\'s files at once, an ended one and one with no item do not', async () => {
  const capOf = async (patch) => {
    const root = itemsProject({ capacity: { suites: 1, gates: 1, concurrency: 3, at: minutes(0) }, ...patch });
    const out = join(tmpFolder('devkit-sessions-out-'), 'cap.txt');
    const env = { ...cleanEnvLoop, DEVKIT_STATE_DIR: tmpFolder('devkit-sessions-state-') };
    delete env.DEVKIT_TEST_CONCURRENCY;
    const r = await runCommand(['test-run', '--change', 'a', '--kind', 'suite', ...FLAGS, '--', `printf %s "$DEVKIT_TEST_CONCURRENCY" > ${out}`], { cwd: root, env, gh: OFFLINE_GH });
    assert.equal(r.code, 0, r.stderr);
    return readFileSync(out, 'utf8');
  };
  assert.equal(await capOf({}), '3', 'an items run');
  assert.equal(await capOf({ ended: ENDED }), '', 'an ended items run');
  assert.equal(await capOf({ items: {} }), '', 'no task and no item');
});

// Invariant (AC-5): `next --start-anyway` is recorded in a conducted run, an items run included, and in no other. Layer: `recordStartAnyway`. Suite: this file.
test('sessions T-37 start anyway: an items run records the changes the load holds, an ended one and one with no item record none', () => {
  const heldByLoad = { a: hold('load', { at: minutes(-1) }) };
  const anywayOf = (patch) => {
    const root = itemsProject({ holds: heldByLoad, ...patch });
    const r = cmd(root, ['next', ...FLAGS, '--start-anyway'], { load: 95 });
    assert.equal(r.code, 0, r.stdout);
    return fileOf(root).anyway;
  };
  assert.deepEqual(anywayOf({}), ['a'], 'an items run');
  assert.deepEqual(anywayOf({ ended: ENDED }), [], 'an ended items run');
  assert.deepEqual(anywayOf({ items: {} }), [], 'no task and no item');
});

// Invariant (AC-5): a change's state reads the run's holds and lines when the run is conducted, an items run included. Layer: `runFactsOf`. Suite: this file.
test('sessions T-37 runFactsOf: an items run is conducted for a change on the roadmap, an ended one, one with no item and a change off the roadmap are not; facts with no items field read as before', () => {
  const read = (patch) => { const root = itemsProject(patch); return readRun(runFilePath(root)); };
  assert.equal(runFactsOf(read({}), 'a', { onRoadmap: true }).conducted, true, 'an items run');
  assert.equal(runFactsOf(read({}), 'a', { onRoadmap: false }).conducted, false, 'a change off the roadmap');
  assert.equal(runFactsOf(read({ ended: ENDED }), 'a', { onRoadmap: true }).conducted, false, 'an ended items run');
  assert.equal(runFactsOf(read({ items: {} }), 'a', { onRoadmap: true }).conducted, false, 'no task and no item');
  assert.equal(runFactsOf({ task: TASK, holds: {} }, 'a', { onRoadmap: true }).conducted, false, 'facts that name a task and no items');
  assert.equal(runFactsOf({ holds: {} }, 'a', { onRoadmap: true }).conducted, false, 'facts that name neither');
});

// Invariant (AC-5): the board shows the owner the rows of a conducted run, an items run included: a line answered in the session the run was typed in says so. Layer: the board's `stateRow`. Suite: this file.
test('sessions T-37 board: an items run shows its owner line as a conducted run does; an ended one does not', () => {
  const lineHere = render('en', 'status-owner-here');
  const waiting = { holds: { a: hold('owner', { at: minutes(-1) }) }, ownerWaits: { a: ownerLine() } };
  const board = (patch) => cmd(itemsProject({ ...waiting, ...patch }), ['status', ...FLAGS]).stdout;
  assert.ok(board({}).includes(lineHere), 'an items run');
  assert.ok(!board({ items: {}, task: TASK }).includes(lineHere), 'a run file that records only a task');
  assert.ok(!board({ ended: ENDED }).includes(lineHere), 'an ended items run');
  assert.ok(!board({ items: {} }).includes(lineHere), 'no task and no item');
});

// How the board says a ready change goes on (board-next-tick-wording): the text board of `itemsProject`, and `a`'s row under its under-way heading.
const boardRunningOf = (root, lang) => {
  const r = cmd(root, ['status', '--lang', lang, '--load-limit', '80']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const lines = r.stdout.split('\n');
  const from = lines.indexOf(render(lang, 'status-running'));
  assert.ok(from >= 0, `${lang}: the board has no under-way block\n${r.stdout}`);
  const to = lines.findIndex((line, i) => i > from && !line.startsWith('  '));
  return lines.slice(from + 1, to < 0 ? lines.length : to).join('\n');
};
const rowOf = (id, text) => new RegExp(`^ {2}${id} +${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm');
const rowOfA = (text) => rowOf('a', text);

// Invariant (AC-1): in an items run, a ready change whose item holds a live session reads that it goes on in that session, not at a tick; its state and reason stay as they were.
// Layer: the board's `stateRow`. Suite: roadmap-loop-sessions.
test('sessions board wording: an item with a live session reads that the change goes on in its own session, and its state is unchanged', () => {
  const root = itemsProject();
  for (const [lang, tickWord] of [['en', 'tick'], ['pt-BR', 'disparo']]) {
    const running = boardRunningOf(root, lang);
    assert.match(running, rowOfA(render(lang, 'running.item-session')), lang);
    assert.ok(!running.split('\n').find((line) => /^ {2}a /.test(line)).includes(tickWord), `${lang}: ${running}`);
    const r = cmd(root, ['status', '--board', '--lang', lang, '--load-limit', '80']);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const row = JSON.parse(r.stdout).roadmaps.find((x) => x.name === 'default').groups.inProgress.find((x) => x.id === 'a');
    assert.deepEqual([row.state.state, row.state.reason], ['running', { code: 'ready', text: render(lang, 'running.ready') }], lang);
  }
});

// Invariant (AC-2): in an items run, a ready change with no live session (lost, refused, not started yet, or no item of the run) reads that it has none and what to type.
// Layer: the board's `stateRow`. Suite: roadmap-loop-sessions.
test('sessions board wording: an item with no live session reads that the change has no session and what to type', () => {
  const variants = {
    lost: { a: ITEM({ lost: minutes(-1) }) },
    refused: { a: ITEM({ session: null, refused: 'too many open sessions' }) },
    'not started yet': { a: ITEM({ session: null }) },
    'no item of the run': { b: ITEM({ session: 'local_b' }) },
  };
  for (const [variant, items] of Object.entries(variants)) {
    const root = itemsProject({ items });
    for (const lang of ['en', 'pt-BR']) assert.match(boardRunningOf(root, lang), rowOfA(render(lang, 'running.item-no-session', { command: '/devkit roadmap' })), `${variant}, ${lang}`);
  }
});

// Invariant (tick-leftover-code-removal AC-2): a run file that records only a task, left by an earlier version, is no conducted run on the board: its ready change reads neither a tick's words
// nor an item session's. Layer: the board's `stateRow`. Suite: roadmap-loop-sessions.
test('sessions board wording: a run file that records only a task is no conducted run on the board', () => {
  const [root, without] = [itemsProject({ items: {}, task: TASK }), itemsProject({ items: {} })];
  for (const lang of ['en', 'pt-BR']) {
    const board = (at) => cmd(at, ['status', '--lang', lang, '--load-limit', '80']).stdout;
    const text = board(root);
    assert.ok(text.length > 0, lang);
    assert.equal(text, board(without), `${lang}: the task changes a row`);
    assert.doesNotMatch(text, /next tick|próximo disparo/, lang);
    for (const row of [render(lang, 'running.item-session'), render(lang, 'running.item-no-session', { command: '/devkit roadmap' })]) assert.ok(!text.includes(row), `${lang}: ${text}`);
  }
});

// Invariant (AC-1, AC-2): each session row has its own text in each language. Layer: `MESSAGES`, through `render`. Suite: roadmap-loop-sessions.
test('sessions board wording: the two session texts exist in both languages', () => {
  const texts = {
    'running.item-session': ['goes on in its own session', 'segue na própria sessão'],
    'running.item-no-session': ['has no session: type /devkit roadmap again to start one', 'não tem sessão: digite /devkit roadmap de novo para abrir uma'],
  };
  // The default roadmap's command renders the default row byte for byte; `running.item-session` takes no parameter and ignores it.
  const bare = { command: '/devkit roadmap' };
  for (const [key, [en, pt]] of Object.entries(texts)) {
    assert.deepEqual([render('en', key, bare), render('pt-BR', key, bare)], [en, pt], key);
    assert.notEqual(en, pt, key);
  }
  const named = { command: '/devkit roadmap alpha' };
  assert.deepEqual([render('en', 'running.item-no-session', named), render('pt-BR', 'running.item-no-session', named)],
    ['has no session: type /devkit roadmap alpha again to start one', 'não tem sessão: digite /devkit roadmap alpha de novo para abrir uma']);
});

// Invariant (AC-2): a ready change of a named roadmap with no session reads the command that names its roadmap; the default roadmap's row on the same board stays byte for byte.
// Layer: the board's `stateRow` and `boardPlaces`. Suite: roadmap-loop-sessions.
test('sessions board wording: a change of a named roadmap with no session reads the command with its name, and the default row stays', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) }, { roadmap: roadmapText('[ ] a') });
  addOpen(root, 'a');
  addOpen(root, 'a1');
  putRun(root, { ...emptyRun(), queue: ['a'], places: 1, items: { a: ITEM({ session: null }) } });
  putRun(root, { ...emptyRun(), queue: ['a1'], places: 1, items: { a1: ITEM({ session: null }) } }, 'alpha');
  for (const lang of ['en', 'pt-BR']) {
    const where = render(lang, 'running.item-no-session', { command: '/devkit roadmap alpha' });
    assert.match(boardRunningOf(root, lang), rowOf('a1', render(lang, 'status-roadmap-row', { where, name: 'alpha' })), lang);
  }
  const en = boardRunningOf(root, 'en');
  assert.match(en, rowOf('a1', 'has no session: type /devkit roadmap alpha again to start one · roadmap alpha'));
  assert.match(en, rowOfA('has no session: type /devkit roadmap again to start one'));
});

// Invariant (T-40, D-14, AC-8): the documents say that a typed run starts one waiting session per item and orders each, and that the scheduled task is left only by an earlier run.
// Layer: documents. The ADR's status and the owner's acceptance are not read here.
const REPO = join(HOOKS_DIR, '..', '..', '..');
const docOf = (...parts) => readFileSync(join(REPO, ...parts), 'utf8');
// The train's join numbers the record (`adr/0053-roadmap-run-preopens-sessions.md`) and rewrites every reference, so the link target
// is read with or without the four-digit number.
const ADR_LINK = /\]\(adr\/(\d{4}-)?roadmap-run-preopens-sessions\.md\)/;

test('sessions T-40 flow page: the roadmap section cites the new ADR, has the item sessions paragraph and says a typed run holds no scheduled task; the conductor paragraph is gone', () => {
  const flow = docOf('docs', 'openspec-flow.md');
  const start = flow.indexOf('## The roadmap coordinator');
  const section = flow.slice(start, flow.indexOf('\n## ', start + 3));
  const paragraphs = section.split('\n\n');
  const first = paragraphs[1];
  assert.ok(ADR_LINK.test(first) && first.includes('[ADR 0044]'), 'the first paragraph cites both ADRs');
  assert.ok(!first.includes('creates one scheduled task of the app'), 'the first paragraph no longer says the typed command creates a task');
  const sessions = paragraphs.find((p) => p.startsWith('**The item sessions.**'));
  assert.ok(sessions, 'the item sessions paragraph exists');
  assert.equal(paragraphs[2], sessions, 'it follows the first paragraph');
  for (const word of ['start_session', 'list_sessions', 'get_session', 'SendMessage', 'wake_when_done', 'deleted in the app']) assert.ok(sessions.includes(word), `it names ${word}`);
  const end = paragraphs.find((p) => p.startsWith('**The end of the run and the cleanup.**'));
  assert.match(end, /typed run holds no scheduled task/);
  assert.ok(!section.includes('**The conductor ('), 'no paragraph describes a scheduled task that fires');
  assert.ok(flow.includes("a train's pull request (head `train/<n>`) is opened only by the session that holds the train's live claim (in a run of item sessions, the run's session)"));
});

test('sessions T-40 roles, README and the capability Purpose name the item sessions', () => {
  const roles = docOf('docs', 'roles.md').split('\n').find((l) => l.startsWith('- Played today by: The main session running `/devkit roadmap`'));
  assert.match(roles, /starts one session per item and orders each/);
  assert.ok(!roles.includes("creates the run's one scheduled task"));
  const row = docOf('plugins', 'openspec', 'README.md').split('\n').find((l) => l.startsWith('| [`hooks/roadmap-loop.mjs`]'));
  assert.match(row, /`start-session` actions/);
  for (const sub of ['started', 'item-turn', 'conduct', 'lost']) assert.ok(row.includes(`\`${sub}\``), `the row names ${sub}`);
  const spec = docOf('openspec', 'specs', 'roadmap-conductor', 'spec.md');
  const purposeAt = spec.indexOf('## Purpose');
  const purpose = spec.slice(purposeAt, spec.indexOf('\n## ', purposeAt + 3));
  assert.match(purpose, /one waiting session per item/);
  assert.match(purpose, /remain only for a task an earlier run left/);
});

// Invariant: the flow page says, right after "Where you answer", that a dispute is never delegated. Layer: documents. Suite: this file.
test('dispute-end AC-1 flow page: the paragraph after Where you answer says a dispute is never delegated', () => {
  const paragraphs = docOf('docs', 'openspec-flow.md').split('\n\n');
  const at = paragraphs.findIndex((p) => p.startsWith('**Where you answer.**'));
  assert.ok(at >= 0, 'the Where you answer paragraph exists');
  assert.ok(paragraphs[at].includes('Only your own edit changes that file.'), 'Where you answer keeps its last sentence');
  const next = paragraphs[at + 1] ?? '';
  assert.ok(next.startsWith('**A dispute is never delegated.**'), `the next paragraph starts with the dispute rule, not: ${next.slice(0, 60)}`);
  const words = ['`stop-review-deadlock`', 'is always a line for you', '`## Delegations` names no `dispute` gate', 'a `- dispute:` line there is not read', 'a `review-round` delegation is not applied to it'];
  const missing = words.filter((w) => !next.includes(w));
  assert.deepEqual(missing, [], `the paragraph lacks: ${missing.join(' | ')}`);
});

// ---------------------------------------------------------------- session-titles: the skill and the documents (design D-11, D-12)

const TITLE_LOOP = 'The session\'s own title is set only by a `/devkit change` session and by an item\'s session: the run\'s session, the train\'s session and a CompozyOS run never set their own, whatever an action they read carries (the run\'s session renames item sessions only through `rename` actions). A `/devkit change` session sets it when an action carries a `sessionTitle`, or the `reply` of an end it declares prints a last line `devkit-title: <title>` (a line never shown to the owner), that differs from the last title this session set or tried to set; an item\'s session sets the titles its own part names. It is set once with the app\'s `mcp__ccd_session_mgmt__set_session_title`, `{ "session_id": "self", "title": "<the title, exactly>" }`, loading the tool first with the ToolSearch query `select:mcp__ccd_session_mgmt__set_session_title`. It is set before the action that carries it is carried out, so that the session shows the new stage while a long action, such as an `agent` action\'s stage agent, runs. When the tool does not load, errs or is refused (the person renamed the session by hand), say nothing about it and do not call it again for that title. Only the main session sets it, never a subagent; an action with no `sessionTitle` changes nothing.';
const TITLE_ITEM = 'The session\'s title is set as the `## Loop` part of this file says, for every `sessionTitle` that `helper-next`, `request` or `owner-wait` prints and every last line `devkit-title: <title>` that a `reply` prints, each time one is printed and with no comparison with the last title this session set: the run file gives one only to the item\'s own session, and only when it differs from the last title the run gave that session.';
const TITLE_RENAME = '`rename` with `mcp__ccd_session_mgmt__set_session_title`, `{ "session_id": "<to>", "title": "<title>" }` exactly as given, loaded with the ToolSearch query `select:mcp__ccd_session_mgmt__set_session_title`, one call per action, saying nothing and calling nothing again for that action when the tool does not load, errs or is refused;';
const TITLE_KEPT = 'the run does not close them (no host tool closes a session) and renames them only through `rename` actions';

test('session-titles T25 AC-6 skill: the loop sets the session\'s own title, an item\'s session through it, the run\'s session by rename actions, and no other part', () => {
  const md = skillMd();
  assert.ok(sectionOf(md, '\n## Loop', '\n## Owner gates').includes(TITLE_LOOP), 'the loop part');
  const claim = itemPart().split('\n').find((l) => l.startsWith('- `claim`:'));
  assert.ok(claim?.endsWith(TITLE_ITEM), claim);
  const step = typedPart().split('\n').find((l) => l.startsWith('5. Run `node'));
  assert.ok(step?.includes(TITLE_RENAME), step);
  assert.ok(step.includes(TITLE_KEPT), step);
  const rest = md.replace(TITLE_LOOP, '').replace(TITLE_RENAME, '');
  assert.equal(rest.includes('set_session_title'), false, 'the tool is named nowhere else');
});

// Each record's Note after its citation, which reads by name until the delivery numbers the decision.
const TITLE_NOTES = [
  ['0013-the-roadmap-coordinator-is-the-owners-session.md', ' decision 9 adds the field `titles` to each roadmap\'s run file, and removes none.'],
  ['0014-each-roadmap-change-runs-in-a-session-of-its-own.md', ' amends decision 3, as ADR 0017 and ADR 0020 amended it: a change session\'s title is `<mark> <machine> · <stage> · <change id>`, with no stage icon; the stage icons stay those of the state\'s own title, which the board shows. Decisions 1, 2 and 4 to 6 are unchanged.'],
  ['0017-a-change-state-is-derived-in-one-place.md', ' amends decision 4: its form is the state\'s own title (`state.title`), which the board, the state command, the status line and the panels show; the title a session is given is that record\'s `<mark> <machine> · <stage> · <change id>`. Decisions 1 to 3 are unchanged.'],
  ['0020-a-change-can-run-on-another-machine.md', ' amends decision 8 for the title a session is given: a change waiting for a place carries the waiting mark 💤 and its stage word; the state\'s own title stays `⏳ <id>`. The other decisions are unchanged.'],
  ['0054-roadmap-run-preopens-sessions.md', ' amends decision 7: the run\'s session\'s turns also print a `rename` for each idle item session whose title moved, and the start of an item\'s session gives the waiting title in place of `devkit: <id>`; an item\'s session sets its own title again. The other decisions are unchanged.'],
];
const TITLE_CITE = /ADR (?:\[session-titles-show-stage\]|\d{4}) \((?:\d{4}-)?session-titles-show-stage\.md\)/;

test('session-titles T26 AC-6 AC-7 AC-8 documents: the flow page names the marks and the run file\'s titles, and each of the five records holds its Note', () => {
  const flow = docOf('docs', 'openspec-flow.md');
  const paragraph = (start) => flow.split('\n\n').find((p) => p.startsWith(start)) ?? '';
  for (const mark of ['🏃', '💤', '🙋', '🚂', '🏁']) assert.ok(paragraph('**A session per change.**').includes(mark), mark);
  assert.ok(paragraph('**The run file.**').includes('`titles`'));
  for (const [file, text] of TITLE_NOTES) {
    const record = docOf('docs', 'adr', file).replace(/\n(?!\n)/g, ' ');
    const note = record.split('\n').map((l) => l.trim()).find((l) => l.startsWith('Note (session-titles-show-stage, 2026-12-12): '));
    assert.ok(note, `${file}: the Note`);
    assert.equal(note.replace(TITLE_CITE, 'CITED'), `Note (session-titles-show-stage, 2026-12-12): CITED${text}`, file);
  }
});

// ---------------------------------------------------------------- session-titles, review round 1: the ends' titles, the archived key, the stopping run (design D-13 to D-16)

// An items run whose item `a` is at its plan stage, ordered, its claim held by the UUID session, `titles.a` as given.
const openItem = (title, over = {}) => {
  const root = itemsRoot(['a'], { orders: { a: ORDER() }, claims: { a: fresh(UUID) }, titles: { a: titleRec('a', title) }, ...over });
  atPlan(root, 'a');
  return root;
};
const helperNextOut = (root, session, opts = {}) => jsonOf(cmd(root, ['helper-next', '--change', 'a', '--session', session, ...FLAGS], opts).stdout);
const recordedAs = (root) => { const r = fileOf(root).titles.a; return [r.session, r.title]; };
// A flow 3 `devkit-lite` change `a` on its own branch, its plan written and not approved, in an items run with no standing answers.
const liteApprovalItem = (title) => {
  const root = projectWith(roadmapText('[ ] a'), { config: 'schema: devkit-lite\nship:\n  devkit-lite: pr\n' });
  git(root, 'checkout', '-q', '-b', 'a');
  const c0 = git(root, 'rev-parse', 'HEAD');
  const dir = 'openspec/changes/a';
  putFiles(root, {
    [`${dir}/.openspec.yaml`]: 'schema: devkit-lite\nx-devkit-flow: 3\n',
    [`${dir}/requirements.md`]: `${head('requirements', c0)}# requirements\n`,
    [`${dir}/proposal.md`]: `${head('proposal', c0)}# proposal\n`,
    [`${dir}/specs/s/spec.md`]: `${head('specs', c0)}# specs\n`,
    [`${dir}/tasks.md`]: `${head('tasks', c0)}# Tasks\n\n- [ ] 1.1 a\n`,
  });
  commitAll(root, 'plan a');
  putRun(root, { ...emptyRun(), queue: ['a'], places: 1, items: { a: ITEM() }, orders: { a: ORDER() }, claims: { a: fresh(UUID) }, titles: { a: titleRec('a', title) } });
  return root;
};

test('session-titles T27 AC-2 AC-6 helper-next: the end at the plan approval gives the item\'s own session the title of a person\'s wait', () => {
  const M = thisBox();
  const root = liteApprovalItem(fitTitle(`🏃 ${M} · plan · a`));
  const out = helperNextOut(root, UUID);
  assert.deepEqual([out.kind, out.end?.state, out.stage], ['end', 'waiting-for-owner', 'approval'], JSON.stringify(out));
  assert.equal(out.sessionTitle, fitTitle(`🙋 ${M} · plan · a`));
  assert.deepEqual(recordedAs(root), ['local_a', fitTitle(`🙋 ${M} · plan · a`)]);
});

test('session-titles T28 AC-2 AC-6 helper-next: a change held for the load gives the item\'s own session the waiting title', () => {
  const M = thisBox();
  const root = upChange({ run: { queue: ['a'], places: 1, items: { a: ITEM() }, orders: { a: ORDER() }, claims: { a: fresh(UUID) }, titles: { a: titleRec('a', fitTitle(`🏃 ${M} · build · a`)) } } });
  approve(root);
  const out = helperNextOut(root, UUID, { load: 95 });
  assert.deepEqual([out.kind, out.end?.state, out.end?.why, out.stage], ['end', 'running', 'load', 'implementation'], JSON.stringify(out));
  assert.equal(out.sessionTitle, fitTitle(`💤 ${M} · build · a`));
  assert.deepEqual(recordedAs(root), ['local_a', fitTitle(`💤 ${M} · build · a`)]);
});

test('session-titles T29 AC-7 conduct: an ordered item with no hold and no live claim is not renamed', () => {
  const M = thisBox();
  const merged = titleRec('o', fitTitle(`🚂 ${M} · delivery #12 · o`));
  const root = itemsRoot(['o', 'a'], { orders: { o: ORDER({ session: sessionOf('o') }) }, titles: { o: merged, a: titleRec('a', 'devkit: a') } });
  assert.deepEqual(renamesOf(conducted(conduct(root)).actions), [renameTo('a', fitTitle(`💤 ${M} · request · a`))]);
  assert.deepEqual(fileOf(root).titles.o, merged);
});

test('session-titles T32 AC-7 run file: the same title is recorded again for another session, once', () => {
  const title = '🏃 box-a · plan · a';
  const run = { ...emptyRun(), titles: { a: { session: 'local_a', title, at: minutes(-10) } } };
  const at = minutes(0);
  assert.equal(giveTitle(run, 'a', 'local_b', title, at), true);
  assert.deepEqual(run.titles.a, { session: 'local_b', title, at });
  assert.equal(giveTitle(run, 'a', 'local_b', title, at), false);
});

test('session-titles T33 AC-3 AC-7 conduct: the rename of an archived item keeps the task key, and an item with no task gets none', () => {
  const M = thisBox();
  const keyed = 'proj-482-add-login';
  const root = itemsRoot([keyed, 'c2'], { titles: { [keyed]: titleRec(keyed, `devkit: ${keyed}`), c2: titleRec('c2', 'devkit: c2') } });
  const requirements = (id, request) => {
    archive(root, id, '2026-12-12');
    putFiles(root, { [`openspec/changes/archive/2026-12-12-${id}/requirements.md`]: `# Requirements\n\n## Request\n\n${request}\n` });
  };
  requirements(keyed, 'Jira: PROJ-482 https://example.atlassian.net/browse/PROJ-482');
  requirements('c2', 'A request with no task.');
  assert.deepEqual(renamesOf(conducted(conduct(root)).actions), [
    renameTo(keyed, fitTitle(`🏁 ${M} · archiving · PROJ-482 · add-login`)), renameTo('c2', fitTitle(`🏁 ${M} · archiving · c2`)),
  ]);
});

test('session-titles T35 AC-2 AC-6 commands that end an item\'s drive: each gives the session with an order the title of the state it records', () => {
  const M = thisBox();
  const before = fitTitle(`🏃 ${M} · build · a`);
  const person = fitTitle(`🙋 ${M} · build · a`);
  const waiting = fitTitle(`💤 ${M} · build · a`);
  const draft = (middle) => {
    const file = join(tmpFolder('devkit-titles-draft-'), 'draft.md');
    writeFileSync(file, `# Request: x\n\n## Question\nOne line.\n\n## ${middle}\nOne line.\n\n## Recommendation\nOne line.\n`);
    return file;
  };
  const ownerWait = (root) => {
    const r = cmd(root, ['owner-wait', '--change', 'a', '--gate', 'grill', '--question', 'q', ...FLAGS]);
    assert.equal(r.code, 0, r.stdout);
    return jsonOf(r.stdout);
  };
  const request = (root, gate, middle) => {
    const r = cmd(root, ['request', '--change', 'a', '--gate', gate, '--file', draft(middle), ...FLAGS]);
    assert.equal(r.code, 0, r.stdout);
    return jsonOf(r.stdout);
  };
  const recorded = (root, title, name) => assert.deepEqual(recordedAs(root), ['local_a', title], name);

  const asked = openItem(before);
  assert.equal(ownerWait(asked).sessionTitle, person, 'owner-wait');
  recorded(asked, person, 'owner-wait');

  const decision = openItem(before);
  assert.equal(request(decision, 'decision', 'Facts').sessionTitle, person, 'request');
  recorded(decision, person, 'request');

  const delegated = openItem(before);
  putFiles(delegated, { 'openspec/standing-answers.md': '## Delegations\n- approval: delegated to Kaue: "approve plans"\n' });
  const out = request(delegated, 'approval', 'Summary');
  assert.deepEqual([out.delegated, out.sessionTitle], [true, waiting], 'a delegated request');
  recorded(delegated, waiting, 'a delegated request');

  const red = openItem(before);
  const reply = cmd(red, ['reply', 'blocked', ...FLAGS, '--param', 'id=a', '--param', 'why=tests-red', '--param', 'phase=1']);
  assert.equal(reply.code, 0, reply.stdout);
  const lines = reply.stdout.trimEnd().split('\n');
  assert.deepEqual([lines[0], lines.at(-1)], ['devkit-end: a blocked', `devkit-title: ${person}`], 'reply');
  recorded(red, person, 'reply');

  const none = [
    ['no order', openItem(before, { orders: {} })],
    ['a lost session', openItem(before, { items: { a: ITEM({ lost: minutes(-1) }) } })],
    ['the same title', openItem(person)],
  ];
  for (const [name, root] of none) {
    const record = fileOf(root).titles.a;
    assert.equal('sessionTitle' in ownerWait(root), false, name);
    assert.deepEqual(fileOf(root).titles.a, record, name);
  }
});

test('session-titles T36 AC-2 AC-6 change-loop reply: an item\'s end is recorded and printed once, another change prints it and records nothing', () => {
  const M = thisBox();
  const before = fitTitle(`🏃 ${M} · plan · a`);
  const person = fitTitle(`🙋 ${M} · plan · a`);
  const reply = (root) => {
    const r = changeLoopModule.main(['reply', 'blocked', '--param', 'id=a', '--param', 'why=base-conflict', '--param', 'error=x', '--lang', 'en'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH });
    assert.equal(r.code, 0, r.stdout);
    return r.stdout.trimEnd().split('\n');
  };

  const item = openItem(before);
  const first = reply(item);
  assert.deepEqual([first[0], first.at(-1)], ['devkit-end: a blocked', `devkit-title: ${person}`]);
  assert.deepEqual(recordedAs(item), ['local_a', person]);
  const record = fileOf(item).titles.a;
  assert.equal(reply(item).some((l) => l.startsWith('devkit-title:')), false, 'the same title is not printed twice');
  assert.deepEqual(fileOf(item).titles.a, record);

  const other = openItem(before, { orders: {} });
  const untouched = fileOf(other).titles.a;
  assert.equal(reply(other).at(-1), `devkit-title: ${person}`, 'a change with no order');
  assert.deepEqual(fileOf(other).titles.a, untouched);
});

test('session-titles T37 AC-2 AC-6 helper-next: a drive the run already stops gives the item\'s own session the waiting title, and no other', () => {
  const M = thisBox();
  const before = fitTitle(`🏃 ${M} · plan · a`);
  const waiting = fitTitle(`💤 ${M} · plan · a`);
  const stopped = (over = {}) => openItem(before, { stopping: true, ...over });
  const call = (root, session) => {
    const out = helperNextOut(root, session);
    assert.deepEqual([out.kind, out.end?.state], ['end', 'stopping'], JSON.stringify(out));
    return out;
  };
  const root = stopped();
  assert.equal(call(root, UUID).sessionTitle, waiting);
  assert.deepEqual(recordedAs(root), ['local_a', waiting]);
  assert.equal(fileOf(root).claims.a, undefined, 'the claim goes');

  for (const [name, over, session] of [['another session than the claim\'s', {}, 'local_a'], ['no order', { orders: {} }, UUID]]) {
    const other = stopped(over);
    const record = fileOf(other).titles.a;
    assert.equal('sessionTitle' in call(other, session), false, name);
    assert.deepEqual(fileOf(other).titles.a, record, name);
  }
});

test('session-titles T38 AC-2 AC-6 helperNext: a run that becomes stopping during the call gives the item\'s own session the waiting title, and no other', () => {
  const M = thisBox();
  const before = fitTitle(`🏃 ${M} · plan · a`);
  const waiting = fitTitle(`💤 ${M} · plan · a`);
  // The run file's lock is held before the call: the first wait for it marks the run stopping and releases it, so only the read under the lock sees the stop.
  const call = (session) => {
    const root = openItem(before);
    const lock = runLockPath(runFilePath(root));
    writeFileSync(lock, '');
    let waits = 0;
    const lockSleep = () => {
      waits += 1;
      if (waits > 1) return;
      patchFile(root, 'default', (run) => ({ ...run, stopping: true }));
      rmSync(lock, { force: true });
    };
    const record = fileOf(root).titles.a;
    const out = loopModule.helperNext(root, 'a', { session, lockSleep, lang: 'en', env: cleanEnvLoop, gh: OFFLINE_GH });
    assert.ok(waits > 0, `${session}: the run became stopping while the call waited for the lock`);
    assert.deepEqual([out.kind, out.end?.state], ['end', 'stopping'], JSON.stringify(out));
    return { root, out, record };
  };
  const own = call(UUID);
  assert.equal(own.out.sessionTitle, waiting);
  assert.deepEqual(recordedAs(own.root), ['local_a', waiting]);

  const other = call('local_a');
  assert.equal('sessionTitle' in other.out, false, 'another session than the claim\'s');
  assert.deepEqual(fileOf(other.root).titles.a, other.record);
});

// ---------------------------------------------------------------- the time a hold began (hold-since-keeps-first-at H-1)
// Invariant: a `place`, `load` or `after` hold recorded again keeps the time it began, its `since`; anything else starts a new time; the
// hold's `at` and the wake key stay the last record's.

const hsAgo = (n) => new Date(Date.now() - n * 60_000).toISOString();
const hsSinceOfState = (root, id) => {
  const r = changeLoopMain(['state', '--change', id, '--lang', 'en'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout).changes[0].since;
};
// The ordered item `aa`, open in no checkout (`open` refuses a one-letter id); `starting` names it, so the state command reads it.
const hsOrdered = (extra = {}) => ordered({ queue: ['aa'], items: { aa: ITEM() }, orders: { aa: ORDER() }, starting: ['aa'], ...extra }, ['[ ] aa']);
const hsLoad = (at) => ({ kind: 'load', at, recheckAt: null, params: {} });

// Invariant (AC-1): the claim an item's turn takes from a load hold carries its first time into the next record. Layer: `item-turn` and `helper-next`, read by `state`. Suite: roadmap-loop-sessions.
test('hold-since AC-1 item-turn: a ready load hold\'s claim carries its time, and the next record keeps it in state --change', () => {
  const first = hsAgo(5);
  const root = hsOrdered({ holds: { aa: hsLoad(first) } });
  assert.equal(turnOf(itemTurn(root, 'aa')).claim.change, 'aa');
  assert.deepEqual(fileOf(root).claims.aa.held, { kind: 'load', since: first, after: null });
  assert.deepEqual(helperNextOf(root, 'aa', { load: 95 }).end, { state: 'running', why: 'load' });
  assert.equal(hsSinceOfState(root, 'aa'), first);
});

// Invariant (design D-1): a claim's mark comes from the hold it is taken from, else from this session's own live claim, else there is none. Layer: `itemTurnCmd`. Suite: roadmap-loop-sessions.
test('hold-since D-1 item-turn: this session\'s own live claim taken again keeps its mark, and a claim with no hold carries none', () => {
  const mark = { kind: 'load', since: hsAgo(30), after: null };
  const turn = (extra) => {
    const root = hsOrdered(extra);
    assert.equal(turnOf(itemTurn(root, 'aa')).claim.change, 'aa');
    return fileOf(root).claims.aa;
  };
  assert.deepEqual(turn({ claims: { aa: { ...fresh('local_a'), held: mark } } }).held, mark, 'this session\'s own live claim');
  const first = hsAgo(5);
  assert.deepEqual(turn({ claims: { aa: { ...fresh('local_a'), held: mark } }, holds: { aa: hsLoad(first) } }).held, { kind: 'load', since: first, after: null }, 'the hold\'s mark goes before the claim\'s');
  assert.deepEqual(Object.keys(turn({})), ['session', 'at', 'heartbeat'], 'no claim and no hold');
  assert.deepEqual(Object.keys(turn({ claims: { aa: fresh('local_a') } })), ['session', 'at', 'heartbeat'], 'its own claim with no mark');
  assert.deepEqual(Object.keys(turn({ claims: { aa: { session: 'other', at: minutes(-600), heartbeat: minutes(-600), held: mark } } })), ['session', 'at', 'heartbeat'], 'a stale claim of another session');
});

// Invariant (AC-4): keeping the first time changes no wake-up: the key is the last record's `at`. Layer: `helperEnd`, then `wakeDue`. Suite: roadmap-loop-sessions.
test('hold-since AC-4 wakeDue: a hold recorded again gives the key of its last record, the same as a hold with no since', () => {
  const run = runWith({ orders: { a: ORDER({ claimedAt: minutes(-30) }) }, claims: { a: { ...LIVE, held: { kind: 'load', since: minutes(-30), after: null } } } });
  ROADMAP_LOOP.helperEnd(run, 'a', { kind: 'held', held: { why: 'load' } }, { now: minutes(-1), standing: { answers: [], delegations: {} } });
  const { since: _first, ...bare } = run.holds.a;
  const due = [{ id: 'a', key: `local_a|load@${minutes(-1)}` }];
  assert.deepEqual(wakeDue(run, factsWith(), NOW), due);
  assert.deepEqual(wakeDue({ ...run, holds: { a: bare } }, factsWith(), NOW), due);
});

// ---------------------------------------------------------------- the command to type again, and the stopping row (no-session-lost-names-roadmap)

// The lines `lost` prints for item `id` in en then pt-BR; the lost mark is taken off after each call, so the next one marks it again.
const lostLinesIn = (root, id, roadmap = 'default') => ['en', 'pt-BR'].map((lang) => {
  const r = cmd(root, ['lost', '--roadmap', roadmap, '--change', id, '--lang', lang, '--load-limit', '80']);
  assert.equal(r.code, 0, r.stdout);
  const { lines } = jsonOf(r.stdout);
  patchFile(root, roadmap, (run) => { run.items[id].lost = null; return run; });
  return lines;
});
const rowTextOf = (root, lang, id) => boardRunningOf(root, lang).match(new RegExp(`^ {2}${id} +(.*)$`, 'm'))?.[1];
const noSessionRow = (lang, command) => render(lang, 'running.item-no-session', { command });
const namedRow = (lang, where, name = 'alpha') => render(lang, 'status-roadmap-row', { where, name });
// A round run of round 1 whose item `a` was reported, ordered and claimed, then stopped: the claim keeps the run from ending.
const stopRoundRun = (root) => {
  assert.equal(doRun(root, 'round 1').code, 0);
  started(root, [{ change: 'a', session: 'local_a' }]);
  conduct(root);
  assert.ok(fileOf(root).orders.a, 'a is ordered');
  assert.equal(turnOf(itemTurn(root, 'a', { marker: fileOf(root).items.a.marker })).claim.change, 'a');
  const r = doRun(root, 'stop');
  assert.equal(r.code, 0, r.stdout);
  assert.equal(fileOf(root).ended, null, 'the live claim keeps the run going');
};
const typedWithNoRound = (root) => assert.equal(doRun(root, '', { extra: ['--live', 'local_a'] }).code, 0);

// Invariant (AC-1): the lost line of a named roadmap's item names the command that runs that roadmap. Layer: `lostCmd`. Suite: this file.
test('lost-names AC-1 lost: an item of the named roadmap alpha names /devkit roadmap alpha, in en and pt-BR', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) });
  putRun(root, { queue: ['a1'], items: { a1: ITEM({ session: 'local_a1' }) } }, 'alpha');
  assert.deepEqual(lostLinesIn(root, 'a1', 'alpha'), [
    ['a1 lost its session: type /devkit roadmap alpha again to start a new one.'],
    ['a1 perdeu a sessão: digite /devkit roadmap alpha de novo para abrir uma nova.'],
  ]);
});

// Invariant (AC-1): the default roadmap's lost line stays byte for byte, with no `default` in the command. Layer: `lostCmd`. Suite: this file.
test('lost-names AC-1 lost: an item of the default roadmap names /devkit roadmap, byte for byte, in en and pt-BR', () => {
  const root = itemsRoot(['a']);
  assert.deepEqual(lostLinesIn(root, 'a'), [
    ['a lost its session: type /devkit roadmap again to start a new one.'],
    ['a perdeu a sessão: digite /devkit roadmap de novo para abrir uma nova.'],
  ]);
});

// Invariant (AC-2): the lost line of an item a round run kept names that round, after the roadmap's name when it has one. Layer: `runCmd`, `lostCmd`. Suite: this file.
test('lost-names AC-2 lost: an item kept by a round run names its round, on the default and on a named roadmap', () => {
  const root = projectWith(ROUNDS(['Round 1: a', '[ ] a'], ['Round 2: b', '[ ] b']));
  assert.equal(doRun(root, 'round 1').code, 0);
  started(root, [{ change: 'a', session: 'local_a' }]);
  assert.deepEqual(lostLinesIn(root, 'a'), [
    ['a lost its session: type /devkit roadmap round 1 again to start a new one.'],
    ['a perdeu a sessão: digite /devkit roadmap round 1 de novo para abrir uma nova.'],
  ]);
  const named = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1'], ['Round 2: b', '[ ] a2']) });
  assert.equal(doRun(named, 'alpha round 2').code, 0);
  started(named, [{ change: 'a2', session: 'local_a2' }], 'alpha');
  assert.deepEqual(lostLinesIn(named, 'a2', 'alpha'), [
    ['a2 lost its session: type /devkit roadmap alpha round 2 again to start a new one.'],
    ['a2 perdeu a sessão: digite /devkit roadmap alpha round 2 de novo para abrir uma nova.'],
  ]);
});

// Invariant (AC-2): a round run records its round, lowercased, on each queued item that has a record, the started and the kept; an id held elsewhere gets no record. Layer: `runCmd`.
// Suite: this file.
test('lost-names AC-2 run: a round run records its round on each item of its queue, started and kept', () => {
  const root = projectWith(ROUNDS(['Round 1: a', '[ ] a']));
  assert.equal(doRun(root, 'round 1').code, 0);
  assert.equal(fileOf(root).items.a.round, '1', 'started');
  started(root, [{ change: 'a', session: 'local_a' }]);
  const again = doRun(root, 'round 1', { extra: ['--live', 'local_a'] });
  assert.equal(again.code, 0, again.stdout);
  assert.deepEqual(startsOf(again), [], 'the item is kept');
  assert.deepEqual([fileOf(root).items.a.round, fileOf(root).items.a.session], ['1', 'local_a'], 'kept');
  const lettered = projectWith(ROUNDS(['Round A: x', '[ ] a']));
  assert.equal(doRun(lettered, 'ROUND A').code, 0);
  assert.equal(fileOf(lettered).items.a.round, 'a');
  const far = projectWith(ROUNDS(['Round 1: a', '[ ] a', '[ ] b']));
  putRun(far, { placed: { b: { machine: 'other-box', at: minutes(-5) } } });
  const r = doRun(far, 'round 1');
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'b', why: 'machine-unlisted' }]);
  assert.equal(fileOf(far).items.a.round, '1');
  assert.equal(Object.hasOwn(fileOf(far).items, 'b'), false, 'no record is written for an id held elsewhere');
});

// Invariant (AC-2): the run file's item keeps a round only when it is a round label; any other value is dropped and the item stays. Layer: `readSessions`. Suite: this file.
test('lost-names AC-2 readRun: an item keeps a round that is a round label and drops any other, the item kept', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { items: { a: ITEM({ round: '2' }), b: ITEM({ round: 7 }), c: ITEM({ round: '' }), d: ITEM({ round: 'x y' }) } });
  const { items } = fileOf(root);
  assert.deepEqual(items.a, ITEM({ round: '2' }));
  for (const id of ['b', 'c', 'd']) assert.deepEqual(items[id], ITEM(), id);
});

// Invariant (AC-3): after a round run the board's row of an item with no session names the command with the round, on its own roadmap's row and on a named roadmap's row.
// Layer: `stateRow`, `boardPlaces`. Suite: this file.
test('lost-names AC-3 board: after a round run an item with no session names the command with its round, on the default roadmap\'s row and on a named roadmap\'s row', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a0'], ['Round 2: b', '[ ] a1']) }, { roadmap: ROUNDS(['Round 1: a', '[ ] a'], ['Round 2: b', '[ ] b']) });
  addOpen(root, 'a');
  addOpen(root, 'a1');
  assert.equal(doRun(root, 'round 1').code, 0);
  for (const lang of ['en', 'pt-BR']) assert.equal(rowTextOf(root, lang, 'a'), noSessionRow(lang, '/devkit roadmap round 1'), lang);
  assert.equal(doRun(root, 'alpha round 2').code, 0);
  for (const lang of ['en', 'pt-BR']) assert.equal(rowTextOf(root, lang, 'a1'), namedRow(lang, noSessionRow(lang, '/devkit roadmap alpha round 2')), lang);
  assert.equal(rowTextOf(root, 'en', 'a1'), 'has no session: type /devkit roadmap alpha round 2 again to start one · roadmap alpha');
});

// Invariant (AC-4): a typed run with no round takes the round off each item it keeps; a stop is no new run and leaves it. Layer: `runCmd`. Suite: this file.
test('lost-names AC-4 run: a typed run with no round removes the round of each item it keeps, and a stop leaves it', () => {
  const root = projectWith(ROUNDS(['Round 1: a', '[ ] a']));
  stopRoundRun(root);
  assert.equal(fileOf(root).items.a.round, '1', 'the stop leaves it');
  typedWithNoRound(root);
  assert.equal(fileOf(root).items.a.session, 'local_a', 'the item is kept');
  assert.equal(Object.hasOwn(fileOf(root).items.a, 'round'), false);
});

// Invariant (AC-4): with no round recorded for the item, both messages name the command with no round. Layer: `lostCmd`, `stateRow`. Suite: this file.
test('lost-names AC-4 lost and board: a run typed after a round run, a run file with no round and a change that is no item name no round', () => {
  // (a) a run typed with no round after a round run
  const typed = projectWith(ROUNDS(['Round 1: a', '[ ] a', '[ ] b']));
  addOpen(typed, 'b');
  stopRoundRun(typed);
  typedWithNoRound(typed);
  for (const lang of ['en', 'pt-BR']) assert.equal(rowTextOf(typed, lang, 'b'), noSessionRow(lang, '/devkit roadmap'), lang);
  assert.deepEqual(lostLinesIn(typed, 'a'), [
    ['a lost its session: type /devkit roadmap again to start a new one.'],
    ['a perdeu a sessão: digite /devkit roadmap de novo para abrir uma nova.'],
  ]);
  // (b) a run file that records no round
  const bare = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) }, { roadmap: roadmapText('[ ] a') });
  addOpen(bare, 'a1');
  putRun(bare, { ...emptyRun(), queue: ['a1'], places: 1, items: { a1: ITEM({ session: null }) } }, 'alpha');
  for (const lang of ['en', 'pt-BR']) assert.equal(rowTextOf(bare, lang, 'a1'), namedRow(lang, noSessionRow(lang, '/devkit roadmap alpha')), lang);
  patchFile(bare, 'alpha', (run) => ({ ...run, items: { a1: ITEM() } }));
  assert.deepEqual(lostLinesIn(bare, 'a1', 'alpha'), [
    ['a1 lost its session: type /devkit roadmap alpha again to start a new one.'],
    ['a1 perdeu a sessão: digite /devkit roadmap alpha de novo para abrir uma nova.'],
  ]);
  // (c) an open change that is no item of the run
  const outside = projectWith(ROUNDS(['Round 1: a', '[ ] a'], ['Round 2: b', '[ ] b']));
  addOpen(outside, 'b');
  assert.equal(doRun(outside, 'round 1').code, 0);
  for (const lang of ['en', 'pt-BR']) assert.equal(rowTextOf(outside, lang, 'b'), noSessionRow(lang, '/devkit roadmap'), lang);
  assert.deepEqual(jsonOf(lost(outside, 'b').stdout).lines, []);
});

// Invariant (AC-5): while an items run stops, a ready item with a live session reads that the run is stopping, by the run file its row reads; every other row keeps its words.
// Layer: `stateRow`. Suite: this file.
test('lost-names AC-5 board: a ready item with a live session of a stopping items run reads that the run is stopping, and the other rows keep their words', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b', '[ ] c'));
  addOpen(root, 'a');
  addOpen(root, 'b');
  putRun(root, { ...emptyRun(), queue: ['a', 'b', 'c'], places: 2, stopping: true, items: { a: ITEM(), b: ITEM({ session: null }) }, claims: { c: fresh('local_c') } });
  for (const lang of ['en', 'pt-BR']) {
    const row = rowTextOf(root, lang, 'a');
    assert.ok(row, `${lang}: a has an under-way row`);
    assert.doesNotMatch(row, /own session|própria sessão/, lang);
    assert.equal(row, render(lang, 'running.item-stopping'), lang);
    assert.equal(rowTextOf(root, lang, 'b'), noSessionRow(lang, '/devkit roadmap'), lang);
  }
  const board = JSON.parse(cmd(root, ['status', '--board', '--lang', 'en', '--load-limit', '80']).stdout);
  const { state } = board.roadmaps.find((r) => r.name === 'default').groups.inProgress.find((e) => e.id === 'a');
  assert.deepEqual([state.state, state.reason.code], ['running', 'ready']);
  patchFile(root, 'default', (run) => ({ ...run, stopping: false }));
  for (const lang of ['en', 'pt-BR']) assert.equal(rowTextOf(root, lang, 'a'), render(lang, 'running.item-session'), `not stopping, ${lang}`);
  patchFile(root, 'default', (run) => ({ ...run, stopping: true, task: TASK }));
  for (const lang of ['en', 'pt-BR']) assert.equal(rowTextOf(root, lang, 'a'), render(lang, 'running.item-stopping'), `with a task an earlier version left, ${lang}`);
  // `stopping` is read from the row's own run file
  const two = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1', '[ ] c1']) }, { roadmap: roadmapText('[ ] a', '[ ] c') });
  addOpen(two, 'a');
  addOpen(two, 'a1');
  putRun(two, { ...emptyRun(), queue: ['a', 'c'], places: 2, items: { a: ITEM() }, claims: { c: fresh('local_c') } });
  putRun(two, { ...emptyRun(), queue: ['a1', 'c1'], places: 2, stopping: true, items: { a1: ITEM({ session: 'local_a1' }) }, claims: { c1: fresh('local_c1') } }, 'alpha');
  for (const lang of ['en', 'pt-BR']) {
    assert.equal(rowTextOf(two, lang, 'a1'), namedRow(lang, render(lang, 'running.item-stopping')), `alpha stopping, ${lang}`);
    assert.equal(rowTextOf(two, lang, 'a'), render(lang, 'running.item-session'), `the default not stopping, ${lang}`);
  }
  patchFile(two, 'default', (run) => ({ ...run, stopping: true }));
  patchFile(two, 'alpha', (run) => ({ ...run, stopping: false }));
  for (const lang of ['en', 'pt-BR']) {
    assert.equal(rowTextOf(two, lang, 'a'), render(lang, 'running.item-stopping'), `the default stopping, ${lang}`);
    assert.equal(rowTextOf(two, lang, 'a1'), namedRow(lang, render(lang, 'running.item-session')), `alpha not stopping, ${lang}`);
  }
});

// Invariant (AC-5): the stopping row's text exists in both languages. Layer: `MESSAGES`. Suite: this file.
test('lost-names AC-5 texts: running.item-stopping renders its text in en and pt-BR, and the two differ', () => {
  assert.equal(render('en', 'running.item-stopping'), 'waits: the run is stopping');
  assert.equal(render('pt-BR', 'running.item-stopping'), 'espera: a rodada está parando');
  assert.notEqual(render('en', 'running.item-stopping'), render('pt-BR', 'running.item-stopping'));
});

// ---------------------------------------------------------------- the small lines (no-session-lost-names-roadmap)

// Invariant (AC-6): a train claim another session takes after the stop's first read stays that session's, with the hold as it was. Layer: `roadmapStopDecision`, `releaseTrainClaimOnStop`. Suite: this file.
test('lost-names AC-6 stop: a train claim another session takes between the first read and the locked update stays that session\'s', () => {
  const trainHold = { kind: 'github', at: minutes(0), recheckAt: minutes(10) };
  const root = holdingTrain(mineClaim(), trainHold);
  const afterClaimRead = () => patchFile(root, 'default', (run) => ({ ...run, train: { ...run.train, claim: mineClaim({ session: 'someone-else' }) } }));
  assert.deepEqual(decided(stopOf(root, stoppingRun, { extra: quietInput, opts: { afterClaimRead } })), ['allow', 'stopping']);
  assert.equal(fileOf(root).train.claim?.session, 'someone-else');
  assert.deepEqual(fileOf(root).train.hold, trainHold);
});

// Invariant (AC-7): a ready hold's key is repeated from 30 minutes old, and not before. Layer: `wakeDue`. Suite: this file.
test('sessions T-43 wake bound: wakeDue repeats a ready hold\'s key at 30 minutes old and after, and not under', () => {
  const held = hold('github', { recheckAt: minutes(-1) });
  const key = `local_a|github@${held.at}`;
  const recordedAt = (at) => WOKEN(ordRun({ holds: { a: held }, wakes: { a: { at, key } } }));
  for (const age of [30, 90]) assert.deepEqual(recordedAt(minutes(-age)), [{ id: 'a', key }], `${age} minutes old`);
  assert.deepEqual(recordedAt(minutes(-29)), [], '29 minutes old');
});

// Invariant (AC-7): a record dated in the future gives no repeat of its key and holds back no new key. Layer: `wakeDue`. Suite: this file.
test('sessions T-43 wake bound: wakeDue gives no repeat for the same key recorded in the future, and a new key at once', () => {
  const key = `local_a|free@${minutes(-20)}`;
  const recorded = (recordedKey) => WOKEN(ordRun({ wakes: { a: { at: minutes(60), key: recordedKey } } }));
  assert.deepEqual(recorded(key), [], 'the same key');
  assert.deepEqual(recorded('other'), [{ id: 'a', key }], 'a new key');
});

// Invariant (AC-7): a `conduct` of a stopping run returns before its wake-ups, and the next call that reaches them sends the repeat. Layer: `conductCmd` through `cmd`. Suite: this file.
test('sessions T-43 wake bound: conduct of a stopping run sends no repeat, and the next call that reaches its wake-ups sends it', () => {
  const claimedAt = ago(40);
  const record = { at: ago(40), key: `local_a|free@${claimedAt}` };
  const root = itemsRoot(['a', 'b'], { orders: { a: ORDER({ claimedAt }) }, wakes: { a: record }, claims: { b: fresh('local_b') }, stopping: true });
  const wakesOf = () => conducted(conduct(root)).actions.filter((x) => x.kind === 'wake');
  assert.deepEqual(wakesOf(), [], 'while stopping');
  assert.deepEqual(fileOf(root).wakes.a, record);
  patchFile(root, 'default', (run) => ({ ...run, stopping: false }));
  assert.deepEqual(wakesOf(), [{ kind: 'wake', change: 'a', to: 'local_a', message: messageOf('a'), summary: 'devkit: a may go on' }]);
  assert.ok(Date.parse(fileOf(root).wakes.a.at) > Date.parse(record.at), fileOf(root).wakes.a.at);
});

// Invariant (AC-9): a typed run drops the titles of the ids that left its queue and keeps the others; a stop drops none. Layer: `runCmd`. Suite: this file.
test('lost-names AC-9 run: a typed run drops the titles of the ids that left its queue and keeps the others, and a stop drops none', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUNDS(['Round 1: a', '[ ] a'], ['Round 2: b', '[ ] b']) });
  const titles = { a: titleRec('a', 'title of a'), b: titleRec('b', 'title of b') };
  putRun(root, { ...emptyRun(), queue: ['a', 'b'], places: 2, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, titles });
  assert.equal(doRun(root, 'stop').code, 0);
  assert.deepEqual(fileOf(root).titles, titles, 'a stop drops none');
  assert.equal(doRun(root, 'round 1', { extra: ['--live', 'local_a'] }).code, 0);
  assert.deepEqual(Object.keys(fileOf(root).titles), ['a']);
  assert.deepEqual(fileOf(root).titles.a, titles.a);
});

// Invariant (AC-9): the loop sets a new title before the action that carries it, so a long action runs under the new stage. Layer: `SKILL.md`. Suite: this file.
test('lost-names AC-9 skill: the loop part says to set the session\'s own title before carrying out the action', () => {
  const paragraph = sectionOf(skillMd(), '\n## Loop', '\n## Owner gates').split('\n').find((l) => l.startsWith('The session\'s own title is set only by'));
  assert.ok(paragraph, 'the title paragraph');
  const query = paragraph.indexOf('`select:mcp__ccd_session_mgmt__set_session_title`');
  const before = paragraph.indexOf('It is set before the action that carries it is carried out, so that the session shows the new stage while a long action, such as an `agent` action\'s stage agent, runs.');
  assert.ok(query >= 0 && before > query, paragraph);
});

// Invariant (AC-9): a reply with no title to tell still declares its end. Layer: `declaredStep`, `declaredTitle`. Suite: this file.
test('lost-names AC-9 reply: with no title to tell, no project or a change the loop cannot read, the reply exits 0 with the end line and no title line', () => {
  const params = { id: 'a', why: 'base-conflict', error: 'x' };
  const unreadable = itemsRoot(['a']);
  putFiles(unreadable, { 'openspec/changes/a/.openspec.yaml': 'schema: nope\n' });
  commitAll(unreadable, 'an unreadable change a');
  const cases = [
    ['no project', () => changeLoopModule.declaredStep(tmpFolder('devkit-lost-names-bare-'), 'blocked', { params, lang: 'en', env: cleanEnvLoop, gh: OFFLINE_GH })],
    ['a change the loop cannot read', () => changeLoopMain(['reply', 'blocked', '--param', 'id=a', '--param', 'why=base-conflict', '--param', 'error=x', '--lang', 'en'], { cwd: unreadable, env: cleanEnvLoop, gh: OFFLINE_GH })],
  ];
  for (const [name, reply] of cases) {
    const r = reply();
    assert.equal(r.code, 0, `${name}: ${r.stdout}`);
    const lines = r.stdout.trimEnd().split('\n');
    assert.equal(lines[0], 'devkit-end: a blocked', name);
    assert.equal(lines[1], render('en', 'blocked', params).split('\n')[0], name);
    assert.equal(lines.some((l) => l.startsWith('devkit-title:')), false, name);
  }
});

// Invariant (AC-9): a title that cannot be recorded is not printed, and the end is declared all the same. Layer: `declaredTitleLine`. Suite: this file.
test('lost-names AC-9 reply: an item whose run file stays locked gets exit 0, the end line and no title line, and the run file as it was', () => {
  const root = openItem('🏃 box · plan · a');
  writeFileSync(runLockPath(runFilePath(root)), '');
  const before = rawOf(root);
  const started = Date.now();
  const r = changeLoopMain(['reply', 'blocked', '--param', 'id=a', '--param', 'why=base-conflict', '--param', 'error=x', '--lang', 'en'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE_GH });
  assert.ok(Date.now() - started < 10_000, 'the reply does not wait for the lock beyond its bound');
  assert.equal(r.code, 0, r.stdout);
  const lines = r.stdout.trimEnd().split('\n');
  assert.equal(lines[0], 'devkit-end: a blocked');
  assert.equal(lines.some((l) => l.startsWith('devkit-title:')), false, r.stdout);
  assert.equal(rawOf(root), before);
});

// Invariant (AC-10): a claim's mark comes from a hold or from this session's own live claim, never from its stale one. Layer: `itemTurnCmd`. Suite: this file.
test('lost-names AC-10 item-turn: this session\'s own stale claim taken again carries no mark', () => {
  const held = { kind: 'load', since: hsAgo(30), after: null };
  const root = hsOrdered({ claims: { aa: { session: 'local_a', at: minutes(-600), heartbeat: minutes(-600), held } } });
  assert.equal(turnOf(itemTurn(root, 'aa')).claim.change, 'aa');
  assert.deepEqual(Object.keys(fileOf(root).claims.aa), ['session', 'at', 'heartbeat']);
});

// Invariant (AC-10): a claim given back before the drive records its hold again keeps no mark, so the next hold starts a new time. Layer: `helperReleaseCmd`, `helper-next`, `state`. Suite: this file.
test('lost-names AC-10 helper-release: a claim given back before the drive records its hold again starts a new time', () => {
  const first = hsAgo(5);
  const root = hsOrdered({ holds: { aa: hsLoad(first) } });
  assert.equal(turnOf(itemTurn(root, 'aa')).claim.change, 'aa');
  assert.equal(fileOf(root).claims.aa.held.since, first, 'the claim taken from the hold carries its time');
  const released = cmd(root, ['helper-release', '--change', 'aa', ...FLAGS]);
  assert.equal(released.code, 0, released.stdout);
  assert.equal(turnOf(itemTurn(root, 'aa')).claim.change, 'aa');
  assert.equal('held' in fileOf(root).claims.aa, false, 'no mark');
  assert.deepEqual(helperNextOf(root, 'aa', { load: 95 }).end, { state: 'running', why: 'load' });
  const since = hsSinceOfState(root, 'aa');
  assert.notEqual(since, first);
  assert.equal(since, fileOf(root).holds.aa.at);
});

// Invariant (AC-10): only a claim's mark keeps a hold's time; a hold recorded with no claim starts a new one. Layer: `helperEnd`, `changeState`. Suite: this file.
test('lost-names AC-10 helperEnd: a hold recorded again with no claim records no start time, and since is its record time', () => {
  const run = runWith({ holds: { a: { ...hsLoad(minutes(-10)), since: minutes(-30) } } });
  ROADMAP_LOOP.helperEnd(run, 'a', { kind: 'held', held: { why: 'load' } }, { now: minutes(-1), standing: { answers: [], delegations: {} } });
  assert.equal('since' in run.holds.a, false);
  assert.equal(run.holds.a.at, minutes(-1));
  assert.equal(changeLoopModule.changeState(null, runFactsOf(run, 'a', { onRoadmap: true }), { lang: 'en', id: 'a' }).since, minutes(-1));
});

test('lost-names AC-9 fitTitle: a title written out and cut by it is the one sessionTitleOf makes, at this machine\'s name and at a 64-character one', () => {
  const long = 'm'.repeat(64);
  for (const machine of [changeLoopModule.thisMachine(), long]) {
    for (const mark of [changeLoopModule.TITLE_MARK.working, changeLoopModule.TITLE_MARK.waiting]) {
      for (const [stage, word] of [['proposal', 'plan'], ['retro', 'archiving']]) {
        for (const [id, key, shown] of [['a', null, 'a'], ['proj-482-add-login', 'PROJ-482', 'PROJ-482 · add-login']]) {
          const fitted = fitTitle(`${mark} ${machine} · ${word} · ${shown}`);
          assert.equal(fitted, changeLoopModule.sessionTitleOf({ mark, machine, stage, key, id, lang: 'en' }), `${machine}: ${stage} ${id}`);
          if (machine === long) assert.equal([...fitted].length, 59, `${stage} ${id}`);
        }
      }
    }
  }
});

// ---------------------------------------------------------------- tick-leftover-code-removal: the `tick` verb and `helper-next`'s machines flag leave

// tick-leftover-code-removal T1 (AC-1). Invariant: the command has no `tick` verb: a call to it ends in the usage error and writes no run file, and `tick` typed as the run's words is read
// as a roadmap name, so it is answered as unknown. Layer: `roadmap-loop.mjs#main`, `parseWords`. Suite: this file.
test('tick-leftover-code-removal T1 tick is no verb of the command and the word tick is an unknown roadmap name', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) }, { roadmap: roadmapText('[ ] d1') });
  const written = () => ['default', 'alpha'].filter((name) => existsSync(runFilePath(root, name)));
  const verb = cmd(root, ['tick', '--session', 'T1', ...FLAGS]);
  assert.equal(verb.code, 3);
  assert.match(JSON.parse(verb.stdout).error, /^usage: roadmap-loop\.mjs /);
  assert.deepEqual(written(), []);
  const words = doRun(root, 'tick');
  assert.deepEqual([words.code, words.stdout], [0, `${render('en', 'roadmap-unknown', { word: 'tick', list: 'default, alpha' })}\n`]);
  assert.deepEqual(written(), []);
});

// tick-leftover-code-removal T3 (AC-3). Invariant: `helper-next` takes no `--machines`: a call that passes it, whatever its value, ends in the usage error and writes nothing, and the same
// call without the flag still runs. Layer: `helperNextCmd`, `parseOpts`. Suite: this file.
test('tick-leftover-code-removal T3 helper-next with --machines ends in the usage error and writes nothing', () => {
  const root = itemsRoot(['a'], { claims: { a: fresh('T1') } });
  atPlan(root, 'a');
  const before = rawOf(root);
  const argv = ['helper-next', '--change', 'a', '--session', 'T1', ...FLAGS];
  for (const value of ['', '[]', '${user_config.machines}', '[{"host":"other","folder":"/r","places":2}]']) {
    const r = cmd(root, [...argv, '--machines', value]);
    assert.equal(r.code, 3, `code: ${value}`);
    const out = JSON.parse(r.stdout);
    assert.match(out.error, /^unknown option --machines; usage: roadmap-loop\.mjs /, `error: ${value}`);
    assert.equal(out.reply, render('en', 'request-unreadable'), `reply: ${value}`);
    assert.equal(rawOf(root), before, `run file: ${value}`);
  }
  assert.equal(cmd(root, argv).code, 0);
});

// tick-leftover-code-removal T4 (AC-3). Invariant: the devkit skill passes `--machines` only to `run`, `next`, `status`, `checkout` and `conduct` (item-sessions-other-machines D-17), never to `helper-next`, and its part
// "The drive" names neither the flag nor its placeholder. Layer: the skill's text. Suite: this file.
test('tick-leftover-code-removal T4 skill: --machines goes only to run, next, status, checkout and conduct, and The drive names none', () => {
  const md = skillMd();
  const lines = md.split('\n').filter((l) => l.includes('--machines') || l.includes('<machines>'));
  assert.ok(lines.length > 0);
  for (const line of lines) {
    assert.match(line, /\b(run|next|status|checkout|conduct)\b/, line);
    assert.doesNotMatch(line, /roadmap-loop\.mjs"? helper-next\b/, line);
  }
  const drive = sectionOf(md, '\n### The drive\n', '\n### What stays\n');
  assert.doesNotMatch(drive, /--machines|<machines>/);
});

// tick-leftover-code-removal T5 (AC-2). Invariant: `run stop` clears the task an earlier version left in its run file, names it once, and writes no `@run` line and no task id in the end: on a run file
// that records only a task, and on one that records item sessions beside it, whose run it ends. Layer: `roadmap-loop.mjs#runCmd`. Suite: this file.
test('tick-leftover-code-removal T5 run stop clears a leftover task and names it once, with no @run line and no task in the end', () => {
  const task = { id: 't-1', cron: '*/5 * * * *', at: minutes(-60) };
  const named = render('en', 'roadmap-task-left', { task: 't-1' });
  for (const [what, items] of [['a task alone', {}], ['a task beside items', { a: ITEM() }]]) {
    const root = projectWith(roadmapText('[ ] a'));
    putRun(root, { task, items, queue: ['a'] });
    const r = doRun(root, 'stop');
    assert.equal(r.code, 0, `${what}: ${r.stdout}`);
    const { end } = jsonOf(r.stdout);
    assert.deepEqual([end?.why, r.stdout.split(named).length - 1], ['stopped', 1], `${what}: ${r.stdout}`);
    const written = JSON.parse(rawOf(root));
    assert.equal(written.task, null, what);
    assert.equal(written.ownerWaits['@run'], undefined, `${what}: no @run line`);
    // A task alone is no conducted run, so no end is written and `stopping` stays set; beside items the run ends.
    const expected = what === 'a task alone' ? [true, null] : [false, { why: 'stopped', at: written.ended?.at, task: null }];
    assert.deepEqual([written.stopping, written.ended], expected, what);
  }
});

// tick-leftover-code-removal T8 (AC-6). Invariant: no skill, agent or pack document tells anyone to run or expect a tick of the roadmap run. The one phrase let through is the archive's own
// "the roadmap tick" (the box of a roadmap line). Layer: the texts. Suite: this file.
test('tick-leftover-code-removal T8 no skill, agent or document of the packs tells anyone to run or expect a tick', () => {
  const TICK = /\broadmap tick\b|devkit-roadmap-tick|### A tick|"A tick"|\ba tick's\b|\bthe tick's\b|\bnext tick\b|tick --session|conductor's tick/;
  const ARCHIVE_TICK = /(?:`openspec archive`(?:,| and)|the archive,|the retro,) the roadmap tick\b/g;
  const markdown = (dir) => readdirSync(join(REPO, dir), { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => join(dir, f));
  const files = [...['skills', 'agents'].flatMap((folder) => ['openspec', 'core'].flatMap((pack) => markdown(join('plugins', pack, folder)))),
    'plugins/openspec/README.md', 'docs/openspec-flow.md', 'docs/roles.md', 'docs/coordination-design.md', 'docs/catalog.md'];
  assert.ok(files.includes(join('plugins', 'openspec', 'skills', 'devkit', 'SKILL.md')) && files.includes(join('plugins', 'core', 'agents', 'commit-and-pr.md')), 'the scan finds the skills and the agents');
  const hits = files.flatMap((file) => docOf(file).split('\n').flatMap((line, i) => (TICK.test(line.replace(ARCHIVE_TICK, '')) || (file.endsWith('SKILL.md') && line.includes("the note's")) ? [`${file}:${i + 1}`] : [])));
  assert.deepEqual(hits, []);
});

// tick-leftover-code-removal T9. Invariant: every gate id a delegation or an `owner-wait` may name has its phrase on the board and the status, in both languages
// (`task-left` stays a gate id after its writer is gone). Layer: the message table. Suite: this file.
test('tick-leftover-code-removal T9 every gate id has its phrase in both languages', () => {
  const phraseOf = { 'review-round': 'dispute', 'pr-decision': 'decision' };
  for (const gate of GATE_IDS) for (const lang of ['en', 'pt-BR']) assert.ok(render(lang, `gate.${phraseOf[gate] ?? gate}`), `${gate} ${lang}`);
});
