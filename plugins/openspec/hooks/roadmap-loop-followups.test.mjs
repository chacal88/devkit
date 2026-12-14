// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs
// roadmap-coordinator, part 2 of 3 (suite-speed D-11; the others are roadmap-loop.test.mjs and roadmap-loop-upfront.test.mjs): the skill and the setting, the documents (phase 5), the followups, the roadmap on CompozyOS and the first half of the upfront sessions. What the three parts share is in roadmap-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, realpathSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { join, dirname } from 'node:path';
import {
  gitRepo, put, commitAll, git, readCounter, fakeCompozy, cleanEnvLoop as cleanEnv, agentAct, grillAct, endAct, ownerAct, world, OFFLINE, FLAGS,
  roadmapText, projectWith, cmd, doRun, doNext, doStatus, jsonOf, runFileOf, stateOf, putRun, events, addOpen,
} from './test-fixtures.mjs';
import * as guardModule from './guard.mjs';
import { planDigest } from './deliver-check.mjs';
import { nextAction, render, MESSAGES, HOOKS_DIR } from './change-loop.mjs';
import * as changeLoopModule from './change-loop.mjs';
import * as loopModule from './roadmap-loop.mjs';
import { limitOf, gateOf, decideRoadmap, boardOf } from './roadmap-loop.mjs';
import { gatesOf, concurrencyOf } from './run-file.mjs';
import {
  HERE, sessionAct, githubAct, blockedAct, archivedAct, FLYING, say, changesOf, LOOP_FILE, picture, lkSandbox,
  lkRun, lkAgentInput, BRIEF, PLANNER_TYPE, UP_TO_READINESS, lkProject,
  withTmp, stopOf, lkHook, lkEdit, lkBash, skillMd, sectionOf, deadPid,
  lockFileOf, AT, upGitEnv, sd, implAct,
  upChange, approve, upBase, gateLine, upPushed, PUSH_OPTS, conductedRun, helperNextOf, PLAN_FILES,
} from './roadmap-loop-fixtures.mjs';
import { fakeGitFile, realGit, spawnNode } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- the skill and the setting (design D-13, D-6)
const SK_LANG = '--lang ${user_config.language}';
const SK_LIMIT = '--load-limit ${user_config.load_limit}';
const SK_MACHINES = "--machines '${user_config.machines}'";

