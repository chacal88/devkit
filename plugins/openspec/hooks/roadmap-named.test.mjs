// The named roadmaps (multi-roadmaps): the reader of every roadmap and the run line, then the rest of the change's behaviour. Run by `node scripts/test-suite.mjs`, in a process of its own;
// alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs`. Git fixtures, so it is a slow file of scripts/test-map.json.
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { symlinkSync, unlinkSync, mkdirSync, writeFileSync, readFileSync, existsSync, renameSync, readdirSync, realpathSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as GUARD from './guard.mjs';
import { typedLine, toolResultLine, transcriptOf, gitRepo } from './test-fixtures.mjs';
import { projectWithRoadmaps, lkProject, lkStopInput, lkAgentInput, lkOpts, lkTyped, lkResult, lkAssistant, lkStored, lkTranscript, lkSandbox, BRIEF, PLANNER_TYPE, UP_TO_TASKS, rowAt, upBase, upChange, approve, AT, conductedRun, helperNextOf, withTmp } from './roadmap-loop-fixtures.mjs';
import * as RUN from './run-file.mjs';
import * as LOOP from './roadmap-loop.mjs';
import * as CHANGE from './change-loop.mjs';
import { main as barMain } from './status-line.mjs';
import { putRun, doStatus, OFFLINE, FLAGS, cmd, jsonOf, roundRepo, put, commitAll, git, head, actionOf, SET_LOOP, cleanEnvLoop, doRun, doNext, addOpen, events } from './test-fixtures.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { PROPOSAL, wtOf } from './change-loop-fixtures.mjs';
import { createHash } from 'node:crypto';
import { pm, retroMd, retroPath, ARCHIVED_DIR } from './test-fixtures.mjs';
import * as DC from './deliver-check.mjs';
import { project, addChange, departIn, ciIn } from './delivery-train-fixtures.mjs';
import { fakeGitFile, realGit, spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { countReads } from './stage-models-fixtures.mjs';

fakeGitFile();

const here = dirname(fileURLToPath(import.meta.url));
const ROUND_ONE = (...lines) => `# Roadmap\n\n## Round 1: flags\n${lines.map((l) => `- ${l}`).join('\n')}\n`;

// ---------------------------------------------------------------- D-1: the names, the paths and the labels

// Invariant: a roadmap's name is a lower-case word that no command word or round number can be mistaken for.
// Layer: guard.mjs#isRoadmapName. Suite: roadmap-named.
for (const name of ['alpha', 'a-1', '18c']) {
  test(`D-1 isRoadmapName accepts ${name}`, () => assert.equal(GUARD.isRoadmapName(name), true));
}
for (const name of ['stop', 'round', 'default', 'tick', '12', 'Beta', '-a', 'a_b', '']) {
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

// Invariant: a qualified `after:` token with a valid roadmap name is kept as written; any other bad token stays out of `after` and is kept in `afterMalformed`; a line with only well-formed tokens has today's item shape.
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
  const r = spawnNodeSync('node', [join(here, 'guard.mjs'), 'session'], { input: JSON.stringify({ cwd: root }), encoding: 'utf8', env: process.env });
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
test('D-1 listRoadmaps lists the file openspec/roadmaps/tick.md as invalid: tick is a reserved word (helper-conductor D-5)', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a'), tick: ROUND_ONE('[ ] t') });
  const { roadmaps, invalid } = GUARD.listRoadmaps(root);
  assert.deepEqual(roadmaps.map((r) => r.name), ['alpha']);
  assert.deepEqual(invalid, [{ file: 'openspec/roadmaps/tick.md', why: 'name' }]);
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
// Class E (helper-conductor D-15): the tickets and the started sessions are no records any more; the claims, the holds and the owner's lines of the conductor are.
const RECORDS = {
  occupied: { zz: { at: AT } }, claims: { zz: { session: 'T1', at: AT, heartbeat: AT } }, holds: { zz: { kind: 'place', at: AT, recheckAt: null, params: {} } },
  ownerWaits: { zz: { gate: 'approval', questions: [], request: null, summary: null, at: AT, shown: [], pushedAt: null } },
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
  writeRunAt(alphaFile(root), { occupied: { d1: RECORDS.occupied.zz } });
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
  writeRunAt(alphaFile(root), { occupied: { zz: RECORDS.occupied.zz } });
  writeRunAt(RUN.runFilePath(root), { occupied: { zz: RECORDS.occupied.zz } });
  assert.equal(RUN.runFileOfChange(root, 'zz'), RUN.runFilePath(root));
});

// Invariant: every reader and writer keyed by a change reads and writes that change's run, never the default's by habit.
// Layer: roadmap-loop.mjs (helper-next, wait, reply). Suite: roadmap-named. Class M/E (helper-conductor D-15): the entry, the session stop and session-wait went with the sessions.
const heldOnAlpha = () => {
  const root = upChange({ run: conductedRun(['a'], { places: 1, occupied: { b: { at: AT } } }) });
  addOpen(root, 'b'); // an occupied entry of a change that is not open is pruned before the place rule (D-3)
  approve(root);
  moveToAlpha(root);
  return root;
};
test('D-3 helper-next of a change on the alpha run reads the alpha run: held for a place', () => {
  const root = heldOnAlpha();
  const a = helperNextOf(root, 'a');
  assert.deepEqual([a.kind, a.held.why], ['end', 'place']);
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 helper-next of a change on the alpha run records its place in the alpha file only', () => {
  const root = upChange({ run: conductedRun(['a'], { places: 1 }) });
  approve(root);
  moveToAlpha(root);
  helperNextOf(root, 'a');
  assert.deepEqual(Object.keys(RUN.readRun(alphaFile(root)).occupied), ['a']);
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 reply blocked records the declared end in the change\'s run', async () => {
  const root = upChange({ run: { occupied: { a: { at: AT } } } });
  moveToAlpha(root);
  const r = await LOOP.runCommand(['reply', 'blocked', '--lang', 'en', '--param', 'id=a', '--param', 'why=tests-red', '--param', 'phase=1'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE, load: () => 10 });
  assert.equal(r.code, 0, r.stderr);
  assert.equal(RUN.readRun(alphaFile(root)).declared.a.state, 'blocked');
  assert.equal(existsSync(RUN.runFilePath(root)), false);
});
test('D-3 wait writes the change\'s run (marked and cleared there), never the default', async () => {
  const root = upChange({ run: { occupied: { a: { at: AT } } } });
  moveToAlpha(root);
  const before = RUN.readRun(alphaFile(root)).updatedAt;
  const r = await LOOP.runCommand(['wait', '--change', 'a', ...FLAGS, '--interval', '5'], { cwd: root, env: cleanEnvLoop, gh: OFFLINE, load: () => 10, sleep: async () => {} });
  assert.equal(r.code, 0, r.stderr);
  assert.notEqual(RUN.readRun(alphaFile(root)).updatedAt, before, 'the alpha run was written');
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
// Invariant: the parallel state listing reads the ids of every run file, as stateEntries does (the base's listing joined with D-3).
// Layer: change-loop.mjs#stateListing through listingIds. Suite: roadmap-named.
test('D-3 stateListing reads a change only the alpha run file names, beside one of the default run', async () => {
  const root = twoRoadmaps();
  writeRunAt(RUN.runFilePath(root), { declared: { d1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  writeRunAt(alphaFile(root), { declared: { a1: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { gate: 'decision' } } } });
  const read = [];
  const readOne = async (id) => {
    read.push(id);
    return { id, code: 0, signal: null, stderr: '', error: null, stdout: JSON.stringify({ version: 1, changes: [{ change: id }] }) };
  };
  const r = await CHANGE.stateListing(['state', '--lang', 'en', '--offline'], { env: cleanEnvLoop, cwd: root, readOne });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(read.sort(), ['a1', 'd1']);
  assert.deepEqual(JSON.parse(r.stdout).changes.map((e) => e.change), ['a1', 'd1']);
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

// ================================================================ phase 4: the command, the round run, the blocked lines and the shared pool (D-4 to D-9)

const ROUNDS = (...rounds) => `# Roadmap\n\n${rounds.map(([title, ...lines]) => `## ${title}\n${lines.map((l) => `- ${l}`).join('\n')}\n`).join('\n')}`;
const startsOf = (r) => jsonOf(r.stdout).actions.filter((a) => a.kind === 'start').map((a) => a.change);
// `run` records the run and asks for its scheduled task (helper-conductor D-5) and decides nothing; the decision core these tests pin is `next`'s, on the run `run` recorded
// (same roadmap, same round, a turn the owner typed). Layer: roadmap-loop.mjs#runCmd then #nextCmd.
function decided(root, words, { session, extra, ...opts } = {}) {
  const ran = doRun(root, words, { session, extra, ...opts });
  if (!ran.stdout.startsWith('devkit-roadmap:')) return ran;
  const [, name, round] = /^devkit-roadmap: (?:(?!round )([a-z][a-z0-9-]*) )?(?:round (\S+) )?(?:\d+|stop)$/.exec(ran.stdout.split('\n')[0]) ?? [];
  return doNext(root, [...(name ? ['--roadmap', name] : []), ...(round ? ['--round', round] : [])], opts);
}
const firstLine = (r) => r.stdout.split('\n')[0];
const wrote = (root, name = 'default') => existsSync(RUN.runFilePath(root, name));
const stateAt = (root, name = 'default') => JSON.parse(readFileSync(RUN.runFilePath(root, name), 'utf8'));
const shaOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const archive = (root, id) => { put(root, { [`openspec/changes/archive/2026-11-20-${id}/.openspec.yaml`]: 'schema: devkit\n' }); commitAll(root, `archive ${id}`); };
const say = (key, params) => render('en', key, params);
const render = CHANGE.render;
const NOT_NAMED = new Set();
const ALPHA = new Set(['alpha']);

// ---------------------------------------------------------------- D-4: the command's words

// Invariant: the owner's words read `[<name>] [round <k>] [<n>|stop]`; a word is read as a name only when a named roadmap exists, so a repository without one is answered as before.
// Layer: roadmap-loop.mjs#parseRoadmapArgs. Suite: roadmap-named.
const PLACES = (places) => ({ kind: 'places', places });
const STOP = { kind: 'stop' };
const BAD = (word) => ({ kind: 'invalid', word });
const FOR = (roadmap, round, rest, extra = {}) => ({ roadmap, round, ...extra, ...rest });
const ARGS = [
  // [text, with no named roadmap, with { alpha }]
  ['many', FOR('default', null, BAD('many')), FOR('many', null, PLACES(1), { unknown: true })],
  ['roadmap roadmap', FOR('default', null, BAD('roadmap')), FOR('roadmap', null, PLACES(1), { unknown: true })],
  ['2 3', FOR('default', null, BAD('2 3')), FOR('default', null, BAD('2 3'))],
  ['stop', FOR('default', null, STOP), FOR('default', null, STOP)],
  ['Roadmap 3', FOR('default', null, PLACES(3)), FOR('default', null, PLACES(3))],
  ['', FOR('default', null, PLACES(1)), FOR('default', null, PLACES(1))],
  ['default 2', FOR('default', null, BAD('default 2')), FOR('default', null, PLACES(2))],
  ['alpha', FOR('default', null, BAD('alpha')), FOR('alpha', null, PLACES(1))],
  ['alpha 2', FOR('default', null, BAD('alpha 2')), FOR('alpha', null, PLACES(2))],
  ['alpha round 2 3', FOR('default', null, BAD('alpha round 2 3')), FOR('alpha', '2', PLACES(3))],
  ['alpha round 2 x', FOR('default', null, BAD('alpha round 2 x')), FOR('alpha', '2', BAD('x'))],
  ['round 18C', FOR('default', '18c', PLACES(1)), FOR('default', '18c', PLACES(1))],
  ['default round 2 2', FOR('default', null, BAD('default round 2 2')), FOR('default', '2', PLACES(2))],
  ['alpha round', FOR('default', null, BAD('alpha round')), FOR('alpha', null, BAD('round'))],
  ['round', FOR('default', null, BAD('round')), FOR('default', null, BAD('round'))],
  ['alpha round 2/3', FOR('default', null, BAD('alpha round 2/3')), FOR('alpha', null, BAD('round 2/3'))],
  ['round 2/3', FOR('default', null, BAD('round 2/3')), FOR('default', null, BAD('round 2/3'))],
  ['alpha stop', FOR('default', null, BAD('alpha stop')), FOR('alpha', null, STOP)],
  ['Alpha', FOR('default', null, BAD('Alpha')), FOR('default', null, BAD('Alpha'))],
  ['nosuch', FOR('default', null, BAD('nosuch')), FOR('nosuch', null, PLACES(1), { unknown: true })],
];
for (const [text, plain, withAlpha] of ARGS) {
  test(`D-4 parseRoadmapArgs ${JSON.stringify(text)} with no named roadmap`, () => assert.deepEqual(LOOP.parseRoadmapArgs(text, { named: NOT_NAMED }), plain));
  test(`D-4 parseRoadmapArgs ${JSON.stringify(text)} with the named roadmap alpha`, () => assert.deepEqual(LOOP.parseRoadmapArgs(text, { named: ALPHA }), withAlpha));
}

// Invariant: `run` answers a word it cannot run before it writes anything: the invalid word, the unknown roadmap, no roadmap file, the unknown round.
// Layer: roadmap-loop.mjs#runCmd. Suite: roadmap-named.
const ALPHA_ROUNDS = ROUNDS(['Round 1: a', '[ ] a1'], ['Round 2: b', '[ ] a2'], ['Round 2/3: x', '[ ] a3']);
const alphaProject = () => projectWithRoadmaps({ alpha: ALPHA_ROUNDS }, { roadmap: ROUND_ONE('[ ] d1') });
const writtenNothing = (root) => assert.deepEqual([wrote(root), wrote(root, 'alpha')], [false, false], 'no run file is written');
test('D-4 run of an unknown roadmap lists default and alpha and writes no file', () => {
  const root = alphaProject();
  const r = doRun(root, 'nosuch');
  assert.deepEqual([r.code, r.stdout], [0, `${say('roadmap-unknown', { word: 'nosuch', list: 'default, alpha' })}\n`]);
  writtenNothing(root);
});
test('D-4 run of an unknown roadmap lists alpha alone when there is no default file', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_ROUNDS });
  assert.equal(doRun(root, 'nosuch').stdout, `${say('roadmap-unknown', { word: 'nosuch', list: 'alpha' })}\n`);
});
test('D-4 run of an unknown round lists the labels of alpha and not the round with no label', () => {
  const root = alphaProject();
  const r = doRun(root, 'alpha round 9');
  assert.equal(r.stdout, `${say('roadmap-round-unknown', { name: 'alpha', round: '9', list: '1, 2' })}\n`);
  assert.ok(!r.stdout.includes('2/3'), r.stdout);
  writtenNothing(root);
});
test('D-4 run of a malformed round label is the invalid word and writes no file', () => {
  const root = alphaProject();
  assert.equal(doRun(root, 'alpha round 2/3').stdout, `${say('roadmap-invalid', { word: 'round 2/3' })}\n`);
  writtenNothing(root);
});
test('D-4 run of a round of a roadmap with no round label gives roadmap-round-none', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Phase one', '[ ] a1']) }, { roadmap: ROUND_ONE('[ ] d1') });
  assert.equal(doRun(root, 'alpha round 1').stdout, `${say('roadmap-round-none', { name: 'alpha', round: '1' })}\n`);
  writtenNothing(root);
});
test('D-4 run of an unknown round of the default roadmap names default', () => {
  const root = alphaProject();
  assert.equal(doRun(root, 'round 9').stdout, `${say('roadmap-round-unknown', { name: 'default', round: '9', list: '1' })}\n`);
  writtenNothing(root);
});
test('D-4 run of a default run with no default file answers roadmap-none even when alpha exists', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_ROUNDS });
  assert.equal(doRun(root, '2').stdout, `${say('roadmap-none')}\n`);
  writtenNothing(root);
});
test('D-4 run of `roadmap many` in a project with no named roadmap is the invalid word (guard of today, passes on the base)', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUND_ONE('[ ] d1') });
  assert.equal(doRun(root, 'roadmap many').stdout, `${say('roadmap-invalid', { word: 'many' })}\n`);
  assert.equal(wrote(root), false);
});

