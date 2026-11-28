// The named roadmaps (multi-roadmaps): the reader of every roadmap and the run line, then the rest of the change's behaviour. Run by `node scripts/test-suite.mjs`, in a process of its own;
// alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs`. Git fixtures, so it is a slow file of scripts/test-map.json.
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { symlinkSync, mkdirSync, writeFileSync, readFileSync, existsSync, renameSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as GUARD from './guard.mjs';
import { typedLine, toolResultLine, transcriptOf, gitRepo } from './test-fixtures.mjs';
import { projectWithRoadmaps, upChange, approve, upStopInput, upTickets, upEntry, entryOf, labelOf, AT, LK_SESSION, LK_ENV, withTmp } from './roadmap-loop-fixtures.mjs';
import * as RUN from './run-file.mjs';
import * as LOOP from './roadmap-loop.mjs';
import * as CHANGE from './change-loop.mjs';
import { main as barMain } from './status-line.mjs';
import { OFFLINE, FLAGS, cmd, jsonOf, roundRepo, put, commitAll, git, head, actionOf, SET_LOOP, cleanEnvLoop } from './test-fixtures.mjs';
import { PROPOSAL, wtOf } from './change-loop-fixtures.mjs';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const ROUND_ONE = (...lines) => `# Roadmap\n\n## Round 1: flags\n${lines.map((l) => `- ${l}`).join('\n')}\n`;

// ---------------------------------------------------------------- D-1: the names, the paths and the labels

// Invariant: a roadmap's name is a lower-case word that no command word or round number can be mistaken for.
// Layer: guard.mjs#isRoadmapName. Suite: roadmap-named.
for (const name of ['alpha', 'a-1', '18c']) {
  test(`D-1 isRoadmapName accepts ${name}`, () => assert.equal(GUARD.isRoadmapName(name), true));
}
for (const name of ['stop', 'round', 'default', '12', 'Beta', '-a', 'a_b', '']) {
  test(`D-1 isRoadmapName refuses ${JSON.stringify(name)}`, () => assert.equal(GUARD.isRoadmapName(name), false));
}

// Invariant: a roadmap's file is the default file or `openspec/roadmaps/<valid name>.md`, and nothing else.
// Layer: guard.mjs#roadmapPath and #isRoadmapFile. Suite: roadmap-named.
test('D-1 the roadmaps folder is openspec/roadmaps', () => assert.equal(GUARD.ROADMAPS_DIR, 'openspec/roadmaps'));
test('D-1 roadmapPath of the default roadmap is openspec/roadmap.md', () => assert.equal(GUARD.roadmapPath('default'), 'openspec/roadmap.md'));
test('D-1 roadmapPath of a named roadmap is its file under openspec/roadmaps', () => assert.equal(GUARD.roadmapPath('alpha'), 'openspec/roadmaps/alpha.md'));
for (const [path, expected, why] of [
  ['openspec/roadmap.md', true, 'the default file'],
  ['openspec/roadmaps/alpha.md', true, 'a valid named file'],
  ['openspec/roadmaps/Beta.md', false, 'an invalid name'],
  ['openspec/roadmaps/x/y.md', false, 'a file in a sub-folder'],
  ['openspec/roadmaps/a.txt', false, 'not a markdown file'],
]) {
  test(`D-1 isRoadmapFile of ${path} is ${expected} (${why})`, () => assert.equal(GUARD.isRoadmapFile(path), expected));
}

// Invariant: a round label is what a run line can print back; anything else is no label.
// Layer: guard.mjs#isRoundLabel and #roundLabelOf. Suite: roadmap-named.
for (const label of ['2', '18c', '2.1-b']) test(`D-1 isRoundLabel accepts ${label}`, () => assert.equal(GUARD.isRoundLabel(label), true));
for (const label of ['2/3', 'é', '-a', '']) test(`D-1 isRoundLabel refuses ${JSON.stringify(label)}`, () => assert.equal(GUARD.isRoundLabel(label), false));
for (const [title, expected] of [
  ['Round 18c: x', '18c'],
  ['round 2: x', '2'],
  ['Round 2.1-b: x', '2.1-b'],
  ['Round 2', null],
  ['Round 2/3: x', null],
  ['Round é: x', null],
  ['Notes', null],
]) {
  test(`D-1 roundLabelOf ${JSON.stringify(title)} is ${expected}`, () => assert.equal(GUARD.roundLabelOf(title), expected));
}

// Invariant: an `after:` token names an id, in a roadmap when it is qualified.
// Layer: guard.mjs#afterIdOf and #afterRoadmapOf. Suite: roadmap-named.
for (const [token, id, roadmap] of [['x', 'x', null], ['default/x', 'x', 'default'], ['alpha/x', 'x', 'alpha']]) {
  test(`D-1 afterIdOf and afterRoadmapOf read ${token}`, () => {
    assert.equal(GUARD.afterIdOf(token), id);
    assert.equal(GUARD.afterRoadmapOf(token), roadmap);
  });
}

// ---------------------------------------------------------------- D-2: the parser

// Invariant: a qualified `after:` token with a valid roadmap name is kept as written; any other bad token is dropped; the item shape is today's.
// Layer: guard.mjs#parseRoadmap. Suite: roadmap-named.
test('D-2 parseRoadmap keeps a qualified after token as written', () => {
  const [round] = GUARD.parseRoadmap('## Round 1: a\n- [ ] y (after: alpha/x, z)\n');
  assert.deepEqual(round.items[0].after, ['alpha/x', 'z']);
});
test('D-2 parseRoadmap drops a token whose roadmap name is invalid (guard of today, stays so)', () => {
  const [round] = GUARD.parseRoadmap('## Round 1: a\n- [ ] y (after: Beta/x, z)\n');
  assert.deepEqual(round.items[0].after, ['z']);
});
test('D-2 parseRoadmap keeps an unclosed after list as text with no dependency (guard of today, stays so)', () => {
  const [round] = GUARD.parseRoadmap('## Round 1: a\n- [ ] y (after: a\n');
  assert.deepEqual(round.items[0].after, []);
  assert.match(round.items[0].text, /\(after: a/);
});
test('D-2 parseRoadmap of a bare after token is as before (guard of today, stays so)', () => {
  const [round] = GUARD.parseRoadmap('## Round 1: a\n- [ ] y (after: x, z.1)\n');
  assert.deepEqual(round.items[0], { id: 'y', done: false, after: ['x', 'z.1'], text: '', notes: '' });
});

// Invariant: a `## Round` line a session start prints waits on a qualified token's bare id, and prints the token as written.
// Layer: guard.mjs#roadmapReport (the session-start line). Suite: roadmap-named.
test('D-2 the session-start line waits on the bare id of a qualified after token', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUND_ONE('[ ] x', '[ ] y (after: alpha/x)') });
  const r = spawnSync('node', [join(here, 'guard.mjs'), 'session'], { input: JSON.stringify({ cwd: root }), encoding: 'utf8', env: process.env });
  assert.match(r.stdout, /- y: waiting on alpha\/x\n/);
  assert.match(r.stdout, /- x: not started\n/);
});

