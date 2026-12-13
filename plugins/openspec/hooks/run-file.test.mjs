// node scripts/test-suite.mjs plugins/openspec/hooks/run-file.test.mjs
// The reading of the run files (`run-file.mjs`, with `commonDirOf`, `localRunFilePath` and `localRunFiles` of `guard.mjs`): whether a claim is live, whether a hold or the train
// is ready, and the facts read from files. The unit cases build run objects; the others build a fixture repository in a folder of the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, rmSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, basename } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { git, GIT_ENV } from './test-fixtures.mjs';
import { commonDirOf, localRunFilePath, localRunFiles } from './guard.mjs';
import { localFacts, runFiles, liveClaim, holdReady, trainReady, emptyRun, readRun, endRun } from './run-file.mjs';

const NOW = Date.parse('2026-11-28T16:00:00.000Z');
const minutes = (n) => new Date(NOW + n * 60_000).toISOString();
const LIVE = { session: 's1', at: minutes(-5), heartbeat: minutes(-1) };
const STALE = { session: 's2', at: minutes(-600), heartbeat: minutes(-300) };

const run = (over = {}) => ({
  ended: null, queue: [], claims: {}, holds: {}, ownerWaits: {}, train: null, places: 1, stopping: false, anyway: [], occupied: {}, ...over,
});
const facts = (over = {}) => ({ archived: new Set(), open: new Set(), load: 10, limit: 80, heldPlaces: 0, escalationsAnswered: new Set(), train: null, trainOwnerWait: false, boarded: false, ...over });
const hold = (kind, over = {}) => ({ kind, at: minutes(-20), recheckAt: null, params: {}, ...over });
const ready = (h, r = run(), f = facts()) => holdReady('a', h, r, f, NOW);

// ---------------------------------------------------------------- holdReady (D-3)

// Invariant: a delegated hold is always ready. Layer: `holdReady`. Suite: run-file.
test('run-file holdReady: a delegated hold is ready', () => {
  assert.equal(ready(hold('delegated')), true);
});

// Invariant: a `github` or `after` hold is ready at its `recheckAt` and not before. Layer: `holdReady`. Suite: run-file.
test('run-file holdReady: a github or after hold is ready at recheckAt and not before', () => {
  for (const kind of ['github', 'after']) {
    assert.equal(ready(hold(kind, { recheckAt: minutes(-1) })), true, kind);
    assert.equal(ready(hold(kind, { recheckAt: minutes(5) })), false, kind);
    assert.equal(ready(hold(kind, { recheckAt: minutes(0) })), true, `${kind} at the instant`);
  }
});

// Invariant: a `place` hold is ready while the held places are fewer than the run's places. Layer: `holdReady`. Suite: run-file.
test('run-file holdReady: a place hold is ready while the held places are fewer than the run\'s places', () => {
  const r = run({ places: 2 });
  assert.equal(ready(hold('place'), r, facts({ heldPlaces: 1 })), true);
  assert.equal(ready(hold('place'), r, facts({ heldPlaces: 2 })), false);
});

// Invariant: a `load` hold is ready under the limit, or when the owner asked to start the id anyway. Layer: `holdReady`. Suite: run-file.
test('run-file holdReady: a load hold is ready under the limit, or when the id is in anyway', () => {
  assert.equal(ready(hold('load'), run(), facts({ load: 79, limit: 80 })), true);
  assert.equal(ready(hold('load'), run(), facts({ load: 80, limit: 80 })), false);
  assert.equal(ready(hold('load'), run({ anyway: ['a'] }), facts({ load: 300, limit: 80 })), true);
});

// Invariant: an `owner` hold is ready once the owner's line of the item is gone. Layer: `holdReady`. Suite: run-file.
test('run-file holdReady: an owner hold is ready once the owner line of the item is gone', () => {
  const waits = { a: { gate: 'merge', questions: [], request: null, summary: null, at: minutes(-9), shown: [], pushedAt: null } };
  assert.equal(ready(hold('owner'), run({ ownerWaits: waits })), false);
  assert.equal(ready(hold('owner')), true);
});