// Invariant: a default run's run line and JSON are what they were before multi-roadmaps (AC-14), held as constants captured on the base, and its run file is the empty run with the fields the run sets.
// Layer: roadmap-loop.mjs#runCmd. Suite: roadmap-named.
// The reply is a constant captured by running the base's `run` on this project; the file is emptyRun() with the fields the run sets, and its `updatedAt` and `capacity` move.
const DEFAULT_RUN_STDOUT = 'devkit-roadmap: 2\n{\n  "version": 1,\n  "places": 2,\n  "open": [],\n  "stopping": false,\n  "lines": [],\n  "actions": [\n    {\n      "change": "a",\n      "kind": "start",\n      "request": "a",\n      "progressKey": "start"\n    },\n    {\n      "change": "b",\n      "kind": "start",\n      "request": "b",\n      "progressKey": "start"\n    }\n  ],\n  "ask": null,\n  "end": null\n}\n';
// The run file a default run writes: emptyRun() with the fields this run sets; `updatedAt` and `capacity` move and are checked apart (roadmap-named-nits AC-4).
const DEFAULT_RUN_FILE = (() => {
  const { updatedAt, capacity, items, ...fields } = RUN.emptyRun(); // `items` is checked apart: the run records one waiting session per item (roadmap-run-preopens-sessions D-2)
  return JSON.stringify({ ...fields, session: 'S1', places: 2, starting: ['a', 'b'], queue: ['a', 'b', 'c'] });
})();
// helper-conductor D-5: `run` no longer decides, so the guard reads the decision of `next` on the run `run` recorded; the run file also holds the conductor's fields.
test('AC-14 a default run prints, returns and writes what it did before this change (guard of today, passes on the base)', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUND_ONE('[ ] a', '[ ] b', '[ ] c') });
  const r = decided(root, 'roadmap 2');
  assert.equal(r.stdout, DEFAULT_RUN_STDOUT);
  const { updatedAt, capacity, items, ...rest } = stateAt(root);
  assert.deepEqual(Object.keys(items), ['a', 'b', 'c'], 'one waiting session recorded per queued item');
  assert.equal(typeof updatedAt, 'string');
  assert.deepEqual([capacity.suites, capacity.gates, capacity.concurrency, typeof capacity.at], [1, 2, 4, 'string'], 'the test caps of the run at their defaults (D-25)');
  assert.equal(JSON.stringify(rest), DEFAULT_RUN_FILE);
  assert.deepEqual(readdirSync(dirname(RUN.runFilePath(root))).filter((f) => f.startsWith('roadmap-run-')), [], 'no named run file');
});

// ---------------------------------------------------------------- AC-1, AC-3, AC-4: one roadmap per run

// Invariant: the run of a roadmap starts the ready lines of that roadmap only, in file order, and each run keeps its own file.
// Layer: roadmap-loop.mjs#runCmd, #collectRoadmap. Suite: roadmap-named.
test('AC-1 run of alpha starts only the line of alpha and writes roadmap-run-alpha.json only', () => {
  const root = twoRoadmaps();
  const r = decided(root, 'alpha');
  assert.deepEqual(startsOf(r), ['a1']);
  assert.deepEqual([wrote(root, 'alpha'), wrote(root)], [true, false]);
});
test('AC-1 run with no name starts only the line of the default roadmap (guard of today, passes on the base)', () => {
  const root = twoRoadmaps();
  assert.deepEqual(startsOf(decided(root, '')), ['d1']);
  assert.deepEqual([wrote(root), wrote(root, 'alpha')], [true, false]);
});
test('AC-1 run of the word default starts only the line of the default roadmap', () => {
  const root = twoRoadmaps();
  assert.deepEqual(startsOf(decided(root, 'default')), ['d1']);
  assert.equal(wrote(root, 'alpha'), false);
});
const THREE_ROUNDS = ROUNDS(['Round 1: one', '[ ] r1a'], ['Round 2: two', '[ ] r2a', '[ ] r2b', '[ ] r2c', '[ ] r2d'], ['Round 3: three', '[ ] r3a']);
test('AC-3 run of alpha round 2 3 starts three of the four ready lines of round 2', () => {
  const root = projectWithRoadmaps({ alpha: THREE_ROUNDS });
  assert.deepEqual(startsOf(decided(root, 'alpha round 2 3')), ['r2a', 'r2b', 'r2c']);
});
test('AC-3 run of alpha 2 starts two lines of the whole roadmap, in file order', () => {
  const root = projectWithRoadmaps({ alpha: THREE_ROUNDS });
  assert.deepEqual(startsOf(decided(root, 'alpha 2')), ['r1a', 'r2a']);
});
test('AC-4 alpha stop with both runs under way leaves roadmap-run.json byte for byte', () => {
  const root = twoRoadmaps();
  doRun(root, '');
  doRun(root, 'alpha', { session: 'S2' });
  const before = shaOf(RUN.runFilePath(root));
  const r = doRun(root, 'alpha stop', { session: 'S2' });
  assert.equal(firstLine(r), 'devkit-roadmap: alpha stop');
  // roadmap-run-preopens-sessions: alpha records item sessions, so it is conducted and its stop with no live claim ends it at once; the default run's file is still left alone.
  assert.deepEqual([stateAt(root, 'alpha').stopping, stateAt(root, 'alpha').ended.why], [false, 'stopped']);
  assert.equal(shaOf(RUN.runFilePath(root)), before);
  assert.equal(stateAt(root).stopping, false);
});