// ---------------------------------------------------------------- D-1: the lists of roadmaps

// Invariant: every roadmap of a repository is listed once, the default first, then by code point; a file that is no roadmap is named with its reason.
// Layer: guard.mjs#listRoadmaps. Suite: roadmap-named.
test('D-1 listRoadmaps lists the default first, then the named roadmaps by code point', () => {
  const root = projectWithRoadmaps({ zeta: ROUND_ONE('[ ] z'), alpha: ROUND_ONE('[ ] a1', '[ ] a2') }, { roadmap: ROUND_ONE('[ ] d') });
  const { roadmaps, invalid } = GUARD.listRoadmaps(root);
  assert.deepEqual(roadmaps.map((r) => r.name), ['default', 'alpha', 'zeta']);
  assert.deepEqual(roadmaps.map((r) => r.file), ['openspec/roadmap.md', 'openspec/roadmaps/alpha.md', 'openspec/roadmaps/zeta.md']);
  assert.deepEqual(roadmaps[1].rounds.flatMap((r) => r.items.map((i) => i.id)), ['a1', 'a2']);
  assert.deepEqual(invalid, []);
});
test('D-1 listRoadmaps names a file with an invalid name and ignores other files and sub-folders', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a'), Beta: ROUND_ONE('[ ] b'), a_b: ROUND_ONE('[ ] c') });
  put(root, { 'openspec/roadmaps/notes.txt': 'x\n', 'openspec/roadmaps/sub/deep.md': ROUND_ONE('[ ] d') });
  const { roadmaps, invalid } = GUARD.listRoadmaps(root);
  assert.deepEqual(roadmaps.map((r) => r.name), ['alpha']);
  assert.deepEqual(invalid.map((i) => [i.file, i.why]).sort(), [['openspec/roadmaps/Beta.md', 'name'], ['openspec/roadmaps/a_b.md', 'name']]);
});
test('D-1 listRoadmaps names a file it cannot read', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a') });
  symlinkSync(join(root, 'nowhere'), join(root, 'openspec', 'roadmaps', 'ghost.md'));
  const { roadmaps, invalid } = GUARD.listRoadmaps(root);
  assert.deepEqual(roadmaps.map((r) => r.name), ['alpha']);
  assert.deepEqual(invalid, [{ file: 'openspec/roadmaps/ghost.md', why: 'unreadable' }]);
});
test('D-1 listRoadmaps lists an empty file as a roadmap with no round', () => {
  const root = projectWithRoadmaps({ alpha: '' });
  assert.deepEqual(GUARD.listRoadmaps(root).roadmaps, [{ name: 'alpha', file: 'openspec/roadmaps/alpha.md', rounds: [] }]);
});
test('D-1 listRoadmaps of a project with no folder lists the default alone', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUND_ONE('[ ] d') });
  assert.deepEqual(GUARD.listRoadmaps(root).roadmaps.map((r) => r.name), ['default']);
});
test('D-1 listRoadmaps of a project with named files and no default file lists the named ones', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a') });
  assert.deepEqual(GUARD.listRoadmaps(root).roadmaps.map((r) => r.name), ['alpha']);
});
test('D-1 listRoadmaps of a project with no roadmap at all lists nothing', () => {
  assert.deepEqual(GUARD.listRoadmaps(gitRepo({ config: 'schema: devkit\n' })), { roadmaps: [], invalid: [] });
});

