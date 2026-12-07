// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-jira.test.mjs
// slow-files-split-2: part 2 of 2 of change-loop-remote.test.mjs, split at its section headings: jira-entry, the entry and the write-back. The other part is change-loop-remote-worker.test.mjs; what they share is in test-fixtures.mjs and change-loop-fixtures.mjs. This part also imports change-loop-remote-fixtures.mjs, which it shares with change-loop-remote-state-budget.test.mjs.
// The header of change-loop-remote.test.mjs before the split, quoted as it read then: "change-coordinator, part 3a of 3 (suite-speed D-11; the others are change-loop.test.mjs and change-loop-compozy.test.mjs, and part 3b is change-loop-remote-state.test.mjs): the remote worker's claim at open and its place on the remote. What the parts share is in change-loop-fixtures.mjs and change-loop-remote-fixtures.mjs."
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { put, commitAll, git, sandbox, cleanEnvLoop as cleanEnv, PLAN_FILES, head, actionOf, typedLine, runLine } from './test-fixtures.mjs';
import { render, main, waitLoop, nextAction } from './change-loop.mjs';
import {
  LOOP, next, parsed, check, deliveredChange, startRun, body, whereNext, snapshot, addChange, devkitRepo, openRun, freshProject, wtOf,
  IDENT,
} from './change-loop-fixtures.mjs';
import { TASK_LINK, TASK_REQUIREMENTS, recordFile, asked, usageLine, budgetEnv } from './change-loop-remote-fixtures.mjs';
import { fakeGitFile, spawnNode, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ================================================================ jira-entry: the entry (start and open)
const BOARD_LINK = 'https://acme.atlassian.net/jira/software/projects/PROJ/boards/1?selectedIssue=PROJ-482';
const TASK_OF_482 = { key: 'PROJ-482', link: null, idPrefix: 'proj-482' };

// A committed change `id` whose requirements record the Jira key on the first line of its request section.
function addTaskChange(root, id, line = `Jira: PROJ-482 ${TASK_LINK}`, { flow = null } = {}) {
  const c0 = git(root, 'rev-parse', 'HEAD');
  put(root, {
    [`openspec/changes/${id}/.openspec.yaml`]: `schema: devkit\n${flow === null ? '' : `x-devkit-flow: ${flow}\n`}`,
    [`openspec/changes/${id}/requirements.md`]: `${head('requirements', c0)}# Requirements\n\n## Request\n\n${line}\n\nTitle:\n\n> Login times out after 30 seconds\n\n## Assumptions\n\n- \n`,
    [`openspec/changes/${id}/${PLAN_FILES.decisions}`]: `${head('decisions', c0)}# decisions\n`, // the stage-roles decisions stage comes before the proposal
  });
  commitAll(root, `change ${id}`);
}

test('jira-entry AC-1 start answers task for a key in a project with no unfinished change, and creates nothing', () => {
  const root = devkitRepo();
  const before = snapshot(root);
  const b = body(startRun(root, 'change PROJ-482'));
  assert.deepEqual([b.mode, b.verb, b.text, b.change, b.unfinished, b.reply, b.version], ['task', 'change', 'PROJ-482', null, [], null, 1]);
  assert.deepEqual(b.task, TASK_OF_482);
  assert.equal(snapshot(root), before);
});

test('jira-entry AC-2 start answers the same task for a browse link and a board link', () => {
  const root = devkitRepo();
  for (const link of [TASK_LINK, `${TASK_LINK}?atlOrigin=abc`, BOARD_LINK]) {
    const b = body(startRun(root, `change ${link}`));
    assert.equal(b.mode, 'task', link);
    assert.deepEqual(b.task, { key: 'PROJ-482', link, idPrefix: 'proj-482' }, link);
  }
});

// Invariant (T-25, D-13): a Jira key or its link resumes the unfinished change that records it and says where it stopped; layer: startMode; suite: change-loop.
// The change records flow 2, as an open with this release does.
test('jira-entry AC-5 start resumes the unfinished change that records the key, for the key and for its link', () => {
  const t = freshProject();
  addTaskChange(t.main, 'proj-482-login-timeout', undefined, { flow: 2 });
  addChange(t.main, 'other');
  for (const typed of ['PROJ-482', TASK_LINK, BOARD_LINK]) {
    const b = body(startRun(t.main, `change ${typed}`));
    assert.deepEqual([b.mode, b.change], ['resume', 'proj-482-login-timeout'], typed);
    assert.equal(b.reply, render('en', 'resumed', { id: 'proj-482-login-timeout', where: whereNext('proposal') }), typed);
  }
});

test('jira-entry AC-5 start asks about other unfinished changes before a task, and carries the task', () => {
  const t = freshProject();
  addChange(t.main, 'other');
  const before = snapshot(t.main);
  const b = body(startRun(t.main, 'change PROJ-482'));
  assert.deepEqual([b.mode, b.change], ['ask-unfinished', null]);
  assert.deepEqual(b.task, TASK_OF_482);
  assert.deepEqual(b.unfinished.map((u) => u.id), ['other']);
  assert.equal(b.reply, render('en', 'ask-unfinished', { list: `other (${whereNext('proposal')})` }));
  assert.equal(snapshot(t.main), before);
});

test('jira-entry AC-5 a key whose only change is archived reads as a new task', () => {
  const root = devkitRepo();
  put(root, {
    'openspec/changes/archive/2026-11-22-feat/.openspec.yaml': 'schema: devkit\n',
    'openspec/changes/archive/2026-11-22-feat/requirements.md': `# Requirements\n\n## Request\n\nJira: PROJ-482 ${TASK_LINK}\n`,
  });
  const b = body(startRun(root, 'change PROJ-482'));
  assert.deepEqual([b.mode, b.unfinished], ['task', []]);
  assert.deepEqual(b.task, TASK_OF_482);
});

test('jira-entry AC-8 start answers free text, a lower-case key, a change id and no text as before, with task null', () => {
  const root = devkitRepo();
  for (const [text, mode] of [['add a csv export', 'new'], ['proj-482', 'new'], ['PROJ-482 and more words', 'new'], ['see https://example.com/x', 'new'], ['', 'nothing']]) {
    const b = body(startRun(root, `change ${text}`.trim()));
    assert.deepEqual([b.mode, b.task], [mode, null], text);
  }
  const t = freshProject();
  addChange(t.main, 'feat');
  const b = body(startRun(t.main, 'change feat'));
  assert.deepEqual([b.mode, b.change, b.task], ['resume', 'feat', null]);
  assert.equal(body(startRun(t.main, 'roadmap PROJ-482')).task, null, 'only the change verb reads a task');
});

const FAKE_TASK = {
  key: 'PROJ-482', url: TASK_LINK, title: 'Login times out after 30 seconds',
  description: 'Users see a blank page.\n\n## Not a heading\nJira: OTHER-1', acceptanceCriteria: 'Login answers within 5 seconds',
};
const taskOpen = (cwd, id, task = FAKE_TASK, { key = 'PROJ-482', raw } = {}) => main(
  ['open', id, '--script', 'devkit', '--why', 'doubt', '--task', key, '--lang', 'en'], { cwd, env: cleanEnv, stdin: raw ?? JSON.stringify(task) });
// `openChild` of change-loop.test.mjs with `--task PROJ-482` and the task as JSON on standard input.
const openTaskChild = (cwd, id) => new Promise((resolve, reject) => {
  const child = spawnNode(process.execPath, [LOOP, 'open', id, '--script', 'devkit', '--why', 'doubt', '--task', 'PROJ-482', '--lang', 'en'], { cwd, env: { ...cleanEnv, ...IDENT }, stdio: ['pipe', 'pipe', 'pipe'] });
  let stdout = '';
  child.stdout.on('data', (d) => { stdout += d; });
  child.on('error', reject);
  child.on('exit', (code) => resolve({ code, stdout }));
  child.stdin.end(JSON.stringify(FAKE_TASK));
});
const requestSection = (t, id) => /## Request\n([\s\S]*?)\n## /.exec(readFileSync(join(wtOf(t, id), 'openspec', 'changes', id, 'requirements.md'), 'utf8'))[1];

test('jira-entry AC-1 open --task writes the key line and the three quoted parts under Request, and nothing else of the task', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const noise = { comments: ['secret comment text'], subtasks: [{ key: 'PROJ-483', summary: 'secret subtask text' }], issuelinks: ['secret link text'] };
  const r = taskOpen(t.main, 'proj-482-login-timeout', { ...FAKE_TASK, ...noise });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const [first, ...rest] = r.stdout.split('\n');
  assert.equal(first, 'devkit-run: proj-482-login-timeout');
  const b = JSON.parse(rest.join('\n'));
  assert.deepEqual(b.task, { key: 'PROJ-482', link: TASK_LINK });
  assert.equal(b.reply, render('en', 'opened-task', { key: 'PROJ-482', id: 'proj-482-login-timeout', script: 'devkit', other: 'devkit-lite', why: 'doubt' }));
  assert.equal(requestSection(t, 'proj-482-login-timeout'), [
    '', `Jira: PROJ-482 ${TASK_LINK}`, '', 'Title:', '', '> Login times out after 30 seconds', '', 'Description:', '',
    '> Users see a blank page.', '>', '> ## Not a heading', '> Jira: OTHER-1', '', 'Acceptance criteria field:', '', '> Login answers within 5 seconds', '',
  ].join('\n'));
  const file = readFileSync(join(wtOf(t, 'proj-482-login-timeout'), 'openspec', 'changes', 'proj-482-login-timeout', 'requirements.md'), 'utf8');
  assert.doesNotMatch(file, /secret/);
  assert.equal(body(startRun(t.main, 'change PROJ-482')).mode, 'resume', 'the key now resumes the change');
});

