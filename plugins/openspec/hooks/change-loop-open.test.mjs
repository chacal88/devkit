// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-open.test.mjs
// change-loop.test.mjs, part 2 of 5 (fast-suite D-6): its sections "open (D-4)" to "the locks (D-8, D-12a)", lines 1245 to 1799 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in change-loop-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 1 of 3 (suite-speed D-11; the other parts are change-loop-compozy.test.mjs and change-loop-remote.test.mjs): the loop, its commands and its locks (phase 1: settings, replies and the decision; phase 2: start, open, script, wait; phase 3: the locks). What the three parts share is in change-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync, realpathSync, rmSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import {
  gitRepo, put, commitAll, git, sandbox, cleanEnvLoop as cleanEnv, FLOWS, endOf, reportOf, rowOf, run, head, planChange, stored, commandText,
  typedLine, toolResultLine, runLine, assistantLine, transcriptOf,
} from './test-fixtures.mjs';
import * as guardModule from './guard.mjs';
import { render, main, runCommand } from './change-loop.mjs';
import {
  LOOP, TDD, build, next, parsed, check, deliveredChange, startRun, body, snapshot, devkitRepo, openRun, freshProject, wtOf, WAIT, waited, runOf,
  plainLine, skillBodyLine, runTranscript, IDENT, sh, nextEndLine, endLine,
} from './change-loop-fixtures.mjs';
import { fakeGitFile, spawnNode, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- open (D-4)

test('change-loop open: O1 an id that cannot be a change name creates nothing', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const before = snapshot(t.main);
  for (const id of ['Bad', 'a', 'x--y', 'archive', 'a'.repeat(49), '-x', 'has space', 'a_b', '../x', 'ab-', 'a-', 'x-y-', 'a--b-c', '-']) {
    const r = openRun(t.main, id);
    assert.equal(r.code, 3, id);
    assert.equal(r.stdout.startsWith('devkit-run:'), false);
    const b = body(r);
    assert.equal(b.reply, render('en', 'name-invalid', { id }), id);
  }
  assert.equal(openRun(t.main, 'ab').code, 0, 'two characters is the shortest valid id');
  assert.equal(openRun(t.main, 'a-b-1').code, 0, 'words and digits joined by single dashes');
  assert.equal(openRun(t.main, 'a'.repeat(48)).code, 0, '48 characters is the longest');
  assert.notEqual(snapshot(t.main), before);
});

test('change-loop open: O2 an id already in use creates nothing and says the name is taken', (ctx) => {
  realGit(ctx);
  const cases = {
    'an active folder': (t) => put(t.main, { 'openspec/changes/taken-x/.openspec.yaml': 'schema: devkit\n' }),
    'an archived folder': (t) => put(t.main, { 'openspec/changes/archive/2026-01-01-taken-x/.openspec.yaml': 'schema: devkit\n' }),
    'a folder in another worktree': (t) => put(t.addWt('elsewhere'), { 'openspec/changes/taken-x/.openspec.yaml': 'schema: devkit\n' }),
    'a local branch': (t) => git(t.main, 'branch', 'taken-x'),
    'an archive branch': (t) => git(t.main, 'branch', 'chore/archive-taken-x'),
    'a remote branch': (t) => git(t.main, 'push', '-q', 'origin', 'HEAD:refs/heads/taken-x'),
    'a worktree folder': (t) => mkdirSync(wtOf(t, 'taken-x'), { recursive: true }),
  };
  for (const [label, arrange] of Object.entries(cases)) {
    const t = freshProject();
    arrange(t);
    const before = snapshot(t.main);
    const r = openRun(t.main, 'taken-x');
    assert.equal(r.code, 3, label);
    assert.equal(body(r).reply, render('en', 'name-taken', { id: 'taken-x' }), label);
    assert.equal(snapshot(t.main), before, label);
    assert.equal(existsSync(join(wtOf(t, 'taken-x'), 'openspec')), false, label);
  }
});