// Invariant: the same lists are read from a revision, through git, and a revision with no roadmap file gives empty lists.
// Layer: guard.mjs#listRoadmapsAt. Suite: roadmap-named.
test('D-1 listRoadmapsAt reads the committed roadmaps, not the working tree', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a'), Beta: ROUND_ONE('[ ] b') }, { roadmap: ROUND_ONE('[ ] d') });
  put(root, { 'openspec/roadmaps/gamma.md': ROUND_ONE('[ ] g') });
  const { roadmaps, invalid } = GUARD.listRoadmapsAt(root, 'HEAD');
  assert.deepEqual(roadmaps.map((r) => r.name), ['default', 'alpha']);
  assert.deepEqual(invalid, [{ file: 'openspec/roadmaps/Beta.md', why: 'name' }]);
  assert.deepEqual(roadmaps[0].rounds.flatMap((r) => r.items.map((i) => i.id)), ['d']);
});
test('D-1 listRoadmapsAt of a revision with neither file gives empty lists', () => {
  const root = gitRepo({ config: 'schema: devkit\n' });
  assert.deepEqual(GUARD.listRoadmapsAt(root, 'HEAD'), { roadmaps: [], invalid: [] });
});
test('D-1 listRoadmapsAt of a revision with the default file and no folder lists the default alone', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUND_ONE('[ ] d') });
  assert.deepEqual(GUARD.listRoadmapsAt(root, 'HEAD').roadmaps.map((r) => r.name), ['default']);
});

// Invariant: readRoadmap(root) is today's reader of the default file; readRoadmap(root, name) reads a named one.
// Layer: guard.mjs#readRoadmap. Suite: roadmap-named.
test('D-1 readRoadmap(root) is unchanged (guard of today, stays so) and readRoadmap(root, default) is the same read', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a') }, { roadmap: ROUND_ONE('[ ] d') });
  assert.deepEqual(GUARD.readRoadmap(root).flatMap((r) => r.items.map((i) => i.id)), ['d']);
  assert.deepEqual(GUARD.readRoadmap(root, 'default'), GUARD.readRoadmap(root));
});
test('D-1 readRoadmap(root, name) reads the named roadmap', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a') }, { roadmap: ROUND_ONE('[ ] d') });
  assert.deepEqual(GUARD.readRoadmap(root, 'alpha').flatMap((r) => r.items.map((i) => i.id)), ['a']);
});
test('D-1 readRoadmap of a named roadmap that is absent or has an invalid name is null, not the default', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a'), Beta: ROUND_ONE('[ ] b') }, { roadmap: ROUND_ONE('[ ] d') });
  assert.equal(GUARD.readRoadmap(root, 'nosuch'), null);
  assert.equal(GUARD.readRoadmap(root, 'Beta'), null);
  assert.equal(GUARD.readRoadmap(projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a') })), null, 'no default file');
});

// ---------------------------------------------------------------- D-1: what two roadmaps say about each other

const listing = (named) => Object.entries(named).map(([name, text]) => ({ name, file: GUARD.roadmapPath(name), rounds: GUARD.parseRoadmap(text) }));

// Invariant: an id on lines of two roadmaps, an `after:` naming a roadmap that is not there and one naming an id the roadmap lacks each give the line a named problem; a clean set gives none.
// Layer: guard.mjs#crossProblems. Suite: roadmap-named.
test('D-1 crossProblems names the other roadmap of a duplicate id on both', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] x', '[ ] only-d'), alpha: ROUND_ONE('[ ] x', '[ ] only-a') }));
  assert.deepEqual(problems.get('default').get('x'), { why: 'duplicate', params: { other: 'alpha' } });
  assert.deepEqual(problems.get('alpha').get('x'), { why: 'duplicate', params: { other: 'default' } });
  assert.equal(problems.get('default').has('only-d'), false);
  assert.equal(problems.get('alpha').has('only-a'), false);
});
test('D-1 crossProblems names the first other roadmap of a duplicate, the default first', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] x'), alpha: ROUND_ONE('[ ] x'), beta: ROUND_ONE('[ ] x') }));
  assert.equal(problems.get('beta').get('x').params.other, 'default');
  assert.equal(problems.get('alpha').get('x').params.other, 'default');
  assert.equal(problems.get('default').get('x').params.other, 'alpha');
});
test('D-1 crossProblems names an after token whose roadmap is not listed', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] y (after: beta/x)') }));
  assert.deepEqual(problems.get('default').get('y'), { why: 'after-roadmap', params: { after: 'beta/x' } });
});
test('D-1 crossProblems names an after token whose roadmap lists no such id', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] y (after: alpha/x)'), alpha: ROUND_ONE('[ ] other') }));
  assert.deepEqual(problems.get('default').get('y'), { why: 'after-missing', params: { after: 'alpha/x' } });
});
test('D-1 crossProblems gives no problem to a qualified token that resolves, nor to a bare id found in another roadmap', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] y (after: alpha/x)', '[ ] w (after: x)'), alpha: ROUND_ONE('[ ] x') }));
  assert.equal(problems.get('default').size, 0);
  assert.equal(problems.get('alpha').size, 0);
});
test('D-1 crossProblems of a clean set has an empty map per roadmap', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] d1'), alpha: ROUND_ONE('[ ] a1 (after: default/d1)') }));
  assert.deepEqual([...problems.keys()], ['default', 'alpha']);
  assert.deepEqual([...problems.values()].map((m) => m.size), [0, 0]);
});

