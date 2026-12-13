// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-overlaps.test.mjs
// overlap-mediator. Invariant: what a queued change's plan edits (paths, functions, requirements, tests, message keys) is read by one reader, and a sibling is
// found by any shared entry, while the run's overlap map decides nothing. Layer: the roadmap loop's overlap check, its overlaps file beside the run file and the tick's lock.
// Suite: roadmap-loop. Every fixture builds its project and run file in the test's temporary folder (ADR 0026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { projectWith, roadmapText, put, cmd, FLAGS, jsonOf, pm, commitAll, cleanEnvLoop } from './test-fixtures.mjs';
import { runFilePath, runLockPath, runFiles, localRunFiles, emptyRun, readRun, overlapFilePath, readOverlaps, updateOverlaps } from './run-file.mjs';
import * as LOOP from './roadmap-loop.mjs';
import { editSetsOf, roadmapAgentDecision, roadmapSubagentStopDecision, updateRun, LOCK } from './roadmap-loop.mjs';
import { MESSAGES, PACKS, LoopUsageError } from './change-loop.mjs';
import { lkProject, lkOpts, lkAgentInput, lkTranscript, lkPlain, lkAssistant, lkResult, lkStored, lkBase, lkSandbox, lkRun, withTmp, envelopeOf, LK_SESSION, UP_TO_READINESS, lkHook, lkEdit, skillMd, sectionOf, upChange } from './roadmap-loop-fixtures.mjs';

const HERE = dirname(new URL(import.meta.url).pathname);
const LOOP_SOURCE = readFileSync(join(HERE, 'roadmap-loop.mjs'), 'utf8');
const MAIN = '/nonexistent-main-of-the-overlap-tests';
const KEYS = Object.keys(MESSAGES.en);
const EMPTY = { paths: [], functions: [], requirements: [], tests: [], keys: [] };

// The edit sets of a `tasks.md` text and the spec deltas `specs` ({ capability, text }).
const setsOf = (tasks, specs = [], keys = KEYS) => editSetsOf({ tasks, specs, main: MAIN, keys });
const line = (text) => `# Tasks\n\n- [ ] 1.1 ${text}\n`;
const specOf = (text, capability = 'cap') => [{ capability, text }];

// ---------------------------------------------------------------- the reader (H-2)

test('overlap AC-5 reader: a path#name token gives the function and its path', () => {
  const out = setsOf(line('change `plugins/openspec/hooks/guard.mjs#classify` now'));
  assert.deepEqual(out.functions, ['plugins/openspec/hooks/guard.mjs#classify']);
  assert.deepEqual(out.paths, ['plugins/openspec/hooks/guard.mjs']);
});

test('overlap AC-5 reader: a path#name token whose name is no identifier gives no function and whose path is no path gives nothing', () => {
  assert.deepEqual(setsOf(line('`plugins/a/b.mjs#1abc` and `plugins/a/b.mjs#a-b`')).functions, []);
  assert.deepEqual(setsOf(line('`word#name` and `../plugins/a/b.mjs#name`')), EMPTY);
});

test('overlap AC-5 reader: a name() token gives one function per script path of its line', () => {
  const out = setsOf(line('edit `plugins/a/one.mjs`, `scripts/two.py` and `docs/x.md`, then `fooBar()`'));
  assert.deepEqual(out.functions, ['plugins/a/one.mjs#fooBar', 'scripts/two.py#fooBar']);
});

test('overlap AC-5 reader: a name() token on a line with only a markdown path gives no function', () => {
  assert.deepEqual(setsOf(line('edit `docs/x.md` and call `fooBar()`')).functions, []);
});

test('overlap AC-5 reader: a name() token on a line with no path gives no function, and a path on another line does not count', () => {
  const tasks = '# Tasks\n\n- [ ] 1.1 edit `plugins/a/one.mjs`\n- [ ] 1.2 call `fooBar()`\n';
  assert.deepEqual(setsOf(tasks).functions, []);
});

test('overlap AC-5 reader: a function token after an unclosed backtick is not read', () => {
  const out = setsOf(line('edit `plugins/a/one.mjs` then `plugins/a/one.mjs#early` and `broken and `late()` and `plugins/a/one.mjs#late`'));
  assert.deepEqual(out.functions, ['plugins/a/one.mjs#early']);
});

test('overlap AC-5 reader: the path of a token loses its :line suffix, as pathsOfTasks cuts it', () => {
  const out = setsOf(line('see `plugins/a/one.mjs:12-30` and `plugins/a/two.mjs:7`'));
  assert.deepEqual(out.paths, ['plugins/a/one.mjs', 'plugins/a/two.mjs']);
});

const REQ = (block) => `## ${block} Requirements\n\n### Requirement: Alpha thing\nThe system SHALL.\n\n#### Scenario: x\n- **WHEN** a\n`;

test('overlap AC-5 reader: a requirement of an ADDED block is read with its capability', () => {
  assert.deepEqual(setsOf('# Tasks\n', specOf(REQ('ADDED'), 'roadmap-conductor')).requirements, ['roadmap-conductor: Alpha thing']);
});

test('overlap AC-5 reader: a requirement of a MODIFIED block is read', () => {
  assert.deepEqual(setsOf('# Tasks\n', specOf(REQ('MODIFIED'))).requirements, ['cap: Alpha thing']);
});

test('overlap AC-5 reader: a requirement of a REMOVED block is read', () => {
  assert.deepEqual(setsOf('# Tasks\n', specOf(REQ('REMOVED'))).requirements, ['cap: Alpha thing']);
});

test('overlap AC-5 reader: the FROM line of a RENAMED block is read and its TO line is not', () => {
  const text = '## RENAMED Requirements\n\n- FROM: `### Requirement: Old name`\n- TO: `### Requirement: New name`\n';
  assert.deepEqual(setsOf('# Tasks\n', specOf(text)).requirements, ['cap: Old name']);
});

test('overlap AC-5 reader: a requirement line inside a closed fence is not read and the one after it is', () => {
  const text = 'Prose.\n\n```\n### Requirement: Fenced\n```\n\n### Requirement: Open\n';
  assert.deepEqual(setsOf('# Tasks\n', specOf(text)).requirements, ['cap: Open']);
});

test('overlap AC-5 reader: nothing after a fence that never closes is read, and what came before it is', () => {
  const text = '### Requirement: Before\n\n```\n### Requirement: Inside\n\n### Requirement: After\n- FROM: `### Requirement: Old`\n';
  assert.deepEqual(setsOf('# Tasks\n', specOf(text)).requirements, ['cap: Before']);
});

test('overlap AC-5 reader: the requirements of several capabilities are sorted and unique', () => {
  const specs = [{ capability: 'b-cap', text: '### Requirement: Same\n' }, { capability: 'a-cap', text: '### Requirement: Same\n### Requirement: Same\n' }];
  assert.deepEqual(setsOf('# Tasks\n', specs).requirements, ['a-cap: Same', 'b-cap: Same']);
});

test('overlap AC-5 reader: a .test.mjs, a .test.js and a test_*.py path are tests', () => {
  const out = setsOf(line('add `plugins/a/x.test.mjs`, `plugins/a/y.test.js` and `scripts/test_x.py`'));
  assert.deepEqual(out.tests, ['plugins/a/x.test.mjs', 'plugins/a/y.test.js', 'scripts/test_x.py']);
});