// Invariant: `open` refuses where `/devkit change` refuses. Layer: openChange (through projectGate). Suite: guard. The compozy driver is
// built (ADR 0017): its run opens changes with this very command, so it leaves the refusals; the last assertion is its new row.
test('change-loop open: O3 refuses in a project not set up or with an unknown or unbuilt driver', (ctx) => {
  realGit(ctx);
  const cases = [
    ['schema: spec-driven\n', 'not-set-up'],
    ['schema: devkit\ndevkit:\n  driver: robot\n', 'setting-unknown'],
    ['schema: devkit\ndevkit:\n  language: "no tag"\n', 'setting-unknown'],
    ['schema: devkit\ndevkit:\n  driver: script\n', 'driver-not-built'],
  ];
  for (const [config, mode] of cases) {
    const t = freshProject(config);
    const before = snapshot(t.main);
    const r = openRun(t.main, 'new-thing');
    assert.equal(r.code, 3, config);
    assert.equal(r.stdout.startsWith('devkit-run:'), false);
    const asked = body(startRun(t.main, 'change add a thing'));
    assert.equal(asked.mode, mode, config);
    assert.equal(body(r).reply, asked.reply, 'the reply is the one the typed command gives');
    assert.equal(snapshot(t.main), before, config);
  }
  const bare = tmpFolder('devkit-change-loop-bare-');
  assert.equal(openRun(bare, 'new-thing').code, 3);
  const compozy = freshProject('schema: devkit\ndevkit:\n  driver: compozy\n');
  const made = openRun(compozy.main, 'new-thing');
  assert.equal(made.code, 0, made.stdout + made.stderr);
  assert.equal(existsSync(join(wtOf(compozy, 'new-thing'), 'openspec', 'changes', 'new-thing', 'requirements.md')), true, 'open creates the change on compozy');
});

test('change-loop open: O4 starts from origin/<default> after a fetch', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const other = tmpFolder('devkit-change-loop-other-');
  const clone = join(other, 'clone');
  git(other, 'clone', '-q', t.originDir, clone);
  put(clone, { 'NEWS.md': 'news\n' });
  const sha = commitAll(clone, 'news on origin');
  git(clone, 'push', '-q', 'origin', 'main');
  const mainHead = git(t.main, 'rev-parse', 'HEAD');
  assert.notEqual(mainHead, sha);

  const r = openRun(t.main, 'add-csv-export', { request: 'Add a CSV export\nwith two lines\n', script: 'devkit-lite', why: 'small' });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const [first, ...rest] = r.stdout.split('\n');
  assert.equal(first, 'devkit-run: add-csv-export');
  const b = JSON.parse(rest.join('\n'));
  const wt = wtOf(t, 'add-csv-export');
  assert.deepEqual([b.version, b.change, b.script, b.branch, b.base], [1, 'add-csv-export', 'devkit-lite', 'add-csv-export', 'origin/main']);
  assert.equal(realpathSync(b.worktree), realpathSync(wt));
  assert.equal(b.reply, render('en', 'opened', { id: 'add-csv-export', script: 'devkit-lite', other: 'devkit', why: 'small' }));
  assert.match(b.reply, /add-csv-export/);
  assert.match(b.reply, /short script/);
  assert.match(b.reply, /small change that is easy to undo/);

  assert.equal(git(wt, 'rev-parse', 'HEAD~1'), sha, 'the branch starts from the fetched origin/main, the claim on top');
  assert.equal(git(wt, 'log', '-1', '--format=%s'), 'chore(openspec): open add-csv-export');
  assert.equal(git(t.main, 'ls-remote', 'origin', 'refs/heads/add-csv-export').split('\t')[0], git(wt, 'rev-parse', 'HEAD'), 'the claim is on origin');
  assert.equal(git(wt, 'symbolic-ref', '--short', 'HEAD'), 'add-csv-export');
  assert.equal(git(t.main, 'rev-parse', 'HEAD'), mainHead, 'the main checkout is untouched');
  assert.match(git(t.main, 'worktree', 'list', '--porcelain'), /branch refs\/heads\/add-csv-export/);
  const dir = join(wt, 'openspec', 'changes', 'add-csv-export');
  assert.match(readFileSync(join(dir, '.openspec.yaml'), 'utf8'), /^schema: devkit-lite$/m);
  const requirements = readFileSync(join(dir, 'requirements.md'), 'utf8');
  assert.equal(requirements.split('\n')[0], '<!-- devkit-stage requirements result=pending attempt=1 commit=none -->');
  assert.match(requirements, /## Request\n\n> Add a CSV export\n> with two lines\n\n## Assumptions/);

  // A change killed before its first question resumes at the grill with the request on disk (AC-3).
  const again = sh(t.main, ['next', '--change', 'add-csv-export', '--lang', 'en']);
  const action = JSON.parse(again.stdout.split('\n').slice(1).join('\n'));
  assert.deepEqual([action.kind, action.stage, action.root], ['grill', 'requirements', realpathSync(wt)]);
  assert.equal(body(startRun(t.main, 'change add-csv-export')).mode, 'resume');

  const pt = openRun(t.main, 'outro-pedido', { lang: 'pt-BR', script: 'devkit', why: 'ui' });
  assert.equal(pt.code, 0, pt.stderr);
  assert.equal(JSON.parse(pt.stdout.split('\n').slice(1).join('\n')).reply, render('pt-BR', 'opened', { id: 'outro-pedido', script: 'devkit', other: 'devkit-lite', why: 'ui' }));
});

