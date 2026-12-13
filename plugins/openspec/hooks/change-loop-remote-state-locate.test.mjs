// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs
// slow-files-split-2: part 2 of 2 of change-loop-remote-state.test.mjs, split at its section headings: change-state AC-3/AC-5 and AC-4, state-skips-unlocated, commit-attribution, roadmap-sessions-upfront phase 5. The other part is change-loop-remote-state-budget.test.mjs; what they share is in test-fixtures.mjs, change-loop-fixtures.mjs and change-loop-remote-state-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 3b of 3 (suite-speed D-11; part 3a is change-loop-remote.test.mjs): the Jira entry and its write-back, the token budget, change-state, commit attribution and the held state of the upfront sessions. What the parts share is in change-loop-fixtures.mjs and change-loop-remote-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  gitRepo, put, commitAll, sandbox, roundRepo, cleanEnvLoop as cleanEnv, FLOWS, stageOf, nextOf, rowOf, run,
  planChange, stopInput,
} from './test-fixtures.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { MESSAGES, render, main } from './change-loop.mjs';
import {
  TDD, COMMIT, build, next, parsed, deliveredChange,
  hook, PLAN_UP_TO_TASKS, approvedChange, REPO_ROOT, readRepo, skillText, section, IDENT,
  addChange, runTranscript, archiveGh, archivedFolder, archiveOnOrigin, withCreated,
} from './change-loop-fixtures.mjs';
import {
  changeState, runFactsOf, stateOf, planStage, grillOf, approvalEnd, ceilingEnd, stateCmd, entriesOfRun, entryOf, noGh, answeringGh, writeRunFile, TASK_REC, nowIso, roadmapOfIds, withRoadmap, OPEN,
} from './change-loop-remote-state-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- change-state AC-3, AC-5: the command against next

const NEXT_ONLY = ['change', 'script', 'root', 'branch', 'stages', 'stageResults'];
const lessIdentity = (entry) => Object.fromEntries(Object.entries(entry).filter(([k]) => !NEXT_ONLY.includes(k)));
const silentDelivery = () => {
  const d = deliveredChange();
  d.gh.set('pr-view', { exit: 1, stderr: 'HTTP 502: bad gateway\n' });
  return d;
};

