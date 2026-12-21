// node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs
// test-map-documents: every document under docs/ that a test reads is an exact key of `files` in scripts/test-map.json listing a suite test, or an entry of EXCLUDED with its reason.
// Invariant: no document a test reads is left without a key or a reason, so an edit of one selects the tests that read it and never no test; and no EXCLUDED entry is stale (it gained a key, is read by no test, or is read by a fast test).
// Invariant: every suite test that reads the `ship-change` skill, directly or through an exported helper of a module under plugins/ or scripts/, is listed in that skill's key, or excluded here with its reason, and no exclusion is stale.
// Invariant: every test that scripts/test-map.json lists under openspec/config.yaml or openspec/roadmap.md is in the devkit.delivery.live command, and the 9 files that command ran before delivery-live-config-readers stay in it.
// Layer: the data of scripts/test-map.json (its `files` and `slow` keys), read against the test files and the documents on disk, and the `devkit.delivery.live` command of openspec/config.yaml. Suite: this file, in a process of its own.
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
import { readLiveSetting } from './guard.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const THIS_FILE = 'plugins/openspec/hooks/test-map-documents.test.mjs';
const NO_KEY = 'no exact key of files';
const EMPTY_LIST = 'an empty list selects no test';
const STALE_KEYED = 'has a key of files';
const STALE_UNREAD = 'is read by no test';
const STALE_FAST = 'is read by a fast test: ';
const SHIP = 'plugins/openspec/skills/ship-change/SKILL.md';

// The suite tests that name the skill's path and read no text of it: no entry in the key, each with its reason.
const EXCLUDED_READERS = {
  'plugins/openspec/hooks/test-suite.test.mjs': 'names the path only as a key of its ROADMAP_NAMED_FILES fixture and reads no text of the skill',
};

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
};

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

const escaped = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const callForm = (name) => new RegExp(`(?<![A-Za-z0-9_$])${escaped(name)}\\s*\\(`);
const STATEMENT_START = /^(?=(?:export|import|const|let|var|function|async|class) )/m;
const EXPORTED_HELPER = /^export +(?:(?:async +)?function(?: *\* *| +)([A-Za-z_$][\w$]*)|(?:const|let) +([A-Za-z_$][\w$]*) *=)/;

// The forms a text reads <skill> (a path ending skills/<name>/SKILL.md) in: the path skills/<name>/SKILL.md, the parts
// '<name>', 'SKILL.md', and a call whose only argument is '<name>'.
function skillForms(skill) {
  const name = escaped(skill.split('/').at(-2));
  return [
    new RegExp(`skills/${name}/SKILL\\.md(?![A-Za-z0-9._-])`),
    new RegExp(`(['"])${name}\\1\\s*,\\s*(['"])SKILL\\.md\\2`),
    new RegExp(`[A-Za-z_$][\\w$]*\\(\\s*(['"])${name}\\1\\s*\\)`),
  ];
}

// The exported helpers that read <skill>, as sorted `<module>#<name>`. A module is a .mjs file under <root>/plugins or <root>/scripts
// that is no test; a statement of it runs from a line that starts a declaration to the next one. Invariant: an exported function or
// constant whose statement holds a read form of the skill, or a call of a helper already found, is found, so a new one needs no edit here.
// Out of reach: a read built at run time (a path a helper builds from a name or a root it is given), a helper that reads the skill
// through an unexported function of its module, a re-export (`export { x } from`), and an exported constant that holds the skill's
// text or path. Also out of reach: a local `export { name }` list, `export default`, a path held in an unexported constant, and a
// caller through an import alias. A test calling its own function of a found helper's name counts as a reader, which only over-selects.
function skillHelpers(root, skill) {
  const isModule = (name) => name.endsWith('.mjs') && !name.endsWith('.test.mjs');
  let others = ['plugins', 'scripts']
    .flatMap((folder) => filesUnder(root, folder, isModule))
    .flatMap((module) => readFileSync(join(root, module), 'utf8').split(STATEMENT_START).flatMap((text) => {
      const match = text.match(EXPORTED_HELPER);
      return match ? [{ module, name: match[1] ?? match[2], text }] : [];
    }));
  const found = [];
  let forms = skillForms(skill);
  while (forms.length > 0) {
    const reading = others.filter((helper) => forms.some((form) => form.test(helper.text)));
    found.push(...reading);
    others = others.filter((helper) => !reading.includes(helper));
    forms = reading.map((helper) => callForm(helper.name));
  }
  return found.map((helper) => `${helper.module}#${helper.name}`).sort();
}

