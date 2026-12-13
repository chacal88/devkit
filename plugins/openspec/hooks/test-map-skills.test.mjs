// node scripts/test-suite.mjs plugins/openspec/hooks/test-map-skills.test.mjs
// test-map-skills: every SKILL.md under plugins/ is an exact key of `files` in scripts/test-map.json, listing at least one suite test.
// Invariant: no skill file is left without an entry, so an edit of one selects the tests that read it (or this file) and never the whole suite.
// Invariant: every canonical spec, and the spec of a capability not yet made, selects specs-strict.test.mjs in both tiers, and an edit of the map selects this file.
// Layer: the data of scripts/test-map.json (its `files` key), read against the skill files on disk. Suite: this file, in a process of its own.
// Rules it leans on: S4 of scripts/test-suite.mjs sends an own path whose key lists no test to the whole suite, so a skill that no test
// reads lists this file; a folder key does not count, the criterion is an exact key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { selectTests, sharedUses, suiteFiles, readTestMap } from '../../../scripts/test-suite.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const THIS_FILE = 'plugins/openspec/hooks/test-map-skills.test.mjs';
const NO_KEY = 'no exact key of files';
const EMPTY_LIST = 'an empty list selects the whole suite';
const SPECS_STRICT = 'plugins/openspec/hooks/specs-strict.test.mjs';
const NOT_YET = 'openspec/specs/x-capability-not-yet/spec.md';

// Every file named <name> under <root>/<top> (no node_modules), relative to root with `/`, sorted; none when the folder is missing.
function filesNamed(root, top, name) {
  const found = [];
  const visit = (folder) => {
    let entries;
    try {
      entries = readdirSync(folder, { withFileTypes: true });
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return;
      throw error;
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules') continue;
      const path = join(folder, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.name === name) found.push(relative(root, path).split(sep).join('/'));
    }
  };
  visit(join(root, top));
  return found.sort();
}

// Every SKILL.md under <root>/plugins.
const skillPaths = (root) => filesNamed(root, 'plugins', 'SKILL.md');

// Every spec.md at least one folder below <root>/openspec/specs.
const specPaths = (root) => filesNamed(root, 'openspec/specs', 'spec.md').filter((path) => path !== 'openspec/specs/spec.md');

// `<path> (<tier>)` of each path and tier whose selection does not hold SPECS_STRICT, in the order of paths, full before direct.
function specsLeftOut({ paths, map, suite, exists, uses }) {
  const leftOut = [];
  for (const path of paths) {
    for (const tier of ['full', 'direct']) {
      const selection = selectTests({ own: [path], map, suite, exists, uses, tier });
      const holds = selection.kind === 'files' && selection.files.some(({ file }) => file === SPECS_STRICT);
      if (!holds) leftOut.push(`${path} (${tier})`);
    }
  }
  return leftOut;
}

// `{ path, why }` of each skill file of <root> that is not an own key of map.files, or whose list is empty, sorted by path.
function unmappedSkills(root, map) {
  const files = map.files ?? {};
  const refused = [];
  for (const path of skillPaths(root)) {
    if (!Object.hasOwn(files, path)) refused.push({ path, why: NO_KEY });
    else if (!Array.isArray(files[path]) || files[path].length === 0) refused.push({ path, why: EMPTY_LIST });
  }
  return refused;
}

const realMap = () => {
  const read = readTestMap(REPO_ROOT);
  assert.ok(read.map, `scripts/test-map.json: ${read.error}`);
  return read.map;
};

test('test-map-skills AC-2 a skill file with no key, with only a folder key or with an empty list is refused, and a mapped one passes', () => {
  const root = tmpFolder('devkit-test-map-skills-');
  const skills = ['plugins/a/skills/x', 'plugins/b/skills/y', 'plugins/b/skills/z', 'plugins/c/skills/w', 'plugins/a/node_modules/m'];
  for (const folder of skills) {
    mkdirSync(join(root, folder), { recursive: true });
    writeFileSync(join(root, folder, 'SKILL.md'), '# skill\n');
  }
  const map = { files: { 'plugins/a/skills/x/SKILL.md': [THIS_FILE], 'plugins/b/': [THIS_FILE], 'plugins/c/skills/w/SKILL.md': [] } };
  assert.deepEqual(unmappedSkills(root, map), [
    { path: 'plugins/b/skills/y/SKILL.md', why: NO_KEY },
    { path: 'plugins/b/skills/z/SKILL.md', why: NO_KEY },
    { path: 'plugins/c/skills/w/SKILL.md', why: EMPTY_LIST },
  ]);
  map.files['plugins/b/skills/y/SKILL.md'] = [THIS_FILE];
  map.files['plugins/b/skills/z/SKILL.md'] = [THIS_FILE];
  map.files['plugins/c/skills/w/SKILL.md'] = [THIS_FILE];
  assert.deepEqual(unmappedSkills(root, map), []);
  assert.deepEqual(unmappedSkills(join(root, 'nowhere'), map), [], 'a missing plugins/ folder gives no refusal');
});

test('test-map-skills AC-1 every SKILL.md under plugins/ of the repository is an exact files key listing suite tests', () => {
  const map = realMap();
  const refused = unmappedSkills(REPO_ROOT, map);
  assert.deepEqual(
    refused, [],
    `${refused.map(({ path, why }) => `${path} (${why})`).join('; ')}: add an exact key to scripts/test-map.json listing the tests that read the file, else ${THIS_FILE}`,
  );
  const suite = new Set(suiteFiles(REPO_ROOT));
  const skills = skillPaths(REPO_ROOT);
  assert.ok(skills.length > 0, 'the repository has skill files');
  for (const path of skills) {
    const missing = map.files[path].filter((test) => !suite.has(test));
    assert.deepEqual(missing, [], `${path} lists tests that are not suite tests`);
  }
});

