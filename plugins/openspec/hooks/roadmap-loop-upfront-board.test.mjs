// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs
// roadmap-loop-upfront.test.mjs, part 2 of 2 (fast-suite D-6): its sections "state-skips-unlocated: the board (phase 2, design D-4, D-7)", lines 983 to 1757 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in roadmap-loop-upfront-fixtures.mjs.
// The header of the file before the split: roadmap-coordinator, part 3 of 3 (suite-speed D-11; the others are roadmap-loop.test.mjs and roadmap-loop-followups.test.mjs): the check (waits, places, actions), the second half of the upfront sessions, the remote worker's roadmap side and change-state. What the three parts share is in roadmap-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { join, dirname } from 'node:path';
import {
  put, commitAll, git, cleanEnvLoop as cleanEnv, agentAct, grillAct, endAct, world, OFFLINE, roadmapText, projectWith, cmd, doNext, doStatus, jsonOf, runFileOf, stateOf, putRun, events, addOpen,
} from './test-fixtures.mjs';
import { render, main as changeMain, thisMachine } from './change-loop.mjs';
import * as changeLoopModule from './change-loop.mjs';
import * as loopModule from './roadmap-loop.mjs';
import { decideRoadmap, boardOf } from './roadmap-loop.mjs';
import {
  HERE, say, changesOf, inFlight, lkSandbox, lkRun, lkProject, LK_PLAN, skillMd, sectionOf, lockFileOf, conductedRun, helperNextOf, AT, stopOf, sd, implAct, upChange, approve, upBase, AT2, upPushed, PUSH_OPTS,
} from './roadmap-loop-fixtures.mjs';
import {
  avelSilent, machinesWorld, startsOf, placedOn,
} from './roadmap-loop-upfront-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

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
    ['place', implAct('a', { sessionTitle: '🏃 box-a · build · a' }), { occupied: { b: { at: AT } } }, 'held-place', '⏳', '⏳ a'],
    ['load', implAct('a', { sessionTitle: '🏃 box-a · build · a' }), { load: 95 }, 'held-load', '⏳', '⏳ a'],
    ['after', agentAct('a', 'proposal', { sessionTitle: '🏃 box-a · plan · a' }), { waitsFor: 'x' }, 'held-after', '⏳', '⏳ a'],
  ];
  for (const [name, action, over, code, icon, title] of cases) {
    const r = sd(action, over);
    const h = r.action;
    assert.equal(h.kind, 'held', name);
    const expected = heldStateOf(action, h.held.why, over.waitsFor ?? null);
    assert.equal(expected.reason?.code, code, `${name}: the state's reason`);
    assert.deepEqual(h.state, expected, `${name}: the state is changeState's`);
    assert.deepEqual([h.sessionTitle, h.icon], [action.sessionTitle.replace('🏃', '💤'), icon], name);
    assert.equal(h.state.title, title, `${name}: the state's title`);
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


// ---------------------------------------------------------------- the board read does not depend on the developer's own session

// Invariant: the board a test reads from `status` holds the board's blocks and nothing a developer's own machine adds. Layer: the fixtures
// (`cmd` of test-fixtures.mjs, `placedOn` of roadmap-loop-upfront-fixtures.mjs) over the spend section `status` prints after the board;
// suite: roadmap-loop.
test('placedOn takes the rows of the board\'s blocks and not the lines of a spend section after it', () => {
  const text = [render('en', 'status-running'), '  a  Code review', '', 'a', '  Spend of a, in tokens:', '  Outside a stage: opus 100', '  Total: 100 tokens; no budget is set'].join('\n');
  assert.deepEqual(Object.keys(placedOn(text)), ['a']);
});

test('the default env of cmd blanks the session a developer runs the tests from, so no spend section follows the board', async () => {
  const config = tmpFolder('devkit-board-ambient-cfg-');
  const folder = join(config, 'projects', '-ambient');
  mkdirSync(folder, { recursive: true });
  const { resultAt, modelLine, at } = await import('./stage-models-fixtures.mjs');
  writeFileSync(join(folder, 'S-ambient.jsonl'), `${[resultAt('devkit-run: a\n{"version":1}', at(0)), modelLine({ id: 'm-a', model: 'claude-opus-4', input: 100, at: at(1), sidechain: false })].join('\n')}\n`);
  const saved = { dir: process.env.CLAUDE_CONFIG_DIR, session: process.env.CLAUDE_CODE_SESSION_ID };
  process.env.CLAUDE_CONFIG_DIR = config;
  process.env.CLAUDE_CODE_SESSION_ID = 'S-ambient';
  try {
    const fresh = await import(`./test-fixtures.mjs?ambient=${Date.now()}`);
    const root = fresh.projectWith(fresh.roadmapText('[ ] a'));
    fresh.addOpen(root, 'a');
    const r = fresh.doStatus(root);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.deepEqual(Object.keys(placedOn(r.stdout)), ['a'], r.stdout);
    assert.equal(r.stdout.includes('Spend of'), false, r.stdout);
  } finally {
    for (const [key, value] of [['CLAUDE_CONFIG_DIR', saved.dir], ['CLAUDE_CODE_SESSION_ID', saved.session]]) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});