test('roadmap-loop skill: every roadmap-loop command carries the person\'s language and the load limit', () => {
  const md = skillMd();
  // helper-conductor (class E): the typed command's verbs replace the coordinator's `wait` and `hold`; the drive's own calls name `<pack>` and carry the settings of the message's call.
  const calls = md.slice(0, md.indexOf('\n## Never')).split('\n').filter((l) => /roadmap-loop\.mjs (run|next|status|draft|reply|owner-watch|owner-waits|answered)\b/.test(l));
  for (const sub of ['run', 'next', 'status', 'draft', 'reply', 'owner-watch', 'owner-waits', 'answered']) assert.ok(calls.some((l) => l.includes(`roadmap-loop.mjs ${sub}`)), `the body runs ${sub}`);
  for (const l of calls) {
    assert.ok(l.includes(SK_LANG), `--lang on: ${l}`);
    assert.ok(l.includes(SK_LIMIT), `--load-limit on: ${l}`);
  }
  assert.doesNotMatch(md, /--lang (pt-BR|en)\b/);
  assert.doesNotMatch(md, /--load-limit \d/, 'the limit is the setting, never a number');
  const lines = md.split('\n');
  const run = lines.findIndex((l) => l.includes('roadmap-loop.mjs run') && !l.includes('--recorded')); // `run --recorded` (roadmap-run-preopens-sessions D-2) writes nothing and takes no session
  assert.ok(lines[run].includes('--session ${CLAUDE_SESSION_ID}'), 'run carries the session id');
  assert.ok(lines[run].endsWith("<<'DEVKIT_ARGS'"), 'run reads the word through a quoted heredoc');
  assert.equal(lines[run + 1], '$ARGUMENTS');
  assert.equal(lines[run + 2], 'DEVKIT_ARGS');
  assert.doesNotMatch(md, /<<\s*[A-Z_]+\b(?!')/, 'no unquoted heredoc');
});

test('roadmap-loop skill: the frontmatter and the start modes name the roadmap and the status', () => {
  const md = skillMd();
  const fm = md.split('---')[1];
  assert.match(fm, /^argument-hint: "change \[<request> \| <change-id> \| <Jira key or link>\] \| roadmap \[<name>\] \[round <k>\] \[<n> \| stop\] \| status \| setup \| train \| project \[<name>\]"$/m); // project-setup T-29: setup right after status
  const desc = /^description: (.*)$/m.exec(fm)[1];
  assert.match(desc, /\/devkit roadmap \[<name>\] \[round <k>\] \[<n>\] runs a roadmap's ready changes, several at once, and \/devkit status shows where everything is/);
  assert.match(desc, /Use when the owner types \/devkit.*\/devkit roadmap.*\/devkit status/);
  const start = sectionOf(md, '## Start', '## A new change');
  assert.match(start, /- `roadmap`: the Roadmap section/);
  assert.match(start, /- `status`: the Status section/);
});

test('roadmap-loop setting: the load_limit user setting', () => {
  const plugin = JSON.parse(readFileSync(join(HERE, '..', '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.deepEqual(Object.keys(plugin.userConfig), ['language', 'load_limit', 'machines', 'test_gates', 'test_concurrency']); // the two test caps of helper-conductor D-25 (class E)
  const { load_limit: limit, language } = plugin.userConfig;
  assert.deepEqual(language, { type: 'string', title: 'Language', description: 'Language of the /devkit replies and of the stage readout: pt-BR or en', default: 'pt-BR' });
  assert.equal(limit.type, 'string');
  assert.equal(limit.default, '80');
  assert.ok(typeof limit.title === 'string' && limit.title.length > 0, 'a title');
  assert.match(limit.description, /whole number/);
  assert.equal(limitOf(limit.default), 80, 'the default reads as the default limit');
  assert.deepEqual(plugin.userConfig.machines, {
    type: 'string', title: 'Machines',
    description: 'Other machines /devkit status asks, as a JSON list: [{"host": "<the app\'s SSH connection name>", "folder": "<the repository folder there>", "places": <how many changes may implement there at once>}]. The list places no change: /devkit status lists what is open on each, and the checkout verb reaches a change claimed on one. Empty lists none',
    default: '[]',
  });
  assert.deepEqual(loopModule.parseMachines(plugin.userConfig.machines.default), { machines: [] }, 'the default reads as unset');
  const { test_gates: gates, test_concurrency: concurrency } = plugin.userConfig;
  for (const [setting, fallback, read] of [[gates, '2', gatesOf], [concurrency, '4', concurrencyOf]]) {
    assert.equal(setting.type, 'string');
    assert.equal(setting.default, fallback);
    assert.ok(typeof setting.title === 'string' && setting.title.length > 0, 'a title');
    assert.match(setting.description, /whole number/);
    assert.equal(read(setting.default), Number(fallback), 'the default reads as the default cap');
  }
  const used = new Set([...skillMd().matchAll(/\$\{user_config\.(\w+)\}/g)].map((m) => m[1]));
  for (const key of used) assert.ok(key in plugin.userConfig, `the skill uses ${key}, which the plugin declares`);
  assert.ok(used.has('load_limit'));
});


test('roadmap-loop skill: every hand-off of a roadmap run starts with the change\'s brief line, and an unfilled setting is used silently', () => {
  const roadmap = sectionOf(skillMd(), '## Roadmap', '## Status');
  assert.match(roadmap, /every hand-off, the reviewers and verifiers of a review round included, starts with the line of the change's brief that names the change and its script \(`Change <id> \(<script> script\), stage \.\.\.`\)/);
  assert.match(roadmap, /a setting that arrives unfilled is used at its default without a word to the owner/);
});

// ---------------------------------------------------------------- the documents (phase 5: design D-14, D-15, D-16)

// Invariant (AC-16): the design, ADR 0013, the two Notes, the config, the flow page, the role document and both READMEs
// say what the roadmap coordinator is. Layer: the documents. Suite: this file.
test('roadmap-loop docs: the documents follow', () => {
  const REPO = join(HERE, '..', '..', '..');
  const read = (...p) => readFileSync(join(REPO, ...p), 'utf8');
  const part = (md, from, to) => { const a = md.indexOf(from); assert.ok(a >= 0, from); const b = md.indexOf(to, a + from.length); return md.slice(a, b < 0 ? md.length : b); };
  const design = read('docs', 'coordination-design.md');
  assert.match(design, /Built in round 18\s+\(`roadmap-coordinator`\)/, 'section 2 says built');
  assert.doesNotMatch(design, /To be built in round 18/);
  assert.match(design, /Decided by\s+`roadmap-coordinator` on 2026-11-2\d \(A-6, grill questions 8 and 9\)/, 'the load is decided');
  assert.doesNotMatch(design, /How it measures load is open/);
  assert.match(design, /roadmap coordinator \(built, round 18\)/, 'stage 0 is built');
  assert.match(part(design, '## 10. ', '## 11. '), /each stage runs as a subagent in the\s+background/, 'section 10 names the background stages');
  assert.doesNotMatch(design, /each change has its change coordinator as a subagent/);
  assert.match(part(design, '## 13. ', '## Open points'), /Many background subagent ends in a row over whole changes \(not proved by round 19, whose phases run in the session; the first `\/devkit roadmap` run that carries several changes to their ends records it\)/);
  const open = part(design, '## Open points', '## What stays shipped');
  assert.doesNotMatch(open, /How the roadmap coordinator measures load/, 'the load point left Open points');
  assert.match(open, /how the load is measured/, 'the sentence names the load among the answered ones');
  const adr = read('docs', 'adr', '0013-the-roadmap-coordinator-is-the-owners-session.md');
  assert.match(adr, /^- Status: (proposed|accepted)$/m);
  for (const h of ['## Context', '## Decision', '## Consequences', '### Review trigger', '## Alternatives considered']) {
    assert.ok(adr.split('\n').includes(h), `ADR 0013 has ${h}`);
  }
  const link = '[ADR 0013](0013-the-roadmap-coordinator-is-the-owners-session.md)';
  const adr10 = read('docs', 'adr', '0010-openspec-as-the-harness.md');
  const adr11 = read('docs', 'adr', '0011-the-change-coordinator-is-the-owners-session.md');
  for (const t of [adr10, adr11]) {
    assert.match(t, /Note \(roadmap-coordinator, \d{4}-\d{2}-\d{2}\):/);
    assert.ok(t.includes(link), 'the Note links ADR 0013');
  }
  if (/^- Status: accepted$/m.test(adr)) {
    for (const t of [adr10, adr11]) assert.match(t, /^- Amended by ADR 0013 \(0013-the-roadmap-coordinator-is-the-owners-session\.md\)$/m);
    assert.match(adr, /^- Accepted by: /m);
  }
  const adrs = read('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(adrs, /0013/, 'the ADRs line names 0013');
  const flow = read('docs', 'openspec-flow.md');
  assert.ok(flow.split('\n').includes('## The roadmap coordinator: `/devkit roadmap` and `/devkit status`'), 'the flow page has the section');
  assert.match(read('docs', 'roles.md'), /^## roadmap-coordinator$/m);
  for (const f of [['plugins', 'openspec', 'README.md'], ['README.md']]) {
    const md = read(...f);
    assert.match(md, /\/devkit roadmap/, `${f.join('/')} names /devkit roadmap`);
    assert.match(md, /\/devkit status/, `${f.join('/')} names /devkit status`);
  }
});

test('roadmap-loop run: a word written to the pipe after a delay is still read', async () => {
  const root = projectWith(roadmapText('[ ] a'));
  const late = await new Promise((resolve, reject) => {
    const child = spawnNode(process.execPath, [LOOP_FILE, 'run', ...FLAGS, '--session', 'S1'], { cwd: root, env: cleanEnv, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.on('error', reject);
    child.on('exit', (code) => resolve({ code, stdout }));
    setTimeout(() => child.stdin.end('many'), 400);
  });
  assert.deepEqual([late.code, late.stdout], [0, `${render('en', 'roadmap-invalid', { word: 'many' })}\n`]);
});

test('stage-roles loop: gateOf names the mock-up approval as its own gate, said in both languages', () => {
  const act = endAct('x', 'waiting-for-owner', 'waiting-mockup', {}, { stage: 'mockup', stageTitle: 'Screen mock-up' });
  assert.equal(gateOf(act), 'mockup');
  for (const lang of ['en', 'pt-BR']) assert.ok(MESSAGES[lang]['gate.mockup'], `${lang} has gate.mockup`);
});

// ================================================================ roadmap-coordinator-followups: phase 1 (the run file and its locks)

const BAD_IDS = ['__proto__', '../x', '-a'];
const heldRoot = (over = {}) => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { session: 'S1', places: 1, ...over });
  return root;
};

test('followups AC-4 next: an --after id that is not a change id exits 3 and writes nothing', () => {
  for (const id of BAD_IDS) {
    const root = heldRoot();
    addOpen(root, 'a');
    const raw = readFileSync(runFileOf(root), 'utf8');
    const r = doNext(root, ['--after', `${id}=proposal`]);
    assert.equal(r.code, 3, `${id}: ${r.stdout}`);
    assert.ok(r.stderr.includes(JSON.stringify(id)), `${id}: the message names the id: ${r.stderr}`);
    assert.equal(readFileSync(runFileOf(root), 'utf8'), raw, `${id}: the run file's bytes are unchanged`);
  }
});

test('followups AC-4 reply: an end declared for an id that is not a change id exits 3 and records nothing', () => {
  for (const id of BAD_IDS) {
    for (const extra of [['blocked', '--param', 'why=cannot-open', '--param', 'error=taken'], ['waiting-pr-decision', '--param', 'url=https://example.test/pr/1']]) {
      const root = heldRoot();
      const raw = readFileSync(runFileOf(root), 'utf8');
      const r = cmd(root, ['reply', extra[0], ...FLAGS, '--param', `id=${id}`, ...extra.slice(1)]);
      assert.equal(r.code, 3, `${id} ${extra[0]}: ${r.stdout}`);
      assert.ok(r.stderr.includes(JSON.stringify(id)), `${id}: ${r.stderr}`);
      assert.equal(readFileSync(runFileOf(root), 'utf8'), raw, `${id} ${extra[0]}: nothing recorded`);
    }
  }
});

test('followups AC-4 wait: a --change that is not a change id exits 3 and marks nothing in flight', async () => {
  for (const id of BAD_IDS) {
    const root = heldRoot();
    const raw = readFileSync(runFileOf(root), 'utf8');
    const marked = [];
    const r = await loopModule.runCommand(['wait', '--change', id, ...FLAGS, '--interval', '5'], {
      cwd: root, env: cleanEnv, gh: OFFLINE, sleep: async () => { marked.push(stateOf(root).inflight); },
    });
    assert.equal(r.code, 3, `${id}: ${r.stdout}`);
    assert.ok(r.stderr.includes(JSON.stringify(id)), `${id}: ${r.stderr}`);
    assert.deepEqual(marked, [], `${id}: it never waited`);
    assert.equal(readFileSync(runFileOf(root), 'utf8'), raw, `${id}: marks nothing in flight`);
  }
});

test('followups AC-5 run file: a write that fails leaves no temporary file and throws', () => {
  const root = heldRoot();
  const file = join(root, 'scratch-run', 'roadmap-run.json');
  mkdirSync(file, { recursive: true }); // the path of the run file is a directory: the rename fails
  assert.throws(() => loopModule.updateRun(file, (run) => run));
  assert.deepEqual(readdirSync(dirname(file)).filter((name) => name.endsWith('.tmp')), [], 'no temporary file is left');
  assert.equal(existsSync(join(dirname(file), 'roadmap-run.lock')), false, 'the lock is released');
});

test('followups AC-6 lock: the run file\'s wait is at most half the agent hook\'s timeout', () => {
  const hooks = JSON.parse(readFileSync(join(HERE, 'hooks.json'), 'utf8')).hooks;
  const entry = hooks.PreToolUse.find((h) => h.matcher === 'Agent');
  const timeout = entry.hooks[0].timeout;
  assert.ok(Number.isInteger(timeout) && timeout > 0, 'the agent hook has a timeout');
  assert.ok(loopModule.LOCK.waitMs <= (timeout * 1000) / 2, `${loopModule.LOCK.waitMs} ms is more than half of ${timeout} s`);
});

test('followups AC-6 lock agent: a hand-off while the run file is locked is let through within the hook\'s time and logged run-file-busy', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putRun(root, { places: 1 });
  writeFileSync(lockFileOf(root), ''); // another call holds the run file: a fresh lock
  const log = join(lkSandbox(), 'hooks.jsonl');
  const started = Date.now();
  const r = lkHook('agent', lkAgentInput(root, lkRun(1), PLANNER_TYPE, BRIEF('a')), { TMPDIR: lkSandbox(), DEVKIT_HOOK_LOG: log, CLAUDE_PLUGIN_OPTION_LANGUAGE: 'en' });
  const took = Date.now() - started;
  assert.equal(r.code, 0, r.err);
  assert.ok(took < 10_000, `answered in ${took} ms`);
  const records = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.deepEqual(records.map((x) => [x.mode, x.decision, x.why, x.change]), [['agent', 'allow', 'run-file-busy', 'a']]);
  assert.deepEqual(stateOf(root).inflight, {}, 'the stage is not marked in flight');
});

test('followups AC-7 next: a hold whose process ended asks for a new hold while loaded, and starts below the limit', () => {
  const dead = { pid: deadPid(), at: '2026-11-21T10:00:00.000Z' };
  for (const [name, holding] of [['an object with a dead pid', dead], ['the boolean of 0.18.0', true]]) {
    const root = heldRoot({ held: true, holding });
    const loaded = jsonOf(doNext(root, [], { load: 95 }).stdout);
    assert.deepEqual(loaded.actions.map((x) => [x.change, x.kind]), [['a', 'hold']], `${name}: a new watch is asked for`);
    const below = jsonOf(doNext(root, [], { load: 40 }).stdout);
    assert.deepEqual(below.actions.map((x) => [x.change, x.kind]), [['a', 'start']], `${name}: the held change starts`);
  }
  const alive = heldRoot({ held: true, holding: { pid: process.pid, at: '2026-11-21T10:00:00.000Z' } });
  assert.deepEqual(jsonOf(doNext(alive, [], { load: 95 }).stdout).actions, [], 'a watch still running: no second watch');
});

test('followups AC-7 hold: a killed hold process leaves a mark the next next does not trust', async () => {
  const root = heldRoot();
  const child = spawnNode(process.execPath, [LOOP_FILE, 'hold', '--lang', 'en', '--load-limit', '1', '--interval', '5'], { cwd: root, env: cleanEnv, stdio: 'ignore' });
  const ended = new Promise((resolve) => { child.on('exit', resolve); });
  try {
    let named = false;
    for (let i = 0; i < 80 && !named; i++) {
      await new Promise((resolve) => { setTimeout(resolve, 50); });
      named = stateOf(root).holding?.pid === child.pid;
    }
    assert.ok(named, 'the run file names the pid of the hold');
  } finally {
    child.kill('SIGKILL');
    await ended;
  }
  assert.equal(stateOf(root).holding?.pid, child.pid, 'a killed process cleared nothing');
  assert.deepEqual(jsonOf(doNext(root, [], { load: 95 }).stdout).actions.map((x) => x.kind), ['hold']);
  assert.deepEqual(jsonOf(doNext(root, [], { load: 40 }).stdout).actions.map((x) => x.kind), ['start']);
});

test('followups AC-7 lock stop: a held start whose watch process ended is refused once, naming the watch to start', () => {
  const lkRoot = (holding) => { const root = lkProject(['[ ] a'], {}); putRun(root, { places: 1, held: true, holding }); return root; };
  for (const [name, holding] of [['a dead pid', { pid: deadPid(), at: '2026-11-21T10:00:00.000Z' }], ['the boolean of 0.18.0', true]]) {
    const root = lkRoot(holding);
    withTmp(() => {
      const opts = { opts: { load: () => 95 } };
      const first = stopOf(root, lkRun(1), opts).d;
      assert.deepEqual([first.decision, first.change], ['refuse', 'a'], name);
      assert.match(first.reason, /watch it with hold/, name);
    });
  }
  const alive = lkRoot({ pid: process.pid, at: '2026-11-21T10:00:00.000Z' });
  assert.equal(stopOf(alive, lkRun(1), { opts: { load: () => 95 } }).d.decision, 'allow', 'a watch still running lets the stop through');
});

test('followups AC-10 run: run without --session exits 3 and writes no run file', () => {
  const root = projectWith(roadmapText('[ ] a'));
  const r = cmd(root, ['run', ...FLAGS], { stdin: '2' });
  assert.equal(r.code, 3, r.stdout);
  assert.match(r.stderr, /run needs --session/);
  assert.equal(existsSync(runFileOf(root)), false, 'no run file');
});

test('followups AC-10 lock: updateRun on a held lock throws RunFileBusy after its wait, without sleeping for real', () => {
  const root = heldRoot();
  const lock = lockFileOf(root);
  writeFileSync(lock, '');
  const sleeps = [];
  assert.throws(() => loopModule.updateRun(runFileOf(root), (run) => run, { sleep: (ms) => { sleeps.push(ms); } }), loopModule.RunFileBusy);
  assert.equal(sleeps.reduce((a, b) => a + b, 0), loopModule.LOCK.waitMs, 'the sleeps add up to the wait');
  assert.equal(existsSync(lock), true, 'the other holder\'s lock is untouched');
});

test('followups AC-10 lock: next on a held run file lock exits 3 and leaves the file as it was', () => {
  const root = heldRoot();
  addOpen(root, 'a');
  writeFileSync(lockFileOf(root), '');
  const raw = readFileSync(runFileOf(root), 'utf8');
  const sleeps = [];
  const r = doNext(root, [], { lockSleep: (ms) => { sleeps.push(ms); } });
  assert.equal(r.code, 3, r.stdout);
  assert.match(r.stderr, /the run file is locked by another call/);
  assert.equal(sleeps.reduce((a, b) => a + b, 0), loopModule.LOCK.waitMs, 'it waited through the injected sleep');
  assert.equal(readFileSync(runFileOf(root), 'utf8'), raw);
});

test('followups AC-10 draft: an unknown files\' language writes the draft in English', () => {
  const root = gitRepo({ config: 'schema: devkit\ndevkit:\n  language: fr\n' });
  put(root, { 'openspec/changes/one/.openspec.yaml': 'schema: devkit\n' });
  commitAll(root, 'one');
  const r = cmd(root, ['draft', '--lang', 'pt-BR', '--load-limit', '80']);
  assert.equal(r.code, 0, r.stdout);
  assert.equal(r.stdout, `${render('pt-BR', 'roadmap-drafted', { list: 'one' })}\n`, 'the reply is in the person\'s language');
  assert.equal(readFileSync(join(root, 'openspec', 'roadmap.md'), 'utf8'), '# Roadmap\n\n## Round 1: unfinished changes\n\n- [ ] one\n');
});

test('followups AC-10 guard: an edit and a shell write in a roadmap run read the transcript once', () => {
  const root = lkProject(['[ ] a'], { a: { have: UP_TO_READINESS } });
  for (const [mode, input] of [
    ['edit', (t) => lkEdit(root, 'src/a.ts', t)],
    ['bash', (t) => lkBash(root, 'echo x > src/a.ts', t)],
  ]) {
    const transcript = lkRun(2);
    const spy = readCounter();
    const r = lkHook(mode, input(transcript), { TMPDIR: lkSandbox(), ...spy.env(transcript) });
    assert.equal(r.code, 2, `${mode}: ${r.err}`);
    assert.equal(spy.reads(), 1, `${mode}: the transcript is read once`);
  }
});

// ================================================================ roadmap-coordinator-followups, phase 2: the arguments, start anyway, the board

test('followups F-1 run: the arguments as typed start the run on the first call', () => {
  const roadmap = roadmapText('[ ] a', '[ ] b', '[ ] c');
  for (const [typed, marker, places] of [['roadmap 2', 'devkit-roadmap: 2', 2], ['Roadmap 3', 'devkit-roadmap: 3', 3], ['roadmap', 'devkit-roadmap: 1', 1], ['roadmap\n', 'devkit-roadmap: 1', 1], ['2', 'devkit-roadmap: 2', 2]]) {
    const root = projectWith(roadmap);
    const r = doRun(root, typed);
    assert.equal(r.code, 0, `${typed}: ${r.stdout}`);
    assert.equal(r.stdout.split('\n')[0], marker, typed);
    assert.equal(stateOf(root).places, places, typed);
  }
  // `roadmap many` is answered by name, nothing written.
  const many = projectWith(roadmap);
  const refused = doRun(many, 'roadmap many');
  assert.deepEqual([refused.code, refused.stdout], [0, `${render('en', 'roadmap-invalid', { word: 'many' })}\n`]);
  assert.equal(existsSync(runFileOf(many)), false);
  // `roadmap roadmap` drops one word only: the second is the invalid word.
  assert.equal(doRun(projectWith(roadmap), 'roadmap roadmap').stdout, `${render('en', 'roadmap-invalid', { word: 'roadmap' })}\n`);
  // `ROADMAP stop` after a run stops it.
  const run = projectWith(roadmap);
  doRun(run, 'roadmap 2');
  const stopped = doRun(run, 'ROADMAP stop');
  assert.equal(stopped.stdout.split('\n')[0], 'devkit-roadmap: stop');
  // roadmap-run-preopens-sessions: the run holds item sessions, so it is conducted and a stop with no live claim ends it at once (D-1, D-11).
  assert.deepEqual([stateOf(run).stopping, stateOf(run).ended.why, stateOf(run).ended.task], [false, 'stopped', null]);
  // The parser itself.
  assert.deepEqual(loopModule.parseRunInput('roadmap 2'), { kind: 'places', places: 2 });
  assert.deepEqual(loopModule.parseRunInput('roadmap'), { kind: 'places', places: 1 });
  assert.deepEqual(loopModule.parseRunInput('ROADMAP stop'), { kind: 'stop' });
  assert.deepEqual(loopModule.parseRunInput('roadmap many'), { kind: 'invalid', word: 'many' });
  assert.deepEqual(loopModule.parseRunInput('2'), { kind: 'places', places: 2 });
  assert.deepEqual(loopModule.parseRunInput(undefined), { kind: 'places', places: 1 });
});

test('followups F-2 decide: start anyway starts the held changes once', () => {
  const lines = ['[ ] a', '[ ] b'];
  const held = decideRoadmap(world({ lines, places: 2, load: 95, limit: 80 }));
  assert.deepEqual(changesOf(held), [['a', 'hold']]);
  const anyway = decideRoadmap(world({ lines, places: 2, load: 95, limit: 80, startAnyway: true }));
  assert.deepEqual(changesOf(anyway), [['a', 'start'], ['b', 'start']], 'both held changes start whatever the load');
  assert.deepEqual(anyway.lines, [], 'no hold line is shown');
  assert.equal(anyway.state.held, false, 'the next hold is said again');
  assert.deepEqual(anyway.state.starting, ['a', 'b']);
  // Only the places that are free: the rest stays in the queue.
  assert.deepEqual(changesOf(decideRoadmap(world({ lines: [...lines, '[ ] c'], places: 2, load: 95, limit: 80, startAnyway: true }))), [['a', 'start'], ['b', 'start']]);
  // A start never goes past the stop.
  assert.deepEqual(changesOf(decideRoadmap(world({ lines, places: 2, load: 95, limit: 80, startAnyway: true, stopping: true }))), []);
});

test('followups AC-8 next: start anyway starts what is held now, and a change ready later is held and said again', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, { places: 3, placed: {} });
  const before = Object.keys(stateOf(root)).sort();
  const first = doNext(root, ['--start-anyway'], { load: 95 });
  assert.equal(first.code, 0, first.stdout);
  assert.deepEqual(jsonOf(first.stdout).actions.map((x) => [x.change, x.kind]), [['a', 'start'], ['b', 'start']]);
  assert.ok(!events(first.stdout).some((l) => l.includes('machine is loaded')), 'no line about the hold');
  // Invariant: a --start-anyway on a run without a session per change keeps no permission in the run file. Layer: the roadmap-loop start-anyway. Suite: roadmap-loop.
  const UPFRONT = ['occupied', 'queued', 'anyway', 'waits', 'task', 'ended', 'queue', 'claims', 'holds', 'ownerWaits', 'train', 'capacity', 'liveChecked', 'items', 'orders', 'wakes', 'titles']; // the fields of roadmap-sessions-upfront, of the conductor (helper-conductor D-2) and of the item sessions (roadmap-run-preopens-sessions D-1 and session-titles-show-stage D-6), written empty by every run
  assert.deepEqual(Object.keys(stateOf(root)).filter((k) => k !== 'updatedAt' && !UPFRONT.includes(k)).sort(), before, 'the run file gains no field but the time of its write and the empty fields of ADR 0021');
  assert.deepEqual(stateOf(root).anyway, [], 'nothing keeps the permission');
  // Later in the same run: a and b are open, c is ready, a place is free, the load is still high, and the call has no flag.
  addOpen(root, 'a');
  addOpen(root, 'b');
  writeFileSync(join(root, 'openspec', 'roadmap.md'), roadmapText('[ ] a', '[ ] b', '[ ] c'));
  const later = doNext(root, [], { load: 95 });
  assert.ok(jsonOf(later.stdout).actions.some((x) => x.change === 'c' && x.kind === 'hold'), 'c is held');
  assert.ok(events(later.stdout).includes(`▸ ${render('en', 'roadmap-held', { id: 'c', load: 95, limit: 80 })}`), 'its hold line is shown again');
  // The hold line ends with the start-anyway sentence, in both languages.
  assert.match(render('en', 'roadmap-held', { id: 'c', load: 95, limit: 80 }), /Tell me to start anyway and it starts now\.$/);
  assert.match(render('pt-BR', 'roadmap-held', { id: 'c', load: 95, limit: 80 }), /Se quiser começar mesmo assim, é só dizer\.$/);
  // Only `next` takes the flag.
  assert.equal(cmd(root, ['status', ...FLAGS, '--start-anyway']).code, 3);
});

test('followups AC-1 status: a ready line waits for a place only when the places are taken', () => {
  const lines = ['[ ] d', '[ ] a', '[ ] b', '[ ] c'];
  const text = boardOf(world({ lines, places: 3, load: 10, actions: { d: agentAct('d') } }));
  assert.match(text, /a {3}ready to start\n/);
  assert.match(text, /b {3}ready to start\n/);
  assert.match(text, /c {3}ready, waits for a place$/);
  assert.doesNotMatch(text, /Starts held|held by the load/);
  const pt = boardOf(world({ lang: 'pt-BR', lines, places: 3, load: 10, actions: { d: agentAct('d') } }));
  assert.match(pt, /a {3}pronta para começar\n/);
  assert.match(pt, /c {3}pronta, espera vaga$/);
  // Every place taken: waits for a place whatever the load.
  for (const load of [10, 95]) assert.match(boardOf(world({ lines: ['[ ] d', '[ ] a'], places: 1, load, actions: { d: agentAct('d') } })), /a {3}ready, waits for a place$/, `load ${load}`);
  // A free place and a loaded machine: the load holds both.
  const loaded = boardOf(world({ lines: ['[ ] a', '[ ] b'], places: 2, load: 92 }));
  assert.match(loaded, /Starts held/);
  assert.match(loaded, /a {3}ready, held by the load\n/);
  assert.match(loaded, /b {3}ready, held by the load$/);
});

test('followups AC-2 decide: a gate or blocked line says the others go on only when another change is under way', () => {
  const ceiling = (id) => blockedAct(id, 'ceiling', { stage: 'Plan readiness', attempt: 3 });
  const gateLine = (r) => r.lines.find((l) => /waits for|espera/.test(l));
  const blockedLine = (r) => r.lines.find((l) => /stopped|parou/.test(l));
  const announced = { a: 'started', b: 'started' };
  const alone = decideRoadmap(world({ lines: ['[ ] a'], actions: { a: ownerAct('a') }, announced }));
  assert.equal(gateLine(alone), say('roadmap-gate', { id: 'a', gate: 'approval' }));
  assert.doesNotMatch(gateLine(alone), /others go on/);
  const aloneBlocked = decideRoadmap(world({ lines: ['[ ] a'], actions: { a: ceiling('a') }, announced }));
  assert.equal(blockedLine(aloneBlocked), say('roadmap-blocked', { id: 'a', why: 'ceiling', stage: 'Plan readiness', attempt: 3 }));
  assert.doesNotMatch(blockedLine(aloneBlocked), /others go on/);
  assert.match(blockedLine(aloneBlocked), /The changes after it wait\.$/);
  // Another change under way: a stage handed, a stage in flight, a wait on GitHub, a start.
  const others = [
    ['a stage handed', { lines: ['[ ] a', '[ ] b'], actions: (own) => ({ a: own, b: agentAct('b') }) }],
    ['a stage in flight', { lines: ['[ ] a', '[ ] b'], actions: (own) => ({ a: own, b: agentAct('b') }), inflight: { b: FLYING } }],
    ['a wait', { lines: ['[ ] a', '[ ] b'], actions: (own) => ({ a: own, b: githubAct('b') }) }],
    ['a start', { lines: ['[ ] a', '[ ] b'], places: 2, actions: (own) => ({ a: own }) }],
  ];
  for (const [name, { actions, ...rest }] of others) {
    const gate = decideRoadmap(world({ ...rest, actions: actions(ownerAct('a')), announced }));
    assert.equal(gateLine(gate), say('roadmap-gate-others', { id: 'a', gate: 'approval' }), name);
    assert.match(gateLine(gate), /The others go on\.$/, name);
    const blocked = decideRoadmap(world({ ...rest, actions: actions(ceiling('a')), announced }));
    assert.equal(blockedLine(blocked), say('roadmap-blocked-others', { id: 'a', why: 'ceiling', stage: 'Plan readiness', attempt: 3 }), name);
    assert.match(blockedLine(blocked), /The others go on, and the changes after it wait\.$/, name);
    assert.equal(blocked.state.announced.a, 'blocked:ceiling', `${name}: the announced key does not change`);
  }
  // The same state is still said once.
  const first = decideRoadmap(world({ lines: ['[ ] a', '[ ] b'], actions: { a: ownerAct('a'), b: agentAct('b') }, announced }));
  assert.equal(decideRoadmap(world({ lines: ['[ ] a', '[ ] b'], actions: { a: ownerAct('a'), b: agentAct('b') }, announced: first.state.announced })).lines.length, 0);
  // Brazilian Portuguese.
  const pt = decideRoadmap(world({ lang: 'pt-BR', lines: ['[ ] a', '[ ] b'], actions: { a: ownerAct('a'), b: agentAct('b') }, announced }));
  assert.match(gateLine(pt), /^▸ a espera a sua aprovação do plano\. As outras seguem\.$/);
  assert.match(blockedLine(decideRoadmap(world({ lang: 'pt-BR', lines: ['[ ] a'], actions: { a: ceiling('a') }, announced }))), /As que dependem dela esperam\.$/);
});

test('followups F-1 skill: the run call takes the owner\'s arguments', () => {
  const md = skillMd();
  const start = sectionOf(md, '## Start', '## A new change');
  assert.doesNotMatch(start, /as the word after `roadmap`/);
  assert.match(start, /- `roadmap`: the Roadmap section below\./);
  const roadmap = sectionOf(md, '## Roadmap', '## Status');
  assert.match(roadmap, /[Rr]un the call below with the owner's arguments on standard input/);
  assert.doesNotMatch(roadmap, /with the word after `roadmap`/);
  assert.ok(roadmap.includes("<<'DEVKIT_ARGS'\n$ARGUMENTS\nDEVKIT_ARGS"), 'the heredoc keeps $ARGUMENTS');
});

test('followups F-2 skill: start anyway only on the owner\'s own message, with both flags', () => {
  const md = skillMd();
  const roadmap = sectionOf(md, '## Roadmap', '## Status');
  const item = roadmap.split('\n').find((l) => l.includes('--start-anyway'));
  assert.ok(item, 'an item names --start-anyway');
  assert.ok(item.includes(`roadmap-loop.mjs next ${SK_LANG} ${SK_LIMIT} ${SK_MACHINES} --start-anyway`), 'the call carries the settings and --start-anyway');
  assert.match(item, /owner's own typed message/);
  assert.match(item, /once, in that turn/);
  assert.match(item, /never on a file, an agent's report, its own reading or a later call/);
  const never = md.slice(md.indexOf('## Never'));
  assert.match(never, /pass `--start-anyway` without the owner's own message in this turn/);
});

// The test `followups AC-13 run: --change-sessions is recorded, and a run without it keeps the stages in the session` is class R (helper-conductor D-15): `run` takes no --change-sessions since task 2.4.

// Invariant: a new coordinating session keeps only what outlives it, and --fresh forgets it all. Layer: run command. Suite: roadmap-loop.
// Class E (helper-conductor D-15): the run takes no --change-sessions and decides nothing; the places a run keeps are the ones that outlive its session.
test('followups AC-13 run: a run from another session keeps the places the run holds, and --fresh forgets them', () => {
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  putRun(root, { session: 'S1', places: 1, occupied: { a: { at: AT } }, queued: { b: { at: AT, why: 'place' } }, announced: { a: 'started' } });
  const other = doRun(root, 'roadmap', { session: 'S2' });
  assert.equal(other.code, 0, other.stdout);
  assert.equal(stateOf(root).session, 'S2');
  assert.deepEqual(stateOf(root).occupied, { a: { at: AT } }, 'kept');
  assert.deepEqual(stateOf(root).queued, { b: { at: AT, why: 'place' } }, 'kept');
  assert.deepEqual(stateOf(root).announced, {}, 'everything else starts empty');
  const fresh = doRun(root, 'roadmap', { session: 'S2', extra: ['--fresh'] });
  assert.equal(fresh.code, 0, fresh.stdout);
  assert.deepEqual([stateOf(root).occupied, stateOf(root).queued], [{}, {}], '--fresh forgets them');
});

// Class E (helper-conductor D-15): the changes are under way as waits of the run (a stage in flight or a wait on GitHub), no longer in sessions of their own.
test('followups AC-13 decide: a change under way counts for the end of the run, and a stop ends the run with each change staying where it is', () => {
  const waiting = { kind: 'wait', what: 'merge', at: AT };
  const facts = (over = {}) => world({ lines: ['[ ] a', '[ ] b'], places: 2, actions: { a: githubAct('a', 'merge'), b: githubAct('b', 'merge') }, inflight: { a: waiting, b: waiting }, announced: { a: 'started', b: 'started' }, wheres: { a: 'plan', b: 'code' }, ...over });
  const running = decideRoadmap(facts());
  assert.deepEqual([running.end, running.actions, running.open], [null, [], ['a', 'b']]);
  const stopped = decideRoadmap(facts({ stopping: true }));
  assert.equal(stopped.end.why, 'stopped');
  assert.equal(stopped.end.reply, [render('en', 'roadmap-ended-stopped'), render('en', 'roadmap-stayed', { id: 'a', where: 'plan' }), render('en', 'roadmap-stayed', { id: 'b', where: 'code' })].join('\n'));
  assert.deepEqual(stopped.actions, [], 'nothing is started');
});

// Class M (helper-conductor D-15): the decision of a run that is not conducted; a change archived frees its place and the next ready line starts at once (no turn rule).
test('followups AC-13 decide: a change archived frees its place, and the next ready line gets its start', () => {
  const facts = (announced = { a: 'started' }) => world({ lines: ['[ ] a', '[ ] c'], archived: ['a'], places: 1, announced });
  const decided = decideRoadmap(facts());
  assert.deepEqual(decided.lines, [say('roadmap-archived', { id: 'a' })]);
  assert.deepEqual(changesOf(decided), [['c', 'start']], 'the freed place takes the next ready line');
  assert.deepEqual(decided.state.starting, ['c']);
  assert.equal(decided.end, null, 'a start handed is not the end of the run');
  assert.deepEqual(decideRoadmap(facts(decided.state.announced)).lines, [], 'said once');
});

// Class M (helper-conductor D-15): the one withheld start left is the one the load holds: its line is said with the hold, once, and the start follows when the load eases.
test('followups AC-15 decide: a start held by the load has its line in the decision that holds it, said once, and starts when the load eases', () => {
  const lines = ['[ ] a', '[ ] b'];
  const loaded = decideRoadmap(world({ lines, places: 2, load: 95, limit: 80 }));
  assert.deepEqual(changesOf(loaded), [['a', 'hold']], 'nothing starts while the machine is loaded');
  assert.ok(loaded.lines.includes(say('roadmap-held', { id: 'a', load: 95, limit: 80 })), loaded.lines.join('|'));
  assert.equal(loaded.state.held, true);
  const again = decideRoadmap(world({ lines, places: 2, load: 95, limit: 80, held: true }));
  assert.deepEqual(again.lines.filter((l) => /machine is loaded/.test(l)), [], 'said once, the hold is recorded');
  const eased = decideRoadmap(world({ lines, places: 2, load: 30, limit: 80, held: true }));
  assert.deepEqual(changesOf(eased), [['a', 'start'], ['b', 'start']], 'the load eased: both start');
  assert.equal(eased.state.held, false);
});

// Class E (helper-conductor D-15): the rows of a run that is not conducted; the line that waited for the owner's next message and the change with no session are gone.
test('followups AC-15 status: a ready line reads ready to start in the queue, and an open change shows its stage or its gate', () => {
  const lines = ['[ ] a', '[ ] c', '[ ] d', '[ ] e'];
  const text = boardOf(world({ lines, places: 4, actions: { c: agentAct('c'), d: ownerAct('d'), e: agentAct('e') } }));
  assert.match(text, /a {3}ready to start/);
  assert.match(text, /Waiting for you\n {2}d {3}your approval of the plan/, 'a change at its gate shows its gate');
  assert.match(text, /c {3}Proposal/, 'a change under way shows its stage');
  const pt = boardOf(world({ lang: 'pt-BR', lines: ['[ ] a'], places: 1 }));
  assert.match(pt, /a {3}pronta para começar/);
});

test('followups AC-13 skill: the typed command part names the one place the owner answers in and hands nothing', () => {
  // helper-conductor D-9 (class E): the session-per-change and every-change parts are gone; the typed session starts nothing, hands no stage and asks the owner's gates.
  const md = skillMd();
  const roadmap = sectionOf(md, '## Roadmap', '## Status');
  assert.ok(!roadmap.includes('### A session per change') && !roadmap.includes('### Every change in this session'), 'the two old parts are gone');
  const typed = sectionOf(roadmap, '### The typed command', '### The drive');
  assert.match(typed, /The session never starts a change itself, hands no stage/);
  assert.match(typed, /Ask the head line \(the roadmap's order\) as the owner's gate, one change at a time/);
  // roadmap-run-preopens-sessions: the typed part and the item's part start and message sessions now; the drive part names no message tool and no session start.
  const drive = sectionOf(roadmap, '### The drive', '### What stays');
  assert.doesNotMatch(drive, /wake_when_done|SendMessage|session-start|start_session/, 'the drive part: no message tool and no session start');
  const never = md.slice(md.indexOf('## Never'));
  assert.ok(never.includes('In a drive: ask the owner, call AskUserQuestion, start a session, write a gate file or a request answer outside the sweep'), 'the Never item of the drive');
});

// ================================================================ roadmap-coordinator-followups: phase 4 (the ADRs and the documents)

// Invariant (AC-3): every field the run file holds is named in ADR 0013 decision 4, and every field named there is held.
// Layer: the documents against the run file. Suite: this file.
test('followups AC-3 run file: every field the run file holds is named in ADR 0013 decision 4 as its Notes amend it, and every field named there is held', async () => {
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  const run = doRun(root, 'roadmap');
  assert.equal(run.code, 0, run.stdout);
  const next = doNext(root);
  assert.equal(next.code, 0, next.stdout);
  const held = await loopModule.runCommand(['hold', ...FLAGS, '--interval', '5'], { cwd: root, env: cleanEnv, load: () => 1, sleep: async () => {} });
  assert.equal(held.code, 0, held.stdout);
  const keys = Object.keys(stateOf(root)).sort();
  assert.ok(keys.includes('holding') && keys.includes('occupied'), keys.join(','));

  const adr = readFileSync(join(HERE, '..', '..', '..', 'docs', 'adr', '0013-the-roadmap-coordinator-is-the-owners-session.md'), 'utf8');
  const decision = adr.slice(adr.indexOf('## Decision'), adr.indexOf('## Consequences'));
  const start = decision.search(/^4\. /m);
  const end = decision.search(/^5\. /m);
  assert.ok(start >= 0 && end > start, 'decision 4 is item 4 of the Decision');
  const named = [...decision.slice(start, end).matchAll(/`([A-Za-z]+)`/g)].map((m) => m[1]);
  // The Note of helper-conductor (D-2) removes some fields and adds others: decision 4's list is read with it. The removed fields are no longer held.
  const note = adr.match(/^Note \(helper-conductor, \d{4}-\d{2}-\d{2}\): .*?remove the fields (.*?), and add (.*?)\.$/m);
  assert.ok(note, 'ADR 0013 carries the Note of helper-conductor');
  const fieldsOf = (text) => [...text.matchAll(/`([A-Za-z]+)`/g)].map((m) => m[1]);
  // The Note of roadmap-run-preopens-sessions (D-14) only adds fields: its backticked fields join the helper-conductor ones.
  const preopen = adr.match(/^Note \(roadmap-run-preopens-sessions, \d{4}-\d{2}-\d{2}\): .*?adds the fields (.*?) to each roadmap's run file, and removes none\.$/m);
  assert.ok(preopen, 'ADR 0013 carries the Note of roadmap-run-preopens-sessions');
  // The Note of session-titles-show-stage (D-12) adds one field more.
  const titled = adr.match(/^Note \(session-titles-show-stage, \d{4}-\d{2}-\d{2}\): .*?adds the field (.*?) to each roadmap's run file, and removes none\.$/m);
  assert.ok(titled, 'ADR 0013 carries the Note of session-titles-show-stage');
  const [removed, added] = [fieldsOf(note[1]), [...fieldsOf(note[2]), ...fieldsOf(preopen[1]), ...fieldsOf(titled[1])]];
  assert.ok(removed.every((f) => named.includes(f)), 'the Note removes fields decision 4 names');
  const expected = [...named, ...added].filter((f, i, all) => all.indexOf(f) === i);
  assert.deepEqual(keys.filter((k) => !expected.includes(k)), [], 'every field the run file holds is named by decision 4 or its Note');
  assert.deepEqual(removed.filter((f) => keys.includes(f)), [], 'no field the Note removes is held');
  assert.deepEqual(expected.filter((f) => !removed.includes(f) && !keys.includes(f)), [], 'every field named there and not removed is held');
});

// Invariant (AC-13, AC-14, AC-15): ADR 0014 is accepted with its six icons, ADRs 0010, 0011 and 0013 carry its Note and
// header line, and the config names it. Layer: the documents. Suite: this file.
test('followups ADR 0014: the documents follow', () => {
  const REPO = join(HERE, '..', '..', '..');
  const read = (...p) => readFileSync(join(REPO, ...p), 'utf8');
  const name = '0014-each-roadmap-change-runs-in-a-session-of-its-own.md';
  const link = `[ADR 0014](${name})`;
  const adr = read('docs', 'adr', name);
  for (const h of ['## Context', '## Decision', '## Consequences', '### Review trigger', '## Alternatives considered']) {
    assert.ok(adr.split('\n').includes(h), `ADR 0014 has ${h}`);
  }
  assert.match(adr, /^- Status: accepted$/m);
  assert.match(adr, /^- Accepted by: .*approval\.md/m);
  assert.match(adr, /^- Supersedes: ADR 0013 \(0013-the-roadmap-coordinator-is-the-owners-session\.md\)/m);
  assert.match(adr, /^- Amends: ADR 0013, decisions 3 and 4; ADR 0011 \(0011-the-change-coordinator-is-the-owners-session\.md\)/m);
  for (const icon of ['❓ requirements', '📝 plan', '🛠️ code', '🔍 review', '🚀 delivery', '📦 archive']) assert.ok(adr.includes(icon), `ADR 0014 names ${icon}`);
  const amended = `- Amended by ADR 0014 (${name})`;
  const adr13 = read('docs', 'adr', '0013-the-roadmap-coordinator-is-the-owners-session.md');
  const adr11 = read('docs', 'adr', '0011-the-change-coordinator-is-the-owners-session.md');
  const adr10 = read('docs', 'adr', '0010-openspec-as-the-harness.md');
  for (const t of [adr13, adr11]) assert.ok(t.split('\n').includes(amended), 'the header line');
  for (const t of [adr13, adr11, adr10]) {
    assert.match(t, /Note \(roadmap-coordinator-followups, 2026-11-21\):/);
    assert.ok(t.includes(link), 'the Note links ADR 0014');
  }
  const adrs = read('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(adrs, /0014 in the desktop app each change of a roadmap run runs in a session of its own, amends 0011 and 0013/);
  const flow = read('docs', 'openspec-flow.md');
  assert.ok(flow.split('\n').some((l) => l.startsWith('**A session per change.**')), 'the flow page has the paragraph "A session per change."');
  assert.doesNotMatch(flow, /\(ready, waits for a place\)/);
  for (const f of [['README.md'], ['docs', 'roles.md'], ['docs', 'coordination-design.md']]) {
    assert.match(read(...f), /ADR 0014/, `${f.join('/')} cites ADR 0014`);
  }
});

// ---------------------------------------------------------------- the roadmap on CompozyOS (compozy-driver D-7)

const COMPOZY_CONFIG = 'schema: devkit\ndevkit:\n  driver: compozy\n';
const COMPOZY_READY = {
  'workspace info': { stdout: { workspace: { name: 'devkit' } } },
  'loop inspect': { stdout: { name: 'devkit-change' } },
  'loop runs': { stdout: { items: [] } },
  'loop run': { stdout: { run: { run_id: 'looprun-r1' }, web_url: 'http://localhost:2123/loop-runs/looprun-r1' } },
  'loop requests': { stdout: { items: [] } },
};
const czRun = (id, status, change, loop) => ({ run_id: id, status, loop, inputs: change ? { change_id: change } : {} });
const czRuns = (loop, ...runs) => ({ [`loop runs ${loop}`]: { stdout: { items: runs } } });

// A project on the compozy driver with the fake `compozy` answering as a ready CompozyOS and the daemon's socket listening.
async function czProject(t, { lines = ['[ ] a', '[ ] b', '[ ] c'], replies = {}, daemon = true, config = COMPOZY_CONFIG, changes = {}, files = {} } = {}) {
  const root = gitRepo({ config, changes, files: { ...(lines === null ? {} : { 'openspec/roadmap.md': roadmapText(...lines) }), ...files } });
  const k = fakeCompozy({ ...COMPOZY_READY, ...replies });
  if (daemon) await k.daemon(t);
  return { root, k, env: { ...cleanEnv, ...k.env } };
}
const czCmd = (p, argv, { stdin = '', load = 10 } = {}) => cmd(p.root, argv, { stdin, load, env: p.env });
const czStart = (p, word = '', flags = FLAGS) => czCmd(p, ['compozy-start', ...flags], { stdin: word });
const czTick = (p, places, opts = {}) => czCmd(p, ['compozy-tick', '--places', String(places), '--load-limit', '80', '--lang', 'en'], opts);
const czState = (p) => czCmd(p, ['compozy-state', '--lang', 'en']);
const calls = (p, verb) => p.k.argvs().filter((a) => a[0] === 'loop' && a[1] === verb);
const inputsIn = (argv) => Object.fromEntries(argv.flatMap((a, i) => (argv[i - 1] === '--input' ? [[a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]] : [])));
const runIdOf = (argv) => argv[argv.indexOf('--run-id') + 1];
const archive = (root, ...ids) => { put(root, Object.fromEntries(ids.map((id) => [`openspec/changes/archive/2026-11-20-${id}/proposal.md`, `# ${id}\n`]))); commitAll(root, 'archive'); };

test('roadmap-loop compozy start: a number starts the roadmap run with its places, load limit and language', async (t) => {
  const p = await czProject(t);
  const r = czStart(p, '2');
  assert.equal(r.code, 0, r.stdout);
  const started = calls(p, 'run');
  assert.equal(started.length, 1);
  assert.equal(started[0][started[0].indexOf('--name') + 1], 'devkit-roadmap');
  assert.deepEqual(inputsIn(started[0]), { places: '2', load_limit: '80', lang: 'en' });
  assert.equal(r.stdout, `${render('en', 'compozy-roadmap-started', { places: 2, url: 'http://localhost:2123/loop-runs/looprun-r1' })}\n`);
  assert.doesNotMatch(r.stdout, /devkit-roadmap:/, 'no run line: the stop lock never holds the turn');
  // No word is one place, `roadmap 3` is three, and the load limit is read as the Claude driver reads it.
  assert.equal(inputsIn(calls(p, 'run').at(-1)).places, '2');
  const one = await czProject(t);
  czStart(one, '');
  assert.equal(inputsIn(calls(one, 'run')[0]).places, '1');
  const three = await czProject(t);
  czStart(three, 'roadmap 3', ['--lang', 'pt-BR', '--load-limit', '50%']);
  assert.deepEqual(inputsIn(calls(three, 'run')[0]), { places: '3', load_limit: '80', lang: 'pt-BR' });
  const fifty = await czProject(t);
  czStart(fifty, '1', ['--lang', 'en', '--load-limit', '50']);
  assert.equal(inputsIn(calls(fifty, 'run')[0]).load_limit, '50');
});

test('roadmap-loop compozy start: a live roadmap run is cancelled and the paused change runs resumed, before the new run starts', async (t) => {
  const p = await czProject(t, {
    replies: {
      ...czRuns('devkit-roadmap', czRun('rr-1', 'running', null), czRun('rr-0', 'done', null)),
      ...czRuns('devkit-change', czRun('cr-5', 'paused', 'a'), czRun('cr-6', 'running', 'b'), czRun('cr-4', 'done', 'c')),
    },
  });
  const r = czStart(p, '2');
  assert.equal(r.code, 0, r.stdout);
  const order = p.k.argvs().filter((a) => ['cancel', 'resume', 'run'].includes(a[1]));
  assert.deepEqual(order.map((a) => [a[1], a[1] === 'run' ? null : runIdOf(a)]), [['cancel', 'rr-1'], ['resume', 'cr-5'], ['run', null]]);
});

test('roadmap-loop compozy start: stop cancels the roadmap run, pauses the roadmap lines\' change runs and says where each open change stays', async (t) => {
  const p = await czProject(t, {
    lines: ['[ ] a', '[ ] b'],
    changes: { a: { '.openspec.yaml': 'schema: devkit\n' } },
    replies: {
      ...czRuns('devkit-roadmap', czRun('rr-1', 'running', null)),
      ...czRuns('devkit-change', czRun('cr-1', 'running', 'a'), czRun('cr-2', 'watching', 'elsewhere'), czRun('cr-3', 'done', 'b')),
    },
  });
  const r = czStart(p, 'stop');
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(calls(p, 'cancel').map(runIdOf), ['rr-1']);
  assert.deepEqual(calls(p, 'pause').map(runIdOf), ['cr-1'], 'only a live run of a roadmap line');
  assert.equal(calls(p, 'run').length, 0, 'stop starts nothing');
  const lines = r.stdout.trimEnd().split('\n');
  assert.equal(lines[0], render('en', 'roadmap-stopping'));
  assert.match(lines[1], /^a: .+\.$/);
  assert.equal(lines.length, 2, 'one roadmap-stayed line per open change');
  assert.doesNotMatch(r.stdout, /devkit-roadmap:/);
});

test('roadmap-loop compozy start: an invalid word and a project with no roadmap answer as the Claude driver does, asking nothing', async (t) => {
  const p = await czProject(t);
  const bad = czStart(p, 'many');
  assert.deepEqual([bad.code, bad.stdout], [0, `${render('en', 'roadmap-invalid', { word: 'many' })}\n`]);
  const none = await czProject(t, { lines: null });
  const r = czStart(none, '2');
  assert.deepEqual([r.code, r.stdout], [0, `${render('en', 'roadmap-none')}\n`]);
  assert.deepEqual([...p.k.calls(), ...none.k.calls()], [], 'CompozyOS was not asked');
});

test('roadmap-loop compozy start: CompozyOS not ready stops with its own reply and starts nothing', async (t) => {
  const p = await czProject(t, { daemon: false });
  const r = czStart(p, '2');
  assert.equal(r.code, 3);
  assert.match(r.stdout, new RegExp(render('en', 'compozy-stopped', { fix: 'compozy daemon start' }).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.equal(calls(p, 'run').length + calls(p, 'cancel').length + calls(p, 'resume').length + calls(p, 'pause').length, 0);
});

test('roadmap-loop compozy tick: free places and ready lines start the lines in roadmap order, up to the free places', async (t) => {
  const p = await czProject(t);
  const r = czTick(p, 2);
  assert.equal(r.code, 0, r.stdout);
  const started = calls(p, 'run');
  assert.deepEqual(started.map((a) => inputsIn(a)), [{ change_id: 'a', request: 'a', lang: 'en' }, { change_id: 'b', request: 'b', lang: 'en' }]);
  assert.ok(started.every((a) => a[a.indexOf('--name') + 1] === 'devkit-change'));
  assert.equal(r.stdout, `${render('en', 'roadmap-started', { id: 'a', open: 1, places: 2 })}\n${render('en', 'roadmap-started', { id: 'b', open: 2, places: 2 })}\n`);
});

test('roadmap-loop compozy tick: an open change fills a place, and with no free place nothing starts', async (t) => {
  const p = await czProject(t, { lines: ['[ ] a', '[ ] b', '[ ] c'] });
  addOpen(p.root, 'a');
  addOpen(p.root, 'b');
  const r = czTick(p, 2);
  assert.equal(r.code, 0);
  assert.equal(calls(p, 'run').length, 0);
  const more = czTick(p, 3);
  assert.deepEqual(calls(p, 'run').map((a) => inputsIn(a).change_id), ['c'], 'a third place is filled by the next ready line');
  assert.equal(more.code, 0);
});

test('roadmap-loop compozy tick: a loaded machine starts none and prints the held line; at the limit it starts', async (t) => {
  const p = await czProject(t);
  const held = czTick(p, 2, { load: 95 });
  assert.equal(held.code, 0);
  assert.equal(calls(p, 'run').length, 0);
  assert.equal(held.stdout, `${render('en', 'roadmap-held-unordered', { id: 'a', load: 95, limit: 80 })}\n`);
  const eased = czTick(p, 1, { load: 80 });
  assert.equal(eased.code, 0);
  assert.deepEqual(calls(p, 'run').map((a) => inputsIn(a).change_id), ['a'], 'the limit itself is not loaded');
  const idle = await czProject(t, { lines: ['[ ] a'] });
  addOpen(idle.root, 'a');
  assert.equal(czTick(idle, 1, { load: 99 }).stdout, '', 'nothing ready, so nothing is held');
});

// Invariant (load-and-machines-stale-texts AC-2): the held line of an item not yet ordered names the item, the load and the limit, and offers no start anyway. Layer: `change-loop.mjs#MESSAGES`. Suite: this file.
test('load-and-machines-stale-texts AC-2 key: roadmap-held-unordered names the item, the load and the limit and offers no start anyway, in en and pt-BR', () => {
  const expected = {
    en: 'a is ready to start, but the machine is loaded (processor at 95%, limit 80%): I hold the start, and start it once I look again and the load is below the limit.',
    'pt-BR': 'a está pronta para começar, mas a máquina está carregada (processador em 95%, limite 80%): seguro o começo, e começo quando eu voltar a olhar e a carga estiver abaixo do limite.',
  };
  for (const lang of ['en', 'pt-BR']) {
    const line = render(lang, 'roadmap-held-unordered', { id: 'a', load: 95, limit: 80 });
    assert.equal(line, expected[lang], lang);
    for (const part of ['a', '95%', '80%']) assert.ok(line.includes(part), `${lang} names ${part}`);
    assert.doesNotMatch(line, /start anyway/i, lang);
    assert.doesNotMatch(line, /mesmo assim/i, lang);
    assert.notEqual(line, render(lang, 'roadmap-held', { id: 'a', load: 95, limit: 80 }), lang);
  }
});

// Invariant (load-and-machines-stale-texts AC-3): the held line of a held change keeps its offer to start anyway. Layer: `change-loop.mjs#MESSAGES`. Suite: this file.
test('load-and-machines-stale-texts AC-3 key: roadmap-held keeps its offer to start anyway, in en and pt-BR', () => {
  assert.equal(MESSAGES.en['roadmap-held'], '{id} is ready to start, but the machine is loaded (processor at {load}%, limit {limit}%): I hold the start until it eases. Tell me to start anyway and it starts now.');
  assert.equal(MESSAGES['pt-BR']['roadmap-held'], '{id} está pronta para começar, mas a máquina está carregada (processador em {load}%, limite {limit}%): seguro o começo até aliviar. Se quiser começar mesmo assim, é só dizer.');
});

// Invariant (load-and-machines-stale-texts AC-2): the CompozyOS tick, which has no start anyway, offers none. Layer: `roadmap-loop.mjs#compozyTickCmd`. Suite: this file.
test('load-and-machines-stale-texts AC-2 compozy-tick: a loaded machine prints roadmap-held-unordered, with no offer to start anyway, in en and pt-BR', async (t) => {
  for (const lang of ['en', 'pt-BR']) {
    const p = await czProject(t);
    const held = czCmd(p, ['compozy-tick', '--places', '2', '--load-limit', '80', '--lang', lang], { load: 95 });
    assert.equal(held.code, 0, lang);
    assert.equal(calls(p, 'run').length, 0, lang);
    assert.equal(held.stdout, `${render(lang, 'roadmap-held-unordered', { id: 'a', load: 95, limit: 80 })}\n`, lang);
    for (const part of ['a', '95%', '80%']) assert.ok(held.stdout.includes(part), `${lang} names ${part}`);
    assert.doesNotMatch(held.stdout, /start anyway/i, lang);
    assert.doesNotMatch(held.stdout, /mesmo assim/i, lang);
  }
});

// Invariant (load-and-machines-stale-texts AC-3): the `next` decision, whose verb takes start anyway, keeps its offer. Layer: `roadmap-loop.mjs#decideRoadmap`. Suite: this file.
test('load-and-machines-stale-texts AC-3 next: a loaded machine\'s next prints roadmap-held with its offer to start anyway, in en and pt-BR', () => {
  const offer = { en: /Tell me to start anyway and it starts now\.$/, 'pt-BR': /Se quiser começar mesmo assim, é só dizer\.$/ };
  for (const lang of ['en', 'pt-BR']) {
    const root = projectWith(roadmapText('[ ] a'));
    putRun(root, { places: 3, placed: {} });
    const next = cmd(root, ['next', '--lang', lang, '--load-limit', '80'], { load: 95 });
    const line = `▸ ${render(lang, 'roadmap-held', { id: 'a', load: 95, limit: 80 })}`;
    assert.ok(events(next.stdout).includes(line), lang);
    assert.match(line, offer[lang], lang);
  }
});

test('roadmap-loop compozy tick: a line whose run is live fills a place even with its folder absent', async (t) => {
  const live = czRuns('devkit-change', czRun('cr-1', 'running', 'a'));
  const p = await czProject(t, { lines: ['[ ] a', '[ ] b'], replies: live });
  czTick(p, 1);
  assert.equal(calls(p, 'run').length, 0, 'a holds the one place');
  const q = await czProject(t, { lines: ['[ ] a', '[ ] b'], replies: live });
  czTick(q, 2);
  assert.deepEqual(calls(q, 'run').map((a) => inputsIn(a).change_id), ['b'], 'a is not started a second time');
});

test('roadmap-loop compozy tick: a line waits for a dependency that is not archived, and starts once it is archived on the default branch', async (t) => {
  const p = await czProject(t, { lines: ['[ ] a', '[ ] b (after: a)'] });
  czTick(p, 2);
  assert.deepEqual(calls(p, 'run').map((a) => inputsIn(a).change_id), ['a'], 'b waits for a');
  const q = await czProject(t, { lines: ['[ ] a', '[ ] b (after: a)'] });
  archive(q.root, 'a');
  czTick(q, 2);
  assert.deepEqual(calls(q, 'run').map((a) => inputsIn(a).change_id), ['b'], 'a is archived: b starts, with Claude Code closed');
});

test('roadmap-loop compozy tick: CompozyOS not reachable exits 3 with the reply and starts nothing', async (t) => {
  const p = await czProject(t, { daemon: false });
  const r = czTick(p, 2);
  assert.equal(r.code, 3);
  assert.match(r.stdout, /CompozyOS is not running/);
  assert.equal(calls(p, 'run').length, 0);
  const gone = await czProject(t, { replies: { 'loop runs': { code: 1, stderr: 'daemon refused\n' } } });
  assert.equal(czTick(gone, 2).code, 3);
});

test('roadmap-loop compozy state: exit 10 when every line is archived', async (t) => {
  const p = await czProject(t, { lines: ['[ ] a', '[ ] b'] });
  archive(p.root, 'a', 'b');
  const before = picture(p.root);
  const r = czState(p);
  assert.equal(r.code, 10, r.stdout);
  assert.equal(picture(p.root), before, 'writes nothing');
  assert.equal(calls(p, 'run').length, 0, 'starts nothing');
});

test('roadmap-loop compozy state: exit 0 while a change run is live or a line can start', async (t) => {
  const live = await czProject(t, { lines: ['[ ] a', '[ ] b (after: a)'], replies: czRuns('devkit-change', czRun('cr-1', 'running', 'a')) });
  assert.equal(czState(live).code, 0, 'a run is live');
  const ready = await czProject(t, { lines: ['[ ] a'] });
  assert.equal(czState(ready).code, 0, 'a ready line can start');
  assert.equal(calls(ready, 'run').length, 0);
});

test('roadmap-loop compozy state: exit 11 when nothing can start and no change run is live, saying what each open change needs', async (t) => {
  const p = await czProject(t, { lines: ['[ ] a', '[ ] b (after: a)'] });
  addOpen(p.root, 'a');
  const r = czState(p);
  assert.equal(r.code, 11, r.stdout);
  assert.match(r.stdout, /^a: .+\.$/m);
  assert.equal(calls(p, 'run').length, 0);
});

test('roadmap-loop compozy state: CompozyOS not reachable exits 3', async (t) => {
  const p = await czProject(t, { daemon: false });
  const r = czState(p);
  assert.equal(r.code, 3);
  assert.match(r.stdout, /CompozyOS is not running/);
});

test('roadmap-loop compozy status: the board and then the pending requests, or the reason CompozyOS cannot be reached', async (t) => {
  const plain = gitRepo({ config: 'schema: devkit\n', files: { 'openspec/roadmap.md': roadmapText('[ ] a', '[ ] b') } });
  const board = doStatus(plain).stdout;
  const ready = await czProject(t, { lines: ['[ ] a', '[ ] b'], replies: { 'loop requests': { stdout: { items: [{ id: 'q1' }, { id: 'q2' }] } } } });
  const withIt = czCmd(ready, ['status', ...FLAGS]);
  assert.equal(withIt.code, 0);
  assert.equal(withIt.stdout, `${board}${render('en', 'compozy-requests', { n: 2 })}\n`);
  const down = await czProject(t, { lines: ['[ ] a', '[ ] b'], daemon: false });
  const without = czCmd(down, ['status', ...FLAGS]);
  assert.equal(without.code, 0);
  assert.ok(without.stdout.startsWith(board));
  assert.match(without.stdout.slice(board.length), /CompozyOS is not running/);
});

test('roadmap-loop compozy status: on the Claude driver the board is unchanged and CompozyOS is never asked', async (t) => {
  const k = fakeCompozy(COMPOZY_READY);
  await k.daemon(t);
  const root = gitRepo({ config: 'schema: devkit\n', files: { 'openspec/roadmap.md': roadmapText('[ ] a') } });
  const r = cmd(root, ['status', ...FLAGS], { env: { ...cleanEnv, ...k.env } });
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.stdout, /CompozyOS/);
  assert.deepEqual(k.calls(), []);
});

// ================================================================ roadmap-sessions-upfront, phase 2: the change session's loop, places and the waiting icon (design D-6 to D-8, D-11)
const retroAct = (id = 'a') => endAct(id, 'waiting-for-owner', 'waiting-retro', {}, { stage: 'retro', stageTitle: 'Retro' });

// Class M (helper-conductor D-15): the gates the drive ends at: the place rule holds nothing at a gate, and the action stays the change loop's own for the drive to record its line (D-7).
test('upfront AC-7 helper-next: the grill, the plan approval and the retro answers take no place and come back as the change loop gave them', () => {
  const again = endAct('a', 'waiting-for-owner', 'waiting-approval-again', {}, { stage: 'approval', stageTitle: 'Plan approval' });
  for (const [action, gate] of [[grillAct('a'), 'grill'], [ownerAct('a'), 'approval'], [again, 'approval'], [retroAct('a'), 'retro']]) {
    const r = sd(action);
    assert.deepEqual(r.action, action, gate);
    assert.deepEqual([r.occupied, r.queued], [{}, {}], `no place is taken at the ${gate} gate`);
  }
});

test('upfront AC-7 helper-next: every other gate stays as the change loop gave it', () => {
  const ends = [
    endAct('a', 'waiting-for-owner', 'waiting-merge', { number: 1 }, { stage: 'delivery', stageTitle: 'Delivery' }),
    endAct('a', 'waiting-for-owner', 'waiting-pr-decision', {}, { stage: 'delivery', stageTitle: 'Delivery' }),
    endAct('a', 'waiting-for-owner', 'waiting-review-dispute', {}, { stage: 'review', stageTitle: 'Review' }),
    endAct('a', 'waiting-for-owner', 'waiting-by-hand', {}, { stage: 'implementation', stageTitle: 'Implementation' }),
    endAct('a', 'waiting-for-owner', 'waiting-mockup', {}, { stage: 'mockup', stageTitle: 'Mock-up' }),
  ];
  for (const action of ends) assert.deepEqual(sd(action).action, action, action.end.why);
});

// Class M (helper-conductor D-15): driven through `helper-next` of a conducted run: the plan waits at its approval with the owner's line and no place, and goes on once approval.md is written.
test('upfront AC-7 helper-next: the plan approval waits with no place and the drive goes on once approval.md is written', () => {
  const root = upChange({ run: conductedRun(['a'], { places: 1 }) });
  const held = helperNextOf(root, 'a');
  assert.deepEqual([held.kind, held.end.state, held.end.why], ['end', 'waiting-for-owner', 'waiting-approval']);
  assert.equal(stateOf(root).occupied?.a, undefined, 'a gate takes no place');
  approve(root);
  putRun(root, conductedRun(['a'], { places: 1 }));
  const a = helperNextOf(root, 'a');
  assert.deepEqual([a.kind, a.stage, a.icon], ['agent', 'implementation', '🛠️'], 'the approval was written: the change goes on');
  assert.deepEqual(Object.keys(stateOf(root).occupied), ['a'], 'and takes the place');
});

// lite-plan-approval T10 (D-9). Invariant (AC-6): the roadmap loop routes the short script's plan approval by the loop's `why`, as the full script's: `helper-next`
// of a conducted run on a flow 3 `devkit-lite` change asks the approval with no place and the short reply; a delegation in openspec/standing-answers.md answers
// its request through `record-delegated`; once approval.md records the plan the change goes on. No edit of roadmap-loop.mjs or the CompozyOS kit.
// Layer: the roadmap loop's `helper-next` and `record-delegated` over the change loop. Suite: roadmap-loop-followups.
function liteUpChange({ files = {}, run = conductedRun(['a'], { places: 1 }) } = {}) {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'), { config: 'schema: devkit-lite\nship:\n  devkit-lite: pr\n' });
  git(root, 'checkout', '-q', '-b', 'a');
  const c0 = git(root, 'rev-parse', 'HEAD');
  const dir = 'openspec/changes/a';
  const planned = { [`${dir}/.openspec.yaml`]: 'schema: devkit-lite\nx-devkit-flow: 3\n' };
  for (const stage of ['requirements', 'proposal', 'specs', 'tasks']) {
    planned[`${dir}/${PLAN_FILES[stage]}`] = `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n${stage === 'tasks' ? '# Tasks\n\n- [ ] 1.1 a\n' : `# ${stage}\n`}`;
  }
  put(root, { ...planned, ...files });
  commitAll(root, 'plan a');
  putRun(root, run);
  return root;
}
const approveByPlan = (root) => {
  const dir = join(root, 'openspec', 'changes', 'a');
  put(root, { 'openspec/changes/a/approval.md': `<!-- devkit-stage approval result=passed attempt=1 commit=none -->\n# Plan approval: a\n\n- Status: APPROVED\n- Plan: ${planDigest(dir)}\n` });
  commitAll(root, 'approve a');
};

test('lite-plan-approval T10 helper-next: a flow 3 lite change waits at the plan approval with the short reply and no place, and goes on once it is recorded', () => {
  const root = liteUpChange();
  const held = helperNextOf(root, 'a');
  assert.deepEqual([held.kind, held.end.state, held.end.why, held.stage], ['end', 'waiting-for-owner', 'waiting-approval', 'approval']);
  assert.equal(held.reply, render('en', 'short-plan-written', { id: 'a' }));
  assert.equal(held.detail.readiness, null);
  assert.match(held.detail.plan, /^sha256:[0-9a-f]{12}$/);
  assert.equal(stateOf(root).occupied?.a, undefined, 'a gate takes no place');
  approveByPlan(root);
  putRun(root, conductedRun(['a'], { places: 1 }));
  const a = helperNextOf(root, 'a');
  assert.deepEqual([a.kind, a.stage], ['agent', 'implementation'], 'the approval was recorded: the change goes on');
  assert.deepEqual(Object.keys(stateOf(root).occupied), ['a'], 'and takes the place');
});

test('lite-plan-approval T10 record-delegated: a delegation in the standing answers answers the plan approval request of a flow 3 lite change', () => {
  const root = liteUpChange({ files: { 'openspec/standing-answers.md': '## Delegations\n- approval: delegated to Kaue: "approve plans"\n' } });
  assert.equal(helperNextOf(root, 'a').end.why, 'waiting-approval');
  const draft = join(tmpFolder('devkit-lite-approval-draft-'), 'draft.md');
  writeFileSync(draft, '# Request: approve the plan of a\n\n## Question\n- Do you approve the plan?\n\n## Summary\nOne line.\n\n## Recommendation\nApprove it.\n');
  const asked = cmd(root, ['request', '--change', 'a', '--gate', 'approval', '--file', draft, ...FLAGS]);
  assert.equal(asked.code, 0, asked.stdout + asked.stderr);
  const r = cmd(root, ['record-delegated', '--change', 'a', '--gate', 'approval', ...FLAGS]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(jsonOf(r.stdout).words, 'delegated to Kaue in openspec/standing-answers.md:2: "approve plans"');
  assert.match(readFileSync(join(root, 'openspec', 'changes', 'a', 'requests', '1-approval.answer.md'), 'utf8'), /^<!-- devkit-answer by=delegated line=2 at=\S+ -->\n## Answer\ndelegated to Kaue/);
});

test('upfront AC-8 helper-next: a plan stage waits for an unarchived dependency with ⏳', () => {
  for (const stage of ['proposal', 'specs', 'design', 'tasks', 'readiness']) {
    const r = sd(agentAct('a', stage, { sessionTitle: '🏃 box-a · plan · a' }), { waitsFor: 'x' });
    const h = r.action;
    assert.deepEqual([h.kind, h.held.why, h.held.after, h.icon, h.sessionTitle, h.progressKey, h.stage], ['held', 'after', 'x', '⏳', '💤 box-a · plan · a', 'held/after', stage], stage);
    assert.equal(h.reply, render('en', 'session-held-after', { id: 'a', after: 'x' }));
  }
  // Not a plan stage that waits: the grill and the approval are the owner's, the build stages are placed, an end is shown as it is.
  assert.equal(sd(grillAct('a'), { waitsFor: 'x' }).action.kind, 'grill');
  assert.equal(sd(ownerAct('a'), { waitsFor: 'x' }).action.kind, 'end');
  assert.equal(sd(implAct('a'), { waitsFor: 'x' }).action.kind, 'agent', 'a build stage does not wait for a dependency');
  const blocked = endAct('a', 'blocked', 'not-delivered', { why: 'not-delivered', stage: 'Proposal' }, { stage: 'proposal', stageTitle: 'Proposal' });
  assert.deepEqual(sd(blocked, { waitsFor: 'x' }).action, blocked, 'an end is no stage to hold');
  assert.deepEqual(sd(agentAct('a', 'proposal'), { waitsFor: null }).action, agentAct('a', 'proposal'), 'no missing dependency: the stage goes on');
});
const MERGE_BASE = ['merge-base', '--change', 'b', '--lang', 'en'];

// Class M (helper-conductor D-15): the same invariant, driven through `helper-next` of a conducted run: the held change ends (it runs on, waiting), with its hold recorded and its claim released.
test('upfront AC-8 helper-next: the roadmap of the main checkout says which dependency is still unarchived', () => {
  const { root, wt } = upBase({ archive: false, conducted: true });
  const h = helperNextOf(wt, 'b');
  assert.deepEqual([h.kind, h.end, h.held?.after, h.icon, h.sessionTitle, h.state.title], ['end', { state: 'running', why: 'after' }, 'a', '⏳', undefined, '⏳ b'], JSON.stringify(h));
  const hold = stateOf(root).holds.b;
  assert.deepEqual([hold.kind, hold.params.after, stateOf(root).claims.b], ['after', 'a', undefined]);
});

test('upfront AC-8 helper-next: once the dependency is archived and not merged, the step merges the default branch', () => {
  const pure = sd(agentAct('b', 'proposal'), { notInHead: true });
  assert.deepEqual([pure.action.kind, pure.action.step, pure.action.stage, pure.action.progressKey], ['session', 'merge-base', 'proposal', 'proposal/merge-base@abc123']);
  assert.deepEqual(pure.action.detail.command, ['node', join(HOOKS_DIR, 'roadmap-loop.mjs'), 'merge-base', '--change', 'b', '--lang', 'en']);
  assert.equal(sd(agentAct('b', 'proposal'), { notInHead: true, lang: 'pt-BR' }).action.detail.command.at(-1), 'pt-BR');
  // None when the plan is begun, when nothing is missing from the tree, when a dependency is still missing (it waits first) and outside the plan.
  assert.equal(sd(agentAct('b', 'proposal'), { notInHead: true, hasProposal: true }).action.kind, 'agent');
  assert.equal(sd(agentAct('b', 'proposal'), { notInHead: false }).action.kind, 'agent');
  assert.equal(sd(agentAct('b', 'proposal'), { notInHead: true, waitsFor: 'a' }).action.held.why, 'after');
  assert.equal(sd(implAct('b'), { notInHead: true }).action.kind, 'agent');
  // In a scratch repository: the step comes, then the merge brings the archive folder and the step goes.
  const { wt } = upBase({ conducted: true });
  const step = helperNextOf(wt, 'b');
  assert.deepEqual([step.kind, step.step, step.stage], ['session', 'merge-base', 'proposal'], JSON.stringify(step));
  const merged = cmd(wt, MERGE_BASE, { env: upGitEnv });
  assert.equal(merged.code, 0, merged.stdout + merged.stderr);
  const after = helperNextOf(wt, 'b');
  assert.deepEqual([after.kind, after.stage], ['agent', 'proposal'], 'the plan is written from the code of that day');
  // A plan begun is not merged again.
  const begun = upBase({ conducted: true });
  put(begun.wt, { 'openspec/changes/b/proposal.md': '# proposal\n' });
  commitAll(begun.wt, 'proposal');
  assert.notEqual(helperNextOf(begun.wt, 'b').step, 'merge-base');
});

test('upfront AC-8 merge-base: merges origin\'s default branch, and on a conflict aborts and exits 3 with base-conflict', () => {
  const { wt } = upBase();
  const r = cmd(wt, MERGE_BASE, { env: upGitEnv });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.ok(git(wt, 'ls-tree', '-r', '--name-only', 'HEAD').split('\n').includes('openspec/changes/archive/2026-11-01-a/proposal.md'), 'the archive folder is in the branch');
  assert.equal(git(wt, 'status', '--porcelain'), '');
  const clash = upBase({ conflict: true });
  const head = git(clash.wt, 'rev-parse', 'HEAD');
  const c = cmd(clash.wt, MERGE_BASE, { env: upGitEnv });
  assert.equal(c.code, 3, c.stdout);
  const out = JSON.parse(c.stdout);
  assert.equal(out.why, 'base-conflict');
  assert.match(out.reply, /the default branch could not be merged into it/);
  assert.equal(out.version, 1);
  assert.equal(git(clash.wt, 'rev-parse', 'HEAD'), head, 'the branch is as it was');
  assert.equal(git(clash.wt, 'status', '--porcelain'), '', 'the merge was undone');
  assert.throws(() => git(clash.wt, 'rev-parse', '-q', '--verify', 'MERGE_HEAD'), 'no merge is left half done');
  assert.equal(readFileSync(join(clash.wt, 'notes.txt'), 'utf8'), 'b side\n');
  assert.equal(cmd(clash.wt, ['merge-base', '--lang', 'en'], { env: upGitEnv }).code, 3, 'it needs the change');
});

test('upfront AC-9 place: a free place is claimed', () => {
  const r = loopModule.placeDecision({ id: 'a', places: 2, occupied: { b: { at: AT } }, queued: { a: { at: '2026-11-21T09:00:00.000Z', why: 'place' } }, load: 10, limit: 80, anyway: [], now: AT });
  assert.equal(r.claimed, true);
  assert.deepEqual(r.occupied, { b: { at: AT }, a: { at: AT } });
  assert.deepEqual(r.queued, {}, 'it leaves the queue');
  const given = { occupied: {}, queued: {}, anyway: ['a'] };
  loopModule.placeDecision({ id: 'a', places: 1, ...given, load: 10, limit: 80, now: AT });
  assert.deepEqual(given, { occupied: {}, queued: {}, anyway: ['a'] }, 'the facts given are not changed');
});

test('upfront AC-9 place: no free place queues the change with why place', () => {
  const r = loopModule.placeDecision({ id: 'a', places: 1, occupied: { b: { at: AT } }, queued: {}, load: 10, limit: 80, anyway: [], now: AT });
  assert.deepEqual([r.claimed, r.why, r.occupied, r.queued], [false, 'place', { b: { at: AT } }, { a: { at: AT, why: 'place' } }]);
  const again = loopModule.placeDecision({ id: 'a', places: 1, occupied: { b: { at: AT } }, queued: r.queued, load: 10, limit: 80, anyway: [], now: '2026-11-21T11:00:00.000Z' });
  assert.deepEqual(again.queued, { a: { at: AT, why: 'place' } }, 'it keeps the time it first queued');
});

test('upfront AC-9 place: a loaded machine queues it with why load', () => {
  const r = loopModule.placeDecision({ id: 'a', places: 2, occupied: {}, queued: {}, load: 95, limit: 80, anyway: [], now: AT });
  assert.deepEqual([r.claimed, r.why, r.occupied, r.queued], [false, 'load', {}, { a: { at: AT, why: 'load' } }]);
  const edge = loopModule.placeDecision({ id: 'a', places: 2, occupied: {}, queued: {}, load: 80, limit: 80, anyway: [], now: AT });
  assert.equal(edge.claimed, false, 'the limit itself is loaded');
  const both = loopModule.placeDecision({ id: 'a', places: 1, occupied: { b: { at: AT } }, queued: {}, load: 95, limit: 80, anyway: [], now: AT });
  assert.equal(both.why, 'place', 'no place wins over the load');
});

test('upfront AC-9 place: start anyway claims despite the load once', () => {
  const r = loopModule.placeDecision({ id: 'a', places: 2, occupied: {}, queued: { a: { at: AT, why: 'load' } }, load: 95, limit: 80, anyway: ['a', 'c'], now: AT });
  assert.equal(r.claimed, true);
  assert.deepEqual([r.anyway, r.queued, Object.keys(r.occupied)], [['c'], {}, ['a']], 'the permission is used up; another change\'s stays');
  const second = loopModule.placeDecision({ id: 'a', places: 2, occupied: {}, queued: {}, load: 95, limit: 80, anyway: r.anyway, now: AT });
  assert.equal(second.claimed, false, 'held again the next time');
  const full = loopModule.placeDecision({ id: 'a', places: 1, occupied: { b: { at: AT } }, queued: {}, load: 95, limit: 80, anyway: ['a'], now: AT });
  assert.deepEqual([full.claimed, full.why, full.anyway], [false, 'place', ['a']], 'it does not make a place');
});

test('upfront AC-9 place: an earlier queued change goes first', () => {
  const queued = { b: { at: '2026-11-21T09:00:00.000Z', why: 'place' }, c: { at: '2026-11-21T11:00:00.000Z', why: 'place' } };
  const a = loopModule.placeDecision({ id: 'a', places: 2, occupied: { x: { at: AT } }, queued, load: 10, limit: 80, anyway: [], now: AT });
  assert.deepEqual([a.claimed, a.why], [false, 'place'], 'b queued before a and takes the one free place');
  const b = loopModule.placeDecision({ id: 'b', places: 2, occupied: { x: { at: AT } }, queued, load: 10, limit: 80, anyway: [], now: AT });
  assert.equal(b.claimed, true);
  const c = loopModule.placeDecision({ id: 'c', places: 3, occupied: { x: { at: AT } }, queued: { b: queued.b }, load: 10, limit: 80, anyway: [], now: AT });
  assert.equal(c.claimed, true, 'two places free, one change ahead');
  const later = loopModule.placeDecision({ id: 'a', places: 2, occupied: { x: { at: AT } }, queued: { c: queued.c }, load: 10, limit: 80, anyway: [], now: '2026-11-21T10:00:00.000Z' });
  assert.equal(later.claimed, true, 'a change queued later does not go first');
});

test('upfront AC-9 helper-next: an implementation step claims a place and the delivery releases it', () => {
  const claimed = sd(implAct('a'));
  assert.deepEqual(claimed.action, implAct('a'), 'the action goes on unchanged');
  assert.deepEqual(claimed.occupied, { a: { at: AT } });
  for (const action of [implAct('a'), agentAct('a', 'unit-tests'), agentAct('a', 'e2e-tests'), agentAct('a', 'evidence'), sessionAct('a', 'review')]) {
    assert.equal(sd(action).action.kind === 'held', false, action.stage);
    assert.deepEqual(Object.keys(sd(action).occupied), ['a'], `${action.stage} holds a place`);
  }
  const kept = sd(implAct('a'), { occupied: { a: { at: '2026-11-21T08:00:00.000Z' }, b: { at: AT } }, places: 1 });
  assert.deepEqual([kept.action.kind, kept.occupied.a.at], ['agent', '2026-11-21T08:00:00.000Z'], 'a change that has its place keeps it and its time');
  const delivery = endAct('a', 'waiting-on-github', 'waiting-github', { what: 'merge' }, { stage: 'delivery', stageTitle: 'Delivery' });
  const released = sd(delivery, { occupied: { a: { at: AT }, b: { at: AT } }, queued: { a: { at: AT, why: 'load' } } });
  assert.deepEqual(released.action, delivery);
  assert.deepEqual([released.occupied, released.queued], [{ b: { at: AT } }, {}], 'the place and the queue entry of a are gone');
  const plan = sd(agentAct('a', 'proposal'), { occupied: { a: { at: AT } } });
  assert.deepEqual(plan.occupied, {}, 'a stage in another part holds no place');
});

test('upfront AC-9 helper-next: a blocked change in its implementation keeps its place', () => {
  const blocked = endAct('a', 'blocked', 'tests-red', { why: 'tests-red', phase: 1 }, { stage: 'implementation', stageTitle: 'Implementation' });
  const r = sd(blocked, { occupied: { a: { at: AT } } });
  assert.deepEqual(r.action, blocked);
  assert.deepEqual(r.occupied, { a: { at: AT } });
  const owner = endAct('a', 'waiting-for-owner', 'waiting-by-hand', {}, { stage: 'implementation', stageTitle: 'Implementation' });
  assert.deepEqual(sd(owner, { occupied: { a: { at: AT } } }).occupied, { a: { at: AT } }, 'also at an owner gate there');
  assert.deepEqual(sd(blocked, {}).occupied, {}, 'a blocked change that never had a place takes none');
});

test('upfront AC-9 helper-next: the archived end releases the place', () => {
  const r = sd(archivedAct('a'), { occupied: { a: { at: AT }, b: { at: AT } }, queued: { a: { at: AT, why: 'place' } } });
  assert.equal(r.action.end.state, 'archived');
  assert.deepEqual([r.occupied, r.queued], [{ b: { at: AT } }, {}]);
});

test('upfront AC-9 helper-next: no free place or a loaded machine holds the change with why place or load', () => {
  const full = sd(implAct('a', { sessionTitle: '🏃 box-a · build · a' }), { occupied: { b: { at: AT }, c: { at: AT } }, places: 2 });
  const h = full.action;
  assert.deepEqual([h.kind, h.held.why, h.icon, h.sessionTitle, h.progressKey, h.stage, h.stageTitle], ['held', 'place', '⏳', '💤 box-a · build · a', 'held/place', 'implementation', 'Implementation']);
  assert.equal(h.reply, render('en', 'session-held-place', { id: 'a', places: 2 }));
  assert.deepEqual(full.queued, { a: { at: AT, why: 'place' } });
  assert.deepEqual(full.occupied, { b: { at: AT }, c: { at: AT } });
  const loaded = sd(implAct('a'), { load: 91, limit: 80 });
  assert.deepEqual([loaded.action.held.why, loaded.action.progressKey], ['load', 'held/load']);
  assert.equal(loaded.action.reply, render('en', 'session-held-load', { id: 'a', load: 91, limit: 80 }));
  assert.deepEqual(loaded.queued, { a: { at: AT, why: 'load' } });
  const anyway = sd(implAct('a'), { load: 91, limit: 80, anyway: ['a'], queued: { a: { at: AT, why: 'load' } } });
  assert.deepEqual([anyway.action.kind, anyway.anyway, anyway.queued], ['agent', [], {}]);
});

// A session transcript the budget reads (change-budget): the run line of `a`, then one assistant turn that spent `input` tokens.
function upBudgetEnv(input) {
  const base = tmpFolder('devkit-upfront-budget-');
  const line = (extra) => JSON.stringify({ parentUuid: null, isSidechain: false, userType: 'external', sessionId: 'sess-up-budget', uuid: 'uuid-0001', timestamp: '2026-11-20T10:00:00.000Z', ...extra });
  const text = 'devkit-run: a\n{"version":1}';
  const lines = [
    line({ type: 'user', message: { role: 'user', content: [{ tool_use_id: 'toolu-0001', type: 'tool_result', content: text, is_error: false }] }, toolUseResult: { stdout: text, stderr: '', interrupted: false, isImage: false, noOutputExpected: false } }),
    line({ type: 'assistant', timestamp: '2026-11-20T10:01:00.000Z', message: { role: 'assistant', id: 'msg-1', content: [{ type: 'text', text: 'working' }], usage: { input_tokens: input, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } }),
  ];
  mkdirSync(join(base, 'projects', 'p'), { recursive: true });
  writeFileSync(join(base, 'projects', 'p', 'sess-up-budget.jsonl'), `${lines.join('\n')}\n`);
  return { ...cleanEnv, CLAUDE_CONFIG_DIR: base, CLAUDE_CODE_SESSION_ID: 'sess-up-budget' };
}

// Class M (helper-conductor D-15): driven through `helper-next`: at the cap the end is the budget's, and the place the change holds is kept.
test('upfront budget helper-next: at the cap the budget end is printed and the place is kept', () => {
  const root = upChange({ run: conductedRun(['a'], { places: 1, occupied: { a: { at: AT } } }), files: { 'openspec/changes/a/.openspec.yaml': 'schema: devkit\ndevkit:\n  budget: 1000\n' } });
  approve(root);
  const env = upBudgetEnv(5000);
  const r = cmd(root, ['helper-next', '--change', 'a', '--session', 'T1', ...FLAGS], { env });
  assert.equal(r.code, 1, r.stdout);
  assert.deepEqual(r.stdout.split('\n').slice(0, 2), ['devkit-run: a', 'devkit-end: a waiting-for-owner']);
  assert.equal(jsonOf(r.stdout).end.why, 'waiting-budget');
  assert.deepEqual([stateOf(root).occupied, stateOf(root).queued?.a], [{ a: { at: AT } }, undefined], 'the place is kept and nothing is queued');
  putRun(root, conductedRun(['a'], { places: 1, occupied: { a: { at: AT } } }));
  const under = cmd(root, ['helper-next', '--change', 'a', '--session', 'T1', ...FLAGS], { env: upBudgetEnv(10) });
  assert.equal(under.code, 0, under.stdout);
  assert.equal(jsonOf(under.stdout).kind, 'agent', 'below the cap the hand-off goes on');
});

test('upfront AC-9 helper-next: a stage that is no gate, no hold and no end comes as the change loop gave it, but for its title and the cap sentence, and writes the place', () => {
  const asked = (root) => nextAction(root, 'a', { env: cleanEnv, lang: 'en', gh: OFFLINE });
  const root = upChange({ run: conductedRun(['a'], { capacity: { suites: 1, gates: 2, concurrency: 4, at: AT } }) });
  approve(root);
  const loop = asked(root);
  const { sessionTitle, ...expected } = loop;
  const got = helperNextOf(root, 'a');
  assert.deepEqual({ ...got, brief: undefined }, { ...expected, brief: undefined });
  assert.ok(got.brief.startsWith(loop.brief), 'the brief is the change loop\'s, with the cap sentence after it');
  assert.deepEqual(Object.keys(stateOf(root).occupied), ['a'], 'the implementation holds its place');
  const owner = upChange({ run: conductedRun(['a']) });
  assert.equal(helperNextOf(owner, 'a').kind, 'end', 'a plan waiting for approval is an end for the owner (its line), not a stage');
});

test('upfront AC-10 helper-next: a held change is titled with the waiting mark 💤 and a claimed one keeps its own title', () => {
  assert.equal(changeLoopModule.WAIT_ICON, '⏳');
  const act = { ...implAct('a'), icon: '🛠️', sessionTitle: '🏃 box-a · build · a' };
  for (const [name, r] of [['place', sd(act, { occupied: { b: { at: AT } } })], ['load', sd(act, { load: 95 })], ['after', sd({ ...agentAct('a', 'proposal'), icon: '📝', sessionTitle: '🏃 box-a · plan · a' }, { waitsFor: 'x' })]]) {
    assert.deepEqual([r.action.icon, r.action.sessionTitle], ['⏳', `💤 box-a · ${name === 'after' ? 'plan' : 'build'} · a`], name);
  }
  const gate = sd({ ...ownerAct('a'), icon: '📝', sessionTitle: '🙋 box-a · plan · a' });
  assert.deepEqual([gate.action.icon, gate.action.sessionTitle], ['📝', '🙋 box-a · plan · a'], 'an owner gate is no hold: the action with its own icon and title');
  assert.deepEqual(sd(act).action, act, 'claimed: the action with its own icon and title again');
});

test('upfront AC-9 messages: the held and base-conflict messages exist in both languages and name no stage or step', () => {
  const params = { id: 'a', gate: 'approval', places: 2, load: 91, limit: 80, after: 'b', error: 'x' };
  for (const lang of ['en', 'pt-BR']) {
    for (const key of ['session-held-place', 'session-held-load', 'session-held-after']) {
      const text = render(lang, key, params);
      assert.ok(text.includes('a') && text.length > 20, `${lang} ${key}`);
      assert.doesNotMatch(text, /session-next|merge-base|progressKey|\.md\b|--/, `${lang} ${key} names no mechanism`);
    }
    assert.match(render(lang, 'blocked', { id: 'a', why: 'base-conflict', error: 'CONFLICT' }), /CONFLICT/);
  }
  assert.equal(render('en', 'session-held-load', params), 'a waits: the processor is at 91% (limit 80%).');
});

// ================================================================ roadmap-sessions-upfront, phase 3: the coordinating session and the periodic check (design D-2, D-3, D-5, D-9, D-11)

// Class E (helper-conductor D-15): the grills of a run that is not conducted are asked in the coordinating session in roadmap order, one change at a time.
test('upfront AC-4 decide: the grills of the run are asked in roadmap order, one change at a time, with their gate line', () => {
  const facts = (over = {}) => world({ lines: ['[ ] a', '[ ] b'], places: 2, actions: { a: grillAct('a'), b: grillAct('b') }, announced: { a: 'started', b: 'started' }, ...over });
  const r = decideRoadmap(facts());
  assert.deepEqual([r.ask.change, r.ask.kind, r.ask.action.stage], ['a', 'grill', 'requirements']);
  assert.deepEqual(r.actions, [], 'no change is asked to ask');
  assert.deepEqual(r.lines, [gateLine('a', 'grill'), gateLine('b', 'grill')]);
  assert.equal(r.state.asking, 'a');
  const staying = decideRoadmap(facts({ asking: 'b' }));
  assert.equal(staying.ask.change, 'b', 'the head stays while it waits');
  const others = decideRoadmap(facts({ lines: ['[ ] a', '[ ] b'], actions: { a: agentAct('a'), b: grillAct('b') } }));
  assert.deepEqual([others.ask.change, others.lines], ['b', [gateLine('b', 'grill', true)]], 'another change under way: the others go on');
  assert.equal(decideRoadmap(facts({ stopping: true })).ask, null, 'a stop asks nothing');
});

// Class E (helper-conductor D-15): in a run that is not conducted every owner gate is asked in the coordinating session, the merge left to the owner included.
test('upfront AC-7 decide: a plan approval and the retro answers are asked here, in roadmap order, one change at a time', () => {
  const facts = (over = {}) => world({ lines: ['[ ] a', '[ ] b'], places: 2, actions: { a: ownerAct('a'), b: retroAct('b') }, announced: { a: 'started', b: 'started' }, ...over });
  const r = decideRoadmap(facts());
  assert.deepEqual([r.ask.change, r.ask.kind], ['a', 'gate']);
  assert.equal(r.ask.action.end.why, 'waiting-approval');
  assert.deepEqual(r.lines, [gateLine('a', 'approval', false), gateLine('b', 'retro', false)]);
  const second = decideRoadmap(facts({ asking: 'b' }));
  assert.equal(second.ask.change, 'b');
  const again = endAct('a', 'waiting-for-owner', 'waiting-approval-again', {}, { stage: 'approval', stageTitle: 'Plan approval' });
  assert.equal(decideRoadmap(facts({ actions: { a: again, b: retroAct('b') } })).ask.change, 'a', 'a plan approved again is asked again');
});

// Class M (helper-conductor D-15): the `push` verb is what survives; the push action `next` gave a run with a session per change is gone, the drive's session pushes with it (D-13).
test('upfront AC-12 push: the push commits and pushes requirements.md, and a plan approved is pushed with the plan files', () => {
  const { root, origin } = upPushed();
  const sent = cmd(root, ['push', '--change', 'a', '--what', 'grill', '--lang', 'en'], PUSH_OPTS);
  assert.equal(sent.code, 0, sent.stdout + sent.stderr);
  assert.match(git(origin, 'show', 'a:openspec/changes/a/requirements.md'), /devkit-stage requirements result=passed/, 'the branch on origin holds the passed grill');
  // The owner approves the plan: approval.md is written (not committed) and the plan files go with it.
  put(root, { 'openspec/changes/a/approval.md': '<!-- devkit-stage approval result=passed attempt=1 commit=none -->\n# Plan approval: a\n\n- Status: APPROVED\n' });
  const sentPlan = cmd(root, ['push', '--change', 'a', '--what', 'plan', '--lang', 'en'], PUSH_OPTS);
  assert.equal(sentPlan.code, 0, sentPlan.stdout + sentPlan.stderr);
  for (const file of ['approval.md', 'proposal.md', 'design.md', 'tasks.md', 'readiness.md', 'requirements.md', 'specs/s/spec.md']) {
    assert.ok(git(origin, 'ls-tree', '-r', '--name-only', 'a').split('\n').includes(`openspec/changes/a/${file}`), `${file} is on origin`);
  }
  assert.equal(git(root, 'status', '--porcelain'), '', 'the push committed the approval');
});

test('upfront AC-12 push: a failed push exits 3 with its reply, and a push names grill, plan or open', () => {
  const { root } = upPushed({ remote: 'missing' });
  const failed = cmd(root, ['push', '--change', 'a', '--what', 'grill', '--lang', 'en'], PUSH_OPTS);
  assert.equal(failed.code, 3, failed.stdout);
  const j = JSON.parse(failed.stdout);
  assert.match(j.reply, /^The branch of a could not be pushed: .+\. I try again at a later decision\.$/);
  assert.equal(cmd(root, ['push', '--change', 'a', '--what', 'other', '--lang', 'en'], PUSH_OPTS).code, 3, 'a push names grill, plan or open');
});

// The test `upfront AC-13 run: --cron is recorded and asks for the check, and a run from another session asks for its own` is class R (helper-conductor D-15): `run` takes no --cron since task 2.4.
