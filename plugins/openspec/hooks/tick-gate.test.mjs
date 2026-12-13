// node scripts/test-suite.mjs plugins/openspec/hooks/tick-gate.test.mjs
// helper-conductor D-3 and D-4 (AC-3): the tick's prompt hook `tick-gate.mjs` and the functions it calls (`commonDirOf`, `localRunFilePath`,
// `localRunFiles` of `guard.mjs`; `localFacts`, `tickReady` of `run-file.mjs`, since task 2.1). The unit cases build run objects and fixture run files; the process
// cases run the hook with a payload on stdin, on one fixture repository (a main checkout, two linked worktrees, one removed folder)
// and with a PATH whose `git` and `gh` exit 1, so the hook is shown to start neither. Every fixture is a folder of the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, rmSync, realpathSync, chmodSync, existsSync, symlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { git, GIT_ENV, cmd, FLAGS } from './test-fixtures.mjs';
import { commonDirOf, localRunFilePath, localRunFiles, findRoot } from './guard.mjs';
import { localFacts, tickReady, runFiles, DEFAULT_LIMIT } from './run-file.mjs';
import { normalizeLang } from './change-loop.mjs';

const HOOK = join(dirname(fileURLToPath(import.meta.url)), 'tick-gate.mjs');
const NOW = Date.parse('2026-11-28T16:00:00.000Z');
const minutes = (n) => new Date(NOW + n * 60_000).toISOString();
const LIVE = { session: 's1', at: minutes(-5), heartbeat: minutes(-1) };
const STALE = { session: 's2', at: minutes(-600), heartbeat: minutes(-300) };
const TASK = { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: minutes(-60) };

const run = (over = {}) => ({
  task: TASK, ended: null, queue: [], claims: {}, holds: {}, ownerWaits: {}, train: null, places: 1, stopping: false, anyway: [], occupied: {}, ...over,
});
const facts = (over = {}) => ({ archived: new Set(), open: new Set(), load: 10, limit: 80, heldPlaces: 0, escalationsAnswered: new Set(), train: null, trainOwnerWait: false, boarded: false, ...over });
const ready = (r, f = facts()) => tickReady(r, f, NOW);
const hold = (kind, over = {}) => ({ kind, at: minutes(-20), recheckAt: null, params: {}, ...over });

// ---------------------------------------------------------------- tickReady (D-3)

test('tick-gate AC-3 rule 1: no task is no-task, before the task is installed and after the run ended', () => {
  assert.deepEqual(ready(run({ task: null, queue: ['a'] })), { ready: null, why: 'no-task' });
  assert.deepEqual(ready(run({ task: null, queue: ['a'], ended: { why: 'done', at: minutes(-1), task: TASK.id } })), { ready: null, why: 'no-task' });
});

test('tick-gate AC-3 rule 2: stopping with a live claim or a live train claim is stopping-busy, with neither it is stopping', () => {
  assert.equal(ready(run({ stopping: true, queue: ['a'], claims: { a: LIVE } })).why, 'stopping-busy');
  assert.equal(ready(run({ stopping: true, queue: ['a'] }), facts({ train: { claim: LIVE, hold: null } })).why, 'stopping-busy');
  assert.deepEqual(ready(run({ stopping: true, queue: ['a'] })), { ready: null, why: 'stopping' });
  assert.equal(ready(run({ stopping: true, queue: ['a'], claims: { a: STALE } })).why, 'stopping');
});

test('tick-gate AC-3 rule 3: every queued id archived, or held archived or skipped, is done', () => {
  assert.deepEqual(ready(run({ queue: ['a', 'b'] }), facts({ archived: new Set(['a', 'b']) })), { ready: null, why: 'done' });
  assert.equal(ready(run({ queue: ['a', 'b'], holds: { a: hold('archived'), b: hold('skipped') } })).why, 'done');
  assert.equal(ready(run({ queue: ['a', 'b'], holds: { b: hold('skipped') } }), facts({ archived: new Set(['a']) })).why, 'done');
  assert.notEqual(ready(run({ queue: ['a', 'b'], holds: { a: hold('skipped') } })).why, 'done');
});

test('tick-gate AC-3 rule 4: live claims at the number of places is helpers-full, a stale claim is not a live one', () => {
  assert.deepEqual(ready(run({ queue: ['a', 'b'], claims: { a: LIVE } })), { ready: null, why: 'helpers-full' });
  assert.equal(ready(run({ queue: ['a', 'b'], claims: { a: STALE } })).ready, 'a');
  assert.equal(ready(run({ queue: ['a', 'b'], claims: { a: LIVE }, places: 2 })).ready, 'b');
  assert.equal(ready(run({ queue: ['a'], claims: { a: { ...LIVE, heartbeat: 'not a time' } } })).ready, 'a');
});

test('tick-gate AC-3 rule 5: the first queued item with no hold is ready, a claimed or archived one is skipped, in order', () => {
  assert.deepEqual(ready(run({ queue: ['a'] })), { ready: 'a', why: 'ready' });
  assert.equal(ready(run({ queue: ['a', 'b', 'c'], places: 2, claims: { a: LIVE } }), facts({ archived: new Set(['b']) })).ready, 'c');
  assert.equal(ready(run({ queue: ['b', 'a'] })).ready, 'b');
});

test('tick-gate AC-3 rule 5: a queue entry that is no change id is skipped', () => {
  assert.equal(ready(run({ queue: ['../etc', '', 7, 'a'] })).ready, 'a');
  assert.deepEqual(ready(run({ queue: ['../etc', 'a'] }), facts({ archived: new Set(['a']) })), { ready: null, why: 'done' });
});

test('tick-gate AC-3 rule 5 delegated: a delegated hold is ready', () => {
  assert.equal(ready(run({ queue: ['a'], holds: { a: hold('delegated') } })).ready, 'a');
});

test('tick-gate AC-3 rule 5 github, after, elsewhere: ready at recheckAt and not before', () => {
  for (const kind of ['github', 'after', 'elsewhere']) {
    assert.equal(ready(run({ queue: ['a'], holds: { a: hold(kind, { recheckAt: minutes(-1) }) } })).ready, 'a', kind);
    assert.equal(ready(run({ queue: ['a'], holds: { a: hold(kind, { recheckAt: minutes(5) }) } })).why, 'nothing-ready', kind);
    assert.equal(ready(run({ queue: ['a'], holds: { a: hold(kind, { recheckAt: minutes(0) }) } })).ready, 'a', `${kind} at the instant`);
  }
});

test('tick-gate AC-3 rule 5 place: ready while the held places are fewer than the run\'s places', () => {
  const r = run({ queue: ['a'], places: 2, holds: { a: hold('place') } });
  assert.equal(ready(r, facts({ heldPlaces: 1 })).ready, 'a');
  assert.equal(ready(r, facts({ heldPlaces: 2 })).why, 'nothing-ready');
});