test('overlap AC-5 reader: a markdown path and a py file not named test_* are not tests', () => {
  const out = setsOf(line('edit `docs/a.md` and `scripts/x_test.py` and `scripts/helper.py`'));
  assert.deepEqual(out.tests, []);
  assert.deepEqual(out.paths, ['docs/a.md', 'scripts/x_test.py', 'scripts/helper.py'], 'paths keep the order pathsOfTasks gives');
});

test('overlap AC-5 reader: a known MESSAGES.en key is a key', () => {
  const key = KEYS[0];
  assert.deepEqual(setsOf(line(`the message \`${key}\``)).keys, [key]);
});

test('overlap AC-5 reader: an unknown backticked word is not a key', () => {
  assert.deepEqual(setsOf(line('the message `no-such-message-key-at-all`')).keys, []);
});

test('overlap AC-5 reader: with no tasks.md the five sets are empty even when a spec delta exists', () => {
  assert.deepEqual(editSetsOf({ tasks: null, specs: specOf('### Requirement: Alpha\n'), main: MAIN, keys: KEYS }), EMPTY);
});

// ---------------------------------------------------------------- planOf through the siblings command (H-1)

const TASKS = (...paths) => `# Tasks\n\n${paths.map((p, i) => `- [ ] 1.${i + 1} edit \`${p}\`\n`).join('')}`;
const SPEC = (name) => `## ADDED Requirements\n\n### Requirement: ${name}\nThe system SHALL.\n`;
// The overlaps file beside the run file (H-6), written as `updateOverlaps` writes it.
const overlapsPathOf = (root) => overlapFilePath(runFilePath(root));
function writeOverlaps(root, overlaps) {
  const file = overlapsPathOf(root);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ version: 1, overlaps }, null, 2)}\n`);
}
// The overlaps file's text, or null when it does not exist.
const overlapsFileOf = (root) => { try { return readFileSync(overlapsPathOf(root), 'utf8'); } catch { return null; } };
// A project with the changes `files` names, uncommitted, and a run file whose queue is `queue`; `extra.overlaps` goes to the overlaps file, the rest of `extra` to the run file.
function siblingWorld(files, queue = ['a', 'b', 'c'], { overlaps, ...extra } = {}) {
  const root = projectWith(roadmapText(...queue.map((id) => `[ ] ${id}`)));
  put(root, Object.fromEntries(Object.entries(files).map(([name, text]) => [`openspec/changes/${name}`, text])));
  const file = runFilePath(root, 'default');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...emptyRun(), task: { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: '2026-11-28T15:00:00.000Z' }, queue, places: 1, ...extra }));
  if (overlaps !== undefined) writeOverlaps(root, overlaps);
  return root;
}
const siblingsOf = (root, id = 'a', extra = []) => jsonOf(cmd(root, ['siblings', '--change', id, ...extra, ...FLAGS]).stdout);

test('overlap AC-5 planOf: a change with a spec delta and no tasks.md is read as five empty sets, so it is no sibling', () => {
  const root = siblingWorld({ 'a/tasks.md': TASKS('docs/a.md'), 'a/specs/cap/spec.md': SPEC('Shared'), 'b/specs/cap/spec.md': SPEC('Shared') });
  assert.deepEqual(siblingsOf(root).siblings, []);
});

// ---------------------------------------------------------------- siblings on the edit sets (H-3)

test('overlap AC-6 siblings: a change sharing only a spec requirement is listed, with the requirement as the line\'s first item', () => {
  const root = siblingWorld({ 'a/tasks.md': TASKS('docs/a.md'), 'a/specs/cap/spec.md': SPEC('Shared one'), 'b/tasks.md': TASKS('docs/b.md'), 'b/specs/cap/spec.md': SPEC('Shared one') });
  const out = siblingsOf(root);
  assert.deepEqual(out.siblings, [{ change: 'b', paths: [], functions: [], requirements: ['cap: Shared one'], tests: [], keys: [] }]);
  assert.equal(out.line, '- Siblings: b (cap: Shared one); order: the second to reach its pull request merges the base first');
});

test('overlap AC-6 siblings: a change sharing only a message key in another file is listed', () => {
  const key = KEYS[0];
  const root = siblingWorld({ 'a/tasks.md': `${TASKS('docs/a.md')}- [ ] 1.9 the message \`${key}\`\n`, 'b/tasks.md': `${TASKS('plugins/other/file.mjs')}- [ ] 1.9 the message \`${key}\`\n` });
  const out = siblingsOf(root);
  assert.deepEqual(out.siblings, [{ change: 'b', paths: [], functions: [], requirements: [], tests: [], keys: [key] }]);
  assert.ok(out.line.startsWith(`- Siblings: b (${key}); order: `), out.line);
});

test('overlap AC-6 siblings: a change sharing a function and its path counts the other items after the first', () => {
  const root = siblingWorld({ 'a/tasks.md': line('edit `plugins/a/one.mjs#foo`'), 'b/tasks.md': line('edit `plugins/a/one.mjs#foo`') });
  const out = siblingsOf(root);
  assert.deepEqual(out.siblings, [{ change: 'b', paths: ['plugins/a/one.mjs'], functions: ['plugins/a/one.mjs#foo'], requirements: [], tests: [], keys: [] }]);
  assert.ok(out.line.startsWith('- Siblings: b (plugins/a/one.mjs, +1 more); order: '), out.line);
});

test('overlap AC-6 siblings: a recorded overlap entry whose map says b first changes neither the output nor the line', () => {
  const files = { 'a/tasks.md': TASKS('docs/a.md', 'docs/c.md'), 'b/tasks.md': TASKS('docs/a.md') };
  const entry = { members: ['a', 'b'], fingerprints: { a: '0123456789abcdef', b: 'fedcba9876543210' }, map: 'b first', at: '2026-12-06T10:00:00.000Z' };
  const without = cmd(siblingWorld(files), ['siblings', '--change', 'a', ...FLAGS]);
  const withEntry = cmd(siblingWorld(files, ['a', 'b', 'c'], { overlaps: { 'a+b': entry } }), ['siblings', '--change', 'a', ...FLAGS]);
  assert.equal(without.code, 0, without.stdout);
  assert.deepEqual([withEntry.code, withEntry.stdout, withEntry.stderr], [without.code, without.stdout, without.stderr]);
  const asked = cmd(siblingWorld(files, ['a', 'b', 'c'], { overlaps: { 'a+b': entry } }), ['siblings', '--change', 'a', '--order', 'b first', ...FLAGS]);
  assert.equal(jsonOf(asked.stdout).line, '- Siblings: b (docs/a.md); order: b first');
});

// ---------------------------------------------------------------- one reader (AC-5)

