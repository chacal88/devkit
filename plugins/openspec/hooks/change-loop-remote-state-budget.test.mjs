// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs
// slow-files-split-2: part 1 of 2 of change-loop-remote-state.test.mjs, split at its section headings: the write-back and Jira tests before the first heading, the token budget, change-state phases 1 and 2, change-state AC-2. The other part is change-loop-remote-state-locate.test.mjs; what they share is in test-fixtures.mjs, change-loop-fixtures.mjs and change-loop-remote-state-fixtures.mjs. This part also imports change-loop-remote-fixtures.mjs, which it shares with change-loop-remote-jira.test.mjs.
// The header of change-loop-remote-state.test.mjs before the split, quoted as it read then: "change-coordinator, part 3b of 3 (suite-speed D-11; part 3a is change-loop-remote.test.mjs): the Jira entry and its write-back, the token budget, change-state, commit attribution and the held state of the upfront sessions. What the parts share is in change-loop-fixtures.mjs and change-loop-remote-fixtures.mjs."
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { spawnSync } from 'node:child_process';
import {
  gitRepo, put, commitAll, git, sandbox, readCounter, roundRepo, cleanEnvLoop as cleanEnv, FLOWS, stageOf, nextOf, endOf, reportOf, rowOf, run,
  planChange, actionOf, SESSION, stored, typedLine, toolResultLine, runLine, transcriptOf, stopInput, head,
} from './test-fixtures.mjs';
import * as guardModule from './guard.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { main as flowCheck } from './flow-check.mjs';
import { readDevkitSettings, MESSAGES, render, main, LoopUsageError } from './change-loop.mjs';
import {
  LOOP, PLANNER, configRepo, shape, says, buildRep, build, next, parsed, deliveredChange, startRun, body, snapshot, devkitRepo, openRun,
  freshProject, WAIT, waited, skillBodyLine, hook, PLAN_UP_TO_TASKS, approvedChange, readRepo, skillText, LANG_FLAG, section, IDENT, pmvFacts, pmvRec,
} from './change-loop-fixtures.mjs';
import { TASK_REQUIREMENTS, recordFile, asked, usageLine, budgetEnv } from './change-loop-remote-fixtures.mjs';
import {
  changeState, runFactsOf, githubSilent, titleOf, STATE_ICON, stateOf, planStage, grillOf, approvalEnd, ceilingEnd, stateCmd, entriesOfRun, entryOf, noGh, writeRunFile, TASK_REC, roadmapOfIds, withRoadmap, OPEN,
} from './change-loop-remote-state-fixtures.mjs';
import { fakeGitFile, fakeGitEnv, afterChild, spawnNode, spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { fitTitle } from './title-fixtures.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---- write-back ask

const PR_URL = 'https://github.com/o/r/pull/12';
const TRANSITIONS = [{ id: '31', name: 'In Review' }, { id: '41', name: 'Done' }];
const taskDelivery = () => deliveredChange({ requirements: TASK_REQUIREMENTS });
const writeBack = (c, sub, args, { stdin = '', lang = 'en', id = 'feat' } = {}) => main(
  ['write-back', sub, id, ...args, '--lang', lang], { cwd: c.t.main, env: c.env, gh: c.t.ghFor(c.wt), stdin });
const askBack = (c, input = { number: 12, url: PR_URL, transitions: TRANSITIONS }, opts = {}) => writeBack(c, 'ask', [], { stdin: JSON.stringify(input), ...opts });
const answerBack = (c, choice, opts = {}) => writeBack(c, 'answer', ['--choice', choice], opts);
const archiveOnMain = (c, id = 'feat') => mkdirSync(join(c.t.main, 'openspec', 'changes', 'archive', `2026-11-22-${id}`), { recursive: true });

test('jira-entry AC-6 write-back ask lists the transitions, only comment and no, records the question, and answers ask false the second time', () => {
  const c = taskDelivery();
  const r = askBack(c);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(r.stdout.startsWith('{'), true, 'no devkit-run or devkit-end line');
  const b = body(r);
  const labels = ['move it to "In Review"', 'move it to "Done"', 'only comment', 'no'];
  assert.deepEqual([b.version, b.change, b.key, b.ask], [1, 'feat', 'PROJ-482', true]);
  assert.deepEqual(b.choices, [
    { choice: 'transition:31', label: labels[0] }, { choice: 'transition:41', label: labels[1] },
    { choice: 'comment', label: labels[2] }, { choice: 'no', label: labels[3] },
  ]);
  assert.equal(b.question, render('en', 'write-back-ask', { id: 'feat', key: 'PROJ-482', number: 12, choices: labels.join('; ') }));
  const record = JSON.parse(readFileSync(recordFile(c.t), 'utf8'));
  assert.deepEqual([record.version, record.change, record.key, record.number, record.url, record.transitions, record.answer], [1, 'feat', 'PROJ-482', 12, PR_URL, TRANSITIONS, null]);
  assert.deepEqual(body(askBack(c)), { version: 1, change: 'feat', key: 'PROJ-482', ask: false, why: 'asked' });
  assert.equal('writeBack' in parsed(next(c.t.main, [], c.env)).action, false, 'next asks nothing once asked');
  assert.match(body(askBack(taskDelivery(), undefined, { lang: 'pt-BR' })).question, /Devo escrever o link/, 'the question is in the person\'s language');
});

test('jira-entry AC-6 write-back ask with no transitions offers only comment and no', () => {
  const c = taskDelivery();
  for (const input of [{ number: 12, url: PR_URL, transitions: [] }, { number: 12, url: PR_URL }]) {
    rmSync(recordFile(c.t), { force: true });
    assert.deepEqual(body(askBack(c, input)).choices.map((x) => x.choice), ['comment', 'no']);
  }
});

test('jira-entry AC-6 write-back ask refuses a change with no task and malformed input with exit 3', () => {
  const plain = deliveredChange();
  assert.equal(askBack(plain).code, 3, 'no task');
  assert.match(body(askBack(plain)).error, /records no Jira task/);
  assert.equal(existsSync(recordFile(plain.t)), false);
  const c = taskDelivery();
  for (const raw of ['', '{ cut', '[]', JSON.stringify({ number: 0, url: PR_URL }), JSON.stringify({ number: 12, url: 'ftp://x' }), JSON.stringify({ number: 12, url: PR_URL, transitions: [{ id: '1' }] })]) {
    const r = writeBack(c, 'ask', [], { stdin: raw });
    assert.equal(r.code, 3, raw);
    assert.equal(body(r).version, 1);
    assert.equal(r.stdout.startsWith('devkit-'), false);
  }
  assert.equal(existsSync(recordFile(c.t)), false, 'nothing recorded');
  assert.equal(askBack(c, undefined, { id: 'nope' }).code, 3, 'an unknown change');
  assert.match(body(askBack(c, undefined, { id: 'nope' })).error, /no change nope/);
});

test('jira-entry AC-6 write-back ask on an archived change asks nothing', () => {
  const c = taskDelivery();
  archiveOnMain(c);
  assert.deepEqual(body(askBack(c)), { version: 1, change: 'feat', key: 'PROJ-482', ask: false, why: 'archived' });
  assert.equal(existsSync(recordFile(c.t)), false);
  const d = taskDelivery();
  git(d.wt, 'branch', '-m', 'chore/archive-feat');
  assert.equal(body(askBack(d)).why, 'archived', 'on the archive branch');
});

test('jira-entry-followups AC-7 write-back ask by key and number', () => {
  const recordText = (c) => readFileSync(recordFile(c.t), 'utf8');
  const recordOf = (c) => JSON.parse(recordText(c));
  const c = taskDelivery();
  assert.equal(body(askBack(c)).ask, true, 'the first ask for pull request 12');
  const first = recordText(c);
  // The same key and number: asked, the record as it was.
  assert.deepEqual(body(askBack(c)), { version: 1, change: 'feat', key: 'PROJ-482', ask: false, why: 'asked' });
  assert.equal(recordText(c), first, 'the record is unchanged');
  // The same key, a recreated pull request: asked again, and the record holds the new number.
  const again = body(askBack(c, { number: 15, url: 'https://github.com/o/r/pull/15', transitions: TRANSITIONS }));
  assert.equal(again.ask, true, 'number 15 is a new question');
  assert.equal(again.question, render('en', 'write-back-ask', { id: 'feat', key: 'PROJ-482', number: 15, choices: again.choices.map((x) => x.label).join('; ') }));
  assert.deepEqual([recordOf(c).key, recordOf(c).number, recordOf(c).url, recordOf(c).answer], ['PROJ-482', 15, 'https://github.com/o/r/pull/15', null]);
  assert.deepEqual(body(askBack(c, { number: 15, url: 'https://github.com/o/r/pull/15', transitions: TRANSITIONS })).why, 'asked', 'and asked once more for 15');
  // A record of another key, the same number: asked, and the record holds the change's key.
  writeFileSync(recordFile(c.t), `${JSON.stringify({ ...recordOf(c), key: 'PROJ-1', number: 12 })}\n`);
  assert.equal(body(askBack(c)).ask, true, 'another key asks');
  assert.deepEqual([recordOf(c).key, recordOf(c).number], ['PROJ-482', 12]);
  // A damaged record, or one of another version: asked, nothing written.
  for (const damaged of ['{ not json', JSON.stringify({ version: 2, key: 'PROJ-482', number: 99 })]) {
    writeFileSync(recordFile(c.t), damaged);
    assert.deepEqual(body(askBack(c, { number: 15, url: PR_URL, transitions: TRANSITIONS })), { version: 1, change: 'feat', key: 'PROJ-482', ask: false, why: 'asked' }, damaged);
    assert.equal(recordText(c), damaged, 'a damaged record is left as it was');
  }
});

// ---- write-back answer

const answerOf = (c) => JSON.parse(readFileSync(recordFile(c.t), 'utf8')).answer;
const COMMENT_EN = `devkit opened the pull request ${PR_URL} for this task (change feat).`;

test('jira-entry AC-7 write-back answer with a transition gives one comment and that transition', () => {
  const c = taskDelivery();
  askBack(c);
  const r = answerBack(c, 'transition:31');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(r.stdout.startsWith('{'), true);
  assert.deepEqual(body(r), {
    version: 1, change: 'feat', key: 'PROJ-482', write: true, comment: COMMENT_EN, transition: { id: '31', name: 'In Review' },
    reply: render('en', 'write-back-moved', { key: 'PROJ-482', number: 12, name: 'In Review' }),
  });
  assert.deepEqual([answerOf(c).choice, answerOf(c).written], ['transition:31', true]);
  assert.match(answerOf(c).at, /^\d{4}-\d{2}-\d{2}T/);
});

test('jira-entry AC-7 write-back answer only comment gives the comment and no transition', () => {
  const c = taskDelivery();
  askBack(c);
  assert.deepEqual(body(answerBack(c, 'comment')), {
    version: 1, change: 'feat', key: 'PROJ-482', write: true, comment: COMMENT_EN, transition: null,
    reply: render('en', 'write-back-commented', { key: 'PROJ-482', number: 12 }),
  });
  assert.equal(answerOf(c).written, true);
});

test('jira-entry AC-7 write-back answer no, a second answer, and an answer before the question write nothing', () => {
  const c = taskDelivery();
  const none = (why) => ({ version: 1, change: 'feat', key: 'PROJ-482', write: false, why, reply: render('en', 'write-back-none', { key: 'PROJ-482' }) });
  assert.deepEqual(body(answerBack(c, 'comment')), none('not-asked'));
  assert.equal(existsSync(recordFile(c.t)), false, 'an answer before the question records nothing');
  askBack(c);
  assert.deepEqual(body(answerBack(c, 'no')), none('no'));
  assert.deepEqual([answerOf(c).choice, answerOf(c).written], ['no', false]);
  assert.deepEqual(body(answerBack(c, 'comment')), none('answered'));
  assert.equal(answerOf(c).choice, 'no', 'the first answer stands');
  writeFileSync(recordFile(c.t), '{ not json');
  assert.deepEqual(body(answerBack(c, 'comment')), none('not-asked'), 'a damaged record writes nothing');
  asked(c.t, { key: 'OTHER-9' });
  assert.deepEqual(body(answerBack(c, 'comment')), none('not-asked'), 'a record of another key');
});

test('jira-entry AC-7 write-back answer after the archive writes nothing', () => {
  const c = taskDelivery();
  askBack(c);
  archiveOnMain(c);
  assert.deepEqual(body(answerBack(c, 'comment')), {
    version: 1, change: 'feat', key: 'PROJ-482', write: false, why: 'archived', reply: render('en', 'write-back-late', { id: 'feat', key: 'PROJ-482' }),
  });
  assert.deepEqual([answerOf(c).choice, answerOf(c).written], ['comment', false]);
});

test('jira-entry AC-7 write-back answer with a transition not offered writes nothing and lists the choices again', () => {
  const c = taskDelivery();
  askBack(c);
  const r = answerBack(c, 'transition:99');
  assert.equal(r.code, 0);
  const labels = 'move it to "In Review"; move it to "Done"; only comment; no';
  assert.deepEqual(body(r), {
    version: 1, change: 'feat', key: 'PROJ-482', write: false, why: 'unknown-choice', reply: render('en', 'write-back-unknown', { key: 'PROJ-482', choices: labels }),
  });
  assert.equal(answerOf(c), null, 'nothing recorded');
  assert.equal(body(answerBack(c, 'transition:41')).write, true, 'a valid answer can follow');
  const bad = answerBack(taskDelivery(), 'maybe');
  assert.equal(bad.code, 3, 'a choice outside the form is a usage error');
});

test('jira-entry AC-7 the comment names the link and the change in the files language', () => {
  const en = taskDelivery();
  askBack(en);
  assert.equal(body(answerBack(en, 'comment')).comment, COMMENT_EN);
  const pt = taskDelivery();
  const config = join(pt.wt, 'openspec', 'config.yaml');
  writeFileSync(config, `${readFileSync(config, 'utf8')}devkit:\n  language: pt-BR\n`);
  askBack(pt);
  const b = body(answerBack(pt, 'comment', { lang: 'en' }));
  assert.equal(b.comment, `o devkit abriu o pull request ${PR_URL} para esta tarefa (change feat).`);
  assert.match(b.reply, /I wrote the link/, 'the reply stays in the person\'s language');
});

// ---- jira-entry 4.1: the skill's side of the Jira entry (D-3, D-5, D-7)

test("jira-entry AC-1 skill: the task mode, the connector's read, open --task and the two replies that open nothing", () => {
  const md = skillText();
  assert.ok(md.includes('`task`'), 'the task mode of start');
  const start = section(md, '## Start', '## A new change');
  assert.match(start, /- `task`: .*### A Jira task/, 'the task mode points at the subsection');
  assert.match(start, /`ask-unfinished`[^\n]*"start the new request"[^\n]*`task` is not null[^\n]*### A Jira task/, 'ask-unfinished sends a task to the subsection');
  const jira = section(md, '### A Jira task', '## Loop');
  assert.match(jira, /ToolSearch/);
  assert.match(jira, /jira issue/);
  for (const tool of ['getJiraIssue', 'getTransitionsForJiraIssue', 'addCommentToJiraIssue', 'transitionJiraIssue', 'getAccessibleAtlassianResources']) {
    assert.ok(jira.includes(tool), `names ${tool}`);
  }
  assert.match(jira, /change-loop\.mjs reply task-no-connector --param key=<KEY> --lang \$\{user_config\.language\}/);
  assert.match(jira, /change-loop\.mjs reply task-unreadable --param key=<KEY> --lang \$\{user_config\.language\}/);
  for (const field of ['`key`', '`url`', '`title`', '`description`', '`acceptanceCriteria`']) assert.ok(jira.includes(field), `the JSON holds ${field}`);
  assert.match(jira, /Nothing else of the task goes in/);
  assert.match(jira, /task\.idPrefix/);
  assert.match(jira, /change-loop\.mjs open <id> --script <s> --why <code> --task <KEY> --lang \$\{user_config\.language\}/);
  assert.match(jira, /<<'DEVKIT_ARGS'/);
  assert.match(jira, /`name-taken`/);
  assert.match(jira, /`task-taken`/);
  const calls = md.split('\n').filter((l) => /change-loop\.mjs (open|reply|write-back)\b/.test(l) && l.includes('<KEY>'));
  for (const l of calls) assert.ok(l.includes(LANG_FLAG), `--lang on: ${l}`);
});

test('jira-entry AC-4 skill: the grill of a task leaves the request section as it is', () => {
  const grill = skillText().split('\n').find((l) => l.startsWith('- `grill`'));
  assert.ok(grill, 'a grill item');
  assert.match(grill, /carries `task`/);
  assert.match(grill, /paragraph on a request copied from a task/);
  assert.match(grill, /leave `## Request`[^.]*exactly as it is/);
});

test('jira-entry AC-6 skill: the write-back question is asked once, in plain text, never with AskUserQuestion, and holds nothing', () => {
  const md = skillText();
  const wb = section(md, '### Writing back to the task', '## Owner gates');
  assert.match(wb, /carries `writeBack`/);
  assert.match(wb, /change-loop\.mjs write-back ask <id> --lang \$\{user_config\.language\}/);
  assert.match(wb, /<<'DEVKIT_ARGS'/);
  assert.match(wb, /"transitions"/);
  assert.match(wb, /plain text, never with AskUserQuestion/);
  assert.match(wb, /hold the turn/);
  assert.match(wb, /`ask: true`/);
  assert.match(md.slice(md.indexOf('## Owner gates')), /write-back question is not a gate and blocks nothing/);
});

test("jira-entry AC-7 skill: Jira is written only through write-back answer on the owner's own message, and a failed write is said and not retried", () => {
  const md = skillText();
  const wb = section(md, '### Writing back to the task', '## Owner gates');
  assert.match(wb, /Only the owner's own typed message answers/);
  assert.match(wb, /change-loop\.mjs write-back answer <id> --choice <choice> --lang \$\{user_config\.language\}/);
  assert.match(wb, /`write: true`/);
  assert.match(wb, /`write: false`/);
  assert.match(wb, /On a connector failure, run the call below with the connector's error message on standard input, through the quoted heredoc and its terminator rule, and say what it prints; the write is not retried\./);
  assert.ok(wb.includes([
    '```',
    "node <skill-dir>/../../hooks/change-loop.mjs reply write-back-failed --param key=<KEY> --stdin error --lang ${user_config.language} <<'DEVKIT_ARGS'",
    "<the connector's error message>",
    'DEVKIT_ARGS',
    '```',
  ].join('\n')), 'the failed-write call passes the error through the quoted heredoc');
  assert.doesNotMatch(wb, /--param error=/, 'no error on the command line');
  const never = md.slice(md.indexOf('## Never'));
  assert.match(never, /Write to Jira except from `write-back answer` on the owner's own message/);
  assert.match(never, /Ask the write-back question with AskUserQuestion/);
  assert.match(never, /Copy a comment, subtask, linked task or attachment of a task into the change/);
  assert.match(never, /Keep a Jira token or a Jira setting in the project/);
});

// ---- reply --stdin: the connector's error reaches the reply as it is (jira-entry-followups D-5)

const FAILED_CALL = ['reply', 'write-back-failed', '--param', 'key=PROJ-482', '--stdin', 'error', '--lang', 'en'];
const failedReply = (error) => `${render('en', 'write-back-failed', { key: 'PROJ-482', error })}\n`;

test('jira-entry-followups AC-8 reply --stdin passes the error byte for byte', () => {
  const error = 'it said "no" and \'never\'\n$(rm -rf x) and `touch y` and $HOME and ${x} and $& and $1';
  const r = main(FAILED_CALL, { stdin: `${error}\n` });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(r.stdout, failedReply(error));
  assert.ok(r.stdout.includes(error), 'the error is in the reply, the inner line break included');
  assert.ok(r.stdout.includes('PROJ-482'), 'the reply names the task');
});

test('jira-entry-followups AC-8 reply --stdin refuses an empty input, a duplicate name, a bad name and no name', () => {
  const cases = [
    { name: 'empty', args: FAILED_CALL, stdin: '', message: 'reply --stdin error needs the text on standard input' },
    { name: 'a line break only', args: FAILED_CALL, stdin: '\n', message: 'reply --stdin error needs the text on standard input' },
    { name: 'a CRLF only', args: FAILED_CALL, stdin: '\r\n', message: 'reply --stdin error needs the text on standard input' },
    { name: 'the same parameter twice', args: ['reply', 'write-back-failed', '--param', 'key=PROJ-482', '--param', 'error=x', '--stdin', 'error', '--lang', 'en'], stdin: 'text', message: '--param error and --stdin error name the same parameter' },
    { name: 'the same parameter twice, with an empty input', args: ['reply', 'write-back-failed', '--param', 'key=PROJ-482', '--param', 'error=x', '--stdin', 'error', '--lang', 'en'], stdin: '', message: '--param error and --stdin error name the same parameter' },
    { name: 'a capital letter', args: ['reply', 'write-back-failed', '--param', 'key=PROJ-482', '--stdin', 'Error', '--lang', 'en'], stdin: 'text', message: '--stdin needs a parameter name of letters, starting with a lower-case one' },
    { name: 'a digit first, with an empty input', args: ['reply', 'write-back-failed', '--param', 'key=PROJ-482', '--stdin', '1x', '--lang', 'en'], stdin: '', message: '--stdin needs a parameter name of letters, starting with a lower-case one' },
    { name: 'no name', args: ['reply', 'write-back-failed', '--param', 'key=PROJ-482', '--lang', 'en', '--stdin'], stdin: 'text', message: '--stdin needs a value' },
  ];
  for (const c of cases) {
    const r = main(c.args, { stdin: c.stdin });
    assert.equal(r.code, 3, `${c.name}: ${r.stdout}${r.stderr}`);
    assert.ok(r.stderr.includes(c.message), `${c.name}: stderr names the refusal, got ${r.stderr}`);
    assert.equal(r.stdout.includes('Jira did not accept'), false, `${c.name}: no reply is printed`);
    assert.equal(r.stdout.startsWith('devkit-'), false, c.name);
  }
});

test('jira-entry-followups AC-8 reply --stdin removes one final line break, \\r\\n or \\n', () => {
  for (const [stdin, error] of [['a\r\nb\r\n', 'a\r\nb'], ['a\n\n', 'a\n'], ['a\nb\n', 'a\nb'], ['a', 'a'], ['a\r', 'a\r'], ['a\r\n\r\n', 'a\r\n']]) {
    const r = main(FAILED_CALL, { stdin });
    assert.equal(r.code, 0, JSON.stringify(stdin));
    assert.equal(r.stdout, failedReply(error), JSON.stringify(stdin));
  }
});

test('jira-entry-followups AC-8 reply without --stdin reads no standard input', async () => {
  const child = spawnNode(process.execPath, [LOOP, 'reply', 'write-back-failed', '--param', 'key=PROJ-482', '--param', 'error=x', '--lang', 'en'], { stdio: ['pipe', 'pipe', 'pipe'], env: cleanEnv });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  // The input is left open and empty: a read of it would wait up to 10 s. The guard is 4 s.
  const result = await new Promise((resolve) => {
    const timer = setTimeout(() => { child.kill(); resolve('waited'); }, 4000);
    child.on('close', (code) => { clearTimeout(timer); resolve(code); });
  });
  assert.equal(result, 0, 'it exits at once, it does not wait on standard input');
  assert.equal(out, failedReply('x'));
});

test('jira-entry-followups AC-8 a spawned reply --stdin reads the error from a heredoc', () => {
  const dir = tmpFolder('devkit-reply-stdin-');
  const error = 'it said "no" and \'never\'\n$(rm -rf x) $(touch x) and `touch y` and $HOME';
  const script = `node '${LOOP}' reply write-back-failed --param key=PROJ-482 --stdin error --lang en <<'DEVKIT_ARGS'\n${error}\nDEVKIT_ARGS\n`;
  const r = spawnSync('bash', ['-c', script], { cwd: dir, encoding: 'utf8', env: fakeGitEnv(cleanEnv) });
  afterChild();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stdout, failedReply(error));
  assert.deepEqual(readdirSync(dir), [], 'no command of the error ran: no file x or y appeared');
});

test('jira-entry AC-4 grill skill: a request copied from a task is asked only what it leaves open', () => {
  const md = readRepo('plugins', 'core', 'skills', 'requirements-grill', 'SKILL.md');
  const step3 = section(md, '### 3. Grill on the four axes', '### 4. ');
  const para = step3.split('\n').find((l) => l.startsWith('**A request copied from a task.**'));
  assert.ok(para, 'the paragraph ends step 3');
  assert.match(para, /`Jira: <KEY>`/);
  assert.match(para, /\(answered by the task\)/);
  assert.match(para, /one question that confirms/);
  assert.match(para, /never edit the request section/);
});

test('jira-entry docs: the flow document, the design document and ADR 0010 record the Jira entry', () => {
  const flow = readRepo('docs', 'openspec-flow.md');
  assert.ok(flow.split('\n').some((l) => l.startsWith('- `/devkit change <Jira key or link>`:')), 'the forms list has the Jira form');
  const para = flow.split('\n').find((l) => l.startsWith('**A Jira task.**'));
  assert.ok(para, 'the paragraph A Jira task');
  assert.match(para, /Atlassian connector/);
  assert.match(para, /makes no call and keeps no token/);
  assert.match(para, /`requirements\.md`/);
  assert.match(para, /resum/);
  assert.match(para, /git common directory/);
  assert.match(flow, /`project` is built and only `help` is not/);
  assert.doesNotMatch(flow, /`project` and `help` are (still )?not built/);

  const design = readRepo('docs', 'coordination-design.md');
  const part = (from, to) => { const a = design.indexOf(from); assert.ok(a >= 0, from); const b = design.indexOf(to, a + from.length); return design.slice(a, b < 0 ? design.length : b); };
  assert.match(design, /\| `\/devkit change PROJ-482` \| one task, read from Jira by its key or link \| 20 \(built\) \|/);
  assert.match(part('## 1. ', '## 2. '), /Built by `jira-entry` on 2026-11-22: /);
  assert.match(part('## 8. ', '## 9. '), /Decided by `jira-entry` on 2026-11-22: the task source needs no field; the key or link typed names it\./);
  assert.doesNotMatch(design, /source: jira/);
  assert.match(part('## 13. ', '## 14. '), /Jira can be read on each platform \(the follow-up `jira-entry-live`, round 20b\)\./);

  const adr = readRepo('docs', 'adr', '0010-openspec-as-the-harness.md');
  const ctx = adr.slice(adr.indexOf('## Context'), adr.indexOf('ADR 0001 let devkit coordinate'));
  assert.match(ctx, /Note \(jira-entry, 2026-11-22\): round 20 adds no task-source setting/);
  assert.ok(ctx.indexOf('Note (project-phases') < ctx.indexOf('Note (jira-entry'), 'after the project-phases Note');
  assert.match(adr, /^- Status: accepted$/m, 'its status does not change');
});

// Invariant: Round 20b, after Round 20, holds the `jira-entry-live` line after `jira-entry`. Layer: the roadmap document, read by
// `parseRoadmap`. Suite: change-loop-remote-state-budget. The line is found whatever its tick, and the assertions run on the live roadmap
// and on a copy with that line ticked, so the archive that ticks it leaves the test green (coordinator-loop-fixes D-23).
const JIRA_LIVE = /^- \[[ xX]\] jira-entry-live \(after: jira-entry\)/;
test('jira-entry AC-10 the roadmap has the live-proof follow-up after jira-entry', () => {
  const live = readRepo('openspec', 'roadmap.md');
  assert.ok(live.split('\n').some((l) => JIRA_LIVE.test(l)), 'the live-proof line');
  const ticked = live.split('\n').map((l) => (JIRA_LIVE.test(l) ? l.replace(/^- \[[ xX]\]/, '- [x]') : l)).join('\n');
  for (const [name, text] of [['the live roadmap', live], ['a copy with the line ticked', ticked]]) {
    const lines = text.split('\n');
    const at = lines.findIndex((l) => l.startsWith('## Round 20b: live proof of the Jira entry'));
    assert.ok(at > lines.findIndex((l) => l.startsWith('## Round 20: the Jira entry')), `${name}: the block follows round 20`);
    const line = lines.find((l) => JIRA_LIVE.test(l));
    assert.ok(line, `${name}: the live-proof line`);
    assert.match(line, /disposable test task the owner names/, name);
    const round = guardModule.parseRoadmap(text).find((r) => r.title.startsWith('Round 20b'));
    assert.ok(round, `${name}: parseRoadmap reads the round`);
    assert.deepEqual(round.items.map((i) => ({ id: i.id, after: i.after })), [{ id: 'jira-entry-live', after: ['jira-entry'] }], name);
  }
});

// ---------------------------------------------------------------- the token budget (change-budget)
const at = (minute) => `2026-11-20T10:${String(minute).padStart(2, '0')}:00.000Z`;
// A session transcript with `lines`, and subagent files `{ name: lines }` beside it.
const spendTranscript = (lines, subagents = {}) => {
  const file = transcriptOf(lines);
  const folder = join(dirname(file), SESSION, 'subagents');
  if (Object.keys(subagents).length) mkdirSync(folder, { recursive: true });
  for (const [name, content] of Object.entries(subagents)) writeFileSync(join(folder, name), `${content.join('\n')}\n`);
  return file;
};
const spent = (file, change = 'feat') => guardModule.spentOf(file, change);

test('change-budget AC-9 sessionTranscript finds the session file under CLAUDE_CONFIG_DIR', () => {
  const dir = sandbox();
  const env = budgetEnv(dir, 'sess-1');
  assert.equal(guardModule.sessionTranscript(env), join(dir, 'projects', 'p', 'sess-1.jsonl'));
});

test('change-budget AC-9 sessionTranscript falls back to HOME/.claude', () => {
  const home = sandbox();
  const env = { ...budgetEnv(join(home, '.claude'), 'sess-2'), CLAUDE_CONFIG_DIR: '', HOME: home };
  assert.equal(guardModule.sessionTranscript(env), join(home, '.claude', 'projects', 'p', 'sess-2.jsonl'));
});

test('change-budget AC-9 sessionTranscript is null with no id, an unsafe id, no file or no projects folder', () => {
  const dir = sandbox();
  const env = budgetEnv(dir, 'sess-3');
  assert.equal(guardModule.sessionTranscript({ ...env, CLAUDE_CODE_SESSION_ID: '' }), null);
  assert.equal(guardModule.sessionTranscript({ ...env, CLAUDE_CODE_SESSION_ID: undefined }), null);
  assert.equal(guardModule.sessionTranscript({ ...env, CLAUDE_CODE_SESSION_ID: '../sess-3' }), null);
  assert.equal(guardModule.sessionTranscript({ ...env, CLAUDE_CODE_SESSION_ID: 'a/b' }), null);
  assert.equal(guardModule.sessionTranscript({ ...env, CLAUDE_CODE_SESSION_ID: 'other' }), null);
  assert.equal(guardModule.sessionTranscript({ ...env, CLAUDE_CONFIG_DIR: sandbox() }), null);
});

test('change-budget AC-7 the fixture of the spec counts exactly 7525', () => {
  const model = (id) => usageLine({ id, input: 10, output: 200, cacheWrite: 3000, cacheRead: 50000, at: at(5) });
  const file = spendTranscript(
    [typedLine('change feat'), skillBodyLine('change feat'), runLine('feat'), model('m1'), model('m2')],
    { 'agent-a.jsonl': [usageLine({ id: 's1', input: 5, output: 100, cacheWrite: 1000, at: at(6), sidechain: true })] },
  );
  const r = spent(file);
  assert.equal(r.spent, 7525);
  assert.equal(typeof r.since, 'string');
});

test('change-budget AC-7 lines before the first run line do not count and the first run line wins', () => {
  const file = spendTranscript([
    typedLine('change feat'), usageLine({ id: 'old', input: 1000 }), toolResultLine(`devkit-run: feat\n{}`),
    usageLine({ id: 'a', input: 10, at: at(1) }), toolResultLine(`devkit-run: feat\n{}`), usageLine({ id: 'b', input: 20, at: at(2) }),
  ]);
  assert.equal(spent(file).spent, 30);
});

test('change-budget AC-7 another change run line starts no count', () => {
  const file = spendTranscript([typedLine('change other'), runLine('other'), usageLine({ id: 'a', input: 10 })]);
  assert.deepEqual(spent(file), { spent: 0, since: null });
});

test('change-budget AC-7 a message on several lines counts once and a line with no id counts each time', () => {
  const file = spendTranscript([
    typedLine('change feat'), runLine('feat'),
    usageLine({ id: 'm', input: 10 }), usageLine({ id: 'm', input: 10 }), usageLine({ id: 'm', input: 10 }),
    usageLine({ input: 7 }), usageLine({ input: 7 }),
  ]);
  assert.equal(spent(file).spent, 24);
});

test('change-budget AC-7 a subagent started before the run line does not count', () => {
  // the run line carries the stored default timestamp (10:00); the subagent starts at 09:59 and records a message at 10:20
  const file = spendTranscript(
    [typedLine('change feat'), runLine('feat'), usageLine({ id: 'a', input: 1, at: at(10) })],
    {
      'agent-early.jsonl': [usageLine({ id: 'e', input: 500, at: '2026-11-20T09:59:00.000Z', sidechain: true }), usageLine({ id: 'e2', input: 500, at: at(20), sidechain: true })],
      'agent-late.jsonl': [usageLine({ id: 'l', input: 70, at: at(15), sidechain: true })],
    },
  );
  assert.equal(spent(file).spent, 71);
});

test('change-budget AC-7 a subagent file with no timestamp does not count', () => {
  const noStamp = JSON.stringify({ type: 'assistant', isSidechain: true, message: { id: 'n', usage: { input_tokens: 900 } } });
  const file = spendTranscript([typedLine('change feat'), runLine('feat')], { 'agent-none.jsonl': [noStamp] });
  assert.equal(spent(file).spent, 0);
});

test('change-budget AC-7 a sidechain model line of the session transcript counts', () => {
  const file = spendTranscript([typedLine('change feat'), runLine('feat'), usageLine({ id: 's', input: 40, sidechain: true })]);
  assert.equal(spent(file).spent, 40);
});

test('change-budget AC-7 a missing or non-number usage field counts 0', () => {
  const odd = stored({ type: 'assistant', message: { id: 'odd', usage: { input_tokens: 'x', output_tokens: -4, cache_creation_input_tokens: null } } });
  const half = stored({ type: 'assistant', message: { id: 'half', usage: { output_tokens: 6 } } });
  const file = spendTranscript([typedLine('change feat'), runLine('feat'), odd, half]);
  assert.equal(spent(file).spent, 6);
});

test('change-budget AC-9 an unreadable session transcript gives null, an unreadable subagent adds nothing', () => {
  assert.equal(spent(join(sandbox(), 'missing.jsonl')), null);
  const file = spendTranscript([typedLine('change feat'), runLine('feat'), usageLine({ id: 'a', input: 3 })]);
  const folder = join(dirname(file), SESSION, 'subagents');
  mkdirSync(join(folder, 'agent-dir.jsonl'), { recursive: true });
  assert.equal(spent(file).spent, 3);
});

test('change-budget AC-4 the scan without the option returns the same events as before (kept)', () => {
  const file = transcriptOf([typedLine('change feat'), usageLine({ id: 'a', input: 5 }), runLine('feat')]);
  const events = guardModule.transcriptEvents({ transcript_path: file });
  assert.equal(events.length, 2);
  for (const event of events) {
    assert.equal('at' in event, false);
    assert.equal('start' in event, false);
    assert.equal('usage' in event, false);
  }
});

// ---- the setting (D-1)

const CHANGE_FILE = (dir) => join(dir, '.openspec.yaml');
// A project root holding `config` as its openspec/config.yaml, and a change folder (outside it) holding `change` as its .openspec.yaml.
const budgetFiles = (config, change = null) => {
  const root = configRepo(config);
  const dir = tmpFolder('devkit-change-budget-dir-');
  if (change !== null) writeFileSync(CHANGE_FILE(dir), change);
  return { root, dir };
};
const capOf = (config, change = null, lang = 'en') => {
  const { root, dir } = budgetFiles(config, change);
  return changeLoopModule.budgetOf(root, dir, lang);
};
const block = (...lines) => `schema: devkit\ndevkit:\n${lines.map((l) => `  ${l}\n`).join('')}`;

test('change-budget AC-5 the project budget applies when the change sets none', () => {
  const { root, dir } = budgetFiles(block('budget: 2000000'), 'schema: devkit\n');
  assert.deepEqual(changeLoopModule.budgetOf(root, dir, 'en'), { cap: 2000000, from: 'project', file: CHANGE_FILE(dir) });
  assert.deepEqual(readDevkitSettings(root), { driver: 'claude', language: 'en', unknown: [] }, 'the settings keep their shape');
  const noFile = budgetFiles(block('budget: 2000000'));
  assert.equal(changeLoopModule.budgetOf(noFile.root, noFile.dir, 'en').cap, 2000000, 'a change with no .openspec.yaml at all');
});

test('change-budget AC-5 the change block wins for that change only', () => {
  const project = block('budget: 2000000');
  const a = budgetFiles(project, block('budget: 500000'));
  const b = budgetFiles(project, 'schema: devkit\n');
  const capA = changeLoopModule.budgetOf(a.root, a.dir, 'en');
  assert.deepEqual([capA.cap, capA.from, capA.file], [500000, 'change', CHANGE_FILE(a.dir)]);
  assert.deepEqual([changeLoopModule.budgetOf(b.root, b.dir, 'en').cap, changeLoopModule.budgetOf(b.root, b.dir, 'en').from], [2000000, 'project']);
});

test('change-budget AC-4 no key, or an empty value, in either file is no cap', () => {
  assert.equal(capOf('schema: devkit\n'), null);
  assert.equal(capOf('schema: devkit\n', 'schema: devkit\n'), null);
  assert.equal(capOf(block('budget:'), block('budget:')), null);
  assert.equal(capOf(block('budget:   # none'), null), null);
  assert.equal(capOf(block('budget: ""'), null), null);
  assert.equal(capOf(block('driver: claude'), block('language: en')), null);
});

test('change-budget AC-4 an empty value in the change falls through to the project value', () => {
  const cap = capOf(block('budget: 300'), block('budget:'));
  assert.deepEqual([cap.cap, cap.from], [300, 'project']);
});

test('change-budget AC-5 a top-level budget of .openspec.yaml is not read', () => {
  assert.equal(capOf('schema: devkit\n', 'schema: devkit\nbudget: 100\n'), null);
  assert.equal(capOf(block('budget: 700'), 'schema: devkit\nbudget: 100\n').cap, 700);
  assert.equal(capOf('schema: devkit\nbudget: 100\n', null), null, 'nor one of openspec/config.yaml');
});

test('change-budget AC-5 a quoted value, a comment and an unclosed quote read the number', () => {
  for (const line of ['budget: "2000000"  # two million', 'budget: 2000000   # two million', "budget: '2000000'", 'budget: "2000000', 'budget: 007']) {
    const cap = capOf(block(line));
    assert.equal(cap.cap, line.endsWith('007') ? 7 : 2000000, line);
  }
});

test('change-budget AC-4 other keys of the change block are not read (kept)', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  put(root, { 'openspec/changes/feat/.openspec.yaml': block('driver: robot', 'language: "not a tag"') });
  commitAll(root, 'odd keys');
  const r = next(root);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(parsed(r).action.agent, PLANNER);
});

test('change-budget AC-8 budgetValue refuses everything but a whole number above zero', () => {
  const fn = changeLoopModule.budgetValue;
  for (const bad of ['abc', '0', '-5', '1.5', '2e6', '2_000_000', '9007199254740993', ' 5x']) assert.deepEqual(fn(bad), { invalid: bad }, bad);
  assert.equal(fn(undefined), null);
  assert.equal(fn(''), null);
  assert.deepEqual(fn('2000000'), { cap: 2000000 });
  assert.deepEqual(fn('007'), { cap: 7 });
});

test('change-budget AC-8 an invalid project budget makes start answer setting-unknown and open create nothing', () => {
  for (const value of ['abc', '0', '-5', '1.5', '2e6', '2_000_000']) {
    const config = `schema: devkit\ndevkit:\n  budget: ${value}\n`;
    const root = devkitRepo(config);
    const before = snapshot(root);
    const b = body(startRun(root, 'change add an export'));
    assert.equal(b.mode, 'setting-unknown', value);
    assert.equal(b.reply, render('en', 'setting-unknown', { setting: 'budget', value, accepted: '1, 2, 3, …' }), value);
    assert.equal(snapshot(root), before, value);
    const t = freshProject(config);
    const beforeOpen = snapshot(t.main);
    const r = openRun(t.main, 'new-thing');
    assert.equal(r.code, 3, value);
    assert.equal(body(r).reply, b.reply, 'the reply is the one the typed command gives');
    assert.equal(snapshot(t.main), beforeOpen, value);
  }
});

test('change-budget AC-8 an invalid change budget makes next exit 3 with the settings reply and no hand-off', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  put(root, { 'openspec/changes/feat/.openspec.yaml': block('budget: 0') });
  commitAll(root, 'zero budget');
  const r = next(root);
  assert.equal(r.code, 3, r.stderr);
  assert.equal(r.stdout.startsWith('devkit-run:'), false);
  const out = body(r);
  assert.equal(out.reply, render('en', 'setting-unknown', { setting: 'budget', value: '0', accepted: '1, 2, 3, …' }));
  assert.equal('kind' in out, false, 'no hand-off');
});

test('change-budget AC-8 an invalid project budget makes next exit 3 even under a valid change value', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  put(root, { 'openspec/config.yaml': block('budget: abc'), 'openspec/changes/feat/.openspec.yaml': block('budget: 500') });
  commitAll(root, 'bad project budget');
  const r = next(root);
  assert.equal(r.code, 3, r.stderr);
  assert.equal(body(r).reply, render('en', 'setting-unknown', { setting: 'budget', value: 'abc', accepted: '1, 2, 3, …' }));
});

test('change-budget AC-8 the settings reply names budget and the value in both languages', () => {
  for (const lang of ['en', 'pt-BR']) {
    const reply = render(lang, 'setting-unknown', { setting: 'budget', value: '2e6', accepted: '1, 2, 3, …' });
    assert.ok(reply.includes('budget') && reply.includes('2e6') && reply.includes('1, 2, 3'), `${lang}: ${reply}`);
    assert.throws(() => capOf(block('budget: 2e6'), null, lang), (e) => e.name === 'LoopRefusal' && e.reply === reply, lang);
  }
});

test('release-tags 1: /devkit change refuses a release_tag that is not a path to a JSON file', () => {
  const accepted = 'a path from the repository root to a JSON file, such as package.json';
  for (const value of ['/abs.json', '../x.json', 'x.yaml', '[a.json]', 'a b.json']) {
    const config = `schema: devkit\ndevkit:\n  release_tag: ${value}\n`;
    for (const [lang, name] of [['en', 'release file'], ['pt-BR', 'arquivo da versão']]) {
      const root = devkitRepo(config);
      const before = snapshot(root);
      const b = body(startRun(root, 'change add an export', { lang }));
      assert.equal(b.mode, 'setting-unknown', `${lang} ${value}`);
      assert.equal(b.reply, render(lang, 'setting-unknown', { setting: 'release-tag', value, accepted }), `${lang} ${value}`);
      assert.ok(b.reply.includes(name) && b.reply.includes(value), `${lang}: ${b.reply}`);
      assert.equal(snapshot(root), before, `${lang} ${value}`);
      const t = freshProject(config);
      const beforeOpen = snapshot(t.main);
      const r = openRun(t.main, 'new-thing', { lang });
      assert.equal(r.code, 3, `${lang} ${value}`);
      assert.equal(body(r).reply, b.reply, 'the reply is the one the typed command gives');
      assert.equal(snapshot(t.main), beforeOpen, `${lang} ${value}`);
    }
  }
});

// ---- the decision (D-4)

const AT_PLAN = () => ({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file'), stages: { proposal: { state: 'pending', reasonCode: 'no-file' } } } });
const BUDGET_FILE = '/w/feat/openspec/changes/feat/.openspec.yaml';
const withBudget = (spent, cap = 2000000) => ({ budget: { cap, file: BUDGET_FILE, spent } });

test('change-budget AC-1 at the cap an agent hand-off becomes the budget end', () => {
  const held = run(AT_PLAN());
  assert.equal(held.kind, 'agent');
  const a = run({ ...AT_PLAN(), facts: withBudget(2000000) });
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-budget', 1]);
  assert.deepEqual(a.params, { id: 'feat', spent: 2000000, cap: 2000000, file: BUDGET_FILE });
  assert.deepEqual(a.detail.held, { kind: 'agent', stage: 'proposal', step: null, agent: PLANNER });
  assert.equal(a.stage, 'proposal');
  assert.equal(a.reply, says('waiting-budget', { spent: 2000000, cap: 2000000, file: BUDGET_FILE }));
});

test('change-budget AC-1 above the cap a session step becomes the budget end', () => {
  const lite = FLOWS['devkit-lite'];
  const rep = { schema: 'devkit-lite', next: nextOf(lite, 'proposal', 'no-file') };
  const over = { flow: lite, ctx: { script: 'devkit-lite' }, report: reportOf(lite, rep), facts: { flags: ['ui'], ...withBudget(2100000) } };
  const a = run(over);
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-budget', 1]);
  assert.deepEqual([a.detail.held.kind, a.detail.held.step], ['session', 'switch-script']);
  assert.equal(a.params.spent, 2100000);
});

test('change-budget AC-3 under the cap the action is the one given with no budget (kept)', () => {
  const plain = run(AT_PLAN());
  assert.deepEqual(run({ ...AT_PLAN(), facts: withBudget(1999999) }), plain);
  assert.deepEqual(run({ ...AT_PLAN(), facts: { budget: null } }), plain);
});

test('change-budget AC-9 a spend of null holds nothing (kept)', () => {
  assert.deepEqual(run({ ...AT_PLAN(), facts: withBudget(null) }), run(AT_PLAN()));
});

test('change-budget AC-1 the grill and the ends are not held (kept)', () => {
  const over = withBudget(9000000);
  const grill = run({ rep: { next: nextOf(FLOWS.devkit, 'requirements', 'no-file') }, facts: over });
  assert.equal(grill.kind, 'grill');
  const approval = run({ rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') }, facts: over });
  assert.equal(approval.end.state, 'waiting-for-owner');
  assert.notEqual(approval.end.why, 'waiting-budget');
  const blockedEnd = run({ rep: { next: nextOf(FLOWS.devkit, 'open', 'no-file', { file: '.openspec.yaml' }), stages: { open: { state: 'pending', reasonCode: 'no-file' } } }, facts: over });
  assert.equal(blockedEnd.end.why, 'not-opened');
  const archived = run({ rep: { end: endOf('archived', null, 'archived') }, facts: over });
  assert.equal(archived.end.state, 'archived');
});

test('change-budget AC-1 a no-progress end wins over the budget (kept)', () => {
  const stuck = run({ ...AT_PLAN(), facts: { after: 'proposal/proposal@abc123', ...withBudget(9000000) } });
  assert.deepEqual([stuck.end.state, stuck.end.why], ['blocked', 'no-progress']);
});

// ---- next (D-4, D-5)

// A `feat` change at its plan stage with a cap, and a session transcript of `spent` tokens after its run line.
function cappedRun({ cap, spent, project = null, lines = null } = {}) {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const files = { 'openspec/changes/feat/.openspec.yaml': cap === null ? 'schema: devkit\n' : block(`budget: ${cap}`) };
  if (project !== null) files['openspec/config.yaml'] = block(`budget: ${project}`);
  put(root, files);
  commitAll(root, 'budget');
  const env = budgetEnv(sandbox(), 'sess-budget', lines ?? [typedLine('change feat'), runLine('feat'), usageLine({ id: 'a', input: spent })]);
  return { root, env, file: join(root, 'openspec', 'changes', 'feat', '.openspec.yaml') };
}

test('change-budget AC-1 next at the cap prints the run line and the end line and exits 1', () => {
  const t = cappedRun({ cap: 1000, spent: 1000 });
  const r = next(t.root, [], t.env);
  assert.equal(r.code, 1, r.stderr);
  const lines = r.stdout.split('\n');
  assert.deepEqual(lines.slice(0, 2), ['devkit-run: feat', 'devkit-end: feat waiting-for-owner']);
  const action = actionOf(r.stdout);
  assert.deepEqual([action.end.state, action.end.why, action.stage], ['waiting-for-owner', 'waiting-budget', 'proposal']);
  // The loop reports the change's resolved root (locate of change-loop.mjs), so the expected file is resolved too: TMPDIR may go through a symbolic link.
  assert.deepEqual([action.params.spent, action.params.cap, action.params.file], [1000, 1000, realpathSync(t.file)]);
});

test('change-budget AC-2 the reply says the spend, the cap, the file, budget and /devkit change in both languages', () => {
  const t = cappedRun({ cap: 1000, spent: 1200 });
  for (const lang of ['en', 'pt-BR']) {
    const r = main(['next', '--change', 'feat', '--lang', lang], { cwd: t.root, env: t.env });
    const { reply } = actionOf(r.stdout);
    assert.equal(reply, render(lang, 'waiting-budget', { id: 'feat', spent: 1200, cap: 1000, file: actionOf(r.stdout).params.file }), lang);
    for (const part of ['feat', '1200', '1000', actionOf(r.stdout).params.file, 'budget', '/devkit change']) assert.ok(reply.includes(part), `${lang} names ${part}: ${reply}`);
  }
  assert.ok(actionOf(next(t.root, [], t.env).stdout).params.file.endsWith('/openspec/changes/feat/.openspec.yaml'));
  assert.match(MESSAGES['pt-BR']['waiting-budget'], /orçamento/);
});

test('change-budget AC-6 a raised cap in the change file gives back the held hand-off', () => {
  const t = cappedRun({ cap: 1000, spent: 1500 });
  const held = actionOf(next(t.root, [], t.env).stdout).detail.held;
  put(t.root, { 'openspec/changes/feat/.openspec.yaml': block('budget: 5000') });
  const r = next(t.root, [], t.env);
  assert.equal(r.code, 0, r.stderr);
  const action = actionOf(r.stdout);
  assert.deepEqual([action.kind, action.agent, action.stage], [held.kind, held.agent, held.stage]);
});

test('change-budget AC-6 an unchanged cap stops again', () => {
  const t = cappedRun({ cap: 1000, spent: 1500 });
  for (let i = 0; i < 2; i += 1) {
    const r = next(t.root, [], t.env);
    assert.deepEqual([r.code, actionOf(r.stdout).end.why], [1, 'waiting-budget']);
  }
});

test('change-budget AC-4 with no budget next prints the same output with and without a session transcript, and reads none (kept)', () => {
  const t = cappedRun({ cap: null, spent: 5000000 });
  const spy = readCounter();
  const transcript = join(t.env.CLAUDE_CONFIG_DIR, 'projects', 'p', 'sess-budget.jsonl');
  const run = (env) => spawnNodeSync(process.execPath, [LOOP, 'next', '--change', 'feat', '--lang', 'en'], { cwd: t.root, env, encoding: 'utf8' });
  const withTranscript = run({ ...t.env, ...spy.env(transcript) });
  const without = run(cleanEnv);
  assert.equal(withTranscript.status, 0, withTranscript.stderr);
  assert.equal(withTranscript.stdout, without.stdout);
  assert.equal(spy.reads(), 0, 'the transcript was not read');
});

test('change-budget AC-9 with a cap and no session id, or a folder for the transcript, next hands the stage (kept)', () => {
  const t = cappedRun({ cap: 1, spent: 999 });
  const noId = next(t.root, [], { ...t.env, CLAUDE_CODE_SESSION_ID: '' });
  assert.deepEqual([noId.code, actionOf(noId.stdout).kind], [0, 'agent']);
  const dir = sandbox();
  const env = budgetEnv(dir, 'sess-dir');
  rmSync(join(dir, 'projects', 'p', 'sess-dir.jsonl'));
  mkdirSync(join(dir, 'projects', 'p', 'sess-dir.jsonl'));
  const asDir = next(t.root, [], env);
  assert.deepEqual([asDir.code, actionOf(asDir.stdout).kind], [0, 'agent']);
});

test('change-budget AC-5 next on two changes uses each one cap', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  put(root, { 'openspec/config.yaml': block('budget: 2000000'), 'openspec/changes/feat/.openspec.yaml': block('budget: 500'), 'openspec/changes/other/.openspec.yaml': 'schema: devkit\n', 'openspec/changes/other/requirements.md': '# requirements\n' });
  commitAll(root, 'two changes');
  const env = budgetEnv(sandbox(), 'sess-two', [typedLine('change feat'), runLine('feat'), runLine('other'), usageLine({ id: 'a', input: 1000 })]);
  const feat = main(['next', '--change', 'feat', '--lang', 'en'], { cwd: root, env });
  assert.equal(actionOf(feat.stdout).end?.why, 'waiting-budget', 'feat has the cap of 500');
  const other = main(['next', '--change', 'other', '--lang', 'en'], { cwd: root, env });
  assert.notEqual(actionOf(other.stdout).end?.why, 'waiting-budget', 'other keeps the project cap of 2000000');
});

test('change-budget AC-1 nextAction without the option applies no cap (kept)', () => {
  const t = cappedRun({ cap: 1, spent: 999 });
  const action = changeLoopModule.nextAction(t.root, 'feat', { env: t.env, lang: 'en' });
  assert.equal(action.kind, 'agent');
});

test('change-budget AC-1 the stop hook lets the turn end at the first attempt on the budget output', () => {
  const t = cappedRun({ cap: 1000, spent: 1000 });
  const r = next(t.root, [], t.env);
  assert.equal(r.code, 1, r.stderr);
  const transcript = transcriptOf([typedLine('change feat'), toolResultLine(r.stdout)]);
  const stop = hook('stop', stopInput(t.root, transcript), { TMPDIR: sandbox() });
  assert.equal(stop.code, 0, stop.err);
});

// ---- the docs (D-10)

test('change-budget AC-10 docs/openspec-flow.md describes the budget', () => {
  const flow = readRepo('docs', 'openspec-flow.md');
  const at = flow.indexOf('**The token budget.**');
  assert.ok(at >= 0, 'the paragraph exists');
  const part = flow.slice(at, flow.indexOf('\n\n', flow.indexOf('\n\n', at) + 2));
  const whole = flow.slice(at, at + 4000);
  assert.match(part, /`budget:`/);
  assert.match(whole, /devkit:` block of `openspec\/config\.yaml`/);
  assert.match(whole, /\.openspec\.yaml/);
  assert.match(whole, /input_tokens/);
  assert.match(whole, /output_tokens/);
  assert.match(whole, /cache_creation_input_tokens/);
  assert.match(whole, /cache_read_input_tokens/);
  assert.match(whole, /waiting for the owner|waits for the owner/);
  assert.match(whole, /`\/devkit change` again/);
  assert.match(flow, /\*\*The settings\.\*\*/);
});

// ---------------------------------------------------------------- change-state: phase 1, the state, the GitHub rule and the title (design D-1, D-2, D-4, D-5)

const silentEnd = (code = 'gh-error', over = {}) => run({ ...over, rep: { end: endOf('blocked', 'delivery', code, { error: 'HTTP 502' }) }, facts: { row: rowOf('implement', { phase: 1 }) } });
// An end the stage checker could not give today: handwritten, so the table of the gates is tested on its own.
const ownerEnd = (why) => ({ version: 1, change: 'feat', kind: 'end', stage: 'approval', stageTitle: 'Owner\'s approval', end: { state: 'waiting-for-owner', why }, params: { id: 'feat' } });

test('change-state AC-3 state: an agent and a session step are running with no reason', () => {
  const session = build(rowOf('enable-auto-merge', { number: 12 }));
  assert.equal(session.kind, 'session');
  for (const [label, action] of [['an agent', planStage()], ['a session step', session]]) {
    const s = stateOf(action);
    assert.deepEqual([s.state, s.reason, s.stateIcon], ['running', null, null], label);
    assert.deepEqual([s.stage, s.stageTitle], [action.stage, action.stageTitle], `${label}: the stage is the action's`);
  }
});

test('change-state AC-3 state: the grill waits for the owner with the reason grill', () => {
  const s = stateOf(grillOf());
  assert.equal(s.state, 'waiting-for-owner');
  assert.deepEqual(s.reason, { code: 'grill', text: 'your answers about its request' });
  assert.deepEqual([s.stage, s.stageIcon, s.stateIcon], ['requirements', '❓', '🙋']);
});

test('change-state AC-3 state: each end waiting for the owner keeps its why as the reason, with its gate phrase', async (t) => {
  const gates = {
    'waiting-approval': 'approval', 'waiting-approval-again': 'approval', 'waiting-retro': 'retro', 'waiting-merge': 'merge', 'waiting-archive-merge': 'merge',
    'waiting-review-dispute': 'dispute', 'waiting-unrun-stage': 'stage', 'waiting-by-hand': 'by-hand', 'waiting-pr-decision': 'decision',
  };
  for (const [why, gate] of Object.entries(gates)) {
    await t.test(why, () => {
      const s = stateOf(ownerEnd(why));
      assert.equal(s.state, 'waiting-for-owner');
      assert.deepEqual(s.reason, { code: why, text: MESSAGES.en[`gate.${gate}`] });
    });
  }
  // The same end as decide gives it.
  assert.deepEqual(stateOf(approvalEnd()).reason, { code: 'waiting-approval', text: 'your approval of the plan' });
});

test('change-state AC-3 state: an unknown wait for the owner throws', () => {
  assert.throws(() => stateOf(ownerEnd('waiting-nothing-we-know')), LoopUsageError);
});

test('change-state AC-3 state: each wait on GitHub takes what it waits for as the reason', async (t) => {
  const cases = {
    checks: [build(rowOf('wait-checks', { pending: ['build'] })), 'the checks of the pull request'],
    merge: [build(rowOf('wait-merge', { number: 12 })), 'the merge of the pull request'],
    'archive-merge': [build(rowOf('wait-merge', { number: 12 }), { archiving: true }), 'the merge of the archive pull request'],
    silent: [silentEnd(), 'GitHub did not answer'],
  };
  for (const [what, [action, text]] of Object.entries(cases)) {
    await t.test(what, () => {
      const s = stateOf(action);
      assert.equal(s.state, 'waiting-on-github');
      assert.deepEqual(s.reason, { code: what, text });
      assert.equal(s.stateIcon, '⏳');
    });
  }
});

test('change-state AC-3 state: each blocked reason decide gives is the reason, with its phrase and details', async (t) => {
  const notDelivered = run({
    facts: { after: 'proposal/proposal@000000000000' },
    rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file'), stages: { proposal: { state: 'pending', reasonCode: 'no-file' } } },
  });
  const cases = {
    ceiling: ceilingEnd(),
    'no-progress': run({ rep: { end: endOf('blocked', 'proposal', 'no-progress', { stage: 'proposal' }) } }),
    'not-delivered': notDelivered,
    'pr-closed': run({ rep: { end: endOf('blocked', 'delivery', 'pr-closed', { number: 12 }) } }),
    'previous-script': run({ report: { ...reportOf(FLOWS.devkit, {}), script: 'previous', stages: [], previous: { finishedBy: 'ship-change' } } }),
    'not-opened': run({ rep: { next: nextOf(FLOWS.devkit, 'open', 'no-file', { file: '.openspec.yaml' }), stages: { open: { state: 'pending', reasonCode: 'no-file' } } } }),
    'marker-missing': run({ rep: { end: endOf('blocked', 'requirements', 'marker-missing', { file: 'openspec/changes/feat/requirements.md' }) } }),
    'wrong-branch': build(rowOf('stop-branch')),
    'merge-setup': build(rowOf('stop-merge-setup')),
    'archive-failed': build(rowOf('stop-archive')),
    'tag-elsewhere': build(rowOf('stop-archive', { archiveStep: 'tag-release', tag: 'v1.3.0', at: 'd4e5f60abc', sha: 'a1b2c3dabc', number: 12 })),
    // train-draft-boarding D-8: every blocked reason renders in both languages and is the reason inside the reply.
    'archive-held': build(rowOf('stop-archive', { archiveStep: 'train-left', train: 4, number: 40, held: 'red on its own head' })),
    'plan-not-approved': build(rowOf('stop-not-approved')),
    'pr-problem': build(rowOf('blocked')),
    // push-after-refused-commit T19: the blocked reason of a refused commit.
    'refused-commit': build(rowOf('blocked', { why: 'refused-commit', sha: `a1b2c3d${'0'.repeat(33)}` })),
    'unknown-step': run({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'something-new') } }),
    unreadable: run({ rep: buildRep(), facts: { row: { error: 'boom' } } }),
    // post-merge-validate T-15: the two blocked reasons the check of the plan after a merge of the base gives (T-10, T-11).
    'merge-defect': build(rowOf('verify'), pmvFacts(pmvRec({ reds: 3 }))),
    'merge-check-failed': build(rowOf('verify'), { ...pmvFacts(pmvRec({ result: 'cannot-run', reds: 0, errors: null, error: 'openspec validate timed out' })), after: 'evidence/merge-check@abc123' }),
  };
  for (const [why, action] of Object.entries(cases)) {
    await t.test(why, () => {
      assert.equal(action.end.why, why, 'the fixture is the end decide gives');
      const s = stateOf(action);
      assert.equal(s.state, 'blocked');
      assert.equal(s.reason.code, why);
      assert.ok(action.reply.includes(s.reason.text), `the phrase "${s.reason.text}" is the one inside the reply`);
      assert.equal(s.stateIcon, '⛔');
    });
  }
  assert.equal(stateOf(cases.ceiling).reason.text, 'the plan readiness reached its limit of failures in a row (3)');
  assert.equal(stateOf(cases['pr-closed']).reason.text, 'pull request #12 was closed without merging');
  assert.equal(stateOf(cases.unreadable).reason.text, 'the change cannot be read (boom)');
});

test('change-state AC-3 state: the drawn mock-up waits for the owner with its gate phrase, as an end and as a declared wait', () => {
  const a = run({ rep: { end: endOf('waiting-for-owner', 'mockup', 'owner-pending'), stages: { mockup: { state: 'pending', reasonCode: 'not-judged' } } } });
  assert.equal(a.end.why, 'waiting-mockup', 'the fixture is the end decide gives');
  const s = stateOf(a);
  assert.equal(s.state, 'waiting-for-owner');
  assert.deepEqual(s.reason, { code: 'waiting-mockup', text: 'your approval of the mock-up' });
  assert.deepEqual([s.stage, s.stageIcon, s.stateIcon, s.title], ['mockup', '📝', '🙋', '🙋 📝 feat']);
  assert.equal(changeLoopModule.gateOf(a), 'mockup');
  const facts = { inflight: null, declared: { state: 'waiting-for-owner', why: 'waiting-mockup', params: {} }, waits: false };
  assert.deepEqual(stateOf(a, facts).reason, { code: 'waiting-mockup', text: 'your approval of the mock-up' });
});

test('change-budget AC-1 state: the budget end waits for the owner with its gate phrase, as an end and as a declared wait', () => {
  const a = run({ ...AT_PLAN(), facts: withBudget(2000000) });
  assert.equal(a.end.why, 'waiting-budget', 'the fixture is the end decide gives');
  const s = stateOf(a);
  assert.equal(s.state, 'waiting-for-owner');
  assert.deepEqual(s.reason, { code: 'waiting-budget', text: 'a higher token budget' });
  assert.equal(s.stateIcon, '🙋');
  assert.equal(changeLoopModule.gateOf(a), 'budget');
  const facts = { inflight: null, declared: { state: 'waiting-for-owner', why: 'waiting-budget', params: {} }, waits: false };
  assert.deepEqual(stateOf(a, facts).reason, { code: 'waiting-budget', text: 'a higher token budget' });
  assert.equal(stateOf(a, facts, { lang: 'pt-BR' }).reason.text, 'um orçamento de tokens maior');
});

test('change-state AC-3 state: a stage role of the decisions stage has its icon', () => {
  assert.equal(stateOf({ kind: 'agent', change: 'feat', stage: 'decisions' }).title, '📝 feat');
  assert.equal(stateOf({ kind: 'agent', change: 'feat', stage: 'mockup' }).title, '📝 feat');
});

test('change-state AC-3 state: a blocked end the stage roles added keeps its why with a filled phrase in both languages', async (t) => {
  const params = { error: 'boom', list: 'build', base: 'main', number: 7, stage: 'proposal' };
  for (const why of ['cannot-accept', 'checks-failing', 'merge-setup-missing', 'branch-conflict', 'archive-refused', 'undeclared-stage']) {
    await t.test(why, () => {
      for (const lang of ['en', 'pt-BR']) {
        const s = changeState({ kind: 'end', change: 'feat', stage: 'delivery', end: { state: 'blocked', why }, params }, null, { lang });
        assert.equal(s.state, 'blocked');
        assert.equal(s.reason.code, why);
        assert.ok(s.reason.text && !/[{}]/.test(s.reason.text), `${lang}: ${s.reason.text}`);
      }
    });
  }
});

test('change-state AC-3 state: an archived end has no reason', () => {
  const archived = run({ report: { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] } });
  const s = stateOf(archived);
  assert.deepEqual([s.state, s.reason, s.stage, s.stageIcon, s.stateIcon], ['archived', null, null, '📦', '📦']);
});

test('change-state AC-3 state: the phrase is in the person\'s language and the code is not', () => {
  const cases = { owner: approvalEnd(), blocked: ceilingEnd(), github: build(rowOf('wait-checks', { pending: ['build'] })) };
  for (const [label, action] of Object.entries(cases)) {
    const en = stateOf(action);
    const pt = changeState(action, null, { lang: 'pt-BR' });
    assert.equal(pt.reason.code, en.reason.code, `${label}: the code is the same`);
    assert.notEqual(pt.reason.text, en.reason.text, `${label}: the phrase is not`);
  }
  assert.equal(changeState(cases.owner, null, { lang: 'pt-BR' }).reason.text, MESSAGES['pt-BR']['gate.approval']);
  assert.equal(changeState(cases.github, null, { lang: 'pt-BR' }).reason.text, MESSAGES['pt-BR']['what.checks']);
  assert.equal(changeState(cases.owner, null, { lang: 'fr' }).reason.text, MESSAGES['pt-BR']['gate.approval'], 'an unknown language is pt-BR, as everywhere');
});

test('change-state AC-4 facts: runFactsOf reads each field of the run file', async (t) => {
  const file = (over = {}) => ({ inflight: {}, declared: {}, announced: {}, starting: [], ...over });
  await t.test('inflight is the stage under way, cleared by a key of `after`', () => {
    const under = { kind: 'agent', stage: 'design', agentType: 'x', at: 't' };
    assert.deepEqual(runFactsOf(file({ inflight: { a: under } }), 'a', {}).inflight, under);
    assert.equal(runFactsOf(file({ inflight: { a: under }, after: { a: 'design/design@1' } }), 'a', {}).inflight, null);
    assert.equal(runFactsOf(file({ inflight: { b: under } }), 'a', {}).inflight, null);
  });
  await t.test('declared is the end the session declared, or null', () => {
    const d = { state: 'blocked', why: 'pr-problem', params: {} };
    assert.deepEqual(runFactsOf(file({ declared: { a: d } }), 'a', {}).declared, d);
    assert.equal(runFactsOf(file({ declared: { b: d } }), 'a', {}).declared, null);
  });
  await t.test('conducted needs the run\'s recorded task and the roadmap line', () => {
    const task = { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: '2026-11-28T15:00:00.000Z' };
    assert.equal(runFactsOf(file({ task }), 'a', { onRoadmap: true }).conducted, true);
    assert.equal(runFactsOf(file({ task }), 'a', { onRoadmap: false }).conducted, false, 'no roadmap line');
    assert.equal(runFactsOf(file(), 'a', { onRoadmap: true }).conducted, false, 'no task recorded');
    assert.equal('sessionMode' in runFactsOf(file({ task }), 'a', { onRoadmap: true }) || 'started' in runFactsOf(file({ task }), 'a', {}), false, 'the session mode and its started record are no facts any more');
  });
  await t.test('claimed is a live claim on the change, hold its hold, line its line for the owner', () => {
    const live = { session: 's', at: new Date().toISOString(), heartbeat: new Date().toISOString() };
    const stale = { session: 's', at: '2020-01-01T00:00:00.000Z', heartbeat: '2020-01-01T00:00:00.000Z' };
    assert.equal(runFactsOf(file({ claims: { a: live } }), 'a', {}).claimed, true);
    assert.equal(runFactsOf(file({ claims: { a: stale } }), 'a', {}).claimed, false, 'a stale claim');
    assert.equal(runFactsOf(file({ claims: { b: live } }), 'a', {}).claimed, false, 'another change\'s claim');
    const hold = { kind: 'place', at: 't', recheckAt: null, params: {} };
    assert.deepEqual(runFactsOf(file({ holds: { a: hold } }), 'a', {}).hold, hold);
    assert.equal(runFactsOf(file({ holds: { b: hold } }), 'a', {}).hold, null);
    const line = { gate: 'approval', questions: [], request: null, summary: null, at: 't', shown: [], pushedAt: null };
    assert.deepEqual(runFactsOf(file({ ownerWaits: { a: line } }), 'a', {}).line, line);
    assert.equal(runFactsOf(file(), 'a', {}).line, null);
  });
  await t.test('waits is a start handed and not yet open, and nothing else', () => {
    assert.equal(runFactsOf(file({ starting: ['a'] }), 'a', {}).waits, true);
    assert.equal(runFactsOf(file({ announced: { a: 'waits-turn' } }), 'a', {}).waits, false, 'a wait for a turn is no wait any more');
    assert.equal(runFactsOf(file({ announced: { a: 'archived' } }), 'a', {}).waits, false);
    assert.equal(runFactsOf(file(), 'a', {}).waits, false);
  });
});

// Class E (helper-conductor D-15): S2 and S3, which read the session mode, are gone with it; a declared end is read after the stage in flight, as the run of a lone coordinator reads it.
test('change-state AC-4 state: S1 to S8 each give their state', async (t) => {
  const F = (over = {}) => ({ inflight: null, declared: null, waits: false, ...over });
  const plan = planStage();
  const owner = approvalEnd();
  const standIn = { kind: 'none', change: 'x', stage: 'open', stageTitle: 'Open the change' };
  const reasonOf = (s) => (s.reason ? s.reason.code : null);
  await t.test('S1 a declared end: the declared end', () => {
    const blockedEnd = { state: 'blocked', why: 'ceiling', params: { stage: 'Plan readiness', attempt: 3 } };
    const s = stateOf(plan, F({ declared: blockedEnd }));
    assert.deepEqual([s.state, reasonOf(s), s.reason.text, s.stage], ['blocked', 'ceiling', 'the plan readiness reached its limit of failures in a row (3)', 'proposal']);
    const waits = stateOf(null, F({ declared: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: {} } }), { id: 'x' });
    assert.deepEqual([waits.state, reasonOf(waits), waits.reason.text, waits.stage], ['waiting-for-owner', 'waiting-pr-decision', 'a decision only you can take', null]);
    const named = stateOf(null, F({ declared: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { gate: 'merge' } } }), { id: 'x' });
    assert.equal(named.reason.text, 'your merge of its pull request', 'the declared gate wins');
    assert.equal(waits.title, '🙋 x', 'the id of the options is the title\'s when there is no action');
  });
  await t.test('S4 a stage waiting on GitHub in flight: waiting on GitHub, what from the action, the run, then the merge', () => {
    assert.deepEqual(stateOf(null, F({ inflight: { kind: 'wait', what: 'checks' } }), { id: 'x' }).reason, { code: 'checks', text: 'the checks of the pull request' });
    assert.equal(stateOf(silentEnd(), F({ inflight: { kind: 'agent', stage: 'delivery' } })).reason.code, 'silent', 'an action that waits on GitHub wins');
    assert.equal(stateOf(null, F({ inflight: { kind: 'wait' } }), { id: 'x' }).reason.code, 'merge');
    assert.equal(stateOf(plan, F({ inflight: { kind: 'wait', what: 'checks' } })).state, 'waiting-on-github', 'the in-flight wait wins over the action');
  });
  await t.test('S5 a stage in flight: running, the action\'s stage or the one in flight', () => {
    const own = stateOf(plan, F({ inflight: { kind: 'agent', stage: 'design' } }));
    assert.deepEqual([own.state, own.reason, own.stage, own.stageTitle], ['running', null, 'proposal', plan.stageTitle]);
    const none = stateOf(null, F({ inflight: { kind: 'agent', stage: 'design' } }), { id: 'x' });
    assert.deepEqual([none.state, none.reason, none.stage, none.stageTitle, none.stageIcon], ['running', null, 'design', 'design', '📝']);
    assert.equal(stateOf(owner, F({ inflight: { kind: 'agent', stage: 'design' } })).state, 'running', 'in flight wins over a wait for the owner');
  });
  await t.test('S6 a declared end outside a session per change: the declared end', () => {
    const s = stateOf(plan, F({ declared: { state: 'blocked', why: 'pr-problem', params: {} } }));
    assert.deepEqual([s.state, reasonOf(s), s.stage], ['blocked', 'pr-problem', 'proposal']);
  });
  await t.test('S7 a start that waits for a place, a stand-in or no action: running, ready', () => {
    assert.equal(reasonOf(stateOf(plan, F({ waits: true }))), 'ready');
    const stand = stateOf(standIn, F());
    assert.deepEqual([stand.state, reasonOf(stand), stand.stage, stand.stageIcon, stand.title], ['running', 'ready', 'open', '❓', '❓ x']);
    assert.equal(reasonOf(stateOf(null, F(), { id: 'x' })), 'ready');
  });
  await t.test('S8 otherwise: the action says', () => {
    assert.equal(stateOf(owner, F()).state, 'waiting-for-owner');
    const s = stateOf(plan, F());
    assert.deepEqual([s.state, s.reason], ['running', null]);
  });
  const C = (over = {}) => F({ conducted: true, claimed: false, hold: null, line: null, ...over });
  const line = (gate) => ({ gate, questions: [], request: null, summary: null, at: 't', shown: [], pushedAt: null });
  await t.test('S10 a conducted run, a line for the owner: waiting for the owner at its gate, over the loop\'s action', () => {
    const s = stateOf(plan, C({ line: line('approval') }));
    assert.deepEqual([s.state, reasonOf(s), s.reason.text, s.title], ['waiting-for-owner', 'approval', 'your approval of the plan', '🙋 📝 feat']);
    assert.equal(stateOf(null, C({ line: line('decision') }), { id: 'x' }).reason.text, 'a decision only you can take');
    assert.equal(reasonOf(stateOf(plan, C({ line: line('pr-decision') }))), 'pr-decision', 'a gate with no phrase of its own says the nearest one');
  });
  await t.test('S11 a conducted run, a live claim: running at the loop\'s stage, with no reason', () => {
    const s = stateOf(plan, C({ claimed: true }));
    assert.deepEqual([s.state, s.reason, s.stage, s.title], ['running', null, 'proposal', '📝 feat']);
    assert.equal(stateOf(owner, C({ claimed: true })).state, 'waiting-for-owner', 'an end the loop gives still says so');
  });
  await t.test('S12 a conducted run, no claim, no wait and no line: running, ready, with only the stage icon', () => {
    const s = stateOf(plan, C());
    assert.deepEqual([s.state, s.reason, s.stage, s.title], ['running', { code: 'ready', text: 'ready, waiting for someone to continue' }, 'proposal', '📝 feat']);
    const stand = stateOf(standIn, C());
    assert.deepEqual([stand.state, reasonOf(stand), stand.title], ['running', 'ready', '❓ x'], 'a start not yet open');
    assert.equal(reasonOf(stateOf(owner, C())), 'ready', 'a gate no line names yet waits for a tick');
    assert.equal(stateOf(silentEnd(), C()).state, 'waiting-on-github', 'any other end of the loop is its own state');
  });
  await t.test('S13 a conducted run, a hold for a place, the load or a dependency: running, held, with its words', () => {
    const held = (kind, params = {}) => ({ kind, at: 't', recheckAt: null, params });
    assert.deepEqual([stateOf(plan, C({ hold: held('place') })).reason.code, stateOf(plan, C({ hold: held('place') })).title], ['held-place', '⏳ feat']);
    assert.equal(stateOf(plan, C({ hold: held('load') })).reason.code, 'held-load');
    const after = stateOf(plan, C({ hold: held('after', { after: 'dep' }) }));
    assert.equal(after.reason.code, 'held-after');
    assert.match(after.reason.text, /dep/);
    assert.equal(stateOf(plan, C({ hold: held('github') })).reason.code, 'ready', 'any other hold leaves the loop\'s reading');
  });
  await t.test('outside a roadmap run the state is the action\'s, with no ready', () => {
    assert.deepEqual([stateOf(plan).state, stateOf(plan).reason], ['running', null]);
    assert.deepEqual([stateOf(null, null, { id: 'x' }).state, stateOf(null, null, { id: 'x' }).reason], ['running', null]);
  });
});