// The suite tests, other than this file, whose text reads <skill>, sorted. A read is one of skillForms, or a call of a helper
// that skillHelpers finds.
function skillReaders(root, skill, tests) {
  const names = new Set(skillHelpers(root, skill).map((helper) => helper.split('#').at(-1)));
  const forms = [...skillForms(skill), ...[...names].map(callForm)];
  return tests
    .filter((test) => test !== THIS_FILE)
    .filter((test) => {
      const text = readFileSync(join(root, test), 'utf8');
      return forms.some((form) => form.test(text));
    })
    .sort();
}

// What is wrong between the readers of a skill, the list of its key and the excluded entries, sorted. The list may hold more than the readers.
function skillKeyProblems({ readers, list = [], excluded }) {
  const problems = readers
    .filter((reader) => !list.includes(reader) && !Object.hasOwn(excluded, reader))
    .map((reader) => `${reader} reads the skill and the key leaves it out`);
  for (const entry of Object.keys(excluded)) {
    if (list.includes(entry)) problems.push(`${entry} is excluded and listed`);
    if (!readers.includes(entry)) problems.push(`${entry} is excluded and reads nothing`);
  }
  return problems.sort();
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
  for (const [path, reason] of Object.entries(EXCLUDED)) {
    assert.ok(typeof reason === 'string' && reason.length > 0, `${path} has a reason`);
  }
  assert.ok(reads.has('docs/coordination-design.md'), 'the argument form is found on the real tree');
});

test('specs-strict-map-every-spec AC-4 skillReaders and skillKeyProblems: each read form of a skill is found, a near name is not, and a reader the key leaves out is named', () => {
  const skill = 'plugins/p/skills/sk/SKILL.md';
  const hook = (name) => `plugins/openspec/hooks/${name}.test.mjs`;
  const found = {
    [hook('r1-path')]: "readFileSync('plugins/p/skills/sk/SKILL.md');\n",
    [hook('r2-url')]: "readFileSync(new URL('../skills/sk/SKILL.md', import.meta.url));\n",
    [hook('r3-parts')]: "join(ROOT, 'skills', 'sk', 'SKILL.md');\n",
    [hook('r4-double')]: 'join(ROOT, "skills", "sk", "SKILL.md");\n',
    [hook('r5-helper')]: "skill('sk');\n",
    [hook('r6-spaced')]: 'skillText( "sk" );\n',
  };
  const near = {
    [hook('n1-orig')]: "readFileSync('skills/sk/SKILL.md.orig');\n",
    [hook('n2-prefix')]: "readFileSync('skills/my-sk/SKILL.md');\n",
    [hook('n3-suffix')]: "join(ROOT, 'sk-two', 'SKILL.md');\n",
    [hook('n4-two-args')]: "skill('sk', 'x');\n",
    [hook('n5-lone')]: "const name = 'sk';\n",
    [hook('n6-mixed')]: `join(ROOT, 'sk", 'SKILL.md');\n`,
    [THIS_FILE]: "readFileSync('plugins/p/skills/sk/SKILL.md');\n",
  };
  const root = makeRoot({ tests: { ...found, ...near } });
  assert.deepEqual(skillReaders(root, skill, [...Object.keys(near), ...Object.keys(found)]), Object.keys(found).sort());
  assert.deepEqual(skillReaders(root, skill, []), [], 'no test, no reader');

  // An exported helper shipSkill() of a module reads the ship-change skill and no other.
  const ship = 'plugins/p/skills/ship-change/SKILL.md';
  const shipCall = { [hook('s1-ship-call')]: 'const md = shipSkill();\n' };
  const shipNear = {
    [hook('s2-import-only')]: "import { shipSkill } from './helpers.mjs';\n",
    [hook('s3-suffix')]: 'shipSkillX();\n',
    [hook('s4-prefix')]: 'myshipSkill();\n',
  };
  const shipModule = {
    'plugins/openspec/hooks/x-helpers.mjs': "export const shipSkill = () => readFileSync(join(ROOT, 'skills', 'ship-change', 'SKILL.md'), 'utf8');\n",
  };
  const shipRoot = makeRoot({ tests: { ...shipCall, ...shipNear, ...shipModule } });
  assert.deepEqual(skillReaders(shipRoot, ship, [...Object.keys(shipNear), ...Object.keys(shipCall)]), Object.keys(shipCall));
  assert.deepEqual(skillReaders(shipRoot, skill, Object.keys(shipCall)), [], 'shipSkill() reads no other skill');

  const [a, b, c, z] = ['a', 'b', 'c', 'z'].map(hook);
  assert.deepEqual(skillKeyProblems({ readers: [a, b], list: [a], excluded: {} }), [`${b} reads the skill and the key leaves it out`]);
  assert.deepEqual(skillKeyProblems({ readers: [a, b], list: [a, b, c], excluded: {} }), [], 'a list may hold more than the readers');
  assert.deepEqual(skillKeyProblems({ readers: [a, b], list: [a], excluded: { [b]: 'reason' } }), []);
  assert.deepEqual(skillKeyProblems({ readers: [a, b], list: [a, b], excluded: { [b]: 'reason' } }), [`${b} is excluded and listed`]);
  assert.deepEqual(skillKeyProblems({ readers: [a], list: [a], excluded: { [z]: 'reason' } }), [`${z} is excluded and reads nothing`]);
});

