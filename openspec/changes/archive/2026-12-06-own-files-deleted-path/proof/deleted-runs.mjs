// Real-run proof of own-files-deleted-path, design.md D-9 (task 2.2).
//
// Run: env TMPDIR=/var/tmp/devkit-suite node openspec/changes/own-files-deleted-path/proof/deleted-runs.mjs
//
// Builds one scratch git tree per case P-1 to P-12 under /var/tmp/devkit-suite/ (a copy of this worktree's scripts/test-suite.mjs and its
// ran/failed helpers, a link to its deliver-check.mjs, three probe tests a, b, c, origin/main at the base commit, branch `feature`), runs
// `node <tree>/scripts/test-suite.mjs <flags>` with `env TMPDIR=/var/tmp/devkit-suite`, and records command, exit code and output of each
// case in proof/deleted-runs.txt, with the expected lines of D-9's table and whether the run matched them. P-13 (a clone of this worktree
// whose origin/main is its own head, deleting plugins/openspec/hooks/standing-answers.mjs and its test and dropping the map's key and
// direct entry) is recorded in proof/own-map-run.txt: the run is stopped with SIGTERM at its first `start` line.
// Every scratch tree and clone is removed at the end. The cases run several at once; no case reads another's tree.
import { mkdirSync, writeFileSync, copyFileSync, readFileSync, rmSync, symlinkSync, mkdtempSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PROOF = dirname(fileURLToPath(import.meta.url));
const REPO = join(PROOF, '..', '..', '..', '..');
const SUITE_TMP = '/var/tmp/devkit-suite';
const LOCK = join(SUITE_TMP, 'whole-suite.lock');
const H = 'plugins/openspec/hooks';
// Built from pieces, as the suite's own tests do, so the repository scans do not find these words in this file.
const TEST_EXT = '.test' + '.mjs';
const IMPORT = 'imp' + 'ort';
const FROM = 'fr' + 'om';

const MAP = 'scripts/test-map.json';
const A = `${H}/a${TEST_EXT}`;
const B = `${H}/b${TEST_EXT}`;
const C = `${H}/c${TEST_EXT}`;
const ALL = [A, B, C];
const MOD = `${H}/mod.mjs`;
const MOD2 = `${H}/mod2.mjs`;
const GONE = `${H}/gone.mjs`;
const OTHER = `${H}/other.mjs`;
const CHECK = `${H}/deliver-check.mjs`;
const SUB = `${H}/sub`;
const PY = 'scripts/gone.py';

const BLANK_ENV = { GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '', DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', DEVKIT_BYPASS: '', DEVKIT_TEST_CONCURRENCY: '', DEVKIT_TRAIN_REPORT_DIR: '' };
const GIT_IDENTITY = {
  GIT_AUTHOR_NAME: 'devkit proof', GIT_AUTHOR_EMAIL: 'proof@devkit.invalid', GIT_COMMITTER_NAME: 'devkit proof', GIT_COMMITTER_EMAIL: 'proof@devkit.invalid',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
};

function probe(name) {
  return [
    `${IMPORT} { test } ${FROM} 'node:test';`,
    `${IMPORT} assert ${FROM} 'node:assert/strict';`,
    `test(${JSON.stringify(name)}, async () => {`,
    '  assert.equal(1, 1);',
    '});',
    '',
  ].join('\n');
}

const eMap = (files = {}) => ({ slow: [], shared: {}, files: { [MOD]: [A], [OTHER]: [B], [CHECK]: [C], 'openspec/config.yaml': [B], ...files } });
const eFiles = (map = eMap(), extra = {}) => ({
  [A]: probe('proof probe alpha'),
  [B]: probe('proof probe beta'),
  [C]: probe('proof probe gamma'),
  [MOD]: 'export const m = 1;\n',
  [OTHER]: 'export const o = 1;\n',
  'openspec/config.yaml': 'context: |\n  one\n',
  'CHANGELOG.md': '# Changelog\n',
  [MAP]: JSON.stringify(map),
  ...extra,
});

function git(root, ...args) {
  const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', env: { ...process.env, ...GIT_IDENTITY } });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} in ${root}: ${r.stderr}`);
  return r.stdout.trim();
}

const scratches = [];
function scratch(name) {
  const dir = mkdtempSync(join(SUITE_TMP, `dr-${name}-`));
  scratches.push(dir);
  return dir;
}

// The tree of `tree()` in test-suite.test.mjs: the script copy, the files, a deliver-check.mjs link, a git repository whose origin/main is
// the one base commit, and the branch `feature`.
function tree(name, files) {
  const root = scratch(name);
  mkdirSync(join(root, 'scripts'), { recursive: true });
  for (const f of ['test-suite.mjs', 'test-suite-ran.mjs', 'test-suite-failed.mjs']) copyFileSync(join(REPO, 'scripts', f), join(root, 'scripts', f));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  mkdirSync(join(root, H), { recursive: true });
  symlinkSync(join(REPO, H, 'deliver-check.mjs'), join(root, H, 'deliver-check.mjs'));
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'base');
  git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(root, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
  git(root, 'switch', '-q', '-c', 'feature');
  return root;
}

// A commit on the branch: `gone` paths removed, `content` (path -> text) written.
function change(root, { gone = [], content = {} }) {
  for (const path of gone) rmSync(join(root, path), { force: true });
  for (const [path, text] of Object.entries(content)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'change');
}

const entryLine = (path, key = path) => `deleted ${path}: the entry ${key} of scripts/test-map.json at origin/main`;
const namedLine = (path) => `deleted ${path}: named by tests at origin/main`;
const WHOLE_NONE = `selected the whole suite: no entry of scripts/test-map.json covers ${PY} (deleted, and no entry or test at origin/main names: ${PY})`;

// P-1's tree: base mod.mjs -> [a] and the map's own key -> [a]; the branch deletes mod.mjs and drops its key.
function dropMod(name, { extraFiles = {}, gone = [], baseMapFiles = {} } = {}) {
  const root = tree(name, eFiles(eMap({ [MAP]: [A], ...baseMapFiles }), extraFiles));
  const branch = eMap({ [MAP]: [A] });
  delete branch.files[MOD];
  change(root, { gone: [MOD, ...gone], content: { [MAP]: JSON.stringify(branch) } });
  return root;
}

// ---------------------------------------------------------------- the cases
// `expect.lines`: the tier/deleted/selected lines of the run, in order (a RegExp matches a line by pattern); `expect.starts`: the files that start.
const cases = [
  { id: 'P-1', ac: 'AC-1', args: ['--own-files'],
    build: () => dropMod('p1'),
    expect: { lines: [entryLine(MOD), `selected ${A} by ${MOD}, ${MAP}`], starts: [A] } },
  { id: 'P-2', ac: 'AC-1', args: ['--own-files', '--direct'],
    build: () => {
      const base = { ...eMap({ [MAP]: [A], [MOD]: [A, B] }), direct: { [MOD]: [A] } };
      const root = tree('p2', eFiles(base));
      const branch = eMap({ [MAP]: [A] });
      delete branch.files[MOD];
      change(root, { gone: [MOD], content: { [MAP]: JSON.stringify({ ...branch, direct: {} }) } });
      return root;
    },
    expect: { lines: [/^tier: direct /, entryLine(MOD), `selected ${A} by ${MOD}, ${MAP}`], starts: [A] } },
  { id: 'P-3', ac: 'AC-1', args: ['--own-files'],
    build: () => {
      const root = tree('p3', eFiles(eMap({ [MAP]: [A], [`${SUB}/`]: [A] }), { [`${SUB}/gone.mjs`]: 'export const g = 1;\n' }));
      change(root, { gone: [`${SUB}/gone.mjs`], content: { [MAP]: JSON.stringify(eMap({ [MAP]: [A] })) } });
      return root;
    },
    expect: { lines: [entryLine(`${SUB}/gone.mjs`, `${SUB}/`), `selected ${A} by ${SUB}/gone.mjs, ${MAP}`], starts: [A] } },
  { id: 'P-4', ac: 'AC-2', args: ['--own-files'],
    build: () => {
      const root = tree('p4', eFiles(eMap(), { [PY]: 'print("gone")\n', [B]: `${probe('proof probe beta')}// ${PY}\n` }));
      change(root, { gone: [PY] });
      return root;
    },
    expect: { lines: [namedLine(PY), `selected ${B} by ${PY}`], starts: [B] } },
  { id: 'P-5', ac: 'AC-2', args: ['--own-files'],
    build: () => {
      const base = eMap({ [MAP]: [B], [GONE]: [C] });
      const root = tree('p5', eFiles(base, { [GONE]: 'export const g = 1;\n', [B]: `${probe('proof probe beta')}// ${GONE}\n` }));
      const branch = eMap({ [MAP]: [B], [CHECK]: [B] });
      change(root, { gone: [GONE, C], content: { [MAP]: JSON.stringify(branch) } });
      return root;
    },
    expect: { lines: [namedLine(GONE), `selected ${B} by ${GONE}, ${MAP}`], starts: [B] } },
  { id: 'P-6', ac: 'AC-2', args: ['--own-files'],
    build: () => {
      const files = eFiles(eMap(), { [GONE]: 'export const g = 1;\n', [B]: `${probe('proof probe beta')}// ${GONE}\n` });
      delete files[MAP];
      const root = tree('p6', files);
      change(root, { gone: [GONE], content: { [MAP]: JSON.stringify(eMap({ [MAP]: [B] })) } });
      return root;
    },
    expect: { lines: [namedLine(GONE), `selected ${B} by ${GONE}, ${MAP}`], starts: [B] } },
  { id: 'P-7', ac: 'AC-2', args: ['--own-files'],
    build: () => {
      const root = tree('p7', eFiles(eMap(), { [MAP]: '{', [GONE]: 'export const g = 1;\n', [B]: `${probe('proof probe beta')}// ${GONE}\n` }));
      change(root, { gone: [GONE], content: { [MAP]: JSON.stringify(eMap({ [MAP]: [B] })) } });
      return root;
    },
    expect: { lines: [namedLine(GONE), `selected ${B} by ${GONE}, ${MAP}`], starts: [B] } },
  { id: 'P-8', ac: 'AC-3', args: ['--own-files'],
    build: () => {
      const root = tree('p8', eFiles(eMap(), { [PY]: 'print("gone")\n' }));
      change(root, { gone: [PY] });
      return root;
    },
    expect: { lines: [WHOLE_NONE], starts: ALL } },
  { id: 'P-9', ac: 'AC-3', args: ['--own-files'],
    build: () => {
      const root = tree('p9', eFiles(eMap(), { [PY]: 'print("unreadable")\n' }));
      const sha = git(root, 'rev-parse', `refs/remotes/origin/main:${PY}`);
      change(root, { gone: [PY] });
      rmSync(join(root, '.git', 'objects', sha.slice(0, 2), sha.slice(2)), { force: true });
      return { root, sha };
    },
    expect: (sha) => ({
      lines: [new RegExp(`^selected the whole suite: no entry of scripts/test-map\\.json covers ${PY.replace('.', '\\.')} \\(deleted, and git failed searching origin/main for ${PY.replace('.', '\\.')}: error: 'refs/remotes/origin/main:${PY.replace('.', '\\.')}': unable to read ${sha}`)],
      starts: ALL,
    }) },
  { id: 'P-10', ac: 'AC-3', args: ['--own-files'],
    build: () => dropMod('p10', { extraFiles: { [PY]: 'print("gone")\n' }, gone: [PY] }),
    expect: { lines: [entryLine(MOD), WHOLE_NONE], starts: ALL, notInReason: MOD } },
  // P-11 (AC-4): the four trees of DP-23 (a) to (d), and P-1's tree on a train branch.
  { id: 'P-11a', ac: 'AC-4', args: ['--own-files'],
    build: () => {
      const root = tree('p11a', eFiles(eMap({ [MAP]: [A] })));
      change(root, { gone: [C], content: { [MAP]: JSON.stringify(eMap({ [MAP]: [A], [CHECK]: [A] })) } });
      return root;
    },
    expect: { lines: [`selected ${A} by ${MAP}`], starts: [A] } },
  { id: 'P-11b', ac: 'AC-4', args: ['--own-files'],
    build: () => {
      const root = tree('p11b', eFiles(eMap(), { 'openspec/x.md': '# x\n' }));
      change(root, { gone: ['openspec/x.md'] });
      return root;
    },
    expect: { lines: ['selected no test file: 1 own files, none maps to a test'], starts: [] } },
  { id: 'P-11c', ac: 'AC-4', args: ['--own-files'],
    build: () => {
      const root = tree('p11c', eFiles(eMap(), { 'NOTES.md': '# x\n' }));
      change(root, { gone: ['NOTES.md'] });
      return root;
    },
    expect: { lines: ['selected no test file: 1 own files, none maps to a test'], starts: [] } },
  { id: 'P-11d', ac: 'AC-4', args: ['--own-files'],
    build: () => {
      const root = tree('p11d', eFiles(eMap({ [`${SUB}/`]: [B] }), { [`${SUB}/one.mjs`]: 'export const one = 1;\n', [`${SUB}/two.mjs`]: 'export const two = 2;\n' }));
      change(root, { gone: [`${SUB}/one.mjs`] });
      return root;
    },
    expect: { lines: [`selected ${B} by ${SUB}/one.mjs`], starts: [B] } },
  { id: 'P-11e', ac: 'AC-4', args: ['--own-files'], env: { GITHUB_HEAD_REF: 'train/7' },
    build: () => dropMod('p11e'),
    expect: { lines: ['selected the whole suite: train/7 is a train branch'], starts: ALL } },
  { id: 'P-12', ac: 'AC-1', args: ['--own-files'],
    build: () => {
      const root = tree('p12', eFiles(eMap({ [MAP]: [A] })));
      const branch = eMap({ [MAP]: [A] });
      delete branch.files[MOD];
      branch.files[MOD2] = [A];
      rmSync(join(root, MOD), { force: true });
      change(root, { content: { [MOD2]: 'export const m = 1;\n', [MAP]: JSON.stringify(branch) } });
      return root;
    },
    expect: { lines: [entryLine(MOD), `selected ${A} by ${MOD}, ${MOD2}, ${MAP}`], starts: [A] } },
];

// ---------------------------------------------------------------- running
function runScript(root, args, env = {}, { stopAtStart = false } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [join(root, 'scripts', 'test-suite.mjs'), ...args], {
      cwd: root,
      env: { ...process.env, ...BLANK_ENV, TMPDIR: SUITE_TMP, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let stopped = false;
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
      if (stopAtStart && !stopped && /^start /m.test(stdout)) { stopped = true; child.kill('SIGTERM'); }
    });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('close', (code, signal) => resolve({ code, signal, stdout, stderr, stopped }));
  });
}