test('change-state AC-5 decide: the pull request that cannot be read is a wait on GitHub, GitHub did not answer', () => {
  const a = silentEnd('gh-error');
  assert.deepEqual(shape(a), ['end', 'waiting-on-github', 'waiting-github', 1]);
  assert.equal(a.params.what, 'silent');
  assert.equal(a.detail.error, 'HTTP 502');
  assert.equal(a.reply, says('waiting-github', { what: 'silent' }));
  assert.match(a.reply, /GitHub did not answer/);
  // The plan part reads the same end the same way.
  const plan = run({ rep: { end: endOf('blocked', 'proposal', 'gh-error', { error: 'HTTP 502' }) } });
  assert.deepEqual(shape(plan), ['end', 'waiting-on-github', 'waiting-github', 1]);
});

test('change-state AC-5 decide: checks that cannot be read are a wait on GitHub, GitHub did not answer', () => {
  const a = silentEnd('checks-unreadable');
  assert.deepEqual(shape(a), ['end', 'waiting-on-github', 'waiting-github', 1]);
  assert.equal(a.params.what, 'silent');
  assert.equal(a.detail.error, 'HTTP 502');
  assert.equal(a.reply, says('waiting-github', { what: 'silent' }));
});

test('change-state AC-5 decide: a ceiling and a closed pull request still block', () => {
  const ceiling = run({ rep: { end: endOf('blocked', 'delivery', 'ceiling-reached', { stage: 'review', attempt: 3, ceiling: 3 }) }, facts: { row: rowOf('implement', { phase: 1 }) } });
  assert.deepEqual(shape(ceiling), ['end', 'blocked', 'ceiling', 2]);
  const closed = run({ rep: { end: endOf('blocked', 'delivery', 'pr-closed', { number: 12 }) }, facts: { row: rowOf('implement', { phase: 1 }) } });
  assert.deepEqual(shape(closed), ['end', 'blocked', 'pr-closed', 2]);
});