const bodyOf = (name) => {
  const start = LOOP_SOURCE.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} is defined in roadmap-loop.mjs`);
  return LOOP_SOURCE.slice(start, LOOP_SOURCE.indexOf('\n}\n', start));
};

test('overlap AC-5 one reader: roadmap-loop.mjs reads a change\'s tasks.md in planOf only', () => {
  const reads = LOOP_SOURCE.split("readFileSync(join(dir, 'tasks.md')").length - 1;
  assert.equal(reads, 1, 'one read of a change\'s tasks.md in the module');
  assert.match(bodyOf('planOf'), /readFileSync\(join\(dir, 'tasks\.md'\)/);
});

test('overlap AC-5 one reader: siblingsCmd takes its sets from planOf and editSetsOf', () => {
  const body = bodyOf('siblingsCmd');
  assert.match(body, /planOf\(/);
  assert.match(body, /editSetsOf\(/);
  assert.doesNotMatch(body, /pathsOfTasks\(/);
});

// ---------------------------------------------------------------- the groups and the members that left (H-4, H-5)

const sets = (over = {}) => ({ functions: [], requirements: [], tests: [], keys: [], ...over });

test('overlap AC-1 groups: two ids sharing a function are one group, with the shared entry', () => {
  const groups = LOOP.overlapGroups({ b: sets({ functions: ['x.mjs#f', 'x.mjs#g'] }), a: sets({ functions: ['x.mjs#f'] }) });
  assert.deepEqual(groups, [{ key: 'a+b', members: ['a', 'b'], shared: { functions: ['x.mjs#f'], requirements: [], tests: [], keys: [] } }]);
});

test('overlap AC-2 groups: no shared entry gives no group, and a shared path alone is not an entry', () => {
  assert.deepEqual(LOOP.overlapGroups({ a: sets({ functions: ['x.mjs#f'] }), b: sets({ functions: ['x.mjs#g'] }) }), []);
  assert.deepEqual(LOOP.overlapGroups({ a: { ...sets(), paths: ['docs/a.md'] }, b: { ...sets(), paths: ['docs/a.md'] } }), []);
  assert.deepEqual(LOOP.overlapGroups({}), []);
});

test('overlap AC-2 groups: a test file shared by a and b and a key shared by c and d give two groups, sorted by key', () => {
  const groups = LOOP.overlapGroups({ d: sets({ keys: ['k'] }), c: sets({ keys: ['k'] }), b: sets({ tests: ['t.test.mjs'] }), a: sets({ tests: ['t.test.mjs'] }) });
  assert.deepEqual(groups.map((g) => [g.key, g.members]), [['a+b', ['a', 'b']], ['c+d', ['c', 'd']]]);
  assert.deepEqual(groups[0].shared.tests, ['t.test.mjs']);
  assert.deepEqual(groups[1].shared.keys, ['k']);
});

test('overlap AC-1 groups: a chain a-b-c is one group of three, and a requirement counts as an entry', () => {
  const groups = LOOP.overlapGroups({ a: sets({ requirements: ['cap: One'] }), b: sets({ requirements: ['cap: One'], keys: ['k'] }), c: sets({ keys: ['k'] }) });
  assert.deepEqual(groups.map((g) => [g.key, g.members]), [['a+b+c', ['a', 'b', 'c']]]);
  assert.deepEqual(groups[0].shared, { functions: [], requirements: ['cap: One'], tests: [], keys: ['k'] });
});

test('overlap AC-4 memberLeft: true for an archived hold, a skipped hold, no change folder, no tasks.md and a change at its close part', () => {
  const here = { hold: null, folder: true, tasks: true, part: 'delivery' };
  assert.equal(LOOP.memberLeft({ ...here, hold: 'archived' }), true);
  assert.equal(LOOP.memberLeft({ ...here, hold: 'skipped' }), true);
  assert.equal(LOOP.memberLeft({ ...here, folder: false }), true);
  assert.equal(LOOP.memberLeft({ ...here, tasks: false }), true);
  assert.equal(LOOP.memberLeft({ ...here, part: 'close' }), true);
});

test('overlap AC-4 memberLeft: false for a github hold, a change at its delivery part and a part the flow cannot say', () => {
  const here = { hold: null, folder: true, tasks: true, part: 'delivery' };
  assert.equal(LOOP.memberLeft({ ...here, hold: 'github' }), false);
  assert.equal(LOOP.memberLeft(here), false);
  assert.equal(LOOP.memberLeft({ ...here, part: null }), false);
});

// ---------------------------------------------------------------- the run-file field (H-6)

const FP = (c) => c.repeat(16);
const entry = (over = {}) => ({ members: ['a', 'b'], fingerprints: { a: FP('a'), b: FP('b') }, map: 'a first', at: '2026-12-06T10:00:00.000Z', ...over });
// What `readOverlaps` keeps of an overlaps file that holds `overlaps`.
const overlapsRead = (overlaps) => {
  const root = projectWith(roadmapText('[ ] a'));
  writeOverlaps(root, overlaps);
  return readOverlaps(overlapsPathOf(root));
};

// ADR 0013 decision 4 and its helper-conductor Note (ADR 0044 decisions 8 and 13): the closed list of the run file's fields. The overlap map is none of them.
// roadmap-run-preopens-sessions D-1 adds `items`, `orders` and `wakes` to it (the item sessions' records).
// session-titles-show-stage D-6 adds `titles` (the last title given to each item's session).
const RUN_FIELDS = ['announced', 'anyway', 'asking', 'capacity', 'claims', 'declared', 'ended', 'held', 'holding', 'holds', 'inflight', 'items', 'liveChecked', 'occupied', 'orders', 'ownerWaits', 'placed', 'places',
  'queue', 'queued', 'session', 'starting', 'stopping', 'task', 'titles', 'train', 'updatedAt', 'version', 'waits', 'wakes'];

test('overlap AC-4 run file: emptyRun and a run read from a file holding overlaps carry the closed field list and no overlaps', () => {
  assert.equal(RUN_FIELDS.length, 30);
  assert.deepEqual(Object.keys(emptyRun()).sort(), RUN_FIELDS);
  const root = projectWith(roadmapText('[ ] a'));
  const file = runFilePath(root);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...emptyRun(), overlaps: { 'a+b': entry() } }));
  assert.deepEqual(Object.keys(readRun(file)).sort(), RUN_FIELDS);
  updateRun(file, (run) => run);
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(file, 'utf8'))).sort(), RUN_FIELDS, 'the next write drops the key');
});

test('overlap AC-4 overlaps file: readOverlaps keeps a whole entry', () => {
  assert.deepEqual(overlapsRead({ 'a+b': entry() }), { 'a+b': entry() });
  assert.deepEqual(overlapsRead({ 'a+b': entry({ at: null }) }), { 'a+b': entry({ at: null }) });
  assert.deepEqual(overlapsRead({ 'a+b': entry({ map: 'x'.repeat(4000) }) })['a+b'].map.length, 4000);
});

test('overlap AC-4 overlaps file: readOverlaps drops an entry, one case each', () => {
  const dropped = {
    'a key that is not the members joined': { 'a+c': entry() },
    'one member': { a: entry({ members: ['a'], fingerprints: { a: FP('a') } }) },
    'a member that is no change id': { 'a+../b': entry({ members: ['a', '../b'], fingerprints: { a: FP('a'), '../b': FP('b') } }) },
    'unsorted members': { 'b+a': entry({ members: ['b', 'a'] }) },
    'a fingerprint missing for a member': { 'a+b': entry({ fingerprints: { a: FP('a') } }) },
    'a fingerprint for a stranger': { 'a+b': entry({ fingerprints: { a: FP('a'), b: FP('b'), c: FP('c') } }) },
    'a fingerprint that is not 16 hexadecimal characters': { 'a+b': entry({ fingerprints: { a: FP('a'), b: 'xyz' } }) },
    'a map that is not a string': { 'a+b': entry({ map: 7 }) },
    'a map of 4001 characters': { 'a+b': entry({ map: 'x'.repeat(4001) }) },
    'an entry that is no object': { 'a+b': 'text' },
    'an at that is no string': { 'a+b': entry({ at: 5 }) },
  };
  for (const [why, overlaps] of Object.entries(dropped)) assert.deepEqual(overlapsRead(overlaps), {}, why);
  assert.deepEqual(overlapsRead('text'), {}, 'an overlaps that is no object');
});

test('overlap AC-4 overlaps file: a whole entry beside a broken one is kept', () => {
  assert.deepEqual(Object.keys(overlapsRead({ 'a+b': entry(), 'c+d': 'x' })), ['a+b']);
});

test('overlap AC-4 fingerprint: fingerprintOf is the first 16 hexadecimal characters of the SHA-256 of the four sets', () => {
  const one = { functions: ['x.mjs#f'], requirements: [], tests: [], keys: [] };
  const fp = LOOP.fingerprintOf(one);
  assert.match(fp, /^[0-9a-f]{16}$/);
  assert.equal(fp, createHash('sha256').update(JSON.stringify([one.functions, one.requirements, one.tests, one.keys])).digest('hex').slice(0, 16));
  assert.notEqual(LOOP.fingerprintOf({ ...one, keys: ['k'] }), fp);
  assert.equal(LOOP.fingerprintOf({ ...one, paths: ['docs/a.md'] }), fp, 'paths are not part of it');
});

// ---------------------------------------------------------------- the overlaps file (H-6)

test('overlap AC-4 overlaps file: overlapFilePath puts the default and a named roadmap\'s file beside its run file, and runFiles and localRunFiles list neither as a run', () => {
  const root = projectWith(roadmapText('[ ] a'));
  const dir = dirname(runFilePath(root));
  assert.equal(overlapFilePath(runFilePath(root)), join(dir, 'roadmap-overlaps.json'));
  assert.equal(overlapFilePath(runFilePath(root, 'x')), join(dir, 'roadmap-overlaps-x.json'));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'roadmap-overlaps.json'), '{}');
  writeFileSync(join(dir, 'roadmap-overlaps-x.json'), '{}');
  assert.deepEqual(runFiles(root).map((r) => r.name), ['default']);
  assert.deepEqual(localRunFiles(root).map((r) => r.name), ['default']);
  assert.throws(() => overlapFilePath(join(dir, 'other.json')), /other\.json/);
});

test('overlap AC-4 overlaps file: readOverlaps reads a missing file, a broken file, a file that is no object and an overlaps that is no object as no entry', () => {
  const root = projectWith(roadmapText('[ ] a'));
  const file = overlapsPathOf(root);
  assert.deepEqual(readOverlaps(file), {}, 'a missing file');
  mkdirSync(dirname(file), { recursive: true });
  for (const [why, text] of [['a broken file', '{ not json'], ['a file that is no object', '[1]'], ['a null file', 'null'], ['an overlaps that is no object', '{"version":1,"overlaps":[1]}'], ['no overlaps key', '{"version":1}']]) {
    writeFileSync(file, text);
    assert.deepEqual(readOverlaps(file), {}, why);
  }
});

test('overlap AC-4 overlaps file: updateOverlaps writes the map whole under its own lock and leaves no lock or temporary file', () => {
  const root = projectWith(roadmapText('[ ] a'));
  const run = runFilePath(root);
  mkdirSync(dirname(run), { recursive: true });
  writeFileSync(run, `${JSON.stringify({ ...emptyRun(), queue: ['a'] })}\n`);
  const runBefore = readFileSync(run, 'utf8');
  const file = overlapsPathOf(root);
  const next = updateOverlaps(file, (map) => ({ ...map, 'a+b': entry() }), { times: LOCK });
  assert.deepEqual(next, { 'a+b': entry() });
  const written = JSON.parse(readFileSync(file, 'utf8'));
  assert.deepEqual(Object.keys(written).sort(), ['overlaps', 'updatedAt', 'version']);
  assert.equal(written.version, 1);
  assert.ok(Number.isFinite(Date.parse(written.updatedAt)));
  assert.deepEqual(written.overlaps, { 'a+b': entry() });
  assert.deepEqual(updateOverlaps(file, () => undefined, { times: LOCK }), { 'a+b': entry() }, 'a change that returns nothing keeps the map');
  assert.deepEqual(readdirSync(dirname(file)).filter((n) => n.endsWith('.lock') || n.endsWith('.tmp')), [], 'no lock and no temporary file remains');
  assert.equal(readFileSync(run, 'utf8'), runBefore, 'the run file is untouched');
});

test('overlap AC-4 overlaps file: a held lock makes updateOverlaps fail as busy and leaves the file as it was', () => {
  const root = projectWith(roadmapText('[ ] a'));
  const file = overlapsPathOf(root);
  updateOverlaps(file, () => ({ 'a+b': entry() }), { times: LOCK });
  const before = readFileSync(file, 'utf8');
  const lock = runLockPath(file);
  assert.equal(lock, join(dirname(file), 'roadmap-overlaps.lock'));
  writeFileSync(lock, '');
  let called = false;
  assert.throws(() => updateOverlaps(file, () => { called = true; return {}; }, { times: LOCK, sleep: () => {} }), (e) => e instanceof LoopUsageError && /locked by another call/.test(e.message));
  assert.equal(called, false, 'the change is never called');
  assert.equal(readFileSync(file, 'utf8'), before);
});

// ---------------------------------------------------------------- the entries a check drops (H-7)

const heldBy = (...members) => ({ ...entry({ members, fingerprints: Object.fromEntries(members.map((m) => [m, FP('a')])) }) });
const groupOf = (...members) => ({ key: members.join('+'), members });

test('overlap AC-4 staleOverlaps: an entry whose key is a current group is kept', () => {
  assert.deepEqual(LOOP.staleOverlaps({ 'a+b': heldBy('a', 'b') }, [groupOf('a', 'b')]), []);
});

test('overlap AC-4 staleOverlaps: an entry a current group without its own entry holds two members of is kept', () => {
  assert.deepEqual(LOOP.staleOverlaps({ 'a+b': heldBy('a', 'b') }, [groupOf('a', 'b', 'c')]), []);
});

test('overlap AC-4 staleOverlaps: the same entry is dropped once that group has its own entry', () => {
  const map = { 'a+b': heldBy('a', 'b'), 'a+b+c': heldBy('a', 'b', 'c') };
  assert.deepEqual(LOOP.staleOverlaps(map, [groupOf('a', 'b', 'c')]), ['a+b']);
});

test('overlap AC-4 staleOverlaps: an entry no current group holds two members of is dropped', () => {
  assert.deepEqual(LOOP.staleOverlaps({ 'a+b': heldBy('a', 'b') }, [groupOf('a', 'c')]), ['a+b'], 'one member in common is not two');
  assert.deepEqual(LOOP.staleOverlaps({ 'a+b': heldBy('a', 'b') }, []), ['a+b'], 'no group at all');
});

test('overlap AC-4 staleOverlaps: the dropped keys are sorted', () => {
  assert.deepEqual(LOOP.staleOverlaps({ 'c+d': heldBy('c', 'd'), 'a+b': heldBy('a', 'b') }, []), ['a+b', 'c+d']);
});

// ---------------------------------------------------------------- the commands (H-7, H-8)

const FN = 'plugins/x/f.mjs#go';
const tasksWith = (...tokens) => `# Tasks\n\n${tokens.map((t, i) => `- [ ] 1.${i + 1} edit \`${t}\`\n`).join('')}`;
const KEY = KEYS[0];

