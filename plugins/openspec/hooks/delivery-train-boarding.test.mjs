// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs
// delivery-train.test.mjs, part 1 of 4 (fast-suite D-6): its sections "P1 trainSetting" to "AC-2, AC-3", lines 1 to 1091 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-train-fixtures.mjs.
// The header of the file before the split: delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 1 of 2 (suite-speed D-11; the other part is delivery-train-after.test.mjs).
// Tests of the setting, the join (`release-merge.mjs --merge`), the roadmap tick, the train record, the train facts, boarding, the bisection, the departure scenarios and the rows of `next`. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What the two parts share is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder, tmpRoot } from './test-tmp.mjs';
import { put, commitAll } from './test-fixtures.mjs';
import { deliveryRow } from './delivery-row.mjs';
import * as guard from './guard.mjs';
import * as deliver from './deliver-check.mjs';
import * as release from './release-merge.mjs';
import { readDevkitSettings, MESSAGES, render } from './change-loop.mjs';
import * as changeLoopModule from './change-loop.mjs';
import {
  GIT_ENV, git, SUITE, block, trunkAuto, configRepo, startRun, optedIn, pluginJson, marketplace, entry, CL, H, CHECK, PENDING, PARTS, recordText,
  project, addChange, headOf, launchTrain, boardedOf, RELEASE_BASE, bumpFiles,
} from './delivery-train-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';
import { fitTitle } from './title-fixtures.mjs';

fakeGitFile();

const trainOf = (text) => guard.trainSetting(guard.parseDevkitBlock(text));

// ---------------------------------------------------------------- P1 trainSetting

test('delivery-train config: no key and an empty value are no train and no problem', () => {
  for (const text of ['', 'devkit:\n', trunkAuto(), trunkAuto('""'), trunkAuto("''"), trunkAuto(''), 'devkit:\n  delivery:\n    train:\n']) {
    assert.deepEqual(trainOf(text), { suite: null, problem: null }, JSON.stringify(text));
  }
});

test('delivery-train config: a value with trunk or trunk-auto is the whole-suite command', () => {
  for (const model of ['trunk', 'trunk-auto']) {
    assert.deepEqual(trainOf(block(`    model: ${model}\n`, `    train: "${SUITE}"\n`)), { suite: SUITE, problem: null }, model);
  }
});

test('delivery-train config: a value with two-prs is a train-model problem naming the model', () => {
  const text = block('    model: two-prs\n    base: main\n    test_branch: develop\n', `    train: "${SUITE}"\n`);
  assert.deepEqual(trainOf(text), { suite: null, problem: { kind: 'train-model', model: 'two-prs' } });
});

test('delivery-train config: a value with no model, or an unknown one, is a train-model problem with no model', () => {
  assert.deepEqual(trainOf(block('', `    train: "${SUITE}"\n`)), { suite: null, problem: { kind: 'train-model', model: null } });
  assert.deepEqual(trainOf(block('    model: three-prs\n', `    train: "${SUITE}"\n`)), { suite: null, problem: { kind: 'train-model', model: null } });
});

test('delivery-train config: an unclosed double or single quote is refused, never read as the rest of the line', () => {
  for (const quote of ['"', "'"]) {
    const t = trainOf(trunkAuto(`${quote}node --test a.mjs`));
    assert.equal(t.suite, null, quote);
    assert.deepEqual(t.problem, { kind: 'unknown', setting: 'delivery-train', value: 'node --test a.mjs' }, quote);
  }
  assert.deepEqual(trainOf(trunkAuto('"closed" # a comment')), { suite: 'closed', problem: null });
});

test('delivery-train config: a quoted command keeps its && and #, an unquoted one ends at a # comment', () => {
  const quoted = 'node --test a.mjs && python3 b.py # not a comment';
  assert.equal(trainOf(trunkAuto(`"${quoted}"`)).suite, quoted);
  assert.equal(trainOf(trunkAuto(`'${quoted}'`)).suite, quoted);
  assert.equal(trainOf(trunkAuto('node --test a.mjs && python3 b.py # a comment')).suite, 'node --test a.mjs && python3 b.py');
});

test('delivery-train config: a train key nested under another key is not the setting', () => {
  const text = 'devkit:\n  delivery:\n    model: trunk-auto\n  other:\n    train: "x"\n';
  assert.deepEqual(trainOf(text), { suite: null, problem: null });
  assert.deepEqual(trainOf('devkit:\n  train: "x"\n'), { suite: null, problem: null });
  assert.deepEqual(trainOf('train: "x"\n'), { suite: null, problem: null });
});

test('delivery-train config: readTrainSetting reads the file, and no file is no train', () => {
  assert.deepEqual(guard.readTrainSetting(configRepo(trunkAuto(`"${SUITE}"`))), { suite: SUITE, problem: null });
  assert.deepEqual(guard.readTrainSetting(configRepo(null)), { suite: null, problem: null });
  assert.deepEqual(guard.readTrainSetting(configRepo('schema: devkit\n')), { suite: null, problem: null });
});

test('delivery-train config: deliverySettings keeps its shape with a train set', () => {
  const settings = guard.deliverySettings(guard.parseDevkitBlock(trunkAuto(`"${SUITE}"`)));
  assert.deepEqual(settings, { model: 'trunk-auto', base: null, testBranch: null, problems: [] });
});

// ---------------------------------------------------------------- P2 deliveryConfig and projectGate

const configOf = (text, schema = 'devkit') => deliver.deliveryConfig(configRepo(text), schema);

test('delivery-train config: deliveryConfig adds the suite, null without the key', () => {
  assert.equal(configOf(trunkAuto(`"${SUITE}"`)).train, SUITE);
  assert.equal(configOf(block('    model: trunk\n', `    train: "${SUITE}"\n`)).train, SUITE);
  assert.equal(configOf(trunkAuto()).train, null);
  assert.equal(configOf(trunkAuto('""')).train, null);
  assert.equal(configOf('schema: devkit\n').train, null);
});

test('delivery-train config: deliveryConfig refuses the three train problems with their messages', () => {
  const refusal = (text) => {
    try { configOf(text); } catch (e) { assert.ok(e instanceof deliver.ShipConfigError, String(e)); return e; }
    return assert.fail('the setting was accepted');
  };
  const two = block('    model: two-prs\n    base: main\n    test_branch: develop\n', `    train: "${SUITE}"\n`);
  assert.match(refusal(two).message, /^openspec\/config\.yaml: devkit\.delivery\.train: the train runs only with the model trunk or trunk-auto \(two-prs delivers each change through pull requests of its own\)$/);
  assert.match(refusal(block('', `    train: "${SUITE}"\n`)).message, /^openspec\/config\.yaml: devkit\.delivery\.train: needs devkit\.delivery\.model trunk or trunk-auto$/);
  assert.match(refusal(trunkAuto('"node --test')).message, /^openspec\/config\.yaml: devkit\.delivery\.train: "node --test" opens a quote it never closes$/);
});

test('delivery-train config: a refused train setting stops change, roadmap, status and project in both languages', () => {
  const two = optedIn(block('    model: two-prs\n    base: main\n    test_branch: develop\n', `    train: "${SUITE}"\n`));
  const noModel = optedIn(block('', `    train: "${SUITE}"\n`));
  const unclosed = optedIn(trunkAuto('"node --test'));
  const cases = [
    [two, 'train-model', {}],
    [noModel, 'train-no-model', {}],
    [unclosed, 'setting-unknown', { setting: 'delivery-train', value: 'node --test', accepted: 'a command whose quotes are closed' }],
  ];
  for (const [text, key, params] of cases) {
    const root = configRepo(text);
    for (const lang of ['en', 'pt-BR']) {
      for (const verb of ['change', 'roadmap', 'status', 'project']) {
        const { body } = startRun(root, verb === 'change' ? 'change add a thing' : verb, lang);
        assert.equal(body.mode, 'setting-unknown', `${key} ${lang} ${verb}`);
        assert.equal(body.reply, render(lang, key, params), `${key} ${lang} ${verb}`);
      }
    }
  }
  assert.match(render('en', 'train-model'), /delivery train.*trunk/);
  assert.match(render('pt-BR', 'train-model'), /trem de entrega.*trunk/);
  assert.match(render('en', 'train-no-model'), /delivery train.*delivery model/);
  assert.match(render('pt-BR', 'train-no-model'), /trem de entrega.*modelo de entrega/);
  assert.match(render('en', 'setting-unknown', { setting: 'delivery-train', value: 'x', accepted: 'y' }), /unknown delivery train/);
  assert.match(render('pt-BR', 'setting-unknown', { setting: 'delivery-train', value: 'x', accepted: 'y' }), /trem de entrega desconhecido/);
});

test('delivery-train config: an unknown driver is reported before a refused train', () => {
  const text = optedIn(`devkit:\n  driver: robot\n  delivery:\n    model: two-prs\n    base: main\n    test_branch: develop\n    train: "${SUITE}"\n`);
  const { body } = startRun(configRepo(text), 'status');
  assert.equal(body.mode, 'setting-unknown');
  assert.match(body.reply, /driver/);
});

test('delivery-train config: a valid train does not stop the verbs', () => {
  const root = configRepo(optedIn(trunkAuto(`"${SUITE}"`)));
  for (const verb of ['roadmap', 'status', 'project']) {
    assert.equal(startRun(root, verb).body.mode, verb, verb);
  }
});

test('delivery-train config: readDevkitSettings holds the train only when the key is set', () => {
  const withTrain = readDevkitSettings(configRepo(trunkAuto(`"${SUITE}"`)));
  assert.deepEqual(withTrain.train, { suite: SUITE, problem: null });
  assert.deepEqual(withTrain.delivery, { model: 'trunk-auto', base: null, testBranch: null });
  const refused = readDevkitSettings(configRepo(block('    model: two-prs\n    base: main\n    test_branch: develop\n', `    train: "${SUITE}"\n`)));
  assert.deepEqual(refused.train, { suite: null, problem: { kind: 'train-model', model: 'two-prs' } });
  const unclosed = readDevkitSettings(configRepo(trunkAuto('"node --test')));
  assert.deepEqual(unclosed.unknown, [{ setting: 'delivery-train', value: 'node --test', accepted: 'a command whose quotes are closed' }]);
  // neg: without the key the object keeps its shape
  assert.deepEqual(readDevkitSettings(configRepo('devkit:\n  language: en\n')), { driver: 'claude', language: 'en', unknown: [] });
  assert.equal('train' in readDevkitSettings(configRepo(trunkAuto())), false);
  assert.equal('train' in readDevkitSettings(configRepo(trunkAuto('""'))), false);
});

// ---------------------------------------------------------------- the join: release-merge --merge (P6)

const script = join(dirname(fileURLToPath(import.meta.url)), 'release-merge.mjs');

function write(root, files) {
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), body);
  }
}
const commit = (root, message) => { git(root, 'add', '-A'); git(root, 'commit', '-q', '--allow-empty', '-m', message); return git(root, 'rev-parse', 'HEAD'); };
const read = (root, f) => readFileSync(join(root, f), 'utf8');
const noMerge = (root) => { try { git(root, 'rev-parse', '-q', '--verify', 'MERGE_HEAD'); return false; } catch { return true; } };