const shown = (v) => (v instanceof RegExp ? String(v) : JSON.stringify(v));
const filterLines = (stdout) => stdout.split('\n').filter((l) => l.startsWith('tier: ') || l.startsWith('deleted ') || l.startsWith('selected '));
const startsOf = (stdout) => stdout.split('\n').filter((l) => l.startsWith('start ')).map((l) => l.slice(6)).sort();

function check(expect, out) {
  const problems = [];
  const got = filterLines(out.stdout);
  if (got.length !== expect.lines.length) problems.push(`expected ${expect.lines.length} tier/deleted/selected lines, got ${got.length}`);
  expect.lines.forEach((want, i) => {
    const ok = want instanceof RegExp ? want.test(got[i] ?? '') : got[i] === want;
    if (!ok) problems.push(`line ${i + 1}: expected ${shown(want)}, got ${shown(got[i])}`);
  });
  const starts = startsOf(out.stdout);
  if (JSON.stringify(starts) !== JSON.stringify([...expect.starts].sort())) problems.push(`starts: expected ${shown([...expect.starts].sort())}, got ${shown(starts)}`);
  if (expect.notInReason) {
    const whole = got.find((l) => l.startsWith('selected the whole suite'));
    if (!whole || whole.includes(expect.notInReason)) problems.push(`the whole-suite reason must not name ${expect.notInReason}: ${whole}`);
  }
  if (out.code !== 0) problems.push(`expected exit 0, got ${out.code}${out.signal ? ` (${out.signal})` : ''}`);
  return problems;
}