// Invariant: an id belongs to the first roadmap, in list order, that holds a line for it.
// Layer: guard.mjs#roadmapOfId. Suite: roadmap-named.
test('D-1 roadmapOfId gives the first roadmap that holds the id, and null for an id no roadmap holds', () => {
  const roadmaps = listing({ default: ROUND_ONE('[ ] d', '[ ] both'), alpha: ROUND_ONE('[ ] a', '[ ] both') });
  assert.equal(GUARD.roadmapOfId(roadmaps, 'a'), 'alpha');
  assert.equal(GUARD.roadmapOfId(roadmaps, 'both'), 'default');
  assert.equal(GUARD.roadmapOfId(roadmaps, 'none'), null);
});

// ---------------------------------------------------------------- D-5: the run line

const runOf = (...lines) => GUARD.roadmapRunOf({ transcript_path: transcriptOf(lines) });
const marker = (line) => toolResultLine(`${line}\n{}`);

// Invariant: the newest run line decides, and it names the roadmap and the round only when it has them.
// Layer: guard.mjs#roadmapRunOf. Suite: roadmap-named.
test('D-5 roadmapRunOf of a default whole-roadmap line is exactly { command, stopping } (guard of today, stays so)', () => {
  assert.deepEqual(runOf(typedLine('roadmap 2'), marker('devkit-roadmap: 2')), { command: 'roadmap 2', stopping: false });
});
test('D-5 roadmapRunOf of a default stop line is exactly { command, stopping } (guard of today, stays so)', () => {
  assert.deepEqual(runOf(typedLine('roadmap stop'), marker('devkit-roadmap: stop')), { command: 'roadmap stop', stopping: true });
});
test('D-5 roadmapRunOf reads the roadmap of a named line', () => {
  assert.deepEqual(runOf(typedLine('roadmap alpha 2'), marker('devkit-roadmap: alpha 2')), { command: 'roadmap alpha 2', stopping: false, roadmap: 'alpha' });
});
test('D-5 roadmapRunOf reads the roadmap and the round of a named round line', () => {
  assert.deepEqual(runOf(typedLine('roadmap alpha round 2 3'), marker('devkit-roadmap: alpha round 2 3')), { command: 'roadmap alpha round 2 3', stopping: false, roadmap: 'alpha', round: '2' });
});
test('D-5 roadmapRunOf reads the round of a default round line', () => {
  assert.deepEqual(runOf(typedLine('roadmap round 18c 1'), marker('devkit-roadmap: round 18c 1')), { command: 'roadmap round 18c 1', stopping: false, round: '18c' });
});
test('D-5 roadmapRunOf reads a round label with a dot and a hyphen', () => {
  assert.equal(runOf(typedLine('roadmap round 2.1-b 1'), marker('devkit-roadmap: round 2.1-b 1')).round, '2.1-b');
});
test('D-5 roadmapRunOf reads a named stop line with its roadmap', () => {
  assert.deepEqual(runOf(typedLine('roadmap alpha stop'), marker('devkit-roadmap: alpha stop')), { command: 'roadmap alpha stop', stopping: true, roadmap: 'alpha' });
});
test('D-5 roadmapRunOf reads a named round stop line with its roadmap and round', () => {
  const run = runOf(typedLine('roadmap alpha round 2 stop'), marker('devkit-roadmap: alpha round 2 stop'));
  assert.equal(run.stopping, true);
  assert.equal(run.roadmap, 'alpha');
  assert.equal(run.round, '2');
});
test('D-5 roadmapRunOf: the newest line naming the default run after an alpha run carries no roadmap (guard of today, stays so)', () => {
  const run = runOf(typedLine('roadmap alpha 2'), marker('devkit-roadmap: alpha 2'), marker('devkit-roadmap: 2'));
  assert.deepEqual(run, { command: 'roadmap alpha 2', stopping: false });
});
test('D-5 roadmapRunOf: the newest line naming alpha after a default run carries alpha', () => {
  const run = runOf(typedLine('roadmap 2'), marker('devkit-roadmap: 2'), marker('devkit-roadmap: alpha 2'));
  assert.equal(run.roadmap, 'alpha');
});
test('D-5 roadmapRunOf: a newer typed roadmap command drops the roadmap of the older run (guard of today, stays so)', () => {
  assert.equal(runOf(typedLine('roadmap alpha 2'), marker('devkit-roadmap: alpha 2'), typedLine('roadmap 2')), null);
});
for (const line of ['devkit-roadmap: stop 2', 'devkit-roadmap: default 2', 'devkit-roadmap: Beta 2', 'devkit-roadmap: many', 'devkit-roadmap: alpha round é 2', 'devkit-roadmap: alpha round 2/3 2']) {
  test(`D-5 roadmapRunOf reads no run from ${JSON.stringify(line)} (guard of today, stays so)`, () => {
    assert.equal(runOf(typedLine('roadmap 2'), marker(line)), null);
  });
}