// ---------------------------------------------------------------- D-5: the run lines

// Invariant: the run line names the roadmap and the round of a named or round run, and a default whole run prints today's line.
// Layer: roadmap-loop.mjs#decisionText. Suite: roadmap-named.
test('D-5 the run line of alpha 1 names alpha', () => assert.equal(firstLine(doRun(twoRoadmaps(), 'alpha')), 'devkit-roadmap: alpha 1'));
test('D-5 the run line of alpha round 2 3 names the roadmap and the round', () => assert.equal(firstLine(doRun(projectWithRoadmaps({ alpha: THREE_ROUNDS }), 'alpha round 2 3')), 'devkit-roadmap: alpha round 2 3'));
test('D-5 the run line of a round of the default roadmap names the round only', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUNDS(['Round 18c: live', '[ ] x1'], ['Round 19: next', '[ ] x2']) });
  assert.equal(firstLine(doRun(root, 'round 18C')), 'devkit-roadmap: round 18c 1');
});
test('D-5 the run line of alpha stop names alpha', () => assert.equal(firstLine(doRun(twoRoadmaps(), 'alpha stop')), 'devkit-roadmap: alpha stop'));
test('D-5 the run line of default 2 is the default line', () => assert.equal(firstLine(doRun(twoRoadmaps(), 'default 2')), 'devkit-roadmap: 2'));
test('D-5 the run line of a plain default run is today\'s (guard of today, passes on the base)', () => assert.equal(firstLine(doRun(twoRoadmaps(), '2')), 'devkit-roadmap: 2'));

// ---------------------------------------------------------------- D-6: the commands that act on the coordinating run

// Invariant: `next`, `check` and `hold` act on the run their flags name; an unknown roadmap or round is a usage error that writes no file; a session recorded on a named roadmap that forgets the flag is refused.
// Layer: roadmap-loop.mjs#nextCmd, #checkCmd, #holdCmd. Suite: roadmap-named.
const holdOf = (root, extra, env = cleanEnvLoop) => LOOP.runCommand(['hold', ...FLAGS, '--interval', '5', ...extra], { cwd: root, env, gh: OFFLINE, load: () => 10, sleep: async () => {} });
function sessionEnv(...lines) {
  const config = tmpFolder('devkit-named-session-');
  mkdirSync(join(config, 'projects', 'p'), { recursive: true });
  writeFileSync(join(config, 'projects', 'p', 'sess-named.jsonl'), readFileSync(transcriptOf(lines), 'utf8'));
  return { ...cleanEnvLoop, CLAUDE_CONFIG_DIR: config, CLAUDE_CODE_SESSION_ID: 'sess-named' };
}
const NAMED_RUN = () => sessionEnv(typedLine('roadmap alpha 2'), marker('devkit-roadmap: alpha 2'));
const DEFAULT_RUN = () => sessionEnv(typedLine('roadmap 2'), marker('devkit-roadmap: 2'));
test('D-6 next with --roadmap alpha acts on the alpha run and prints its run line', () => {
  const root = twoRoadmaps();
  doRun(root, 'alpha 2');
  const before = stateAt(root, 'alpha').places;
  const r = doNext(root, ['--roadmap', 'alpha']);
  assert.deepEqual([r.code, firstLine(r), before], [0, 'devkit-roadmap: alpha 2', 2]);
  assert.equal(wrote(root), false);
});
test('D-6 next with --roadmap alpha --round 2 prints the round in the run line', () => {
  const root = projectWithRoadmaps({ alpha: THREE_ROUNDS });
  doRun(root, 'alpha round 2 2');
  assert.equal(firstLine(doNext(root, ['--roadmap', 'alpha', '--round', '2'])), 'devkit-roadmap: alpha round 2 2');
});
test('D-6 next without flags acts on the default run (guard of today, passes on the base)', () => {
  const root = twoRoadmaps();
  doRun(root, '2');
  assert.equal(firstLine(doNext(root)), 'devkit-roadmap: 2');
});
test('D-6 hold with --roadmap alpha watches the alpha run and leaves the default file alone', async () => {
  const root = twoRoadmaps();
  doRun(root, 'alpha');
  const r = await holdOf(root, ['--roadmap', 'alpha']);
  assert.equal(r.code, 0, r.stdout);
  assert.equal(stateAt(root, 'alpha').holding, null);
  assert.equal(wrote(root), false);
});
test('D-6 next with an unknown roadmap is a usage error and writes no file', () => {
  const root = twoRoadmaps();
  const r = doNext(root, ['--roadmap', 'nosuch']);
  assert.equal(r.code, 3, r.stdout);
  writtenNothing(root);
});
test('D-6 next with an unknown round is a usage error and writes no file', () => {
  const root = twoRoadmaps();
  const r = doNext(root, ['--roadmap', 'alpha', '--round', '9']);
  assert.equal(r.code, 3, r.stdout);
  writtenNothing(root);
});
test('D-6 next with a malformed round is a usage error and writes no file', () => {
  const root = twoRoadmaps();
  assert.equal(doNext(root, ['--roadmap', 'alpha', '--round', '2/3']).code, 3);
  writtenNothing(root);
});
test('D-6 hold with an unknown roadmap is a usage error and writes no file', async () => {
  const root = twoRoadmaps();
  const r = await holdOf(root, ['--roadmap', 'nosuch']);
  assert.equal(r.code, 3, r.stdout);
  writtenNothing(root);
});
test('D-6 next without --roadmap is not refused when the project has no named roadmap, whatever the session recorded', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUND_ONE('[ ] d1') });
  doRun(root, '2');
  const r = doNext(root, [], { env: NAMED_RUN() });
  assert.deepEqual([r.code, firstLine(r)], [0, 'devkit-roadmap: 2']);
});
for (const [verb, run] of [
  ['next', (root, env, extra = []) => doNext(root, extra, { env })],
  ['hold', (root, env, extra = []) => holdOf(root, extra, env)],
]) {
  test(`D-6 ${verb} without --roadmap in a session recorded on alpha is refused naming the flag and writes no file`, async () => {
    const root = twoRoadmaps();
    doRun(root, 'alpha 2');
    const before = shaOf(RUN.runFilePath(root, 'alpha'));
    const r = await run(root, NAMED_RUN());
    assert.equal(r.code, 3, r.stdout);
    assert.ok(r.stderr.includes('--roadmap'), r.stderr);
    assert.deepEqual([wrote(root), shaOf(RUN.runFilePath(root, 'alpha'))], [false, before]);
  });
  test(`D-6 ${verb} with --roadmap alpha in a session recorded on alpha is not refused`, async () => {
    const root = twoRoadmaps();
    doRun(root, 'alpha 2');
    assert.equal((await run(root, NAMED_RUN(), ['--roadmap', 'alpha'])).code, 0);
  });
  test(`D-6 ${verb} without --roadmap in a session recorded on the default run acts on the default run (guard of today, passes on the base)`, async () => {
    const root = twoRoadmaps();
    doRun(root, '2');
    assert.equal((await run(root, DEFAULT_RUN())).code, 0);
  });
  test(`D-6 ${verb} without --roadmap in a session with no run line acts on the default run (guard of today, passes on the base)`, async () => {
    const root = twoRoadmaps();
    doRun(root, '2');
    assert.equal((await run(root, sessionEnv(typedLine('status')))).code, 0);
  });
}


// ---------------------------------------------------------------- D-7: the round run

// Invariant: a round run starts, counts and announces only the lines of its round; a dependency outside the round waits for the archive; the round ends the run when its lines are archived.
// Layer: roadmap-loop.mjs#collectRoadmap. Suite: roadmap-named.
test('D-7 a round run never starts a line of another round', () => {
  const root = projectWithRoadmaps({ alpha: THREE_ROUNDS });
  const r = decided(root, 'alpha round 2 9');
  assert.deepEqual(startsOf(r), ['r2a', 'r2b', 'r2c', 'r2d']);
});
test('D-7 a round run does not count a change open in another round', () => {
  const root = projectWithRoadmaps({ alpha: THREE_ROUNDS });
  addOpen(root, 'r1a');
  const r = decided(root, 'alpha round 2 1');
  assert.deepEqual(startsOf(r), ['r2a']);
  assert.ok(!events(r.stdout).some((l) => l.includes('r1a')), events(r.stdout).join('|'));
});
test('D-7 a line with a dependency outside the round waits, the dependency is not started, and the line starts once it is archived', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: one', '[ ] x1'], ['Round 2: two', '[ ] y1 (after: x1)']) });
  const first = decided(root, 'alpha round 2 2');
  assert.deepEqual(startsOf(first), []);
  archive(root, 'x1');
  assert.deepEqual(startsOf(doNext(root, ['--roadmap', 'alpha', '--round', '2'])), ['y1']);
});
test('D-7 a round run ends done when its lines are archived while another round has unticked lines', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 2: two', '[ ] y1'], ['Round 3: three', '[ ] z1']) });
  archive(root, 'y1');
  const r = decided(root, 'alpha round 2 2');
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).end?.why], [[], 'done']);
});
test('D-7 the whole roadmap is not done while another round has unticked lines (guard of today, passes on the base)', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUNDS(['Round 2: two', '[ ] y1'], ['Round 3: three', '[ ] z1']) });
  archive(root, 'y1');
  assert.notEqual(jsonOf(decided(root, '1').stdout).end?.why, 'done');
});
test('D-7 a round of the default roadmap starts only that round\'s lines', () => {
  const root = projectWithRoadmaps({}, { roadmap: ROUNDS(['Round 1: one', '[ ] d1'], ['Round 2: two', '[ ] d2', '[ ] d3']) });
  assert.deepEqual(startsOf(decided(root, 'round 2 5')), ['d2', 'd3']);
});
test('D-7 a round title with no label belongs to the whole roadmap run and to no round run', () => {
  const root = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1'], ['Round 2/3: b', '[ ] a2']) });
  assert.deepEqual(startsOf(decided(root, 'alpha round 1 5')), ['a1']);
  const all = projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1'], ['Round 2/3: b', '[ ] a2']) });
  assert.deepEqual(startsOf(decided(all, 'alpha 5')), ['a1', 'a2']);
});