test('jira-entry AC-1 open --task without an acceptance-criteria field writes the key line, the title and the description', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const { acceptanceCriteria: _dropped, ...noField } = FAKE_TASK;
  assert.equal(taskOpen(t.main, 'proj-482-login', noField).code, 0);
  const section = requestSection(t, 'proj-482-login');
  assert.match(section, /^\nJira: PROJ-482 /);
  assert.match(section, /Title:\n\n> Login times out/);
  assert.match(section, /Description:\n\n> Users see/);
  assert.doesNotMatch(section, /Acceptance criteria field/);
});

test('jira-entry AC-1 open --task refuses an id that does not start with the key, and creates nothing', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const before = snapshot(t.main);
  for (const id of ['login-timeout', 'proj-48-login', 'proj-4820-login']) {
    const r = taskOpen(t.main, id);
    assert.equal(r.code, 3, id);
    assert.match(body(r).error, /proj-482-/, id);
    assert.equal(r.stdout.startsWith('devkit-run:'), false);
    assert.equal(snapshot(t.main), before, id);
  }
});

test('jira-entry AC-3 open --task refuses a task answer it cannot read, and creates nothing', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const before = snapshot(t.main);
  const answers = {
    empty: '', 'cut short': '{"key":"PROJ-482","title":"Log', 'another key': JSON.stringify({ ...FAKE_TASK, key: 'PROJ-1' }),
    'no title': JSON.stringify({ ...FAKE_TASK, title: undefined }), 'not an object': '["PROJ-482"]',
  };
  for (const [label, raw] of Object.entries(answers)) {
    const r = taskOpen(t.main, 'proj-482-login', FAKE_TASK, { raw });
    assert.equal(r.code, 3, label);
    assert.doesNotMatch(body(r).error, /unknown option/, label);
    assert.match(body(r).error, /task|standard input/, label);
    assert.equal(r.stdout.startsWith('devkit-run:'), false, label);
    assert.equal(snapshot(t.main), before, label);
  }
  assert.match(body(taskOpen(t.main, 'proj-482-login', FAKE_TASK, { key: 'proj-482' })).error, /needs a Jira key/, 'a key that is not a key');
  assert.equal(snapshot(t.main), before);
});