// ---------------------------------------------------------------- D-3: a run file and a lock per roadmap

// The alpha file by its name, so a fixture does not depend on the function under test.
const alphaFile = (root) => join(dirname(RUN.runFilePath(root)), 'roadmap-run-alpha.json');
const writeRunAt = (file, patch = {}) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, `${JSON.stringify({ version: 1, places: 1, ...patch })}\n`); };
// The run file of the default roadmap, moved to the `alpha` name: the change's record is then in the alpha run only.
const moveToAlpha = (root) => renameSync(RUN.runFilePath(root), alphaFile(root));
const baseOf = (file) => file.slice(file.lastIndexOf('/') + 1);
const twoRoadmaps = () => projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1') });

// Invariant: the default run keeps its file and lock; a named run has its own, in the same folder.
// Layer: run-file.mjs#runFilePath and #runLockPath. Suite: roadmap-named.
test('D-3 runFilePath without a roadmap, or of default, is roadmap-run.json (guard of today, passes on the base)', () => {
  const root = twoRoadmaps();
  assert.equal(baseOf(RUN.runFilePath(root)), 'roadmap-run.json');
  assert.equal(RUN.runFilePath(root, 'default'), RUN.runFilePath(root));
});
test('D-3 runFilePath of alpha is roadmap-run-alpha.json in the folder of the default file', () => {
  const root = twoRoadmaps();
  assert.equal(baseOf(RUN.runFilePath(root, 'alpha')), 'roadmap-run-alpha.json');
  assert.equal(dirname(RUN.runFilePath(root, 'alpha')), dirname(RUN.runFilePath(root)));
});
test('D-3 runLockPath swaps .json for .lock, for the default and a named file', () => {
  const root = twoRoadmaps();
  assert.equal(baseOf(RUN.runLockPath(RUN.runFilePath(root))), 'roadmap-run.lock');
  assert.equal(baseOf(RUN.runLockPath(alphaFile(root))), 'roadmap-run-alpha.lock');
});

// Invariant: a write of one run takes that run's lock only, and leaves every other run's files alone.
// Layer: roadmap-loop.mjs#updateRun. Suite: roadmap-named.
test('D-3 updateRun on the alpha file takes roadmap-run-alpha.lock and creates no default file or lock (guard of today, passes on the base)', () => {
  const root = twoRoadmaps();
  LOOP.updateRun(alphaFile(root), (run) => { run.places = 3; });
  const names = readdirSync(dirname(alphaFile(root)));
  assert.deepEqual(names, ['roadmap-run-alpha.json'], 'the lock is released and no default file appeared');
  assert.equal(RUN.readRun(alphaFile(root)).places, 3);
});
test('D-3 updateRun on the alpha file is not blocked by a held default lock', () => {
  const root = twoRoadmaps();
  const lock = join(dirname(RUN.runFilePath(root)), 'roadmap-run.lock');
  mkdirSync(dirname(lock), { recursive: true });
  writeFileSync(lock, '');
  LOOP.updateRun(alphaFile(root), (run) => { run.places = 2; }, { sleep: () => {} });
  assert.equal(RUN.readRun(alphaFile(root)).places, 2);
  assert.equal(existsSync(lock), true, 'the default lock is untouched');
});
test('D-3 updateRun on the default file still waits for the held default lock (guard of today)', () => {
  const root = twoRoadmaps();
  const lock = join(dirname(RUN.runFilePath(root)), 'roadmap-run.lock');
  mkdirSync(dirname(lock), { recursive: true });
  writeFileSync(lock, '');
  assert.throws(() => LOOP.updateRun(RUN.runFilePath(root), () => {}, { sleep: () => {} }), LOOP.RunFileBusy);
});
test('D-3 a write of the alpha run leaves the default file byte for byte (guard of today, passes on the base)', () => {
  const root = twoRoadmaps();
  writeRunAt(RUN.runFilePath(root), { session: 'S1' });
  const before = readFileSync(RUN.runFilePath(root), 'utf8');
  LOOP.updateRun(alphaFile(root), (run) => { run.stopping = true; });
  assert.equal(readFileSync(RUN.runFilePath(root), 'utf8'), before);
});