test('change-loop open: O4 with no remote starts from HEAD', (t) => {
  realGit(t);
  const root = devkitRepo();
  put(root, { 'a.txt': 'x\n' });
  const sha = commitAll(root, 'second');
  assert.equal(git(root, 'remote'), '');
  const r = openRun(root, 'local-only', { script: 'devkit' });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const b = JSON.parse(r.stdout.split('\n').slice(1).join('\n'));
  assert.equal(b.base, 'HEAD');
  assert.equal(git(join(root, '.claude', 'worktrees', 'local-only'), 'rev-parse', 'HEAD'), sha);
  assert.ok(existsSync(join(root, '.claude', 'worktrees', 'local-only', 'openspec', 'changes', 'local-only', 'requirements.md')));
});

// O5: a step after `git worktree add` fails. Nothing is left (the same snapshot), the reply is the usage-error one with the
// raw cause in `error`, and the same id opens once the cause is fixed.
const TEMPLATE = 'openspec/schemas/devkit/templates/requirements.md';
const failedOpen = (t, runner) => main(['open', 'half-made', '--script', 'devkit', '--why', 'doubt', '--lang', 'en'], { cwd: t.main, env: cleanEnv, stdin: 'Add a thing', openspec: runner });
const exploded = () => ({ status: 1, stdout: '', stderr: 'openspec exploded' });

test('change-loop open: O5 an OpenSpec command that fails leaves nothing behind and the same id opens afterwards', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const before = snapshot(t.main);
  const r = failedOpen(t, exploded);
  assert.equal(r.code, 3, r.stdout);
  assert.equal(r.stdout.startsWith('devkit-run:'), false);
  const b = body(r);
  assert.match(b.error, /openspec new change failed: openspec exploded/);
  assert.equal(b.reply, render('en', 'request-unreadable'));
  assert.equal(snapshot(t.main), before, 'no worktree, no folder, no branch');
  assert.equal(git(t.main, 'branch', '--list', 'half-made'), '');
  assert.equal(existsSync(wtOf(t, 'half-made')), false);
  const again = openRun(t.main, 'half-made');
  assert.equal(again.code, 0, again.stdout + again.stderr);
  assert.ok(existsSync(join(wtOf(t, 'half-made'), 'openspec', 'changes', 'half-made', 'requirements.md')));
});

test('change-loop open: O5 a requirements template that is missing or has no request section leaves nothing behind and the same id opens afterwards', (ctx) => {
  realGit(ctx);
  const breakers = {
    'a template with no request section': (t) => t.commitOrigin({ [TEMPLATE]: '<!-- devkit-stage requirements result=pending attempt=1 commit=none -->\n# Requirements\n\n## Assumptions\n\n- \n' }, 'break the template'),
    'a schema with no requirements template': (t) => { rmSync(join(t.main, TEMPLATE)); const sha = commitAll(t.main, 'drop the template'); git(t.main, 'push', '-q', 'origin', 'main'); return sha; },
  };
  for (const [label, breakIt] of Object.entries(breakers)) {
    const t = freshProject();
    const good = readFileSync(join(t.main, TEMPLATE), 'utf8');
    breakIt(t);
    const before = snapshot(t.main);
    const r = failedOpen(t, undefined);
    assert.equal(r.code, 3, `${label}: ${r.stdout}`);
    assert.match(body(r).error, /requirements template/, label);
    assert.equal(body(r).reply, render('en', 'request-unreadable'), label);
    assert.equal(snapshot(t.main), before, `${label}: nothing is left`);
    assert.equal(git(t.main, 'branch', '--list', 'half-made'), '', label);
    t.commitOrigin({ [TEMPLATE]: good }, 'fix the template');
    const again = failedOpen(t, undefined);
    assert.equal(again.code, 0, `${label}: the same id opens once the cause is fixed: ${again.stdout}${again.stderr}`);
  }
});

test('change-loop open: O5 each cleanup step is tried on its own: a worktree removal that fails does not leave the branch behind', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const before = snapshot(t.main);
  // The runner breaks the worktree (its .git file is gone) and fails: `git worktree remove` then cannot succeed, and the
  // folder and the registration are left for the next steps.
  const vanish = () => { rmSync(join(wtOf(t, 'half-made'), '.git')); return exploded(); };
  const r = failedOpen(t, vanish);
  assert.equal(r.code, 3, r.stdout);
  assert.match(body(r).error, /openspec exploded/, 'the original error is kept, not the cleanup\'s');
  assert.equal(git(t.main, 'branch', '--list', 'half-made'), '', 'the branch is gone although the first step failed');
  assert.equal(snapshot(t.main), before);
  assert.equal(openRun(t.main, 'half-made').code, 0, 'the same id opens afterwards');
});