// The files one side's release bump touches: a pack's plugin.json, the marketplace and the CHANGELOG entry.
function bump(root, { packs, metadata, packsAll, title, body = '- change' }) {
  const files = {};
  for (const [name, v] of Object.entries(packs)) files[`plugins/${name}/.claude-plugin/plugin.json`] = pluginJson(name, v);
  files['.claude-plugin/marketplace.json'] = marketplace(metadata, packsAll);
  files['CHANGELOG.md'] = read(root, 'CHANGELOG.md').replace('# Changelog\n\n', `# Changelog\n\n${entry(metadata, title, body)}`);
  write(root, files);
}

const ROADMAP = '# Roadmap\n\n## Round 1\n- [ ] alpha\n- [ ] beta\n- [ ] gamma\n';

// A repository on `train/4` (one commit by the train) and a branch `change` (one commit by the change), both cut from
// the same initial commit. Returns the train's tip, the change's head `rev` and the root, checked out on the train.
function joinRepo({ train = null, change = null, extraTrain = {}, extraChange = {}, initial = {} } = {}) {
  const root = tmpFolder('devkit-train-join-');
  git(root, 'init', '-q', '-b', 'main');
  write(root, {
    'plugins/a/.claude-plugin/plugin.json': pluginJson('a', '0.6.0'),
    'plugins/b/.claude-plugin/plugin.json': pluginJson('b', '0.5.0'),
    '.claude-plugin/marketplace.json': marketplace('0.6.0', { a: '0.6.0', b: '0.5.0' }),
    'CHANGELOG.md': CL(entry('0.6.0', 'first')),
    'README.md': 'readme\n',
    'openspec/roadmap.md': ROADMAP,
    ...initial,
  });
  commit(root, 'initial');
  git(root, 'checkout', '-q', '-b', 'change');
  if (change) bump(root, change);
  write(root, extraChange);
  const rev = commit(root, 'change B');
  git(root, 'checkout', '-q', 'main');
  git(root, 'checkout', '-q', '-b', 'train/4');
  if (train) bump(root, train);
  write(root, extraTrain);
  const tip = commit(root, 'train tip');
  return { root, rev, tip };
}

// The env of a spawned release-merge.mjs: a TMPDIR of its own, made once, outside every fixture repository. The script
// makes a `devkit-pin-*` folder there; in the shared one it would show in release-merge.test.mjs, which compares that
// folder before and after while this file runs in a parallel process. Made here, outside any test, so that no test's
// cleanup removes it under the others; test-tmp.mjs sweeps it on exit.
const ownTmp = tmpFolder('devkit-train-run-tmp-');
const runEnv = () => ({ ...GIT_ENV, TMPDIR: ownTmp });

const run = (root, ...args) => {
  const r = spawnNodeSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8', env: runEnv() });
  let out = null;
  try { out = JSON.parse(r.stdout); } catch { /* human output */ }
  return { code: r.status, out, stdout: r.stdout, stderr: r.stderr };
};

test('delivery-train join: a spawned release-merge makes its temporary folders in a folder of its own, never the shared one', (t) => {
  realGit(t);
  const own = runEnv().TMPDIR;
  assert.equal(typeof own, 'string');
  assert.notEqual(own, tmpRoot(), 'devkit-pin-* folders would appear in the folder other test files compare');
  assert.ok(statSync(own).isDirectory());
  assert.equal(runEnv().TMPDIR, own, 'one folder for every call');
});

const versionOf = (root, f) => JSON.parse(read(root, f)).version;
const metaOf = (root) => JSON.parse(read(root, '.claude-plugin/marketplace.json')).metadata.version;

const MINOR = { packs: { a: '0.7.0' }, metadata: '0.7.0', packsAll: { a: '0.7.0', b: '0.5.0' } };
const PATCH = { packs: { a: '0.6.1' }, metadata: '0.6.1', packsAll: { a: '0.6.1', b: '0.5.0' } };

test('delivery-train join: a change with no release file merges into the train as one commit with the train message', (t) => {
  realGit(t);
  const { root, rev, tip } = joinRepo({ extraTrain: { 'src/a.txt': 'a\n' }, extraChange: { 'src/b.txt': 'b\n' } });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(r.out.resolved, true);
  assert.equal(r.out.mode, 'merge');
  assert.deepEqual(r.out.conflicts, []);
  assert.deepEqual(r.out.files, []);
  assert.equal(r.out.oldHead, tip);
  assert.equal(git(root, 'rev-parse', 'HEAD'), r.out.newHead);
  assert.equal(git(root, 'rev-parse', 'HEAD^1'), tip);
  assert.equal(git(root, 'rev-parse', 'HEAD^2'), rev);
  assert.equal(git(root, 'log', '-1', '--format=%s'), `chore(train): join ${rev.slice(0, 7)} and renumber its release above the train`);
  assert.equal(read(root, 'src/a.txt'), 'a\n');
  assert.equal(read(root, 'src/b.txt'), 'b\n');
  assert.equal(git(root, 'status', '--porcelain'), '');
});

test('delivery-train join: two identical minor bumps become 0.8.0 above 0.7.0, with the CHANGELOG in order', (t) => {
  realGit(t);
  const { root, rev } = joinRepo({
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...MINOR, title: 'mine', body: '- mine' },
  });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(r.out.mode, 'merge');
  assert.ok(r.out.conflicts.includes('CHANGELOG.md'), 'the CHANGELOG conflicted and was resolved by rule');
  assert.equal(versionOf(root, 'plugins/a/.claude-plugin/plugin.json'), '0.8.0');
  assert.equal(versionOf(root, 'plugins/b/.claude-plugin/plugin.json'), '0.5.0');
  assert.equal(metaOf(root), '0.8.0');
  assert.deepEqual(JSON.parse(read(root, '.claude-plugin/marketplace.json')).plugins.map((p) => p.version), ['0.8.0', '0.5.0']);
  const cl = read(root, 'CHANGELOG.md');
  assert.ok(cl.indexOf('## 0.8.0 — mine') < cl.indexOf('## 0.7.0 — theirs') && cl.indexOf('## 0.7.0 — theirs') < cl.indexOf('## 0.6.0 — first'), cl);
  assert.doesNotMatch(cl, /<<<<<<<|>>>>>>>/);
  assert.equal(git(root, 'status', '--porcelain'), '');
});

test('delivery-train join: a patch of the change above a minor of the train is renumbered above it', (t) => {
  realGit(t);
  const { root, rev } = joinRepo({
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...PATCH, title: 'mine', body: '- mine' },
  });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(versionOf(root, 'plugins/a/.claude-plugin/plugin.json'), '0.7.1');
  assert.equal(metaOf(root), '0.7.1');
  const cl = read(root, 'CHANGELOG.md');
  assert.ok(cl.indexOf('## 0.7.1 — mine') < cl.indexOf('## 0.7.0 — theirs'), cl);
});

// ---- release-merge-manifest-fields: a manifest field only one side edited rides the join (design D-8)

const A_JSON = 'plugins/a/.claude-plugin/plugin.json';
const MARKET_JSON = '.claude-plugin/marketplace.json';
const aPlugin = (version, description, extra = {}) => json({ name: 'a', version, description, ...extra });
const aMarket = (version, description, extra = []) => json({ name: 'devkit', metadata: { description: 'd', version }, plugins: [{ name: 'a', description, version }, { name: 'b', description: 'pack b', version: '0.5.0' }, ...extra] });
const json = (obj) => `${JSON.stringify(obj, null, 2)}\n`;
// A stub of scripts/gen-catalog.py: one `<name>: <description>` line per pack manifest, as the real one reads the descriptions.
const GEN_STUB = "import glob, json\nfrom pathlib import Path\nlines = []\nfor f in sorted(glob.glob('plugins/*/.claude-plugin/plugin.json')):\n    d = json.load(open(f))\n    lines.append(d['name'] + ': ' + d['description'])\nPath('docs').mkdir(exist_ok=True)\nPath('docs/catalog.md').write_text('\\n'.join(lines) + '\\n')\n";

test('release-merge-manifest-fields AC-1 AC-6 the join keeps the head\'s description in both manifests and regenerates the catalog from it', (t) => {
  realGit(t);
  const { root, rev } = joinRepo({
    initial: { 'scripts/gen-catalog.py': GEN_STUB },
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...PATCH, title: 'mine', body: '- mine' },
    extraChange: { [A_JSON]: aPlugin('0.6.1', 'a better pack a'), [MARKET_JSON]: aMarket('0.6.1', 'a better pack a') },
  });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(r.out.resolved, true);
  const plugin = JSON.parse(git(root, 'show', `HEAD:${A_JSON}`));
  assert.equal(plugin.version, '0.7.1');
  assert.equal(plugin.description, 'a better pack a');
  const entryA = JSON.parse(git(root, 'show', `HEAD:${MARKET_JSON}`)).plugins.find((p) => p.name === 'a');
  assert.equal(entryA.version, '0.7.1');
  assert.equal(entryA.description, 'a better pack a');
  assert.match(git(root, 'show', 'HEAD:docs/catalog.md'), /^a: a better pack a$/m);
  assert.equal(git(root, 'status', '--porcelain'), '');
});

test('release-merge-manifest-fields AC-2 the join keeps the train\'s description with the renumbered version', (t) => {
  realGit(t);
  const { root, rev } = joinRepo({
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...PATCH, title: 'mine', body: '- mine' },
    extraTrain: { [A_JSON]: aPlugin('0.7.0', 'the train\'s pack a'), [MARKET_JSON]: aMarket('0.7.0', 'the train\'s pack a') },
  });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  const plugin = JSON.parse(read(root, A_JSON));
  assert.equal(plugin.version, '0.7.1');
  assert.equal(plugin.description, 'the train\'s pack a');
  assert.equal(JSON.parse(read(root, MARKET_JSON)).plugins.find((p) => p.name === 'a').description, 'the train\'s pack a');
});

test('release-merge-manifest-fields AC-3 the join refuses a description both sides edited to the same value and leaves the train as it was', (t) => {
  realGit(t);
  const { root, rev, tip } = joinRepo({
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...PATCH, title: 'mine', body: '- mine' },
    extraTrain: { [A_JSON]: aPlugin('0.7.0', 'same') },
    extraChange: { [A_JSON]: aPlugin('0.6.1', 'same') },
  });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 2, r.stderr + r.stdout);
  assert.equal(r.out.resolved, false);
  assert.deepEqual(r.out.conflicts, [A_JSON]);
  assert.ok(r.out.error.startsWith('a manifest field was edited on both sides:'), r.out.error);
  assert.ok(r.out.error.includes(`${A_JSON} (description)`), r.out.error);
  assert.equal(git(root, 'rev-parse', 'HEAD'), tip);
  assert.ok(noMerge(root));
  assert.equal(git(root, 'status', '--porcelain'), '');
});

test('release-merge-manifest-fields AC-4 the join keeps the head\'s description and the train\'s homepage in one plugin.json', (t) => {
  realGit(t);
  const { root, rev } = joinRepo({
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...PATCH, title: 'mine', body: '- mine' },
    extraTrain: { [A_JSON]: aPlugin('0.7.0', 'pack a', { homepage: 'https://train.example' }) },
    extraChange: { [A_JSON]: aPlugin('0.6.1', 'the head\'s pack a') },
  });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  const plugin = JSON.parse(read(root, A_JSON));
  assert.deepEqual(plugin, { name: 'a', version: '0.7.1', description: 'the head\'s pack a', homepage: 'https://train.example' });
});