// Invariant: `runFiles` lists the default run and the existing run files of valid roadmap names, in name order.
// Layer: run-file.mjs#runFiles. Suite: roadmap-named.
test('D-3 runFiles lists default and the existing valid named files only', () => {
  const root = twoRoadmaps();
  const dir = dirname(RUN.runFilePath(root));
  for (const name of ['roadmap-run-beta.json', 'roadmap-run-alpha.json', 'roadmap-run-Beta.json', 'roadmap-run-.json', 'roadmap-run-alpha.lock', 'roadmap-run-x.json.tmp', 'roadmap-run-2.json']) writeRunAt(join(dir, name));
  assert.deepEqual(RUN.runFiles(root).map((f) => f.name), ['default', 'alpha', 'beta']);
  assert.deepEqual(RUN.runFiles(root).map((f) => baseOf(f.file)), ['roadmap-run.json', 'roadmap-run-alpha.json', 'roadmap-run-beta.json']);
});
test('D-3 runFiles lists default even when no file exists', () => {
  assert.deepEqual(RUN.runFiles(twoRoadmaps()).map((f) => f.name), ['default']);
});

// Invariant: a change's run is the first run file that records it, else its roadmap's, else the default's.
// Layer: run-file.mjs#runFileOfChange. Suite: roadmap-named.
const RECORDS = {
  tickets: { zz: { ticket: '0123456789abcdef', at: AT, claimedBy: null } }, startedSessions: { zz: { at: AT } }, occupied: { zz: { at: AT } },
  queued: { zz: { at: AT, why: 'place' } }, inflight: { zz: { kind: 'wait', stage: 'delivery', agentType: null, at: AT } }, declared: { zz: { state: 'blocked', why: 'x', params: {} } },
  starting: ['zz'], placed: { zz: { machine: 'm', at: AT } }, waits: { zz: [{ pid: 1, kind: 'github', at: AT, session: null }] },
};
for (const [field, value] of Object.entries(RECORDS)) {
  test(`D-3 runFileOfChange finds an id recorded in ${field} of the alpha run`, () => {
    const root = twoRoadmaps();
    writeRunAt(alphaFile(root), { [field]: value });
    assert.equal(RUN.runFileOfChange(root, 'zz'), alphaFile(root));
  });
}
test('D-3 runFileOfChange: the record wins over the roadmap file', () => {
  const root = twoRoadmaps();
  writeRunAt(alphaFile(root), { tickets: { d1: RECORDS.tickets.zz } });
  assert.equal(RUN.runFileOfChange(root, 'd1'), alphaFile(root), 'd1 is a line of the default roadmap');
});
test('D-3 runFileOfChange falls back to the run file of the roadmap that holds the line', () => {
  const root = twoRoadmaps();
  assert.equal(RUN.runFileOfChange(root, 'a1'), alphaFile(root));
  assert.equal(RUN.runFileOfChange(root, 'd1'), RUN.runFilePath(root));
});
test('D-3 runFileOfChange falls back to the default run file for an id nothing names', () => {
  const root = twoRoadmaps();
  assert.equal(baseOf(RUN.runFileOfChange(root, 'nowhere')), 'roadmap-run.json');
});
test('D-3 runFileOfChange: two run files naming the id, the default first', () => {
  const root = twoRoadmaps();
  writeRunAt(alphaFile(root), { tickets: { zz: RECORDS.tickets.zz } });
  writeRunAt(RUN.runFilePath(root), { tickets: { zz: RECORDS.tickets.zz } });
  assert.equal(RUN.runFileOfChange(root, 'zz'), RUN.runFilePath(root));
});