test('change-loop open: a missing request, an unknown script or an unknown reason is a usage error and creates nothing', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const before = snapshot(t.main);
  for (const r of [
    openRun(t.main, 'new-thing', { request: '  \n' }),
    openRun(t.main, 'new-thing', { script: 'spec-driven' }),
    openRun(t.main, 'new-thing', { why: 'because' }),
    openRun(t.main, 'new-thing', { args: ['--why', 'small'] }),
    openRun(t.main, 'new-thing', { args: ['--script', 'devkit'] }),
  ]) assert.equal(r.code, 3, r.stdout);
  assert.equal(snapshot(t.main), before);
  assert.equal(openRun(t.main, 'new-thing').code, 0, 'the same call with all three given opens the change');
});

// roadmap-coordinator D-10: two `open` calls at once take turns on one lock in the git common directory.
const openChild = (cwd, id) => new Promise((resolve, reject) => {
  const child = spawnNode(process.execPath, [LOOP, 'open', id, '--script', 'devkit', '--why', 'doubt', '--lang', 'en'], { cwd, env: cleanEnv, stdio: ['pipe', 'pipe', 'pipe'] });
  let stdout = '';
  child.stdout.on('data', (d) => { stdout += d; });
  child.on('error', reject);
  child.on('exit', (code) => resolve({ code, stdout }));
  child.stdin.end('Add a thing\n');
});

test('change-loop open: two opens at once for two ids both open their change, and for one id open it once', async (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const two = await Promise.all([openChild(t.main, 'first-change'), openChild(t.main, 'second-change')]);
  assert.deepEqual(two.map((r) => r.code), [0, 0], two.map((r) => r.stdout).join('\n'));
  for (const id of ['first-change', 'second-change']) assert.ok(existsSync(join(wtOf(t, id), 'openspec', 'changes', id, 'requirements.md')), id);
  assert.equal(git(t.main, 'worktree', 'list').split('\n').length, 3);
  assert.equal(existsSync(join(t.main, '.git', 'devkit-open.lock')), false, 'the lock is removed');

  const same = await Promise.all([openChild(t.main, 'same-change'), openChild(t.main, 'same-change')]);
  assert.deepEqual(same.map((r) => r.code).sort(), [0, 3], same.map((r) => r.stdout).join('\n'));
  const refused = same.find((r) => r.code === 3);
  assert.equal(JSON.parse(refused.stdout).reply, render('en', 'name-taken', { id: 'same-change' }), 'the loser is told the name is taken');
  assert.equal(git(t.main, 'worktree', 'list').split('\n').length, 4, 'one worktree for the id');
  assert.equal(git(t.main, 'branch', '--list', 'same-change').split('\n').length, 1);
  assert.equal(existsSync(join(t.main, '.git', 'devkit-open.lock')), false);
});

test('change-loop open: a lock held by another call is waited for, and one older than ten minutes is taken over', async (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const lock = join(t.main, '.git', 'devkit-open.lock');
  writeFileSync(lock, `${JSON.stringify({ pid: 1, at: new Date().toISOString() })}\n`);
  const waiting = openChild(t.main, 'waits-for-lock');
  let done = false;
  waiting.then(() => { done = true; });
  await new Promise((resolve) => { setTimeout(resolve, 900); });
  assert.equal(done, false, 'the call waits while the lock is held');
  rmSync(lock);
  const r = await waiting;
  assert.equal(r.code, 0, r.stdout);
  assert.equal(existsSync(lock), false);

  writeFileSync(lock, '');
  const old = new Date(Date.now() - 11 * 60_000);
  utimesSync(lock, old, old);
  const taken = openRun(t.main, 'takes-over');
  assert.equal(taken.code, 0, taken.stdout);
  assert.equal(existsSync(lock), false);
});

// ---------------------------------------------------------------- script (D-4)

const scriptRun = (cwd, id, script, why, lang = 'en') => main(['script', id, script, ...(why ? ['--why', why] : []), '--lang', lang], { cwd, env: cleanEnv });
const schemaOf = (checkout, id) => /^schema:\s*(\S+)/m.exec(readFileSync(join(checkout, 'openspec', 'changes', id, '.openspec.yaml'), 'utf8'))[1];
function opened(script) {
  const t = freshProject();
  const r = openRun(t.main, 'feat-x', { script, why: 'small' });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return { t, wt: wtOf(t, 'feat-x') };
}