test('release-merge-manifest-fields whole entry: the join refuses a pack the head added and keeps a pack the train added', (t) => {
  realGit(t);
  const C = { name: 'c', description: 'pack c', version: '0.1.0' };
  const refused = joinRepo({
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...PATCH, title: 'mine', body: '- mine' },
    extraChange: { [MARKET_JSON]: aMarket('0.6.1', 'pack a', [C]) },
  });
  const r1 = run(refused.root, '--merge', refused.rev, '--json');
  assert.equal(r1.code, 2, r1.stderr + r1.stdout);
  assert.ok(r1.out.error.startsWith(`a manifest was edited beyond its version: ${MARKET_JSON} (plugins[c])`), r1.out.error);
  assert.equal(git(refused.root, 'rev-parse', 'HEAD'), refused.tip);
  assert.ok(noMerge(refused.root));

  const kept = joinRepo({
    train: { ...MINOR, title: 'theirs', body: '- theirs' },
    change: { ...PATCH, title: 'mine', body: '- mine' },
    extraTrain: { [MARKET_JSON]: aMarket('0.7.0', 'pack a', [C]) },
    extraChange: { [A_JSON]: aPlugin('0.6.1', 'the head\'s pack a'), [MARKET_JSON]: aMarket('0.6.1', 'the head\'s pack a') },
  });
  const r2 = run(kept.root, '--merge', kept.rev, '--json');
  assert.equal(r2.code, 0, r2.stderr + r2.stdout);
  const market = JSON.parse(read(kept.root, MARKET_JSON));
  assert.deepEqual(market.plugins.map((p) => p.name), ['a', 'b', 'c']);
  assert.equal(market.plugins.find((p) => p.name === 'a').description, 'the head\'s pack a');
  assert.equal(market.plugins.find((p) => p.name === 'a').version, '0.7.1');
  assert.equal(JSON.parse(read(kept.root, A_JSON)).description, 'the head\'s pack a');
});

test('delivery-train join: a product conflict exits 2 with the path and leaves the train as it was', (t) => {
  realGit(t);
  const { root, rev, tip } = joinRepo({
    train: { ...MINOR, title: 'theirs' }, change: { ...PATCH, title: 'mine' },
    extraTrain: { 'README.md': 'train\n' }, extraChange: { 'README.md': 'change\n' },
  });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 2, r.stderr + r.stdout);
  assert.equal(r.out.resolved, false);
  assert.equal(r.out.mode, 'merge');
  assert.ok(r.out.conflicts.includes('README.md'));
  assert.equal(git(root, 'rev-parse', 'HEAD'), tip);
  assert.equal(git(root, 'status', '--porcelain'), '');
  assert.ok(noMerge(root));
});

// A doc shaped like docs/openspec-flow.md around its CI pin: three unchanged lines separate the pin from each slot.
const pinDoc = (version, { top = null, bottom = null } = {}) => [
  '# Flow', '', ...(top === null ? [] : [top, '']),
  'intro 1', 'intro 2', 'intro 3', 'intro 4', '',
  '## CI', '',
  `          # pinned to the commit of v${version} (a tag can move; a commit cannot)`,
  '', 'ci 1', 'ci 2', 'ci 3', '',
  '## Notes', 'note 1', 'note 2', 'note 3', 'note 4', ...(bottom === null ? [] : ['', bottom]), '',
].join('\n');