test('change-state AC-5 githubSilent: true only for the two GitHub ends of the stage checker', async (t) => {
  const cases = [
    ['gh-error', endOf('blocked', 'delivery', 'gh-error', { error: 'x' }), true],
    ['checks-unreadable', endOf('blocked', 'delivery', 'checks-unreadable', { error: 'x' }), true],
    ['pr-closed', endOf('blocked', 'delivery', 'pr-closed', { number: 1 }), false],
    ['ceiling-reached', endOf('blocked', 'delivery', 'ceiling-reached', {}), false],
    ['a waiting end with the same code', endOf('waiting-on-github', 'delivery', 'gh-error', {}), false],
    ['null', null, false],
  ];
  for (const [label, end, wanted] of cases) await t.test(label, () => assert.equal(githubSilent(end), wanted));
});

test('change-state AC-5 where: whereOf says waiting on GitHub when GitHub did not answer', () => {
  const { wt, gh, env } = deliveredChange();
  const found = { root: wt, branch: 'feat' };
  assert.equal(changeLoopModule.whereOf(found, 'feat', { lang: 'en', env }), 'waiting on GitHub', 'the checks are pending');
  gh.set('pr-view', { exit: 1, stderr: 'HTTP 502: bad gateway\n' });
  assert.equal(changeLoopModule.whereOf(found, 'feat', { lang: 'en', env }), 'waiting on GitHub', 'GitHub did not answer');
});