// ---------------------------------------------------------------- D-2, D-8: dependencies on other roadmaps and the blocked lines

// Invariant: an `after:` entry is compared by its bare id; a qualified entry waits through the archive set.
// Layer: roadmap-loop.mjs#classifyLines. Suite: roadmap-named.
const itemOf = (id, after = []) => ({ id, done: false, after, text: '', notes: '' });
const classOpts = (over = {}) => ({ archived: new Set(), open: new Set(), previous: new Set(), declared: {}, ...over });
test('D-2 classifyLines: a qualified after waits on its bare id and keeps the token as written', () => {
  const [line] = LOOP.classifyLines([{ title: 'R', items: [itemOf('a1', ['default/x'])] }], classOpts());
  assert.deepEqual([line.cls, line.waitsFor, line.waitsToken], ['waiting', 'x', 'default/x']);
});
test('D-2 classifyLines: a qualified after on an archived id is ready', () => {
  const [line] = LOOP.classifyLines([{ title: 'R', items: [itemOf('a1', ['default/x'])] }], classOpts({ archived: new Set(['x']) }));
  assert.equal(line.cls, 'ready');
});
test('D-2 classifyLines: a bare after has no waitsToken (guard of today, passes on the base)', () => {
  const [line] = LOOP.classifyLines([{ title: 'R', items: [itemOf('a1', ['x'])] }], classOpts());
  assert.deepEqual([line.cls, line.waitsFor, 'waitsToken' in line], ['waiting', 'x', false]);
});
// Invariant: the class `unresolved` comes after open, archived, ticked, elsewhere and blocked and before ready and waiting.
// Layer: roadmap-loop.mjs#classifyLines. Suite: roadmap-named.
const PROBLEM = { why: 'duplicate', params: { other: 'alpha' } };
const unresolvedAll = (...ids) => new Map(ids.map((id) => [id, PROBLEM]));
test('D-8 classifyLines: a line with a problem is unresolved with its problem', () => {
  const [line] = LOOP.classifyLines([{ title: 'R', items: [itemOf('a1')] }], classOpts({ unresolved: unresolvedAll('a1') }));
  assert.deepEqual([line.cls, line.problem], ['unresolved', PROBLEM]);
});
test('D-8 classifyLines: an unresolved line with an unmet dependency is unresolved, not waiting', () => {
  const [line] = LOOP.classifyLines([{ title: 'R', items: [itemOf('a1', ['x'])] }], classOpts({ unresolved: unresolvedAll('a1') }));
  assert.equal(line.cls, 'unresolved');
});
for (const [name, opts, cls] of [
  ['an open line', { open: new Set(['a1']) }, 'open'],
  ['an archived line', { archived: new Set(['a1']) }, 'archived-unticked'],
  ['a line the previous script has', { open: new Set(['a1']), previous: new Set(['a1']) }, 'previous'],
  ['a line open on another machine', { elsewhere: new Map([['a1', { machine: 'avel' }]]) }, 'elsewhere'],
  ['a declared line', { declared: { a1: { state: 'blocked', why: 'x', params: {} } } }, 'blocked'],
]) {
  test(`D-8 classifyLines: ${name} keeps its class over unresolved`, () => {
    const [line] = LOOP.classifyLines([{ title: 'R', items: [itemOf('a1')] }], classOpts({ unresolved: unresolvedAll('a1'), ...opts }));
    assert.equal(line.cls, cls);
  });
}
test('D-8 classifyLines: a ticked line keeps its class over unresolved', () => {
  const [line] = LOOP.classifyLines([{ title: 'R', items: [{ ...itemOf('a1'), done: true }] }], classOpts({ unresolved: unresolvedAll('a1') }));
  assert.equal(line.cls, 'ticked');
});
test('D-8 classifyLines: a line the problems do not name stays ready', () => {
  const [line] = LOOP.classifyLines([{ title: 'R', items: [itemOf('a1')] }], classOpts({ unresolved: unresolvedAll('zz') }));
  assert.equal(line.cls, 'ready');
});

// Invariant: a line that waits for a change of another roadmap starts once it is archived; a line blocked by another roadmap is never started and is said once.
// Layer: roadmap-loop.mjs#collectRoadmap, #decideRoadmap. Suite: roadmap-named.
const LINE_TEXT = (why, params) => say(`line.${why}`, params);
test('AC-8 a line after default/x waits while x is not archived and starts once it is', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: default/x)') }, { roadmap: ROUND_ONE('[ ] x') });
  assert.deepEqual(startsOf(decided(root, 'alpha 2')), []);
  assert.equal(wrote(root), false, 'the default run was never started');
  archive(root, 'x');
  assert.deepEqual(startsOf(doNext(root, ['--roadmap', 'alpha'])), ['a1']);
});
test('AC-8 a line after beta/x with no beta is blocked saying so and never started', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: beta/x)') });
  const r = decided(root, 'alpha 2');
  assert.deepEqual(startsOf(r), []);
  assert.ok(events(r.stdout).includes(`▸ ${LINE_TEXT('after-roadmap', { id: 'a1', after: 'beta/x' })}`), events(r.stdout).join('|'));
  assert.ok(jsonOf(r.stdout).end.reply.includes(LINE_TEXT('after-roadmap', { id: 'a1', after: 'beta/x' })), jsonOf(r.stdout).end.reply);
});
test('AC-8 a line after beta/x with beta not listing x is blocked saying so and never started', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: beta/x)'), beta: ROUND_ONE('[ ] b1') });
  const r = decided(root, 'alpha 2');
  assert.deepEqual(startsOf(r), []);
  assert.ok(events(r.stdout).includes(`▸ ${LINE_TEXT('after-missing', { id: 'a1', after: 'beta/x' })}`), events(r.stdout).join('|'));
});
test('AC-8 a line after beta/x with beta listing x is not blocked by the roadmaps (it waits)', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: beta/x)'), beta: ROUND_ONE('[ ] x') });
  const r = decided(root, 'alpha 2');
  assert.ok(!events(r.stdout).some((l) => l.includes(LINE_TEXT('after-missing', { id: 'a1', after: 'beta/x' })) || l.includes(LINE_TEXT('after-roadmap', { id: 'a1', after: 'beta/x' }))));
});
test('AC-9 an id on two roadmaps is blocked on both runs, naming the other, and neither starts it', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] x') }, { roadmap: ROUND_ONE('[ ] x') });
  const d = decided(root, '2');
  const a = decided(root, 'alpha 2', { session: 'S2' });
  assert.deepEqual([startsOf(d), startsOf(a)], [[], []]);
  assert.ok(events(d.stdout).includes(`▸ ${LINE_TEXT('duplicate', { id: 'x', name: 'alpha' })}`), events(d.stdout).join('|'));
  assert.ok(events(a.stdout).includes(`▸ ${LINE_TEXT('duplicate', { id: 'x', name: 'default' })}`), events(a.stdout).join('|'));
  assert.ok(jsonOf(d.stdout).end.reply.includes(LINE_TEXT('duplicate', { id: 'x', name: 'alpha' })));
});
test('AC-9 the blocked line is said once: the next call prints no second event', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] x') }, { roadmap: ROUND_ONE('[ ] x') });
  decided(root, '2');
  const again = doNext(root);
  assert.ok(!events(again.stdout).some((l) => l.includes(LINE_TEXT('duplicate', { id: 'x', name: 'alpha' }))), events(again.stdout).join('|'));
});
test('AC-9 a change of the duplicated id that is already open stays open and is not announced as blocked', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] x') }, { roadmap: ROUND_ONE('[ ] x') });
  addOpen(root, 'x');
  const r = decided(root, '2');
  assert.deepEqual(jsonOf(r.stdout).open, ['x'], 'the open change keeps its place');
  assert.ok(!events(r.stdout).some((l) => l.includes(LINE_TEXT('duplicate', { id: 'x', name: 'alpha' }))), events(r.stdout).join('|'));
});
test('AC-9 the board lists the blocked line in the blocked block', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] x') }, { roadmap: ROUND_ONE('[ ] x') });
  const board = LOOP.boardOf(LOOP.collectRoadmap(root, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, wheres: 'board' }));
  assert.ok(board.includes(`${render('en', 'status-blocked')}\n  x   ${LINE_TEXT('duplicate', { id: 'x', name: 'alpha' })}`), board);
});

// ---------------------------------------------------------------- D-9: one shared pool

// Invariant: the load holds every run; each run's number caps that run's changes only.
// Layer: roadmap-loop.mjs#decideRoadmap. Suite: roadmap-named.
test('AC-6 a load above the limit holds both runs', () => {
  const root = twoRoadmaps();
  const d = decided(root, '2', { load: 95 });
  const a = decided(root, 'alpha 2', { load: 95, session: 'S2' });
  for (const r of [d, a]) assert.deepEqual(jsonOf(r.stdout).actions.map((x) => x.kind), ['hold']);
});
test('AC-6 the number of one run caps only its own changes', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1', '[ ] a2') }, { roadmap: ROUND_ONE('[ ] d1', '[ ] d2', '[ ] d3') });
  addOpen(root, 'a1');
  const a = decided(root, 'alpha 1', { session: 'S2' });
  assert.deepEqual(startsOf(a), []);
  const d = decided(root, '2');
  assert.deepEqual(startsOf(d), ['d1', 'd2']);
});