test('delivery-train join: the CI pin of both sides is merged and set to the renumbered devkit-openspec version', (t) => {
  realGit(t);
  const pack = (version) => ({ [release.PIN_PACK]: pluginJson(release.PIN_PACK_NAME, version) });
  const market = (meta, version) => marketplace(meta, { a: '0.6.0', b: '0.5.0', [release.PIN_PACK_NAME]: version });
  const initial = { ...pack('0.10.0'), [release.PIN_FILE]: pinDoc('0.10.0'), '.claude-plugin/marketplace.json': market('0.6.0', '0.10.0') };
  const side = (meta, version, title, doc) => ({
    ...pack(version), [release.PIN_FILE]: doc, '.claude-plugin/marketplace.json': market(meta, version),
    'CHANGELOG.md': CL(entry(meta, title), entry('0.6.0', 'first')),
  });
  const { root, rev } = joinRepo({ initial, extraTrain: side('0.7.0', '0.11.0', 'theirs', pinDoc('0.11.0', { top: 'TOP A' })), extraChange: side('0.6.1', '0.10.1', 'mine', pinDoc('0.10.1', { bottom: 'BOTTOM B' })) });
  const r = run(root, '--merge', rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.ok(r.out.conflicts.includes(release.PIN_FILE));
  assert.equal(versionOf(root, release.PIN_PACK), '0.11.1');
  const doc = read(root, release.PIN_FILE);
  assert.match(doc, /TOP A/);
  assert.match(doc, /BOTTOM B/);
  assert.deepEqual([...new Set(doc.match(/v\d+\.\d+\.\d+/g))], ['v0.11.1']);
  assert.equal(git(root, 'status', '--porcelain'), '');
});

test('delivery-train join: a revision already in the train is nothing to do', (t) => {
  realGit(t);
  const { root, rev, tip } = joinRepo({ extraTrain: { 'src/a.txt': 'a\n' } });
  assert.equal(run(root, '--merge', rev, '--json').code, 0);
  const head = git(root, 'rev-parse', 'HEAD');
  assert.notEqual(head, tip);
  const again = run(root, '--merge', rev, '--json');
  assert.equal(again.code, 0, again.stderr + again.stdout);
  assert.equal(again.out.resolved, true);
  assert.equal(again.out.mode, 'merge');
  assert.equal(again.out.oldHead, head);
  assert.equal(again.out.newHead, head);
  assert.equal(git(root, 'rev-parse', 'HEAD'), head);
});

test('delivery-train join: a missing revision, both modes together and a lone --roadmap-ticks are setup errors', (t) => {
  realGit(t);
  const { root, rev } = joinRepo();
  const missing = run(root, '--merge', 'no-such-rev');
  assert.equal(missing.code, 3);
  assert.match(missing.stderr, /no-such-rev/);
  assert.equal(run(root, '--merge', rev, '--base', 'main').code, 3);
  assert.equal(run(root, '--roadmap-ticks').code, 3);
  assert.equal(run(root, '--merge').code, 3);
});

// ---------------------------------------------------------------- release-at-merge: the join of a noted head (D-7)
// A boarded head that carries openspec/changes/<id>/release.md is numbered from its note above the train's tip; a head with none
// joins as before (AC-10).

const releaseConfig = (file) => `schema: devkit-lite\ndevkit:\n  release_tag: ${file}\n`;
const noteOf = (id, pack = 'a', kind = 'minor') => `packs:\n- ${pack}: ${kind}\n\n## ${id}\n\n- **${pack}**: ${id}\n`;
// A change's ADR named without a number, listed in its decisions.md, cited in its design and in docs/<id>.md.
const unnumberedAdr = (id) => ({
  [`openspec/changes/${id}/decisions.md`]: `# Decisions\n\n- ADR: \`docs/adr/${id}.md\`\n`,
  [`openspec/changes/${id}/design.md`]: `See ADR [${id}].\n`,
  [`docs/adr/${id}.md`]: `# ADR [${id}]: ${id}\n`,
  [`docs/${id}.md`]: `See ADR [${id}] (adr/${id}.md).\n`,
});
// main holding the release lines of packs a and b, `config` and `initial`; each of `changes` a branch cut from main with its files;
// then train/4 cut from main, checked out. Returns the root and the head of each change.
function notedJoinRepo(changes, { initial = {}, config = releaseConfig('plugins/a/.claude-plugin/plugin.json') } = {}) {
  const root = tmpFolder('devkit-train-noted-');
  git(root, 'init', '-q', '-b', 'main');
  write(root, { 'openspec/config.yaml': config, ...RELEASE_BASE, 'README.md': 'readme\n', ...initial });
  commit(root, 'initial');
  const heads = {};
  for (const [id, files] of Object.entries(changes)) {
    git(root, 'checkout', '-q', '-b', id, 'main');
    write(root, { [`openspec/changes/${id}/proposal.md`]: '# Proposal\n', ...files });
    heads[id] = commit(root, `change ${id}`);
  }
  git(root, 'checkout', '-q', '-b', 'train/4', 'main');
  return { root, heads };
}
const joinMessage = (rev) => `chore(train): join ${rev.slice(0, 7)} and renumber its release above the train`;
const headsKept = (root, heads) => { for (const [id, h] of Object.entries(heads)) assert.equal(git(root, 'rev-parse', id), h, `${id}'s branch is unchanged`); };

test('release-note AC-3 join: two noted heads bumping the same pack join with no conflict, the first boarded takes the next version and the second the one after', (t) => {
  realGit(t);
  const op = release.PIN_PACK_NAME;
  const initial = {
    [release.PIN_PACK]: pluginJson(op, '0.29.0'),
    '.claude-plugin/marketplace.json': marketplace('0.29.0', { a: '0.6.0', b: '0.5.0', [op]: '0.29.0' }),
    'CHANGELOG.md': CL(entry('0.29.0', 'first')),
    [release.PIN_FILE]: pinDoc('0.29.0'),
    'docs/catalog.md': 'catalog\n',
    'scripts/gen-catalog.py': "from pathlib import Path\nimport json\nv = json.loads(Path('.claude-plugin/marketplace.json').read_text())['metadata']['version']\nPath('docs/catalog.md').write_text(f'catalog {v}\\n')\n",
  };
  const { root, heads } = notedJoinRepo({ alpha: { 'openspec/changes/alpha/release.md': noteOf('alpha', op) }, beta: { 'openspec/changes/beta/release.md': noteOf('beta', op) } }, { initial, config: releaseConfig(release.PIN_PACK) });
  const first = run(root, '--merge', heads.alpha, '--json');
  assert.equal(first.code, 0, first.stderr + first.stdout);
  assert.equal(versionOf(root, release.PIN_PACK), '0.30.0');
  const second = run(root, '--merge', heads.beta, '--json');
  assert.equal(second.code, 0, second.stderr + second.stdout);
  assert.equal(second.out.mode, 'merge');
  assert.deepEqual(second.out.conflicts, [], 'neither head touched a release line, so nothing conflicted');
  assert.equal(git(root, 'log', '-1', '--format=%s'), joinMessage(heads.beta));
  assert.equal(git(root, 'rev-parse', 'HEAD^2'), heads.beta);
  assert.equal(versionOf(root, release.PIN_PACK), '0.31.0');
  assert.equal(metaOf(root), '0.31.0');
  assert.deepEqual(JSON.parse(read(root, '.claude-plugin/marketplace.json')).plugins.map((p) => [p.name, p.version]), [['a', '0.6.0'], ['b', '0.5.0'], [op, '0.31.0']]);
  assert.equal(read(root, 'CHANGELOG.md'), `# Changelog\n\n## 0.31.0 — beta\n\n- **${op}** 0.31.0: beta\n\n## 0.30.0 — alpha\n\n- **${op}** 0.30.0: alpha\n\n## 0.29.0 — first\n\n- x\n`);
  assert.deepEqual([...new Set(read(root, release.PIN_FILE).match(/v\d+\.\d+\.\d+/g))], ['v0.31.0']);
  assert.equal(read(root, 'docs/catalog.md'), 'catalog 0.31.0\n');
  assert.equal(git(root, 'status', '--porcelain'), '');
  headsKept(root, heads);
});

// round-29-link-and-criteria-fixes AC-1 (train-renumber-links): the invariant of this test is "a join writes no file of a change folder but
// the joined change's own citations"; the layer that owns it is the join (release-merge.mjs --merge); its suite is this file.
test('release-note AC-3 join: two unnumbered ADRs take the next numbers on the train in boarding order, their citations follow and each change\'s own design.md is the only file of its folder that changes', (t) => {
  realGit(t);
  const { root, heads } = notedJoinRepo({
    alpha: { 'openspec/changes/alpha/release.md': 'packs: []\n', ...unnumberedAdr('alpha') },
    beta: { 'openspec/changes/beta/release.md': 'packs: []\n', ...unnumberedAdr('beta') },
  }, { initial: { 'docs/adr/0026-base.md': '# ADR 0026: base\n' } });
  const tip = git(root, 'rev-parse', 'HEAD');
  for (const id of ['alpha', 'beta']) {
    const r = run(root, '--merge', heads[id], '--json');
    assert.equal(r.code, 0, r.stderr + r.stdout);
  }
  assert.equal(read(root, 'docs/adr/0027-alpha.md'), '# ADR 0027: alpha\n');
  assert.equal(read(root, 'docs/adr/0028-beta.md'), '# ADR 0028: beta\n');
  assert.ok(!existsSync(join(root, 'docs/adr/alpha.md')) && !existsSync(join(root, 'docs/adr/beta.md')));
  assert.equal(read(root, 'docs/alpha.md'), 'See ADR 0027 (adr/0027-alpha.md).\n');
  assert.equal(read(root, 'docs/beta.md'), 'See ADR 0028 (adr/0028-beta.md).\n');
  assert.equal(read(root, 'openspec/changes/alpha/design.md'), 'See ADR 0027.\n');
  assert.equal(read(root, 'openspec/changes/beta/design.md'), 'See ADR 0028.\n');
  for (const id of ['alpha', 'beta']) {
    assert.equal(git(root, 'diff', '--name-only', heads[id], 'HEAD', '--', `openspec/changes/${id}`), `openspec/changes/${id}/design.md`, `openspec/changes/${id}/ changes in design.md only`);
    assert.equal(read(root, `openspec/changes/${id}/decisions.md`), `# Decisions\n\n- ADR: \`docs/adr/${id}.md\`\n`, 'the - ADR: line is as written');
    assert.equal(read(root, `openspec/changes/${id}/release.md`), 'packs: []\n');
  }
  assert.equal(git(root, 'diff', '--name-only', tip, 'HEAD', '--', 'docs/adr/0026-base.md', 'README.md'), '');
  headsKept(root, heads);
});

// round-29-link-and-criteria-fixes AC-1: the invariant is "the link a boarded change's design writes to its own record resolves on the
// train's head, and the join changes no other change's folder"; the layer that owns it is the join (release-merge.mjs --merge); its suite is
// this file.
test('release-note AC-3 join: a join rewrites the boarded change\'s own link to its record so it resolves, and changes no other change\'s folder', (t) => {
  realGit(t);
  const { root, heads } = notedJoinRepo({
    alpha: { 'openspec/changes/alpha/release.md': 'packs: []\n', ...unnumberedAdr('alpha'), 'openspec/changes/alpha/design.md': 'See [the record](../../../docs/adr/alpha.md) and ADR [alpha].\n' },
  }, { initial: { 'docs/adr/0026-base.md': '# ADR 0026: base\n', 'openspec/changes/gamma/design.md': 'Builds on ADR [alpha] (docs/adr/alpha.md).\n' } });
  const tip = git(root, 'rev-parse', 'HEAD');
  const r = run(root, '--merge', heads.alpha, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(read(root, 'openspec/changes/alpha/design.md'), 'See [the record](../../../docs/adr/0027-alpha.md) and ADR 0027.\n');
  assert.ok(existsSync(join(root, 'openspec/changes/alpha', '../../../docs/adr/0027-alpha.md')), 'the link resolves on the train\'s head');
  assert.equal(git(root, 'diff', '--name-only', tip, 'HEAD', '--', 'openspec/changes/gamma'), '', 'another change\'s folder is as it was');
  assert.equal(git(root, 'diff', '--name-only', heads.alpha, 'HEAD', '--', 'openspec/changes/alpha'), 'openspec/changes/alpha/design.md');
});

// Guard of today (passes on the base): openspec/config.yaml is outside openspec/changes/, so the join already rewrites its citation.
// Invariant: a citation in a file that holds citations follows the number; layer: the join; suite: this file.
test('release-note AC-3 join: a citation in openspec/config.yaml follows the number at the join (guard of today)', (t) => {
  realGit(t);
  const { root, heads } = notedJoinRepo({
    alpha: { 'openspec/changes/alpha/release.md': 'packs: []\n', ...unnumberedAdr('alpha') },
  }, { config: `${releaseConfig('plugins/a/.claude-plugin/plugin.json')}# the rule is ADR [alpha]\n`, initial: { 'docs/adr/0026-base.md': '# ADR 0026: base\n' } });
  const r = run(root, '--merge', heads.alpha, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.match(read(root, 'openspec/config.yaml'), /# the rule is ADR 0027\n$/);
});

test('release-note AC-10 join: a noted head and an old-rule head on one train, in both orders, are numbered from the note and by the kind of the old one\'s bump', (t) => {
  realGit(t);
  const changes = { alpha: { 'openspec/changes/alpha/release.md': noteOf('alpha') }, beta: bumpFiles('0.6.1', 'beta') };
  const noted = notedJoinRepo(changes);
  for (const id of ['alpha', 'beta']) assert.equal(run(noted.root, '--merge', noted.heads[id], '--json').code, 0, id);
  assert.equal(versionOf(noted.root, 'plugins/a/.claude-plugin/plugin.json'), '0.7.1', 'the old head\'s patch above the note\'s minor');
  assert.equal(metaOf(noted.root), '0.7.1');
  const cl = read(noted.root, 'CHANGELOG.md');
  assert.ok(cl.indexOf('## 0.7.1 — beta') >= 0 && cl.indexOf('## 0.7.1 — beta') < cl.indexOf('## 0.7.0 — alpha') && cl.indexOf('## 0.7.0 — alpha') < cl.indexOf('## 0.6.0 — first'), cl);
  assert.equal(git(noted.root, 'log', '-1', '--format=%s'), joinMessage(noted.heads.beta));

  const old = notedJoinRepo(changes);
  for (const id of ['beta', 'alpha']) assert.equal(run(old.root, '--merge', old.heads[id], '--json').code, 0, id);
  assert.equal(versionOf(old.root, 'plugins/a/.claude-plugin/plugin.json'), '0.7.0', 'the note\'s minor above the old head\'s patch');
  assert.equal(metaOf(old.root), '0.7.0');
  const cl2 = read(old.root, 'CHANGELOG.md');
  assert.ok(cl2.indexOf('## 0.7.0 — alpha') >= 0 && cl2.indexOf('## 0.7.0 — alpha') < cl2.indexOf('## 0.6.1 — beta') && cl2.indexOf('## 0.6.1 — beta') < cl2.indexOf('## 0.6.0 — first'), cl2);
  assert.match(cl2, /- \*\*a\*\* 0\.7\.0: alpha/);
  assert.equal(git(old.root, 'status', '--porcelain'), '');
});

// Review round 1 (test-coverage nit F8): with no devkit.release_tag no note rule applies (AC-9), so a head that carries release.md and bumps
// by hand is renumbered by the kind of its own bump, its note is not read and its unnumbered ADR is left as it is.
test('release-note AC-9 join: with no devkit.release_tag a head carrying release.md joins by the old rule', (t) => {
  realGit(t);
  const { root, heads } = notedJoinRepo({
    alpha: bumpFiles('0.7.0', 'alpha'),
    beta: { ...bumpFiles('0.6.1', 'beta'), 'openspec/changes/beta/release.md': noteOf('beta', 'a', 'major'), ...unnumberedAdr('beta') },
  }, { config: 'schema: devkit-lite\n' });
  assert.equal(run(root, '--merge', heads.alpha, '--json').code, 0);
  const r = run(root, '--merge', heads.beta, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(r.out.mode, 'merge');
  assert.equal('change' in r.out, false, 'no noted change is named: the old rule ran');
  assert.equal('adrs' in r.out, false);
  assert.equal(git(root, 'log', '-1', '--format=%s'), joinMessage(heads.beta));
  assert.equal(versionOf(root, 'plugins/a/.claude-plugin/plugin.json'), '0.7.1', 'beta\'s own patch above the train\'s 0.7.0, not the note\'s major');
  assert.equal(metaOf(root), '0.7.1');
  const cl = read(root, 'CHANGELOG.md');
  assert.ok(cl.indexOf('## 0.7.1 — beta') >= 0 && cl.indexOf('## 0.7.1 — beta') < cl.indexOf('## 0.7.0 — alpha'), cl);
  assert.equal(read(root, 'docs/adr/beta.md'), '# ADR [beta]: beta\n', 'the ADR keeps its unnumbered name');
  assert.equal(read(root, 'docs/beta.md'), 'See ADR [beta] (adr/beta.md).\n');
  assert.equal(git(root, 'status', '--porcelain'), '');
  headsKept(root, heads);
});

test('release-note AC-7 join: a citation of an ADR neither the base nor an earlier join numbered exits 2 naming the slug and leaves the train as it was', (t) => {
  realGit(t);
  const { root, heads } = notedJoinRepo({ beta: { 'openspec/changes/beta/release.md': noteOf('beta'), 'docs/beta.md': 'Amends ADR [gamma].\n' } });
  const tip = git(root, 'rev-parse', 'HEAD');
  const r = run(root, '--merge', heads.beta, '--json');
  assert.equal(r.code, 2, r.stderr + r.stdout);
  assert.equal(r.out.resolved, false);
  assert.equal(r.out.mode, 'merge');
  assert.match(r.out.error, /ADR \[gamma\] is cited but has not landed/);
  assert.deepEqual(r.out.conflicts, [], 'no path: the train takes the error as the reason the change left');
  assert.equal(git(root, 'rev-parse', 'HEAD'), tip);
  assert.ok(noMerge(root));
  assert.equal(git(root, 'status', '--porcelain'), '');
});

// train-citation-scan-added-lines AC-1: the invariant is "an example the base already holds in a file the head edits refuses no join"; the
// layer that owns it is the join (release-merge.mjs --merge); its suite is this file.
test('train-citation-scan-added-lines AC-1 join: a citation the base already holds in a file the head edits does not refuse the join', (t) => {
  realGit(t);
  const spec = 'Example: ADR [feat].\nA new line.\n';
  const { root, heads } = notedJoinRepo(
    { beta: { 'openspec/changes/beta/release.md': noteOf('beta'), 'docs/spec.md': spec } },
    { initial: { 'docs/spec.md': 'Example: ADR [feat].\n' } },
  );
  const r = run(root, '--merge', heads.beta, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(read(root, 'docs/spec.md'), spec);
});

// train-citation-scan-added-lines AC-2: the invariant is "a line the head adds to a file the base holds, citing an ADR the base has not
// numbered, refuses the join and leaves the train as it was"; the layer that owns it is the join (release-merge.mjs --merge); its suite is
// this file.
test('train-citation-scan-added-lines AC-2 join: a line the head adds to a file the base holds, citing an ADR the base has not numbered, refuses the join', (t) => {
  realGit(t);
  const { root, heads } = notedJoinRepo(
    { beta: { 'openspec/changes/beta/release.md': noteOf('beta'), 'docs/spec.md': 'Keep.\nAmends ADR [other].\n' } },
    { initial: { 'docs/spec.md': 'Keep.\n' } },
  );
  const tip = git(root, 'rev-parse', 'HEAD');
  const r = run(root, '--merge', heads.beta, '--json');
  assert.equal(r.code, 2, r.stderr + r.stdout);
  assert.match(r.out.error, /^ADR \[other\] is cited but has not landed on the train; it lands with its own change/);
  assert.equal(git(root, 'rev-parse', 'HEAD'), tip);
  assert.equal(git(root, 'status', '--porcelain'), '');
});

test('release-note AC-7 join: a citation of an ADR an earlier join of the train numbered is rewritten to that number', (t) => {
  realGit(t);
  const { root, heads } = notedJoinRepo({
    alpha: { 'openspec/changes/alpha/release.md': 'packs: []\n', ...unnumberedAdr('alpha') },
    beta: { 'openspec/changes/beta/release.md': 'packs: []\n', 'docs/beta.md': 'Amends ADR [alpha].\n' },
  });
  for (const id of ['alpha', 'beta']) assert.equal(run(root, '--merge', heads[id], '--json').code, 0, id);
  assert.equal(read(root, 'docs/beta.md'), 'Amends ADR 0001.\n');
});

// Found by the dogfood (task 8.1): a citation never lives in a test file or a fixture (D-18), so the join neither gives back nor renumbers an
// `ADR <NNNN>` or `ADR [<x>]` literal in a test file or a fixture.
test('release-note AC-7 join: a head numbered before the train is renumbered in its Markdown citations, and its test-file literals stay as written', (t) => {
  realGit(t);
  const src = "const a = 'ADR 0001';\nconst b = 'ADR [beta] in docs/adr/beta.md';\n";
  const { root, heads } = notedJoinRepo({
    alpha: { 'openspec/changes/alpha/release.md': 'packs: []\n', ...unnumberedAdr('alpha') },
    beta: {
      'openspec/changes/beta/release.md': 'packs: []\n',
      'openspec/changes/beta/decisions.md': '# Decisions\n\n- ADR: `docs/adr/beta.md`\n',
      'docs/adr/0001-beta.md': '# ADR 0001: beta\n',
      'docs/beta.md': 'See ADR 0001 (adr/0001-beta.md).\n',
      'src/beta.test.mjs': src,
    },
  });
  for (const id of ['alpha', 'beta']) {
    const r = run(root, '--merge', heads[id], '--json');
    assert.equal(r.code, 0, `${id}: ${r.stderr}${r.stdout}`);
  }
  assert.equal(read(root, 'docs/adr/0002-beta.md'), '# ADR 0002: beta\n');
  assert.equal(read(root, 'docs/beta.md'), 'See ADR 0002 (adr/0002-beta.md).\n');
  assert.equal(read(root, 'src/beta.test.mjs'), src);
});

// Review round 1 (adr-reviewer F1, D-18): a source file holds citations as a Markdown file does, so the join gives its numbers back and
// renumbers them; a binary file holds none and keeps its bytes.
test('release-note AC-7 join: a source file\'s citation of a head numbered before the train is given back and renumbered', (t) => {
  realGit(t);
  const blob = Buffer.concat([Buffer.from('ADR 0001 (docs/adr/0001-beta.md)'), Buffer.from([0, 1, 2, 255])]);
  const { root, heads } = notedJoinRepo({
    alpha: { 'openspec/changes/alpha/release.md': 'packs: []\n', ...unnumberedAdr('alpha') },
    beta: {
      'openspec/changes/beta/release.md': 'packs: []\n',
      'openspec/changes/beta/decisions.md': '# Decisions\n\n- ADR: `docs/adr/beta.md`\n',
      'docs/adr/0001-beta.md': '# ADR 0001: beta\n',
      'src/beta.mjs': '// the rule of ADR 0001 (docs/adr/0001-beta.md)\n',
      'assets/beta.bin': blob,
    },
  });
  for (const id of ['alpha', 'beta']) {
    const r = run(root, '--merge', heads[id], '--json');
    assert.equal(r.code, 0, `${id}: ${r.stderr}${r.stdout}`);
  }
  assert.equal(read(root, 'docs/adr/0002-beta.md'), '# ADR 0002: beta\n');
  assert.equal(read(root, 'src/beta.mjs'), '// the rule of ADR 0002 (docs/adr/0002-beta.md)\n');
  assert.deepEqual(readFileSync(join(root, 'assets/beta.bin')), blob);
});

// ---------------------------------------------------------------- the roadmap tick (P7)

test('delivery-train roadmap: two neighbouring ticks of the change are written onto the base', () => {
  const mergeBase = '# R\n- [ ] a\n- [ ] b\n- [ ] c\n- [ ] d\n';
  const change = '# R\n- [x] a\n- [x] b\n- [ ] c\n- [ ] d\n';
  const base = '# R\n- [ ] a\n- [ ] b\n- [x] c\n- [ ] d\n- [ ] e\n';
  assert.equal(release.resolveRoadmapTicks({ mergeBase, change, base }), '# R\n- [x] a\n- [x] b\n- [x] c\n- [ ] d\n- [ ] e\n');
});

test('delivery-train roadmap: a tick of a line the base already ticked changes nothing', () => {
  const mergeBase = '- [ ] a\n- [ ] b\n';
  const change = '- [x] a\n- [ ] b\n';
  const base = '- [x] a\n- [x] b\n';
  assert.equal(release.resolveRoadmapTicks({ mergeBase, change, base }), base);
});

test('delivery-train roadmap: a reworded, added, removed, unticked or unknown line throws', () => {
  const mergeBase = '- [ ] a\n- [ ] b\n';
  const base = '- [ ] a\n- [ ] b\n';
  const throws = (change, baseText = base) => assert.throws(() => release.resolveRoadmapTicks({ mergeBase, change, base: baseText }), { name: 'ReleaseError' }, change);
  throws('- [x] a renamed\n- [ ] b\n');
  throws('- [x] a\n- [ ] b\n- [ ] c\n');
  throws('- [x] a\n');
  throws('- [ ] a\n- [x] b\n', '- [ ] a\n');
  throws('- [x] a\n- [ ] b\n', '- [ ] b\n');
  assert.throws(() => release.resolveRoadmapTicks({ mergeBase: '- [x] a\n', change: '- [ ] a\n', base: '- [x] a\n' }), { name: 'ReleaseError' }, 'an untick');
});

test('delivery-train roadmap: a missing final newline is kept as the base has it', () => {
  const mergeBase = '- [ ] a\n- [ ] b';
  const change = '- [x] a\n- [ ] b';
  assert.equal(release.resolveRoadmapTicks({ mergeBase, change, base: '- [ ] a\n- [ ] b' }), '- [x] a\n- [ ] b');
  assert.equal(release.resolveRoadmapTicks({ mergeBase, change, base: '- [ ] a\n- [ ] b\n' }), '- [x] a\n- [ ] b\n');
});

const stagesOf = (mergeBase, theirs, ours) => () => ({ base: mergeBase, ours, theirs });

test('delivery-train roadmap: classifyConflict resolves a tick conflict only with the resolver, and returns roadmapMerged', () => {
  const mergeBase = '- [ ] a\n- [ ] b\n';
  const stages = stagesOf(mergeBase, '- [ ] a\n- [x] b\n', '- [x] a\n- [ ] b\n');
  const none = release.classifyConflict(['openspec/roadmap.md'], stages);
  assert.deepEqual(none, { blocking: ['openspec/roadmap.md'], pinMerged: null });
  assert.equal(none.roadmapMerged, null, 'without a resolver the field is null');
  const resolved = release.classifyConflict(['openspec/roadmap.md'], stages, { roadmap: release.resolveRoadmapTicks });
  assert.deepEqual(resolved.blocking, []);
  assert.equal(resolved.roadmapMerged, '- [x] a\n- [x] b\n');
  const reworded = release.classifyConflict(['openspec/roadmap.md'], stagesOf(mergeBase, '- [ ] a\n- [x] b!\n', '- [x] a\n- [ ] b\n'), { roadmap: release.resolveRoadmapTicks });
  assert.deepEqual(reworded.blocking, ['openspec/roadmap.md']);
  assert.equal(reworded.roadmapMerged, null);
});

const ticks = (a, b) => `# Roadmap\n\n## Round 1\n- [${a}] alpha\n- [${b}] beta\n- [ ] gamma\n`;

test('delivery-train roadmap: --merge resolves a tick conflict by rule and a reworded line is blocking', (t) => {
  realGit(t);
  const ok = joinRepo({ extraTrain: { 'openspec/roadmap.md': ticks('x', ' ') }, extraChange: { 'openspec/roadmap.md': ticks(' ', 'x') } });
  const r = run(ok.root, '--merge', ok.rev, '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.ok(r.out.conflicts.includes('openspec/roadmap.md'));
  assert.equal(read(ok.root, 'openspec/roadmap.md'), ticks('x', 'x'));
  assert.equal(git(ok.root, 'status', '--porcelain'), '');

  const bad = joinRepo({ extraTrain: { 'openspec/roadmap.md': ticks('x', ' ') }, extraChange: { 'openspec/roadmap.md': ticks(' ', 'x').replace('beta', 'beta renamed') } });
  const tip = git(bad.root, 'rev-parse', 'HEAD');
  const refused = run(bad.root, '--merge', bad.rev, '--json');
  assert.equal(refused.code, 2, refused.stderr + refused.stdout);
  assert.ok(refused.out.conflicts.includes('openspec/roadmap.md'));
  assert.equal(git(bad.root, 'rev-parse', 'HEAD'), tip);
  assert.ok(noMerge(bad.root));
});

// `change` is the branch under work and origin/main the train's tip, the orientation of --base.
function baseRepo() {
  const { root, tip, rev } = joinRepo({ extraTrain: { 'openspec/roadmap.md': ticks('x', ' ') }, extraChange: { 'openspec/roadmap.md': ticks(' ', 'x') } });
  git(root, 'update-ref', 'refs/remotes/origin/main', tip);
  git(root, 'checkout', '-q', 'change');
  return { root, rev, tip };
}

test('delivery-train roadmap: --base resolves a tick conflict only under --roadmap-ticks, and exits 2 without it', (t) => {
  realGit(t);
  const without = baseRepo();
  const head = git(without.root, 'rev-parse', 'HEAD');
  const refused = run(without.root, '--base', 'main', '--json');
  assert.equal(refused.code, 2, refused.stderr + refused.stdout);
  assert.deepEqual(refused.out.conflicts, ['openspec/roadmap.md']);
  assert.equal(git(without.root, 'rev-parse', 'HEAD'), head);
  assert.ok(noMerge(without.root));

  const flagged = baseRepo();
  const r = run(flagged.root, '--base', 'main', '--roadmap-ticks', '--json');
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(read(flagged.root, 'openspec/roadmap.md'), ticks('x', 'x'));
  assert.equal(git(flagged.root, 'rev-parse', 'HEAD^2'), flagged.tip);
  assert.equal(git(flagged.root, 'log', '-1', '--format=%s'), 'chore(release): merge origin/main and renumber the release above it');
  assert.equal('mode' in r.out, false, '--base keeps its JSON');
});

test('delivery-train roadmap: --base keeps its resolved JSON keys as they are', (t) => {
  realGit(t);
  const { root } = baseRepo();
  const r = run(root, '--base', 'main', '--roadmap-ticks', '--json');
  assert.deepEqual(Object.keys(r.out), ['resolved', 'oldHead', 'newHead', 'versions', 'files']);
});

// kept so the render helper and the message table are exercised by name in this suite
test('delivery-train config: both languages carry the same train keys', () => {
  for (const key of ['train-model', 'train-no-model', 'setting.delivery-train']) {
    assert.ok(MESSAGES.en[key] && MESSAGES['pt-BR'][key], key);
  }
});

// ---------------------------------------------------------------- P5 parseTrainRecord

test('delivery-train record: a full record parses into its facts, its tables and the failure of a red change', () => {
  const text = recordText({
    boarded: [{ id: 'alpha', number: 81, head: H('1') }, { kind: 'archive', id: 'gamma', number: 85, head: H('2'), at: '2026-11-23T10:05:00Z' }],
    left: [{ id: 'beta', number: 83, head: H('3'), why: 'conflict', detail: '`plugins/x/hooks/a.mjs`' }, { id: 'delta', number: 84, head: H('4'), why: 'red' }],
    runs: [{ changes: 'alpha, gamma, delta', head: H('5'), result: 'failed' }],
    failures: { delta: 'not ok 1 - delta\n## Boarded\n| 9 | nope |' },
  });
  assert.deepEqual(deliver.parseTrainRecord(text), {
    n: 4, base: 'main', result: 'passed', baseSha: H('a'), suite: SUITE, ranAt: H('b'),
    boarded: [
      { order: 1, kind: 'change', id: 'alpha', number: 81, head: H('1'), at: '2026-11-23T10:00:00Z' },
      { order: 2, kind: 'archive', id: 'gamma', number: 85, head: H('2'), at: '2026-11-23T10:05:00Z' },
    ],
    left: [
      { kind: 'change', id: 'beta', number: 83, head: H('3'), why: 'conflict', detail: '`plugins/x/hooks/a.mjs`', failure: null },
      { kind: 'change', id: 'delta', number: 84, head: H('4'), why: 'red', detail: 'Failure of `delta`, below', failure: 'not ok 1 - delta\n## Boarded\n| 9 | nope |' },
    ],
  });
});

test('delivery-train record: a record with no left entries has an empty left list', () => {
  const r = deliver.parseTrainRecord(recordText({ boarded: [{ id: 'alpha', number: 81, head: H('1') }] }));
  assert.deepEqual(r.left, []);
  assert.equal(r.boarded.length, 1);
});

test('delivery-train record: an empty file, a missing header and a wrong header are errors', () => {
  assert.match(deliver.parseTrainRecord('').error, /empty/);
  assert.match(deliver.parseTrainRecord('\n\n').error, /empty/);
  assert.match(deliver.parseTrainRecord('# Train 4\n').error, /devkit-train/);
  assert.match(deliver.parseTrainRecord(recordText({ boarded: [{ id: 'a', number: 1, head: H('1') }] }).replace('devkit-train', 'devkit-other')).error, /devkit-train/);
});

test('delivery-train record: a fence that opens and never closes is an error', () => {
  const text = `${recordText({ boarded: [{ id: 'a', number: 1, head: H('1') }] })}\n## Failure of \`a\`\n\n\`\`\`text\nnever closed\n`;
  assert.match(deliver.parseTrainRecord(text).error, /fence/);
});

test('delivery-train record: no Boarded table, or an empty one, is an error', () => {
  assert.match(deliver.parseTrainRecord('<!-- devkit-train n=4 base=main result=passed -->\n# Train 4\n\n- Result: passed\n').error, /Boarded/);
  assert.match(deliver.parseTrainRecord(recordText({ boarded: [] })).error, /Boarded/);
});

test('delivery-train record: a bad head, kind, order or why is an error naming it', () => {
  const ok = recordText({ boarded: [{ id: 'a', number: 1, head: H('1') }, { id: 'b', number: 2, head: H('2') }], left: [{ id: 'c', number: 3, head: H('3'), why: 'conflict' }] });
  assert.equal(deliver.parseTrainRecord(ok).error, undefined);
  assert.match(deliver.parseTrainRecord(ok.replace(H('1'), 'abc123')).error, /head/);
  assert.match(deliver.parseTrainRecord(ok.replace('| change | `a`', '| feature | `a`')).error, /kind/);
  assert.match(deliver.parseTrainRecord(ok.replace('| 2 | change |', '| 3 | change |')).error, /order/);
  assert.match(deliver.parseTrainRecord(ok.replace('| conflict |', '| broken |')).error, /why/);
});

// ---------------------------------------------------------------- P3 boarding: the rows of a change

test('delivery-train P3 T9: a change with all its items met boards, in trunk-auto and in trunk', (t) => {
  realGit(t);
  for (const model of ['trunk-auto', 'trunk']) {
    const p = project({ model });
    addChange(p, 'feat');
    const state = p.state('feat');
    const next = deliver.nextStep(state);
    assert.equal(next.step, 'boarded', model);
    assert.equal(state.train.suite, SUITE, model);
    assert.deepEqual(state.train.parts, PARTS, model);
    assert.equal(state.train.kind, 'change');
    assert.deepEqual([state.train.onTrain, state.train.carried, state.train.left], [null, null, null], model);
  }
});

test('delivery-train P3 T1: auto-merge found on a change of a train project is disabled first, in trunk-auto and in trunk', (t) => {
  realGit(t);
  for (const model of ['trunk-auto', 'trunk']) {
    const p = project({ model });
    const { number } = addChange(p, 'feat');
    p.sim.setAutoMerge(number, 'squash');
    const next = p.next('feat');
    assert.deepEqual([next.step, next.number], ['disable-auto-merge', number], model);
    p.sim.setAutoMerge(number, null);
    assert.equal(p.next('feat').step, 'boarded', model);
  }
});

test('delivery-train P3 T1: auto-merge on disables even before the contract is met', (t) => {
  realGit(t);
  const p = project();
  const { number, wt } = addChange(p, 'feat');
  p.sim.setAutoMerge(number, 'merge');
  put(wt, { 'src/feat.txt': 'changed\n' });
  commitAll(wt, 'code after evidence');
  assert.equal(p.next('feat').step, 'disable-auto-merge');
});

test('delivery-train P3 T9: a change of a train project is never told to enable auto-merge, update its branch or wait for a merge', (t) => {
  realGit(t);
  for (const model of ['trunk-auto', 'trunk']) {
    const p = project({ model });
    const { number } = addChange(p, 'feat');
    const seen = [];
    for (const mutate of [() => {}, () => p.sim.setChecks(number, PENDING), () => p.sim.setPr(number, { mergeStateStatus: 'BEHIND' }), () => p.sim.setPr(number, { mergeable: 'CONFLICTING' })]) {
      mutate();
      seen.push(p.next('feat').step);
    }
    assert.deepEqual(seen, ['boarded', 'boarded', 'boarded', 'boarded'], model);
  }
});

test('delivery-train P3 T4: a change with no pull request opens one, as before the train', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat', { pr: false });
  assert.equal(p.next('feat').step, 'open-pr');
});

test('delivery-train P3 T5: pending checks board', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  p.sim.setChecks(number, PENDING);
  assert.equal(p.next('feat').step, 'boarded');
});

test('delivery-train P3 T5: a failing check does not board, and the next step fixes it', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  p.sim.setChecks(number, [CHECK('check', 'fail'), CHECK('devkit-reviews', 'pass')]);
  const next = p.next('feat');
  assert.equal(next.step, 'fix-checks');
  assert.deepEqual(next.failing.map((f) => f.name), ['check']);
});

test('delivery-train P3 T5: a pull request behind the base boards, and one in conflict with it boards too', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  assert.equal(p.next('feat').step, 'boarded', 'behind');
  p.sim.setPr(number, { mergeStateStatus: 'DIRTY', mergeable: 'CONFLICTING' });
  assert.equal(p.next('feat').step, 'boarded', 'in conflict');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND', mergeable: 'CONFLICTING' });
  assert.equal(p.next('feat').step, 'boarded', 'behind and in conflict');
});

test('delivery-train P3 T5: in trunk a conflict boards too and a project without the train still stops on it', (t) => {
  realGit(t);
  const trunk = project({ model: 'trunk' });
  const a = addChange(trunk, 'feat');
  trunk.sim.setPr(a.number, { mergeable: 'CONFLICTING' });
  assert.equal(trunk.next('feat').step, 'boarded');
  const off = project({ model: 'trunk', train: null });
  const b = addChange(off, 'feat');
  off.sim.setPr(b.number, { mergeable: 'CONFLICTING' });
  const next = off.next('feat');
  assert.deepEqual([next.step, next.conflict], ['blocked', true]);
});

test('delivery-train P3 T6: local commits not pushed, and uncommitted files of the change folder, push', (t) => {
  realGit(t);
  const p = project();
  const { wt } = addChange(p, 'feat');
  put(wt, { 'openspec/changes/feat/notes.md': 'notes\n' });
  assert.equal(p.next('feat').step, 'push', 'uncommitted');
  commitAll(wt, 'notes');
  assert.equal(p.next('feat').step, 'push', 'ahead of the pull request');
});

test('delivery-train P3 T6: a closed pull request is blocked, as before the train', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  p.sim.close(number);
  const next = p.next('feat');
  assert.equal(next.step, 'blocked');
  assert.match(next.reason, /closed/);
});

test('delivery-train P3 T7: an incomplete body, a failing check and a conversation to answer come before boarding', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  p.sim.setPr(number, { body: 'feat\n' });
  assert.equal(p.next('feat').step, 'edit-pr-body');
  const state = { ...p.state('feat') };
  const talk = { ...state.items[6], status: 'open', details: { threads: [{ id: 't1' }], comments: [], changesRequested: [], waiting: [] } };
  const answering = { ...state, items: state.items.map((i, k) => (k === 6 ? talk : k === 7 ? { ...i, status: 'met' } : i)) };
  assert.equal(deliver.nextStep(answering).step, 'answer');
});

test('delivery-train P3 T9: a push after boarding unboards, and the next step records the evidence again', (t) => {
  realGit(t);
  const p = project();
  const { wt } = addChange(p, 'feat');
  assert.equal(p.next('feat').step, 'boarded');
  put(wt, { 'src/feat.txt': 'changed after boarding\n' });
  commitAll(wt, 'code after boarding');
  assert.equal(p.next('feat').step, 'verify');
});

test('delivery-train P3 T2: a change left by an open train waits on GitHub naming that pull request', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  const train = launchTrain(p, 4, { boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number: p.changes.feat.number, head: headOf(p, 'feat'), why: 'red' }], failures: { feat: 'boom' } });
  const state = p.state('feat');
  const next = deliver.nextStep(state);
  assert.deepEqual([next.step, next.number, next.train], ['wait-train', train.number, 4]);
  assert.deepEqual(state.train.left, { n: 4, number: train.number, state: 'OPEN', why: 'red', detail: 'Failure of `feat`, below', failure: 'boom' });
});

