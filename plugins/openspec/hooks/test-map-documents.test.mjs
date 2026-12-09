// node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs
// test-map-documents: every document under docs/ that a test reads is an exact key of `files` in scripts/test-map.json listing a suite test, or an entry of EXCLUDED with its reason.
// Invariant: no document a test reads is left without a key or a reason, so an edit of one selects the tests that read it and never no test; and no EXCLUDED entry is stale (it gained a key, is read by no test, or is read by a fast test).
// Layer: the data of scripts/test-map.json (its `files` and `slow` keys), read against the test files and the documents on disk. Suite: this file, in a process of its own.
// Rules it leans on: S6 of scripts/test-suite.mjs sends a Markdown file outside plugins/ that no key covers to no test; the test-map-hub-links rule (pinned by test-suite.test.mjs) keeps slow tests out of a document key,
// so a document that only slow tests read has no key and is listed in EXCLUDED with its reason.
// Limits: a read is found when a *.test.mjs file under plugins/ or scripts/ holds the document's path as one literal `docs/...md` string, or in the argument form `'docs', 'sub', 'name.md'`, and the document exists on disk.
// A read built at run time (a folder listing, a name prefix, a path held in a variable) is out of reach.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { readTestMap, suiteFiles } from '../../../scripts/test-suite.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const THIS_FILE = 'plugins/openspec/hooks/test-map-documents.test.mjs';
const NO_KEY = 'no exact key of files';
const EMPTY_LIST = 'an empty list selects no test';
const STALE_KEYED = 'has a key of files';
const STALE_UNREAD = 'is read by no test';
const STALE_FAST = 'is read by a fast test: ';

// The documents only slow tests read: no key (a document key lists no slow test), each with its reason.
const EXCLUDED = {
  'docs/adr/0011-the-change-coordinator-is-the-owners-session.md': 'read only by slow tests: change-loop-compozy, roadmap-loop-followups',
  'docs/adr/0012-the-reviews-check-follows-the-change-script.md': 'read only by slow tests: project-loop-documents',
  'docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md': 'read only by slow tests: roadmap-loop-followups',
  'docs/adr/0014-each-roadmap-change-runs-in-a-session-of-its-own.md': 'read only by slow tests: change-loop-remote-state-locate, stage-models-spend',
  'docs/adr/0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md': 'read only by slow tests: project-loop-documents',
  'docs/adr/0016-stage-roles-write-their-own-files.md': 'read only by slow tests: change-loop-compozy',
  'docs/adr/0019-the-delivery-loop-tags-the-release-it-merged.md': 'read only by slow tests: release-tags',
  'docs/adr/0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md': 'read only by slow tests: deliver-check-archive-summary',
  'docs/compozy-kit.md': 'read only by slow tests: change-loop-declared-ends',
  'docs/coordination-design.md': 'read only by slow tests: change-loop-compozy, change-loop-declared-ends, change-loop-remote-state-budget, delivery-models-archive, project-loop-documents, roadmap-loop-followups, stage-models-spend',
};

// The documents the check reported on main before any map edit (measured at 110482ee; a test never reads git history).
const REPORTED_AT_BASE = [
  'docs/adr/0011-the-change-coordinator-is-the-owners-session.md',
  'docs/adr/0012-the-reviews-check-follows-the-change-script.md',
  'docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md',
  'docs/adr/0014-each-roadmap-change-runs-in-a-session-of-its-own.md',
  'docs/adr/0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md',
  'docs/adr/0016-stage-roles-write-their-own-files.md',
  'docs/adr/0019-the-delivery-loop-tags-the-release-it-merged.md',
  'docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md',
  'docs/adr/0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md',
  'docs/adr/0046-train-head-gate.md',
  'docs/compozy-kit.md',
  'docs/coordination-design.md',
];

