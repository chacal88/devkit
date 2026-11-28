// The named roadmaps (multi-roadmaps): the reader of every roadmap and the run line, then the rest of the change's behaviour. Run by `node scripts/test-suite.mjs`, in a process of its own;
// alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs`. Git fixtures, so it is a slow file of scripts/test-map.json.
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as GUARD from './guard.mjs';
import { typedLine, toolResultLine, transcriptOf, put, gitRepo } from './test-fixtures.mjs';
import { projectWithRoadmaps } from './roadmap-loop-fixtures.mjs';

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