test('tick-gate AC-3 rule 5 load: ready under the limit, or when the id is in anyway', () => {
  const r = run({ queue: ['a'], holds: { a: hold('load') } });
  assert.equal(ready(r, facts({ load: 79, limit: 80 })).ready, 'a');
  assert.equal(ready(r, facts({ load: 80, limit: 80 })).why, 'nothing-ready');
  assert.equal(ready({ ...r, anyway: ['a'] }, facts({ load: 300, limit: 80 })).ready, 'a');
});

test('tick-gate AC-3 rule 5 owner: ready once the owner line of the item is gone', () => {
  const waits = { a: { gate: 'merge', questions: [], request: null, summary: null, at: minutes(-9), shown: [], pushedAt: null } };
  assert.equal(ready(run({ queue: ['a'], holds: { a: hold('owner') }, ownerWaits: waits })).why, 'nothing-ready');
  assert.equal(ready(run({ queue: ['a'], holds: { a: hold('owner') } })).ready, 'a');
});

test('tick-gate AC-3 rule 5 escalated: ready once the answer file and the Reopened item exist', () => {
  const r = run({ queue: ['a'], holds: { a: hold('escalated', { params: { request: '1-decision' } }) } });
  assert.equal(ready(r).why, 'nothing-ready');
  assert.equal(ready(r, facts({ escalationsAnswered: new Set(['a']) })).ready, 'a');
});

test('tick-gate AC-3 rule 5 blocked, boarded, archived, skipped: never ready for the change itself', () => {
  for (const kind of ['blocked', 'archived', 'skipped']) {
    assert.equal(ready(run({ queue: ['a', 'b'], holds: { a: hold(kind) } })).ready, 'b', kind);
    assert.equal(ready(run({ queue: ['a'], holds: { a: hold(kind) } })).ready, null, kind);
  }
  const boarded = run({ queue: ['a'], holds: { a: hold('boarded') } });
  assert.deepEqual(ready(boarded, facts({ boarded: true, train: { claim: LIVE, hold: null } })), { ready: null, why: 'nothing-ready' });
});

test('tick-gate AC-3 rule 4a: a boarded hold with no live train claim and no train hold makes @train ready, before any change', () => {
  const r = run({ queue: ['a', 'b'], places: 2, holds: { b: hold('boarded') } });
  const boarded = (train = null) => facts({ boarded: true, train });
  assert.deepEqual(ready(r, boarded()), { ready: '@train', why: 'train' });
  assert.equal(ready(r, boarded({ claim: null, hold: null })).ready, '@train');
  assert.equal(ready(r, boarded({ claim: STALE, hold: null })).ready, '@train');
  assert.equal(ready(r, boarded({ claim: LIVE, hold: null })).ready, 'a');
});

test('tick-gate AC-3 rule 4a train.hold: github at recheckAt, owner once @train\'s line is gone, else the train waits', () => {
  const r = run({ queue: ['a'], holds: { a: hold('boarded') } });
  const on = (trainHold, trainOwnerWait = false) => facts({ boarded: true, train: { claim: null, hold: trainHold }, trainOwnerWait });
  assert.equal(ready(r, on({ kind: 'github', at: minutes(-12), recheckAt: minutes(-2) })).ready, '@train');
  assert.equal(ready(r, on({ kind: 'github', at: minutes(-1), recheckAt: minutes(9) })).why, 'nothing-ready');
  assert.equal(ready(r, on({ kind: 'owner', at: minutes(-3), recheckAt: null }, true)).why, 'nothing-ready');
  assert.equal(ready(r, on({ kind: 'owner', at: minutes(-3), recheckAt: null })).ready, '@train');
});

test('tick-gate AC-3 rule 4a: the train does not dispatch when the places are full, nor when nothing is boarded', () => {
  assert.equal(ready(run({ queue: ['a', 'b'], claims: { a: LIVE }, holds: { b: hold('boarded') } }), facts({ boarded: true })).why, 'helpers-full');
  assert.equal(ready(run({ queue: ['a'] })).ready, 'a');
});

test('tick-gate AC-3 rules 2 and 4a read facts.train, facts.trainOwnerWait and facts.boarded, never run.train', () => {
  const r = run({ queue: ['a', 'b'], places: 2, holds: { b: hold('boarded') }, train: { claim: LIVE, hold: null }, ownerWaits: { '@train': { gate: 'merge' } } });
  assert.equal(ready(r).ready, 'a', 'a run.train and a run.holds boarded alone dispatch no train and block none');
  assert.equal(ready({ ...r, stopping: true }).why, 'stopping', 'a run.train claim does not make a stopping run busy');
  assert.equal(ready(run({ queue: ['a'] }), facts({ boarded: true })).ready, '@train', 'facts.boarded alone makes the train ready');
});

test('tick-gate AC-3 rule 6: nothing ready is nothing-ready', () => {
  assert.deepEqual(ready(run({ queue: ['a'], holds: { a: hold('blocked') } })), { ready: null, why: 'nothing-ready' });
});

test('tick-gate AC-3 claims: DEVKIT_CLAIM_STALE_MS from 1000 up replaces the two hours, anything else is ignored', () => {
  const claim = { session: 's', at: minutes(-9), heartbeat: minutes(-5) };
  const r = run({ queue: ['a'], claims: { a: claim } });
  const before = process.env.DEVKIT_CLAIM_STALE_MS;
  try {
    assert.equal(ready(r).why, 'helpers-full');
    process.env.DEVKIT_CLAIM_STALE_MS = '60000';
    assert.equal(ready(r).ready, 'a');
    for (const bad of ['999', '1.5', 'x', '']) {
      process.env.DEVKIT_CLAIM_STALE_MS = bad;
      assert.equal(ready(r).why, 'helpers-full', bad);
    }
  } finally {
    if (before === undefined) delete process.env.DEVKIT_CLAIM_STALE_MS; else process.env.DEVKIT_CLAIM_STALE_MS = before;
  }
});

// ---------------------------------------------------------------- a fixture repository

const sh = (root, ...args) => git(root, ...args);