test('delivery-train P3 T3: a change left by a train that merged or closed goes back to the implementer with the record\'s facts', (t) => {
  realGit(t);
  for (const ending of [{ merged: true }, { closed: true }]) {
    const p = project();
    addChange(p, 'feat');
    const train = launchTrain(p, 4, { boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number: p.changes.feat.number, head: headOf(p, 'feat'), why: 'conflict', detail: '`src/a.mjs`, `src/b.mjs`' }] }, ending);
    const next = p.next('feat');
    assert.equal(next.step, 'rejoin-train', JSON.stringify(ending));
    assert.deepEqual([next.number, next.train, next.why, next.paths], [train.number, 4, 'conflict', ['src/a.mjs', 'src/b.mjs']]);
  }
});

test('delivery-train P3 T3: a red leaver carries the failure to the implementer', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  launchTrain(p, 4, { boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number: p.changes.feat.number, head: headOf(p, 'feat'), why: 'red' }], failures: { feat: 'not ok 7 - feat' } }, { merged: true });
  const next = p.next('feat');
  assert.deepEqual([next.step, next.why, next.failure], ['rejoin-train', 'red', 'not ok 7 - feat']);
  // Found by the real run (AC-12): the detail of a red leaver is "Failure of `feat`, below", whose backticks named the change
  // as if it were a path to resolve in the brief the implementer gets.
  assert.deepEqual(next.paths, [], 'a red change has no conflicting paths');
});