// A project whose queue holds `ids`; `plans` maps an id to the text of its tasks.md (an id with no text has no tasks.md).
function overlapWorld(plans, { holds = {}, overlaps = {} } = {}) {
  const ids = Object.keys(plans);
  const root = projectWith(roadmapText(...ids.map((id) => `[ ] ${id}`)));
  for (const id of ids) mkdirSync(join(root, 'openspec', 'changes', id), { recursive: true });
  put(root, Object.fromEntries(Object.entries(plans).filter(([, text]) => typeof text === 'string').map(([id, text]) => [`openspec/changes/${id}/tasks.md`, text])));
  const file = runFilePath(root);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...emptyRun(), queue: ids, places: 1, holds }));
  if (Object.keys(overlaps).length) writeOverlaps(root, overlaps);
  return root;
}
const runOf = (root) => readFileSync(runFilePath(root), 'utf8');
const overlapsOf = (root, id) => jsonOf(cmd(root, ['overlaps', '--change', id, ...FLAGS]).stdout);
const scratch = (text) => { const file = join(tmpFolder('devkit-overlap-'), 'map.md'); writeFileSync(file, text); return file; };
const recordOf = (root, id, key, file) => cmd(root, ['overlap-record', '--change', id, '--group', key, '--file', file, ...FLAGS]);
const MAP = '## Overlap map\n- plugins/x/f.mjs#go: a, b\n\n## Landing order\na first\n';
const hold = (kind) => ({ kind, at: '2026-12-06T10:00:00.000Z', recheckAt: null, params: {} });
const holdRun = (root, holds) => writeFileSync(runFilePath(root), JSON.stringify({ ...JSON.parse(runOf(root)), holds }));