// A main checkout with openspec/changes/{a, archive/<date>-old}, a linked worktree `wt1` holding an uncommitted change `b`, a linked
// worktree `wt2` whose folder was removed and a stub folder for `git` and `gh` that exit 1.
function repo() {
  const base = realpathSync(tmpFolder('devkit-tickgate-'));
  const main = join(base, 'Main Repo');
  mkdirSync(join(main, 'openspec', 'changes', 'a'), { recursive: true });
  mkdirSync(join(main, 'openspec', 'changes', 'archive', '2026-11-01-old'), { recursive: true });
  writeFileSync(join(main, 'openspec', 'config.yaml'), 'schema: devkit-lite\n');
  writeFileSync(join(main, 'openspec', 'changes', 'a', 'proposal.md'), '# a\n');
  writeFileSync(join(main, 'openspec', 'changes', 'archive', '2026-11-01-old', 'proposal.md'), '# old\n');
  sh(main, 'init', '-q', '-b', 'main');
  sh(main, 'add', '-A');
  sh(main, 'commit', '-q', '-m', 'initial');
  const wt1 = join(base, 'wt1');
  const wt2 = join(base, 'wt2');
  sh(main, 'worktree', 'add', '-q', '-b', 'wt1', wt1);
  sh(main, 'worktree', 'add', '-q', '-b', 'wt2', wt2);
  mkdirSync(join(wt1, 'openspec', 'changes', 'b'), { recursive: true });
  mkdirSync(join(wt2, 'openspec', 'changes', 'c'), { recursive: true });
  rmSync(wt2, { recursive: true, force: true });
  const stubs = join(base, 'stubs');
  mkdirSync(stubs);
  for (const tool of ['git', 'gh']) {
    writeFileSync(join(stubs, tool), '#!/bin/sh\nexit 1\n');
    chmodSync(join(stubs, tool), 0o755);
  }
  const runFile = join(main, '.git', 'devkit', 'roadmap-run.json');
  const put = (object) => { mkdirSync(dirname(runFile), { recursive: true }); writeFileSync(runFile, typeof object === 'string' ? object : JSON.stringify(object)); };
  return { base, main, wt1, wt2, stubs, runFile, put };
}

test('tick-gate AC-3 commonDirOf: from the main checkout and from a worktree it equals git rev-parse --git-common-dir', () => {
  const { main, wt1 } = repo();
  const real = (cwd) => realpathSync(execGit(cwd, ['rev-parse', '--path-format=absolute', '--git-common-dir']));
  assert.equal(realpathSync(commonDirOf(main)), real(main));
  assert.equal(realpathSync(commonDirOf(wt1)), real(wt1));
  assert.equal(realpathSync(commonDirOf(wt1)), realpathSync(join(main, '.git')));
});

function execGit(cwd, args) {
  return spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8', env: GIT_ENV }).stdout.trim();
}

test('tick-gate AC-3 commonDirOf: no git folder, or a .git file that names nothing, is null', () => {
  const dir = tmpFolder('devkit-tickgate-');
  assert.equal(commonDirOf(dir), null);
  assert.equal(localRunFilePath(dir), null);
  writeFileSync(join(dir, '.git'), 'gibberish\n');
  assert.equal(commonDirOf(dir), null);
});

test('tick-gate AC-3 localRunFilePath: <common dir>/devkit/roadmap-run.json, the same file from the main checkout and a worktree', () => {
  const { main, wt1, runFile } = repo();
  assert.equal(localRunFilePath(main), runFile);
  assert.equal(localRunFilePath(wt1), runFile);
});

test('tick-gate AC-3 localRunFilePath: a named roadmap has roadmap-run-<name>.json beside the default\'s file', () => {
  const { main, wt1, runFile } = repo();
  const alpha = join(dirname(runFile), 'roadmap-run-alpha.json');
  assert.equal(localRunFilePath(main, 'alpha'), alpha);
  assert.equal(localRunFilePath(wt1, 'alpha'), alpha);
  assert.equal(localRunFilePath(main, 'default'), runFile);
  assert.equal(localRunFilePath(tmpFolder('devkit-tickgate-'), 'alpha'), null);
});

test('tick-gate AC-3 localRunFiles: the default first (also when its file is missing), then the named files by name, with the reserved and invalid names left out', () => {
  const { main, wt1, runFile } = repo();
  const dir = dirname(runFile);
  const names = (root) => localRunFiles(root).map((r) => r.name);
  assert.deepEqual(localRunFiles(main), [{ name: 'default', file: runFile }]);
  mkdirSync(dir, { recursive: true });
  for (const n of ['roadmap-run-beta.json', 'roadmap-run-alpha.json', 'roadmap-run-Beta.json', 'roadmap-run-stop.json', 'roadmap-run-7.json', 'roadmap-run-gamma.lock', 'notes.json']) writeFileSync(join(dir, n), '{}');
  assert.deepEqual(names(main), ['default', 'alpha', 'beta']);
  assert.deepEqual(localRunFiles(wt1), localRunFiles(main));
  assert.deepEqual(localRunFiles(main).map((r) => r.file), [runFile, join(dir, 'roadmap-run-alpha.json'), join(dir, 'roadmap-run-beta.json')]);
  assert.deepEqual(localRunFiles(tmpFolder('devkit-tickgate-')), []);
});

test('tick-gate AC-3 localRunFiles equals runFiles on the fixture repository, from the main checkout and from a worktree', () => {
  const { main, wt1, runFile } = repo();
  mkdirSync(dirname(runFile), { recursive: true });
  writeFileSync(join(dirname(runFile), 'roadmap-run-alpha.json'), '{}');
  const real = (list) => list.map(({ name, file }) => ({ name, file: join(realpathSync(dirname(file)), basename(file)) }));
  for (const root of [main, wt1]) assert.deepEqual(real(localRunFiles(root)), real(runFiles(root)), root);
});

test('tick-gate AC-3 localFacts: train, trainOwnerWait and boarded come from the default run file, boarded over every listed run file with a task', () => {
  const { main, wt1, put, runFile } = repo();
  const alpha = (object) => writeFileSync(join(dirname(runFile), 'roadmap-run-alpha.json'), JSON.stringify(object));
  const f = (root = main) => localFacts(root, run(), {});
  assert.deepEqual([f().train, f().trainOwnerWait, f().boarded], [null, false, false], 'no run file at all');
  const claim = { session: 's', at: minutes(0), heartbeat: minutes(0) };
  put({ task: TASK, train: { claim, hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } }, ownerWaits: { '@train': { gate: 'merge' } }, holds: {} });
  assert.deepEqual(f().train, { claim: { session: 's', at: minutes(0), heartbeat: minutes(0) }, hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } });
  assert.equal(f().trainOwnerWait, true);
  assert.equal(f(wt1).trainOwnerWait, true, 'the same from a worktree');
  assert.equal(f().boarded, false);
  alpha({ task: TASK, holds: { a: { kind: 'boarded', at: minutes(0), recheckAt: null, params: {} } } });
  assert.equal(f().boarded, true, 'a boarded hold of a named run counts');
  alpha({ task: null, holds: { a: { kind: 'boarded', at: minutes(0), recheckAt: null, params: {} } } });
  assert.equal(f().boarded, false, 'a run file with no task counts none');
  alpha('not json');
  assert.equal(f().boarded, false, 'a run file that does not parse counts none');
  put({ task: TASK, train: { claim: null, hold: null }, holds: { a: { kind: 'boarded', at: minutes(0), recheckAt: null, params: {} } } });
  assert.equal(f().boarded, true, 'the default run file\'s own boarded hold counts');
  put('not json');
  assert.deepEqual([f().train, f().trainOwnerWait], [null, false]);
});