// Invariant: every reader and writer keyed by a change reads and writes that change's run, never the default's by habit.
// Layer: roadmap-loop.mjs (entryDecision, sessionNext, changeSessionStopDecision, wait, reply, session-wait). Suite: roadmap-named.
const entryOnAlpha = (tickets) => {
  const e = upEntry({ tickets: null });
  writeRunAt(alphaFile(e.root), { tickets });
  return e;
};
test('D-3 entryDecision claims a ticket minted in the alpha run file', () => {
  const e = entryOnAlpha(upTickets('a'));
  assert.deepEqual(labelOf(entryOf(e)), ['allow', 'claimed']);
  assert.equal(RUN.readRun(alphaFile(e.root)).tickets.a.claimedBy, 'session-upfront-0001');
  assert.equal(existsSync(RUN.runFilePath(e.root)), false, 'the default file is never made');
});
test('D-3 entryDecision refuses a ticket recorded in no run file (guard of today, passes on the base)', () => {
  const e = upEntry({ tickets: null });
  assert.equal(entryOf(e).decision, 'refuse');
});
test('D-3 entryDecision refuses a ticket that is not the one the alpha run minted', () => {
  const e = entryOnAlpha(upTickets('a', { ticket: 'fedcba9876543210' }));
  assert.deepEqual(labelOf(entryOf(e)), ['refuse', 'ticket-unknown']);
});