test('overlap AC-1 overlaps: a and b sharing a function give one group to mediate, and once a recorded it b is told it is mapped', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN, 'docs/b.md'), c: tasksWith('docs/c.md') });
  const first = overlapsOf(root, 'a');
  assert.deepEqual([first.version, first.change, first.removed], [1, 'a', []]);
  assert.equal(first.groups.length, 1);
  const [group] = first.groups;
  assert.deepEqual([group.key, group.members, group.mediate, group.why, group.moved, group.prior], ['a+b', ['a', 'b'], true, 'new', [], null]);
  assert.deepEqual(group.shared.functions, [FN]);
  assert.deepEqual(group.edits.a.functions, [FN]);
  assert.deepEqual(group.edits.b.functions, [FN]);
  assert.deepEqual(Object.keys(group.edits.a), ['functions', 'requirements', 'tests', 'keys']);
  const recorded = recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`));
  assert.equal(recorded.code, 0, recorded.stdout);
  assert.deepEqual(jsonOf(recorded.stdout), { version: 1, change: 'a', group: 'a+b', recorded: true });
  const second = overlapsOf(root, 'b').groups;
  assert.equal(second.length, 1);
  assert.deepEqual([second[0].key, second[0].mediate, second[0].why, second[0].moved, second[0].prior], ['a+b', false, null, [], MAP.trim()]);
  assert.equal([...first.groups, ...second].filter((g) => g.mediate).length, 1, 'one mediator for the group');
});

test('overlap AC-2 overlaps: no overlap gives no group, and a change in another group is told only its own', () => {
  const none = overlapWorld({ a: tasksWith('plugins/x/one.mjs#go'), b: tasksWith('plugins/x/one.mjs#stop'), c: tasksWith('docs/c.md') });
  assert.deepEqual(overlapsOf(none, 'a').groups, []);
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN), c: tasksWith(KEY), d: tasksWith(KEY) });
  assert.deepEqual(overlapsOf(root, 'c').groups.map((g) => [g.key, g.members]), [['c+d', ['c', 'd']]]);
  assert.deepEqual(overlapsOf(root, 'a').groups.map((g) => g.key), ['a+b']);
});

test('overlap AC-2 overlaps: a change not in the queue is in no group, and a change with no tasks.md is in none', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN), c: null });
  assert.deepEqual(overlapsOf(root, 'zzz').groups, []);
  assert.deepEqual(overlapsOf(root, 'c').groups, []);
  assert.deepEqual(overlapsOf(root, 'a').groups.map((g) => g.members), [['a', 'b']]);
});

test('overlap AC-4 overlaps: a member whose plan gained a shared function is moved, with the recorded map as prior', () => {
  const root = overlapWorld({ a: tasksWith(FN, 'plugins/x/f.mjs#stop'), b: tasksWith(FN) });
  assert.equal(recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  assert.equal(overlapsOf(root, 'a').groups[0].mediate, false, 'nothing moved yet');
  put(root, { 'openspec/changes/b/tasks.md': tasksWith(FN, 'plugins/x/f.mjs#stop') });
  const [group] = overlapsOf(root, 'a').groups;
  assert.deepEqual([group.key, group.mediate, group.why, group.moved, group.prior], ['a+b', true, 'moved', ['b'], MAP.trim()]);
});

test('overlap AC-4 overlaps: a member whose hold is archived leaves, and the two-member entry is deleted and listed', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN) });
  assert.equal(recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  holdRun(root, { b: hold('archived') });
  const out = overlapsOf(root, 'a');
  assert.deepEqual([out.groups, out.removed], [[], ['a+b']]);
  assert.deepEqual(JSON.parse(overlapsFileOf(root)).overlaps, {});
  assert.equal(Object.hasOwn(JSON.parse(runOf(root)), 'overlaps'), false, 'the run file holds no overlaps key');
});

test('overlap AC-4 overlaps: a member whose hold is skipped leaves, and one whose hold is github stays', () => {
  const left = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN) }, { holds: { b: hold('skipped') } });
  assert.deepEqual(overlapsOf(left, 'a').groups, []);
  const stays = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN) }, { holds: { b: hold('github') } });
  assert.deepEqual(overlapsOf(stays, 'a').groups.map((g) => g.key), ['a+b']);
});

test('overlap AC-4 overlaps: a three-member group that loses a member gets a new key, moved and the old map as prior, and the old entry is kept as prior until the new group\'s map is recorded', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN), c: tasksWith(FN) });
  assert.equal(recordOf(root, 'a', 'a+b+c', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  holdRun(root, { c: hold('archived') });
  const out = overlapsOf(root, 'a');
  assert.deepEqual(out.removed, []);
  assert.equal(out.groups.length, 1);
  const [group] = out.groups;
  assert.deepEqual([group.key, group.mediate, group.why, group.moved, group.prior], ['a+b', true, 'moved', [], MAP.trim()]);
  assert.deepEqual(Object.keys(JSON.parse(overlapsFileOf(root)).overlaps), ['a+b+c'], 'the old entry is still there');
  const again = overlapsOf(root, 'a');
  assert.deepEqual([again.removed, again.groups[0].why, again.groups[0].prior], [[], 'moved', MAP.trim()], 'a second check gives the same prior');
  assert.equal(recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  assert.deepEqual(Object.keys(JSON.parse(overlapsFileOf(root)).overlaps), ['a+b'], 'the new map replaces the old entry');
});

test('overlap AC-4 overlaps: the command writes nothing when no entry is stale', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN) });
  const before = [runOf(root), overlapsFileOf(root)];
  assert.equal(before[1], null, 'no overlaps file yet');
  overlapsOf(root, 'a');
  assert.deepEqual([runOf(root), overlapsFileOf(root)], before);
  recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`));
  const recorded = [runOf(root), overlapsFileOf(root)];
  overlapsOf(root, 'a');
  assert.deepEqual([runOf(root), overlapsFileOf(root)], recorded, 'a whole entry is not rewritten either');
});