// Invariant: a listed machine's places are counted over every claim on origin, whichever roadmap lists the change (A-2).
// Layer: change-loop.mjs#placeChange. Suite: roadmap-named.
function placedAcross(busy) {
  const t = roundRepo({ roadmap: ROUND_ONE('[ ] busy1', '[ ] mine'), config: 'schema: devkit\nship:\n  devkit: pr\n', files: { 'openspec/roadmaps/alpha.md': ROUND_ONE('[ ] busy2') } });
  const env = { ...t.ghAt(t.main).env, ...SET_LOOP };
  for (const id of busy) {
    const wt = t.addWt(id);
    put(wt, { [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit\nx-devkit-machine: avel\nx-devkit-places: 2\n', [`openspec/changes/${id}/approval.md`]: '# Approval\n\n- Status: APPROVED\n' });
    commitAll(wt, 'plan');
    git(wt, 'push', '-q', 'origin', id);
  }
  CHANGE.openChange(t.main, 'mine', { script: 'devkit', why: 'doubt', request: 'Add a thing\n', lang: 'en', env: cleanEnvLoop, machine: 'avel', places: 2 });
  git(t.main, 'fetch', '-q', '--prune', 'origin');
  return { wt: wtOf(t, 'mine'), env };
}
test('AC-6 two places on a listed machine filled by one change of each roadmap leave none for the third (guard of today, passes on the base)', () => {
  const { wt, env } = placedAcross(['busy1', 'busy2']);
  const r = CHANGE.main(['place', 'mine', '--lang', 'en'], { cwd: wt, env });
  assert.equal(r.code, 2, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).taken, false);
});
test('AC-6 one change of one roadmap on a listed machine of two places leaves one free (guard of today, passes on the base)', () => {
  const { wt, env } = placedAcross(['busy2']);
  const r = CHANGE.main(['place', 'mine', '--lang', 'en'], { cwd: wt, env });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).taken, true);
});

// Invariant: the claims a run reads are every roadmap's, and the fewest-open choice counts the changes of the other roadmaps.
// Layer: roadmap-loop.mjs#collectRoadmap, #decideRoadmap. Suite: roadmap-named.
function remoteTwo(claims) {
  const t = roundRepo({ roadmap: ROUND_ONE('[ ] d1', '[ ] d2'), config: 'schema: devkit\n', files: { 'openspec/roadmaps/alpha.md': ROUND_ONE('[ ] a1', '[ ] a2') } });
  const dir = tmpFolder('devkit-named-machine-');
  git(dir, 'clone', '-q', t.originDir, join(dir, 'clone'));
  const other = realpathSync(join(dir, 'clone'));
  mkdirSync(join(other, 'openspec', 'changes', 'archive'), { recursive: true });
  for (const [id, machine] of Object.entries(claims)) CHANGE.openChange(other, id, { script: 'devkit', why: 'doubt', request: `Do ${id}\n`, lang: 'en', env: cleanEnvLoop, machine });
  git(t.main, 'fetch', '-q', 'origin');
  return t;
}
const collectOf = (root, roadmap) => LOOP.collectRoadmap(root, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, roadmap });
test('AC-6 the claims a run reads include the claims of the other roadmap\'s changes', () => {
  const t = remoteTwo({ a1: 'avel', d2: 'avel' });
  assert.deepEqual(Object.keys(collectOf(t.main, 'default').claims).sort(), ['a1', 'd2']);
});
test('AC-6 otherOpen counts, per machine, the claims of changes another roadmap lists, and not the run\'s own', () => {
  const t = remoteTwo({ a1: 'avel', d2: 'avel' });
  assert.deepEqual(collectOf(t.main, 'default').otherOpen, { avel: 1 });
  assert.deepEqual(collectOf(t.main, 'alpha').otherOpen, { avel: 1 });
});
test('AC-6 otherOpen counts this clone\'s unfinished changes that another roadmap lists, on this machine', () => {
  const root = twoRoadmaps();
  addOpen(root, 'a1');
  assert.deepEqual(collectOf(root, 'default').otherOpen, { [CHANGE.thisMachine()]: 1 });
});
test('AC-6 otherOpen is absent when no other roadmap has an open change', () => {
  const root = twoRoadmaps();
  assert.equal('otherOpen' in collectOf(root, 'default'), false);
});
const AVEL = { name: 'avel', host: 'avel', folder: '/r', places: 2, answered: true, changes: [] };

// Invariant: a change session finds its line in whichever roadmap lists it, and holds its plan for a dependency named by `<roadmap>/<id>` as for a bare id.
// Layer: roadmap-loop.mjs#sessionFacts (through helper-next). Suite: roadmap-named.
function heldOnNamed(after) {
  const { root, wt } = upBase({ archive: false, conducted: true });
  put(root, { 'openspec/roadmap.md': ROUND_ONE('[x] a'), 'openspec/roadmaps/alpha.md': ROUND_ONE(`[ ] b (after: ${after})`) });
  return { root, wt };
}
test('D-2 helper-next holds the plan of a change of alpha for a dependency written default/a', () => {
  const { wt } = heldOnNamed('default/a');
  const next = helperNextOf(wt, 'b');
  assert.deepEqual([next.kind, next.held?.why, next.held?.after], ['end', 'after', 'a']);
});
test('D-2 helper-next holds the plan of a change of alpha for a bare dependency', () => {
  const { wt } = heldOnNamed('a');
  assert.deepEqual([helperNextOf(wt, 'b').held?.why], ['after']);
});
test('D-2 helper-next does not hold a change of alpha whose dependency is archived', () => {
  const { root, wt } = heldOnNamed('default/a');
  archive(root, 'a');
  assert.notEqual(helperNextOf(wt, 'b').held?.why, 'after');
});

// ---------------------------------------------------------------- D-10: the locks follow the session's run

// Invariant: the stop, hand-off and subagent locks of a roadmap run read the run file, the lines and the open changes of the roadmap and round the session's run names, and no other.
// Layer: roadmap-loop.mjs#roadmapStopDecision, #roadmapAgentDecision, #roadmapSubagentStopDecision (the decisions `guard.mjs stop|agent|subagent-stop` ask). Suite: roadmap-named.
const ROUNDS_23 = '# Roadmap\n\n## Round 2: second\n- [x] a2\n\n## Round 3: third\n- [ ] a3\n';
// A project whose default roadmap lists `d1` and whose `alpha` lists what `alphaText` says; `changes` are the open changes (all at their first stage).
const lockProject = ({ defaultLines = ['[x] d1'], alphaText = ROUND_ONE('[ ] a1'), changes = { a1: {} } } = {}) => {
  const root = lkProject(defaultLines, changes);
  put(root, { 'openspec/roadmaps/alpha.md': alphaText });
  commitAll(root, 'alpha roadmap');
  return root;
};
// The transcript of a session that typed `/devkit roadmap <words>` and got the line `devkit-roadmap: <line>` back.
const runTranscript = (words, line) => lkTranscript([lkTyped(`roadmap ${words}`.trim()), lkAssistant(), lkResult(`devkit-roadmap: ${line}\n{"version":1}`)]);
const alphaRun = (root, patch = {}) => writeRunAt(alphaFile(root), { places: 1, ...patch });
const stopDecision = (root, transcript) => withTmp(() => LOOP.roadmapStopDecision(lkStopInput(root, transcript), lkOpts()));
const handOff = (root, transcript, id) => withTmp(() => LOOP.roadmapAgentDecision(lkAgentInput(root, transcript, PLANNER_TYPE, BRIEF(id)), lkOpts()));
const AGENT_AT = '2026-11-21T10:00:00.000Z';

test('AC-11 the stop of an alpha session with a stage ready is refused once, naming the change and --roadmap alpha', () => {
  const root = lockProject();
  alphaRun(root);
  const transcript = runTranscript('alpha', 'alpha 1');
  const d = stopDecision(root, transcript);
  assert.deepEqual([d.decision, d.why, d.change], ['refuse', 'stage-ready', 'a1']);
  assert.ok(d.reason.includes('--roadmap alpha'), d.reason);
  assert.ok(!d.reason.includes('--round'), d.reason);
});
test('AC-11 the stop of an alpha session whose file says stopping is let through', () => {
  const root = lockProject();
  alphaRun(root, { stopping: true });
  assert.equal(stopDecision(root, runTranscript('alpha', 'alpha 1')).why, 'stopping');
});
test('AC-11 the stop of an alpha session with no alpha run file is let through (a lock does not guess; passes on the base)', () => {
  const root = lockProject();
  putRun(root, { places: 1 });
  assert.equal(stopDecision(root, runTranscript('alpha', 'alpha 1')).decision, 'allow');
});
test('AC-11 the stop of the default session is let through while only alpha has work ready (guard of today, passes on the base)', () => {
  const root = lockProject();
  putRun(root, { places: 1 });
  alphaRun(root);
  const d = stopDecision(root, runTranscript('', '1'));
  assert.deepEqual([d.decision, d.why], ['allow', 'nothing-ready']);
});
test('AC-11 the stop of the default session with default work ready is refused and its reason carries no --roadmap (guard of today, passes on the base)', () => {
  const root = lockProject({ defaultLines: ['[ ] d1'], changes: { d1: {}, a1: {} } });
  putRun(root, { places: 1 });
  alphaRun(root);
  const d = stopDecision(root, runTranscript('', '1'));
  assert.deepEqual([d.decision, d.change], ['refuse', 'd1']);
  assert.ok(!d.reason.includes('--roadmap'), d.reason);
});
test('AC-11 the stop of an alpha round 2 session is let through while only a line of round 3 could start', () => {
  const root = lockProject({ alphaText: ROUNDS_23, changes: { a3: {} } });
  alphaRun(root);
  const d = stopDecision(root, runTranscript('alpha round 2', 'alpha round 2 1'));
  assert.deepEqual([d.decision, d.why], ['allow', 'nothing-ready']);
});
test('AC-11 the stop of an alpha round 3 session with that round ready is refused and names --roadmap alpha --round 3', () => {
  const root = lockProject({ alphaText: ROUNDS_23, changes: { a3: {} } });
  alphaRun(root);
  const d = stopDecision(root, runTranscript('alpha round 3', 'alpha round 3 1'));
  assert.deepEqual([d.decision, d.change], ['refuse', 'a3']);
  assert.ok(d.reason.includes('--roadmap alpha --round 3'), d.reason);
});