// Invariant: an `escalated` hold is ready once the answer file and the Reopened item exist, which the facts name. Layer: `holdReady`. Suite: run-file.
test('run-file holdReady: an escalated hold is ready once its escalation is answered', () => {
  const h = hold('escalated', { params: { request: '1-decision' } });
  assert.equal(ready(h), false);
  assert.equal(ready(h, run(), facts({ escalationsAnswered: new Set(['a']) })), true);
});

// Invariant: a `blocked`, `boarded`, `archived` or `skipped` hold never makes its change ready. Layer: `holdReady`. Suite: run-file.
test('run-file holdReady: a blocked, boarded, archived or skipped hold is never ready', () => {
  for (const kind of ['blocked', 'boarded', 'archived', 'skipped']) assert.equal(ready(hold(kind), run(), facts({ boarded: true })), false, kind);
});

// ---------------------------------------------------------------- trainReady (rule 4a)

// Invariant: a boarded change with no live train claim and no train hold makes the train ready. Layer: `trainReady`, `trainClaimBusy`. Suite: run-file.
test('run-file trainReady: a boarded change with no live train claim and no train hold makes the train ready', () => {
  const on = (train) => trainReady(facts({ boarded: true, train }), NOW);
  assert.equal(on(null), true);
  assert.equal(on({ claim: null, hold: null }), true);
  assert.equal(on({ claim: STALE, hold: null }), true);
  assert.equal(on({ claim: LIVE, hold: null }), false);
});

// Invariant: a train hold of `github` waits for its `recheckAt`, one of `owner` waits for the `@train` line to be gone. Layer: `trainReady`. Suite: run-file.
test('run-file trainReady: a github train hold at recheckAt, an owner one once the @train line is gone, else the train waits', () => {
  const on = (trainHold, trainOwnerWait = false) => trainReady(facts({ boarded: true, train: { claim: null, hold: trainHold }, trainOwnerWait }), NOW);
  assert.equal(on({ kind: 'github', at: minutes(-12), recheckAt: minutes(-2) }), true);
  assert.equal(on({ kind: 'github', at: minutes(-1), recheckAt: minutes(9) }), false);
  assert.equal(on({ kind: 'owner', at: minutes(-3), recheckAt: null }, true), false);
  assert.equal(on({ kind: 'owner', at: minutes(-3), recheckAt: null }), true);
});

// Invariant: the train is ready only when something is boarded, as `facts.boarded` says. Layer: `trainReady`. Suite: run-file.
test('run-file trainReady: nothing boarded is never ready', () => {
  assert.equal(trainReady(facts(), NOW), false);
  assert.equal(trainReady(facts({ boarded: true }), NOW), true);
});

// ---------------------------------------------------------------- liveClaim

// Invariant: a claim is live while its heartbeat is younger than the bound; DEVKIT_CLAIM_STALE_MS from 1000 up replaces the two hours, anything else is ignored.
// Layer: `liveClaim`, `claimStaleMs`. Suite: run-file.
test('run-file liveClaim: DEVKIT_CLAIM_STALE_MS from 1000 up replaces the two hours, anything else is ignored', () => {
  const claim = { session: 's', at: minutes(-9), heartbeat: minutes(-5) };
  const before = process.env.DEVKIT_CLAIM_STALE_MS;
  try {
    delete process.env.DEVKIT_CLAIM_STALE_MS;
    assert.equal(liveClaim(claim, NOW), true);
    assert.equal(liveClaim(STALE, NOW), false);
    assert.equal(liveClaim({ ...LIVE, heartbeat: 'not a time' }, NOW), false);
    process.env.DEVKIT_CLAIM_STALE_MS = '60000';
    assert.equal(liveClaim(claim, NOW), false);
    for (const bad of ['999', '1.5', 'x', '']) {
      process.env.DEVKIT_CLAIM_STALE_MS = bad;
      assert.equal(liveClaim(claim, NOW), true, bad);
    }
  } finally {
    if (before === undefined) delete process.env.DEVKIT_CLAIM_STALE_MS; else process.env.DEVKIT_CLAIM_STALE_MS = before;
  }
});