const silentAction = () => silentEnd('gh-error');

test('change-state AC-5 wait: a silent wait counts as a failed read and three end blocked quoting the error', async () => {
  const silent = silentAction();
  assert.equal(silent.end.state, 'waiting-on-github', 'the fixture is a wait');
  const out = await waited([WAIT, silent, silent, silent]);
  assert.deepEqual([out.action.kind, out.action.end, out.action.change], ['end', { state: 'blocked', why: 'github-unreadable' }, 'feat']);
  assert.equal(out.action.reply, render('en', 'blocked', { id: 'feat', why: 'github-unreadable', error: 'HTTP 502' }));
  assert.equal(out.polls, 4, 'it stopped at the third failed read in a row');
  const kept = await waited([WAIT, silent, silent, WAIT, silent, silent, build(rowOf('enable-auto-merge', { number: 12 }))]);
  assert.equal(kept.action.step, 'enable-auto-merge', 'two in a row, then an answer, keeps waiting');
});

test('change-state AC-5 wait: a first decision that is silent waits, and GitHub answering ends the wait with the new decision', async () => {
  const silent = silentAction();
  assert.equal(silent.end.state, 'waiting-on-github', 'the fixture is a wait');
  const answered = await waited([silent, WAIT]);
  assert.deepEqual(answered.action, WAIT);
  assert.equal(answered.polls, 2);
  const changed = build(rowOf('enable-auto-merge', { number: 12 }));
  const later = await waited([silent, silent, changed]);
  assert.deepEqual(later.action, changed);
  assert.equal(later.polls, 3);
});