async function runCase(c) {
  const built = c.build();
  const root = built.root ?? built;
  const expect = typeof c.expect === 'function' ? c.expect(built.sha) : c.expect;
  const envText = Object.entries(c.env ?? {}).map(([k, v]) => ` ${k}=${v}`).join('');
  const command = `cd ${root} && env TMPDIR=${SUITE_TMP}${envText} node ${join(root, 'scripts', 'test-suite.mjs')} ${c.args.join(' ')}`;
  const out = await runScript(root, c.args, c.env);
  const problems = check(expect, out);
  const text = [
    `## ${c.id} (${c.ac})`,
    `command: ${command}`,
    `exit code: ${out.code}${out.signal ? ` (signal ${out.signal})` : ''}`,
    'expected lines:',
    ...expect.lines.map((l) => `  ${shown(l)}`),
    `expected starts: ${shown([...expect.starts].sort())}`,
    '--- stdout',
    out.stdout.trimEnd(),
    '--- stderr',
    out.stderr.trimEnd(),
    '--- check',
    problems.length === 0 ? 'PASS: the run printed the expected lines and started the expected files' : `FAIL:\n${problems.map((p) => `  ${p}`).join('\n')}`,
    '',
    '',
  ].join('\n');
  return { id: c.id, text, pass: problems.length === 0 };
}