test('overlap AC-1 overlaps: a missing --change and a stray word are usage errors', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN) });
  assert.equal(cmd(root, ['overlaps', '--change', 'a', ...FLAGS]).code, 0);
  assert.equal(cmd(root, ['overlaps', ...FLAGS]).code, 3);
  assert.equal(cmd(root, ['overlaps', '--change', 'a', 'extra', ...FLAGS]).code, 3);
  assert.equal(cmd(root, ['overlap-record', '--change', 'a', '--group', 'a+b', ...FLAGS]).code, 3);
  assert.equal(cmd(root, ['overlap-record', '--change', 'a', '--file', 'x', ...FLAGS]).code, 3);
});

test('overlap AC-4 overlap-record: the entry holds the members, the current fingerprints, the map without its outcome line and the time', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN) });
  const runBefore = runOf(root);
  assert.equal(recordOf(root, 'b', 'a+b', scratch(`\n${MAP}\nOutcome: mediated\n\n`)).code, 0);
  assert.equal(runOf(root), runBefore, 'the run file is byte-equal after the record');
  const [group] = overlapsOf(root, 'a').groups;
  const written = JSON.parse(overlapsFileOf(root)).overlaps['a+b'];
  assert.deepEqual(written.members, ['a', 'b']);
  assert.deepEqual(written.fingerprints, { a: LOOP.fingerprintOf(group.edits.a), b: LOOP.fingerprintOf(group.edits.b) });
  assert.equal(written.map, MAP.trim());
  assert.ok(Number.isFinite(Date.parse(written.at)));
});

test('overlap AC-4 overlap-record: each refusal exits 3 naming its cause and leaves the overlaps file and the run file as they were', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN), c: tasksWith(KEY), d: tasksWith(KEY) });
  const before = [runOf(root), overlapsFileOf(root)];
  assert.equal(before[1], null, 'an absent overlaps file stays absent');
  const refused = {
    'an unknown key': ['a', 'a+z', scratch(`${MAP}Outcome: mediated\n`), /not a current group/],
    'a key whose group does not hold the change': ['a', 'c+d', scratch(`${MAP}Outcome: mediated\n`), /not a current group/],
    'a missing file': ['a', 'a+b', join(tmpFolder('devkit-overlap-'), 'none.md'), /cannot read/],
    'a blank file': ['a', 'a+b', scratch('  \n\n'), /blank/],
    'more than 4000 characters': ['a', 'a+b', scratch(`${'x'.repeat(4000)}\nOutcome: mediated\n`), /4000/],
    'a failure outcome': ['a', 'a+b', scratch('Outcome: failure — unreadable\n'), /Outcome: mediated/],
    'no outcome line': ['a', 'a+b', scratch(MAP), /Outcome: mediated/],
    'an outcome line that is not the last': ['a', 'a+b', scratch(`Outcome: mediated\n${MAP}`), /Outcome: mediated/],
  };
  for (const [why, [id, key, file, cause]] of Object.entries(refused)) {
    const r = recordOf(root, id, key, file);
    assert.equal(r.code, 3, why);
    assert.match(JSON.parse(r.stdout).error, cause, why);
    assert.deepEqual([runOf(root), overlapsFileOf(root)], before, why);
  }
  assert.equal(recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`)).code, 0, 'the same call with a good file is taken');
});

test('overlap AC-4 overlap-record: a file of exactly 4000 characters is taken', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN) });
  const outcome = '\nOutcome: mediated';
  assert.equal(recordOf(root, 'a', 'a+b', scratch(`${'x'.repeat(4000 - outcome.length)}${outcome}`)).code, 0);
});

test('overlap AC-5 one reader: overlapsCmd and overlapRecordCmd take their sets from planOf and editSetsOf', () => {
  for (const name of ['overlapsCmd', 'overlapRecordCmd']) {
    const body = bodyOf(name);
    assert.match(body, /planOf\(/, name);
    assert.match(body, /editSetsOf\(/, name);
    assert.doesNotMatch(body, /pathsOfTasks\(/, name);
  }
});

// ---------------------------------------------------------------- the agent file (H-10)

const AGENT_FILE = join(HERE, '..', 'agents', 'overlap-mediator.md');
const agentText = () => readFileSync(AGENT_FILE, 'utf8');
const frontmatterOf = (text) => {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  assert.ok(match, 'the agent file opens with a frontmatter');
  return Object.fromEntries(match[1].split('\n').map((l) => { const at = l.indexOf(':'); return [l.slice(0, at), l.slice(at + 1).trim()]; }));
};

test('overlap AC-3 agent: the mediator is a haiku agent whose tools are Read, Glob and Grep and nothing that writes, runs or dispatches', () => {
  const front = frontmatterOf(agentText());
  assert.equal(front.name, 'overlap-mediator');
  assert.equal(front.model, 'haiku');
  assert.equal(front.tools, 'Read, Glob, Grep');
  const tools = front.tools.split(',').map((t) => t.trim());
  for (const banned of ['Write', 'Edit', 'MultiEdit', 'NotebookEdit', 'Bash', 'Agent', 'Task']) assert.ok(!tools.includes(banned), `no ${banned}`);
  assert.match(front.description, /^".*Use when .*"$/, 'the description is in double quotes and ends with a Use when sentence');
  assert.ok(front.description.includes("a roadmap run's driver session, a tick's or an item's,"), 'the description names both driver sessions');
});

test('overlap AC-3 agent: the body names the four output headings, the outcome lines and what it never does', () => {
  const body = agentText();
  for (const heading of ['## Receives', '## Steps', '## Output', '## Never']) assert.ok(body.includes(`\n${heading}\n`), heading);
  for (const heading of ['## Overlap map', '## Landing order', '## Shared helper', '## What moved']) assert.ok(body.includes(`\`${heading}\``), heading);
  assert.ok(body.indexOf('## Overlap map') < body.indexOf('## Landing order') && body.indexOf('## Landing order') < body.indexOf('## Shared helper') && body.indexOf('## Shared helper') < body.indexOf('## What moved'), 'in the order of the output');
  assert.ok(body.includes('Outcome: mediated'));
  assert.ok(body.includes('Outcome: failure'));
  assert.ok(body.includes('Change <id> (<script> script), stage overlap: mediate group <key>.'));
});

// ---------------------------------------------------------------- the tick's hand-off lock (H-9)

const MEDIATOR_TYPE = 'devkit-openspec:overlap-mediator';
const NOW_ISO = () => new Date().toISOString();
const claim = (over = {}) => ({ session: LK_SESSION, at: NOW_ISO(), heartbeat: NOW_ISO(), ...over });
const TICK_TASK = { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: '2026-12-06T09:00:00.000Z' };
const lockRun = (root, patch = {}) => {
  const file = runFilePath(root);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...emptyRun(), task: TICK_TASK, queue: ['a', 'b'], places: 1, ...patch }));
};
const tickTranscript = (root) => lkTranscript([lkPlain(envelopeOf(root)), lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]);
const MEDIATE_BRIEF = (id) => `Change ${id} (devkit script), stage overlap: mediate group a+b.\n{"key":"a+b"}`;
const lockWorld = () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  lockRun(root, { claims: { a: claim() } });
  return root;
};
const handTo = (root, type, brief, transcript = tickTranscript(root)) => roadmapAgentDecision(lkAgentInput(root, transcript, type, brief), lkOpts());
const inflightOf = (root) => readRun(runFilePath(root)).inflight;

