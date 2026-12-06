// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-overlaps.test.mjs
// overlap-mediator. Invariant: what a queued change's plan edits (paths, functions, requirements, tests, message keys) is read by one reader, and a sibling is
// found by any shared entry, while the run's overlap map decides nothing. Layer: the roadmap loop's overlap check, its run-file field and the tick's lock.
// Suite: roadmap-loop. Every fixture builds its project and run file in the test's temporary folder (ADR 0026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { projectWith, roadmapText, put, cmd, FLAGS, jsonOf } from './test-fixtures.mjs';
import { runFilePath, emptyRun } from './run-file.mjs';
import { editSetsOf } from './roadmap-loop.mjs';
import { MESSAGES } from './change-loop.mjs';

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
// A project with the changes `files` names, uncommitted, and a run file whose queue is `queue`.
function siblingWorld(files, queue = ['a', 'b', 'c'], extra = {}) {
  const root = projectWith(roadmapText(...queue.map((id) => `[ ] ${id}`)));
  put(root, Object.fromEntries(Object.entries(files).map(([name, text]) => [`openspec/changes/${name}`, text])));
  const file = runFilePath(root, 'default');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...emptyRun(), task: { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: '2026-11-28T15:00:00.000Z' }, queue, places: 1, ...extra }));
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