test('change-loop script: C1 before any proposal the schema line is rewritten and the reply says why', () => {
  const { t, wt } = opened('devkit-lite');
  assert.equal(schemaOf(wt, 'feat-x'), 'devkit-lite');
  const r = scriptRun(t.main, 'feat-x', 'devkit', 'ui');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(body(r).reply, render('en', 'script-switched', { id: 'feat-x', script: 'devkit', why: 'ui' }));
  assert.equal(schemaOf(wt, 'feat-x'), 'devkit');
  assert.equal(body(scriptRun(t.main, 'feat-x', 'devkit-lite', 'small', 'pt-BR')).reply, render('pt-BR', 'script-switched', { id: 'feat-x', script: 'devkit-lite', why: 'small' }), 'the owner can switch back');
});

test('change-loop script: C2 once the proposal exists nothing changes and the reply says the plan is written', () => {
  const { t, wt } = opened('devkit-lite');
  put(wt, { 'openspec/changes/feat-x/proposal.md': '# Proposal\n' });
  const before = readFileSync(join(wt, 'openspec', 'changes', 'feat-x', '.openspec.yaml'), 'utf8');
  const r = scriptRun(t.main, 'feat-x', 'devkit', 'ui');
  assert.equal(r.code, 2);
  assert.equal(body(r).reply, render('en', 'script-locked', { id: 'feat-x' }));
  assert.equal(readFileSync(join(wt, 'openspec', 'changes', 'feat-x', '.openspec.yaml'), 'utf8'), before);
});

test('change-loop script: C3 the script already in use changes nothing and gives no reply', () => {
  const { t, wt } = opened('devkit');
  const file = join(wt, 'openspec', 'changes', 'feat-x', '.openspec.yaml');
  const before = readFileSync(file, 'utf8');
  const r = scriptRun(t.main, 'feat-x', 'devkit');
  assert.equal(r.code, 0);
  assert.equal('reply' in body(r), false);
  assert.equal(readFileSync(file, 'utf8'), before);
  for (const bad of [['feat-x', 'spec-driven'], ['nope', 'devkit'], ['feat-x']]) assert.equal(scriptRun(t.main, ...bad).code, 3, bad.join(' '));
});

test('change-loop script: the P3 trigger hands the switch to the session and its command moves the change to the full script', () => {
  const root = gitRepo({ config: 'schema: devkit-lite\n' });
  const c0 = git(root, 'rev-parse', 'HEAD');
  put(root, {
    'openspec/changes/feat/.openspec.yaml': 'schema: devkit-lite\n',
    'openspec/changes/feat/requirements.md': `${head('requirements', c0)}# Requirements\n\nClassification: kind=feature flags=[ui]\n`,
  });
  commitAll(root, 'requirements passed');
  const a = parsed(next(root)).action;
  assert.deepEqual([a.kind, a.step, a.script], ['session', 'switch-script', 'devkit-lite']);
  assert.equal(a.reply, render('en', 'script-switched', { id: 'feat', script: 'devkit', why: 'ui' }));
  const [cmd, ...args] = a.detail.command;
  const ran = spawnNodeSync(cmd, args, { cwd: root, env: cleanEnv, encoding: 'utf8' });
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(schemaOf(root, 'feat'), 'devkit');
  const after = parsed(next(root)).action;
  assert.equal(after.script, 'devkit');
  assert.notEqual(after.step, 'switch-script');
});

// ---------------------------------------------------------------- resuming (D-6)

test('change-loop resume: the same files give the same action before and after a kill', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const before = sh(root, ['next', '--change', 'feat', '--lang', 'en']);
  assert.equal(before.status, 0, before.stderr);
  // The session is killed here; a new one types /devkit change with no text on the untouched files.
  const start = sh(root, ['start', '--lang', 'en'], 'change\n');
  assert.equal(start.status, 0, start.stderr);
  const b = JSON.parse(start.stdout);
  assert.deepEqual([b.mode, b.change], ['resume', 'feat']);
  const after = sh(root, ['next', '--change', b.change, '--lang', 'en']);
  assert.equal(after.stdout, before.stdout, 'the same action');
  assert.equal(after.status, before.status);
});

test('change-loop next: a blocked change called again ends blocked again', () => {
  const root = planChange({ have: ['requirements', 'proposal', 'specs', 'design', 'tasks', 'readiness'], results: { readiness: 'failed' }, attempts: { readiness: 3 } });
  const first = next(root);
  const second = next(root);
  assert.equal(first.code, 2);
  assert.equal(second.code, 2);
  assert.equal(second.stdout, first.stdout);
  assert.deepEqual([parsed(second).action.end.state, parsed(second).action.end.why], ['blocked', 'ceiling']);
});