// ---------------------------------------------------------------- a change the owner held off a train (train-draft-boarding D-7, D-8)

// A project whose change `feat` train 4 lists as left `held` at `head` (its own head when not given).
function heldChange(ending = {}, { head = null } = {}) {
  const p = project();
  const { number } = addChange(p, 'feat');
  const launched = launchTrain(p, 4, { boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number, head: head ?? headOf(p, 'feat'), why: 'held', detail: 'red on its own head' }] }, ending);
  return { p, launched };
}

// Invariant: a held change waits while the train that held it is open. Layer: the delivery checker. Suite: delivery-train-boarding.test.mjs.
test('delivery-train held T7: a change held at its head waits while that train is open', (t) => {
  realGit(t);
  const { p, launched } = heldChange();
  const next = p.next('feat');
  assert.deepEqual([next.step, next.number, next.train], ['wait-train', launched.number, 4]);
});

// Invariant: once that train ends, a held change goes back to its cycle with the owner's reason and nothing to resolve.
// Layer: the delivery checker. Suite: delivery-train-boarding.test.mjs.
test('delivery-train held T8: after its train merged or closed a held change rejoins with the owner\'s reason, no paths and no failure', (t) => {
  realGit(t);
  for (const ending of [{ merged: true }, { closed: true }]) {
    const { p, launched } = heldChange(ending);
    const next = p.next('feat');
    assert.deepEqual([next.step, next.number, next.train, next.why, next.held], ['rejoin-train', launched.number, 4, 'held', 'red on its own head'], JSON.stringify(ending));
    assert.deepEqual([next.paths, next.failure], [[], null]);
    assert.match(next.reason, /\(the owner held it: red on its own head\)/);
  }
});