test('specs-strict-map-every-spec AC-4 the ship-change skill key lists guard.test.mjs and every suite test that reads the skill, but the excluded ones', () => {
  const read = readTestMap(REPO_ROOT);
  assert.ok(read.map, `scripts/test-map.json: ${read.error}`);
  const list = read.map.files[SHIP];
  const readers = skillReaders(REPO_ROOT, SHIP, suiteFiles(REPO_ROOT));
  const problems = skillKeyProblems({ readers, list, excluded: EXCLUDED_READERS });
  assert.deepEqual(
    problems, [],
    `${problems.join('; ')}: list each reader under files["${SHIP}"] of scripts/test-map.json, else an EXCLUDED_READERS entry with its reason in ${THIS_FILE}`,
  );
  const hook = (name) => `plugins/openspec/hooks/${name}.test.mjs`;
  assert.ok(readers.includes(hook('guard')), 'the parts form is found on the real tree');
  assert.ok(readers.includes(hook('train-head-gate')), 'the path form is found on the real tree');
  assert.ok(readers.includes(hook('release-tags')), 'the helper call form is found on the real tree');
  assert.ok(readers.includes(hook('deliver-check-archive-review-fix')), 'the shipSkill( form is found on the real tree');
  assert.ok(list.includes(hook('guard')), 'the key lists guard.test.mjs');
  for (const [path, reason] of Object.entries(EXCLUDED_READERS)) {
    assert.ok(typeof reason === 'string' && reason.length > 0, `${path} has a reason`);
  }
});

const SHIP_X = 'plugins/p/skills/ship-change/SKILL.md';
const OTHER_X = 'plugins/p/skills/other/SKILL.md';
const at = (name) => `plugins/p/hooks/${name}`;

// The modules of the synthetic root of the two helper tests: exported and unexported readers of two skills, under and outside the scanned folders.
const HELPER_MODULES = {
  [at('a-fixtures.mjs')]: [
    "import { readFileSync } from 'node:fs';",
    "export const shipSkill = () => readFileSync(join(ROOT, 'plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md'), 'utf8');",
    "export const shipRow = (step) => shipSkill().split('\\n').find((line) => line.includes(step));",
    'export function shipLines() {',
    "  return [shipRow('a')];",
    '}',
    "const hidden = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');",
    'export const viaHidden = () => hidden();',
    "export const otherSkill = () => readFileSync('skills/other/SKILL.md', 'utf8');",
    'export const near = () => myshipSkill();',
    "export let shipLet = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');",
    'export function* shipEach() {',
    "  yield readFileSync('skills/ship-change/SKILL.md', 'utf8');",
    '}',
    'export const plain = () => 1;',
    "const concealed = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');",
    '',
  ].join('\n'),
  'scripts/b.mjs': "export async function shipText() {\n  return readFileSync(new URL('../plugins/openspec/skills/ship-change/SKILL.md', import.meta.url), 'utf8');\n}\n",
  [at('c.test.mjs')]: "export const inTest = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');\n",
  'docs/d.mjs': "export const outside = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');\n",
};