test('jira-entry AC-5 open --task refuses a second change for a key whose change is unfinished', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  assert.equal(taskOpen(t.main, 'proj-482-login-timeout').code, 0);
  const before = snapshot(t.main);
  const r = taskOpen(t.main, 'proj-482-second-try');
  assert.equal(r.code, 3);
  assert.equal(body(r).reply, render('en', 'task-taken', { key: 'PROJ-482', id: 'proj-482-login-timeout' }));
  assert.equal(r.stdout.startsWith('devkit-run:'), false);
  assert.equal(snapshot(t.main), before);
});

test('jira-entry-followups AC-9 two open --task calls for one key at once create one change', async (ctx) => {
  realGit(ctx);
  const t = freshProject();
  const lock = join(t.main, '.git', 'devkit-open.lock');
  writeFileSync(lock, `${JSON.stringify({ pid: 1, at: new Date().toISOString() })}\n`);
  // Both calls start while a third holds the lock, so both are waiting for it when it is released.
  const both = [openTaskChild(t.main, 'proj-482-a'), openTaskChild(t.main, 'proj-482-b')];
  await new Promise((resolve) => { setTimeout(resolve, 1500); });
  rmSync(lock);
  const results = await Promise.all(both);
  const out = results.map((r) => r.stdout).join('\n');
  assert.deepEqual(results.map((r) => r.code).sort(), [0, 3], out);
  const created = ['proj-482-a', 'proj-482-b'][results.findIndex((r) => r.code === 0)];
  const refused = results.find((r) => r.code === 3);
  assert.equal(JSON.parse(refused.stdout).reply, render('en', 'task-taken', { key: 'PROJ-482', id: created }), 'the loser is told which change holds the task');
  assert.equal(git(t.main, 'worktree', 'list').split('\n').length, 2, 'one worktree besides the project\'s own');
  assert.equal(existsSync(join(wtOf(t, created), 'openspec', 'changes', created, 'requirements.md')), true);
  assert.equal(existsSync(join(wtOf(t, created === 'proj-482-a' ? 'proj-482-b' : 'proj-482-a'), 'openspec')), false, 'the refused call created nothing');
  assert.equal(existsSync(lock), false, 'the lock is removed');
});