const heldOnAlpha = () => {
  const root = upChange({ run: { tickets: upTickets('a', { claimedBy: LK_SESSION }), occupied: { b: { at: AT } } } });
  approve(root);
  moveToAlpha(root);
  return root;
};
test('D-3 session-next of a change on the alpha run reads the alpha run: held for a place', () => {
  const root = heldOnAlpha();
  const a = jsonOf(cmd(root, ['session-next', '--change', 'a', ...FLAGS]).stdout);
  assert.deepEqual([a.kind, a.held.why], ['held', 'place']);
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 session-next of a change on the alpha run records its place in the alpha file only', () => {
  const root = upChange({ run: { tickets: upTickets('a', { claimedBy: LK_SESSION }) } });
  approve(root);
  moveToAlpha(root);
  cmd(root, ['session-next', '--change', 'a', ...FLAGS]);
  assert.deepEqual(Object.keys(RUN.readRun(alphaFile(root)).occupied), ['a']);
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 the stop of a claimed change session held for a place reads the alpha run', () => {
  const root = heldOnAlpha();
  const { d } = withTmp((tmp) => ({ tmp, d: LOOP.changeSessionStopDecision(upStopInput(root), { env: LK_ENV, gh: OFFLINE, load: () => 10 }) }));
  assert.deepEqual([d.decision, d.why, d.change], ['allow', 'held', 'a']);
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 reply blocked records the declared end in the change\'s run', async () => {
  const root = upChange({ run: { tickets: upTickets('a', { claimedBy: LK_SESSION }) } });
  moveToAlpha(root);
  const r = await LOOP.runCommand(['reply', 'blocked', '--lang', 'en', '--param', 'id=a', '--param', 'why=tests-red', '--param', 'phase=1'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE, load: () => 10 });
  assert.equal(r.code, 0, r.stderr);
  assert.equal(RUN.readRun(alphaFile(root)).declared.a.state, 'blocked');
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 wait writes the change\'s run (marked and cleared there), never the default', async () => {
  const root = upChange({ run: { tickets: upTickets('a', { claimedBy: LK_SESSION }) } });
  moveToAlpha(root);
  const before = RUN.readRun(alphaFile(root)).updatedAt;
  const r = await LOOP.runCommand(['wait', '--change', 'a', ...FLAGS, '--interval', '5'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE, load: () => 10, sleep: async () => {} });
  assert.equal(r.code, 0, r.stderr);
  assert.notEqual(RUN.readRun(alphaFile(root)).updatedAt, before, 'the alpha run was written');
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 session-wait records and clears its wait in the change\'s run', async () => {
  const root = heldOnAlpha();
  const seen = [];
  const sleep = async () => {
    seen.push(RUN.readRun(alphaFile(root)).waits.a?.length);
    const run = RUN.readRun(alphaFile(root));
    writeRunAt(alphaFile(root), { ...run, occupied: {} });
  };
  const r = await LOOP.runCommand(['session-wait', '--change', 'a', ...FLAGS, '--interval', '5', '--session', 'S-a'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE, load: () => 10, sleep });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(seen, [1], 'recorded in the alpha run while it waited');
  assert.equal(RUN.readRun(alphaFile(root)).waits.a, undefined);
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});

// Invariant: the places of a `run` claim are the places of the run the change belongs to.
// Layer: change-loop.mjs#placeFacts and #placeChange. Suite: roadmap-named.
const hash12 = (text) => `sha256:${createHash('sha256').update(text).digest('hex').slice(0, 12)}`;
function placedOnAlpha(places) {
  const t = roundRepo({ roadmap: '# Roadmap\n', config: 'schema: devkit\nship:\n  devkit: pr\n', files: { 'openspec/roadmaps/alpha.md': ROUND_ONE('[ ] mine') } });
  const env = { ...t.ghAt(t.main).env, ...SET_LOOP };
  const busy = t.addWt('busy');
  put(busy, { 'openspec/changes/busy/.openspec.yaml': 'schema: devkit\nx-devkit-machine: avel\nx-devkit-places: 1\n', 'openspec/changes/busy/approval.md': '# Approval\n\n- Status: APPROVED\n' });
  commitAll(busy, 'plan');
  git(busy, 'push', '-q', 'origin', 'busy');
  CHANGE.openChange(t.main, 'mine', { script: 'devkit', why: 'doubt', request: 'Add a thing\n', lang: 'en', env: cleanEnvLoop, machine: 'avel', places: 'run' });
  git(t.main, 'fetch', '-q', '--prune', 'origin');
  const wt = wtOf(t, 'mine');
  const c0 = git(wt, 'rev-parse', 'HEAD');
  const dir = 'openspec/changes/mine';
  const readiness = `${head('readiness', c0)}# Readiness\n\n- Status: APPROVED\n`;
  put(wt, {
    [`${dir}/requirements.md`]: `${head('requirements', c0)}# Requirements\n`, [`${dir}/proposal.md`]: `${head('proposal', c0)}${PROPOSAL}`, [`${dir}/specs/s/spec.md`]: `${head('specs', c0)}# Spec\n`,
    [`${dir}/design.md`]: `${head('design', c0)}# Design\n`, [`${dir}/tasks.md`]: `${head('tasks', c0)}# Tasks\n\n## 1. First\n- [ ] 1.1 code\n`, [`${dir}/readiness.md`]: readiness,
    [`${dir}/approval.md`]: `${head('approval', c0)}# Approval\n\n- Status: APPROVED\n- Readiness: ${hash12(readiness)}\n`,
  });
  writeRunAt(alphaFile(t.main), { places });
  return { t, wt, env };
}
test('D-3 placeFacts takes the places of the change\'s own run: 2 places in alpha, one held, so take-place', () => {
  const { wt, env } = placedOnAlpha(2);
  const r = CHANGE.main(['next', '--change', 'mine', '--lang', 'en'], { cwd: wt, env });
  assert.equal(actionOf(r.stdout).step, 'take-place', r.stdout);
});
test('D-3 placeFacts with 1 place in the alpha run and one held ends waiting for a place (guard of today, passes on the base)', () => {
  const { wt, env } = placedOnAlpha(1);
  const r = CHANGE.main(['next', '--change', 'mine', '--lang', 'en'], { cwd: wt, env });
  assert.equal(actionOf(r.stdout).end?.why, 'no-place', r.stdout);
});
test('D-3 placeChange counts the places of the change\'s own run', () => {
  const { wt, env } = placedOnAlpha(2);
  const r = CHANGE.main(['place', 'mine', '--lang', 'en'], { cwd: wt, env });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual([JSON.parse(r.stdout).taken, JSON.parse(r.stdout).places], [true, 2]);
});

// Invariant: the board lists the changes of every run file, each with the facts of its own run.
// Layer: change-loop.mjs#stateEntries. Suite: roadmap-named.
test('D-3 stateEntries names the changes of two run files, each with its own run\'s facts', () => {
  const root = twoRoadmaps();
  writeRunAt(RUN.runFilePath(root), { declared: { d1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  writeRunAt(alphaFile(root), { declared: { a1: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { gate: 'decision' } } } });
  const entries = CHANGE.stateEntries(root, { lang: 'en', env: cleanEnvLoop, gh: OFFLINE });
  assert.deepEqual(entries.map((e) => [e.change, e.state]), [['a1', 'waiting-for-owner'], ['d1', 'blocked']]);
});

// Invariant: the status line marks the session that a run file records, whichever roadmap's run it is.
// Layer: status-line.mjs#coordinates. Suite: roadmap-named.
const barFor = async (root, session) => (await barMain(['--lang', 'en'], {
  stdin: JSON.stringify({ session_id: session, workspace: { current_dir: root }, cwd: root }),
  stateCommand: [process.execPath, '-e', 'process.stdout.write(JSON.stringify({ changes: [] }))'],
})).stdout;
test('D-3 status-line coordinates is true for a session recorded by the alpha run', async () => {
  const root = twoRoadmaps();
  writeRunAt(alphaFile(root), { session: 'S-alpha' });
  assert.match(await barFor(root, 'S-alpha'), /in play/);
});
test('D-3 status-line coordinates is false for a session no run file records (guard of today, passes on the base)', async () => {
  const root = twoRoadmaps();
  writeRunAt(alphaFile(root), { session: 'S-alpha' });
  assert.equal(await barFor(root, 'S-other'), '');
});