// ---------------------------------------------------------------- the run files and the facts, on a fixture repository

// A main checkout with openspec/changes/{a, archive/<date>-old}, a linked worktree `wt1` holding an uncommitted change `b` and a linked
// worktree `wt2` whose folder was removed.
function repo() {
  const base = realpathSync(tmpFolder('devkit-runfile-'));
  const main = join(base, 'Main Repo');
  mkdirSync(join(main, 'openspec', 'changes', 'a'), { recursive: true });
  mkdirSync(join(main, 'openspec', 'changes', 'archive', '2026-11-01-old'), { recursive: true });
  writeFileSync(join(main, 'openspec', 'config.yaml'), 'schema: devkit-lite\n');
  writeFileSync(join(main, 'openspec', 'changes', 'a', 'proposal.md'), '# a\n');
  writeFileSync(join(main, 'openspec', 'changes', 'archive', '2026-11-01-old', 'proposal.md'), '# old\n');
  git(main, 'init', '-q', '-b', 'main');
  git(main, 'add', '-A');
  git(main, 'commit', '-q', '-m', 'initial');
  const wt1 = join(base, 'wt1');
  const wt2 = join(base, 'wt2');
  git(main, 'worktree', 'add', '-q', '-b', 'wt1', wt1);
  git(main, 'worktree', 'add', '-q', '-b', 'wt2', wt2);
  mkdirSync(join(wt1, 'openspec', 'changes', 'b'), { recursive: true });
  mkdirSync(join(wt2, 'openspec', 'changes', 'c'), { recursive: true });
  rmSync(wt2, { recursive: true, force: true });
  const runFile = join(main, '.git', 'devkit', 'roadmap-run.json');
  const put = (object) => { mkdirSync(dirname(runFile), { recursive: true }); writeFileSync(runFile, typeof object === 'string' ? object : JSON.stringify(object)); };
  return { base, main, wt1, wt2, runFile, put };
}