test('test-map-skills AC-3 a skill no test reads selects this test file alone', () => {
  const map = realMap();
  const suite = suiteFiles(REPO_ROOT);
  const uses = sharedUses(REPO_ROOT, map, suite);
  const exists = (path) => existsSync(join(REPO_ROOT, path));
  const unread = skillPaths(REPO_ROOT).filter((path) => Array.isArray(map.files[path]) && map.files[path].length === 1 && map.files[path][0] === THIS_FILE);
  assert.ok(unread.length > 0, 'at least one skill file lists this test file alone');
  for (const path of unread) {
    for (const tier of ['full', 'direct']) {
      const selection = selectTests({ own: [path], map, suite, exists, uses, tier });
      assert.equal(selection.kind, 'files', `${path} (${tier}): ${selection.reason ?? selection.kind}`);
      assert.deepEqual(selection.files.map(({ file }) => file), [THIS_FILE], `${path} (${tier})`);
    }
  }
});

test('specs-strict-map-every-spec AC-2 specPaths and specsLeftOut: a spec with no covering key, or whose exact key lists other tests only, is named with its tier, and a key that holds the strict test passes', () => {
  const root = tmpFolder('devkit-test-map-skills-');
  const files = ['a/spec.md', 'b/c/spec.md', 'd/notes.md', 'e/spec.md.orig', '.gitkeep', 'spec.md'];
  for (const file of files) {
    const path = join(root, 'openspec/specs', file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, '# spec\n');
  }
  assert.deepEqual(specPaths(root), ['openspec/specs/a/spec.md', 'openspec/specs/b/c/spec.md']);
  assert.deepEqual(specPaths(join(root, 'nowhere')), [], 'a root with no openspec/specs/ folder gives no spec');

  const OTHER = 'plugins/openspec/hooks/test-suite.test.mjs';
  const A = 'openspec/specs/a/spec.md';
  const B = 'openspec/specs/b/spec.md';
  const leftOut = ({ keys, direct = {}, paths = [A, B], exists = () => true }) => specsLeftOut({
    paths,
    map: { slow: [], shared: {}, files: keys, scanners: [], direct },
    suite: [SPECS_STRICT, OTHER],
    exists,
    uses: new Map(),
  });
  const folder = { 'openspec/specs/': [SPECS_STRICT] };
  assert.deepEqual(leftOut({ keys: folder }), [], 'r1: the folder key covers both');
  assert.deepEqual(leftOut({ keys: {} }), [`${A} (full)`, `${A} (direct)`, `${B} (full)`, `${B} (direct)`], 'r2: no key');
  assert.deepEqual(leftOut({ keys: { ...folder, [B]: [OTHER] } }), [`${B} (full)`, `${B} (direct)`], 'r3: an exact key with other tests');
  const both = { ...folder, [B]: [OTHER, SPECS_STRICT] };
  assert.deepEqual(leftOut({ keys: both }), [], 'r4: an exact key that holds the strict test');
  assert.deepEqual(leftOut({ keys: both, direct: { [B]: [OTHER] } }), [`${B} (direct)`], 'r5: a direct entry without it');
  assert.deepEqual(leftOut({ keys: folder, exists: () => false }), [], 'r6: no spec on disk');
  assert.deepEqual(leftOut({ keys: { 'openspec/specs/': [] }, paths: [A] }), [`${A} (full)`, `${A} (direct)`], 'r7: an empty list');
});

test('specs-strict-map-every-spec AC-1 AC-2 every canonical spec of the repository, and the spec of a capability not yet made, selects specs-strict.test.mjs in the full and the direct tier', () => {
  const map = realMap();
  const suite = suiteFiles(REPO_ROOT);
  const uses = sharedUses(REPO_ROOT, map, suite);
  const exists = (path) => existsSync(join(REPO_ROOT, path));
  const specs = specPaths(REPO_ROOT);
  assert.ok(specs.length > 0, 'the repository has canonical specs');
  assert.equal(exists(NOT_YET), false, `${NOT_YET} is a capability not yet made`);
  const leftOut = specsLeftOut({ paths: [...specs, NOT_YET], map, suite, exists, uses });
  assert.deepEqual(
    leftOut, [],
    `${leftOut.join('; ')}: list ${SPECS_STRICT} under files["openspec/specs/"] of scripts/test-map.json, and give no spec an exact key that leaves it out`,
  );
});

test('specs-strict-map-every-spec AC-2 an edit of scripts/test-map.json selects this test file in the full and the direct tier', () => {
  const map = realMap();
  const suite = suiteFiles(REPO_ROOT);
  const uses = sharedUses(REPO_ROOT, map, suite);
  const exists = (path) => existsSync(join(REPO_ROOT, path));
  for (const tier of ['full', 'direct']) {
    const selection = selectTests({ own: ['scripts/test-map.json'], map, suite, exists, uses, tier });
    assert.equal(selection.kind, 'files', `${tier}: ${selection.reason ?? selection.kind}`);
    assert.ok(selection.files.some(({ file }) => file === THIS_FILE), `${tier}: the selection leaves ${THIS_FILE} out`);
  }
});