test('change-state AC-5 wait: the blocked form project-loop gives still counts as a failed read', async () => {
  const unreadable = {
    version: 1, change: 'feat', script: 'devkit', root: '/w/feat', branch: 'feat', filesLanguage: 'en', kind: 'end', stage: 'delivery', stageTitle: 'Delivery', role: null, skills: [],
    end: { state: 'blocked', why: 'github-unreadable' }, params: { id: 'feat', why: 'github-unreadable', error: 'HTTP 502' },
    reply: render('en', 'blocked', { id: 'feat', why: 'github-unreadable', error: 'HTTP 502' }),
  };
  const out = await waited([WAIT, unreadable, unreadable, unreadable]);
  assert.deepEqual(out.action.end, { state: 'blocked', why: 'github-unreadable' });
  assert.equal(out.polls, 4);
});

test('change-state AC-7 title: a running change is its stage icon and its id', () => {
  assert.equal(stateOf(planStage()).title, '📝 feat');
  assert.equal(stateOf(build(rowOf('enable-auto-merge', { number: 12 }))).title, '🚀 feat');
  assert.equal(stateOf({ kind: 'agent', change: 'feat', stage: 'nope' }).title, null, 'no stage icon, no title');
});

test('change-state AC-7 title: waiting for the owner is 🙋, a space, the stage icon and the id', () => {
  assert.equal(stateOf(grillOf()).title, '🙋 ❓ feat');
  assert.equal(stateOf(approvalEnd()).title, '🙋 📝 feat');
  assert.equal(titleOf('📝', 'a', '🙋'), '🙋 📝 a', 'the third argument is the state icon');
  assert.equal(titleOf('📝', 'a'), '📝 a', 'the two-argument form is unchanged');
});