test('ship-change-skill-reader-map AC-1 skillHelpers: an exported helper of a module under plugins or scripts that reads the skill, directly or through another found helper, is found, and an unexported one, a helper of another skill, a test file and a module elsewhere are not', () => {
  const root = makeRoot({ tests: HELPER_MODULES });
  assert.deepEqual(skillHelpers(root, SHIP_X), [
    `${at('a-fixtures.mjs')}#shipEach`,
    `${at('a-fixtures.mjs')}#shipLet`,
    `${at('a-fixtures.mjs')}#shipLines`,
    `${at('a-fixtures.mjs')}#shipRow`,
    `${at('a-fixtures.mjs')}#shipSkill`,
    'scripts/b.mjs#shipText',
  ]);
  assert.deepEqual(skillHelpers(root, OTHER_X), [`${at('a-fixtures.mjs')}#otherSkill`]);
  const testsOnly = makeRoot({ tests: { [at('e.test.mjs')]: "export const inTest = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');\n" } });
  assert.deepEqual(skillHelpers(testsOnly, SHIP_X), []);
});

test('ship-change-skill-reader-map AC-1 skillReaders: a test that calls a found helper, by its name or through a namespace, reads the skill, and one that only imports it, calls a near name, an unexported function or a helper of another skill does not', () => {
  const found = {
    [at('s1-row.test.mjs')]: "shipRow('a');\n",
    [at('s2-namespace.test.mjs')]: 'const lines = FIX.shipLines();\n',
    [at('s3-spaced.test.mjs')]: 'await shipText ( );\n',
  };
  const near = {
    [at('n1-import-only.test.mjs')]: "import { shipSkill, shipRow } from './a-fixtures.mjs';\n",
    [at('n2-near-name.test.mjs')]: "shipRowX('a');\nmyshipRow('a');\n",
    [at('n3-unexported.test.mjs')]: 'hidden();\nviaHidden();\n',
    [at('n4-other-skill.test.mjs')]: 'otherSkill();\n',
  };
  const root = makeRoot({ tests: { ...HELPER_MODULES, ...found, ...near } });
  const tests = [...Object.keys(near), ...Object.keys(found)];
  assert.deepEqual(skillReaders(root, SHIP_X, tests), Object.keys(found).sort());
  assert.deepEqual(skillReaders(root, OTHER_X, tests), [at('n4-other-skill.test.mjs')]);
});

test('ship-change-skill-reader-map AC-1 skillHelpers on the tree finds shipSkill of deliver-check-archive-fixtures.mjs', () => {
  const helpers = skillHelpers(REPO_ROOT, SHIP);
  assert.ok(helpers.includes('plugins/openspec/hooks/deliver-check-archive-fixtures.mjs#shipSkill'), `found: ${helpers.join(', ')}`);
  const readers = skillReaders(REPO_ROOT, SHIP, suiteFiles(REPO_ROOT));
  assert.ok(readers.includes('plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs'), 'a test that reads the skill only through the helper is a reader');
});

const LIVE_KEYS = ['openspec/config.yaml', 'openspec/roadmap.md'];

// The words of the devkit.delivery.live command: the parts split on runs of whitespace, empty parts dropped.
function liveWords(live) {
  return new Set(String(live ?? '').split(/\s+/).filter((word) => word !== ''));
}

// One string per test file that a live key of the map lists and whose exact path is not a word of the command.
function liveProblems({ map, live }) {
  const words = liveWords(live);
  const keysOf = new Map();
  for (const key of LIVE_KEYS) {
    const list = map?.files?.[key];
    if (!Array.isArray(list)) continue;
    for (const test of list) {
      if (words.has(test)) continue;
      keysOf.set(test, [...(keysOf.get(test) ?? []), key]);
    }
  }
  return [...keysOf]
    .map(([test, keys]) => `${test}: listed under ${keys.map((key) => `files["${key}"]`).join(' and ')} of scripts/test-map.json, left out of devkit.delivery.live`)
    .sort();
}