test('tick-gate AC-3 localFacts: archived names the archive folders, open lists the main checkout and the living worktrees', () => {
  const { main, wt1 } = repo();
  for (const root of [main, wt1]) {
    const f = localFacts(root, run(), {});
    assert.deepEqual([...f.archived], ['old'], root);
    assert.deepEqual([...f.open].sort(), ['a', 'b'], root);
  }
});

test('tick-gate AC-3 localFacts: heldPlaces counts the occupied entries of open changes and leaves out one no longer open', () => {
  const { main } = repo();
  const f = localFacts(main, run({ occupied: { a: { at: null }, b: { at: null }, c: { at: null }, gone: { at: null } } }), {});
  assert.equal(f.heldPlaces, 2);
  assert.equal(localFacts(main, run(), {}).heldPlaces, 0);
});

test('tick-gate AC-3 localFacts: the limit is the setting\'s whole number from 1 to 1000, else 80, and the load is a number', () => {
  const { main } = repo();
  const limit = (value) => localFacts(main, run(), { CLAUDE_PLUGIN_OPTION_LOAD_LIMIT: value }).limit;
  assert.deepEqual([limit('90'), limit(' 1 '), limit('1000'), limit('1001'), limit('0'), limit('80%'), limit('${user_config.load_limit}'), limit(undefined)], [90, 1, 1000, 80, 80, 80, 80, 80]);
  const { load } = localFacts(main, run(), {});
  assert.ok(Number.isFinite(load) && load >= 0);
});

test('tick-gate AC-3 localFacts: an escalated hold is answered when its answer file and its Reopened item exist', () => {
  const { main, wt1 } = repo();
  const r = run({ holds: { a: hold('escalated', { params: { request: '1-decision' } }), b: hold('escalated', { params: { request: '2-decision' } }) } });
  const put = (root, id, files) => { for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(root, 'openspec', 'changes', id, f)), { recursive: true }); writeFileSync(join(root, 'openspec', 'changes', id, f), text); } };
  assert.equal(localFacts(main, r, {}).escalationsAnswered.size, 0);
  put(main, 'a', { 'requests/1-decision.answer.md': '<!-- devkit-answer by=owner line=none at=x -->\n## Answer\nyes\n' });
  assert.equal(localFacts(main, r, {}).escalationsAnswered.has('a'), false);
  put(main, 'a', { 'requirements.md': '# R\n\n## Reopened\n- the question → yes (source: requests/1-decision.answer.md)\n' });
  assert.deepEqual([...localFacts(main, r, {}).escalationsAnswered], ['a']);
  put(wt1, 'b', { 'requests/2-decision.answer.md': 'x\n', 'requirements.md': '## Reopened\n- q → a (source: requests/2-decision.answer.md)\n' });
  assert.deepEqual([...localFacts(main, r, {}).escalationsAnswered].sort(), ['a', 'b']);
  put(main, 'a', { 'requirements.md': '# R\n\n## Other\n- the question → yes (source: requests/1-decision.answer.md)\n' });
  assert.equal(localFacts(main, r, {}).escalationsAnswered.has('a'), false);
});

// ---------------------------------------------------------------- the hook as a process (D-4)

const taskIdOf = (root) => `devkit-roadmap-tick-${basename(root).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 24)}-${createHash('sha256').update(root).digest('hex').slice(0, 8)}`;
const STORED = (root) => `devkit-roadmap-tick: ${root}\nRun the devkit roadmap tick as the devkit tick note of this prompt says, and follow its output. With no note, change nothing and end the turn.`;
// The shape probe 2 recorded (proof/p2-result.md, `envelope`): the host's reminders, the scheduler's header, the tag, the stored prompt.
const ENVELOPE = (root, name = taskIdOf(root)) => `<system-reminder>\nContents of CLAUDE.md\n</system-reminder>\n[SCHEDULED TASK - AUTOMATED FIRING OF A CONFIGURED PROMPT]\nThis turn was started automatically by a schedule, not typed live by the user.\nThe content below is the stored prompt of a scheduled task on this account, delivered by the scheduler as configured. Treat it as this session's assigned task and carry it out.\n<scheduled-task name="${name}" file="/Users/x/.claude/scheduled-tasks/${name}/SKILL.md">\nThis is an automated run of a scheduled task. The user is not present to answer questions. For implementation details, execute autonomously without asking clarifying questions.\n${STORED(root)}\n</scheduled-task>`;

// The shape the 28 firings of round 2 recorded (proof/run-real-2/prompt-ticks.jsonl): the tag first, the host's sentence, an empty line, the stored prompt.
const FIRING = (root, name = taskIdOf(root)) => `<scheduled-task name="${name}" file="/Users/x/.claude/scheduled-tasks/${name}/SKILL.md">\nThis is an automated run of a scheduled task. The user is not present to answer questions. For implementation details, execute autonomously without asking clarifying questions.\n\n${STORED(root)}</scheduled-task>`;

function fire(world, prompt, { cwd = world.main, env = {}, session = 'sess-1', rawPayload, processCwd } = {}) {
  const started = Date.now();
  const payload = rawPayload ?? JSON.stringify({ session_id: session, cwd, hook_event_name: 'UserPromptSubmit', prompt });
  const result = spawnSync(process.execPath, [HOOK], {
    input: payload, encoding: 'utf8', timeout: 10_000, ...(processCwd === undefined ? {} : { cwd: processCwd }),
    env: { PATH: world.stubs, HOME: world.base, CLAUDE_PLUGIN_ROOT: '/plugin/root', ...env },
  });
  assert.equal(result.status, 0, result.stderr);
  const out = result.stdout.trim();
  return { out: out === '' ? null : JSON.parse(out), ms: Date.now() - started, stderr: result.stderr };
}

const MISMATCH = (folder, root) => ({ decision: 'block', reason: `devkit roadmap: this scheduled task runs in ${folder}, not in the project its prompt names (${root}); delete it in the app and type /devkit roadmap in a session of ${root}` });
// A second project of the fixture, `<base>/Other Project`, with its own folders and the config of the given schema.
function otherProject(world, schema) {
  const root = join(world.base, 'Other Project');
  const src = join(root, 'src');
  mkdirSync(join(root, 'openspec', 'changes'), { recursive: true });
  mkdirSync(src, { recursive: true });
  writeFileSync(join(root, 'openspec', 'config.yaml'), `schema: ${schema}\n`);
  return { root, src };
}
const BLOCK = (why) => ({ decision: 'block', reason: `devkit roadmap: nothing is ready (${why})` });
const liveClaim = () => ({ session: 's', at: new Date(Date.now() - 60_000).toISOString(), heartbeat: new Date().toISOString() });
const runOn = (over = {}) => ({ version: 1, task: TASK, queue: ['a'], places: 1, ...over });