test('change-state AC-7 title: waiting on GitHub is ⏳ and the stage icon', () => {
  assert.equal(stateOf(build(rowOf('wait-checks', { pending: ['build'] }))).title, '⏳ 🚀 feat');
  assert.equal(stateOf(silentEnd()).title, '⏳ 🚀 feat');
});

test('change-state AC-7 title: blocked is ⛔ and the stage icon, or ⛔ alone with no stage', () => {
  const atCode = run({ rep: { end: endOf('blocked', 'implementation', 'ceiling-reached', { stage: 'implementation', attempt: 3, ceiling: 3 }) } });
  assert.equal(stateOf(atCode).title, '⛔ 🛠️ feat');
  const previous = run({ report: { ...reportOf(FLOWS.devkit, {}), script: 'previous', stages: [], previous: { finishedBy: 'ship-change' } } });
  assert.equal(stateOf(previous).title, '⛔ feat');
});

test('change-state AC-7 title: archived is 📦 and the id alone', () => {
  const archived = run({ report: { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] } });
  assert.equal(stateOf(archived).title, '📦 feat');
  assert.deepEqual(STATE_ICON, { 'waiting-for-owner': '🙋', 'waiting-on-github': '⏳', blocked: '⛔', archived: '📦' });
});

test('change-state AC-7 title: every form of a 70-character id is cut to 59 code points', async (t) => {
  const ctx = { id: 'x'.repeat(70) };
  const forms = {
    running: [planStage({ ctx }), '📝 xxx'],
    owner: [grillOf({ ctx }), '🙋 ❓ xxx'],
    github: [run({ ctx, rep: buildRep(), facts: { row: rowOf('wait-checks', { pending: ['build'] }) } }), '⏳ 🚀 xxx'],
    blocked: [ceilingEnd({ ctx }), '⛔ 📝 xxx'],
    archived: [run({ ctx, report: { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] } }), '📦 xxx'],
  };
  for (const [label, [action, prefix]] of Object.entries(forms)) {
    await t.test(label, () => {
      assert.equal(action.change, ctx.id);
      const title = stateOf(action).title;
      assert.ok(title.startsWith(prefix), `${label}: ${title}`);
      assert.equal([...title].length, 59, label);
    });
  }
});