test('AC-11 a hand-off of the alpha session for a change of the default roadmap is refused as not open', () => {
  const root = lockProject({ defaultLines: ['[ ] d1'], changes: { d1: {}, a1: {} } });
  putRun(root, { places: 1 });
  alphaRun(root);
  const d = handOff(root, runTranscript('alpha', 'alpha 1'), 'd1');
  assert.deepEqual([d.decision, d.why, d.change], ['refuse', 'not-open', 'd1']);
  assert.ok(d.reason.includes('a1'), 'the open changes it names are alpha\'s');
  assert.deepEqual(RUN.readRun(alphaFile(root)).inflight, {});
  assert.deepEqual(RUN.readRun(RUN.runFilePath(root)).inflight, {});
});
test('AC-11 a hand-off of the alpha session for an alpha change is recorded in flight in roadmap-run-alpha.json only', () => {
  const root = lockProject({ defaultLines: ['[ ] d1'], changes: { d1: {}, a1: {} } });
  putRun(root, { places: 1 });
  alphaRun(root);
  const d = handOff(root, runTranscript('alpha', 'alpha 1'), 'a1');
  assert.deepEqual([d.decision, d.change], ['allow', 'a1']);
  assert.deepEqual(Object.keys(RUN.readRun(alphaFile(root)).inflight), ['a1']);
  assert.deepEqual(RUN.readRun(RUN.runFilePath(root)).inflight, {});
});
test('AC-11 a hand-off of the default session for an alpha change is refused as not open (guard of today, passes on the base)', () => {
  const root = lockProject({ defaultLines: ['[ ] d1'], changes: { d1: {}, a1: {} } });
  putRun(root, { places: 1 });
  alphaRun(root);
  assert.equal(handOff(root, runTranscript('', '1'), 'a1').why, 'not-open');
});
test('AC-11 a hand-off of an alpha round 2 session for a change of round 3 is refused as not open', () => {
  const root = lockProject({ alphaText: ROUNDS_23, changes: { a3: {} } });
  alphaRun(root);
  assert.equal(handOff(root, runTranscript('alpha round 2', 'alpha round 2 1'), 'a3').why, 'not-open');
});

test('AC-11 the subagent stop of an alpha session clears the entry in flight in roadmap-run-alpha.json', () => {
  const root = lockProject({ changes: { a1: { have: UP_TO_TASKS } } });
  alphaRun(root, { inflight: { a1: { kind: 'agent', stage: 'design', agentType: PLANNER_TYPE, at: AGENT_AT } } });
  const transcript = runTranscript('alpha', 'alpha 1');
  const agentFile = join(lkSandbox(), 'agent-0001.jsonl');
  writeFileSync(agentFile, `${lkStored({ type: 'user', isSidechain: true, agentId: 'agent-0001', message: { role: 'user', content: BRIEF('a1', 'design') } })}\n${lkAssistant()}\n`);
  const input = { session_id: 'session-roadmap-0001', transcript_path: transcript, cwd: root, hook_event_name: 'SubagentStop', stop_hook_active: false, agent_id: 'agent-0001', agent_type: PLANNER_TYPE, agent_transcript_path: agentFile, last_assistant_message: 'done' };
  const d = withTmp(() => LOOP.roadmapSubagentStopDecision(input, lkOpts()));
  assert.deepEqual([d.decision, d.why, d.change], ['allow', 'delivered', 'a1']);
  assert.deepEqual(RUN.readRun(alphaFile(root)).inflight, {});
});

// ---------------------------------------------------------------- D-12: /devkit status lists every roadmap

// Invariant: `/devkit status` prints the board as it did, preceded by one row per roadmap (done of total) only when a named or invalid roadmap file exists.
// Layer: roadmap-loop.mjs#statusCmd and #boardOf (through `status`). Suite: roadmap-named.
const FORTY = [...Array.from({ length: 12 }, (_, i) => `[x] done-${i + 1}`), ...Array.from({ length: 28 }, (_, i) => `[ ] todo-${i + 1}`)];
const ALPHA_THREE = ROUND_ONE('[ ] a1', '[ ] a2', '[ ] a3');
// What `status` printed on a project with only openspec/roadmap.md (`[x] d1`, `[ ] d2`) and on one with no roadmap, before this change.
const TODAYS_BOARD = 'Roadmap: 0 open of 1 · 1 in the queue · 0 archived\n\nIn the queue\n  d2   ready to start\nOutside the roadmap (the roadmap does not touch them)\n  d1   ticked on the roadmap but not archived\n';
const TODAYS_NOTHING = 'This project has no roadmap and no unfinished change.\n';
const row = rowAt(10); // the ids pad to the longest id plus three: `default` and `Beta.md` give 10
const alphaRow = rowAt(8); // `alpha` alone gives 8
const statusOf = (root) => doStatus(root).stdout;

test('AC-14 status with no named roadmap file prints exactly today\'s board (guard of today, passes on the base)', () => {
  assert.equal(statusOf(projectWithRoadmaps({}, { roadmap: ROUND_ONE('[x] d1', '[ ] d2') })), TODAYS_BOARD);
  assert.equal(statusOf(projectWithRoadmaps({}, {})), TODAYS_NOTHING);
});
test('AC-7 status with the default roadmap (12 of 40) and alpha (0 of 3) opens with the header, default, alpha, then the board', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE }, { roadmap: ROUND_ONE(...FORTY) });
  const lines = statusOf(root).split('\n');
  assert.deepEqual(lines.slice(0, 3), [say('status-roadmaps'), row('default', say('status-roadmap', { done: 12, total: 40 })), row('alpha', say('status-roadmap', { done: 0, total: 3 }))]);
  assert.match(lines.slice(3).join('\n'), /^\nRoadmap: /, 'the board of the default roadmap follows');
});
test('AC-7 the board that follows the roadmap rows is the one a project with only that default roadmap prints', () => {
  const small = { roadmap: ROUND_ONE('[x] d1', '[ ] d2') };
  const out = statusOf(projectWithRoadmaps({ alpha: ALPHA_THREE }, small));
  assert.ok(out.endsWith(`\n${TODAYS_BOARD}`), out);
});
test('AC-7 an invalid file is listed after the named roadmaps, and names its file', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE, Beta: ALPHA_THREE }, { roadmap: ROUND_ONE('[x] d1') });
  const lines = statusOf(root).split('\n');
  assert.deepEqual(lines.slice(1, 4), [row('default', say('status-roadmap', { done: 1, total: 1 })), row('alpha', say('status-roadmap', { done: 0, total: 3 })), row('Beta.md', say('status-roadmap-invalid'))]);
});
test('AC-7 with no default file status lists alpha and then today\'s no-roadmap board', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE }, {});
  assert.equal(statusOf(root), `${say('status-roadmaps')}\n${alphaRow('alpha', say('status-roadmap', { done: 0, total: 3 }))}\n\n${TODAYS_NOTHING}`);
});
test('AC-7 a roadmap\'s archived line counts as done', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE }, { roadmap: ROUND_ONE('[ ] d1') });
  put(root, { 'openspec/changes/archive/2026-11-20-a2/.openspec.yaml': 'schema: devkit\n' });
  commitAll(root, 'archive a2');
  assert.ok(statusOf(root).includes(row('alpha', say('status-roadmap', { done: 1, total: 3 }))));
});

// Invariant (round-29 AC-4): `/devkit status` lists a change a named roadmap lists and that is open in this clone in the block of its state, its row ending
// `· roadmap <name>` (`· do roadmap <name>` in pt-BR); a change no roadmap lists stays under "Outside the roadmap"; `status --json` keeps its fields.
// Layer: roadmap-loop.mjs#collectRoadmap (wheres `board`) and #boardRows, through `status`. Suite: roadmap-named.
const openOnAlpha = () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1') });
  addOpen(root, 'a1');
  addOpen(root, 'd1');
  addOpen(root, 'loose');
  return root;
};
const rowsOf = (out) => out.split('\n').map((l) => l.trim().replace(/\s+/g, ' '));
// Both open changes wait for the grill, so their rows sit in the owner's block; what matters is that they are above "Outside the roadmap".
const underWay = (out) => out.slice(out.indexOf('Waiting for you'), out.indexOf('Outside the roadmap'));

test('round-29 AC-4 status lists a named roadmap\'s open change in its state\'s block, naming the roadmap', () => {
  const out = statusOf(openOnAlpha());
  assert.ok(underWay(out).includes('a1'), out);
  assert.ok(rowsOf(underWay(out)).some((r) => /^a1 .* · roadmap alpha$/.test(r)), out);
  assert.ok(rowsOf(underWay(out)).some((r) => /^d1 [^·]*$/.test(r)), `d1's row names no roadmap: ${out}`);
  const outside = out.slice(out.indexOf('Outside the roadmap'));
  assert.ok(!outside.includes('a1'), 'a1 is not outside the roadmap');
  assert.match(outside, /loose +not on the roadmap: /);
});

test('round-29 AC-4 status names the roadmap in Brazilian Portuguese with "do roadmap"', () => {
  const out = cmd(openOnAlpha(), ['status', '--lang', 'pt-BR', '--load-limit', '80']).stdout;
  assert.ok(rowsOf(out).some((r) => /^a1 .* · do roadmap alpha$/.test(r)), out);
});

// Invariant (round-29 AC-4, D-5): a named roadmap's change takes its state from that roadmap's own run file (`roadmap-run-<name>.json`) and its own action,
// never from the default roadmap's run; a change that began under the previous script, or that the board cannot read, stays under "Outside the roadmap".
// Layer: roadmap-loop.mjs#collectRoadmap (otherRuns, otherActions) and #boardRows, through `status`. Suite: roadmap-named.
const blockOf = (out, id) => {
  let block = null;
  for (const line of out.split('\n')) {
    if (line && !/^\s/.test(line)) block = line;
    else if (new RegExp(`^\\s+${id}\\s`).test(line)) return block;
  }
  return null;
};