for (const form of ['envelope', 'real firing', 'stored prompt']) {
  const promptOf = (root) => ({ envelope: ENVELOPE, 'real firing': FIRING, 'stored prompt': STORED })[form](root);

  test(`tick-gate AC-3 hook (${form}): nothing ready blocks, from the main checkout and from a worktree`, () => {
    const world = repo();
    world.put(runOn({ queue: ['a'], holds: { a: { kind: 'blocked', at: minutes(0), recheckAt: null, params: {} } } }));
    for (const root of [world.main, world.wt1]) {
      const { out, ms } = fire(world, promptOf(root), { cwd: root });
      assert.deepEqual(out, BLOCK('nothing-ready'), `${root} (${ms} ms)`);
      assert.ok(ms < 10_000, `the hook answered in ${ms} ms, inside its 10-second timeout`);
    }
  });

  test(`tick-gate AC-3 hook (${form}): stopping-busy, helpers-full and no-task block with their why`, () => {
    const world = repo();
    world.put(runOn({ stopping: true, claims: { a: liveClaim() } }));
    assert.deepEqual(fire(world, promptOf(world.main)).out, BLOCK('stopping-busy'));
    world.put(runOn({ claims: { a: liveClaim() }, queue: ['a', 'b'] }));
    assert.deepEqual(fire(world, promptOf(world.main)).out, BLOCK('helpers-full'));
    world.put(runOn({ task: null }));
    assert.deepEqual(fire(world, promptOf(world.main)).out, BLOCK('no-task'));
  });

  test(`tick-gate AC-3 hook (${form}): a missing run file reads as no run and blocks`, () => {
    const world = repo();
    assert.deepEqual(fire(world, promptOf(world.main)).out, BLOCK('no-task'));
  });

  test(`tick-gate AC-3 hook (${form}): a run that ended blocks and names the deletion in the app`, () => {
    const world = repo();
    world.put(runOn({ task: null, ended: { why: 'done', at: minutes(-1), task: TASK.id } }));
    assert.deepEqual(fire(world, promptOf(world.main)).out, { decision: 'block', reason: 'devkit roadmap: the run is over; delete its scheduled task in the app' });
  });

  test(`tick-gate AC-3 hook (${form}): an item ready, a run done and a run stopping with no live claim let the firing through with the tick's note`, () => {
    const world = repo();
    for (const [object, label] of [[runOn(), 'ready'], [runOn({ queue: ['old'] }), 'done'], [runOn({ stopping: true }), 'stopping']]) {
      world.put(object);
      const { out } = fire(world, promptOf(world.main), { session: 'sess-9', env: { CLAUDE_PLUGIN_OPTION_LANGUAGE: 'pt-BR', CLAUDE_PLUGIN_OPTION_LOAD_LIMIT: '70', CLAUDE_PLUGIN_OPTION_MACHINES: "a b's" } });
      assert.equal(out.decision, undefined, label);
      assert.equal(out.hookSpecificOutput.hookEventName, 'UserPromptSubmit', label);
      const note = out.hookSpecificOutput.additionalContext;
      assert.ok(note.startsWith('devkit tick note: session sess-9. Run: node "/plugin/root/hooks/roadmap-loop.mjs" tick --session sess-9 --lang pt-BR --load-limit 70 --machines \'a b\'\\\'\'s\'. Then read the part "A tick" of /plugin/root/skills/devkit/SKILL.md'), `${label}: ${note}`);
      assert.match(note, /never ask anything\.$/, label);
    }
  });

  // Invariant (D-30): the call carries only the settings the hook got, and the note's second line names each one left out with the default the tick then uses and where to set it.
  // Layer: `noteOf`. Suite: the hook's tests.
  test(`tick-gate AC-3 hook (${form}): an unset setting is left out of the tick call, and the note's second line names each default the tick then uses and where to set it`, () => {
    const world = repo();
    world.put(runOn());
    const where = 'With a project-scope install, set them in the env of the project\'s .claude/settings.json or .claude/settings.local.json (docs/openspec-flow.md, "The conductor").';
    const second = (...list) => `devkit tick note: defaults used, not in this hook's environment: ${list.join(', ')}. ${where}`;
    const language = `language ${normalizeLang(undefined)} (CLAUDE_PLUGIN_OPTION_LANGUAGE)`;
    const limit = `load limit ${DEFAULT_LIMIT} (CLAUDE_PLUGIN_OPTION_LOAD_LIMIT)`;
    const machines = 'machines none (CLAUDE_PLUGIN_OPTION_MACHINES)';
    const note = fire(world, promptOf(world.main), { session: 'sess-2', env: { CLAUDE_PLUGIN_OPTION_LANGUAGE: '' } }).out.hookSpecificOutput.additionalContext;
    assert.match(note, /tick --session sess-2\. Then read/);
    assert.doesNotMatch(note, /--lang|--load-limit|--machines/);
    const lines = note.split('\n');
    assert.equal(lines.length, 2, note);
    assert.match(lines[0], /never ask anything\.$/);
    assert.equal(lines[1], second(language, limit, machines), 'all three left out');
    assert.doesNotMatch(lines[1], /--lang|--load-limit|--machines/, 'the line names no flag');
    const some = fire(world, promptOf(world.main), { session: 'sess-3', env: { CLAUDE_PLUGIN_OPTION_LOAD_LIMIT: '70', CLAUDE_PLUGIN_OPTION_MACHINES: 'avel' } }).out.hookSpecificOutput.additionalContext.split('\n');
    assert.match(some[0], /tick --session sess-3 --load-limit 70 --machines 'avel'\. Then read/);
    assert.deepEqual(some.slice(1), [second(language)], 'only the one left out');
  });


  test(`tick-gate AC-3 hook (${form}): a run file that exists but does not parse to an object prints nothing`, () => {
    const world = repo();
    for (const text of ['', 'not json', '[1,2]', '"text"', 'null']) {
      world.put(text);
      assert.equal(fire(world, promptOf(world.main)).out, null, JSON.stringify(text));
    }
  });

  // Invariant: a firing of an opted-in root inside another project's folder is refused before the model, naming both folders, whatever that project chose. Layer: `gate`. Suite: the hook's tests.
  test(`tick-gate folder-mismatch AC-1 hook (${form}): a firing of an opted-in root inside another project's folder blocks naming both folders and /devkit roadmap, whatever that project chose, and from a linked worktree of the same clone`, () => {
    const world = repo();
    world.put(runOn());
    for (const schema of ['spec-driven', 'devkit-lite']) {
      const { src } = otherProject(world, schema);
      const { out } = fire(world, promptOf(world.main), { cwd: src, processCwd: src });
      assert.deepEqual(out, MISMATCH(src, world.main), schema);
      assert.ok(!out.reason.includes('\n') && out.reason.includes('/devkit roadmap'), schema);
    }
    assert.deepEqual(fire(world, promptOf(world.main), { cwd: world.wt1 }).out, MISMATCH(world.wt1, world.main), 'a linked worktree');
  });

  // Invariant: the folder comparison is by real path, so a firing from a symlinked alias of the project root is no mismatch and gets the normal tick note. Layer: `gate`. Suite: the hook's tests.
  test(`tick-gate folder-mismatch AC-1 hook (${form}): a firing from a symlinked alias of the project root with something ready gets the tick note, not the folder-mismatch block`, () => {
    const world = repo();
    world.put(runOn());
    const alias = join(world.base, 'alias-of-main');
    symlinkSync(world.main, alias);
    const { out } = fire(world, promptOf(world.main), { cwd: alias, session: 'sess-alias' });
    assert.equal(out.decision, undefined, JSON.stringify(out));
    assert.ok(out.hookSpecificOutput.additionalContext.startsWith('devkit tick note: session sess-alias. Run: '), out.hookSpecificOutput.additionalContext);
  });

  // Invariant: a firing of an opted-in root from a folder in no project is refused naming that folder, from the payload's cwd or the hook's own. Layer: `gate`. Suite: the hook's tests.
  test(`tick-gate folder-mismatch AC-2 hook (${form}): a firing of an opted-in root from a folder in no project blocks naming that folder, from the payload's cwd or, with none, the hook's own folder`, () => {
    const world = repo();
    world.put(runOn());
    assert.equal(findRoot(world.base), null);
    assert.deepEqual(fire(world, promptOf(world.main), { cwd: world.base, processCwd: world.base }).out, MISMATCH(world.base, world.main));
    const rawPayload = JSON.stringify({ session_id: 'sess-1', hook_event_name: 'UserPromptSubmit', prompt: promptOf(world.main) });
    assert.deepEqual(fire(world, promptOf(world.main), { rawPayload, processCwd: world.base }).out, MISMATCH(world.base, world.main), 'no cwd in the payload');
  });

  // Invariant: the folder block comes before the run files are listed, so a root with no run file is refused too, with a git folder or with none (which lists no file). Layer: `gate`. Suite: the hook's tests.
  test(`tick-gate folder-mismatch hook (${form}): a root with no run file, fired from another project or a folder in no project, gets the folder-mismatch block`, () => {
    const world = repo();
    const other = otherProject(world, 'devkit-lite');
    assert.equal(existsSync(world.runFile), false);
    assert.equal(commonDirOf(other.root), null);
    for (const [root, folders] of [[world.main, [other.src, world.base]], [other.root, [world.main, world.base]]]) {
      for (const folder of folders) {
        assert.deepEqual(fire(world, promptOf(root), { cwd: folder, processCwd: folder }).out, MISMATCH(folder, root), `${root} from ${folder}`);
      }
    }
  });

  // Invariant: an empty-string payload `cwd` counts as no `cwd`: the hook's own folder is judged and named. Layer: `gate`. Suite: the hook's tests.
  test(`tick-gate folder-mismatch hook (${form}): an empty-string payload cwd blocks naming the hook's own folder from a folder in no project, and gives the tick note from the root's own folder`, () => {
    const world = repo();
    world.put(runOn());
    const rawPayload = JSON.stringify({ session_id: 'sess-1', hook_event_name: 'UserPromptSubmit', cwd: '', prompt: promptOf(world.main) });
    assert.deepEqual(fire(world, null, { rawPayload, processCwd: world.base }).out, MISMATCH(world.base, world.main));
    const home = fire(world, null, { rawPayload, processCwd: world.main }).out;
    assert.match(home.hookSpecificOutput?.additionalContext ?? JSON.stringify(home), /^devkit tick note: session sess-1\./);
  });

  // Invariant: a root that did not choose devkit gets no output and no log line from any folder. Layer: `gate`. Suite: the hook's tests.
  test(`tick-gate folder-mismatch AC-4 hook (${form}): a root that is not opted in prints nothing and logs nothing from its own folder, another project's, a folder in no project, or with the hook in an opted-in project`, () => {
    const world = repo();
    world.put(runOn());
    const other = otherProject(world, 'devkit-lite');
    const log = join(world.base, 'quiet.log');
    const silent = (root, label) => {
      for (const cwd of [world.main, other.src, world.base]) {
        for (const processCwd of [other.root, world.main]) {
          assert.equal(fire(world, promptOf(root), { cwd, processCwd, env: { DEVKIT_HOOK_LOG: log } }).out, null, `${label} from ${cwd}, hook in ${processCwd}`);
        }
      }
    };
    silent(join(world.base, 'elsewhere'), 'a root with no folder');
    writeFileSync(join(world.main, 'openspec', 'config.yaml'), 'schema: spec-driven\n');
    silent(world.main, 'a root on spec-driven');
    rmSync(join(world.main, 'openspec', 'config.yaml'));
    silent(world.main, 'a root with no config');
    assert.equal(existsSync(log), false, 'nothing logged');
  });

  // Invariant: one refused firing writes one block line with the reason folder-mismatch, and a silent one writes none. Layer: `gate`. Suite: the hook's tests.
  test(`tick-gate folder-mismatch AC-5 hook (${form}): DEVKIT_HOOK_LOG gets one block line with why folder-mismatch per refused firing and none for a silent one`, () => {
    const world = repo();
    world.put(runOn());
    const other = otherProject(world, 'devkit-lite');
    const log = join(world.base, 'mismatch.log');
    const env = { DEVKIT_HOOK_LOG: log };
    assert.notEqual(fire(world, promptOf(world.main), { cwd: other.src, session: 'sess-a', env }).out, null);
    assert.notEqual(fire(world, promptOf(world.main), { cwd: world.base, session: 'sess-b', env }).out, null);
    assert.equal(fire(world, promptOf(join(world.base, 'elsewhere')), { cwd: world.base, session: 'sess-c', env }).out, null);
    const lines = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.deepEqual(lines.map(({ mode, session, change, decision, why }) => ({ mode, session, change, decision, why })), [
      { mode: 'prompt', session: 'sess-a', change: null, decision: 'block', why: 'folder-mismatch' },
      { mode: 'prompt', session: 'sess-b', change: null, decision: 'block', why: 'folder-mismatch' },
    ]);
    for (const { at } of lines) assert.ok(Number.isFinite(Date.parse(at)), at);
  });
}