test('overlap AC-1 lock: a tick\'s session holding a\'s claim hands the mediator with a\'s brief, allowed as mediator, and marks nothing under way', () => {
  const root = lockWorld();
  const d = handTo(root, MEDIATOR_TYPE, MEDIATE_BRIEF('a'));
  assert.deepEqual([d.decision, d.why, d.change], ['allow', 'mediator', 'a']);
  assert.deepEqual(inflightOf(root), {});
});

test('overlap AC-2 lock: the bare overlap-mediator type is allowed the same way', () => {
  const root = lockWorld();
  const d = handTo(root, 'overlap-mediator', MEDIATE_BRIEF('a'));
  assert.deepEqual([d.decision, d.why, d.change], ['allow', 'mediator', 'a']);
  assert.deepEqual(inflightOf(root), {});
});

test('overlap AC-3 lock: another change\'s brief is refused other-change, naming the claimed change', () => {
  const root = lockWorld();
  const d = handTo(root, MEDIATOR_TYPE, MEDIATE_BRIEF('b'));
  assert.deepEqual([d.decision, d.why, d.change], ['refuse', 'other-change', 'b']);
  assert.match(d.reason, /\ba\b/);
});

test('overlap AC-3 lock: with no live claim the mediator is refused no-claim', () => {
  const root = lockWorld();
  lockRun(root, { claims: {} });
  const d = handTo(root, MEDIATOR_TYPE, MEDIATE_BRIEF('a'));
  assert.deepEqual([d.decision, d.why], ['refuse', 'no-claim']);
});

test('overlap AC-3 lock: the typed session of a conducted run is refused conducted', () => {
  const root = lockWorld();
  const d = handTo(root, MEDIATOR_TYPE, MEDIATE_BRIEF('a'), lkRun(2));
  assert.deepEqual([d.decision, d.why], ['refuse', 'conducted']);
});

test('overlap AC-3 lock: no brief is refused no-brief', () => {
  const root = lockWorld();
  const d = handTo(root, MEDIATOR_TYPE, 'map the overlaps');
  assert.deepEqual([d.decision, d.why], ['refuse', 'no-brief']);
});

test('overlap AC-3 lock: the mediator under the other pack\'s name is refused not-a-role', () => {
  const root = lockWorld();
  const d = handTo(root, 'devkit-core:overlap-mediator', MEDIATE_BRIEF('a'));
  assert.deepEqual([d.decision, d.why], ['refuse', 'not-a-role']);
  assert.deepEqual(inflightOf(root), {});
});

test('overlap AC-1 lock: the mediator\'s stop with a\'s brief and no stage file is allowed, so a failed mediator blocks nothing', () => {
  const root = lockWorld();
  const transcript = tickTranscript(root);
  const agentFile = join(lkSandbox(), 'agent-0001.jsonl');
  writeFileSync(agentFile, `${lkStored({ type: 'user', isSidechain: true, agentId: 'agent-0001', message: { role: 'user', content: MEDIATE_BRIEF('a') } })}\n${lkAssistant()}\n`);
  const stop = lkBase(root, transcript, { hook_event_name: 'SubagentStop', stop_hook_active: false, agent_id: 'agent-0001', agent_type: MEDIATOR_TYPE, agent_transcript_path: agentFile, last_assistant_message: 'no outcome line here', background_tasks: [], session_crons: [] });
  withTmp(() => {
    const d = roadmapSubagentStopDecision(stop, lkOpts());
    assert.deepEqual([d.decision, d.why, d.change], ['allow', 'no-stage-file', 'a']);
  });
});

// ---------------------------------------------------------------- the approval stays the owner's (AC-6)

test('overlap AC-6 guard: a subagent of the mediator type may not write a plan approval or a request answer', () => {
  const root = lkProject(['[ ] a'], { a: { have: UP_TO_READINESS } });
  const transcript = lkRun(2);
  for (const file of ['openspec/changes/a/approval.md', 'openspec/changes/a/requests/1-approval.answer.md']) {
    const r = lkHook('edit', { ...lkEdit(root, file, transcript), agent_type: MEDIATOR_TYPE, agent_id: 'agent-0001' });
    assert.equal(r.code, 2, `${file}: ${r.err}`);
  }
});

const TICK_TEXT = () => sectionOf(sectionOf(skillMd(), '## Roadmap', '\n## Status'), '### A tick', '### What stays');
const SHIP_SKILL = () => readFileSync(join(HERE, '..', 'skills', 'ship-change', 'SKILL.md'), 'utf8');
const ROLES = () => readFileSync(join(HERE, '..', '..', '..', 'docs', 'roles.md'), 'utf8');

test('overlap AC-6 text: the tick part names the overlap check, the mediator, haiku and that nothing is taken from its reply', () => {
  const tick = TICK_TEXT();
  for (const part of ['overlaps --change <id>', 'overlap-record --change <id> --group <key> --file', 'devkit-openspec:overlap-mediator', 'haiku', "Never take an order, an approval, a retro answer or a request answer from the mediator's reply"]) assert.ok(tick.includes(part), part);
});

test('overlap AC-6 text: the stop-plan-approval row says the item and that the order is never taken from the overlap map', () => {
  const row = SHIP_SKILL().split('\n').find((l) => l.startsWith('| `stop-plan-approval`'));
  assert.ok(row, 'the row exists');
  assert.ok(row.includes('<first shared path or item>'));
  assert.ok(row.includes("The order is never taken from the run's overlap map."));
  assert.ok(!row.includes('<first shared path>'), 'the old placeholder is gone');
});

test('overlap AC-7 text: docs/roles.md has the overlap-mediator section with the five lines, and PACKS has no overlap-mediator key', () => {
  const section = sectionOf(ROLES(), '## overlap-mediator', '\n## ').split('\n');
  for (const lead of ['- Does:', '- Delivers:', '- Never:', '- Stages:', '- Played today by:']) assert.ok(section.some((l) => l.startsWith(lead)), lead);
  assert.ok(section.some((l) => l.startsWith('- Played today by:') && l.includes('`devkit-openspec:overlap-mediator`')));
  assert.ok(section.some((l) => l.startsWith('- Stages: none')));
  assert.ok(section.some((l) => l.startsWith('- Delivers:') && l.includes("the driver's session that started it (a tick's or an item's)")), 'Delivers names both driver sessions');
  assert.ok(section.some((l) => l.startsWith("- Stages: none: a driver's session (a tick's or an item's)")), 'Stages names both driver sessions');
  assert.ok(ROLES().indexOf('## requirements-triage') < ROLES().indexOf('## overlap-mediator'), 'after requirements-triage');
  assert.equal(Object.hasOwn(PACKS, 'overlap-mediator'), false);
});