test('delivery-live-config-readers AC-1 liveProblems names each reader of the two live keys the command leaves out, once with every key that lists it, and nothing for extra or near words', () => {
  const a = 'plugins/openspec/hooks/x-a.test.mjs';
  const b = 'plugins/openspec/hooks/x-b.test.mjs';
  const c = 'plugins/openspec/hooks/x-c.test.mjs';
  const R = 'node scripts/test-suite.mjs';
  const map = { files: { 'openspec/roadmap.md': [c, b], 'openspec/config.yaml': [c, a] } };
  const tail = 'of scripts/test-map.json, left out of devkit.delivery.live';
  const forA = `${a}: listed under files["openspec/config.yaml"] ${tail}`;
  const forB = `${b}: listed under files["openspec/roadmap.md"] ${tail}`;
  const forC = `${c}: listed under files["openspec/config.yaml"] and files["openspec/roadmap.md"] ${tail}`;
  assert.deepEqual(liveProblems({ map, live: `${R} ${b} ${c}` }), [forA], 'u1: a reader of the config key only is named');
  assert.deepEqual(liveProblems({ map, live: `${R} ${a} ${c}` }), [forB], 'u2: a reader of the roadmap key only is named');
  assert.deepEqual(liveProblems({ map, live: `${R} ${a} ${b}` }), [forC], 'u3: a reader of both keys is named once with both keys');
  assert.deepEqual(liveProblems({ map, live: `${R} --concurrency=3 ${a}\t${b}   ${c} plugins/openspec/hooks/x-extra.test.mjs` }), [], 'u4: extra words and odd whitespace are no problem');
  assert.deepEqual(liveProblems({ map, live: `${R} ./${a} ${a}.orig x${a} ${b} ${c}` }), [forA], 'u5: a near word is not the reader');
  assert.deepEqual(liveProblems({ map, live: null }), [forA, forB, forC], 'u6: a null command leaves out every reader');
  assert.deepEqual(liveProblems({ map, live: '' }), [forA, forB, forC], 'u6: an empty command leaves out every reader');
  assert.deepEqual(liveProblems({ map: { files: {} }, live: R }), [], 'u7: a map with no live key lists nothing');
  assert.deepEqual(liveProblems({ map: { files: { 'openspec/config.yaml': 'x' } }, live: R }), [], 'u7: a key whose value is not an array lists nothing');
});

// The nine files devkit.delivery.live ran before delivery-live-config-readers, in the command's order.
const LIVE_KEPT = [
  'change-loop-compozy',
  'change-loop-declared-ends',
  'change-loop-remote-state-budget',
  'change-loop-remote-state-locate',
  'change-loop-post-merge',
  'delivery-models-archive',
  'project-loop-documents',
  'roadmap-loop-followups',
  'roadmap-loop-upfront-board',
].map((name) => `plugins/openspec/hooks/${name}.test.mjs`);

test('delivery-live-config-readers AC-1 every test scripts/test-map.json lists under openspec/config.yaml or openspec/roadmap.md is in devkit.delivery.live', () => {
  const read = readTestMap(REPO_ROOT);
  assert.ok(read.map, `scripts/test-map.json: ${read.error}`);
  const { map } = read;
  for (const key of LIVE_KEYS) {
    assert.ok(Array.isArray(map.files?.[key]) && map.files[key].length > 0, `files["${key}"] is a non-empty array`);
  }
  const { command, problem } = readLiveSetting(REPO_ROOT);
  assert.equal(problem, null, 'devkit.delivery.live reads without a problem');
  assert.notEqual(command, null, 'devkit.delivery.live has a command');
  const problems = liveProblems({ map, live: command });
  assert.deepEqual(problems, [], `${problems.join('; ')}: add each to devkit.delivery.live of openspec/config.yaml`);
});

test('delivery-live-config-readers AC-2 the nine files devkit.delivery.live ran before this change are still in it', () => {
  const { command } = readLiveSetting(REPO_ROOT);
  const words = liveWords(command);
  const missing = LIVE_KEPT.filter((path) => !words.has(path));
  assert.deepEqual(missing, [], `${missing.join(', ')}: devkit.delivery.live ran them before delivery-live-config-readers`);
});