// ---------------------------------------------------------------- wait (D-7)
const WAIT_MERGE = build(rowOf('wait-merge', { number: 12 }));
const GH_DOWN = run({ rep: { end: endOf('blocked', 'delivery', 'gh-error', { error: 'HTTP 502' }) } });
const endsWith = async (label, wanted) => {
  const r = await waited([WAIT, WAIT, wanted]);
  assert.deepEqual(r.action, wanted, label);
  assert.equal(r.polls, 3, 'it stops polling at the new decision');
  assert.deepEqual(r.sleeps, [60, 60]);
  return r.action;
};

test('change-loop wait: W1 nothing new keeps polling with no limit of its own', async () => {
  const changed = build(rowOf('enable-auto-merge', { number: 12 }));
  const r = await waited([...Array(51).fill(WAIT), changed]);
  assert.deepEqual(r.action, changed);
  assert.equal(r.polls, 52, 'fifty unchanged polls did not end it');
  assert.equal(r.sleeps.length, 51);
  assert.ok(r.sleeps.every((s) => s === 60), 'the interval is the one asked for');
});

test('change-loop wait: W2 the checks pass in merge mode, it ends with enable-auto-merge', async () => {
  const a = await endsWith('W2', build(rowOf('enable-auto-merge', { number: 12 })));
  assert.deepEqual([a.kind, a.step], ['session', 'enable-auto-merge']);
});

test('change-loop wait: W3 the checks pass in pr mode, it ends with the owner to merge', async () => {
  const a = await endsWith('W3', build(rowOf('ready', { number: 12 })));
  assert.deepEqual([a.end.state, a.end.why], ['waiting-for-owner', 'waiting-merge']);
});

test('change-loop wait: W4 a check fails, it ends with the fix for the implementer', async () => {
  const a = await endsWith('W4', build(rowOf('fix-checks', { checks: ['build'] })));
  assert.deepEqual([a.kind, a.agent, a.step], ['agent', TDD, 'fix-checks']);
});

test('change-loop wait: W5 the pull request merges, it ends with the retro', async () => {
  const a = await endsWith('W5', build(rowOf('retro')));
  assert.deepEqual([a.kind, a.step], ['session', 'retro']);
});

test('change-loop wait: W6 the archive pull request merges, it ends archived', async () => {
  const archived = run({ report: { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] } });
  const r = await waited([WAIT_MERGE, WAIT_MERGE, archived]);
  assert.deepEqual([r.action.end.state, r.action.end.why], ['archived', 'archived']);
  assert.equal(r.polls, 3);
});

test('change-loop wait: W7 the pull request is closed, it ends blocked naming the pull request', async () => {
  const closed = run({ rep: { end: endOf('blocked', 'delivery', 'pr-closed', { number: 12 }) } });
  const a = await endsWith('W7', closed);
  assert.deepEqual([a.end.state, a.end.why], ['blocked', 'pr-closed']);
  assert.match(a.reply, /#12/);
});

test('change-loop wait: W8 two failed reads keep waiting, three in a row end blocked quoting the error', async () => {
  const down = new Error('HTTP 502');
  const changed = build(rowOf('enable-auto-merge', { number: 12 }));
  const kept = await waited([WAIT, down, GH_DOWN, WAIT, changed]);
  assert.deepEqual(kept.action, changed, 'two failures then a success keeps waiting');
  const reset = await waited([WAIT, down, down, WAIT, down, down, changed]);
  assert.deepEqual(reset.action, changed, 'a success starts the count again');
  const out = await waited([WAIT, down, GH_DOWN, down]);
  assert.deepEqual([out.action.kind, out.action.end.state, out.action.end.why, out.action.change], ['end', 'blocked', 'github-unreadable', 'feat']);
  assert.equal(out.action.reply, render('en', 'blocked', { id: 'feat', why: 'github-unreadable', error: 'HTTP 502' }));
  assert.equal(out.polls, 4, 'it stopped at the third failure in a row');
  const viaAction = await waited([WAIT, GH_DOWN, GH_DOWN, GH_DOWN]);
  assert.deepEqual(viaAction.action.end, { state: 'blocked', why: 'github-unreadable' });
  assert.match(viaAction.action.reply, /HTTP 502/);
});

test('change-loop wait: W9 a comment asks something, it ends with the answer step', async () => {
  const a = await endsWith('W9', build(rowOf('answer', { number: 12 })));
  assert.deepEqual([a.kind, a.step], ['session', 'answer']);
});

test('change-loop wait: a different wait is a different decision, and a first decision that is not a wait ends at once', async () => {
  const swapped = await waited([WAIT, WAIT_MERGE]);
  assert.deepEqual(swapped.action, WAIT_MERGE);
  const now = await waited([build(rowOf('commit', { paths: [] }))]);
  assert.deepEqual([now.action.kind, now.sleeps, now.polls], ['agent', [], 1]);
});

test('change-loop wait: the CLI exits at once with the next action when the change is not waiting', async () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const sleeps = [];
  const r = await runCommand(['wait', '--change', 'feat', '--lang', 'en'], { cwd: root, env: cleanEnv, sleep: async (s) => { sleeps.push(s); } });
  const direct = next(root);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.stdout, direct.stdout, 'printed exactly as next prints it');
  assert.equal(r.stdout.split('\n')[0], 'devkit-run: feat');
  assert.deepEqual(sleeps, []);
  const spawned = sh(root, ['wait', '--change', 'feat', '--lang', 'en']);
  assert.deepEqual([spawned.status, spawned.stdout], [0, direct.stdout], 'from its file, with no sleep and no GitHub');
  for (const argv of [['wait', '--lang', 'en'], ['wait', '--change', 'feat', '--interval', '4'], ['wait', '--change', 'feat', '--interval', 'soon'], ['wait', '--change', 'nope']]) {
    assert.equal((await runCommand(argv, { cwd: root, env: cleanEnv })).code, 3, argv.join(' '));
  }
});