test('change-state AC-3 cli: next and state give the same state for the same files and GitHub answers', async (t) => {
  const none = () => ({ status: 1, stdout: '', stderr: '' });
  const archived = gitRepo({ config: 'schema: devkit\n', changes: { 'archive/2026-11-19-feat': { '.openspec.yaml': 'schema: devkit\n' } } });
  const pending = deliveredChange();
  const silent = silentDelivery();
  const cases = [
    ['a plan stage handed out', planChange({ have: ['requirements'] }), cleanEnv, {}, 'running'],
    ['the grill', planChange({ have: [] }), cleanEnv, {}, 'waiting-for-owner'],
    ['the approval', approvedChange(), cleanEnv, {}, 'waiting-for-owner'],
    ['a ceiling', planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'], results: { readiness: 'failed' }, attempts: { readiness: 3 } }), cleanEnv, {}, 'blocked'],
    ['archived', archived, cleanEnv, { openspec: none, gh: none }, 'archived'],
    ['checks pending', pending.t.main, pending.env, {}, 'waiting-on-github'],
    ['GitHub silent', silent.t.main, silent.env, {}, 'waiting-on-github'],
  ];
  for (const [label, root, env, opts, state] of cases) {
    await t.test(label, () => {
      const fromNext = parsed(next(root, [], env, opts)).action;
      const entry = entryOf(stateCmd(root, ['--change', 'feat'], env, opts));
      assert.equal(entry.state, state);
      assert.deepEqual(lessIdentity(entry), fromNext.state, 'the same state, reason, stage and title');
      assert.equal(entry.change, 'feat');
    });
  }
});

test('change-state AC-5 delivery: with GitHub silent a change at its delivery prints waiting on GitHub', () => {
  const { t, env } = silentDelivery();
  const r = next(t.main, [], env);
  assert.equal(r.code, 1, r.stdout + r.stderr);
  const entry = entryOf(stateCmd(t.main, ['--change', 'feat'], env));
  assert.deepEqual([entry.state, entry.reason.code, entry.reason.text, entry.title], ['waiting-on-github', 'silent', 'GitHub did not answer', '⏳ 🚀 feat']);
});

test('change-state AC-5 plan: with GitHub silent the grill, a plan stage and the approval keep their state', async (t) => {
  const cases = [['the grill', () => planChange({ have: [] })], ['a plan stage', () => planChange({ have: ['requirements'] })], ['the approval', approvedChange]];
  for (const [label, make] of cases) {
    await t.test(label, () => {
      const root = make();
      const answering = { env: cleanEnv, gh: answeringGh };
      const silent = { env: cleanEnv, gh: noGh };
      const nextSilent = parsed(next(root, [], silent.env, { gh: silent.gh })).action;
      const nextAnswering = parsed(next(root, [], answering.env, { gh: answering.gh })).action;
      assert.deepEqual(nextSilent.state, nextAnswering.state, 'next');
      const fromSilent = entryOf(stateCmd(root, ['--change', 'feat'], silent.env, { gh: silent.gh }));
      const fromAnswering = entryOf(stateCmd(root, ['--change', 'feat'], answering.env, { gh: answering.gh }));
      assert.deepEqual(fromSilent, fromAnswering, 'the command');
      assert.notEqual(fromSilent.state, 'waiting-on-github');
      assert.deepEqual(lessIdentity(fromSilent), nextSilent.state);
    });
  }
});

test('change-state AC-5 build: with GitHub silent the implementation and the code review keep the loop\'s action', async (t) => {
  const breakGh = (d) => { for (const call of ['pr-view', 'pr-checks', 'api-graphql']) d.gh.set(call, { exit: 1, stderr: 'HTTP 502: bad gateway\n' }); };
  const cases = [
    ['the implementation', (d) => { put(d.wt, { 'openspec/changes/feat/tasks.md': '# Tasks\n\n## 1. First\n- [ ] 1.1 code\n' }); commitAll(d.wt, 'a task left'); }],
    ['the code review', (d) => { put(d.wt, { 'openspec/changes/feat/reviews/code-quality-reviewer.md': 'Verdict: rejected\nCommit: 0000000\n' }); commitAll(d.wt, 'a review stale'); }],
  ];
  for (const [label, change] of cases) {
    await t.test(label, () => {
      const d = deliveredChange();
      change(d);
      breakGh(d);
      const action = parsed(next(d.t.main, [], d.env)).action;
      const entry = entryOf(stateCmd(d.t.main, ['--change', 'feat'], d.env));
      assert.deepEqual(lessIdentity(entry), action.state, `${label}: ${action.stage} ${action.kind}`);
    });
  }
});

// ---------------------------------------------------------------- change-state AC-4: the run file through the command

test('change-state AC-4 command: a roadmap change of a conducted run is running, ready, until a tick claims it', () => {
  const root = withRoadmap(approvedChange(), 'feat');
  writeRunFile(root, { task: TASK_REC });
  const e = entryOf(stateCmd(root, ['--change', 'feat']));
  assert.deepEqual([e.state, e.reason, e.stage, e.title], ['running', { code: 'ready', text: 'ready, waiting for someone to continue' }, 'approval', '📝 feat']);
  writeRunFile(root, { task: TASK_REC, claims: { feat: { session: 'T1', at: nowIso(), heartbeat: nowIso() } } });
  const claimed = entryOf(stateCmd(root, ['--change', 'feat']));
  assert.deepEqual([claimed.state, claimed.reason.code, claimed.title], ['waiting-for-owner', 'waiting-approval', '🙋 📝 feat'], 'with its claim the state is the loop\'s');
  writeRunFile(root, { task: TASK_REC, ownerWaits: { feat: { gate: 'approval', questions: [], request: null, summary: null, at: nowIso(), shown: [], pushedAt: null } } });
  const line = entryOf(stateCmd(root, ['--change', 'feat']));
  assert.deepEqual([line.state, line.reason.code, line.reason.text], ['waiting-for-owner', 'approval', 'your approval of the plan'], 'a line for the owner');
});

test('change-state AC-4 command: a start that waits for a place is running, ready, at the opening', () => {
  const root = withRoadmap(gitRepo({ config: 'schema: devkit\n' }), 'x');
  for (const patch of [{ starting: ['x'] }]) {
    writeRunFile(root, patch);
    const e = entryOf(stateCmd(root, ['--change', 'x'], cleanEnv, { gh: noGh }));
    assert.deepEqual([e.state, e.reason.code, e.stage, e.stageTitle, e.stageIcon, e.title, e.script, e.root, e.branch], ['running', 'ready', 'open', 'Open the change', '❓', '❓ x', null, null, null], JSON.stringify(patch));
    const pt = entryOf(main(['state', '--change', 'x', '--lang', 'pt-BR'], { cwd: root, env: cleanEnv, gh: noGh }));
    assert.equal(pt.stageTitle, stageOf(FLOWS.devkit, 'open').title['pt-BR']);
  }
});

test('change-state AC-4 command: no run file gives the loop\'s plain state', () => {
  const root = withRoadmap(planChange({ have: ['requirements'] }), 'feat');
  assert.equal(existsSync(changeLoopModule.runFilePath(root)), false);
  const e = entryOf(stateCmd(root, ['--change', 'feat']));
  assert.deepEqual([e.state, e.reason, e.stage, e.title], ['running', null, 'decisions', '📝 feat']); // the stage after requirements in the devkit script since stage-roles
});

test('change-state AC-4 command: a change off the roadmap gets no ready reason in a conducted run', () => {
  const root = withRoadmap(approvedChange(), 'other');
  writeRunFile(root, { task: TASK_REC });
  const e = entryOf(stateCmd(root, ['--change', 'feat']));
  assert.deepEqual([e.state, e.reason.code, e.title], ['waiting-for-owner', 'waiting-approval', '🙋 📝 feat']);
});

// ---------------------------------------------------------------- state-skips-unlocated: locate, the helper and the state command (phase 1)

// The setup of this section (design D-7): change `x`'s active folder only in a worktree on branch `side`, nothing of `x` in the main
// checkout; `a` is an ordinary open change of the main checkout when `changes` holds it. Layers: `locate` (the caller's step), the
// helper `unplacedAction`, the state command, `next` and the change run's stop lock; suite: change-loop.
const roundOf = (changes = {}) => roundRepo({ roadmap: roadmapOfIds('a'), config: 'schema: devkit\n', changes });
const withSide = (t) => {
  const side = t.addWt('side');
  addChange(side, 'x', ['requirements', 'decisions'], { commit: false, flow: 2 });
  return side;
};
const mainPlace = (t) => ({ root: changeLoopModule.mainRoot(t.main), branch: 'main' });
const wrongBranchText = (lang) => render(lang, 'blocked-why.wrong-branch');

test('unlocated 1: locate from a worktree on another branch that holds the active folder reads it there', () => {
  const t = roundOf();
  const side = withSide(t);
  assert.deepEqual(changeLoopModule.locate(side, 'x'), { root: side, branch: 'side' });
});

test('unlocated 1: locate: the archive worktree wins over the caller\'s', () => {
  const t = roundOf();
  const side = withSide(t);
  const archive = t.addWt('arch', { branch: 'chore/archive-x' });
  assert.deepEqual(changeLoopModule.locate(side, 'x'), { root: archive, branch: 'chore/archive-x' });
});

test('unlocated 1: locate: the worktree on branch x wins over the caller\'s', () => {
  const t = roundOf();
  const side = withSide(t);
  const own = t.addWt('x');
  assert.deepEqual(changeLoopModule.locate(side, 'x'), { root: own, branch: 'x' });
});

test('unlocated 1: locate from the main checkout is unchanged', () => {
  const t = roundOf();
  assert.deepEqual(changeLoopModule.locate(t.main, 'x'), mainPlace(t), 'with no folder of x anywhere');
  withSide(t);
  assert.deepEqual(changeLoopModule.locate(t.main, 'x'), mainPlace(t), 'with x in a worktree on another branch');
});

test('unlocated 1: locate from the change\'s own worktree is unchanged', () => {
  const t = roundOf();
  const own = t.addWt('x');
  addChange(own, 'x', ['requirements', 'decisions'], { commit: false, flow: 2 });
  assert.deepEqual(changeLoopModule.locate(own, 'x'), { root: own, branch: 'x' });
});

test('unlocated 1: locate: a caller holding only an archived folder reads the main checkout', () => {
  const t = roundOf();
  const side = t.addWt('side');
  put(side, archivedFolder('2026-11-20', 'x'));
  assert.deepEqual(changeLoopModule.locate(side, 'x'), mainPlace(t));
});

test('unlocated 1: locate: a main checkout holding a folder of x keeps it', async (t) => {
  await t.test('the main checkout holds x active', () => {
    const r = roundOf();
    addChange(r.main, 'x', ['requirements', 'decisions'], { commit: false, flow: 2 });
    const side = withSide(r);
    assert.deepEqual(changeLoopModule.locate(side, 'x'), mainPlace(r));
  });
  await t.test('the main checkout holds x archived', () => {
    const r = roundOf();
    put(r.main, archivedFolder('2026-11-20', 'x'));
    const side = withSide(r);
    assert.deepEqual(changeLoopModule.locate(side, 'x'), mainPlace(r));
  });
});

test('unlocated 1: locate: a caller with no folder of x reads the main checkout', () => {
  const t = roundOf();
  const side = t.addWt('side');
  assert.deepEqual(changeLoopModule.locate(side, 'x'), mainPlace(t));
});

test('unlocated 1: unplacedAction gives null for a change the loop can place', async (t) => {
  await t.test('the main checkout holds the folder', () => {
    const r = roundOf();
    addChange(r.main, 'x', ['requirements', 'decisions'], { commit: false, flow: 2 });
    assert.equal(changeLoopModule.unplacedAction(r.main, 'x'), null);
  });
  await t.test('a worktree on branch x holds the folder', () => {
    const r = roundOf();
    const own = r.addWt('x');
    addChange(own, 'x', ['requirements', 'decisions'], { commit: false, flow: 2 });
    assert.equal(changeLoopModule.unplacedAction(r.main, 'x'), null);
  });
  await t.test('a worktree on chore/archive-x whose folder is not moved yet, with the folder in another checkout', () => {
    const r = roundOf();
    r.addWt('arch', { branch: 'chore/archive-x' });
    withSide(r);
    assert.equal(changeLoopModule.unplacedAction(r.main, 'x'), null);
  });
});

test('unlocated 1: unplacedAction gives null for an id no checkout holds', () => {
  const t = roundOf();
  withSide(t);
  assert.equal(changeLoopModule.unplacedAction(t.main, 'nope'), null);
});

test('unlocated 1: unplacedAction gives the blocked stand-in with the holder\'s root and branch', () => {
  const t = roundOf();
  const side = withSide(t);
  assert.deepEqual(changeLoopModule.unplacedAction(t.main, 'x'), {
    kind: 'end', change: 'x', script: null, root: side, branch: 'side', stage: null, stageTitle: null,
    end: { state: 'blocked', why: 'wrong-branch' }, params: { id: 'x' },
  });
});

test('unlocated 1: state lists an unplaced change blocked and every other change as before', () => {
  const t = roundOf({ a: OPEN });
  const before = entriesOfRun(stateCmd(t.main, [], cleanEnv, { gh: noGh }));
  assert.deepEqual(before.map((e) => e.change), ['a']);
  const side = withSide(t);
  const list = entriesOfRun(stateCmd(t.main, [], cleanEnv, { gh: noGh }));
  assert.deepEqual(list.map((e) => e.change), ['a', 'x']);
  assert.deepEqual(list[0], before[0], 'a reads as before');
  assert.deepEqual(list[1], {
    change: 'x', state: 'blocked', reason: { code: 'wrong-branch', text: wrongBranchText('en') }, stage: null, stageTitle: null, phase: null,
    stageIcon: null, stateIcon: '⛔', title: '⛔ x', since: null, script: null, root: side, branch: 'side', stages: null, stageResults: null,
  });
});

test('unlocated 1: state in Brazilian Portuguese gives the same code and the pt-BR phrase', () => {
  const t = roundOf({ a: OPEN });
  const side = withSide(t);
  const list = entriesOfRun(main(['state', '--lang', 'pt-BR'], { cwd: t.main, env: cleanEnv, gh: noGh }));
  const x = list.find((e) => e.change === 'x');
  assert.deepEqual([x.state, x.reason.code, x.root, x.branch, x.title], ['blocked', 'wrong-branch', side, 'side', '⛔ x']);
  assert.equal(x.reason.text, wrongBranchText('pt-BR'));
  assert.notEqual(x.reason.text, wrongBranchText('en'));
});

test('unlocated 1: state --change x prints the list\'s entry', () => {
  const t = roundOf({ a: OPEN });
  withSide(t);
  const listed = entriesOfRun(stateCmd(t.main, [], cleanEnv, { gh: noGh })).find((e) => e.change === 'x');
  const one = entryOf(stateCmd(t.main, ['--change', 'x'], cleanEnv, { gh: noGh }));
  assert.equal(one.state, 'blocked');
  assert.deepEqual(one, listed);
});

test('unlocated 1: state --change nope in the unplaced setup still exits 3', () => {
  const t = roundOf({ a: OPEN });
  withSide(t);
  const r = stateCmd(t.main, ['--change', 'nope'], cleanEnv, { gh: noGh });
  assert.equal(r.code, 3);
  const out = JSON.parse(r.stdout);
  assert.equal(out.reply, render('en', 'request-unreadable'));
  assert.match(out.error, /no change named nope/);
  assert.equal(out.changes, undefined, 'no state is printed');
});

test('unlocated 1: next --change x from the worktree on another branch gives x\'s action', () => {
  const t = roundOf();
  const side = withSide(t);
  const r = main(['next', '--change', 'x', '--lang', 'en'], { cwd: side, env: cleanEnv });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.change, action.root, action.stage], ['x', side, 'proposal']);
});