test('change-state AC-7 next: every action carries its state and its sessionTitle is the session\'s own title', () => {
  const read = (root, extra = [], env = cleanEnv, opts = {}) => parsed(next(root, extra, env, opts)).action;
  const archivedRoot = gitRepo({ config: 'schema: devkit\n', changes: { 'archive/2026-11-19-feat': { '.openspec.yaml': 'schema: devkit\n' } } });
  const none = () => ({ status: 1, stdout: '', stderr: '' });
  const M = changeLoopModule.thisMachine();
  const cases = [
    ['the grill', read(planChange({ have: [] })), 'waiting-for-owner', '🙋 ❓ feat', fitTitle(`🙋 ${M} · request · feat`)],
    ['a plan stage', read(planChange({ have: ['requirements'] })), 'running', '📝 feat', fitTitle(`🏃 ${M} · plan · feat`)],
    ['the approval', read(planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'] })), 'waiting-for-owner', '🙋 📝 feat', fitTitle(`🙋 ${M} · plan · feat`)],
    ['the previous script', read(planChange({ have: ['requirements', 'proposal'], headerless: true })), 'blocked', '⛔ feat', fitTitle(`🙋 ${M} · feat`)],
    ['archived', read(archivedRoot, [], cleanEnv, { openspec: none, gh: none }), 'archived', '📦 feat', fitTitle(`🏁 ${M} · archiving · feat`)],
  ];
  for (const [label, action, state, title, session] of cases) {
    assert.equal(action.state.state, state, `${label}: the state`);
    assert.equal(action.state.title, title, `${label}: the title`);
    assert.equal(action.sessionTitle, session, `${label}: the session's title`);
    assert.equal(action.icon, changeLoopModule.stageIcon(action), `${label}: the icon stays`);
  }
});

// ---------------------------------------------------------------- session-titles: the title a session is given (design D-1 to D-5)

// The helpers are read through the namespace import, never a named one: a missing export fails its test, not the file.
const titleAt = (over = {}) => changeLoopModule.sessionTitleOf({
  mark: changeLoopModule.TITLE_MARK.working, machine: 'box-a', stage: 'proposal', id: 'feat', lang: 'en', ...over,
});
const nextSessionTitle = (root) => parsed(next(root)).action.sessionTitle;
// The plan-stage fixture, its change claimed by the `.openspec.yaml` lines `claim`.
const claimedPlan = (claim) => {
  const root = planChange({ have: ['requirements'] });
  put(root, { 'openspec/changes/feat/.openspec.yaml': `schema: devkit\n${claim}` });
  commitAll(root, 'claim');
  return root;
};

test('session-titles T1 AC-1 title: the mark, the machine, the stage word and the id, joined by a middle dot, in both languages', () => {
  assert.equal(titleAt(), '🏃 box-a · plan · feat');
  assert.equal(titleAt({ lang: 'pt-BR' }), '🏃 box-a · plano · feat');
  assert.equal(titleAt(), ['🏃 box-a', 'plan', 'feat'].join(' · '));
});

test('session-titles T2 AC-1 stage words: every stage of both scripts has its word in each language, a stage of no group has none', () => {
  const WORD_OF = {
    open: 'request', requirements: 'request',
    mockup: 'plan', decisions: 'plan', proposal: 'plan', specs: 'plan', design: 'plan', tasks: 'plan', readiness: 'plan', approval: 'plan',
    implementation: 'build', 'unit-tests': 'tests', 'e2e-tests': 'tests', evidence: 'tests', review: 'review', delivery: 'delivery', retro: 'archiving',
  };
  const TEXT = {
    en: { request: 'request', plan: 'plan', build: 'build', tests: 'tests', review: 'review', delivery: 'delivery', archiving: 'archiving' },
    'pt-BR': { request: 'pedido', plan: 'plano', build: 'implementação', tests: 'testes', review: 'revisão', delivery: 'entrega', archiving: 'arquivando' },
  };
  const ids = [...new Set([...FLOWS.devkit.stages, ...FLOWS['devkit-lite'].stages].map((s) => s.id))];
  assert.deepEqual([...ids].sort(), Object.keys(WORD_OF).sort(), 'the table covers every stage of both scripts');
  for (const stage of ids) {
    assert.equal(changeLoopModule.stageWordOf(stage), WORD_OF[stage], stage);
    for (const lang of ['en', 'pt-BR']) {
      const word = TEXT[lang][WORD_OF[stage]];
      assert.equal(render(lang, `title-stage.${WORD_OF[stage]}`), word, `${stage} ${lang}`);
      assert.equal(titleAt({ stage, lang }), `🏃 box-a · ${word} · feat`, `${stage} ${lang}`);
    }
  }
  for (const stage of ['nope', null, 'business']) {
    assert.equal(changeLoopModule.stageWordOf(stage), null, String(stage));
    assert.equal(titleAt({ stage }), '🏃 box-a · feat', String(stage));
  }
});

test('session-titles T3 AC-2 mark: each state of a change has its mark', () => {
  const rows = [
    ['done', 'archived', [null]],
    ['train', 'waiting-for-owner', ['waiting-train']],
    ['train', 'waiting-on-github', ['train']],
    ['waiting', 'running', ['held-place', 'held-load', 'held-after', 'ready']],
    ['waiting', 'blocked', ['no-place']],
    ['person', 'waiting-for-owner', ['grill', 'waiting-approval', 'waiting-budget', 'waiting-pause', 'waiting-merge', 'waiting-draft']],
    ['person', 'blocked', ['tests-red', 'held']],
    ['done', 'running', [null], { merged: true }],
    ['working', 'running', [null]],
    ['working', 'waiting-on-github', ['checks', 'merge', 'silent']],
  ];
  for (const [mark, state, codes, opts] of rows) {
    for (const code of codes) {
      const given = { state, reason: code === null ? null : { code } };
      assert.equal(changeLoopModule.titleMarkOf(given, opts), mark, `${state} ${code}`);
    }
  }
});

test('session-titles T4 AC-2 mark: the first row that matches wins', () => {
  const of = (state, code, merged) => changeLoopModule.titleMarkOf({ state, reason: code === null ? null : { code } }, { merged });
  assert.equal(of('blocked', 'tests-red', true), 'person');
  assert.equal(of('waiting-for-owner', 'waiting-train', true), 'train');
  assert.equal(of('archived', null, false), 'done');
  assert.equal(of('running', 'held-place', true), 'waiting');
});

test('session-titles T5 AC-2 title: the pull request number follows the stage on the train marks only', () => {
  const titled = (action, number) => changeLoopModule.changeSessionTitle({ ...action, state: stateOf(action) }, { machine: 'box-a', number }, 'en');
  const boarded = build(rowOf('boarded', { number: 12 }));
  assert.equal(titled(boarded, 12), '🚂 box-a · delivery #12 · feat');
  assert.equal(titled(build(rowOf('on-train', { number: 12 })), 12), '🚂 box-a · delivery #12 · feat');
  assert.equal(titled(boarded, null), '🚂 box-a · delivery · feat');
  assert.equal(titled(build(rowOf('enable-auto-merge', { number: 12 })), 12), '🏃 box-a · delivery · feat');
});

test('session-titles T6 AC-2 title: a merged or archived change is 🏁', () => {
  const titled = (action, opts = {}) => changeLoopModule.changeSessionTitle({ ...action, state: stateOf(action) }, { machine: 'box-a', ...opts }, 'en');
  assert.equal(titled(build(rowOf('retro'))), '🏁 box-a · archiving · feat');
  assert.equal(titled(build(rowOf('tag-release'))), '🏁 box-a · delivery · feat');
  assert.equal(titled(build(rowOf('enable-auto-merge', { number: 12 })), { archiving: true }), '🏁 box-a · delivery · feat');
  const archived = run({ report: { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] } });
  assert.equal(titled(archived), '🏁 box-a · archiving · feat');
});

test('session-titles T7 AC-3 title: the task key is written once and the id loses its prefix', () => {
  const keyed = titleAt({ key: 'PROJ-482', id: 'proj-482-add-login' });
  assert.equal(keyed, '🏃 box-a · plan · PROJ-482 · add-login');
  assert.equal(keyed.split('PROJ-482').length, 2, 'the key once');
  assert.equal(keyed.includes('proj-482'), false, 'never the prefix');
  assert.equal(titleAt({ key: 'MY_APP-7', id: 'my-app-7-fix' }), '🏃 box-a · plan · MY_APP-7 · fix');
  assert.equal(titleAt({ key: 'PROJ-482', id: 'proj-482' }), '🏃 box-a · plan · PROJ-482');
  assert.equal(titleAt({ key: 'PROJ-482', id: 'other-name' }), '🏃 box-a · plan · PROJ-482 · other-name');
});

test('session-titles T8 AC-4 title: at most 59 code points, the end cut and no separator left at it', () => {
  const before = '🏃 box-a · plan · ';
  const long = 'x'.repeat(70);
  const cut = titleAt({ id: long });
  assert.equal([...cut].length, 59);
  assert.ok(cut.startsWith(`${before}x`), cut);
  const room = 59 - [...before].length;
  assert.equal(titleAt({ id: 'x'.repeat(room) }), `${before}${'x'.repeat(room)}`, 'exactly 59 is not cut');
  assert.equal(titleAt({ id: 'x'.repeat(room + 1) }), `${before}${'x'.repeat(room)}`, '60 is cut to 59');
  const full = titleAt({ mark: changeLoopModule.TITLE_MARK.train, stage: 'delivery', number: 12, key: 'PROJ-482', id: `proj-482-${long}` });
  assert.equal([...full].length, 59);
  assert.ok(full.startsWith('🚂 box-a · delivery #12 · PROJ-482 · x'), full);
  assert.equal(titleAt({ machine: 'm'.repeat(50) }), `🏃 ${'m'.repeat(50)} · plan`);
  // 54 characters put the cut right after the separator that follows the machine.
  assert.equal(titleAt({ machine: 'm'.repeat(54) }), `🏃 ${'m'.repeat(54)}`);
});

test('session-titles T9 AC-2 title: a mark replaces the first one, and no title gives none', () => {
  assert.equal(changeLoopModule.withMark('🏃 box-a · build · feat', '💤'), '💤 box-a · build · feat');
  for (const none of [undefined, '', 3]) assert.equal(changeLoopModule.withMark(none, '💤'), null, String(none));
});

test('session-titles T10 AC-1 next: the session\'s title beside the state\'s title, which keeps its form', () => {
  const read = (root, opts = {}) => parsed(next(root, [], cleanEnv, opts)).action;
  const archivedRoot = gitRepo({ config: 'schema: devkit\n', changes: { 'archive/2026-11-19-feat': { '.openspec.yaml': 'schema: devkit\n' } } });
  const none = () => ({ status: 1, stdout: '', stderr: '' });
  const M = changeLoopModule.thisMachine();
  const cases = [
    ['the grill', read(planChange({ have: [] })), fitTitle(`🙋 ${M} · request · feat`), '🙋 ❓ feat'],
    ['a plan stage', read(planChange({ have: ['requirements'] })), fitTitle(`🏃 ${M} · plan · feat`), '📝 feat'],
    ['the approval', read(planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'] })), fitTitle(`🙋 ${M} · plan · feat`), '🙋 📝 feat'],
    ['the previous script', read(planChange({ have: ['requirements', 'proposal'], headerless: true })), fitTitle(`🙋 ${M} · feat`), '⛔ feat'],
    ['archived', read(archivedRoot, { openspec: none, gh: none }), fitTitle(`🏁 ${M} · archiving · feat`), '📦 feat'],
  ];
  for (const [label, action, session, state] of cases) {
    assert.equal(action.sessionTitle, session, `${label}: the session's title`);
    assert.equal(action.state.title, state, `${label}: the state's title`);
  }
});

test('session-titles T11 AC-1 next: the stage word is in the call\'s language', () => {
  const root = planChange({ have: ['requirements'] });
  const r = main(['next', '--change', 'feat', '--lang', 'pt-BR'], { cwd: root, env: cleanEnv });
  assert.equal(parsed(r).action.sessionTitle, fitTitle(`🏃 ${changeLoopModule.thisMachine()} · plano · feat`));
});

test('session-titles T12 AC-5 next: the machine is the one the claim names, else this one', () => {
  assert.equal(nextSessionTitle(claimedPlan('x-devkit-machine: box-a\n')), '🏃 box-a · plan · feat', 'claimed');
  assert.equal(nextSessionTitle(claimedPlan('x-devkit-machine: box-b\nx-devkit-places: 1\n')), '🏃 box-b · plan · feat', 'placed on another machine');
  assert.equal(nextSessionTitle(claimedPlan('x-devkit-machine: "bad name!"\n')), fitTitle(`🏃 ${changeLoopModule.thisMachine()} · plan · feat`), 'an unreadable claim');
});

test('session-titles T14 AC-3 next: a change opened from a task shows its key and the id less the prefix', () => {
  const id = 'proj-482-add-login';
  const root = gitRepo({ config: 'schema: devkit\n' });
  const c0 = git(root, 'rev-parse', 'HEAD');
  put(root, {
    [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit\n',
    [`openspec/changes/${id}/requirements.md`]: `${head('requirements', c0)}# Requirements\n\n## Request\n\nJira: PROJ-482 https://example.atlassian.net/browse/PROJ-482\n`,
  });
  commitAll(root, 'change files');
  const r = main(['next', '--change', id, '--lang', 'en'], { cwd: root, env: cleanEnv });
  assert.equal(parsed(r).action.sessionTitle, fitTitle(`🏃 ${changeLoopModule.thisMachine()} · plan · PROJ-482 · add-login`));
});

test('session-titles T31 AC-2 next: a change on its archive branch is 🏁 before its retro and its release tag', () => {
  const c = taskDelivery();
  const read = () => parsed(next(c.t.main, [], c.env)).action;
  assert.equal(read().sessionTitle.startsWith('🏁'), false, 'on its own branch');
  git(c.wt, 'branch', '-m', 'chore/archive-feat');
  const action = read();
  // Only the archive branch can give 🏁 here.
  assert.notEqual(action.state.stage, 'retro');
  assert.notEqual(action.step, 'tag-release');
  assert.notEqual(action.state.state, 'archived');
  assert.ok(action.sessionTitle.startsWith('🏁 '), action.sessionTitle);
  assert.ok(action.sessionTitle.endsWith(' · PROJ-482 · feat'), action.sessionTitle);
});

// ---------------------------------------------------------------- change-state: phase 2, the state command (design D-3, D-9)

const noMarker = /devkit-(run|end):/;

test('change-state AC-1 command: one change prints its state, reason, stage and title in the person\'s language', () => {
  const root = approvedChange();
  const r = stateCmd(root, ['--change', 'feat']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  // The stage results the command prints: flow-check's own stages for the listed ids, in D-1's ten keys (change-state-stage-results).
  const STAGE_IDS = ['open', 'requirements', 'proposal', 'specs', 'design', 'tasks', 'readiness', 'approval', 'implementation', 'evidence', 'review', 'delivery', 'retro'];
  const flowRun = flowCheck(['feat', '--json', '--lang', 'en'], { cwd: root, env: cleanEnv });
  assert.equal(flowRun.code, 1, flowRun.stdout + flowRun.stderr); // waiting for the owner's approval
  const projection = JSON.parse(flowRun.stdout).stages.filter((s) => STAGE_IDS.includes(s.id)).map((s) => ({
    id: s.id, title: s.titleText, file: s.file, state: s.state, result: s.result, attempt: s.attempt, role: s.role, skills: s.skills, reasonCode: s.reasonCode, reason: s.reasonText,
  }));
  assert.equal(projection.length, STAGE_IDS.length);
  assert.equal(r.stdout, `${JSON.stringify({ version: 1, changes: [{
    change: 'feat', state: 'waiting-for-owner', reason: { code: 'waiting-approval', text: 'your approval of the plan' },
    stage: 'approval', stageTitle: 'Owner\'s approval', phase: null, stageIcon: '📝', stateIcon: '🙋', title: '🙋 📝 feat', since: null,
    script: 'devkit', root: realpathSync(root), branch: 'main',
    stages: STAGE_IDS,
    stageResults: projection,
  }] }, null, 2)}\n`);
  const pt = entryOf(stateCmd(root, ['--change', 'feat'], cleanEnv, {}) && main(['state', '--change', 'feat', '--lang', 'pt-BR'], { cwd: root, env: cleanEnv }));
  assert.deepEqual([pt.state, pt.reason.code, pt.stage, pt.stateIcon, pt.title], ['waiting-for-owner', 'waiting-approval', 'approval', '🙋', '🙋 📝 feat']);
  assert.equal(pt.reason.text, render('pt-BR', 'gate.approval'));
  assert.equal(pt.stageTitle, stageOf(FLOWS.devkit, 'approval').title['pt-BR']);
  assert.notEqual(pt.reason.text, 'your approval of the plan');
});

test('change-state AC-1 command: the output holds no run marker', () => {
  const blocked = planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'], results: { readiness: 'failed' }, attempts: { readiness: 3 } });
  const waiting = approvedChange();
  for (const [label, root, state] of [['blocked', blocked, 'blocked'], ['waiting', waiting, 'waiting-for-owner']]) {
    const r = stateCmd(root, ['--change', 'feat']);
    assert.equal(entryOf(r).state, state, label);
    assert.doesNotMatch(r.stdout, noMarker, label);
    assert.doesNotMatch(r.stderr, noMarker, label);
    assert.doesNotMatch(stateCmd(root).stdout, noMarker, `${label}, every change`);
  }
});

test('change-state AC-1 command: nothing is written', () => {
  const root = withRoadmap(approvedChange(), 'feat');
  const snapshot = (cwd) => ({ status: git(cwd, 'status', '--porcelain'), worktrees: git(cwd, 'worktree', 'list'), run: existsSync(changeLoopModule.runFilePath(cwd)) ? readFileSync(changeLoopModule.runFilePath(cwd), 'utf8') : null });
  assert.equal(snapshot(root).run, null, 'the fixture has no run file');
  const before = snapshot(root);
  entriesOfRun(stateCmd(root));
  entriesOfRun(stateCmd(root, ['--change', 'feat']));
  assert.deepEqual(snapshot(root), before, 'no run file is created');
  writeRunFile(root, { task: TASK_REC, declared: { feat: { state: 'blocked', why: 'tests-red', params: { phase: 1 } } } });
  const withRun = snapshot(root);
  assert.ok(withRun.run.includes('tests-red'));
  entriesOfRun(stateCmd(root));
  assert.deepEqual(snapshot(root), withRun, 'the run file, the tree and the worktrees are the same');
});

test('change-state AC-1 command: an unknown change exits 3 with the plain reply', () => {
  const root = approvedChange();
  const r = stateCmd(root, ['--change', 'nope']);
  assert.equal(r.code, 3);
  const out = JSON.parse(r.stdout);
  assert.equal(out.reply, render('en', 'request-unreadable'));
  assert.match(out.error, /no change named nope/);
  assert.equal(out.changes, undefined, 'no state is printed');
  assert.doesNotMatch(out.reply, /nope/);
});

test('change-state AC-1 command: an unknown option and a stray word exit 3 with the plain reply', () => {
  const root = approvedChange();
  const cases = [[['--bogus'], /unknown option --bogus/], [['--change', 'feat', '--bogus', 'x'], /unknown option --bogus/], [['feat'], /\bstate\b/], [['--change', 'feat', 'extra'], /\bstate\b/]];
  for (const [extra, error] of cases) {
    const r = stateCmd(root, extra);
    assert.equal(r.code, 3, extra.join(' '));
    const out = JSON.parse(r.stdout);
    assert.equal(out.reply, render('en', 'request-unreadable'), extra.join(' '));
    assert.match(out.error, error, extra.join(' '));
    assert.equal(out.changes, undefined, extra.join(' '));
  }
});

// ---------------------------------------------------------------- change-state AC-2: every change in play

// Class E (helper-conductor D-15): the run file lists a start, a stage in flight and a declared end; a wait for the owner's next message is no listing any more (f is left out).
test('change-state AC-2 command: every open change and every change the run file lists, each once, in id order', () => {
  const t = roundRepo({ roadmap: roadmapOfIds('a', 'b', 'c', 'd', 'e', 'f'), config: 'schema: devkit\n', changes: { b: OPEN, a: OPEN } });
  const wt = t.addWt('c');
  put(wt, { 'openspec/changes/c/.openspec.yaml': 'schema: devkit\n' });
  writeRunFile(t.main, {
    starting: ['d'], declared: { e: { state: 'blocked', why: 'cannot-open', params: { error: 'x' } } }, announced: { f: 'waits-turn' },
    inflight: { d: { kind: 'agent', stage: 'open', at: '2026-11-21T10:00:00.000Z' } },
  });
  const list = entriesOfRun(stateCmd(t.main, [], cleanEnv, { gh: noGh }));
  assert.deepEqual(list.map((e) => e.change), ['a', 'b', 'c', 'd', 'e']);
  const byId = Object.fromEntries(list.map((e) => [e.change, e]));
  assert.equal(byId.c.root, wt, 'c is read in its own worktree');
  assert.deepEqual([byId.e.state, byId.e.reason.code], ['blocked', 'cannot-open']);
  for (const id of ['d']) assert.deepEqual([byId[id].state, byId[id].script, byId[id].root, byId[id].branch], ['running', null, null, null], id);
});

test('change-state AC-2 command: a slice, a change archived on the default branch and one the run file announced archived are not listed', () => {
  const t = roundRepo({
    roadmap: roadmapOfIds('a'), config: 'schema: devkit\n',
    changes: { a: OPEN, slice: { '.openspec.yaml': 'schema: devkit-project\n' }, 'archive/2026-11-19-done': { '.openspec.yaml': 'schema: devkit\n' } },
  });
  writeRunFile(t.main, { announced: { gone: 'archived' } });
  const list = entriesOfRun(stateCmd(t.main, [], cleanEnv, { gh: noGh }));
  assert.deepEqual(list.map((e) => e.change), ['a']);
});

test('change-state AC-2 command: nothing in play prints an empty list', () => {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const r = stateCmd(root, [], cleanEnv, { gh: noGh });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { version: 1, changes: [] });
  assert.equal(existsSync(changeLoopModule.runFilePath(root)), false);
});