test('change-loop wait: the CLI polls through the fake gh and ends when the checks pass (W1, W3)', async () => {
  const { t, gh, env } = deliveredChange();
  const sleeps = [];
  const sleep = async (s) => {
    sleeps.push(s);
    if (sleeps.length === 2) gh.set('pr-checks', { stdout: [check('build', 'pass')] }); // GitHub answers during the second wait
  };
  const r = await runCommand(['wait', '--change', 'feat', '--lang', 'en', '--interval', '5'], { cwd: t.main, env, sleep });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  assert.deepEqual([action.end.state, action.end.why], ['waiting-for-owner', 'waiting-merge']);
  assert.deepEqual(sleeps, [5, 5], 'one unchanged poll (W1), then GitHub answers (W3)');
});

// ---------------------------------------------------------------- the locks (D-8, D-12a)
// The api-request-blob lines repeat the command text inside text blocks: never the typed command.
const blobLine = (text) => stored({ type: 'api-request-blob', message: { role: 'user', content: [{ type: 'text', text }] } });

test('change-loop lock run: the typed command and the printed line give the change of the run', () => {
  const run = runOf({ transcript_path: runTranscript('probe-change', 'change probe') });
  assert.equal(run?.change, 'probe-change');
});

test('change-loop lock run: the plugin-scoped command with its arguments is a run too', () => {
  const file = transcriptOf([typedLine('change add the feature', '/devkit-openspec:devkit'), runLine('feat')]);
  assert.equal(runOf({ transcript_path: file })?.change, 'feat');
});

test('change-loop lock run: a first line /devkit change in plain text is a run too', () => {
  const file = transcriptOf([plainLine('/devkit change add the feature\nsecond line'), runLine('feat')]);
  assert.equal(runOf({ transcript_path: file })?.change, 'feat');
});

test('change-loop lock run: no devkit-run line after the command is no run', () => {
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), skillBodyLine('change x'), assistantLine()]) }), null);
  assert.equal(runOf({ transcript_path: transcriptOf([runLine('feat'), typedLine('change x')]) }), null, 'a line before the command is not after it');
});

test('change-loop lock run: two lines, the later wins', () => {
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('first'), assistantLine(), runLine('second')]) })?.change, 'second');
});

test('change-loop lock run: a newer typed command of another name ends the run, and a newer /devkit change starts another', () => {
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat'), typedLine('', '/clear')]) }), null);
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat'), plainLine('/review the plan')]) }), null);
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat'), typedLine('change y')]) }), null, 'the new command has no line yet');
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat'), typedLine('change y'), runLine('other')]) })?.change, 'other');
});

test('change-loop lock run: an owner message that is not a slash command leaves the run under way, a /devkit with another verb is no run', () => {
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat'), plainLine('yes, go on'), plainLine('/Users/me/notes.txt is the file')]) })?.change, 'feat');
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('status'), runLine('feat')]) }), null);
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine(''), runLine('feat')]) }), null);
});

test('change-loop lock run: api-request-blob lines and the skill body are not the typed command nor the run line', () => {
  const text = commandText('/devkit', 'change probe');
  assert.equal(runOf({ transcript_path: transcriptOf([blobLine(text), runLine('feat')]) }), null, 'a blob is not a typed command');
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('', '/clear'), blobLine(text), runLine('feat')]) }), null, 'a blob after another command does not start a run');
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat'), blobLine('devkit-run: other\n'), skillBodyLine('change x')]) })?.change, 'feat', 'a blob and the skill body hold no run line');
});