test('unlocated 1: the change run\'s stop lock in that worktree refuses for x\'s ready stage', () => {
  const t = roundOf();
  const side = withSide(t);
  const r = hook('stop', stopInput(side, runTranscript('x')), { TMPDIR: sandbox() });
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /the change x has the stage proposal ready/);
});

test('unlocated 1: state follows the run file first for an unplaced change', async (t) => {
  const r = roundOf({ a: OPEN });
  const side = withSide(r);
  await t.test('a declared end of x wins over the stand-in', () => {
    writeRunFile(r.main, { declared: { x: { state: 'blocked', why: 'tests-red', params: { phase: 1 } } } });
    const x = entriesOfRun(stateCmd(r.main, [], cleanEnv, { gh: noGh })).find((e) => e.change === 'x');
    assert.deepEqual([x.state, x.reason.code, x.root, x.branch], ['blocked', 'tests-red', side, 'side']);
    assert.equal(x.reason.text, render('en', 'blocked-why.tests-red', { phase: 1 }));
    assert.notEqual(x.reason.code, 'wrong-branch');
  });
  await t.test('a stage of x in flight reads as running', () => {
    writeRunFile(r.main, { inflight: { x: { kind: 'agent', stage: 'design', agentType: 'change-planner', at: new Date().toISOString() } } });
    const x = entriesOfRun(stateCmd(r.main, [], cleanEnv, { gh: noGh })).find((e) => e.change === 'x');
    assert.deepEqual([x.state, x.reason, x.stage], ['running', null, 'design']);
  });
});

test('unlocated 1: state --change of a change archived on origin with a stale copy in a worktree on another branch reads archived', async (t) => {
  const r = roundRepo({ roadmap: '# Roadmap\n', config: 'schema: devkit\n' });
  const old = r.addWt('old-wt');
  addChange(old, 'foo', ['requirements'], { commit: false });
  archiveOnOrigin(r, 'foo');
  await t.test('the stale copy records no creation day', () => {
    const e = entryOf(stateCmd(r.main, ['--change', 'foo'], cleanEnv, { gh: archiveGh([]) }));
    assert.deepEqual([e.state, e.reason, e.title, e.root, e.branch], ['archived', null, '📦 foo', null, null]);
  });
  await t.test('a new change that reuses the id, created after the archive, is blocked', () => {
    withCreated(old, 'foo', '2026-11-21');
    const e = entryOf(stateCmd(r.main, ['--change', 'foo'], cleanEnv, { gh: archiveGh([]) }));
    assert.deepEqual([e.state, e.reason?.code, e.branch], ['blocked', 'wrong-branch', 'old-wt']);
  });
});

test('change-state ADR 0017: the documents follow', () => {
  const name = '0017-a-change-state-is-derived-in-one-place.md';
  const adr = readRepo('docs', 'adr', name);
  assert.equal(adr.split('\n')[0], '# ADR 0017: A change\'s state is derived in one place, and a stopped change\'s session title shows it');
  for (const h of ['## Context', '## Decision', '## Consequences', '### Review trigger', '## Alternatives considered']) {
    assert.ok(adr.split('\n').includes(h), `ADR 0017 has ${h}`);
  }
  assert.match(adr, /^- Status: accepted$/m);
  assert.match(adr, /^- Change: change-state$/m);
  assert.match(adr, /^- Amends: ADR 0014 \(0014-each-roadmap-change-runs-in-a-session-of-its-own\.md\), decision 3, the title of a change session$/m);
  // The change folder moves to openspec/changes/archive/<date>-change-state/ when the change is archived.
  const changesDir = join(REPO_ROOT, 'openspec', 'changes');
  const archived = existsSync(join(changesDir, 'archive')) ? readdirSync(join(changesDir, 'archive')).filter((d) => /^\d{4}-\d{2}-\d{2}-change-state$/.test(d)).sort() : [];
  const approvalPath = existsSync(join(changesDir, 'change-state', 'approval.md')) ? join(changesDir, 'change-state', 'approval.md') : join(changesDir, 'archive', archived[archived.length - 1] ?? '', 'approval.md');
  const approval = readFileSync(approvalPath, 'utf8');
  const date = approval.match(/^- Date: (\d{4}-\d{2}-\d{2})$/m)?.[1];
  const words = approval.match(/^- Owner's words: "(.+)"$/m)?.[1].replaceAll('`', '');
  assert.ok(date && words, 'approval.md has its date and the owner\'s words');
  assert.match(adr, new RegExp(`^- Accepted by: the owner, on ${date}, in the message that approved the plan of the change: \`${words}\`; recorded in \`openspec/changes/change-state/approval\\.md\`$`, 'm'));
  for (const icon of ['🙋', '⏳', '⛔', '📦']) assert.ok(adr.includes(icon), `ADR 0017 names ${icon}`);
  const link = `[ADR 0017](${name})`;
  const adr14 = readRepo('docs', 'adr', '0014-each-roadmap-change-runs-in-a-session-of-its-own.md');
  assert.ok(adr14.split('\n').slice(0, 8).includes(`- Amended by ADR 0017 (${name})`), 'ADR 0014 has the Amended by line in its header');
  const adr10 = readRepo('docs', 'adr', '0010-openspec-as-the-harness.md');
  for (const t of [adr14, adr10]) {
    assert.match(t, /Note \(change-state, 2026-11-22\):/);
    assert.ok(t.includes(link), 'the Note links ADR 0017');
  }
  const adrs = readRepo('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(adrs, /0017 a change's state is derived in one place and a stopped change's title shows it, amends 0014/);
  const flow = readRepo('docs', 'openspec-flow.md');
  const a = flow.indexOf("**A change's state.**");
  assert.ok(a > flow.indexOf('**Waiting on GitHub.**'), 'the paragraph follows "Waiting on GitHub"');
  const part = flow.slice(a, flow.indexOf('\n\n', a)).replace(/\s+/g, ' ');
  assert.ok(part.includes('ADR 0017'), 'the paragraph cites ADR 0017');
  assert.doesNotMatch(flow, /\(ready, waits for a place\)/);
});

test('unlocated 3: the state paragraph of docs/openspec-flow.md names the unplaced change and the locate order', () => {
  const flow = readRepo('docs', 'openspec-flow.md');
  const a = flow.indexOf("**A change's state.**");
  assert.ok(a >= 0, 'the state paragraph exists');
  const part = flow.slice(a, flow.indexOf('\n\n', a)).replace(/\s+/g, ' ');
  for (const phrase of ['wrong-branch', 'chore/archive-<id>', 'the checkout it is called from']) {
    assert.ok(part.includes(phrase), `the state paragraph names ${phrase}`);
  }
});