test("jira-entry-followups AC-9 open --task on the id of the key's own unfinished change answers task-taken", () => {
  const t = freshProject();
  assert.equal(taskOpen(t.main, 'proj-482-login-timeout').code, 0);
  const before = snapshot(t.main);
  const r = taskOpen(t.main, 'proj-482-login-timeout');
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(body(r).reply, render('en', 'task-taken', { key: 'PROJ-482', id: 'proj-482-login-timeout' }), 'task-taken, not name-taken');
  assert.notEqual(body(r).reply, render('en', 'name-taken', { id: 'proj-482-login-timeout' }));
  assert.equal(r.stdout.startsWith('devkit-run:'), false);
  assert.equal(snapshot(t.main), before, 'nothing was created');
});

test('jira-entry AC-8 open without --task writes the request byte for byte as before', (ctx) => {
  realGit(ctx);
  const t = freshProject();
  assert.equal(openRun(t.main, 'plain-request', { request: 'Add a CSV export\nwith two lines\n' }).code, 0);
  assert.equal(requestSection(t, 'plain-request'), '\n> Add a CSV export\n> with two lines\n');
  const b = JSON.parse(openRun(t.main, 'plain-two', { request: 'one' }).stdout.split('\n').slice(1).join('\n'));
  assert.equal('task' in b, false);
  assert.equal(b.reply, render('en', 'opened', { id: 'plain-two', script: 'devkit', other: 'devkit-lite', why: 'doubt' }));
});

// ================================================================ jira-entry: the write-back (next)

test('jira-entry AC-4 next hands the grill of a task change with the task\'s key and link', () => {
  const t = freshProject();
  assert.equal(taskOpen(t.main, 'proj-482-login-timeout').code, 0);
  const r = main(['next', '--change', 'proj-482-login-timeout', '--lang', 'en'], { cwd: t.main, env: cleanEnv });
  const a = actionOf(r.stdout);
  assert.deepEqual([a.kind, a.stage], ['grill', 'requirements']);
  assert.deepEqual(a.task, { key: 'PROJ-482', link: TASK_LINK });
  assert.equal('writeBack' in a, false);
});

test('jira-entry AC-6 next carries writeBack once the pull request exists, for a change that records a task', () => {
  const { t, env } = deliveredChange({ requirements: TASK_REQUIREMENTS });
  const a = parsed(next(t.main, [], env)).action;
  assert.deepEqual(a.task, { key: 'PROJ-482', link: TASK_LINK });
  assert.deepEqual(a.writeBack, { key: 'PROJ-482', link: TASK_LINK, number: 12, url: 'https://github.com/o/r/pull/12' });
});