// Invariant: a held entry applies to the head it lists only. Layer: the delivery checker. Suite: delivery-train-boarding.test.mjs.
test('delivery-train held T9: a held entry at an older head no longer applies, and the change boards', (t) => {
  realGit(t);
  const { p } = heldChange({ merged: true }, { head: H('9') });
  assert.equal(p.next('feat').step, 'boarded');
});

// Invariant: the record's Left table takes `held` beside `conflict` and `red`, and no other why.
// Layer: the record parser, pure. Suite: delivery-train-boarding.test.mjs.
test('delivery-train held T10: the record parser reads a held row and refuses an unknown why', () => {
  const text = recordText({ boarded: [{ id: 'a', number: 1, head: H('1') }], left: [{ id: 'c', number: 3, head: H('3'), why: 'held', detail: 'red on its own head' }] });
  assert.deepEqual(deliver.parseTrainRecord(text).left, [{ kind: 'change', id: 'c', number: 3, head: H('3'), why: 'held', detail: 'red on its own head', failure: null }]);
  assert.equal(deliver.parseTrainRecord(text.replace('| held |', '| parked |')).error, 'Left row 1: the why "parked" is not conflict, red or held');
});

test('delivery-train P3 T8: a change on an open train ends on GitHub naming the train\'s pull request', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  const train = launchTrain(p, 4, { boarded: [boardedOf(p, 'feat')] });
  const state = p.state('feat');
  const next = deliver.nextStep(state);
  assert.deepEqual([next.step, next.number, next.train], ['on-train', train.number, 4]);
  assert.deepEqual(state.train.onTrain, { n: 4, number: train.number, url: `https://github.com/o/r/pull/${train.number}` });
});

test('delivery-train P3 T9: a train that left the change at an older head does not apply, and it boards again', (t) => {
  realGit(t);
  const p = project();
  const { wt, number } = addChange(p, 'feat');
  launchTrain(p, 4, { boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number, head: H('9'), why: 'red' }], failures: { feat: 'boom' } });
  assert.equal(p.next('feat').step, 'boarded');
  assert.equal(git(wt, 'rev-parse', 'HEAD').length, 40);
});

test('delivery-train P3 T9: a closed train that carried the change is not under way, so the change boards again', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  launchTrain(p, 4, { boarded: [boardedOf(p, 'feat')] }, { closed: true });
  assert.equal(p.next('feat').step, 'boarded');
});

// ---------------------------------------------------------------- a draft pull request (train-draft-boarding D-2)

const asDraft = (p, id = 'feat') => p.sim.setPr(p.changes[id].number, { isDraft: true });
const ghWrites = (calls) => calls.filter((c) => (c[0] === 'pr' && !['view', 'list', 'checks'].includes(c[1])) || c.includes('--method') || c.includes('-X'));

// Invariant: a draft pull request that meets every boarding item does not board; its step names it and writes nothing to GitHub.
// Layer: the delivery checker on real git and the simulated GitHub. Suite: delivery-train-boarding.test.mjs.
test('delivery-train draft T1: a draft change with every item met gets draft-pr with its number, and no gh write', (t) => {
  realGit(t);
  for (const model of ['trunk-auto', 'trunk']) {
    const p = project({ model });
    const { number } = addChange(p, 'feat');
    asDraft(p);
    const before = p.sim.calls().length;
    const next = p.next('feat');
    assert.deepEqual([next.step, next.number], ['draft-pr', number], model);
    assert.match(next.reason, new RegExp(`pull request #${number} is a draft`));
    assert.deepEqual(ghWrites(p.sim.calls().slice(before)), [], model);
    const run = deliver.main(['feat', '--json'], p.env, p.changes.feat.wt);
    assert.deepEqual([run.code, JSON.parse(run.stdout).summary], [1, `draft: waiting for the owner to mark pull request #${number} ready for review`], model);
  }
});

// Invariant: a pull request GitHub reports as not a draft boards as before. Layer: the delivery checker. Suite: delivery-train-boarding.test.mjs.
test('delivery-train draft T2: the same change, not a draft, boards', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  p.sim.setPr(number, { isDraft: false });
  assert.equal(p.next('feat').step, 'boarded');
});

// Invariant: an earlier row wins over the draft. Layer: the delivery checker. Suite: delivery-train-boarding.test.mjs.
test('delivery-train draft T3: a draft with a failing check gets fix-checks', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  asDraft(p);
  p.sim.setChecks(number, [CHECK('check', 'fail'), CHECK('devkit-reviews', 'pass')]);
  assert.equal(p.next('feat').step, 'fix-checks');
});

// Invariant: a draft already carried by an open train stays on it. Layer: the delivery checker. Suite: delivery-train-boarding.test.mjs.
test('delivery-train draft T4: a draft carried by an open train at its head stays on-train', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  asDraft(p);
  const carried = launchTrain(p, 4, { boarded: [boardedOf(p, 'feat')] });
  const next = p.next('feat');
  assert.deepEqual([next.step, next.number], ['on-train', carried.number]);
});

// Invariant: without the train key a draft changes no step. Layer: the delivery checker. Suite: delivery-train-boarding.test.mjs.
test('delivery-train draft T5: without the train key a draft gets the step of the same pull request not a draft', (t) => {
  realGit(t);
  const p = project({ train: null });
  addChange(p, 'feat');
  const ready = p.next('feat');
  asDraft(p);
  const draft = p.next('feat');
  assert.notEqual(draft.step, 'draft-pr');
  assert.deepEqual(draft, ready);
});

test('delivery-train P3 T2: GitHub silent on a train record is a blocked read, never a boarding', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  launchTrain(p, 4, { boarded: [boardedOf(p, 'feat')] });
  const gh = (args, opts) => (args[0] === 'api' && /contents\/openspec\/trains\//.test(args[1]) ? { status: 1, stdout: '', stderr: 'HTTP 502: bad gateway' } : p.sim.gh(p.changes.feat.wt)(args, opts));
  const state = deliver.collectState(p.changes.feat.wt, 'feat', { env: p.env, gh });
  assert.match(state.train.error, /502/);
  const next = deliver.nextStep(state);
  assert.equal(next.step, 'blocked');
  assert.match(next.reason, /train/);
});

// Invariant: a train project asks `isDraft` and carries it on its pull request; a project without the key does neither (train-draft-boarding D-1).
// Layer: the delivery checker's gh calls and its collected state. Suite: delivery-train-boarding.test.mjs.
test('delivery-train P3 fields: with the key a trunk project asks the merge fields and can see auto-merge on; without it, today\'s', (t) => {
  realGit(t);
  const prFields = (log) => log.filter((c) => c[0] === 'pr' && (c[1] === 'view' || (c[1] === 'list' && c.includes('--head')))).map((c) => c[c.indexOf('--json') + 1]);
  const MERGE_FIELDS = 'number,url,state,headRefOid,baseRefName,mergeable,body,autoMergeRequest,mergeStateStatus,isDraft';
  const PR_FIELDS = 'number,url,state,headRefOid,baseRefName,mergeable,body';
  const on = project({ model: 'trunk' });
  addChange(on, 'feat');
  on.next('feat');
  assert.ok(prFields(on.sim.calls()).length > 0);
  assert.deepEqual([...new Set(prFields(on.sim.calls()))], [MERGE_FIELDS]);
  const off = project({ model: 'trunk', train: null });
  addChange(off, 'feat');
  off.next('feat');
  assert.deepEqual([...new Set(prFields(off.sim.calls()))], [PR_FIELDS]);
  assert.equal(on.state('feat').pr.isDraft, false);
  on.sim.setPr(on.changes.feat.number, { isDraft: true });
  assert.equal(on.state('feat').pr.isDraft, true);
  const merging = project({ train: null });
  addChange(merging, 'feat');
  merging.sim.setPr(merging.changes.feat.number, { isDraft: true });
  assert.equal('isDraft' in merging.state('feat').pr, false, 'a project without the key reads the field and does not carry it');
});