// ================================================================ commit-attribution (D-7, T1 to T20)

const ASK = () => changeLoopModule.ATTRIBUTION_ASK;
const LANGUAGE_SENTENCE = "Write the change's files in English.";
// The hand-offs that open or update the pull request add this between the complete brief and the request.
const NOT_READY_SENTENCE = ' The change is not ready when this agent returns: nobody calls the pull request ready until `change-loop.mjs next` returns an action of kind `end`, and that action says where the change stands (`ready` in `pr` mode, `boarded` with a delivery train).';
const COMMIT_ROWS = {
  commit: { paths: [] },
  'open-pr': { number: 12 },
  push: { number: 12 },
  'open-archive-pr': { branch: 'chore/archive-feat', title: 't' },
  'push after a release merge': { number: 12, branch: 'feat', command: ['git', 'push', 'origin', 'feat'] },
};

for (const [n, step] of [[1, 'commit'], [2, 'open-pr'], [3, 'push'], [4, 'open-archive-pr'], [5, 'push after a release merge']]) {
  test(`commit-attribution AC-1 T${n} the ${step} hand-off to the commit agent ends with the attribution request once`, () => {
    const a = build(rowOf(step === 'push after a release merge' ? 'push' : step, COMMIT_ROWS[step]));
    assert.equal(a.agent, COMMIT);
    assert.doesNotMatch(JSON.stringify(a), /--force|push-rebased/, 'a plain push, never a rewrite');
    assert.ok(ASK().length > 0, 'the request is exported');
    assert.ok(a.brief.endsWith(ASK()), a.brief);
    assert.equal(a.brief.split(ASK()).length - 1, 1, 'the request is there once');
    const tail = ['commit', 'open-archive-pr'].includes(step) ? LANGUAGE_SENTENCE : `${LANGUAGE_SENTENCE}${NOT_READY_SENTENCE}`;
    assert.ok(a.brief.slice(0, -ASK().length).endsWith(tail), a.brief);
  });
}

