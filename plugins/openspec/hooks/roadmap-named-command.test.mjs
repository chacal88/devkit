// roadmap-named-command.test.mjs, the named roadmaps (multi-roadmaps): the command's words, one roadmap per run, rounds, dependencies, the shared pool and the locks. One of the six parts roadmap-named.test.mjs was split into by roadmap-named-split.
// Sections phase 4 (D-4 to D-9) and D-10, lines 532 to 1178 of the file before that split, in the same order and with no test renamed; the other parts are `roadmap-named.test.mjs`, `roadmap-named-status.test.mjs`, `roadmap-named-status-runs.test.mjs`, `roadmap-named-status-conducted.test.mjs`, `roadmap-named-readers.test.mjs`, with the shared helpers in `roadmap-named-fixtures.mjs`.
// Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named-command.test.mjs`.
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, realpathSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import * as RUN from './run-file.mjs';
import * as LOOP from './roadmap-loop.mjs';
import * as CHANGE from './change-loop.mjs';
import { typedLine, transcriptOf, putRun, FLAGS, OFFLINE, jsonOf, roundRepo, put, commitAll, git, SET_LOOP, cleanEnvLoop, doRun, doNext, addOpen, events } from './test-fixtures.mjs';
import { projectWithRoadmaps, lkProject, lkStopInput, lkAgentInput, lkOpts, lkTyped, lkResult, lkAssistant, lkStored, lkTranscript, lkSandbox, BRIEF, PLANNER_TYPE, UP_TO_TASKS, upBase, helperNextOf, withTmp } from './roadmap-loop-fixtures.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { wtOf } from './change-loop-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';
import { ROUND_ONE, marker, alphaFile, writeRunAt, twoRoadmaps, startsOf, decided, say, render, LINE_TEXT } from './roadmap-named-fixtures.mjs';

fakeGitFile();

// ================================================================ phase 4: the command, the round run, the blocked lines and the shared pool (D-4 to D-9)

const ROUNDS = (...rounds) => `# Roadmap\n\n${rounds.map(([title, ...lines]) => `## ${title}\n${lines.map((l) => `- ${l}`).join('\n')}\n`).join('\n')}`;
const firstLine = (r) => r.stdout.split('\n')[0];
const wrote = (root, name = 'default') => existsSync(RUN.runFilePath(root, name));
const stateAt = (root, name = 'default') => JSON.parse(readFileSync(RUN.runFilePath(root, name), 'utf8'));
const shaOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const archive = (root, id) => { put(root, { [`openspec/changes/archive/2026-11-20-${id}/.openspec.yaml`]: 'schema: devkit\n' }); commitAll(root, `archive ${id}`); };
const NOT_NAMED = new Set();
const ALPHA = new Set(['alpha']);

// ---------------------------------------------------------------- D-4: the command's words

// Invariant: the owner's words read `[<name>] [round <k>] [<n>|stop]`; a word is read as a name only when a named roadmap exists, so a repository without one is answered as before.
// Layer: roadmap-loop.mjs#parseRoadmapArgs. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#runCmd. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#runCmd. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#runCmd, #collectRoadmap. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#decisionText. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#nextCmd, #checkCmd, #holdCmd. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#collectRoadmap. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#classifyLines. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#classifyLines. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#collectRoadmap, #decideRoadmap. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#decideRoadmap. Suite: roadmap-named-command.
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
// Layer: change-loop.mjs#placeChange. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#collectRoadmap, #decideRoadmap. Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#sessionFacts (through helper-next). Suite: roadmap-named-command.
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
// Layer: roadmap-loop.mjs#roadmapStopDecision, #roadmapAgentDecision, #roadmapSubagentStopDecision (the decisions `guard.mjs stop|agent|subagent-stop` ask). Suite: roadmap-named-command.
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