const ARGUMENT_FORM = /(['"])docs\1\s*,\s*(?:(['"])[^'"\n]+\2\s*,\s*)*(['"])[^'"\n]+\.md\3/g;
const QUOTED = /(['"])([^'"\n]+)\1/g;

// Every file under <root>/<folder> (no node_modules) whose name passes keep, relative to root with `/`, sorted.
function filesUnder(root, folder, keep) {
  const found = [];
  const visit = (current) => {
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return;
      throw error;
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules') continue;
      const path = join(current, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (keep(entry.name)) found.push(relative(root, path).split(sep).join('/'));
    }
  };
  visit(join(root, folder));
  return found.sort();
}

// Map from each document under <root>/docs that a *.test.mjs file under <root>/plugins or <root>/scripts reads to its sorted readers.
function documentReads(root) {
  const documents = filesUnder(root, 'docs', (name) => name.endsWith('.md'));
  const reads = new Map();
  if (documents.length === 0) return reads;
  const known = new Set(documents);
  const tests = [...filesUnder(root, 'plugins', (name) => name.endsWith('.test.mjs')), ...filesUnder(root, 'scripts', (name) => name.endsWith('.test.mjs'))]
    .filter((path) => path !== THIS_FILE);
  for (const reader of tests) {
    const text = readFileSync(join(root, reader), 'utf8');
    const named = new Set(documents.filter((document) => text.includes(document)));
    for (const hit of text.matchAll(ARGUMENT_FORM)) {
      const path = [...hit[0].matchAll(QUOTED)].map((part) => part[2]).join('/');
      if (known.has(path)) named.add(path);
    }
    for (const document of named) reads.set(document, [...(reads.get(document) ?? []), reader].sort());
  }
  return reads;
}

// `{ unkeyed, stale }`, each a list of `{ path, why }` sorted by path.
function documentKeyProblems({ reads, map, excluded, suite }) {
  const files = map.files ?? {};
  const slow = new Set(map.slow ?? []);
  const suiteSet = new Set(suite);
  const unkeyed = [];
  for (const path of [...reads.keys()].sort()) {
    if (Object.hasOwn(excluded, path)) continue;
    if (!Object.hasOwn(files, path)) unkeyed.push({ path, why: NO_KEY });
    else if (!Array.isArray(files[path]) || files[path].length === 0) unkeyed.push({ path, why: EMPTY_LIST });
  }
  const stale = [];
  for (const path of Object.keys(excluded).sort()) {
    const readers = reads.get(path) ?? [];
    const fast = readers.filter((reader) => suiteSet.has(reader) && !slow.has(reader));
    if (Object.hasOwn(files, path)) stale.push({ path, why: STALE_KEYED });
    else if (readers.length === 0) stale.push({ path, why: STALE_UNREAD });
    else if (fast.length > 0) stale.push({ path, why: `${STALE_FAST}${fast.join(', ')}` });
  }
  return { unkeyed, stale };
}

// A synthetic root: `docs` and `tests` map a relative path to its text.
function makeRoot({ docs = {}, tests = {} }) {
  const root = tmpFolder('devkit-test-map-documents-');
  for (const [path, text] of Object.entries({ ...docs, ...tests })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const READER = 'plugins/openspec/hooks/x-reader.test.mjs';
const OUTSIDE_SUITE = 'scripts/x.test.mjs';
const A = 'docs/x-a.md';
const B = 'docs/sub/x-b.md';

test('test-map-document-keys AC-2 T-1 a read document with no key is reported, and passes once it has an exact key', () => {
  const root = makeRoot({ docs: { [A]: '# a\n' }, tests: { [READER]: `readFileSync('${A}');\n` } });
  const reads = documentReads(root);
  assert.deepEqual(reads.get(A), [READER], 'the document is read');
  const input = { reads, map: { files: {}, slow: [] }, excluded: {}, suite: [READER] };
  assert.deepEqual(documentKeyProblems(input), { unkeyed: [{ path: A, why: NO_KEY }], stale: [] });
  input.map.files[A] = [READER];
  assert.deepEqual(documentKeyProblems(input), { unkeyed: [], stale: [] });
});

test('test-map-document-keys AC-2 T-2 a read document whose key has an empty list is reported as an empty list', () => {
  const root = makeRoot({ docs: { [A]: '# a\n' }, tests: { [READER]: `readFileSync('${A}');\n` } });
  const reads = documentReads(root);
  assert.ok(reads.has(A), 'the document is read');
  const result = documentKeyProblems({ reads, map: { files: { [A]: [] }, slow: [] }, excluded: {}, suite: [READER] });
  assert.deepEqual(result, { unkeyed: [{ path: A, why: EMPTY_LIST }], stale: [] });
});

test('test-map-document-keys AC-2 T-3 a read document covered only by a folder key is reported as no key', () => {
  const root = makeRoot({ docs: { [A]: '# a\n' }, tests: { [READER]: `readFileSync('${A}');\n` } });
  const reads = documentReads(root);
  assert.ok(reads.has(A), 'the document is read');
  const result = documentKeyProblems({ reads, map: { files: { 'docs/': [READER] }, slow: [] }, excluded: {}, suite: [READER] });
  assert.deepEqual(result, { unkeyed: [{ path: A, why: NO_KEY }], stale: [] });
});

test('test-map-document-keys AC-2 T-4 an unkeyed read document listed in excluded and read only by a slow test is neither unkeyed nor stale', () => {
  const root = makeRoot({ docs: { [A]: '# a\n' }, tests: { [READER]: `readFileSync('${A}');\n` } });
  const reads = documentReads(root);
  assert.deepEqual(reads.get(A), [READER], 'the document is among the reads');
  const result = documentKeyProblems({ reads, map: { files: {}, slow: [READER] }, excluded: { [A]: 'read only by slow tests' }, suite: [READER] });
  assert.deepEqual(result, { unkeyed: [], stale: [] });
});

test('test-map-document-keys AC-4 T-5 an excluded entry that has an exact key is stale as keyed, and is not unkeyed', () => {
  const root = makeRoot({ docs: { [A]: '# a\n' }, tests: { [READER]: `readFileSync('${A}');\n` } });
  const reads = documentReads(root);
  const result = documentKeyProblems({ reads, map: { files: { [A]: [READER] }, slow: [READER] }, excluded: { [A]: 'reason' }, suite: [READER] });
  assert.deepEqual(result, { unkeyed: [], stale: [{ path: A, why: STALE_KEYED }] });
});

test('test-map-document-keys AC-4 T-6 an excluded entry that no test reads, or that names no document on disk, is stale as unread', () => {
  const root = makeRoot({ docs: { [A]: '# a\n' }, tests: { [READER]: '// reads nothing\n' } });
  const reads = documentReads(root);
  const missing = 'docs/x-missing.md';
  const result = documentKeyProblems({ reads, map: { files: {}, slow: [] }, excluded: { [A]: 'reason', [missing]: 'reason' }, suite: [READER] });
  assert.deepEqual(result, { unkeyed: [], stale: [{ path: A, why: STALE_UNREAD }, { path: missing, why: STALE_UNREAD }] });
});

test('test-map-document-keys AC-4 T-7 an excluded entry read by a fast suite test is stale, and one read only outside the suite is not', () => {
  const root = makeRoot({ docs: { [A]: '# a\n' }, tests: { [READER]: `readFileSync('${A}');\n` } });
  const reads = documentReads(root);
  const input = { reads, map: { files: {}, slow: [] }, excluded: { [A]: 'reason' }, suite: [READER] };
  assert.deepEqual(documentKeyProblems(input), { unkeyed: [], stale: [{ path: A, why: `${STALE_FAST}${READER}` }] });
  const outside = makeRoot({ docs: { [A]: '# a\n' }, tests: { [OUTSIDE_SUITE]: `readFileSync('${A}');\n` } });
  const outsideReads = documentReads(outside);
  assert.deepEqual(outsideReads.get(A), [OUTSIDE_SUITE], 'the document is read from outside the suite folders');
  assert.deepEqual(documentKeyProblems({ ...input, reads: outsideReads }), { unkeyed: [], stale: [] });
});

test('test-map-document-keys AC-2 T-8 documentReads finds the literal form and the argument form, with and without a sub folder, in both quote styles', () => {
  const root = makeRoot({
    docs: { [A]: '# a\n', [B]: '# b\n', 'docs/x-c.md': '# c\n', 'docs/sub/x-d.md': '# d\n', 'docs/x-e.md': '# e\n' },
    tests: {
      [READER]: [
        `readFileSync('${A}');`,
        `readFileSync(join(ROOT, 'docs', 'sub', 'x-b.md'));`,
        `readFileSync(join(ROOT, "docs", "x-c.md"));`,
        `readFileSync(join(ROOT, "docs", "sub", "x-d.md"));`,
        `readFileSync(join(ROOT, 'docs', 'x-e.md'));`,
        '',
      ].join('\n'),
    },
  });
  const reads = documentReads(root);
  assert.deepEqual([...reads.keys()].sort(), [B, 'docs/sub/x-d.md', A, 'docs/x-c.md', 'docs/x-e.md']);
  for (const readers of reads.values()) assert.deepEqual(readers, [READER]);
});

test('test-map-document-keys AC-2 T-9 documentReads finds no read of a path off disk, of a run-time path, in node_modules or in this test file', () => {
  const root = makeRoot({
    docs: { [A]: '# a\n' },
    tests: {
      [READER]: [
        `writeFileSync('docs/x-gone.md', 'x');`,
        `writeFileSync(join(tmp, 'docs', 'sub', 'x-gone.md'), 'x');`,
        `readFileSync(join('docs', name));`,
        '',
      ].join('\n'),
      'plugins/openspec/node_modules/dep/dep.test.mjs': `readFileSync('${A}');\n`,
      [THIS_FILE]: `readFileSync('${A}');\n`,
    },
  });
  assert.deepEqual([...documentReads(root).entries()], []);
  assert.deepEqual([...documentReads(join(root, 'nowhere')).entries()], [], 'a root with no docs/ folder gives an empty map');
});

test('test-map-document-keys AC-1 AC-4 AC-5 T-10 every document a test reads in the repository is keyed or excluded, and no exclusion is stale', () => {
  const read = readTestMap(REPO_ROOT);
  assert.ok(read.map, `scripts/test-map.json: ${read.error}`);
  const map = read.map;
  const suite = suiteFiles(REPO_ROOT);
  const reads = documentReads(REPO_ROOT);
  const { unkeyed, stale } = documentKeyProblems({ reads, map, excluded: EXCLUDED, suite });
  const describe = (list) => list.map(({ path, why }) => `${path} (${why})`).join('; ');
  assert.deepEqual(
    { unkeyed, stale }, { unkeyed: [], stale: [] },
    `unkeyed: ${describe(unkeyed)}; stale: ${describe(stale)}: add an exact key to scripts/test-map.json listing the fast tests that read the document, else an EXCLUDED entry with its reason in ${THIS_FILE}`,
  );
  assert.equal(REPORTED_AT_BASE.length, 12);
  for (const path of REPORTED_AT_BASE) {
    assert.ok(reads.has(path), `${path} is read by a test`);
    assert.ok(Object.hasOwn(map.files, path) || Object.hasOwn(EXCLUDED, path), `${path} is an exact key or an EXCLUDED entry`);
  }
  const trainHeadGate = 'plugins/openspec/hooks/train-head-gate.test.mjs';
  for (const path of ['docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md', 'docs/adr/0046-train-head-gate.md']) {
    assert.deepEqual(map.files[path], [trainHeadGate], `${path} lists its one fast reader`);
    assert.ok(reads.get(path)?.includes(trainHeadGate), `${trainHeadGate} reads ${path}`);
  }
  assert.deepEqual(Object.keys(EXCLUDED).sort(), REPORTED_AT_BASE.filter((path) => !path.includes('0022-') && !path.includes('0046-')).sort());
  for (const [path, reason] of Object.entries(EXCLUDED)) {
    assert.ok(typeof reason === 'string' && reason.length > 0, `${path} has a reason`);
  }
  assert.ok(reads.has('docs/coordination-design.md'), 'the argument form is found on the real tree');
});