test('change-loop lock run: no transcript, an unreadable one or a broken line is no run, and never throws', () => {
  assert.equal(runOf({}), null);
  assert.equal(runOf({ transcript_path: join(sandbox(), 'missing.jsonl') }), null);
  assert.equal(runOf({ transcript_path: sandbox() }), null, 'a folder');
  assert.equal(runOf({ transcript_path: transcriptOf(['{not json', typedLine('change x'), '{"type":"user", broken', runLine('feat')]) })?.change, 'feat');
});

test('change-loop lock run: one scan of the transcript yields the typed commands and the tool results in order, and no more', () => {
  const file = transcriptOf([typedLine('change x'), skillBodyLine('change x'), blobLine('/devkit change y'), assistantLine(), runLine('feat', 'blocks'), runLine('other', 'stdout'), typedLine('status')]);
  const events = guardModule.transcriptEvents({ transcript_path: file });
  assert.deepEqual(events.map((e) => (e.typed ? `typed:${e.typed.name} ${e.typed.args}` : 'results')), ['typed:devkit change x', 'results', 'results', 'typed:devkit status']);
  assert.match(events[1].texts.join('\n'), /devkit-run: feat/);
  assert.match(events[2].stdout, /devkit-run: other/);
});

test('change-loop lock run: an unreadable transcript scans to null and never throws', () => {
  assert.equal(guardModule.transcriptEvents({ transcript_path: join(sandbox(), 'missing.jsonl') }), null);
  assert.equal(guardModule.transcriptEvents({}), null);
  assert.equal(guardModule.transcriptEvents(null), null);
});

test('change-loop lock run: both readers interpret events already scanned, without reading the file again', () => {
  const file = transcriptOf([typedLine('change x'), runLine('feat')]);
  const events = guardModule.transcriptEvents({ transcript_path: file });
  const gone = { transcript_path: join(sandbox(), 'missing.jsonl') };
  assert.equal(guardModule.runOf(gone, events)?.change, 'feat');
  assert.equal(guardModule.roadmapRunOf(gone, events), null);
});

test('change-loop lock run: the marker is found in each stored form of a tool result (string, stdout only, list of text blocks)', () => {
  for (const form of ['both', 'stdout', 'blocks']) {
    assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat', form)]) })?.change, 'feat', form);
    assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), runLine('feat'), endLine('feat', 'blocked', form)]) })?.ended, 'blocked', `${form}: an end the session declared`);
    assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), nextEndLine('feat', 'waiting-for-owner', form)]) })?.ended, 'waiting-for-owner', `${form}: an end the loop printed`);
  }
});

test('change-loop lock run: the run\'s last recorded action is an end while the newest marker is an end line', () => {
  const ended = (lines) => runOf({ transcript_path: transcriptOf([typedLine('change x'), ...lines]) });
  assert.equal(ended([runLine('feat')])?.ended, null, 'a run line alone');
  assert.deepEqual(ended([nextEndLine('feat', 'blocked')]), { change: 'feat', command: 'change x', ended: 'blocked' }, 'the run line and the end line of one output');
  assert.equal(ended([runLine('feat'), assistantLine(), endLine('feat', 'blocked')])?.ended, 'blocked', 'the session\'s own declaration');
  for (const state of ['archived', 'waiting-for-owner', 'waiting-on-github', 'blocked']) assert.equal(ended([nextEndLine('feat', state)])?.ended, state, state);
  assert.equal(ended([nextEndLine('feat', 'blocked'), runLine('feat')])?.ended, null, 'a new action after an end');
  assert.equal(ended([nextEndLine('feat', 'blocked'), runLine('feat'), endLine('feat', 'waiting-on-github')])?.ended, 'waiting-on-github', 'the newest marker wins');
  assert.equal(ended([endLine('feat', 'blocked')]), null, 'an end line alone is not a run');
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), nextEndLine('feat', 'blocked'), typedLine('change y')]) }), null, 'a newer typed command ends the run');
  assert.equal(runOf({ transcript_path: transcriptOf([typedLine('change x'), nextEndLine('feat', 'blocked'), typedLine('change y'), runLine('other')]) })?.ended, null, 'and the new run starts with no end');
  assert.equal(ended([runLine('feat'), blobLine('devkit-end: feat blocked\n'), skillBodyLine('change x')])?.ended, null, 'a blob and the skill body hold no end line');
  assert.equal(ended([runLine('feat'), toolResultLine('see devkit-end: feat blocked in the text\nnot at the start')])?.ended, null, 'only a line that starts with the marker counts');
});