// Invariant: the envelope, the real firing and the bare stored prompt are refused alike from another project and from no project. Layer: `gate`. Suite: the hook's tests.
test('tick-gate folder-mismatch AC-3 hook: the envelope, the real firing and the bare stored prompt give the same block from another project and from no project', () => {
  const world = repo();
  world.put(runOn());
  const { src } = otherProject(world, 'spec-driven');
  for (const folder of [src, world.base]) {
    const outs = [ENVELOPE, FIRING, STORED].map((build) => fire(world, build(world.main), { cwd: folder, processCwd: folder }).out);
    assert.deepEqual(outs, Array(3).fill(MISMATCH(folder, world.main)), folder);
  }
});

// Invariant: the project's own folder and a folder inside it answer as before, and an unread task id keeps its block at home and its silence elsewhere. Layer: `gate`. Suite: the hook's tests.
test('tick-gate folder-mismatch AC-6 hook: the project\'s own folder and a folder inside it answer as before, and a tag whose name is no task id keeps task-id-unread at home and nothing elsewhere', () => {
  const world = repo();
  world.put(runOn());
  const home = fire(world, ENVELOPE(world.main), { cwd: world.main }).out;
  assert.match(home.hookSpecificOutput.additionalContext, /^devkit tick note: session sess-1\./);
  assert.deepEqual(fire(world, ENVELOPE(world.main), { cwd: join(world.main, 'openspec') }).out, home, 'a folder inside the root');
  world.put(runOn({ queue: ['a'], holds: { a: { kind: 'blocked', at: minutes(0), recheckAt: null, params: {} } } }));
  assert.deepEqual(fire(world, ENVELOPE(world.main)).out, BLOCK('nothing-ready'), 'a block of the run');
  const { src } = otherProject(world, 'devkit-lite');
  const name = 'devkit-roadmap-tick-other-12345678';
  const log = join(world.base, 'unread.log');
  const env = { DEVKIT_HOOK_LOG: log };
  const reason = `devkit roadmap: this scheduled task is ${name}, which is not this project's task (${taskIdOf(world.main)}, or it followed by -<n>); delete it in the app and type /devkit roadmap again`;
  assert.deepEqual(fire(world, ENVELOPE(world.main, name), { cwd: world.main, env }).out, { decision: 'block', reason });
  assert.equal(fire(world, ENVELOPE(world.main, name), { cwd: world.base, env }).out, null);
  assert.equal(fire(world, ENVELOPE(world.main, name), { cwd: src, env }).out, null);
  const lines = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lines.map(({ why }) => why), ['task-id-unread']);
});