const NO_REQUEST = [
  [6, 'implement', () => build(rowOf('implement', { phase: 1 }))],
  [7, 'resolve-release-conflict', () => build(rowOf('resolve-release-conflict', { number: 12, paths: ['CHANGELOG.md'], base: 'main', command: ['git', 'merge', 'origin/main'] }))],
  [8, 'verify', () => build(rowOf('verify'))],
  [9, 'proposal', () => run({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file') } })],
  [10, 'readiness', () => run({ rep: { next: nextOf(FLOWS.devkit, 'readiness', 'no-file') } })],
];
for (const [n, label, make] of NO_REQUEST) {
  test(`commit-attribution AC-1 T${n} the ${label} hand-off does not carry the attribution request`, () => {
    const a = make();
    assert.equal(a.kind, 'agent');
    assert.ok(ASK().length > 0, 'the request is exported');
    assert.ok(!a.brief.includes(ASK()), a.brief);
    assert.ok(a.brief.endsWith(LANGUAGE_SENTENCE), a.brief);
  });
}

test('commit-attribution AC-1 T11 a commit step handed to another agent carries no request', () => {
  const a = build(rowOf('commit', { agent: TDD, paths: [] }));
  assert.equal(a.agent, TDD);
  assert.ok(ASK().length > 0, 'the request is exported');
  assert.ok(!a.brief.includes(ASK()), a.brief);
});

test('commit-attribution AC-1 T12 withAttribution appends the request for the commit agent', () => {
  assert.equal(changeLoopModule.withAttribution(changeLoopModule.COMMIT_AGENT, 'x'), `x${ASK()}`);
});

test('commit-attribution AC-1 T13 withAttribution leaves another agent\'s text as it is', () => {
  assert.equal(changeLoopModule.withAttribution('devkit-core:tdd-implementer', 'x'), 'x');
});

test('commit-attribution AC-1 T14 withAttribution leaves a text with no agent as it is', () => {
  assert.equal(changeLoopModule.withAttribution(undefined, 'x'), 'x');
});

test('commit-attribution AC-1 T15 the request names the header, the labels, none and verbatim, and no line of its own', () => {
  const ask = ASK();
  assert.ok(ask.includes(changeLoopModule.ATTRIBUTION_HEADER), 'the header');
  for (const part of ['`Commit trailer: <line>`', '`PR footer: <line>`', '`Attribution (from the caller): none`', 'verbatim']) assert.ok(ask.includes(part), part);
  assert.doesNotMatch(ask, /Claude|Sonnet|Opus|Haiku|noreply|@|🤖/);
});

const devkitLine = (start) => skillText().split('\n').find((l) => l.startsWith(start)) ?? '';
const BLOCK_SENTENCE = "the attribution block of the `ship-change` skill's Attribution section";
for (const [n, label, start] of [
  [16, 'Loop agent item', '- `agent`: one Agent call'],
  [17, 'Loop agent item (the plain push after a release merge)', '- `agent`: one Agent call'],
  [18, 'roadmap agent item', '     - `agent`: one Agent call with `run_in_background: true`'], // helper-conductor D-9 (class E): the tick's own agent item
  [19, 'project agent item', '   - `agent`: as the Loop of the change sections says'],
]) {
  test(`commit-attribution AC-1 T${n} the ${label} of the devkit skill names the block for the commit agent`, () => {
    const line = devkitLine(start);
    assert.ok(line.length > 0, `the line starting ${start}`);
    assert.ok(line.includes('devkit-core:commit-and-pr'), line);
    assert.ok(line.includes(BLOCK_SENTENCE), line);
  });
}

test('commit-attribution AC-1 T20 the request, the ship-change skill and the agent share one block format', () => {
  const ship = readFileSync(join(REPO_ROOT, 'plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md'), 'utf8');
  const shipSection = section(ship, '## Attribution', '\n## Loop');
  const agentMd = readFileSync(join(REPO_ROOT, 'plugins', 'core', 'agents', 'commit-and-pr.md'), 'utf8');
  const receives = section(agentMd, '## Receives', '## Preconditions');
  for (const part of [changeLoopModule.ATTRIBUTION_HEADER, 'Commit trailer:', 'PR footer:', 'Attribution (from the caller): none']) {
    assert.ok(ASK().includes(part), `the request: ${part}`);
    assert.ok(shipSection.includes(part), `the ship-change section: ${part}`);
    assert.ok(receives.includes(part), `the agent's Receives: ${part}`);
  }
});

// ================================================================ commit-trailer-block (T1 to T14)

// Invariant: the commit agent's text states the trailer block's shape (trailer form, the last paragraph after a blank line, one line each, other lines and body footers before it) and its two checks (git interpret-trailers on the message file before git commit -F, git log %(trailers) after it, refused with no push and no amend on a miss; none, a message with no attribution line of trailer form and message-less calls exempt), places the caller's lines as that shape states, and the commit skill and the flow page state the shape, the flow page scoping the refusal to the call that made the commit. Layer: the Markdown the agent runs on, read as text; git's reading of each shape is proven on real git in proof/git-probe.txt and the real run (tasks 1.7, 1.8). Suite: change-loop-remote-state-locate (commit-attribution's section).

const AGENT_MD = () => readRepo('plugins', 'core', 'agents', 'commit-and-pr.md');
const ATTRIBUTION = () => section(AGENT_MD(), '## Attribution', '## Escalate');
const STEP_3 = () => section(AGENT_MD(), '3. **Commit**', '4. **Push**');
const ESCALATE = () => section(AGENT_MD(), '## Escalate', '## Returns');
const TRAILER_FORM = /^[A-Za-z0-9-]+: \S/;
// The lines of the last paragraph when every one is of trailer form, else [] (git's rule for a paragraph of trailers only).
const lastBlock = (text) => {
  const last = text.replace(/\n+$/, '').split(/\n[ \t]*\n/).pop().split('\n');
  return last.every((line) => TRAILER_FORM.test(line)) ? last : [];
};
// The fenced example after "**The shape.**" in the Attribution section.
const EXAMPLE = () => {
  const after = ATTRIBUTION().split('**The shape.**')[1] ?? '';
  return (after.split('```\n')[1] ?? '');
};
const BLOCK = ['First-Token: <the first attribution line of trailer form>', 'Second-Token: <the next one>'];
const OTHER_LINE = '<an attribution line not of trailer form, byte for byte>';
const includesAll = (text, label, parts) => {
  for (const part of parts) assert.ok(text.includes(part), `${label}: ${part}`);
};
const lineStarting = (md, start) => md.split('\n').find((line) => line.startsWith(start)) ?? '';

test('commit-trailer-block AC-1 T1 the shape names trailer form, the last paragraph after a blank line and one line each', () => {
  includesAll(ATTRIBUTION(), 'Attribution', [
    '`Token: value`',
    'a token of letters, digits and hyphens, a colon, a space and a value',
    "the message's last paragraph, after a blank line, one per line with no blank line between them, so git reads each as a trailer",
  ]);
});

test('commit-trailer-block AC-1 T2 the example ends with a separated block of two trailer lines', () => {
  assert.deepEqual(lastBlock(EXAMPLE()), BLOCK, 'the last paragraph of the example');
  assert.ok(EXAMPLE().includes(`\n\n${BLOCK[0]}\n${BLOCK[1]}`), 'a blank line before the block');
});

test('commit-trailer-block AC-1 T3 a glued block and a block split by a blank line are not the shape', () => {
  assert.deepEqual(lastBlock(EXAMPLE().replace('\n\nFirst-Token', '\nFirst-Token')), [], 'glued to the line above');
  const split = lastBlock(EXAMPLE().replace('\nSecond-Token', '\n\nSecond-Token'));
  assert.deepEqual(split, [BLOCK[1]], 'split by a blank line');
  assert.notDeepEqual(split, BLOCK);
  includesAll(ATTRIBUTION(), 'Attribution', ['no blank line between them']);
});

test("commit-trailer-block AC-2 AC-3 T4 the shape holds for the caller's lines and for the environment's", () => {
  includesAll(ATTRIBUTION(), 'Attribution', [
    "The shape is the same for the caller's lines and for those of the environment or the user",
    '**The block gives lines.**',
    '**No block**',
  ]);
  includesAll(STEP_3(), 'step 3', ['End the message with the attribution lines that Attribution below gives, in the shape it states; add none of your own.']);
});

test('commit-trailer-block AC-4 T5 none writes no block and runs neither check', () => {
  includesAll(ATTRIBUTION(), 'Attribution', ['with `none` there is no block']);
  includesAll(STEP_3(), 'step 3', ['With `Attribution (from the caller): none`, or when the message has no attribution line of trailer form, run neither check.']);
});

test('commit-trailer-block AC-5 T6 a line not of trailer form goes byte for byte in a paragraph of its own before the block, order kept', () => {
  includesAll(ATTRIBUTION(), 'Attribution', [
    'An attribution line not of trailer form is written byte for byte in a paragraph of its own before that block',
    'Each group keeps the order its lines were given in',
  ]);
  const example = EXAMPLE();
  assert.ok(example.includes(`${OTHER_LINE}\n\n`), 'a blank line after the other line');
  assert.ok(example.indexOf(OTHER_LINE) < example.indexOf(BLOCK[0]), 'the other line comes before the block');
});

test('commit-trailer-block AC-6 T7 a body footer goes in a paragraph before the block, never in it', () => {
  includesAll(ATTRIBUTION(), 'Attribution', ['A body footer such as `BREAKING CHANGE: <text>` goes in a paragraph before the block, never in it']);
  const example = EXAMPLE();
  const footer = example.indexOf('BREAKING CHANGE:');
  assert.ok(footer >= 0 && footer < example.indexOf(BLOCK[0]), 'the footer comes before the block');
  assert.ok(!lastBlock(example).some((line) => line.startsWith('BREAKING CHANGE')), 'the block holds no footer');
});

test('commit-trailer-block AC-7 T8 the message file is checked with interpret-trailers before git commit -F, and a miss is fixed in the message', () => {
  const step = STEP_3();
  includesAll(step, 'step 3', [
    'a message file outside the repository, made with',
    '`mktemp`',
    'quoted heredoc',
    'Run `git interpret-trailers --parse --no-divider <file>`.',
    'Commit with `git commit -F <file>` only when each attribution line of trailer form is a line of its output; otherwise fix the message file and check again.',
    'Remove the file once `git commit` has run',
  ]);
  assert.ok(step.indexOf('git interpret-trailers') < step.indexOf('git commit -F'), 'the check comes before the commit');
  assert.ok(!step.includes('HEREDOC'), 'the message no longer goes straight into git commit');
  includesAll(ATTRIBUTION(), 'Attribution', ['inside the quoted heredoc that writes the message file']);
});

test('commit-trailer-block AC-8 T9 after the commit git log confirms, and a miss means no push, no amend and refused with the sha and the lines', () => {
  includesAll(STEP_3(), 'step 3', [
    "Run `git log -1 --format='%(trailers)'`.",
    'do not push and do not amend',
    'stop with `Outcome: refused — trailers missing at <sha>: <line>; <line>`',
  ]);
  includesAll(ESCALATE(), 'Escalate', ['**The confirmation after the commit misses a trailer**', "Don't push, don't amend"]);
  includesAll(section(AGENT_MD(), '## Never'), 'Never', ['`git commit --amend`']);
});

test('commit-trailer-block AC-7 AC-8 T10 every message the agent writes is checked, and a call that writes none is not', () => {
  includesAll(STEP_3(), 'step 3', [
    'Every commit whose message you write takes both checks: an ordinary call, a commit-only call and an archive call.',
    'A call that writes no message (a push of commits already made, `push-support`, the cherry-picks of a test-branch archive call) runs none.',
  ]);
});

test('commit-trailer-block AC-9 T11 the commit skill and the flow page state the separation', () => {
  const skill = lineStarting(readRepo('plugins', 'core', 'skills', 'commit-message-guidelines', 'SKILL.md'), '- **Attribution trailers**');
  includesAll(skill, 'the skill', ["the message's last paragraph, after a blank line", 'one per line with no blank line between them', '`BREAKING CHANGE:`']);
  const flow = lineStarting(readRepo('docs', 'openspec-flow.md'), '**Attribution.**');
  includesAll(flow, 'the flow page', [
    "as the message's last paragraph, after a blank line",
    '`git interpret-trailers --parse --no-divider`',
    "`git log -1 --format='%(trailers)'`",
  ]);
});

test("commit-trailer-block AC-5 T12 the caller's lines are placed as the shape states, each group in the block's order, and the footer lines end the PR body", () => {
  const bullet = lineStarting(ATTRIBUTION(), '- **The block gives lines.**');
  includesAll(bullet, 'the bullet', [
    "Write in the commit message exactly the text after each `Commit trailer:` line, placed as **The shape** below states, each group in the block's order,",
    'and end the PR body with exactly the text after each `PR footer:` line, in order.',
  ]);
  assert.ok(!bullet.includes('End the commit message with exactly the text after each `Commit trailer:` line'), 'the message no longer ends with every caller line in the block order');
});

test('commit-trailer-block AC-7 T13 a message with no attribution line of trailer form takes neither check', () => {
  const bullet = lineStarting(STEP_3(), '   - With `Attribution (from the caller): none`');
  includesAll(bullet, 'the exemption bullet of step 3', ['or when the message has no attribution line of trailer form, run neither check.']);
});

test('commit-trailer-block AC-8 AC-9 T14 the flow page scopes the refusal to the call that made the commit', () => {
  const flow = lineStarting(readRepo('docs', 'openspec-flow.md'), '**Attribution.**');
  includesAll(flow, 'the flow page', ['a call that finds a line missing after its own commit pushes nothing and amends nothing.']);
  assert.ok(!flow.includes('pushes no commit that misses one'), 'a later push runs no check, so the page promises nothing about it');
});

// ---------------------------------------------------------------- commit-trailer-loose-ends (L1 to L5)
// Invariant: a body footer of trailer form goes before the block in the agent's text, its example and the commit skill; the Returns block
// gives `none (refused)` to an ordinary or archive call refused before a PR, and no made-up value; step 3 and Escalate keep the clauses
// `whatever its result`, `use the path it prints` and `show the sha and each missing line`. Each test also shows that the text with its
// clause removed or moved fails it. Layer: the Markdown the agent runs on, read as text; the real run (task 2.1) shows the agent
// follows it. Suite: change-loop-remote-state-locate (commit-trailer-block's section).
const RETURNS = () => section(AGENT_MD(), '## Returns', '## Never');
const REFS = 'Refs: #<n>';
const PR_VALUES = ['<url>', 'none (commit only)', 'none (refused)'];
const prValues = (text) => lineStarting(text, 'PR: ').slice('PR: '.length).split(' | ');
// The text with its first copy of `clause` removed, after asserting the clause is there.
const without = (text, clause) => {
  assert.ok(text.includes(clause), `present: ${clause}`);
  return text.replace(clause, '');
};

test('commit-trailer-loose-ends AC-1 L1 a body footer of trailer form goes before the block, in the text, the example and the skill', () => {
  includesAll(ATTRIBUTION(), 'Attribution', [
    'A body footer of trailer form, such as `Refs: #<n>` or `Closes: #<n>`, goes in that paragraph before the block too, never in it, so git reads only the attribution lines as trailers.',
  ]);
  const example = EXAMPLE();
  assert.ok(example.split('\n').includes(REFS), 'the example holds the footer line');
  assert.ok(example.indexOf(REFS) < example.indexOf(BLOCK[0]), 'the footer is before the block');
  assert.deepEqual(lastBlock(example), BLOCK);
  const skill = lineStarting(readRepo('plugins', 'core', 'skills', 'commit-message-guidelines', 'SKILL.md'), '- **Attribution trailers**');
  includesAll(skill, 'the skill line', ['or one of trailer form such as `Refs:` or `Closes:`, ']);
  // The footer moved into the block: git would read it as a trailer.
  const moved = example.replace('\n' + REFS, '').replace(BLOCK[1], BLOCK[1] + '\n' + REFS);
  assert.deepEqual(lastBlock(moved), [...BLOCK, REFS]);
  assert.notDeepEqual(lastBlock(moved), BLOCK);
});

test('commit-trailer-loose-ends AC-2 L2 a refused ordinary or archive call gives PR none (refused), and no other value is made up', () => {
  assert.deepEqual(prValues(RETURNS()), PR_VALUES);
  includesAll(RETURNS(), 'Returns', [
    'An ordinary call or an archive call refused before a PR is opened gives `none (refused)`',
    'A commit-only call gives `none (commit only)`, refused or not.',
    'Never write a URL `gh` did not print, nor any other `none` value.',
  ]);
  includesAll(lineStarting(RETURNS(), 'Outcome: '), 'the Outcome line', ['refused — <reason>']);
  assert.notDeepEqual(prValues(RETURNS().replace('none (refused)', 'none (creation failed)')), PR_VALUES);
  assert.notDeepEqual(prValues(without(RETURNS(), ' | none (refused)')), PR_VALUES);
});

test('commit-trailer-loose-ends AC-3 L3 the message file is removed once git commit has run, whatever its result', () => {
  const clause = 'Remove the file once `git commit` has run, whatever its result.';
  includesAll(lineStarting(STEP_3(), '   - **Check before the commit.**'), 'the check bullet', [clause]);
  const bare = lineStarting(without(STEP_3(), ', whatever its result'), '   - **Check before the commit.**');
  assert.ok(!bare.includes(clause), 'without the clause the sentence is gone');
});

test('commit-trailer-loose-ends AC-4 L4 every later command uses the path mktemp printed', () => {
  const clause = 'made with `mktemp` (use the path it prints in every later command)';
  includesAll(lineStarting(STEP_3(), '3. **Commit**'), 'step 3', [clause]);
  const bare = lineStarting(without(STEP_3(), ' (use the path it prints in every later command)'), '3. **Commit**');
  assert.ok(!bare.includes(clause), 'without the clause the sentence is gone');
});

test('commit-trailer-loose-ends AC-5 L5 the Escalate bullet shows the sha and each missing line', () => {
  const start = '- **The confirmation after the commit misses a trailer**';
  includesAll(lineStarting(ESCALATE(), start), 'the Escalate bullet', ['(a hook rewrote the message): show the sha and each missing line.']);
  const bare = lineStarting(without(ESCALATE(), 'show the sha and each missing line. '), start);
  assert.ok(!bare.includes('show the sha and each missing line.'), 'without the clause the sentence is gone');
});

// ================================================================ commit-message-from-diff (AC-4, AC-5; M1 to M7)
// Invariant: the commit agent's text says where a message's facts come from (the staged diff), what the proposal and the change id give
// (the why, the scope), what a commit of the change's own folder may claim, and how a caller's body is told apart, kept or refused; the
// commit-message-guidelines skill says the same. Layer: plugins/core/agents/commit-and-pr.md and its skill. Suite: change-loop-remote-state-locate.
const cmAgent = () => readRepo('plugins', 'core', 'agents', 'commit-and-pr.md');
const cmReceives = () => section(cmAgent(), '## Receives', '## Preconditions');
const cmPre = () => section(cmAgent(), '\n## Preconditions', '\n## Method');
const cmStep3 = () => section(cmAgent(), '\n3. **Commit**', '\n4. ');
const cmNever = () => section(cmAgent(), '\n## Never');
const cmSkillMd = () => readRepo('plugins', 'core', 'skills', 'commit-message-guidelines', 'SKILL.md');
const cmSkill = () => section(cmSkillMd(), '\n## Write from the staged diff', '\n## Instructions for AI assistants');
const cmHolds = (text, ...strings) => { for (const s of strings) assert.ok(text.includes(s), s); };

test('commit-message-from-diff AC-4 AC-1 M1 Method step 3 reads the whole staged list and content before the title', () => {
  const step = cmStep3();
  cmHolds(step,
    '- **Read the staged diff first.**',
    '`git diff --cached --stat`',
    '`git diff --cached`',
    'A log file under a `proof/` folder may be named; its content is not described.');
  assert.ok(step.indexOf('**Read the staged diff first.**') < step.indexOf('- Title'), 'the read comes before the title');
  const old = "otherwise derive it from the diff and the change's `proposal.md`";
  assert.ok(!cmReceives().includes(old), old);
});

test('commit-message-from-diff AC-4 AC-1 M2 every statement of what changed is found in the staged diff, the proposal gives the why and the change id the scope', () => {
  cmHolds(cmStep3(),
    'Every statement of the title or body about what changed is found in the staged diff.',
    "Read the change's `proposal.md` for the why only: what it promises and the staged diff does not hold is left out.",
    'The change id and the branch name give the scope only, never a fact of the title or body.');
  cmHolds(cmNever(), "State in the title or body a change the staged diff does not hold, or take a fact of what changed from the change id, the branch name or `proposal.md`.");
});

test("commit-message-from-diff AC-4 AC-2 M3 a commit of the change's own folder says so and claims no product change", () => {
  cmHolds(cmStep3(),
    "A commit that stages only files of the change's own folder (`openspec/changes/<id>/`: its evidence, its `proof/` logs, its plan) says that it records those files and nothing more, in the title as in the body",
    'its type is neither `feat` nor `fix`, and neither the title nor the body claims a product change.');
});

test("commit-message-from-diff AC-4 AC-3 M4 a caller's body between the two labelled lines is kept byte for byte, followed only by the attribution lines", () => {
  cmHolds(cmReceives(),
    '`Commit body (from the caller):`',
    '`End of commit body (from the caller).`',
    'before the attribution block (which stays the last lines of the prompt)',
    'The lines between them are the body, byte for byte',
    'a line among them that looks like an attribution line is body text');
  cmHolds(cmStep3(),
    "With a caller's body (Receives), the body is that text, byte for byte, followed only by the attribution lines that Attribution below gives",
    'git commit --cleanup=verbatim -F <file>',
    'a heredoc delimiter that no line of the body equals',
    'the check and the confirmation below still apply');
  cmHolds(cmNever(), "Rewrite, rewrap or trim a caller's body.");
});

test("commit-message-from-diff AC-4 AC-3 M5 a caller's body with a missing label line or no line is refused", () => {
  const agent = cmAgent();
  assert.ok(agent.indexOf('\n## Preconditions') < agent.indexOf('\n## Method'), 'the check precedes every step');
  cmHolds(cmPre(),
    "5. **A caller's body is whole** (Receives)",
    'before any command that changes the index, the files or the remote',
    '`refused — commit body: no end line`',
    '`refused — commit body: no start line`',
    '`refused — commit body: empty`',
    'A refusal runs no `git add` and no `git restore`');
});

test('commit-message-from-diff AC-4 M6 a why summary without the two lines is motivation only', () => {
  cmHolds(cmReceives(),
    'a 1–2 sentence summary of the *why*: motivation only',
    'Without the two lines nothing the caller writes is a body, however complete it looks.');
});

test('commit-message-from-diff AC-5 M7 the commit-message-guidelines skill writes the message from the staged diff', () => {
  const added = cmSkill();
  const skill = cmSkillMd();
  const at = (heading) => skill.indexOf(heading);
  assert.ok(at('\n## Rules for both') < at('\n## Write from the staged diff'), 'the section follows the rules for both');
  assert.ok(at('\n## Write from the staged diff') < at('\n## Instructions for AI assistants'), 'the section precedes the instructions');
  cmHolds(added,
    '`git diff --cached --stat`',
    'Every statement about what changed is found in the staged diff.',
    '**A commit of records only** (evidence, logs, plan files) says so and claims no product change.',
    'what it promises and the staged diff does not hold stays out of the message',
    'never a fact');
});

// ================================================================ commit-message-loose-ends (K1 to K11)
// Invariant: precondition 5 of the commit agent names each fault of a caller's body with its own refusal and the order they are checked
// in; step 3 names each commit command in a sentence of its own; neither the agent nor the commit-message-guidelines skill states a
// timing remark of the caller's prompt, while a caller's body stays byte for byte; five clauses the review of commit-message-from-diff
// named stay. Each test also shows that the text with its clause removed or changed fails it. Layer: plugins/core/agents/commit-and-pr.md
// and its skill, read as text; the real run (task 2.1) shows the agent follows them. Suite: change-loop-remote-state-locate.
const CM_ORDER = ['repeated label', 'no start line', 'no end line', 'empty'];
const cmRefusals = (text) => [...text.matchAll(/`refused — commit body: ([a-z ]+)`/g)].map((m) => m[1]);
const cmLine = (text, start) => lineStarting(text, start);
const CM_READ = '   - **Read the staged diff first.**';
const CM_BODY = "   - With a caller's body (Receives)";
const CM_CHECK = '   - **Check before the commit.**';
const CM_RECEIVES = "- Optionally, a **caller's body**";
const CM_S0 = 'Check the faults below in this order and refuse at the first that holds.';
const CM_S1 = 'First, a label line that appears twice (two start lines, or two end lines) is refused with `refused — commit body: repeated label`.';
const CM_S2 = 'Second, an end line with no start line before it, an end line that comes before the start line included, is refused with `refused — commit body: no start line`.';
const CM_S3 = 'Third, a start line with no end line after it is refused with `refused — commit body: no end line`.';
const CM_S4 = 'Last, two label lines with no line between them are refused with `refused — commit body: empty`.';
const CM_CA = "A message that holds a caller's body (Receives) is committed with `git commit --cleanup=verbatim -F <file>`, so git strips no line or space of it.";
const CM_CB = 'Every other message is committed with `git commit -F <file>`.';
const CM_NV = "State in the title or body a remark of the caller's prompt about the call's timing (that review comes next, that the commit comes before review, when or how fast the caller wants it): it is a fact about the call, not about the change.";
const CM_NB = "A caller's body is still written byte for byte, whatever it says.";
const CM_SK = "**A remark about the call's timing** (that review comes next, that the commit comes before review, when or how fast it is wanted) is a fact about the call, not about the change: it stays out of the subject and the body.";

test('commit-message-loose-ends AC-1 K1 a repeated label line is refused with repeated label', () => {
  cmHolds(cmPre(), CM_S1);
  assert.ok(!cmRefusals(without(cmPre(), CM_S1)).includes('repeated label'));
});

test('commit-message-loose-ends AC-2 K2 an end line before the start line is refused with no start line', () => {
  cmHolds(cmPre(), CM_S2);
  const clause = ', an end line that comes before the start line included,';
  assert.ok(!without(cmPre(), clause).includes('an end line that comes before the start line'));
});

test('commit-message-loose-ends AC-3 K3 each fault gives its own refusal, checked in a stated order', () => {
  const pre = cmPre();
  cmHolds(pre, CM_S0, CM_S1, CM_S2, CM_S3, CM_S4);
  const at = [CM_S0, CM_S1, CM_S2, CM_S3, CM_S4].map((s) => pre.indexOf(s));
  for (let i = 1; i < at.length; i += 1) assert.ok(at[i - 1] < at[i], 'sentence ' + i + ' follows sentence ' + (i - 1));
  assert.deepEqual(cmRefusals(pre), CM_ORDER);
  const a = 'commit body: no start line`';
  const b = 'commit body: no end line`';
  assert.ok(pre.includes(a) && pre.includes(b));
  const swapped = pre.replace(a, '\u0000').replace(b, a).replace('\u0000', b);
  assert.notDeepEqual(cmRefusals(swapped), CM_ORDER);
  assert.ok(!swapped.includes(CM_S2) && !swapped.includes(CM_S3));
});

test('commit-message-loose-ends AC-4 K4 precondition 5 runs when the prompt holds either of its label lines', () => {
  const clause = 'when the prompt holds either of its label lines: check the two lines';
  cmHolds(cmPre(), clause);
  assert.ok(!cmPre().replace('either of its label lines', 'both of its label lines').includes(clause));
});

test('commit-message-loose-ends AC-4 K5 the staged diff is read all of it however large', () => {
  cmHolds(cmLine(cmStep3(), CM_READ), 'the staged content (`git diff --cached`), all of it however large.');
  assert.ok(!cmLine(without(cmStep3(), ', all of it however large'), CM_READ).includes('however large'));
});

test("commit-message-loose-ends AC-4 K6 each label line of a caller's body is alone on its line", () => {
  cmHolds(cmLine(cmReceives(), CM_RECEIVES), 'and the line `End of commit body (from the caller).`, each alone on its line, before the attribution block');
  assert.ok(!cmLine(without(cmReceives(), ', each alone on its line'), CM_RECEIVES).includes('alone on its line'));
});

test("commit-message-loose-ends AC-4 K7 with a caller's body the agent writes only the title, from the staged diff", () => {
  cmHolds(cmLine(cmStep3(), CM_BODY), 'followed only by the attribution lines that Attribution below gives; write only the title, from the staged diff.');
  assert.ok(!cmLine(without(cmStep3(), '; write only the title, from the staged diff'), CM_BODY).includes('write only the title'));
});

test('commit-message-loose-ends AC-4 K8 the skill reads the staged content with git diff --cached', () => {
  cmHolds(cmSkill(), 'and the staged content (`git diff --cached`), before the subject or the body');
  assert.ok(!without(cmSkill(), ' and the staged content (`git diff --cached`)').includes('`git diff --cached`'));
});

test('commit-message-loose-ends AC-5 K9 step 3 names each commit command in a sentence of its own', () => {
  const step3 = cmStep3();
  const check = cmLine(step3, CM_CHECK);
  cmHolds(check, CM_CA, CM_CB);
  assert.equal(step3.split('`git commit --cleanup=verbatim -F <file>`').length - 1, 1);
  const body = cmLine(step3, CM_BODY);
  cmHolds(body, 'the check below names the command that commits it');
  assert.ok(!body.includes('git commit --cleanup=verbatim'));
  const tie = ' so git strips no line or space of it. Every other message is committed with ';
  assert.ok(check.includes(tie));
  const joined = check.replace(tie, ' so git strips no line or space of it, and every other message with ');
  assert.ok(!joined.includes(CM_CA) && !joined.includes(CM_CB));
});

test("commit-message-loose-ends AC-6 K10 the agent states no timing remark and still keeps a caller's body byte for byte", () => {
  const never = cmNever();
  cmHolds(never, CM_NV, CM_NB);
  assert.ok(never.indexOf(CM_NV) < never.indexOf(CM_NB));
  assert.ok(!without(never, CM_NV).includes("the call's timing"));
  assert.ok(!without(never, CM_NB).includes('still written byte for byte'));
});

test('commit-message-loose-ends AC-6 K11 the skill keeps a timing remark out of a message', () => {
  cmHolds(cmSkill(), CM_SK);
  assert.ok(!without(cmSkill(), CM_SK).includes("the call's timing"));
});

// Invariant (AC-5): the criteria of a pull request body come from the file that owns them in the
// change's script. Layer: plugins/core/agents/commit-and-pr.md. Suite: change-loop-remote-state-locate.
test('delivered-change-release-asked-again AC-5 the commit agent takes the criteria from requirements.md on devkit-lite and proposal.md on devkit, in Method step 5 and in the open-prs call, and no longer from proposal.md alone', () => {
  const agent = cmAgent();
  const bySchema = /requirements\.md[\s\S]*devkit-lite[\s\S]*proposal\.md[\s\S]*`devkit`/;
  const bullet = agent.split('\n').find((line) => line.includes('"Closes change `<id>`"')) ?? '';
  assert.match(bullet, bySchema, 'Method step 5');
  assert.match(cmLine(agent, '- `open-prs`:'), bySchema, 'the Two-PR call');
  assert.ok(!agent.includes('(from `proposal.md`)'), '(from `proposal.md`)');
  cmHolds(cmStep3(), "Read the change's `proposal.md` for the why only");
});

// ---------------------------------------------------------------- roadmap-sessions-upfront, phase 5: the held state through changeState (design D-6, D-11)

// Class M (helper-conductor D-15, D-3): a held change's reason is the hold the drive recorded in the run file (S13); the queue entry, the place and the dependency that the
// session mode read are gone. The facts are the ones `runFactsOf` gives a conducted run.
const heldFacts = (over = {}) => ({ conducted: true, claimed: false, hold: null, line: null, inflight: null, declared: null, waits: false, ...over });
const AT_HELD = '2026-11-21T10:00:00.000Z';
const heldBy = (kind, params = {}) => ({ kind, at: AT_HELD, recheckAt: null, params });
const TASK_HELD = { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: AT_HELD };

test('upfront AC-10 facts: runFactsOf reads the change\'s hold, and no other change\'s', () => {
  const file = (over = {}) => ({ task: TASK_HELD, inflight: {}, declared: {}, announced: {}, starting: [], holds: { a: heldBy('load'), b: heldBy('place') }, ...over });
  assert.deepEqual(runFactsOf(file(), 'a', { onRoadmap: true }).hold, heldBy('load'));
  assert.deepEqual(runFactsOf(file(), 'b', { onRoadmap: true }).hold, heldBy('place'));
  assert.equal(runFactsOf(file(), 'd', { onRoadmap: true }).hold, null, 'another change\'s hold is not this one\'s');
  assert.equal(runFactsOf({ task: TASK_HELD }, 'a', { onRoadmap: true }).hold, null, 'a run file with no holds');
  const facts = runFactsOf(file(), 'a', { onRoadmap: true });
  assert.equal('queued' in facts || 'occupied' in facts || 'waitsFor' in facts, false, 'the queue entry, the place and the dependency are no fact of a change any more');
});

test('upfront AC-10 state: a change held for a place reads held-place with its board words and the title ⏳ <id>', () => {
  const action = build(rowOf('implement', { phase: 1 }), {}, {});
  assert.deepEqual([action.kind, action.stage], ['agent', 'implementation']);
  for (const lang of ['en', 'pt-BR']) {
    const s = changeState(action, heldFacts({ hold: heldBy('place') }), { lang });
    assert.deepEqual([s.state, s.reason.code, s.reason.text], ['running', 'held-place', MESSAGES[lang]['queue.held-place']], lang);
    assert.deepEqual([s.stateIcon, s.stageIcon, s.title], ['⏳', '🛠️', '⏳ feat'], lang);
  }
  assert.equal(MESSAGES.en['queue.held-place'], 'open, waits for a place');
  assert.equal(MESSAGES['pt-BR']['queue.held-place'], 'aberta, espera uma vaga');
  assert.deepEqual(changeLoopModule.HELD_TEXT, { 'held-place': 'queue.held-place', 'held-load': 'queue.held-load', 'held-after': 'queue.held-after' });
  assert.equal(changeLoopModule.WAIT_ICON, '⏳');
});

test('upfront AC-10 state: a change held by the load reads held-load', () => {
  for (const lang of ['en', 'pt-BR']) {
    const s = changeState(planStage(), heldFacts({ hold: heldBy('load') }), { lang });
    assert.deepEqual([s.state, s.reason.code, s.reason.text, s.title, s.stageIcon], ['running', 'held-load', MESSAGES[lang]['queue.held-load'], '⏳ feat', '📝'], lang);
  }
  assert.equal(MESSAGES.en['queue.held-load'], 'open, held by the load');
});

test('upfront AC-10 state: a plan stage held for a dependency not archived reads held-after naming it', () => {
  for (const lang of ['en', 'pt-BR']) {
    const s = changeState(planStage(), heldFacts({ hold: heldBy('after', { after: 'dep' }) }), { lang });
    assert.deepEqual([s.state, s.reason.code, s.reason.text, s.title], ['running', 'held-after', render(lang, 'queue.held-after', { after: 'dep' }), '⏳ feat'], lang);
  }
  assert.equal(stateOf(planStage(), heldFacts({ hold: heldBy('after', { after: 'dep' }) })).reason.text, 'open, waits for dep');
});

test('upfront AC-10 state: a change with no hold, or a claim that runs it, gets no held reason', () => {
  const claimed = stateOf(planStage(), heldFacts({ claimed: true, hold: heldBy('place') }));
  assert.deepEqual([claimed.state, claimed.reason, claimed.stateIcon, claimed.title], ['running', null, null, '📝 feat'], 'a drive that claims the change runs it');
  const ready = stateOf(planStage(), heldFacts());
  assert.equal(ready.reason.code, 'ready', 'no hold: ready stays');
  assert.equal(stateOf(planStage(), heldFacts({ hold: heldBy('github') })).reason.code, 'ready', 'any other hold leaves the loop\'s reading');
});

test('upfront AC-10 state: a change waiting for the owner, blocked or waiting on GitHub keeps its state and title while a drive claims it', () => {
  const held = { claimed: true, hold: heldBy('place') };
  const owner = stateOf(approvalEnd(), heldFacts(held));
  assert.deepEqual([owner.state, owner.reason.code, owner.title], ['waiting-for-owner', 'waiting-approval', '🙋 📝 feat']);
  const blocked = stateOf(ceilingEnd(), heldFacts(held));
  assert.deepEqual([blocked.state, blocked.reason.code, blocked.title], ['blocked', 'ceiling', '⛔ 📝 feat']);
  const github = stateOf(build(rowOf('wait-checks', { pending: ['build'] })), heldFacts(held));
  assert.deepEqual([github.state, github.title], ['waiting-on-github', '⏳ 🚀 feat'], 'the GitHub wait keeps its stage icon beside ⏳');
  const grill = stateOf(grillOf(), heldFacts({ line: { gate: 'grill', questions: [], request: null, summary: null, at: AT_HELD, shown: [], pushedAt: null } }));
  assert.deepEqual([grill.state, grill.title], ['waiting-for-owner', '🙋 ❓ feat'], 'a grill waits for the owner through its line (S10)');
});

test('upfront AC-10 state: outside a conducted run a hold gives no held reason', () => {
  const noTask = stateOf(planStage(), heldFacts({ conducted: false, hold: heldBy('place') }));
  assert.deepEqual([noTask.state, noTask.reason, noTask.title], ['running', null, '📝 feat']);
  assert.deepEqual(stateOf(planStage(), null).reason, null, 'no facts at all');
  const file = { inflight: {}, declared: {}, announced: {}, starting: [], holds: { feat: heldBy('place') } };
  assert.equal(stateOf(planStage(), runFactsOf(file, 'feat', { onRoadmap: true })).reason, null, 'a run file that records no task');
});

test('upfront AC-10 state: a held title of a 70-character id is cut to 59 code points', () => {
  const ctx = { id: 'x'.repeat(70) };
  for (const facts of [heldFacts({ hold: heldBy('place') }), heldFacts({ hold: heldBy('load') }), heldFacts({ hold: heldBy('after', { after: 'dep' }) })]) {
    const s = stateOf(planStage({ ctx }), facts);
    assert.equal(s.reason?.code?.startsWith('held-'), true, 'a held reason');
    const title = s.title;
    assert.ok(title.startsWith('⏳ xxx'), title);
    assert.equal([...title].length, 59);
  }
});