test('delivery-train P3 fields: trunk-auto asks the merge fields with and without the key', (t) => {
  realGit(t);
  const fields = (p) => [...new Set(p.sim.calls().filter((c) => c[0] === 'pr' && (c[1] === 'view' || (c[1] === 'list' && c.includes('--head')))).map((c) => c[c.indexOf('--json') + 1]))];
  const on = project();
  addChange(on, 'feat');
  on.next('feat');
  const off = project({ train: null });
  addChange(off, 'feat');
  off.next('feat');
  assert.deepEqual(fields(on), fields(off));
  assert.match(fields(on)[0], /autoMergeRequest/);
});

test('delivery-train P3 fields: a trunk project without the key makes exactly the gh calls it made before the train', (t) => {
  realGit(t);
  const off = project({ model: 'trunk', train: null });
  addChange(off, 'feat');
  const before = off.sim.calls().length;
  const state = off.state('feat');
  const calls = off.sim.calls().slice(before).map((c) => c.join(' '));
  assert.equal('train' in state, false);
  assert.deepEqual(calls.filter((c) => /^pr (view|list)/.test(c)), [
    'pr view --json number,url,state,headRefOid,baseRefName,mergeable,body',
    'pr list --head feat --state all --limit 10 --json number,url,state,headRefOid,baseRefName,mergeable,body',
  ]);
  assert.equal(calls.some((c) => /train/.test(c)), false, calls.join('\n'));
});

// ---------------------------------------------------------------- P4 trainFacts

const ghOf = (p, id = 'feat') => p.sim.gh(p.changes[id].wt);
const factsOf = (p, id = 'feat', extra = {}) => deliver.trainFacts(ghOf(p, id), p.changes[id].wt, id, { suite: SUITE, prHead: headOf(p, id), kind: 'change', ...extra });

test('delivery-train P4 trainFacts: on an open train, carried by a merged one, left on an open one and left on a closed one', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  const open = launchTrain(p, 4, { boarded: [boardedOf(p, 'feat')] });
  assert.deepEqual(factsOf(p).onTrain, { n: 4, number: open.number, url: `https://github.com/o/r/pull/${open.number}` });
  assert.equal(factsOf(p).carried, null);

  const q = project();
  addChange(q, 'feat');
  const merged = launchTrain(q, 4, { boarded: [boardedOf(q, 'feat')] }, { merged: true });
  const facts = factsOf(q);
  assert.equal(facts.onTrain, null);
  assert.deepEqual([facts.carried.n, facts.carried.number], [4, merged.number]);
  assert.match(facts.carried.mergeCommit, /^[0-9a-f]{40}$/);

  const r = project();
  addChange(r, 'feat');
  const leftOpen = launchTrain(r, 4, { boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number: r.changes.feat.number, head: headOf(r, 'feat'), why: 'conflict', detail: '`a`' }] });
  assert.deepEqual(factsOf(r).left, { n: 4, number: leftOpen.number, state: 'OPEN', why: 'conflict', detail: '`a`', failure: null });

  const s = project();
  addChange(s, 'feat');
  launchTrain(s, 4, { boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number: s.changes.feat.number, head: headOf(s, 'feat'), why: 'conflict' }] }, { closed: true });
  assert.equal(factsOf(s).left.state, 'CLOSED');
});

test('delivery-train P4 trainFacts: a record at another head, another kind or another change lists nobody', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  launchTrain(p, 4, { boarded: [{ id: 'feat', number: 1, head: H('9') }, { kind: 'archive', id: 'feat', number: 2, head: headOf(p, 'feat') }, { id: 'other', number: 3, head: headOf(p, 'feat') }] });
  const facts = factsOf(p);
  assert.deepEqual([facts.onTrain, facts.carried, facts.left], [null, null, null]);
  assert.equal(factsOf(p, 'feat', { kind: 'archive' }).onTrain.n, 4, 'the archive kind reads the archive rows');
});

test('delivery-train P4 trainFacts: the newest train wins, only train heads are read and only five of them', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  for (const n of [1, 2, 3, 4, 5, 6]) launchTrain(p, n, { boarded: [n === 1 ? boardedOf(p, 'feat') : { id: 'x', number: 1, head: H('1') }] }, { closed: true });
  const facts = factsOf(p);
  assert.equal(facts.onTrain, null, 'the oldest of six trains is not read');
  const reads = p.sim.calls().filter((c) => c[0] === 'api' && /contents\/openspec\/trains\//.test(c[1])).length;
  assert.equal(reads, 5);
});

test('delivery-train P4 trainFacts: a pull request that is not a train, and no pull request head, make no train reads', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  assert.deepEqual(factsOf(p, 'feat', { prHead: null }).records, []);
  const before = p.sim.calls().length;
  factsOf(p, 'feat', { prHead: null });
  assert.equal(p.sim.calls().length, before, 'no pull request head, no call');
  const facts = factsOf(p);
  assert.deepEqual(facts.records, [], 'a feature branch is not a train');
  assert.equal(facts.suite, SUITE);
  assert.deepEqual(facts.parts, PARTS);
});

test('delivery-train P4 trainFacts: GitHub silent is an error, and a train with no record or a bad one lists nobody', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  const down = (args) => ({ status: 1, stdout: '', stderr: 'HTTP 502: bad gateway', missing: false, timedOut: false });
  assert.match(deliver.trainFacts(down, p.changes.feat.wt, 'feat', { suite: SUITE, prHead: headOf(p, 'feat'), kind: 'change' }).error, /502/);

  launchTrain(p, 3, { boarded: [boardedOf(p, 'feat')] });
  const dir = tmpFolder('devkit-train-wt-');
  const wt = join(dir, 'w');
  git(p.t.main, 'worktree', 'add', '-q', '-b', 'train/9', wt, 'origin/main');
  put(wt, { 'openspec/trains/9.md': 'not a record\n' });
  commitAll(wt, 'bad record');
  git(wt, 'push', '-q', 'origin', 'train/9');
  git(p.t.main, 'worktree', 'remove', '--force', wt);
  p.sim.create({ base: 'main', head: 'train/9', body: '' });
  git(p.t.main, 'worktree', 'add', '-q', '-b', 'train/10', wt, 'origin/main');
  git(wt, 'push', '-q', 'origin', 'train/10');
  git(p.t.main, 'worktree', 'remove', '--force', wt);
  p.sim.create({ base: 'main', head: 'train/10', body: '' });
  const facts = factsOf(p);
  assert.equal(facts.error, undefined);
  assert.equal(facts.onTrain.n, 3, 'the broken record and the missing one are skipped');
});

// ---------------------------------------------------------------- AC-2, AC-3

test('delivery-train AC-2: a change approved at its head is boarded behind main, with pending checks, and waits for the owner', (t) => {
  realGit(t);
  const p = project();
  const { number } = addChange(p, 'feat');
  p.sim.setChecks(number, PENDING);
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const state = p.state('feat');
  const next = deliver.nextStep(state);
  assert.equal(next.step, 'boarded');
  assert.deepEqual(state.items.slice(0, 4).map((i) => i.status), ['met', 'met', 'met', 'met']);
  assert.equal(state.items[4].status, 'open', 'item 5 is open for being behind');
  assert.equal(state.items[5].status, 'open', 'item 6 is open for pending checks');
  const flow = deliveryRow({ root: p.t.main, env: p.env, ref: 'origin/main', base: 'main' }, { id: 'feat', worktree: p.changes.feat.wt }, { state, report: deliver.buildReport(state, p.env) });
  assert.deepEqual([flow.next.step, flow.next.actor], ['boarded', 'owner']);
  assert.equal(flow.next.askable, false);
  assert.equal(flow.state, 'waiting for the owner: boarded');
});

test('session-titles T13 AC-2 next: a boarded change\'s title is 🚂, its machine, delivery #<n> and its id', (t) => {
  realGit(t);
  const p = project();
  // `staged`: the loop, unlike the delivery checker, reads the stage files before it reaches the delivery.
  const { number } = addChange(p, 'feat', { staged: true });
  p.sim.setChecks(number, PENDING);
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const action = changeLoopModule.nextAction(p.t.main, 'feat', { env: p.env, lang: 'en' });
  assert.deepEqual([action.end?.state, action.end?.why], ['waiting-for-owner', 'waiting-train']);
  assert.equal(action.sessionTitle, fitTitle(`🚂 ${changeLoopModule.thisMachine()} · delivery #${number} · feat`));
});

test('session-titles T30 AC-2 next: a change on an open train, or waiting for one, is 🚂 with its own pull request number', (t) => {
  realGit(t);
  const fixtures = [
    ['on the train', (p) => ({ boarded: [boardedOf(p, 'feat')] })],
    ['waiting for the train that left it', (p, number) => ({
      boarded: [{ id: 'x', number: 1, head: H('1') }], left: [{ id: 'feat', number, head: headOf(p, 'feat'), why: 'red' }], failures: { feat: 'boom' },
    })],
  ];
  for (const [name, record] of fixtures) {
    const p = project();
    const { number } = addChange(p, 'feat', { staged: true });
    const train = launchTrain(p, 4, record(p, number));
    const action = changeLoopModule.nextAction(p.t.main, 'feat', { env: p.env, lang: 'en' });
    assert.deepEqual([action.end?.state, action.params?.what, action.params?.number], ['waiting-on-github', 'train', undefined], name);
    assert.notEqual(train.number, number, name);
    assert.equal(action.sessionTitle, fitTitle(`🚂 ${changeLoopModule.thisMachine()} · delivery #${number} · feat`), name);
  }
});

test('delivery-train AC-3: a sibling\'s merge into main leaves the boarded change\'s evidence, reviews and action as they were', (t) => {
  realGit(t);
  const p = project();
  const { number, wt } = addChange(p, 'feat');
  const sib = addChange(p, 'sib');
  const before = p.state('feat');
  assert.equal(deliver.nextStep(before).step, 'boarded');
  p.sim.merge(sib.number);
  git(wt, 'fetch', '-q', 'origin');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const after = p.state('feat');
  const next = deliver.nextStep(after);
  assert.equal(next.step, 'boarded', 'the same end as before the merge');
  for (const n of [0, 1, 2, 3]) assert.deepEqual(after.items[n], before.items[n], `item ${n + 1} is as it was`);
  assert.equal(after.head, before.head, 'the head did not move');
  assert.equal(after.items[0].details.evidence, 'current');
  assert.deepEqual(after.items[1].details.stale, []);
  assert.notEqual(next.step, 'update-branch');
});