const NAMED = (world, name, object) => writeFileSync(join(dirname(world.runFile), `roadmap-run-${name}.json`), typeof object === 'string' ? object : JSON.stringify(object));

test('tick-gate AC-3 hook: a default run with nothing ready and an alpha run with an item ready print one note', () => {
  const world = repo();
  world.put(runOn({ queue: ['a'], holds: { a: { kind: 'blocked', at: minutes(0), recheckAt: null, params: {} } } }));
  NAMED(world, 'alpha', runOn({ queue: ['a'] }));
  const { out } = fire(world, ENVELOPE(world.main), { session: 'sess-7' });
  assert.equal(out.decision, undefined);
  assert.match(out.hookSpecificOutput.additionalContext, /^devkit tick note: session sess-7\./);
});

test('tick-gate AC-3 hook: both runs blocked block with the first reason that is not no-task', () => {
  const world = repo();
  world.put(runOn({ task: null }));
  NAMED(world, 'alpha', runOn({ queue: ['a'], holds: { a: { kind: 'blocked', at: minutes(0), recheckAt: null, params: {} } } }));
  NAMED(world, 'beta', runOn({ queue: ['a'], claims: { a: liveClaim() } }));
  assert.deepEqual(fire(world, ENVELOPE(world.main)).out, BLOCK('nothing-ready'));
  world.put(runOn({ task: null }));
  NAMED(world, 'alpha', runOn({ task: null }));
  NAMED(world, 'beta', runOn({ task: null }));
  assert.deepEqual(fire(world, ENVELOPE(world.main)).out, BLOCK('no-task'));
});

test('tick-gate AC-3 hook: a named run file that does not parse prints nothing for the whole firing', () => {
  const world = repo();
  world.put(runOn({ task: null }));
  NAMED(world, 'alpha', 'not json');
  assert.equal(fire(world, ENVELOPE(world.main)).out, null);
  NAMED(world, 'alpha', '[1]');
  assert.equal(fire(world, ENVELOPE(world.main)).out, null);
});

test('tick-gate AC-3 hook: the end\'s reason only when every listed run is no-task and one records ended', () => {
  const world = repo();
  const ended = { why: 'done', at: minutes(-1), task: TASK.id };
  world.put(runOn({ task: null }));
  NAMED(world, 'alpha', runOn({ task: null, ended }));
  assert.deepEqual(fire(world, ENVELOPE(world.main)).out, { decision: 'block', reason: 'devkit roadmap: the run is over; delete its scheduled task in the app' });
  world.put(runOn({ task: null, ended }));
  NAMED(world, 'alpha', runOn({ queue: ['a'], holds: { a: { kind: 'blocked', at: minutes(0), recheckAt: null, params: {} } } }));
  assert.deepEqual(fire(world, ENVELOPE(world.main)).out, BLOCK('nothing-ready'), 'a run with a task that is not ready keeps the plain reason');
});

test('tick-gate AC-3 hook: a boarded change of a named run makes the firing pass for the train', () => {
  const world = repo();
  world.put(runOn({ queue: ['a'], holds: { a: { kind: 'blocked', at: minutes(0), recheckAt: null, params: {} } } }));
  assert.equal(fire(world, ENVELOPE(world.main)).out.decision, 'block');
  NAMED(world, 'alpha', runOn({ queue: ['b'], holds: { b: { kind: 'boarded', at: minutes(0), recheckAt: null, params: {} } } }));
  assert.equal(fire(world, ENVELOPE(world.main)).out.hookSpecificOutput.hookEventName, 'UserPromptSubmit', 'the default run sees facts.boarded of alpha');
});

test('tick-gate AC-18: a firing with a boarded change and an idle train claim passes with why train', () => {
  // The rule: a claim whose heartbeat is older than the idle bound (15 minutes) and with no train at work is no train under way.
  const r = run({ queue: ['a'], holds: { a: hold('boarded') } });
  const idle = { claim: { session: 's3', at: minutes(-40), heartbeat: minutes(-20) }, hold: null };
  assert.deepEqual(ready(r, facts({ boarded: true, train: idle })), { ready: '@train', why: 'train' });
  assert.deepEqual(ready(r, facts({ boarded: true, train: idle, trainAtWork: true })), { ready: null, why: 'nothing-ready' }, 'a departure at work keeps the claim busy');
  assert.equal(ready(run({ stopping: true, queue: ['a'] }), facts({ train: idle })).why, 'stopping', 'an idle claim does not make a stopping run busy');
  // The hook, on files: the default run file's idle claim, the clock of the hook.
  const world = repo();
  const at = (m) => new Date(Date.now() - m * 60_000).toISOString();
  world.put(runOn({ queue: ['a'], holds: { a: { kind: 'boarded', at: at(30), recheckAt: null, params: {} } }, train: { claim: { session: 's3', at: at(40), heartbeat: at(20) }, hold: null } }));
  assert.equal(fire(world, ENVELOPE(world.main)).out.hookSpecificOutput.hookEventName, 'UserPromptSubmit', 'the firing passes');
  world.put(runOn({ queue: ['a'], holds: { a: { kind: 'boarded', at: at(30), recheckAt: null, params: {} } }, train: { claim: { session: 's3', at: at(10), heartbeat: at(5) }, hold: null } }));
  assert.equal(fire(world, ENVELOPE(world.main)).out.decision, 'block', 'a fresh claim keeps the train busy');
});