test('jira-entry AC-6 next carries no writeBack after the question was asked, for a change with no task, for a corrupt record, and on the archive branch', () => {
  const plain = deliveredChange();
  const none = parsed(next(plain.t.main, [], plain.env)).action;
  assert.equal('task' in none, false);
  assert.equal('writeBack' in none, false);

  const { t, wt, env } = deliveredChange({ requirements: TASK_REQUIREMENTS });
  assert.ok(parsed(next(t.main, [], env)).action.writeBack, 'before the question');
  asked(t);
  assert.equal('writeBack' in parsed(next(t.main, [], env)).action, false, 'asked for this pull request');
  asked(t, { number: 9 });
  assert.ok(parsed(next(t.main, [], env)).action.writeBack, 'another pull request asks again');
  writeFileSync(recordFile(t), '{ not json');
  const corrupt = parsed(next(t.main, [], env)).action;
  assert.deepEqual(corrupt.task, { key: 'PROJ-482', link: TASK_LINK });
  assert.equal('writeBack' in corrupt, false, 'a damaged record asks nothing');
  rmSync(recordFile(t));
  git(wt, 'branch', '-m', 'chore/archive-feat');
  assert.equal('writeBack' in parsed(next(t.main, [], env)).action, false, 'not on the archive branch');
});

test('jira-entry AC-6 next carries the task but no writeBack on a budget end held at the pull request', () => {
  const { t, wt, env } = deliveredChange({ checks: [check('build', 'fail')], requirements: TASK_REQUIREMENTS });
  const open = parsed(next(t.main, [], env)).action;
  assert.notEqual(open.kind, 'end', 'under no cap the failing checks hand a step');
  assert.ok(open.writeBack, 'the question is pending before the stop');
  writeFileSync(join(wt, 'openspec', 'changes', 'feat', '.openspec.yaml'), 'schema: devkit-lite\ndevkit:\n  budget: 1000\n');
  const capped = { ...budgetEnv(sandbox(), 'sess-budget', [typedLine('change feat'), runLine('feat'), usageLine({ id: 'a', input: 5000 })]) };
  const stopped = parsed(next(t.main, [], { ...env, CLAUDE_CONFIG_DIR: capped.CLAUDE_CONFIG_DIR, CLAUDE_CODE_SESSION_ID: capped.CLAUDE_CODE_SESSION_ID })).action;
  assert.equal(stopped.end?.why, 'waiting-budget', 'the cap holds the step');
  assert.deepEqual(stopped.task, { key: 'PROJ-482', link: TASK_LINK }, 'the task still attaches');
  assert.equal('writeBack' in stopped, false, 'a budget-stopped end asks nothing');
});

test('jira-entry-followups AC-10 next carries no writeBack on a blocked end held at the pull request', () => {
  // GitHub reports a conflict that git merge-tree merges cleanly (pr mode): releaseConflict gives no step and item 5 stays
  // the blocked end (a conflict in README.md is the resolve-base-conflict hand-off since coordinator-loop-fixes D-5).
  const { t, env } = deliveredChange({ mergeable: 'CONFLICTING', checks: [check('build', 'pass')], requirements: TASK_REQUIREMENTS });
  const r = next(t.main, [], env);
  assert.equal(r.code, 2, r.stdout + r.stderr);
  const action = parsed(r).action;
  assert.deepEqual([action.end.state, action.end.why], ['blocked', 'pr-problem']);
  assert.deepEqual(action.task, { key: 'PROJ-482', link: TASK_LINK }, 'the task still attaches');
  assert.equal('writeBack' in action, false, 'a blocked end asks nothing');
});

test('jira-entry AC-6 a pending question changes no decision', async () => {
  const withTask = deliveredChange({ requirements: TASK_REQUIREMENTS });
  const without = deliveredChange();
  const A = parsed(next(withTask.t.main, [], withTask.env)).action;
  const B = parsed(next(without.t.main, [], without.env)).action;
  assert.ok(A.writeBack, 'the question is pending');
  for (const k of ['kind', 'end', 'step', 'agent', 'reply']) assert.deepEqual(A[k], B[k], k);
  // The wait ends on the same decision and sleeps the same number of times: the pending question is not part of its key.
  const waitOf = async (c) => {
    let sleeps = 0;
    const sleep = async () => { sleeps++; c.gh.set('pr-checks', { stdout: [check('build', 'pass')] }); };
    const poll = async () => nextAction(c.t.main, 'feat', { env: c.env, lang: 'en', gh: c.t.ghFor(c.wt) });
    const action = await waitLoop({ poll, sleep, interval: 5, id: 'feat', lang: 'en' });
    return { sleeps, end: action.end, reply: action.reply };
  };
  assert.deepEqual(await waitOf(withTask), await waitOf(without));
});