test('overlap AC-6 record-delegated: the words of a delegated gate are the same with and without a recorded overlap entry', () => {
  const root = upChange({ roadmap: ['[ ] a', '[ ] b'], files: { 'openspec/standing-answers.md': '## Delegations\n- approval: delegated to Kaue: "approve plans"\n' }, run: { task: TICK_TASK, queue: ['a', 'b'], places: 1, claims: { a: claim() } } });
  const draft = join(tmpFolder('devkit-overlap-draft-'), 'draft.md');
  writeFileSync(draft, '# Request: plan\n\n## Question\n- Approve?\n\n## Summary\nOne line.\n\n## Recommendation\nYes.\n');
  assert.equal(cmd(root, ['request', '--change', 'a', '--gate', 'approval', '--file', draft, ...FLAGS]).code, 0);
  const without = cmd(root, ['record-delegated', '--change', 'a', '--gate', 'approval', ...FLAGS]);
  assert.equal(without.code, 0, without.stdout);
  writeOverlaps(root, { 'a+b': entry({ map: 'b first' }) });
  const withEntry = cmd(root, ['record-delegated', '--change', 'a', '--gate', 'approval', ...FLAGS]);
  assert.equal(withEntry.stdout, without.stdout);
  assert.equal(jsonOf(withEntry.stdout).words, 'delegated to Kaue in openspec/standing-answers.md:2: "approve plans"');
});

test('overlap AC-4 overlaps: a member whose pull request merged, at its retro, leaves; a member still before its close stays', () => {
  const t = pm();
  const at = (f) => join(t.root, 'openspec', 'changes', 'feat', f);
  const staged = (stage, body) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=none -->\n${body}`;
  put(t.root, { // `feat`: every stage passed and its pull request merged, so its next stage is the retro
    'openspec/changes/feat/requirements.md': staged('requirements', '# Requirements\n'),
    'openspec/changes/feat/proposal.md': staged('proposal', readFileSync(at('proposal.md'), 'utf8')),
    'openspec/changes/feat/specs/s/spec.md': staged('specs', '# Spec\n'),
    'openspec/changes/feat/tasks.md': staged('tasks', `${readFileSync(at('tasks.md'), 'utf8')}\n- [x] 3.1 edit \`${FN}\`\n`),
    'openspec/changes/feat/review.md': staged('review', 'Consensus: PASS (round 1/2)\n\n# Review\n'),
    'openspec/changes/feat/evidence.md': staged('evidence', 'Commit: none\n\n# Evidence\n'),
    'openspec/changes/other/tasks.md': tasksWith(FN),
    'openspec/changes/third/tasks.md': tasksWith(FN),
  });
  commitAll(t.root, 'a merged change and two others');
  const file = runFilePath(t.root);
  mkdirSync(dirname(file), { recursive: true });
  const stale = { members: ['feat', 'other', 'third'], fingerprints: { feat: FP('a'), other: FP('b'), third: FP('c') }, map: 'old map', at: null };
  writeFileSync(file, JSON.stringify({ ...emptyRun(), queue: ['feat', 'other', 'third'], places: 1 }));
  writeOverlaps(t.root, { 'feat+other+third': stale });
  const r = cmd(t.root, ['overlaps', '--change', 'other', ...FLAGS], { env: { ...cleanEnvLoop, ...t.env }, gh: undefined });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const out = jsonOf(r.stdout);
  assert.deepEqual(out.removed, [], 'the group other+third has no entry and holds two of its members, so the entry is its prior');
  assert.deepEqual(out.groups.map((g) => [g.key, g.members, g.why, g.prior]), [['other+third', ['other', 'third'], 'moved', 'old map']]);
  assert.deepEqual(Object.keys(JSON.parse(overlapsFileOf(t.root)).overlaps), ['feat+other+third']);
});

// ---------------------------------------------------------------- a superseded entry, kept until its group's map is recorded (F2)

test('overlap AC-4 overlaps: a member joins, its mediator fails, and the next check still gives the old entry as prior', () => {
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN), c: tasksWith('docs/c.md') });
  assert.equal(recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  put(root, { 'openspec/changes/c/tasks.md': tasksWith(FN) });
  const joined = overlapsOf(root, 'a');
  assert.deepEqual(joined.removed, []);
  const [group] = joined.groups;
  assert.deepEqual([group.key, group.mediate, group.why, group.moved, group.prior], ['a+b+c', true, 'moved', ['c'], MAP.trim()]);
  const before = overlapsFileOf(root);
  const failed = recordOf(root, 'a', 'a+b+c', scratch('Outcome: failure — unreadable\n'));
  assert.equal(failed.code, 3, failed.stdout);
  assert.equal(overlapsFileOf(root), before, 'the overlaps file is byte-equal');
  const next = overlapsOf(root, 'a');
  assert.deepEqual([next.removed, next.groups[0].why, next.groups[0].prior], [[], 'moved', MAP.trim()]);
  assert.equal(recordOf(root, 'a', 'a+b+c', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  assert.deepEqual(Object.keys(JSON.parse(overlapsFileOf(root)).overlaps), ['a+b+c']);
});

test('overlap AC-4 overlap-record: an entry two changed groups need is kept until both have their map', () => {
  const four = entry({ members: ['a', 'b', 'c', 'd'], fingerprints: { a: FP('a'), b: FP('b'), c: FP('c'), d: FP('d') }, map: 'old four' });
  const root = overlapWorld({ a: tasksWith(FN), b: tasksWith(FN), c: tasksWith(KEY), d: tasksWith(KEY) }, { overlaps: { 'a+b+c+d': four } });
  assert.equal(recordOf(root, 'a', 'a+b', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  assert.deepEqual(Object.keys(JSON.parse(overlapsFileOf(root)).overlaps).sort(), ['a+b', 'a+b+c+d']);
  const [cd] = overlapsOf(root, 'c').groups;
  assert.deepEqual([cd.key, cd.why, cd.prior], ['c+d', 'moved', 'old four']);
  assert.equal(recordOf(root, 'c', 'c+d', scratch(`${MAP}Outcome: mediated\n`)).code, 0);
  assert.deepEqual(Object.keys(JSON.parse(overlapsFileOf(root)).overlaps).sort(), ['a+b', 'c+d']);
});

// ---------------------------------------------------------------- one writer (H-6)

const bodyIn = (source, name) => {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} is defined`);
  const end = source.indexOf('\n}\n', start);
  return { start, end, text: source.slice(start, end) };
};

test('overlap AC-4 one writer: run-file.mjs locks the overlaps file with withLockFile and no lock of its own, and only overlapState, overlapsCmd and overlapRecordCmd read or write it', () => {
  const runFileSource = readFileSync(join(HERE, 'run-file.mjs'), 'utf8');
  const writer = bodyIn(runFileSource, 'updateOverlaps').text;
  assert.match(writer, /withLockFile\(/);
  assert.doesNotMatch(writer, /openSync\(|'wx'/);
  const allowed = ['overlapState', 'overlapsCmd', 'overlapRecordCmd'].map((name) => bodyIn(LOOP_SOURCE, name));
  const uses = [...LOOP_SOURCE.matchAll(/\b(?:readOverlaps|updateOverlaps)\(/g)].map((m) => m.index);
  assert.ok(uses.length >= 3, 'the three functions use the exports');
  for (const at of uses) assert.ok(allowed.some((f) => at > f.start && at < f.end), `a use at offset ${at} lies inside one of the three functions`);
  for (const name of ['overlapsCmd', 'overlapRecordCmd']) assert.doesNotMatch(bodyIn(LOOP_SOURCE, name).text, /updateRun\(/, name);
  const naming = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const path = join(dir, e.name);
      if (e.isDirectory()) walk(path);
      else if (e.name.endsWith('.mjs') && !e.name.endsWith('.test.mjs') && readFileSync(path, 'utf8').includes('roadmap-overlaps')) naming.push(e.name);
    }
  };
  walk(join(HERE, '..', '..'));
  assert.deepEqual(naming, ['run-file.mjs'], 'no other non-test .mjs file of the packs names the overlaps file');
});