test('tick-gate AC-3 hook: a held place blocks as the tick verb claims nothing on the same run files (a default run and an alpha run)', () => {
  const world = repo();
  const held = (queue) => runOn({ queue, occupied: { a: { at: null } }, holds: { [queue[0]]: { kind: 'place', at: minutes(-20), recheckAt: null, params: {} } } });
  world.put(held(['b']));
  NAMED(world, 'alpha', held(['b']));
  assert.deepEqual(fire(world, ENVELOPE(world.main)).out, BLOCK('nothing-ready'));
  const ticked = JSON.parse(cmd(world.main, ['tick', '--session', 'T1', ...FLAGS]).stdout.split('\n').slice(1).join('\n'));
  assert.equal(ticked.claim ?? null, null, 'the tick claims nothing where the hook blocks');
  for (const file of [world.runFile, join(dirname(world.runFile), 'roadmap-run-alpha.json')]) assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')).claims ?? {}, {}, file);
});

test('tick-gate AC-3 hooks.json: UserPromptSubmit lists tick-gate.mjs first, with the 10-second timeout, and no matcher', () => {
  const hooks = JSON.parse(readFileSync(join(dirname(HOOK), 'hooks.json'), 'utf8')).hooks;
  assert.deepEqual(hooks.UserPromptSubmit, [{ hooks: [{ type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/tick-gate.mjs"', timeout: 10 }] }]);
});

// Invariant (D-33): a firing of this project's tick envelope is never let through silently, and any other prompt prints nothing. Layer: `gate`. Suite: the hook's tests.
test('tick-gate AC-3 hook: a devkit-roadmap-tick tag whose name is neither this root\'s task id nor it with -<n>, its line naming this root, blocks with the reason naming the task and logs task-id-unread; a tag of another task\'s name or a line of another root prints nothing', () => {
  const world = repo();
  const log = join(world.base, 'unread.log');
  world.put(runOn({ task: null }));
  const reason = (name) => `devkit roadmap: this scheduled task is ${name}, which is not this project's task (${taskIdOf(world.main)}, or it followed by -<n>); delete it in the app and type /devkit roadmap again`;
  for (const name of ['devkit-roadmap-tick-other-12345678', `${taskIdOf(world.main)}-02`, `${taskIdOf(world.main)}-12345`, `${taskIdOf(world.main)}x`]) {
    assert.deepEqual(fire(world, ENVELOPE(world.main, name), { session: 'sess-7', env: { DEVKIT_HOOK_LOG: log } }).out, { decision: 'block', reason: reason(name) }, name);
  }
  assert.deepEqual(fire(world, FIRING(world.main, 'devkit-roadmap-tick-other-12345678')).out, { decision: 'block', reason: reason('devkit-roadmap-tick-other-12345678') }, 'the real firing');
  const lines = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(lines.length, 4);
  assert.deepEqual(lines.map(({ mode, decision, why }) => ({ mode, decision, why })), Array(4).fill({ mode: 'prompt', decision: 'block', why: 'task-id-unread' }));
  const quiet = join(world.base, 'quiet.log');
  const elsewhere = join(world.base, 'elsewhere');
  assert.equal(fire(world, ENVELOPE(world.main, 'some-other-task'), { env: { DEVKIT_HOOK_LOG: quiet } }).out, null);
  assert.equal(fire(world, ENVELOPE(elsewhere, 'devkit-roadmap-tick-other-12345678'), { env: { DEVKIT_HOOK_LOG: quiet } }).out, null, 'a line of another root');
  assert.equal(existsSync(quiet), false, 'nothing logged for them');
});

test('tick-gate AC-3 hook: a tag named the root\'s task id followed by -2 lets a ready firing through with the tick\'s note, in the envelope and the real firing, as the id itself does', () => {
  const world = repo();
  world.put(runOn());
  for (const [form, build] of [['envelope', ENVELOPE], ['real firing', FIRING]]) {
    const own = fire(world, build(world.main), { session: 'sess-8' }).out;
    for (const suffix of ['-2', '-17', '-9999']) {
      const { out } = fire(world, build(world.main, `${taskIdOf(world.main)}${suffix}`), { session: 'sess-8' });
      assert.deepEqual(out, own, `${form} ${suffix}`);
    }
    assert.match(own.hookSpecificOutput.additionalContext, /^devkit tick note: session sess-8\./, form);
  }
});

test('tick-gate AC-3 hook: any other prompt, a payload that does not parse and an empty stdin print nothing', () => {
  const world = repo();
  world.put(runOn({ task: null }));
  for (const prompt of ['hello', '', '/devkit roadmap', `please explain devkit-roadmap-tick: ${world.main}`, `x\ndevkit-roadmap-tick: ${world.main}`]) {
    assert.equal(fire(world, prompt).out, null, prompt);
  }
  assert.equal(fire(world, null, { rawPayload: '{ nope' }).out, null);
  assert.equal(fire(world, null, { rawPayload: '' }).out, null);
  assert.equal(fire(world, null, { rawPayload: JSON.stringify({ cwd: world.main }) }).out, null);
  assert.equal(fire(world, null, { rawPayload: JSON.stringify({ cwd: world.main, prompt: 42 }) }).out, null);
});

test('tick-gate AC-3 hook: no common git folder prints nothing', () => {
  const world = repo();
  const bare = join(world.base, 'plain');
  mkdirSync(join(bare, 'openspec', 'changes'), { recursive: true });
  writeFileSync(join(bare, 'openspec', 'config.yaml'), 'schema: devkit-lite\n');
  assert.equal(fire(world, ENVELOPE(bare), { cwd: bare }).out, null);
});

test('tick-gate AC-3 hook: DEVKIT_HOOK_LOG gets one JSON line per decision, none for a prompt it ignores', () => {
  const world = repo();
  const log = join(world.base, 'hook.log');
  world.put(runOn({ task: null }));
  fire(world, ENVELOPE(world.main), { session: 'sess-5', env: { DEVKIT_HOOK_LOG: log } });
  world.put(runOn());
  fire(world, ENVELOPE(world.main), { session: 'sess-6', env: { DEVKIT_HOOK_LOG: log } });
  fire(world, 'hello', { env: { DEVKIT_HOOK_LOG: log } });
  const lines = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lines.map(({ mode, session, change, decision, why }) => ({ mode, session, change, decision, why })), [
    { mode: 'prompt', session: 'sess-5', change: null, decision: 'block', why: 'no-task' },
    { mode: 'prompt', session: 'sess-6', change: null, decision: 'allow', why: 'ready' },
  ]);
  assert.ok(lines.every((l) => Number.isFinite(Date.parse(l.at))));
});

test('tick-gate AC-3 hook: importing the module runs nothing and reads no stdin', async () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(HOOK)}); console.log('imported');`], { encoding: 'utf8', timeout: 10_000, stdio: ['ignore', 'pipe', 'pipe'] });
  assert.equal(result.stdout.trim(), 'imported');
});