const revParse = (cwd) => spawnSync('git', ['-C', cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8', env: GIT_ENV }).stdout.trim();

// Invariant: the common git directory read from files is the one git names, in the main checkout and in a worktree. Layer: `commonDirOf`. Suite: run-file.
test('run-file commonDirOf: from the main checkout and from a worktree it equals git rev-parse --git-common-dir', () => {
  const { main, wt1 } = repo();
  assert.equal(realpathSync(commonDirOf(main)), realpathSync(revParse(main)));
  assert.equal(realpathSync(commonDirOf(wt1)), realpathSync(revParse(wt1)));
  assert.equal(realpathSync(commonDirOf(wt1)), realpathSync(join(main, '.git')));
});

// Invariant: a folder that is no checkout has no common directory and no run file. Layer: `commonDirOf`, `localRunFilePath`. Suite: run-file.
test('run-file commonDirOf: no git folder, or a .git file that names nothing, is null', () => {
  const dir = tmpFolder('devkit-runfile-');
  assert.equal(commonDirOf(dir), null);
  assert.equal(localRunFilePath(dir), null);
  writeFileSync(join(dir, '.git'), 'gibberish\n');
  assert.equal(commonDirOf(dir), null);
});

// Invariant: the default run file is one file for the whole clone. Layer: `localRunFilePath`. Suite: run-file.
test('run-file localRunFilePath: <common dir>/devkit/roadmap-run.json, the same file from the main checkout and a worktree', () => {
  const { main, wt1, runFile } = repo();
  assert.equal(localRunFilePath(main), runFile);
  assert.equal(localRunFilePath(wt1), runFile);
});

// Invariant: a named roadmap has its own run file beside the default's. Layer: `localRunFilePath`. Suite: run-file.
test('run-file localRunFilePath: a named roadmap has roadmap-run-<name>.json beside the default\'s file', () => {
  const { main, wt1, runFile } = repo();
  const alpha = join(dirname(runFile), 'roadmap-run-alpha.json');
  assert.equal(localRunFilePath(main, 'alpha'), alpha);
  assert.equal(localRunFilePath(wt1, 'alpha'), alpha);
  assert.equal(localRunFilePath(main, 'default'), runFile);
  assert.equal(localRunFilePath(tmpFolder('devkit-runfile-'), 'alpha'), null);
});

// Invariant: the list of run files is the default first, then the named ones by name, without the reserved and invalid names. Layer: `localRunFiles`. Suite: run-file.
test('run-file localRunFiles: the default first (also when its file is missing), then the named files by name, with the reserved and invalid names left out', () => {
  const { main, wt1, runFile } = repo();
  const dir = dirname(runFile);
  const names = (root) => localRunFiles(root).map((r) => r.name);
  assert.deepEqual(localRunFiles(main), [{ name: 'default', file: runFile }]);
  mkdirSync(dir, { recursive: true });
  for (const n of ['roadmap-run-beta.json', 'roadmap-run-alpha.json', 'roadmap-run-Beta.json', 'roadmap-run-stop.json', 'roadmap-run-7.json', 'roadmap-run-gamma.lock', 'notes.json']) writeFileSync(join(dir, n), '{}');
  assert.deepEqual(names(main), ['default', 'alpha', 'beta']);
  assert.deepEqual(localRunFiles(wt1), localRunFiles(main));
  assert.deepEqual(localRunFiles(main).map((r) => r.file), [runFile, join(dir, 'roadmap-run-alpha.json'), join(dir, 'roadmap-run-beta.json')]);
  assert.deepEqual(localRunFiles(tmpFolder('devkit-runfile-')), []);
});

// Invariant: the file-only list of the locks equals the loop's list. Layer: `localRunFiles`, `runFiles`. Suite: run-file.
test('run-file localRunFiles equals runFiles on the fixture repository, from the main checkout and from a worktree', () => {
  const { main, wt1, runFile } = repo();
  mkdirSync(dirname(runFile), { recursive: true });
  writeFileSync(join(dirname(runFile), 'roadmap-run-alpha.json'), '{}');
  const real = (list) => list.map(({ name, file }) => ({ name, file: join(realpathSync(dirname(file)), basename(file)) }));
  for (const root of [main, wt1]) assert.deepEqual(real(localRunFiles(root)), real(runFiles(root)), root);
});

// Invariant: the train and its owner's line come from the default run file, and a boarded change counts from every conducted run file. Layer: `localFacts`. Suite: run-file.
test('run-file localFacts: train, trainOwnerWait and boarded come from the default run file, boarded over every conducted run file', () => {
  const { main, wt1, put, runFile } = repo();
  const items = { a: { session: 'local_a', marker: '0123456789abcdef', at: minutes(0), refused: null, lost: null } };
  const boardedHolds = { a: { kind: 'boarded', at: minutes(0), recheckAt: null, params: {} } };
  const alpha = (object) => writeFileSync(join(dirname(runFile), 'roadmap-run-alpha.json'), JSON.stringify(object));
  const f = (root = main) => localFacts(root, run(), {});
  assert.deepEqual([f().train, f().trainOwnerWait, f().boarded], [null, false, false], 'no run file at all');
  const claim = { session: 's', at: minutes(0), heartbeat: minutes(0) };
  put({ items, train: { claim, hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } }, ownerWaits: { '@train': { gate: 'merge' } }, holds: {} });
  assert.deepEqual(f().train, { claim: { session: 's', at: minutes(0), heartbeat: minutes(0) }, hold: { kind: 'github', at: minutes(0), recheckAt: minutes(10) } });
  assert.equal(f().trainOwnerWait, true);
  assert.equal(f(wt1).trainOwnerWait, true, 'the same from a worktree');
  assert.equal(f().boarded, false);
  alpha({ items, holds: boardedHolds });
  assert.equal(f().boarded, true, 'a boarded hold of a named run counts');
  alpha({ items: {}, holds: boardedHolds });
  assert.equal(f().boarded, false, 'a run file that is not conducted counts none');
  alpha('not json');
  assert.equal(f().boarded, false, 'a run file that does not parse counts none');
  put({ items, train: { claim: null, hold: null }, holds: boardedHolds });
  assert.equal(f().boarded, true, 'the default run file\'s own boarded hold counts');
  put('not json');
  assert.deepEqual([f().train, f().trainOwnerWait], [null, false]);
});

// Invariant: `archived` and `open` are read from the folders of every checkout. Layer: `localFacts`. Suite: run-file.
test('run-file localFacts: archived names the archive folders, open lists the main checkout and the living worktrees', () => {
  const { main, wt1 } = repo();
  for (const root of [main, wt1]) {
    const f = localFacts(root, run(), {});
    assert.deepEqual([...f.archived], ['old'], root);
    assert.deepEqual([...f.open].sort(), ['a', 'b'], root);
  }
});

// Invariant: only an open change holds a place. Layer: `localFacts`. Suite: run-file.
test('run-file localFacts: heldPlaces counts the occupied entries of open changes and leaves out one no longer open', () => {
  const { main } = repo();
  const f = localFacts(main, run({ occupied: { a: { at: null }, b: { at: null }, c: { at: null }, gone: { at: null } } }), {});
  assert.equal(f.heldPlaces, 2);
  assert.equal(localFacts(main, run(), {}).heldPlaces, 0);
});

// Invariant: the load limit is the setting's whole number, else the default. Layer: `localFacts`, `limitOf`. Suite: run-file.
test('run-file localFacts: the limit is the setting\'s whole number from 1 to 1000, else 80, and the load is a number', () => {
  const { main } = repo();
  const limit = (value) => localFacts(main, run(), { CLAUDE_PLUGIN_OPTION_LOAD_LIMIT: value }).limit;
  assert.deepEqual([limit('90'), limit(' 1 '), limit('1000'), limit('1001'), limit('0'), limit('80%'), limit('${user_config.load_limit}'), limit(undefined)], [90, 1, 1000, 80, 80, 80, 80, 80]);
  const { load } = localFacts(main, run(), {});
  assert.ok(Number.isFinite(load) && load >= 0);
});

// Invariant: an escalation is answered only with both its answer file and its Reopened item. Layer: `localFacts`. Suite: run-file.
test('run-file localFacts: an escalated hold is answered when its answer file and its Reopened item exist', () => {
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

// ---------------------------------------------------------------- the end of a run

// Invariant: an end carries `task: null`, without which a session on the plugin before this one reads no end; a read and a rewrite keep it, and an old string task becomes null. Layer:
// `endRun`, `readRun`. Suite: run-file.
test('run-file endRun: the written end carries task null, kept by a read and a rewrite, and an old task of an end becomes null', () => {
  const file = join(tmpFolder('devkit-end-'), 'roadmap-run.json');
  const write = (object) => writeFileSync(file, JSON.stringify(object));
  const written = () => JSON.parse(readFileSync(file, 'utf8')).ended;
  const ending = { ...emptyRun(), items: { a: { session: 'local_a', marker: '0123456789abcdef', at: minutes(-30), refused: null, lost: null } } };
  endRun(ending, 'done', minutes(0));
  const end = { why: 'done', at: minutes(0), task: null };
  write(ending);
  assert.deepEqual(written(), end, 'as endRun writes it');
  write(readRun(file));
  assert.deepEqual(written(), end, 'after a read and a rewrite');
  write({ ended: { ...end, task: 'devkit-roadmap-tick-x-1' } });
  write(readRun(file));
  assert.deepEqual(written(), end, 'an old string task');
});