test('round-29 AC-4 a change declared blocked in the alpha run file lands under "Blocked" with its roadmap named, though the default run declares nothing', () => {
  const root = openOnAlpha();
  writeRunAt(alphaFile(root), { declared: { a1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Blocked/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .*tests.* · roadmap alpha$/i.test(r)), out);
  assert.match(blockOf(out, 'd1') ?? '', /^Waiting for you/, `the default roadmap's change is not moved: ${out}`);
});

test('round-29 AC-4 the same declaration in the default run file does not move the alpha change (the board reads the roadmap\'s own run)', () => {
  const root = openOnAlpha();
  writeRunAt(RUN.runFilePath(root), { declared: { a1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
});

test('round-29 AC-4 an alpha change with nothing declared lands under "Waiting for you" from its own action (the grill), naming the roadmap', () => {
  const out = statusOf(openOnAlpha());
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .* · roadmap alpha$/.test(r) && !/^a1 · roadmap alpha$/.test(r)), `the row carries its state's text: ${out}`);
});

test('round-29 AC-4 an alpha change that began under the previous script stays under "Outside the roadmap" with today\'s text', () => {
  const root = openOnAlpha();
  put(root, { 'openspec/changes/a1/requirements.md': 'no stage header here\n' });
  commitAll(root, 'a1 under the previous script');
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Outside the roadmap/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 not on the roadmap: /.test(r)), out);
  assert.ok(!rowsOf(out).some((r) => /^a1 .*· roadmap alpha$/.test(r)), out);
});

test('round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the roadmap" and the board still prints', (t) => {
  realGit(t); // R-unreadable: .openspec.yaml is a directory; the fake gives the same outcome (run once on it without this line: the four assertions pass)
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1') });
  addOpen(root, 'a1');
  addOpen(root, 'd1');
  unlinkSync(join(root, 'openspec/changes/a1/.openspec.yaml'));
  mkdirSync(join(root, 'openspec/changes/a1/.openspec.yaml')); // a directory where the file was: the read fails with EISDIR for any uid (root included), not "missing": nextAction throws LoopUsageError
  const r = doStatus(root);
  assert.equal(r.code, 0, r.stderr);
  assert.match(blockOf(r.stdout, 'a1') ?? '', /^Outside the roadmap/, r.stdout);
  assert.ok(!rowsOf(r.stdout).some((x) => /^a1 .*· roadmap alpha$/.test(x)), r.stdout);
  assert.match(blockOf(r.stdout, 'd1') ?? '', /^Waiting for you/, r.stdout);
});

test('round-29 AC-4 an open change no roadmap lists is under "Outside the roadmap" and names no roadmap', () => {
  const out = statusOf(openOnAlpha());
  assert.match(blockOf(out, 'loose') ?? '', /^Outside the roadmap/, out);
  assert.ok(!rowsOf(out).some((r) => /^loose .*· roadmap /.test(r)), out);
});

test('round-29 AC-4 a change no roadmap lists stays outside, and status --json keeps its four fields and adds state', () => {
  const root = openOnAlpha();
  const json = jsonOf(cmd(root, ['status', '--json', ...FLAGS]).stdout);
  assert.deepEqual(Object.keys(json), ['version', 'machine', 'changes']);
  assert.deepEqual(json.changes.map((c) => c.id).sort(), ['a1', 'd1', 'loose']);
  assert.ok(json.changes.every((c) => JSON.stringify(Object.keys(c)) === JSON.stringify(['id', 'where', 'icon', 'waitsForPlace', 'state'])));
  const outside = statusOf(root);
  assert.match(outside.slice(outside.indexOf('Outside the roadmap')), /loose +not on the roadmap: /);
});

// Invariant (round-29 AC-4 and helper-conductor D-36): a named roadmap's change takes its state from that roadmap's own run file, conducted or not; a conducted run
// (one that records a `task`) never lends its task, holds or owner lines to another roadmap's change. Layer: roadmap-loop.mjs#collectRoadmap and #boardRows, through `status`.
// Suite: roadmap-named.
const TASK = (at = new Date().toISOString()) => ({ id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at });
const heldRun = (kind, over = {}) => ({ task: TASK(), holds: { a1: { kind, at: new Date().toISOString(), recheckAt: null, params: {} } }, ...over });
const lineOf = (gate) => ({ gate, questions: [], request: null, summary: null, at: new Date().toISOString(), shown: [], pushedAt: null });

test('conductor AC-7 board: a conducted default run judges an alpha change from the alpha run file, not from its own task, holds and owner line', () => {
  const root = openOnAlpha();
  writeRunAt(RUN.runFilePath(root), { ...heldRun('place'), ownerWaits: { a1: lineOf('merge') } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .* · roadmap alpha$/.test(r)), out);
  assert.ok(!rowsOf(out).some((r) => /^a1 .*answer in the session the run was typed in/.test(r)), `the default run's owner line is not a's: ${out}`);
});

test('conductor AC-7 board: with both runs conducted, an alpha change reads the alpha run\'s hold, not the default run\'s', () => {
  const root = openOnAlpha();
  writeRunAt(RUN.runFilePath(root), heldRun('place'));
  writeRunAt(alphaFile(root), heldRun('load'));
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^In the queue/, out);
  assert.ok(rowsOf(out).some((r) => r === `a1 ${say('queue.held-load')} · roadmap alpha`), out);
});

test('conductor AC-7 board: a conducted alpha run\'s owner line puts its change in "Waiting for you", answered in the session the run was typed in', () => {
  const root = openOnAlpha();
  writeRunAt(alphaFile(root), { task: TASK(), ownerWaits: { a1: lineOf('merge') } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .* · answer in the session the run was typed in · roadmap alpha$/.test(r)), out);
});

test('conductor AC-10 board: the board\'s facts carry no waitsFor or unpushed map (the session-per-change facts removed)', () => {
  const root = openOnAlpha();
  const facts = LOOP.collectRoadmap(root, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, wheres: 'board' });
  assert.deepEqual(['waitsFor', 'unpushed'].filter((k) => Object.hasOwn(facts, k)), []);
});

// ---------------------------------------------------------------- D-13: the readers that tick or count an item done

// Invariant: the archive step that ticks the roadmap names the file of the roadmap that lists the change. Layer: deliver-check.mjs#roadmapFacts and the tick-roadmap step. Suite: roadmap-named.
const archiveBranchOf = (files) => {
  const t = pm({ ship: 'merge', branch: 'chore/archive-feat', archivePrs: [], onDefault: 'active' });
  renameSync(join(t.root, 'openspec/changes/feat'), join(t.root, ARCHIVED_DIR));
  put(t.root, { [retroPath(true)]: retroMd() });
  commitAll(t.root, 'archive feat');
  put(t.root, files);
  return t;
};
const OTHER_ONLY = '## Round 3\n- [ ] other\n';
test('AC-12 tick-roadmap names openspec/roadmaps/alpha.md and the line when alpha lists the change unticked', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/alpha.md': '## Round 1\n- [ ] feat (after: x)\n' });
  const n = t.next();
  assert.deepEqual([n.step, n.file, n.line], ['tick-roadmap', 'openspec/roadmaps/alpha.md', '- [ ] feat (after: x)']);
  assert.deepEqual(t.json().archive.roadmap, { listed: true, ticked: false });
});
test('AC-12 tick-roadmap names openspec/roadmap.md for a line of the default roadmap', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': '## Round 3\n- [ ] feat\n', 'openspec/roadmaps/alpha.md': '## Round 1\n- [ ] other\n' });
  const n = t.next();
  assert.deepEqual([n.step, n.file, n.line], ['tick-roadmap', 'openspec/roadmap.md', '- [ ] feat']);
});
test('AC-12 a line of alpha that is ticked asks for no tick-roadmap', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/alpha.md': '## Round 1\n- [x] feat\n' });
  assert.notEqual(t.next().step, 'tick-roadmap');
  assert.deepEqual(t.json().archive.roadmap, { listed: true, ticked: true });
});
test('AC-12 a change no roadmap lists asks for no tick-roadmap (guard of today, passes on the base)', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/alpha.md': '## Round 1\n- [ ] other\n' });
  assert.notEqual(t.next().step, 'tick-roadmap');
  assert.deepEqual(t.json().archive.roadmap, { listed: false, ticked: false });
});
test('AC-12 a line of an invalid file (Beta.md) is not read as a roadmap line (guard of today, passes on the base)', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/Beta.md': '## Round 1\n- [ ] feat\n' });
  assert.notEqual(t.next().step, 'tick-roadmap');
});

// Invariant: the archive record is the change folders and the roadmap files, and nothing else under openspec/. Layer: deliver-check.mjs#unnamedFiles. Suite: roadmap-named.
test('AC-12 unnamedFiles lets openspec/roadmaps/alpha.md pass', () => assert.deepEqual(DC.unnamedFiles(['openspec/roadmaps/alpha.md'], []), []));
test('AC-12 unnamedFiles names openspec/roadmaps/Beta.md (guard of today, passes on the base)', () => assert.deepEqual(DC.unnamedFiles(['openspec/roadmaps/Beta.md'], []), ['openspec/roadmaps/Beta.md']));
test('AC-12 unnamedFiles still names a file under openspec/roadmaps/ in a sub-folder (guard of today, passes on the base)', () => {
  assert.deepEqual(DC.unnamedFiles(['openspec/roadmaps/x/y.md'], []), ['openspec/roadmaps/x/y.md']);
});