// P-13: the repository's own map. A clone of this worktree at its head; origin/main is that head and origin/HEAD names it (a clone's
// origin/HEAD names the cloned branch, and stalenessBase reads origin/HEAD first); the branch deletes standing-answers.mjs and its test and
// drops the key and the direct entry from the map.
async function runOwnMap() {
  const clone = scratch('p13');
  rmSync(clone, { recursive: true, force: true });
  const cloned = spawnSync('git', ['clone', '-q', REPO, clone], { encoding: 'utf8', env: { ...process.env, ...GIT_IDENTITY } });
  if (cloned.status !== 0) throw new Error(`clone: ${cloned.stderr}`);
  const head = git(clone, 'rev-parse', 'HEAD');
  git(clone, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(clone, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
  git(clone, 'switch', '-q', '-c', 'p13');
  const mod = `${H}/standing-answers.mjs`;
  const test = `${H}/standing-answers${TEST_EXT}`;
  const map = JSON.parse(readFileSync(join(clone, MAP), 'utf8'));
  const keyed = Object.hasOwn(map.files, mod);
  const directed = Object.hasOwn(map.direct ?? {}, mod);
  delete map.files[mod];
  if (map.direct) delete map.direct[mod];
  rmSync(join(clone, mod));
  rmSync(join(clone, test));
  writeFileSync(join(clone, MAP), `${JSON.stringify(map, null, 2)}\n`);
  git(clone, 'add', '-A');
  git(clone, 'commit', '-q', '-m', 'delete standing-answers');
  const out = await runScript(clone, ['--own-files'], {}, { stopAtStart: true });
  const lines = out.stdout.split('\n');
  const firstStart = lines.findIndex((l) => l.startsWith('start '));
  const upTo = (firstStart === -1 ? lines : lines.slice(0, firstStart + 1)).join('\n').trimEnd();
  const kept = upTo.split('\n');
  const deleted = kept.filter((l) => l.startsWith('deleted '));
  const selected = kept.filter((l) => l.startsWith('selected '));
  const byOf = (line) => (line.includes(' by ') ? line.slice(line.indexOf(' by ') + 4).split(', ') : []);
  const selectedFor = (testPath) => selected.find((l) => l.startsWith(`selected ${testPath} by `));
  const problems = [];
  if (!keyed || !directed) problems.push(`the repository map lacks the key (${keyed}) or its direct entry (${directed}) for ${mod}`);
  const wantDeleted = entryLine(mod);
  if (!deleted.includes(wantDeleted)) problems.push(`missing line: ${wantDeleted}`);
  for (const t of [`${H}/git-seam${TEST_EXT}`, `${H}/roadmap-loop-conductor${TEST_EXT}`]) {
    const line = selectedFor(t);
    if (!line || !byOf(line).includes(mod)) problems.push(`no selected line for ${t} by ${mod}: ${line}`);
  }
  const ts = selectedFor(`${H}/test-suite${TEST_EXT}`);
  if (!ts || !byOf(ts).includes(MAP)) problems.push(`no selected line for ${H}/test-suite${TEST_EXT} by ${MAP}: ${ts}`);
  for (const t of ['git-seam', 'guard', 'test-suite', 'test-tmp']) {
    const line = selectedFor(`${H}/${t}${TEST_EXT}`);
    if (!line || !byOf(line).includes(test)) problems.push(`no scanner line for ${H}/${t}${TEST_EXT} by ${test}: ${line}`);
  }
  if (selected.some((l) => l.startsWith('selected the whole suite'))) problems.push('a "selected the whole suite" line is present');
  if (firstStart === -1) problems.push('no start line: the run ended before running a test');
  if (!(out.signal === 'SIGTERM' || out.code === 143)) problems.push(`expected the run to end by SIGTERM (exit 143), got code ${out.code} signal ${out.signal}`);
  const text = [
    '## P-13 the repository\'s own map (AC-1)',
    `clone: git clone of this worktree at ${head}; refs/remotes/origin/main = that head; git symbolic-ref refs/remotes/origin/HEAD refs/remotes/origin/main`,
    `branch p13: deletes ${mod} and ${test}; drops the key and the direct entry of ${mod} from ${MAP}`,
    `command: cd <clone> && env TMPDIR=${SUITE_TMP} node scripts/test-suite.mjs --own-files   (SIGTERM at the first start line)`,
    `exit code: ${out.code}${out.signal ? ` (signal ${out.signal})` : ''}`,
    '--- stdout up to the first start line',
    upTo,
    '--- stderr',
    out.stderr.trimEnd(),
    '--- check',
    problems.length === 0 ? 'PASS: the deleted line, the git-seam and roadmap-loop-conductor lines by the module, the test-suite line by the map, the four scanners by the deleted test, and no whole-suite line' : `FAIL:\n${problems.map((p) => `  ${p}`).join('\n')}`,
    '',
  ].join('\n');
  return { text, pass: problems.length === 0 };
}

function cleanup() {
  for (const dir of scratches) rmSync(dir, { recursive: true, force: true });
}

async function main() {
  if (existsSync(LOCK)) { console.error(`${LOCK} exists: a whole-suite run holds the machine; stop.`); process.exit(3); }
  if (process.env.TMPDIR !== SUITE_TMP) { console.error(`run with env TMPDIR=${SUITE_TMP}`); process.exit(3); }
  try {
    const [results, own] = await Promise.all([Promise.all(cases.map(runCase)), runOwnMap()]);
    const head = [
      '# own-files-deleted-path: real runs of design.md D-9 (P-1 to P-12)',
      `# git ${spawnSync('git', ['--version'], { encoding: 'utf8' }).stdout.trim()}; node ${process.version}`,
      `# summary: ${results.map((r) => `${r.id} ${r.pass ? 'pass' : 'FAIL'}`).join(', ')}`,
      '',
      '',
    ].join('\n');
    writeFileSync(join(PROOF, 'deleted-runs.txt'), head + results.map((r) => r.text).join(''));
    writeFileSync(join(PROOF, 'own-map-run.txt'), `# own-files-deleted-path: real run of design.md D-9 (P-13)\n# git ${spawnSync('git', ['--version'], { encoding: 'utf8' }).stdout.trim()}; node ${process.version}\n\n${own.text}`);
    console.log(results.map((r) => `${r.id} ${r.pass ? 'pass' : 'FAIL'}`).join('\n'));
    console.log(`P-13 ${own.pass ? 'pass' : 'FAIL'}`);
    process.exitCode = results.every((r) => r.pass) && own.pass ? 0 : 1;
  } finally {
    cleanup();
  }
}

await main();