// Invariant: the train's own commits change release files, the CI pin and the roadmap files. Layer: deliver-check.mjs#trainCheck through `--ci`. Suite: roadmap-named.
const trainWith = (files) => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  const wt = out.out.worktree;
  put(wt, files);
  commitAll(wt, 'chore(train): a roadmap resolution');
  return ciIn(wt, { head: 'train/1' });
};
test('AC-12 the train check passes a join resolution in openspec/roadmaps/alpha.md', (t) => {
  realGit(t); // R-train: a real departure of a train, and R-external: `project()` builds the fake `gh`
  const r = trainWith({ 'openspec/roadmaps/alpha.md': '## Round 1\n- [x] alpha\n' });
  assert.doesNotMatch(r.out, /changes [^\n]*openspec\/roadmaps\/alpha\.md/, r.out);
  assert.equal(r.code, 0, r.out + r.err);
});
test('AC-12 the train check fails a join resolution in openspec/roadmaps/Beta.md and names the file (guard of today, passes on the base)', (t) => {
  realGit(t); // R-train: a real departure of a train, and R-external: `project()` builds the fake `gh`
  const r = trainWith({ 'openspec/roadmaps/Beta.md': '## Round 1\n- [x] alpha\n' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /changes [^\n]*openspec\/roadmaps\/Beta\.md/);
});
test('AC-12 the train check still fails a join resolution in a product path (guard of today, passes on the base)', (t) => {
  realGit(t); // R-train: a real departure of a train, and R-external: `project()` builds the fake `gh`
  const r = trainWith({ 'plugins/x/hooks/a.mjs': 'export {};\n' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /changes [^\n]*plugins\/x\/hooks\/a\.mjs/);
});

// ================================================================ roadmap-named-nits (AC-1, AC-2)
// Invariant: an `after:` token that is neither `<id>` nor `<roadmap>/<id>` is kept on its item and blocks its line with the problem
// `after-malformed`, said once and never started; a line of well-formed tokens never gets it. `stateEntries` reads each run file once
// per call. Layer: guard.mjs#parseRoadmap and #crossProblems, change-loop.mjs#stateEntries, run-file.mjs#runFileOfChange. Suite: roadmap-named.
const nitItemOf = (line) => GUARD.parseRoadmap(ROUND_ONE(line))[0].items[0];
test('roadmap-named-nits AC-1 N1 parseRoadmap keeps a malformed after token on the item and out of after', () => {
  const item = nitItemOf('[ ] y (after: Alpha/x, z, a b)');
  assert.deepEqual(item.after, ['z']);
  assert.deepEqual(item.afterMalformed, ['Alpha/x', 'a b']);
});
test('roadmap-named-nits AC-1 N2 parseRoadmap gives a line with only well-formed tokens no afterMalformed field', () => {
  assert.equal('afterMalformed' in nitItemOf('[ ] y (after: alpha/x, default/z, w.1)'), false);
  assert.equal('afterMalformed' in nitItemOf('[ ] y'), false);
});
test('roadmap-named-nits AC-1 N3 parseRoadmap reads an empty token and an unclosed list as no malformed token', () => {
  const trailing = nitItemOf('[ ] y (after: x, )');
  const empty = nitItemOf('[ ] y (after: )');
  const unclosed = nitItemOf('[ ] y (after: Alpha/x');
  assert.deepEqual(trailing.after, ['x']);
  assert.deepEqual(empty.after, []);
  assert.deepEqual(unclosed.after, []);
  assert.ok(unclosed.text.includes('(after: Alpha/x'), unclosed.text);
  for (const item of [trailing, empty, unclosed]) assert.equal('afterMalformed' in item, false);
});
test('roadmap-named-nits AC-1 N4 crossProblems names a malformed token after-malformed', () => {
  const problems = GUARD.crossProblems(listing({ alpha: ROUND_ONE('[ ] a1 (after: Alpha/x)') }));
  assert.deepEqual(problems.get('alpha').get('a1'), { why: 'after-malformed', params: { after: 'Alpha/x' } });
});
test('roadmap-named-nits AC-1 N5 crossProblems gives no after-malformed to well-formed tokens', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] x'), alpha: ROUND_ONE('[ ] a1 (after: default/x, x)') }));
  assert.equal(problems.get('default').size, 0);
  assert.equal(problems.get('alpha').size, 0);
});
test('roadmap-named-nits AC-1 N6 crossProblems: a duplicate wins over a malformed token, and a malformed token over an unresolved qualified one', () => {
  const dup = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] x (after: Alpha/y)'), alpha: ROUND_ONE('[ ] x') }));
  assert.equal(dup.get('default').get('x').why, 'duplicate');
  const alone = GUARD.crossProblems(listing({ alpha: ROUND_ONE('[ ] a1 (after: beta/x, Alpha/y)') }));
  assert.deepEqual(alone.get('alpha').get('a1'), { why: 'after-malformed', params: { after: 'Alpha/y' } });
});
test('roadmap-named-nits AC-1 N7 a run blocks a line with a malformed token, says so once and never starts it', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: Alpha/x)') });
  const r = decided(root, 'alpha 2');
  const text = LINE_TEXT('after-malformed', { id: 'a1', after: 'Alpha/x' });
  assert.deepEqual(startsOf(r), []);
  assert.ok(events(r.stdout).includes(`▸ ${text}`), events(r.stdout).join('|'));
  assert.ok(jsonOf(r.stdout).end.reply.includes(text), jsonOf(r.stdout).end.reply);
  const again = doNext(root, ['--roadmap', 'alpha']);
  assert.ok(!events(again.stdout).some((l) => l.includes(text)), events(again.stdout).join('|'));
});
test('roadmap-named-nits AC-1 N8 a run of a line with only well-formed tokens says no after-malformed line', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: default/x)') }, { roadmap: ROUND_ONE('[ ] x') });
  const r = decided(root, 'alpha 2');
  const text = LINE_TEXT('after-malformed', { id: 'a1', after: 'default/x' });
  assert.ok(!events(r.stdout).some((l) => l.includes(text)), events(r.stdout).join('|'));
  assert.ok(!jsonOf(r.stdout).end.reply.includes(text), jsonOf(r.stdout).end.reply);
});
test('roadmap-named-nits AC-1 N9 line.after-malformed names the line and the token in both languages', () => {
  const en = render('en', 'line.after-malformed', { id: 'a1', after: 'Alpha/x' });
  const pt = render('pt-BR', 'line.after-malformed', { id: 'a1', after: 'Alpha/x' });
  for (const text of [en, pt]) {
    assert.ok(text.includes('a1') && text.includes('Alpha/x'), text);
    assert.ok(!text.includes('{'), text);
  }
  assert.notEqual(en, pt);
});

const declaredTwo = (a, b, state, why, params) => ({ declared: { [a]: { state, why, params: params(1) }, [b]: { state, why, params: params(2) } } });
test('roadmap-named-nits AC-2 R1 stateEntries reads each run file once per call whatever the number of ids, with the same entries', () => {
  const root = twoRoadmaps();
  const defaultFile = RUN.runFilePath(root);
  const alphaRun = RUN.runFilePath(root, 'alpha');
  writeRunAt(defaultFile, declaredTwo('d1', 'd2', 'blocked', 'tests-red', (n) => ({ phase: String(n) })));
  writeRunAt(alphaRun, declaredTwo('a1', 'a2', 'waiting-for-owner', 'waiting-pr-decision', () => ({ gate: 'decision' })));
  const call = (opts) => {
    let entries;
    const counts = countReads([defaultFile, alphaRun], () => { entries = CHANGE.stateEntries(root, { lang: 'en', env: cleanEnvLoop, gh: OFFLINE, ...opts }); });
    return { entries, counts };
  };
  const all = call({});
  assert.deepEqual(all.entries.map((e) => [e.change, e.state, e.reason.code]), [['a1', 'waiting-for-owner', 'waiting-pr-decision'], ['a2', 'waiting-for-owner', 'waiting-pr-decision'], ['d1', 'blocked', 'tests-red'], ['d2', 'blocked', 'tests-red']]);
  assert.deepEqual(all.counts, { [defaultFile]: 1, [alphaRun]: 1 }, `reads per run file: ${JSON.stringify(all.counts)}`);
  const one = call({ id: 'a2' });
  assert.deepEqual(one.entries.map((e) => e.change), ['a2']);
  assert.deepEqual(one.counts, { [defaultFile]: 1, [alphaRun]: 1 }, `reads per run file: ${JSON.stringify(one.counts)}`);
});
test('change-state-other-machine stateEntries with ids gives the entries of those ids in that order, reading each run file once, and throws when one of them cannot be read', () => {
  const root = twoRoadmaps();
  const defaultFile = RUN.runFilePath(root);
  const alphaRun = RUN.runFilePath(root, 'alpha');
  writeRunAt(defaultFile, declaredTwo('d1', 'd2', 'blocked', 'tests-red', (n) => ({ phase: String(n) })));
  writeRunAt(alphaRun, declaredTwo('a1', 'a2', 'waiting-for-owner', 'waiting-pr-decision', () => ({ gate: 'decision' })));
  const call = (opts) => {
    let entries;
    const counts = countReads([defaultFile, alphaRun], () => { entries = CHANGE.stateEntries(root, { lang: 'en', env: cleanEnvLoop, gh: OFFLINE, ...opts }); });
    return { entries, counts };
  };
  const listing = call({});
  const picked = call({ ids: ['d1', 'a2'] });
  assert.deepEqual(picked.entries.map((e) => [e.change, e.state, e.reason.code]), [['d1', 'blocked', 'tests-red'], ['a2', 'waiting-for-owner', 'waiting-pr-decision']], 'the entries of those ids, in that order');
  assert.deepEqual(picked.entries[0], call({ id: 'd1' }).entries[0], 'each entry is the one id gives');
  assert.deepEqual(picked.entries[1], call({ id: 'a2' }).entries[0], 'each entry is the one id gives');
  assert.deepEqual(picked.counts, { [defaultFile]: 1, [alphaRun]: 1 }, `reads per run file: ${JSON.stringify(picked.counts)}`);
  assert.deepEqual(call({ ids: [] }).entries, []);
  assert.throws(() => call({ ids: ['d1', 'nope'] }), /no change named nope/);
  assert.deepEqual(call({ id: 'a2', ids: ['d1'] }).entries.map((e) => e.change), ['a2'], 'id wins over ids');
  // No ids and no id: the listing as before, the other callers unchanged.
  assert.deepEqual(listing.entries.map((e) => e.change), ['a1', 'a2', 'd1', 'd2']);
  assert.deepEqual(call({ ids: null }).entries, listing.entries);
  assert.deepEqual(call({ ids: ['a1', 'a2', 'd1', 'd2'] }).entries, listing.entries, 'the listing\'s own ids give the listing\'s entries');
});
test('roadmap-named-nits AC-2 R2 runFileOfChange reads no run file with an index and reads them as before without one', () => {
  const root = twoRoadmaps();
  const defaultFile = RUN.runFilePath(root);
  const alphaRun = RUN.runFilePath(root, 'alpha');
  writeRunAt(defaultFile, { declared: { d1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  writeRunAt(alphaRun, { declared: { a1: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { gate: 'decision' } } } });
  const index = RUN.runIndexOf(root);
  assert.deepEqual(index.map((e) => [e.name, e.file]), [['default', defaultFile], ['alpha', alphaRun]]);
  const pick = (id, withIndex) => {
    let file;
    const counts = countReads([defaultFile, alphaRun], () => { file = withIndex ? RUN.runFileOfChange(root, id, index) : RUN.runFileOfChange(root, id); });
    return { file, counts };
  };
  assert.deepEqual(pick('a1', true), { file: alphaRun, counts: { [defaultFile]: 0, [alphaRun]: 0 } });
  assert.deepEqual(pick('zz', true), { file: defaultFile, counts: { [defaultFile]: 0, [alphaRun]: 0 } });
  assert.deepEqual(pick('a1', false), { file: alphaRun, counts: { [defaultFile]: 1, [alphaRun]: 1 } });
});

