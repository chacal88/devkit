// Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
// suite-speed: the suite script (`scripts/test-suite.mjs`): its file list, arguments, parallel pool, per-file TMPDIR, leftover check,
// exit codes, signals and the check that no test file imports another test file. Every probe runs a copy of the script inside a
// synthetic tree and reads that run's output; the probe's own output never reaches this file's output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, copyFileSync, existsSync, readFileSync, readdirSync, symlinkSync, realpathSync, rmSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { tryTakeSlot, releaseSlots } from './test-slots.mjs';
import { suiteFiles, testImports } from '../../../scripts/test-suite.mjs';
import * as suiteScript from '../../../scripts/test-suite.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const SCRIPT = join(REPO_ROOT, 'scripts', 'test-suite.mjs');
const RAN = join(REPO_ROOT, 'scripts', 'test-suite-ran.mjs');
const FAILED = join(REPO_ROOT, 'scripts', 'test-suite-failed.mjs');
// Built from pieces, so the repository scans (the import check, the skip check) do not find them in this file.
const TEST_EXT = '.test' + '.mjs';
const IMPORT = 'imp' + 'ort';
const FROM = 'fr' + 'om';

const HOOKS = 'plugins/openspec/hooks';
const SETUP = 'plugins/openspec/skills/devkit/scripts';
const REVIEW = 'plugins/core/skills/review-change/scripts';
const COMPOZY_SETUP = 'plugins/compozy/kit/scripts';

// The suite test files that fast-suite D-6 split at their section headings, by the stem the file had before the split: each stem names the parts
// that stand where the file stood. A test that names suite test files by stem expands a split stem through this table (the test files of
// `proof/after-l2.txt` of that change); a stem that is no key here names the one file of that name.
const SPLIT_PARTS = {
  'deliver-check': ['deliver-check-items', 'deliver-check-merge-mode', 'deliver-check-own-files', 'deliver-check-update-step', 'deliver-check-records'],
  'deliver-check-archive': ['deliver-check-archive-phase', 'deliver-check-archive-summary', 'deliver-check-archive-review-fix'],
  'change-loop': ['change-loop-next', 'change-loop-open', 'change-loop-guard-modes', 'change-loop-release-note', 'change-loop-post-merge'],
  'project-loop': ['project-loop-start', 'project-loop-next', 'project-loop-rounds', 'project-loop-documents'],
  'delivery-train': ['delivery-train-boarding', 'delivery-train-archives', 'delivery-train-depart', 'delivery-train-depart-failures', 'delivery-train-next'],
  'delivery-models': ['delivery-models-rows', 'delivery-models-support', 'delivery-models-archive'],
  'roadmap-loop-upfront': ['roadmap-loop-upfront-check', 'roadmap-loop-upfront-board'],
  'stage-models': ['stage-models-table', 'stage-models-retry', 'stage-models-roadmap', 'stage-models-spend'],
};
const partsOf = (stem) => SPLIT_PARTS[stem] ?? [stem];

// A small test file made only of node built-ins. `body` runs inside one async test.
function probe({ name = 'suite-speed probe passes', body = '' } = {}) {
  return [
    `${IMPORT} { test } ${FROM} 'node:test';`,
    `${IMPORT} assert ${FROM} 'node:assert/strict';`,
    `${IMPORT} { writeFileSync, readFileSync, readdirSync, existsSync, mkdirSync, realpathSync } ${FROM} 'node:fs';`,
    `${IMPORT} { join } ${FROM} 'node:path';`,
    `test(${JSON.stringify(name)}, async () => {`,
    body,
    '});',
    '',
  ].join('\n');
}

// The variables a branch or a pull request run sets, blanked in every run of the script, so that the CI environment cannot leak into a
// test (CONTRIBUTING.md). A test that needs one sets it on purpose.
// `DEVKIT_TEST_CONCURRENCY` is blank too (helper-conductor D-25): a suite run capped from outside by a conducted run changes no inner run; an empty value is ignored.
const BLANK_ENV = { GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '', DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', DEVKIT_BYPASS: '', DEVKIT_TEST_CONCURRENCY: '', DEVKIT_TRAIN_REPORT_DIR: '' };
const GIT_IDENTITY = {
  GIT_AUTHOR_NAME: 'devkit test', GIT_AUTHOR_EMAIL: 'test@devkit.invalid', GIT_COMMITTER_NAME: 'devkit test', GIT_COMMITTER_EMAIL: 'test@devkit.invalid',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
};

function gitIn(root, ...args) {
  const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', env: { ...process.env, ...GIT_IDENTITY } });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} in ${root}: ${r.stderr}`);
  return r.stdout.trim();
}

// A synthetic repository: a copy of the script and the given files (path relative to the tree -> text). The tree is a git repository
// on a branch `feature` off `origin/main` (one base commit holds everything written) and holds `deliver-check.mjs` as a link to the real
// one (the mode loads it; Node resolves its imports from the real path); `git: false` makes the tree without `git init`, `link: false`
// without the link.
function tree(files, { git = true, link = true } = {}) {
  const root = tmpFolder('devkit-suite-tree-');
  mkdirSync(join(root, 'scripts'), { recursive: true });
  copyFileSync(SCRIPT, join(root, 'scripts', 'test-suite.mjs'));
  copyFileSync(RAN, join(root, 'scripts', 'test-suite-ran.mjs'));
  copyFileSync(FAILED, join(root, 'scripts', 'test-suite-failed.mjs'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  if (link) {
    mkdirSync(join(root, HOOKS), { recursive: true });
    symlinkSync(join(REPO_ROOT, HOOKS, 'deliver-check.mjs'), join(root, HOOKS, 'deliver-check.mjs'));
  }
  if (git) {
    gitIn(root, 'init', '-q', '-b', 'main');
    gitIn(root, 'add', '-A');
    gitIn(root, 'commit', '-q', '-m', 'base');
    gitIn(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    gitIn(root, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
    gitIn(root, 'switch', '-q', '-c', 'feature');
  }
  return root;
}

// A commit on the tree's branch: the files written (path -> text) and committed.
function commitOnBranch(root, content, message = 'change') {
  for (const [path, text] of Object.entries(content)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  gitIn(root, 'add', '-A');
  gitIn(root, 'commit', '-q', '-m', message);
}

// Where a run root lands for a TMPDIR `base` that holds `fileCount` files: under the base when it fits, else under the real /tmp.
function runParent(base, fileCount) {
  return suiteScript.runRootFits(realpathSync(base), suiteScript.runRootLimit(fileCount)) ? realpathSync(base) : realpathSync(suiteScript.SHORT_TMP);
}

const runRootLines = (out) => out.stdout.split('\n').filter((line) => line.startsWith('run root: '));

// Starts the copy of the script in `root`; `done` settles when it has ended. `base` is the TMPDIR the script gets, so the
// run root it makes lives in a folder this test owns. The default prefix is short (devkit-b-) so that the inner run root
// fits under the suite's own TMPDIR (suite-socket-path). NODE_TEST_CONTEXT is left in the environment on purpose. `state` is the
// run's DEVKIT_STATE_DIR, so that no run of this file takes a slot of the user's own ledger (suite-lock-in-runner D-9).
function start(root, args = [], { env = {}, base = tmpFolder('devkit-b-'), state = tmpFolder('devkit-suite-state-') } = {}) {
  const child = spawn(process.execPath, [join(root, 'scripts', 'test-suite.mjs'), ...args], {
    cwd: root,
    env: { ...process.env, ...BLANK_ENV, TMPDIR: base, DEVKIT_STATE_DIR: state, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const seen = { stdout: '', stderr: '' };
  child.stdout.on('data', (chunk) => { seen.stdout += chunk; });
  child.stderr.on('data', (chunk) => { seen.stderr += chunk; });
  const done = new Promise((resolve) => {
    child.on('close', (code, signal) => resolve({ code, signal, base, get stdout() { return seen.stdout; }, get stderr() { return seen.stderr; } }));
  });
  return { child, seen, done, base, state };
}

const run = (root, args, options) => start(root, args, options).done;
const startLines = (out) => out.stdout.split('\n').filter((line) => line.startsWith('start ')).map((line) => line.slice(6));
const either = (out) => out.stdout + out.stderr;

test('suite-speed AC-1 started through a symlinked folder or file, the script still runs (a bad argument exits 2 with the usage)', () => {
  const root = tree({ [`${HOOKS}/a${TEST_EXT}`]: probe() });
  const links = tmpFolder('devkit-suite-links-');
  symlinkSync(join(root, 'scripts'), join(links, 'folder'));
  symlinkSync(join(root, 'scripts', 'test-suite.mjs'), join(links, 'file.mjs'));
  for (const path of [join(links, 'folder', 'test-suite.mjs'), join(links, 'file.mjs')]) {
    const r = spawnSync(process.execPath, [path, '--no-such-option'], { cwd: root, env: { ...process.env, TMPDIR: links }, encoding: 'utf8' });
    assert.equal(r.status, 2, `${path}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /^usage: node scripts\/test-suite\.mjs /m, `${path}: ${r.stderr}`);
  }
});

test('suite-speed AC-1 the script runs the test files of the four folders and no other', async () => {
  const root = tree({
    [`${HOOKS}/a${TEST_EXT}`]: probe(),
    [`${HOOKS}/sub/deeper${TEST_EXT}`]: probe(),
    [`${SETUP}/b${TEST_EXT}`]: probe(),
    [`${REVIEW}/c${TEST_EXT}`]: probe(),
    [`${COMPOZY_SETUP}/d${TEST_EXT}`]: probe(),
    [`${HOOKS}/notes.mjs`]: 'throw new Error("not a test file");\n',
    [`${HOOKS}/node_modules/dep/n${TEST_EXT}`]: probe({ body: 'assert.fail("node_modules is not read");' }),
    [`plugins/compozy/skills/x/c${TEST_EXT}`]: probe({ body: 'assert.fail("only the kit\'s scripts folder is in the suite");' }),
  });
  const out = await run(root, []);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(startLines(out).sort(), [
    `${COMPOZY_SETUP}/d${TEST_EXT}`,
    `${HOOKS}/a${TEST_EXT}`,
    `${HOOKS}/sub/deeper${TEST_EXT}`,
    `${REVIEW}/c${TEST_EXT}`,
    `${SETUP}/b${TEST_EXT}`,
  ].sort());
});

test('suite-speed AC-1 the repository suite holds every file the old command ran', () => {
  const ran = [
    'change-loop', 'compozy-driver', 'deliver-check', 'delivery-models', 'delivery-train', 'flow-check', 'guard', 'jira-task', 'merge-setup',
    'project-loop', 'release-merge', 'release-tags', 'roadmap-loop', 'stage-models', 'test-tmp', 'version-pin',
  ].map((name) => `${HOOKS}/${name}${TEST_EXT}`).concat(
    ['changes-under-way', 'gh-version', 'github-setup', 'install-schemas', 'project-settings', 'ship-entry'].map((name) => `${SETUP}/${name}${TEST_EXT}`),
    [`${REVIEW}/review-round${TEST_EXT}`],
    ['adoption', 'devkit-kit', 'gen-agents', 'install-kit', 'loop-templates'].map((name) => `${COMPOZY_SETUP}/${name}${TEST_EXT}`),
  );
  assert.equal(ran.length, 28);
  const listed = suiteFiles(REPO_ROOT);
  const expected = ran.flatMap((file) => partsOf(file.split('/').pop().slice(0, -TEST_EXT.length)).map((name) => `${file.slice(0, file.lastIndexOf('/') + 1)}${name}${TEST_EXT}`));
  assert.deepEqual(expected.filter((file) => !listed.includes(file)), [], 'files the old command ran (a split file as its parts) that the script does not list');
  assert.ok(listed.includes(`${HOOKS}/test-suite${TEST_EXT}`), 'this file is in the suite');
  assert.deepEqual(listed.filter((file) => file.startsWith('plugins/compozy/') && !file.startsWith(`${COMPOZY_SETUP}/`)), [], 'no other compozy test file');
  assert.deepEqual(listed.filter((file) => file.startsWith('plugins/panel/')), []);
});

// Invariant: the setup's new test files run because their folder is in the suite's list, and no test file is left under the two
// removed setup folders. Layer: suite wiring (project-setup D-10). Suite: test-suite. The old folder names are built from pieces (D-9).
test('setup AC-3 suite: the repository suite lists setup-block.test.mjs and kit-installer.test.mjs under the devkit skill\'s scripts, and no test file under the two removed setup folders', () => {
  const listed = suiteFiles(REPO_ROOT);
  for (const name of ['setup-block', 'kit-installer']) assert.ok(listed.includes(`${SETUP}/${name}${TEST_EXT}`), name);
  const removed = [`plugins/openspec/skills/${'openspec' + '-setup'}/`, `plugins/compozy/skills/${'compozy' + '-setup'}/`];
  assert.deepEqual(listed.filter((file) => removed.some((folder) => file.startsWith(folder))), []);
});

test('suite-speed AC-1 files run at the same time up to --concurrency', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const waiting = (me, other) => probe({
    name: `suite-speed probe ${me} meets ${other}`,
    body: [
      `writeFileSync(join(process.env.PROBE_MARKS, ${JSON.stringify(me)}), 'here');`,
      'const deadline = Date.now() + Number(process.env.PROBE_WAIT_MS);',
      `while (!existsSync(join(process.env.PROBE_MARKS, ${JSON.stringify(other)}))) {`,
      `  if (Date.now() > deadline) assert.fail('the other file did not start');`,
      '  await new Promise((resolve) => setTimeout(resolve, 25));',
      '}',
    ].join('\n'),
  });
  const files = { [`${HOOKS}/a${TEST_EXT}`]: waiting('a', 'b'), [`${HOOKS}/b${TEST_EXT}`]: waiting('b', 'a') };
  const together = await run(tree(files), ['--concurrency=2'], { env: { PROBE_MARKS: marks, PROBE_WAIT_MS: '20000' } });
  assert.equal(together.code, 0, either(together));

  const alone = tmpFolder('devkit-suite-marks-');
  const apart = await run(tree(files), ['--concurrency=1'], { env: { PROBE_MARKS: alone, PROBE_WAIT_MS: '1500' } });
  assert.equal(apart.code, 1, either(apart));
  const out = apart.stdout;
  assert.ok(out.indexOf(`start ${HOOKS}/b${TEST_EXT}`) > out.indexOf(`=== ${HOOKS}/a${TEST_EXT}: FAIL`), 'the second file starts only after the first has ended');
});

// Invariant: `DEVKIT_TEST_CONCURRENCY`, a whole number from 1, is a ceiling on the run's files at once: the smaller of it and `--concurrency`; any other value is ignored (helper-conductor D-25).
// Layer: scripts/test-suite.mjs#parseArgs. Suite: test-suite.
test('suite-capacity AC-22 DEVKIT_TEST_CONCURRENCY=1 with --concurrency=2 runs one file at a time and the suite line reads concurrency 1; 0, x and empty are ignored', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const waiting = (me, other) => probe({
    name: `suite-capacity probe ${me} meets ${other}`,
    body: [
      `writeFileSync(join(process.env.PROBE_MARKS, ${JSON.stringify(me)}), 'here');`,
      'const deadline = Date.now() + Number(process.env.PROBE_WAIT_MS);',
      `while (!existsSync(join(process.env.PROBE_MARKS, ${JSON.stringify(other)}))) {`,
      `  if (Date.now() > deadline) assert.fail('the other file did not start');`,
      '  await new Promise((resolve) => setTimeout(resolve, 25));',
      '}',
    ].join('\n'),
  });
  const files = { [`${HOOKS}/a${TEST_EXT}`]: waiting('a', 'b'), [`${HOOKS}/b${TEST_EXT}`]: waiting('b', 'a') };
  // The ceiling-1 case reads order, not time (helper-conductor-nits AC-4): each probe appends `start <me>` and `end <me>` to one marks file and holds
  // between the two until the other's start is in the file or PROBE_HOLD_MS has passed; two files at once show `start b` before `end a`, and the
  // hold running out fails nothing.
  const ordered = (me, other) => probe({
    name: `suite-capacity probe ${me} in order`,
    body: [
      "const log = join(process.env.PROBE_MARKS, 'order');",
      `writeFileSync(log, ${JSON.stringify(`start ${me}\n`)}, { flag: 'a' });`,
      'const until = Date.now() + Number(process.env.PROBE_HOLD_MS);',
      `while (Date.now() < until && !readFileSync(log, 'utf8').split('\\n').includes(${JSON.stringify(`start ${other}`)})) {`,
      '  await new Promise((resolve) => setTimeout(resolve, 25));',
      '}',
      `writeFileSync(log, ${JSON.stringify(`end ${me}\n`)}, { flag: 'a' });`,
    ].join('\n'),
  });
  const order = tmpFolder('devkit-suite-marks-');
  const inOrder = { [`${HOOKS}/a${TEST_EXT}`]: ordered('a', 'b'), [`${HOOKS}/b${TEST_EXT}`]: ordered('b', 'a') };
  const capped = await run(tree(inOrder), ['--concurrency=2'], { env: { PROBE_MARKS: order, PROBE_HOLD_MS: '2000', DEVKIT_TEST_CONCURRENCY: '1' } });
  assert.equal(capped.code, 0, either(capped));
  assert.deepEqual(readFileSync(join(order, 'order'), 'utf8').split('\n').filter(Boolean), ['start a', 'end a', 'start b', 'end b'], 'the first file ends before the second starts');
  assert.match(capped.stdout, /^suite: .*concurrency 1$/m);
  for (const ignored of ['0', 'x', '', '1.5', '-1']) {
    const free = await run(tree(files), ['--concurrency=2'], { env: { PROBE_MARKS: tmpFolder('devkit-suite-marks-'), PROBE_WAIT_MS: '20000', DEVKIT_TEST_CONCURRENCY: ignored } });
    assert.equal(free.code, 0, `${JSON.stringify(ignored)} is ignored: ${either(free)}`);
    assert.match(free.stdout, /^suite: .*concurrency 2$/m, ignored);
  }
  const above = await run(tree(files), ['--concurrency=2'], { env: { PROBE_MARKS: tmpFolder('devkit-suite-marks-'), PROBE_WAIT_MS: '20000', DEVKIT_TEST_CONCURRENCY: '9' } });
  assert.match(above.stdout, /^suite: .*concurrency 2$/m, 'a ceiling above --concurrency lowers nothing');
});

test('suite-speed AC-1 a bad argument exits 2 and runs nothing', async () => {
  const root = tree({
    [`${HOOKS}/a${TEST_EXT}`]: probe(),
    [`plugins/compozy/skills/x/c${TEST_EXT}`]: probe(),
  });
  const bad = [
    ['--bogus'],
    ['--concurrency=0'],
    ['--concurrency=x'],
    ['--concurrency=-2'],
    ['--concurrency=1.5'],
    ['--concurrency='],
    ['--concurrency', '2'],
    ['--reporter='],
    ['--test-name-pattern='],
    [`plugins/compozy/skills/x/c${TEST_EXT}`],
    [`${HOOKS}/missing${TEST_EXT}`],
    [`${HOOKS}/a${TEST_EXT}`, '--bogus'],
  ];
  for (const args of bad) {
    const out = await run(root, args);
    assert.equal(out.code, 2, `${args.join(' ')}: ${either(out)}`);
    assert.deepEqual(startLines(out), [], `${args.join(' ')} started a file`);
    assert.match(out.stderr, /usage/i, `${args.join(' ')} prints no usage line`);
  }
});

test('suite-speed AC-1 a tree with no test file fails instead of passing empty', async () => {
  const out = await run(tree({ [`${HOOKS}/notes.mjs`]: 'export const a = 1;\n' }), []);
  assert.equal(out.code, 1, either(out));
  assert.match(either(out), /no test file/);
});

test('suite-speed AC-1 file arguments, the reporter and name patterns reach the children; a pattern that matches nothing is not an error', async () => {
  const root = tree({
    [`${HOOKS}/a${TEST_EXT}`]: probe({ name: 'suite-speed probe alpha' }),
    [`${HOOKS}/b${TEST_EXT}`]: probe({ name: 'suite-speed probe beta' }),
  });
  const only = await run(root, [`${HOOKS}/a${TEST_EXT}`, '--reporter=tap']);
  assert.equal(only.code, 0, either(only));
  assert.deepEqual(startLines(only), [`${HOOKS}/a${TEST_EXT}`]);
  assert.match(only.stdout, /^ok 1 - suite-speed probe alpha$/m, 'the tap reporter reached the child');
  assert.match(only.stdout, /suite: 1 files, 1 tests, 1 pass, 0 fail,/);

  const picked = await run(root, ['--test-name-pattern=beta']);
  assert.equal(picked.code, 0, either(picked));
  assert.ok(picked.stdout.includes('suite-speed probe beta'), 'beta did not run');
  assert.ok(!picked.stdout.includes('suite-speed probe alpha'), 'alpha ran although the pattern names beta');

  const none = await run(root, ['--test-name-pattern=^nothing matches this$']);
  assert.equal(none.code, 0, either(none));
  assert.ok(!none.stdout.includes('suite-speed probe'), 'a test ran although no name matches');

  const skipped = await run(root, ['--test-skip-pattern=alpha']);
  assert.equal(skipped.code, 0, either(skipped));
  assert.ok(skipped.stdout.includes('suite-speed probe beta'), 'beta did not run');
  assert.ok(!skipped.stdout.includes('suite-speed probe alpha'), 'alpha ran although the skip pattern names it');
});

test('suite-speed AC-3 a test file that imports another is refused by file and line before any file runs', async () => {
  const spec = `./helper${TEST_EXT}`;
  const head = `${IMPORT} { test } ${FROM} 'node:test';`;
  const root = tree({
    [`${HOOKS}/from-line${TEST_EXT}`]: [head, `${IMPORT} { shared } ${FROM} '${spec}';`, ''].join('\n'),
    [`${HOOKS}/side-effect${TEST_EXT}`]: [head, `${IMPORT} '${spec}';`, ''].join('\n'),
    [`${HOOKS}/multi-line${TEST_EXT}`]: [head, `${IMPORT} {`, '  one,', '  two,', `} ${FROM} '${spec}';`, ''].join('\n'),
    [`${HOOKS}/dynamic${TEST_EXT}`]: [head, `await ${IMPORT}('${spec}');`, ''].join('\n'),
    [`plugins/compozy/skills/x/outside${TEST_EXT}`]: [head, `${IMPORT} '${spec}';`, ''].join('\n'),
    [`${HOOKS}/clean${TEST_EXT}`]: probe(),
  });
  const out = await run(root, []);
  assert.equal(out.code, 1, either(out));
  assert.deepEqual(startLines(out), [], 'no file started');
  const text = either(out);
  for (const where of [
    `${HOOKS}/from-line${TEST_EXT}:2`,
    `${HOOKS}/side-effect${TEST_EXT}:2`,
    `${HOOKS}/multi-line${TEST_EXT}:5`,
    `${HOOKS}/dynamic${TEST_EXT}:2`,
    `plugins/compozy/skills/x/outside${TEST_EXT}:2`,
  ]) {
    assert.ok(text.includes(`${where}: imports ${spec}, a test file`), `${where} is not named in: ${text}`);
  }
  assert.ok(text.includes('plugins/openspec/hooks/test-fixtures.mjs'), 'the message names the module to import');
  assert.ok(!text.includes(`${HOOKS}/clean${TEST_EXT}:`), 'a clean file is not named');
  assert.match(text, /refused: 5 test-file imports/);
});

test('suite-speed AC-3 a fixtures module that imports a test file is refused by file and line', async () => {
  const spec = `./helper${TEST_EXT}`;
  const root = tree({
    [`${HOOKS}/test-fixtures.mjs`]: [`${IMPORT} { shared } ${FROM} '${spec}';`, ''].join('\n'),
    [`${HOOKS}/x-fixtures.mjs`]: ['export const x = 1;', `${IMPORT} '${spec}';`, ''].join('\n'),
    [`${HOOKS}/notes.mjs`]: [`${IMPORT} '${spec}';`, ''].join('\n'),
    [`${HOOKS}/clean${TEST_EXT}`]: probe(),
  });
  const out = await run(root, []);
  assert.equal(out.code, 1, either(out));
  assert.deepEqual(startLines(out), [], 'no file started');
  const text = either(out);
  for (const where of [`${HOOKS}/test-fixtures.mjs:1`, `${HOOKS}/x-fixtures.mjs:2`]) {
    assert.ok(text.includes(`${where}: imports ${spec}, a test file`), `${where} is not named in: ${text}`);
  }
  assert.ok(!text.includes(`${HOOKS}/notes.mjs:`), 'a module that is not a fixtures module is not read');
  assert.match(text, /refused: 2 test-file imports/);
});

test('suite-speed AC-3 no test file under plugins imports another test file', () => {
  assert.deepEqual(testImports(REPO_ROOT), []);
});

test('suite-speed AC-4 each file runs in its own empty TMPDIR under one run root, removed after', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const writer = (me) => probe({
    name: `suite-speed probe ${me} records its TMPDIR`,
    body: `writeFileSync(join(process.env.PROBE_MARKS, ${JSON.stringify(me)} + '.json'), JSON.stringify({ tmp: process.env.TMPDIR, entries: readdirSync(process.env.TMPDIR).length }));`,
  });
  const root = tree({ [`${HOOKS}/a${TEST_EXT}`]: writer('a'), [`${HOOKS}/b${TEST_EXT}`]: writer('b') });
  const out = await run(root, [], { env: { PROBE_MARKS: marks } });
  assert.equal(out.code, 0, either(out));
  const a = JSON.parse(readFileSync(join(marks, 'a.json'), 'utf8'));
  const b = JSON.parse(readFileSync(join(marks, 'b.json'), 'utf8'));
  assert.notEqual(a.tmp, b.tmp, 'two files share a TMPDIR');
  assert.equal(a.entries, 0);
  assert.equal(b.entries, 0);
  assert.equal(dirname(a.tmp), dirname(b.tmp), 'the two folders have different run roots');
  assert.match(dirname(a.tmp).split('/').pop(), /^devkit-suite-/);
  assert.match(a.tmp.split('/').pop(), /^\d\d$/, 'the folder of a file is its place only: a socket path under it must stay short');
  assert.equal(dirname(dirname(a.tmp)), runParent(out.base, 2));
  assert.ok(runRootLines(out).length <= 1, 'at most one run root line');
  assert.equal(existsSync(dirname(a.tmp)), false, 'the run root is still there after the run');
  assert.deepEqual(readdirSync(out.base), []);
});

test('suite-speed env: a test file does not see the user settings of the ambient environment, and keeps the rest', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const cleared = ['DEVKIT_CLAIM_STALE_MS', 'DEVKIT_STATE_DIR', 'DEVKIT_HOOK_LOG', 'DEVKIT_TRAIN_IDLE_MS', 'DEVKIT_POLL_SECONDS', 'DEVKIT_HOST',
    'DEVKIT_TEST_CONCURRENCY', 'CLAUDE_PLUGIN_OPTION_LOAD_LIMIT', 'CLAUDE_PLUGIN_OPTION_LANGUAGE', 'CLAUDE_PLUGIN_OPTION_MACHINES', 'CLAUDE_CODE_SESSION_ID'];
  const env = { PROBE_MARKS: marks, PROBE_KEPT: 'kept', DEVKIT_SUITE_GIT: 'real' };
  for (const name of cleared) env[name] = name === 'DEVKIT_TEST_CONCURRENCY' ? '3' : name === 'DEVKIT_HOST' ? 'app' : name === 'DEVKIT_STATE_DIR' ? tmpFolder('devkit-suite-state-') : '1';
  const body = `writeFileSync(join(process.env.PROBE_MARKS, 'seen.json'), JSON.stringify({ seen: Object.keys(process.env).filter((k) => k === 'CLAUDE_CODE_SESSION_ID' || ((k.startsWith('DEVKIT_') || k.startsWith('CLAUDE_PLUGIN_OPTION_')) && process.env[k] !== '')).sort(), kept: process.env.PROBE_KEPT }));`;
  const root = tree({ [`${HOOKS}/a${TEST_EXT}`]: probe({ name: 'suite-speed probe records its environment', body }) });
  const out = await run(root, [], { env });
  assert.equal(out.code, 0, either(out));
  const seen = JSON.parse(readFileSync(join(marks, 'seen.json'), 'utf8'));
  assert.deepEqual(seen.seen, ['DEVKIT_SUITE_GIT'], 'the file sees a user setting of the ambient environment');
  assert.equal(seen.kept, 'kept');
});

test('suite-speed AC-4 a symlinked TMPDIR gives each file a real path', async () => {
  const target = tmpFolder('devkit-t-');
  const link = join(tmpFolder('devkit-suite-links-'), 'link');
  symlinkSync(target, link);
  const marks = tmpFolder('devkit-suite-marks-');
  const root = tree({
    [`${HOOKS}/a${TEST_EXT}`]: probe({
      name: 'suite-speed probe reads its real path',
      body: `writeFileSync(join(process.env.PROBE_MARKS, 'a.json'), JSON.stringify({ tmp: process.env.TMPDIR, real: realpathSync(process.env.TMPDIR) }));`,
    }),
  });
  const out = await run(root, [], { base: link, env: { PROBE_MARKS: marks } });
  assert.equal(out.code, 0, either(out));
  const seen = JSON.parse(readFileSync(join(marks, 'a.json'), 'utf8'));
  assert.equal(seen.tmp, seen.real, 'the child saw a path with a symlink in it');
  assert.equal(dirname(dirname(seen.tmp)), runParent(target, 1), 'the run root is under the real path of the target');
  assert.deepEqual(readdirSync(target), []);
});

test('suite-speed AC-4 a file that leaves something in its TMPDIR fails the run and is named with what it left', async () => {
  const leaver = probe({ name: 'suite-speed probe leaves a folder', body: "mkdirSync(join(process.env.TMPDIR, 'left-behind'));" });
  const root = tree({ [`${HOOKS}/leaver${TEST_EXT}`]: leaver, [`${HOOKS}/clean${TEST_EXT}`]: probe() });
  const out = await run(root, []);
  assert.equal(out.code, 1, either(out));
  assert.match(out.stdout, new RegExp(`^LEFT .*${HOOKS}/leaver\\.test\\.mjs.*left-behind`, 'm'));
  assert.match(out.stdout, new RegExp(`^pass .*${HOOKS}/clean\\.test\\.mjs`, 'm'));
  assert.match(out.stdout, new RegExp(`^=== ${HOOKS}/leaver\\.test\\.mjs: LEFT `, 'm'));
  assert.deepEqual(readdirSync(out.base), [], 'the run root is gone');

  const many = probe({
    name: 'suite-speed probe leaves twelve files',
    body: "for (let i = 0; i < 12; i += 1) writeFileSync(join(process.env.TMPDIR, 'f' + String(i).padStart(2, '0')), '');",
  });
  const more = await run(tree({ [`${HOOKS}/many${TEST_EXT}`]: many }), []);
  assert.equal(more.code, 1, either(more));
  assert.match(more.stdout, /f00.*f09, and 2 more/, 'ten names, then the rest counted');
  assert.deepEqual(readdirSync(more.base), []);

  const failing = probe({
    name: 'suite-speed probe fails and leaves a folder',
    body: "mkdirSync(join(process.env.TMPDIR, 'left-by-failure')); assert.fail('on purpose');",
  });
  const both = await run(tree({ [`${HOOKS}/both${TEST_EXT}`]: failing }), []);
  assert.equal(both.code, 1, either(both));
  assert.match(both.stdout, new RegExp(`^FAIL .*${HOOKS}/both\\.test\\.mjs.*left: left-by-failure`, 'm'), 'a failing file names what it left');
  assert.deepEqual(readdirSync(both.base), []);
});

test('suite-speed AC-6 a failing test exits 1 and prints its name and file; the other files still run', async () => {
  const root = tree({
    [`${HOOKS}/failing${TEST_EXT}`]: probe({ name: 'suite-speed probe fails on purpose', body: "assert.fail('on purpose');" }),
    [`${HOOKS}/passing${TEST_EXT}`]: probe({ name: 'suite-speed probe passes alone' }),
  });
  const out = await run(root, []);
  assert.equal(out.code, 1, either(out));
  assert.ok(out.stdout.includes('suite-speed probe fails on purpose'), 'the failing test is not named');
  assert.ok(out.stdout.includes('suite-speed probe passes alone'), 'the other file did not run');
  assert.match(out.stdout, new RegExp(`^=== ${HOOKS}/failing\\.test\\.mjs: FAIL `, 'm'));
  assert.match(out.stdout, new RegExp(`^FAIL .*${HOOKS}/failing\\.test\\.mjs`, 'm'));
  assert.match(out.stdout, new RegExp(`^pass .*${HOOKS}/passing\\.test\\.mjs`, 'm'));
  assert.match(out.stdout, /suite: 2 files, 2 tests, 1 pass, 1 fail,/);
});

test('suite-speed AC-4 SIGTERM stops every running file, removes the run root and exits 143', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const waiter = probe({
    name: 'suite-speed probe waits to be stopped',
    body: [
      "writeFileSync(join(process.env.PROBE_MARKS, 'probe.json'), JSON.stringify({ pid: process.pid, tmp: process.env.TMPDIR }));",
      'await new Promise((resolve) => setTimeout(resolve, 30000));',
    ].join('\n'),
  });
  const root = tree({ [`${HOOKS}/waiter${TEST_EXT}`]: waiter });
  const running = start(root, [], { env: { PROBE_MARKS: marks } });
  const marker = join(marks, 'probe.json');
  const deadline = Date.now() + 20_000;
  while (!existsSync(marker) || readFileSync(marker, 'utf8') === '') {
    if (Date.now() > deadline) {
      running.child.kill('SIGKILL');
      assert.fail(`the probe never started: ${running.seen.stdout}${running.seen.stderr}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  const probeRun = JSON.parse(readFileSync(marker, 'utf8'));
  const sent = Date.now();
  running.child.kill('SIGTERM');
  const out = await running.done;
  assert.ok(Date.now() - sent < 15_000, 'the script took more than 15 seconds to stop');
  assert.equal(out.code, 143, either(out));
  assert.ok(out.stdout.includes('interrupted; still running: '), out.stdout);
  assert.ok(out.stdout.includes(`${HOOKS}/waiter${TEST_EXT}`), 'the running file is not named');
  let gone = false;
  for (let i = 0; i < 100 && !gone; i += 1) {
    try {
      process.kill(probeRun.pid, 0);
      await new Promise((resolve) => setTimeout(resolve, 50));
    } catch (error) {
      assert.equal(error.code, 'ESRCH');
      gone = true;
    }
  }
  assert.ok(gone, 'the probe process is still running');
  assert.equal(existsSync(dirname(probeRun.tmp)), false, 'the run root is still there');
  assert.deepEqual(readdirSync(out.base), []);
});

// Invariant: scripts/check.py refuses a skipped, only or todo test in the suite's files and leaves compozy's alone.
// Layer: scripts/check.py. Suite: test-suite.test.mjs.
// The skip forms are joined from pieces, so the check does not find them in this file.
const SKIPPED_TEST_FORMS = [
  "test." + "skip('a skipped test', () => {});",
  "test('an only test', { on" + "ly: true }, () => {});",
  "test." + "todo('a todo test');",
];
const NOT_A_TEST_CALL = "const options = { sk" + "ip: true, on" + "ly: false };";

test('suite-speed AC-5c check.py refuses skip, only and todo in the suite test files, not in compozy', () => {
  const checkPy = join(REPO_ROOT, 'scripts', 'check.py');
  const check = (files) => {
    const root = tmpFolder('devkit-suite-check-');
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    const r = spawnSync('python3', [checkPy, '--root', root], { encoding: 'utf8' });
    return { code: r.status, out: r.stdout + r.stderr };
  };
  const body = [NOT_A_TEST_CALL, ...SKIPPED_TEST_FORMS, ''].join('\n');
  const refused = check({ [`${HOOKS}/a${TEST_EXT}`]: body });
  assert.equal(refused.code, 1, refused.out);
  const lines = refused.out.split('\n').filter((line) => line.includes('a test is skipped'));
  assert.deepEqual(
    lines.map((line) => line.split(' ')[0]),
    [`${HOOKS}/a${TEST_EXT}:2:`, `${HOOKS}/a${TEST_EXT}:3:`, `${HOOKS}/a${TEST_EXT}:4:`],
    refused.out,
  );
  assert.ok(lines[0].includes('(skip, only or todo); the suite runs every test'), lines[0]);
  const [skipForm, onlyForm, todoForm] = SKIPPED_TEST_FORMS;
  const compozy = check({ [`plugins/compozy/skills/x/b${TEST_EXT}`]: [NOT_A_TEST_CALL, skipForm, todoForm, ''].join('\n') });
  assert.equal(compozy.code, 0, compozy.out);
  assert.equal(compozy.out.trim(), 'all checks passed');
  const compozyOnly = check({ [`plugins/compozy/skills/x/b${TEST_EXT}`]: [NOT_A_TEST_CALL, skipForm, onlyForm, ''].join('\n') });
  assert.equal(compozyOnly.code, 1, compozyOnly.out);
  const onlyLines = compozyOnly.out.split('\n').filter((line) => line.includes('a test is skipped'));
  assert.deepEqual(onlyLines.map((line) => line.split(' ')[0]), [`plugins/compozy/skills/x/b${TEST_EXT}:3:`], compozyOnly.out);
  const clean = check({ [`${HOOKS}/c${TEST_EXT}`]: [NOT_A_TEST_CALL, "test('fine', () => {});", ''].join('\n') });
  assert.equal(clean.code, 0, clean.out);
  assert.equal(clean.out.trim(), 'all checks passed');
});

// Invariant: the documents and the agents' context name the one suite command, and no file outside the records names the
// old one (the guard file as the command, or as the file the other test files are imported by).
// Layer: the documents. Suite: test-suite.test.mjs.
// Both expressions are joined from pieces, so this file does not match them itself.
const GUARD = 'guard' + '\\.test\\.mjs';
const OLD_COMMAND = new RegExp('node --test(?: [^ `\\n]+)* plugins/openspec/hooks/' + GUARD);
const OLD_HEADER = new RegExp('Imported by (?:hooks/|plugins/openspec/hooks/)?' + GUARD);
// Records that quote the old command as the state they replace or as history.
const OLD_COMMAND_EXEMPT = ['openspec/' + 'changes/', 'CHANGE' + 'LOG.md', 'plugins/' + 'panel/', 'docs/' + 'adr/'];
const ONE_COMMAND = 'node scripts/' + 'test-suite.mjs';

test('suite-speed AC-7 the docs and the agents context name the one command, and no file outside the records names the old one', () => {
  for (const doc of ['CLAUDE.md', 'CONTRIBUTING.md', 'plugins/openspec/README.md', 'openspec/config.yaml']) {
    assert.ok(readFileSync(join(REPO_ROOT, doc), 'utf8').includes(ONE_COMMAND), `${doc} does not hold ${ONE_COMMAND}`);
  }
  const listed = spawnSync('git', ['ls-files', '-z'], { cwd: REPO_ROOT, encoding: 'utf8' });
  assert.equal(listed.status, 0, listed.stderr);
  const names = [];
  for (const path of listed.stdout.split('\0').filter(Boolean)) {
    if (OLD_COMMAND_EXEMPT.some((prefix) => path.startsWith(prefix))) continue;
    let text;
    try {
      text = readFileSync(join(REPO_ROOT, path), 'utf8');
    } catch {
      continue; // deleted in the working tree, a dangling link or a folder (a submodule)
    }
    text.split('\n').forEach((line, index) => {
      if (OLD_COMMAND.test(line) || OLD_HEADER.test(line)) names.push(`${path}:${index + 1}: ${line.trim()}`);
    });
  }
  assert.deepEqual(names, [], 'these lines still name the old command or the guard as the importer of the test files');
});

// Invariant: CLAUDE.md and CONTRIBUTING.md state the time the suite measured on an idle 8-core machine, not the old
// figures. The figure is evidence (measure.md), never a constant here: the test recognises the form it is written in.
// Layer: the documents. Suite: test-suite.test.mjs.
// The old figures are joined from pieces, so this file does not hold them itself.
const OLD_FIGURES = ['13 to 21 ' + 'minutes', 'about 13 ' + 'minutes', 'about 10 ' + 'minutes'];
const MEASURED = /about \d+ minutes on an idle \d+-core machine/;
const MEASURED_AT = /about \d+ minutes on an idle \d+-core machine; \d+:\d{2} observed on [0-9a-f]{7,40}\b/;

test('suite-speed AC-8 CLAUDE.md and CONTRIBUTING.md state the measured time', () => {
  const claude = readFileSync(join(REPO_ROOT, 'CLAUDE.md'), 'utf8');
  const contributing = readFileSync(join(REPO_ROOT, 'CONTRIBUTING.md'), 'utf8');
  for (const [doc, text] of [['CLAUDE.md', claude], ['CONTRIBUTING.md', contributing]]) {
    for (const old of OLD_FIGURES) assert.ok(!text.includes(old), `${doc} still holds the old figure "${old}"`);
  }
  const row = claude.split('\n').find((line) => line.includes(ONE_COMMAND));
  assert.ok(row, `CLAUDE.md has no line holding ${ONE_COMMAND}`);
  assert.match(row, MEASURED, 'the CLAUDE.md row does not state the measured time');
  assert.ok(contributing.includes(ONE_COMMAND), `CONTRIBUTING.md does not hold ${ONE_COMMAND}`);
  const after = contributing.slice(contributing.indexOf(ONE_COMMAND));
  const paragraph = after.split(/\n[ \t]*\n/)[1] ?? '';
  assert.match(paragraph, MEASURED_AT, 'the CONTRIBUTING.md paragraph after the command block does not state the measured time');
});

// suite-socket-path: the run root fits a Unix socket path (macOS holds 104 bytes in sun_path, the terminator included).

// A folder whose real path is at least 60 bytes: nested folders under a tmpFolder until it is.
function longTmp() {
  let folder = tmpFolder('devkit-long-');
  while (Buffer.byteLength(realpathSync(folder)) < 60) {
    folder = join(folder, 'nested');
    mkdirSync(folder);
  }
  return folder;
}

// A path whose parent is a regular file: realpath and mkdir fail with ENOTDIR on every platform.
function belowAFile() {
  const file = join(tmpFolder('devkit-file-'), 'plain');
  writeFileSync(file, 'x');
  return join(file, 'below');
}

// The child binds a Unix socket where fakeCompozy(...).daemon does: <TMPDIR>/devkit-ch-xxxxxx/daemon.sock.
const BIND_PROBE_BODY = [
  "const { createServer } = await import('node:net');",
  "const { rmSync } = await import('node:fs');",
  "const folder = join(process.env.TMPDIR, 'devkit-ch-xxxxxx');",
  'mkdirSync(folder);',
  'const server = createServer();',
  'let bound = true;',
  "try { await new Promise((resolve, reject) => { server.once('error', reject); server.listen(join(folder, 'daemon.sock'), resolve); }); } catch (error) { bound = error.code || String(error); }",
  "writeFileSync(join(process.env.PROBE_MARKS, 'a.json'), JSON.stringify({ tmp: process.env.TMPDIR, bound }));",
  'if (bound === true) await new Promise((resolve) => server.close(resolve));',
  'rmSync(folder, { recursive: true, force: true });',
].join('\n');

test('suite-socket-path AC-4 under a TMPDIR of 60 bytes or more a child binds <TMPDIR>/devkit-ch-xxxxxx/daemon.sock and its TMPDIR is at most 71 bytes', async () => {
  const base = longTmp();
  assert.ok(Buffer.byteLength(realpathSync(base)) >= 60);
  const marks = tmpFolder('devkit-marks-');
  const root = tree({ [`${HOOKS}/a${TEST_EXT}`]: probe({ name: 'suite-socket-path probe binds a socket', body: BIND_PROBE_BODY }) });
  const out = await run(root, [], { base, env: { PROBE_MARKS: marks } });
  assert.equal(out.code, 0, either(out));
  const seen = JSON.parse(readFileSync(join(marks, 'a.json'), 'utf8'));
  assert.equal(seen.bound, true, `the socket did not bind (${seen.bound}) under ${seen.tmp}`);
  assert.ok(Buffer.byteLength(seen.tmp) <= suiteScript.runRootLimit(1), `the child TMPDIR is ${Buffer.byteLength(seen.tmp)} bytes: ${seen.tmp}`);
  assert.equal(runRootLines(out).length, 1, out.stdout);
  assert.equal(dirname(dirname(seen.tmp)), realpathSync(suiteScript.SHORT_TMP));
  assert.equal(existsSync(dirname(seen.tmp)), false, 'the run root is still there after the run');
  assert.deepEqual(readdirSync(base), []);
});

test('suite-socket-path AC-3 under the short run root a file that leaves something still fails the run with its name, and the root is removed', async () => {
  const base = longTmp();
  const leaver = probe({ name: 'suite-socket-path probe leaves a folder', body: "mkdirSync(join(process.env.TMPDIR, 'left-behind'));" });
  const root = tree({ [`${HOOKS}/leaver${TEST_EXT}`]: leaver, [`${HOOKS}/clean${TEST_EXT}`]: probe() });
  const out = await run(root, [], { base });
  assert.equal(out.code, 1, either(out));
  assert.match(out.stdout, new RegExp(`^LEFT .*${HOOKS}/leaver\\.test\\.mjs.*left-behind`, 'm'));
  assert.match(out.stdout, new RegExp(`^pass .*${HOOKS}/clean\\.test\\.mjs`, 'm'));
  const lines = runRootLines(out);
  assert.equal(lines.length, 1, out.stdout);
  const named = /^run root: (\S+) /.exec(lines[0]);
  assert.ok(named, lines[0]);
  assert.equal(existsSync(named[1]), false, 'the run root is still there after the run');
});

test('suite-socket-path AC-2 a TMPDIR whose run root fits exactly holds it and gives no line', () => {
  const tmp = tmpFolder('devkit-fit-');
  const short = tmpFolder('devkit-short-');
  const limit = Buffer.byteLength(realpathSync(tmp)) + suiteScript.RUN_ROOT_NAME_BYTES;
  const made = suiteScript.makeRunRoot({ tmp, short, limit });
  rmSync(made.runRoot, { recursive: true, force: true });
  assert.equal(dirname(made.runRoot), realpathSync(tmp));
  assert.match(made.runRoot.split('/').pop(), /^devkit-suite-/);
  assert.equal(made.line, null);
  assert.deepEqual(readdirSync(short), []);
});

test('suite-socket-path AC-3 a TMPDIR one byte over the limit puts the run root under the short folder with one line naming where and why', () => {
  const tmp = tmpFolder('devkit-over-');
  const short = tmpFolder('devkit-sh-'); // two bytes shorter than tmp, so it fits under the limit that tmp misses by one
  const limit = Buffer.byteLength(realpathSync(tmp)) + suiteScript.RUN_ROOT_NAME_BYTES - 1;
  const made = suiteScript.makeRunRoot({ tmp, short, limit });
  rmSync(made.runRoot, { recursive: true, force: true });
  assert.equal(dirname(made.runRoot), realpathSync(short));
  assert.deepEqual(readdirSync(tmp), [], 'something was written under the TMPDIR that does not fit');
  assert.ok(made.line.startsWith(`run root: ${made.runRoot} (TMPDIR ${realpathSync(tmp)}: its run root would take `), made.line);
  assert.ok(made.line.includes(`over ${limit}`), made.line);
  assert.ok(made.line.includes(`${suiteScript.SOCKET_PATH_MAX_BYTES} bytes`), made.line);
  assert.ok(!made.line.includes('\n'), 'the line is one line');
});

test('suite-socket-path AC-3 a TMPDIR that cannot be used puts the run root under the short folder and the line says why', () => {
  const short = tmpFolder('devkit-short-');
  const made = suiteScript.makeRunRoot({ tmp: belowAFile(), short, limit: 1000 });
  rmSync(made.runRoot, { recursive: true, force: true });
  assert.equal(dirname(made.runRoot), realpathSync(short));
  assert.ok(made.line.includes('cannot be used: ENOTDIR'), made.line);
  assert.ok(!made.line.includes('\n'), 'the line is one line');
});

test('suite-socket-path AC-3 when the short folder is too long as well, a usage error names both folders and nothing is made', () => {
  const tmp = tmpFolder('devkit-fit-');
  const short = tmpFolder('devkit-short-');
  assert.throws(
    () => suiteScript.makeRunRoot({ tmp, short, limit: 10 }),
    (error) => error.name === 'UsageError'
      && error.message.startsWith('no folder can hold the run root: ')
      && error.message.includes(realpathSync(tmp))
      && error.message.includes(realpathSync(short)),
  );
  assert.deepEqual(readdirSync(tmp), []);
  assert.deepEqual(readdirSync(short), []);
});

test('suite-socket-path AC-3 when the short folder cannot be used either, a usage error names both folders', () => {
  const tmp = tmpFolder('devkit-fit-');
  const short = belowAFile();
  assert.throws(
    () => suiteScript.makeRunRoot({ tmp, short, limit: 10 }),
    (error) => error.name === 'UsageError'
      && error.message.startsWith('no folder can hold the run root: ')
      && error.message.includes(realpathSync(tmp))
      && error.message.includes(short)
      && error.message.includes('cannot be used: ENOTDIR'),
  );
  assert.deepEqual(readdirSync(tmp), []);
});

test('suite-socket-path AC-4 a TMPDIR over the limit by bytes but under it by characters puts the run root under the short folder', () => {
  const tmp = join(tmpFolder('devkit-na-'), 'ééé'); // three characters, six bytes
  mkdirSync(tmp);
  const short = tmpFolder('devkit-sh-');
  const real = realpathSync(tmp);
  const limit = [...real].length + suiteScript.RUN_ROOT_NAME_BYTES; // the characters fit, the bytes do not
  assert.ok(Buffer.byteLength(real) + suiteScript.RUN_ROOT_NAME_BYTES > limit);
  assert.ok(Buffer.byteLength(realpathSync(short)) + suiteScript.RUN_ROOT_NAME_BYTES <= limit, 'the short folder must fit');
  const made = suiteScript.makeRunRoot({ tmp, short, limit });
  rmSync(made.runRoot, { recursive: true, force: true });
  assert.equal(dirname(made.runRoot), realpathSync(short));
  assert.ok(made.line && made.line.startsWith('run root: '), String(made.line));
  assert.deepEqual(readdirSync(tmp), []);
});

test('suite-socket-path AC-3 when no folder can hold the run root, the script exits 2 with the usage before any file runs', async () => {
  assert.equal(typeof suiteScript.makeRunRoot, 'function', 'the script has no makeRunRoot');
  const base = longTmp();
  const root = tree({ [`${HOOKS}/a${TEST_EXT}`]: probe() });
  const short = belowAFile();
  const was = { tmpdir: process.env.TMPDIR, out: process.stdout.write, err: process.stderr.write };
  let stdout = '';
  let stderr = '';
  let pending;
  process.env.TMPDIR = base;
  process.stdout.write = (chunk) => { stdout += chunk; return true; };
  process.stderr.write = (chunk) => { stderr += chunk; return true; };
  try {
    pending = suiteScript.main([], root, short); // returns 2 before its first await, so the swap covers it
  } finally {
    process.stdout.write = was.out;
    process.stderr.write = was.err;
    process.env.TMPDIR = was.tmpdir;
  }
  assert.equal(await pending, 2);
  assert.ok(stderr.includes('no folder can hold the run root'), stderr);
  assert.ok(stderr.includes('usage: node scripts/test-suite.mjs'), stderr);
  assert.ok(!stdout.includes('start '), stdout);
  assert.deepEqual(readdirSync(base), []);
});

test('suite-socket-path AC-4 the run root fits by bytes: 51 fits, 52 does not, a non-ASCII byte counts', () => {
  const room = suiteScript.runRootLimit(1) - suiteScript.RUN_ROOT_NAME_BYTES; // the longest base, in bytes
  const limit = suiteScript.runRootLimit(1);
  assert.equal(suiteScript.runRootFits('/' + 'a'.repeat(room - 1), limit), true);
  assert.equal(suiteScript.runRootFits('/' + 'a'.repeat(room), limit), false);
  assert.equal(suiteScript.runRootFits('/' + 'é' + 'a'.repeat(room - 3), limit), true); // room bytes, room - 1 characters
  assert.equal(suiteScript.runRootFits('/' + 'é' + 'a'.repeat(room - 2), limit), false);
});

test('suite-socket-path AC-4 the run-root limit leaves room for a wider place: 71 up to 100 files, one less from 101', () => {
  assert.equal(suiteScript.runRootLimit(1), suiteScript.runRootLimit(100));
  assert.equal(suiteScript.runRootLimit(101), suiteScript.runRootLimit(100) - 1);
  // 103 is the macOS sun_path size (104) less the terminator: the run root, a slash and two digits, and the socket tail.
  assert.equal(suiteScript.runRootLimit(1) + 1 + 2 + suiteScript.SOCKET_TAIL_BYTES, 103);
});

// A folder whose real path is exactly `bytes` bytes: under a tmpFolder when the test's own TMPDIR leaves room for a
// folder name of two characters at least, else under the real short folder (a unique name, removed by `cleanup`).
function exactTmp(bytes) {
  const parent = realpathSync(tmpFolder('devkit-ex-'));
  if (Buffer.byteLength(parent) + 3 <= bytes) {
    const folder = join(parent, 'p'.repeat(bytes - Buffer.byteLength(parent) - 1));
    mkdirSync(folder);
    return { folder, cleanup() {} };
  }
  const shortReal = realpathSync(suiteScript.SHORT_TMP);
  const name = `devkit-ex-${process.pid}-${Date.now()}`;
  const folder = join(shortReal, name.padEnd(bytes - Buffer.byteLength(shortReal) - 1, 'p'));
  mkdirSync(folder);
  return { folder, cleanup() { rmSync(folder, { recursive: true, force: true }); } };
}

test('suite-socket-path AC-4 a TMPDIR of exactly the longest base keeps the run root inside it and a socket bound at 103 bytes', async () => {
  const room = suiteScript.runRootLimit(1) - suiteScript.RUN_ROOT_NAME_BYTES; // 51
  const { folder: base, cleanup } = exactTmp(room);
  try {
    assert.equal(Buffer.byteLength(realpathSync(base)), room);
    const marks = tmpFolder('devkit-marks-');
    const root = tree({ [`${HOOKS}/a${TEST_EXT}`]: probe({ name: 'suite-socket-path probe binds a socket', body: BIND_PROBE_BODY }) });
    const out = await run(root, [], { base, env: { PROBE_MARKS: marks } });
    assert.equal(out.code, 0, either(out));
    const seen = JSON.parse(readFileSync(join(marks, 'a.json'), 'utf8'));
    assert.equal(seen.bound, true, `the socket did not bind (${seen.bound}) under ${seen.tmp}`);
    assert.equal(Buffer.byteLength(dirname(seen.tmp)), suiteScript.runRootLimit(1), `the run root is not at the limit: ${seen.tmp}`);
    assert.equal(Buffer.byteLength(join(seen.tmp, 'devkit-ch-xxxxxx', 'daemon.sock')), suiteScript.SOCKET_PATH_MAX_BYTES);
    assert.deepEqual(runRootLines(out), [], 'the fits branch prints no run root line');
    assert.equal(dirname(dirname(seen.tmp)), realpathSync(base));
    assert.equal(existsSync(dirname(seen.tmp)), false, 'the run root is still there after the run');
    assert.deepEqual(readdirSync(base), []);
  } finally {
    cleanup();
  }
});

// ---------------------------------------------------------------- suite-tmpdir-nested-root: the nested run roots
// Invariant: the nested numbers are the literals 36, 71 and 12 (11 from 101 files), and the nested base is the folder `start()` of this file gives
// (the /devkit-b-XXXXXX base and the run root's name), so the longest real folder that leaves room for it is 12 bytes up to 100 files.
// Layer: scripts/test-suite.mjs#nestedTmpLimit, #runRootLimit and their constants. Suite: test-suite.test.mjs.
test('suite-tmpdir-nested-root AC-1 T-1 the nested need equals what the file\'s own nested runs take', () => {
  assert.equal(suiteScript.NESTED_RUN_ROOT_BYTES, 36, 'a nested run adds 36 bytes: /devkit-b-XXXXXX and /devkit-suite-XXXXXX');
  assert.equal(suiteScript.runRootLimit(1), 71, 'the run root of one file takes at most 71 bytes');
  assert.equal(suiteScript.NESTED_BASE_BYTES, Buffer.byteLength('/' + basename(tmpFolder('devkit-b-'))));
  assert.equal(suiteScript.nestedTmpLimit(1), 12);
  assert.equal(suiteScript.nestedTmpLimit(100), 12);
  assert.equal(suiteScript.nestedTmpLimit(101), 11);
});

// Invariant: the nested limit is in bytes and inclusive: the limit's bytes fit, one more does not, a non-ASCII byte counts as its bytes;
// one file gives the literal 12, any other count follows `nestedTmpLimit(fileCount)`, so the test does not pin the suite's own file count.
// Layer: scripts/test-suite.mjs#nestedRunRootFits. Suite: test-suite.test.mjs.
test('suite-tmpdir-nested-root AC-1 T-2 the limit\'s bytes fit, one more does not, a non-ASCII byte counts', () => {
  assert.equal(suiteScript.nestedRunRootFits('/' + 'a'.repeat(11), 1), true, '12 bytes, 1 file');
  assert.equal(suiteScript.nestedRunRootFits('/' + 'a'.repeat(12), 1), false, '13 bytes, 1 file');
  assert.equal(suiteScript.nestedRunRootFits('/é' + 'a'.repeat(9), 1), true, '12 bytes with a non-ASCII byte, 1 file');
  assert.equal(suiteScript.nestedRunRootFits('/é' + 'a'.repeat(10), 1), false, '13 bytes with a non-ASCII byte, 1 file');
  const fileCount = suiteFiles(REPO_ROOT).length;
  const limit = suiteScript.nestedTmpLimit(fileCount);
  assert.equal(suiteScript.nestedRunRootFits('/' + 'a'.repeat(limit - 1), fileCount), true, `${limit} bytes, ${fileCount} files`);
  assert.equal(suiteScript.nestedRunRootFits('/' + 'a'.repeat(limit), fileCount), false, `${limit + 1} bytes, ${fileCount} files`);
  assert.equal(suiteScript.nestedRunRootFits('/é' + 'a'.repeat(limit - 3), fileCount), true, `${limit} bytes with a non-ASCII byte, ${fileCount} files`);
  assert.equal(suiteScript.nestedRunRootFits('/é' + 'a'.repeat(limit - 2), fileCount), false, `${limit + 1} bytes with a non-ASCII byte, ${fileCount} files`);
});

// Invariant: the warning is one line naming the folder, its bytes, the limit and "shorten TMPDIR", printed only for a long folder
// when a nesting file is chosen. Layer: scripts/test-suite.mjs#nestedRunRootLine. Suite: test-suite.test.mjs.
test('suite-tmpdir-nested-root AC-2 T-3 the line is one line naming the folder, its bytes, the limit and shorten TMPDIR, only for a long folder with a nesting file', () => {
  const [nesting] = suiteScript.NESTING_FILES;
  const chosen = [nesting, `${HOOKS}/a${TEST_EXT}`];
  const line = suiteScript.nestedRunRootLine({ runRoot: '/var/tmp/devkit-suite/devkit-suite-abcdef', chosen, fileCount: 2 });
  assert.equal(typeof line, 'string');
  assert.ok(line.startsWith('nested run root: TMPDIR /var/tmp/devkit-suite takes 21 bytes, over 12, '), line);
  assert.ok(line.endsWith('shorten TMPDIR to 12 bytes or fewer'), line);
  assert.equal(line.includes('\n'), false, 'one line');
  assert.equal(suiteScript.nestedRunRootLine({ runRoot: '/var/tmp/ds/devkit-suite-abcdef', chosen, fileCount: 2 }), null, '11 bytes fit');
  assert.equal(suiteScript.nestedRunRootLine({ runRoot: '/var/tmp/d12/devkit-suite-abcdef', chosen, fileCount: 2 }), null, '12 bytes fit');
  assert.equal(
    suiteScript.nestedRunRootLine({ runRoot: '/var/tmp/devkit-suite/devkit-suite-abcdef', chosen: [`${HOOKS}/a${TEST_EXT}`], fileCount: 2 }),
    null,
    'no nesting file chosen',
  );
});

// Invariant: the warning is a print only: with a long TMPDIR and the nesting file it is printed once, as the whole line (its bytes and the maximum
// for the tree's 2 files), and the exit code and the run root's
// base are those of a run without it; a selection without the nesting file prints none. Layer: scripts/test-suite.mjs#main. Suite: test-suite.test.mjs.
test('suite-tmpdir-nested-root AC-2 T-4 end to end, the line is printed once and changes nothing else', async () => {
  const root = tree({ [`${HOOKS}/test-suite${TEST_EXT}`]: probe(), [`${HOOKS}/a${TEST_EXT}`]: probe() });
  const { folder: base, cleanup } = exactTmp(30); // 12 < bytes <= 51 whatever this file's own TMPDIR is: the nested run root fits under it and the folder is long
  try {
    const real = realpathSync(base);
    assert.ok(Buffer.byteLength(real) > 12, `this test needs a real TMPDIR over 12 bytes, as the suite's own runs have; the nested run root line names that need: ${real}`);
    assert.equal(runParent(base, 2), real, 'the run root stays under the base');
    const first = await run(root, [], { base });
    assert.equal(first.code, 0, either(first));
    const lines = first.stdout.split('\n').filter((line) => line.startsWith('nested run root: '));
    assert.equal(lines.length, 1, first.stdout);
    assert.equal(
      lines[0],
      `nested run root: TMPDIR ${real} takes ${Buffer.byteLength(real)} bytes, over 12, so the run roots plugins/openspec/hooks/test-suite.test.mjs makes inside its TMPDIR would put Unix socket paths over 103 bytes; shorten TMPDIR to 12 bytes or fewer`,
      lines[0],
    );
    assert.deepEqual(runRootLines(first), []);
    assert.deepEqual(readdirSync(base), []);
    const second = await run(root, [`${HOOKS}/a${TEST_EXT}`], { base });
    assert.equal(second.code, 0, either(second));
    assert.equal(second.stdout.split('\n').some((line) => line.startsWith('nested run root: ')), false, second.stdout);
    assert.deepEqual(runRootLines(second), []);
  } finally {
    cleanup();
  }
});

// Invariant: in the `--own-files` branch `main()` passes the selected files as `chosen` and the suite's file count as `fileCount`: the whole
// line is printed once, with the maximum of 101 files, when the own file selects the nesting file, and none when it selects another.
// Layer: scripts/test-suite.mjs#main. Suite: test-suite.test.mjs.
test('nested-line-main-tests AC-2 T-1 --own-files over 101 files prints the whole line once when the own file selects the nesting file, and none when it selects another', async () => {
  const NEST = 'plugins/openspec/hooks/test-suite.test.mjs';
  const A = `${HOOKS}/a${TEST_EXT}`;
  const NEST_MOD = `${HOOKS}/nest.mjs`;
  const A_MOD = `${HOOKS}/mod-a.mjs`;
  const FILL_MOD = `${HOOKS}/fill.mjs`;
  const CHECK = `${HOOKS}/deliver-check.mjs`;
  const fillers = Array.from({ length: 99 }, (_, n) => `${HOOKS}/f${String(n).padStart(2, '0')}${TEST_EXT}`);
  const files = { [NEST]: probe(), [A]: probe(), [NEST_MOD]: 'export const x = 1;\n', [A_MOD]: 'export const x = 1;\n', [FILL_MOD]: 'export const x = 1;\n' };
  for (const filler of fillers) files[filler] = probe();
  files['scripts/test-map.json'] = JSON.stringify({ slow: [], shared: {}, files: { [NEST_MOD]: [NEST], [A_MOD]: [A], [FILL_MOD]: fillers, [CHECK]: [A] } });
  const root = tree(files);
  const { folder: base, cleanup } = exactTmp(30);
  try {
    const real = realpathSync(base);
    assert.equal(suiteScript.suiteFiles(root).length, 101, 'the tree holds 101 suite files');
    assert.ok(Buffer.byteLength(real) > 12, `this test needs a real TMPDIR over 12 bytes: ${real}`);
    assert.equal(runParent(base, 101), real, 'the run root stays under the base');
    const nestedLines = (out) => out.stdout.split('\n').filter((line) => line.startsWith('nested run root: '));
    const selected = (out) => out.stdout.split('\n').filter((line) => line.startsWith('selected '));

    commitOnBranch(root, { [NEST_MOD]: 'export const x = 2;\n' });
    const first = await run(root, ['--own-files'], { base });
    assert.equal(first.code, 0, either(first));
    assert.deepEqual(selected(first), [`selected ${NEST} by ${NEST_MOD}`]);
    assert.deepEqual(startLines(first), [NEST]);
    assert.deepEqual(
      nestedLines(first),
      [`nested run root: TMPDIR ${real} takes ${Buffer.byteLength(real)} bytes, over 11, so the run roots ${NEST} makes inside its TMPDIR would put Unix socket paths over 103 bytes; shorten TMPDIR to 11 bytes or fewer`],
    );
    assert.deepEqual(runRootLines(first), []);
    assert.deepEqual(readdirSync(base), []);

    gitIn(root, 'switch', '-q', '-c', 'feature-2', 'main');
    commitOnBranch(root, { [A_MOD]: 'export const x = 2;\n' });
    const second = await run(root, ['--own-files'], { base });
    assert.equal(second.code, 0, either(second));
    assert.deepEqual(selected(second), [`selected ${A} by ${A_MOD}`]);
    assert.deepEqual(startLines(second), [A]);
    assert.deepEqual(nestedLines(second), [], 'no nesting file selected, no line');
  } finally {
    cleanup();
  }
});

// Invariant: `main()` measures the folder of the run root it made, not the TMPDIR it was given: a TMPDIR too long for the run root puts the run
// root under the short folder, where the nested need fits, so no line is printed. Layer: scripts/test-suite.mjs#main. Suite: test-suite.test.mjs.
test('nested-line-main-tests AC-3 T-2 a TMPDIR too long for the run root puts it under the short folder and prints no nested line', async () => {
  const NEST = 'plugins/openspec/hooks/test-suite.test.mjs';
  const A = `${HOOKS}/a${TEST_EXT}`;
  const root = tree({ [NEST]: probe(), [A]: probe() });
  const { folder: base, cleanup } = exactTmp(60);
  try {
    const short = realpathSync('/tmp');
    assert.equal(Buffer.byteLength(realpathSync(base)), 60, 'the base is 60 bytes, too long for the run root of 2 files');
    assert.equal(runParent(base, 2), short, 'the run root falls back to the short folder');
    assert.ok(Buffer.byteLength(short) <= 12, `this test needs the real /tmp within the nested limit of 12 bytes: ${short}`);
    const out = await run(root, [], { base });
    assert.equal(out.code, 0, either(out));
    const lines = runRootLines(out);
    assert.equal(lines.length, 1, out.stdout);
    assert.ok(lines[0].startsWith(`run root: ${short}/devkit-suite-`), lines[0]);
    assert.equal(out.stdout.split('\n').some((line) => line.startsWith('nested run root: ')), false, out.stdout);
    assert.deepEqual(startLines(out).sort(), [A, NEST].sort());
    assert.deepEqual(readdirSync(base), []);
  } finally {
    cleanup();
  }
});

// Invariant: CONTRIBUTING.md states the number the script computes and names the line, and says that no folder under /tmp or /var/tmp fits on macOS. Layer: the text of CONTRIBUTING.md. Suite: test-suite.test.mjs.
test('suite-tmpdir-nested-root AC-3 T-5 the CONTRIBUTING.md paragraph states the nested limit and the line', () => {
  const contributing = readFileSync(join(REPO_ROOT, 'CONTRIBUTING.md'), 'utf8');
  const paragraph = contributing.split('\n\n').find((part) => part.includes('so the run root takes at most 71'));
  assert.ok(paragraph, 'no paragraph holds the run root limit');
  assert.ok(paragraph.includes(`${suiteScript.nestedTmpLimit(suiteFiles(REPO_ROOT).length)} bytes`), 'the nested limit in bytes');
  assert.ok(paragraph.includes('`nested run root:`'), 'the line');
  assert.ok(paragraph.includes('/var/tmp/ds'), 'the short TMPDIR for gate runs');
  assert.ok(paragraph.includes('on macOS no folder under `/tmp` or `/var/tmp` does'), 'no macOS folder fits');
  assert.ok(paragraph.includes(`\`/private/tmp\` alone takes ${Buffer.byteLength('/private/tmp')} bytes`), 'the bytes /private/tmp takes');
});

// ---------------------------------------------------------------- selective-tests-by-map-2: the selection (D-5)
// Invariant: `selectTests` classes each own path by the first rule that matches (S1 a suite test, S2 a deleted one, S3 a shared helper,
// S4 a map entry, S5 openspec/, S6 docs, S7 anything else), then S8 adds the map's `scanners` for a test file or a fixtures module under
// plugins/ (fast-suite D-12), and gives `files`, `whole` or `none`. In the direct tier (fast-suite D-14) D-R1 a suite test selects itself,
// D-R2 an own path whose exact key has a `direct` entry selects only those tests, D-R3 S8 adds the scanners and D-R4 every other path
// takes its full-tier rule. Layer: the pure function of
// scripts/test-suite.mjs (the change's decision 2: a change runs only the tests its own files map to). Suite: test-suite.

const SELECT_SUITE = ['a', 'b', 'c', 'slow', 'slow2'].map((name) => `${HOOKS}/${name}${TEST_EXT}`);
const [TA, TB, TC, TSLOW, TSLOW2] = SELECT_SUITE;
const modPath = (name) => `${HOOKS}/${name}.mjs`;
// `map` is merged over an empty map whose slow tests are `slow` and `slow2`; `tier`, when given, is passed through (fast-suite D-14).
// `base`, when given, is the reader of the base map and the name search (own-files-deleted-path D-1), passed through.
const pick = ({ own, map = {}, suite = SELECT_SUITE, exists = () => true, uses = new Map(), tier, base }) =>
  suiteScript.selectTests({ own, map: { slow: [TSLOW, TSLOW2], shared: {}, files: {}, direct: {}, ...map }, suite, exists, uses, tier, base });
const noCover = (...paths) => `no entry of scripts/test-map.json covers ${paths.join(', ')}`;

test('selective-tests-by-map-2 AC-1 T-1 S4 an exact key selects its fast and its slow tests, each with the own path that selected it; a test no key links is not selected', () => {
  const result = pick({ own: [modPath('m')], map: { files: { [modPath('m')]: [TA, TSLOW] } } });
  assert.deepEqual(result, { kind: 'files', files: [{ file: TA, by: [modPath('m')] }, { file: TSLOW, by: [modPath('m')] }] });
  assert.ok(!result.files.some((f) => f.file === TB || f.file === TC), 'a test no key links is not selected');
});

test('selective-tests-by-map-2 AC-1 T-2 two own files linking one test: both are in its by, and the test is selected once', () => {
  const result = pick({ own: [modPath('n'), modPath('m')], map: { files: { [modPath('m')]: [TA, TB], [modPath('n')]: [TB] } } });
  assert.deepEqual(result, { kind: 'files', files: [{ file: TA, by: [modPath('m')] }, { file: TB, by: [modPath('m'), modPath('n')] }] });
});

test('selective-tests-by-map-2 AC-1 T-3 S1 a touched suite test, slow or fast, selects itself; S2 a deleted one selects nothing', () => {
  assert.deepEqual(pick({ own: [TSLOW] }), { kind: 'files', files: [{ file: TSLOW, by: [TSLOW] }] });
  assert.deepEqual(pick({ own: [TA] }), { kind: 'files', files: [{ file: TA, by: [TA] }] });
  const gone = `${HOOKS}/gone${TEST_EXT}`;
  assert.deepEqual(pick({ own: [gone], exists: (path) => path !== gone }), { kind: 'none', count: 1 });
  assert.deepEqual(pick({ own: [gone, TA], exists: (path) => path !== gone }), { kind: 'files', files: [{ file: TA, by: [TA] }] }, 'a deleted test beside a kept one adds nothing');
});

test('selective-tests-by-map-2 AC-1 T-4 S4 a folder key covers a path under it; the exact key beats the folder; the longer folder beats the shorter; a sibling is not covered', () => {
  const files = { 'plugins/x/': [TA], 'plugins/x/deep/': [TB], 'plugins/x/deep/exact.json': [TC] };
  assert.deepEqual(pick({ own: ['plugins/x/other.json'], map: { files } }), { kind: 'files', files: [{ file: TA, by: ['plugins/x/other.json'] }] });
  assert.deepEqual(pick({ own: ['plugins/x/deep/f.json'], map: { files } }), { kind: 'files', files: [{ file: TB, by: ['plugins/x/deep/f.json'] }] }, 'the longer folder key');
  assert.deepEqual(pick({ own: ['plugins/x/deep/exact.json'], map: { files } }), { kind: 'files', files: [{ file: TC, by: ['plugins/x/deep/exact.json'] }] }, 'the exact key');
  assert.deepEqual(pick({ own: ['plugins/xy/f.json'], map: { files } }), { kind: 'whole', reason: noCover('plugins/xy/f.json') }, 'a sibling of the folder is not under it');
});

test('selective-tests-by-map-2 AC-2 AC-3 T-5 S3 a shared helper selects the fast tests that use it and no slow one, no other', () => {
  const helper = modPath('helper');
  const uses = new Map([[helper, [TA, TB, TSLOW]]]);
  const result = pick({ own: [helper], map: { shared: { [helper]: [] } }, uses });
  assert.deepEqual(result, { kind: 'files', files: [{ file: TA, by: [helper] }, { file: TB, by: [helper] }] });
  assert.ok(!result.files.some((f) => f.file === TSLOW), 'a slow importer is not selected');
  assert.ok(!result.files.some((f) => f.file === TC), 'a fast non-importer is not selected');
  assert.deepEqual(pick({ own: [helper], map: { shared: { [helper]: [] } } }), { kind: 'none', count: 1 }, 'a helper no test uses selects nothing');
});

test('selective-tests-by-map-2 AC-2 T-6 S3 a slow test the helper entry links is selected; the same slow test unlinked is not', () => {
  const helper = modPath('helper');
  const uses = new Map([[helper, [TA, TSLOW, TSLOW2]]]);
  const linked = pick({ own: [helper], map: { shared: { [helper]: [TSLOW] } }, uses });
  assert.deepEqual(linked.files.map((f) => f.file), [TA, TSLOW]);
  assert.deepEqual(linked.files.find((f) => f.file === TSLOW).by, [helper]);
  assert.ok(!linked.files.some((f) => f.file === TSLOW2), 'the slow test the entry does not link is not selected');
});

test('selective-tests-by-map-2 AC-4 T-7 S7 an unmapped code path gives the whole suite naming it; mapped it gives its tests; under a key with an empty list it gives the whole suite again', () => {
  const code = modPath('new');
  assert.deepEqual(pick({ own: [code] }), { kind: 'whole', reason: noCover(code) });
  assert.deepEqual(pick({ own: [code], map: { files: { [code]: [TA] } } }), { kind: 'files', files: [{ file: TA, by: [code] }] });
  assert.deepEqual(pick({ own: [code], map: { files: { [code]: [] } } }), { kind: 'whole', reason: noCover(code) }, 'an exact key with no test covers nothing');
  assert.deepEqual(pick({ own: [`${HOOKS}/sub/deep.mjs`], map: { files: { [`${HOOKS}/sub/`]: [] } } }), { kind: 'whole', reason: noCover(`${HOOKS}/sub/deep.mjs`) }, 'a folder key with no test covers nothing');
  assert.deepEqual(pick({ own: [modPath('z'), code] }), { kind: 'whole', reason: noCover(code, modPath('z')) }, 'every unmapped path is named, in order');
});

test('selective-tests-by-map-2 AC-4 T-8 S5 and S6 select nothing; an unmapped markdown file under plugins/ gives the whole suite; a mapped openspec/ path or root markdown gives its tests', () => {
  assert.deepEqual(pick({ own: ['openspec/changes/x/tasks.md', 'openspec/config.yaml'] }), { kind: 'none', count: 2 }, 'S5');
  assert.deepEqual(pick({ own: ['docs/guide.md', 'README.md'] }), { kind: 'none', count: 2 }, 'S6');
  assert.deepEqual(pick({ own: [] }), { kind: 'none', count: 0 });
  assert.deepEqual(pick({ own: ['plugins/panel/README.md'] }), { kind: 'whole', reason: noCover('plugins/panel/README.md') }, 'a markdown file under plugins/ is code');
  assert.deepEqual(pick({ own: ['openspec/config.yaml'], map: { files: { 'openspec/config.yaml': [TA] } } }), { kind: 'files', files: [{ file: TA, by: ['openspec/config.yaml'] }] }, 'a mapped openspec/ path');
  assert.deepEqual(pick({ own: ['CLAUDE.md'], map: { files: { 'CLAUDE.md': [TB] } } }), { kind: 'files', files: [{ file: TB, by: ['CLAUDE.md'] }] }, 'a mapped root markdown file');
});

test('selective-tests-by-map-2 AC-4 T-9 a path that selects nothing beside a mapped one adds nothing; an unmapped code path beside a mapped one gives the whole suite', () => {
  const files = { [modPath('m')]: [TA] };
  assert.deepEqual(pick({ own: ['docs/guide.md', modPath('m'), 'openspec/changes/x/tasks.md'], map: { files } }), { kind: 'files', files: [{ file: TA, by: [modPath('m')] }] });
  assert.deepEqual(pick({ own: ['docs/guide.md', modPath('m'), modPath('new')], map: { files } }), { kind: 'whole', reason: noCover(modPath('new')) });
});

// ---------------------------------------------------------------- own-files-deleted-path: the rule DP of selectTests (D-1, D-8 layer A)
// Invariant: DP applies only to an own path absent from disk that no current entry covers (S4 with an empty list, or S7): it takes the tests
// the base map names for it (its exact key, else its longest folder key; the `direct` entry in the direct tier), then the suite tests that
// name it at the base, then the whole suite; `deleted` is set only when a path resolved, and every other rule keeps its result. Layer: the
// pure function `selectTests` of scripts/test-suite.mjs, driven by a stub reader. Suite: test-suite.

const OLD = modPath('old');
const gone = (...paths) => (path) => !paths.includes(path);
// A stub of the base reader `{ ref, map(), named() }` that counts its calls; `named` maps a path to the tests that name it, `fail` makes every search fail.
const reader = ({ map, mapError, named = {}, fail } = {}) => {
  const calls = { map: 0, named: [] };
  return {
    ref: 'origin/main',
    calls,
    map: () => { calls.map += 1; return mapError ? { error: mapError } : { map }; },
    named: (path) => { calls.named.push(path); return fail ? { error: fail } : { tests: named[path] ?? [] }; },
  };
};
const byEntry = (path, key) => ({ path, rule: 'entry', key, ref: 'origin/main' });
const byName = (path) => ({ path, rule: 'named', ref: 'origin/main' });
const noBase = (path) => `${noCover(path)} (deleted, and no entry or test at origin/main names: ${path})`;

test('own-files-deleted-path DP-1 G1 a deleted uncovered path takes its base entry; the same path on disk gives today\'s whole suite and the reader is not called', () => {
  const base = reader({ map: { files: { [OLD]: [TA] } } });
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base }),
    { kind: 'files', files: [{ file: TA, by: [OLD] }], deleted: [byEntry(OLD, OLD)] });
  const onDisk = reader({ map: { files: { [OLD]: [TA] } } });
  assert.deepEqual(pick({ own: [OLD], base: onDisk }), { kind: 'whole', reason: noCover(OLD) });
  assert.deepEqual([onDisk.calls.map, onDisk.calls.named], [0, []]);
});

test('own-files-deleted-path DP-2 G2 a deleted path under a current folder key with tests keeps S4 and the reader is not called; under a key with an empty list DP takes it', () => {
  const sub = `${HOOKS}/sub/`;
  const path = `${sub}x.mjs`;
  const covered = reader({ map: { files: { [path]: [TC] } } });
  assert.deepEqual(pick({ own: [path], map: { files: { [sub]: [TB] } }, exists: gone(path), base: covered }), { kind: 'files', files: [{ file: TB, by: [path] }] });
  assert.deepEqual([covered.calls.map, covered.calls.named], [0, []]);
  const empty = reader({ map: { files: { [sub]: [TC] } } });
  assert.deepEqual(pick({ own: [path], map: { files: { [sub]: [] } }, exists: gone(path), base: empty }),
    { kind: 'files', files: [{ file: TC, by: [path] }], deleted: [byEntry(path, sub)] });
});

test('own-files-deleted-path DP-3 the exclusions S2, S5 and S6 keep their result and never read the base; a deleted markdown file under plugins/ is taken', () => {
  const deadTest = `${HOOKS}/dead${TEST_EXT}`;
  const base = reader({ map: { files: {} }, named: { [deadTest]: [TA], 'openspec/x.md': [TA], 'README.md': [TA] } });
  const own = [deadTest, 'openspec/x.md', 'README.md'];
  assert.deepEqual(pick({ own, exists: gone(...own), base }), { kind: 'none', count: 3 });
  assert.deepEqual([base.calls.map, base.calls.named], [0, []]);
  const panel = 'plugins/panel/README.md';
  const taken = reader({ map: { files: { [panel]: [TA] } } });
  assert.deepEqual(pick({ own: [panel], exists: gone(panel), base: taken }),
    { kind: 'files', files: [{ file: TA, by: [panel] }], deleted: [byEntry(panel, panel)] });
});

test('own-files-deleted-path DP-4 with no base reader a deleted uncovered path gives today\'s whole suite', () => {
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD) }), { kind: 'whole', reason: noCover(OLD) });
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base: null }), { kind: 'whole', reason: noCover(OLD) });
});

test('own-files-deleted-path DP-5 the base key is the exact one, else the longest folder key, and the line names the key used', () => {
  const files = { 'plugins/x/': [TA], 'plugins/x/deep/': [TB], 'plugins/x/deep/f.json': [TC] };
  const one = (path) => {
    const base = reader({ map: { files } });
    return pick({ own: [path], exists: gone(path), base });
  };
  assert.deepEqual(one('plugins/x/deep/f.json'), { kind: 'files', files: [{ file: TC, by: ['plugins/x/deep/f.json'] }], deleted: [byEntry('plugins/x/deep/f.json', 'plugins/x/deep/f.json')] });
  assert.deepEqual(one('plugins/x/deep/g.json'), { kind: 'files', files: [{ file: TB, by: ['plugins/x/deep/g.json'] }], deleted: [byEntry('plugins/x/deep/g.json', 'plugins/x/deep/')] });
  assert.deepEqual(one('plugins/x/h.json'), { kind: 'files', files: [{ file: TA, by: ['plugins/x/h.json'] }], deleted: [byEntry('plugins/x/h.json', 'plugins/x/')] });
});

test('own-files-deleted-path DP-6 only the tests still in the suite are kept; an entry whose tests are all gone goes to the name search', () => {
  const dead = `${HOOKS}/dead${TEST_EXT}`;
  const partly = reader({ map: { files: { [OLD]: [TA, dead] } } });
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base: partly }),
    { kind: 'files', files: [{ file: TA, by: [OLD] }], deleted: [byEntry(OLD, OLD)] });
  const allGone = reader({ map: { files: { [OLD]: [dead] } }, named: { [OLD]: [TB] } });
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base: allGone }),
    { kind: 'files', files: [{ file: TB, by: [OLD] }], deleted: [byName(OLD)] });
  assert.deepEqual(allGone.calls.named, [OLD]);
});

test('own-files-deleted-path DP-7 the direct tier takes the base direct entry of an exact key only; every other case takes the files list; a direct entry whose tests are all gone goes to the name search', () => {
  const map = { files: { [OLD]: [TA, TB], 'plugins/x/': [TA, TB] }, direct: { [OLD]: [TA], 'plugins/x/': [TA] } };
  const folded = 'plugins/x/f.json';
  const withTier = (tier, path, base = map) => pick({ own: [path], tier, exists: gone(path), base: reader({ map: base }) });
  assert.deepEqual(withTier('direct', OLD), { kind: 'files', files: [{ file: TA, by: [OLD] }], deleted: [byEntry(OLD, OLD)] }, 'direct, exact key, direct entry');
  assert.deepEqual(withTier('full', OLD), { kind: 'files', files: [{ file: TA, by: [OLD] }, { file: TB, by: [OLD] }], deleted: [byEntry(OLD, OLD)] }, 'the full tier');
  assert.deepEqual(withTier('direct', folded), { kind: 'files', files: [{ file: TA, by: [folded] }, { file: TB, by: [folded] }], deleted: [byEntry(folded, 'plugins/x/')] }, 'a folder key');
  assert.deepEqual(withTier('direct', OLD, { files: map.files }), { kind: 'files', files: [{ file: TA, by: [OLD] }, { file: TB, by: [OLD] }], deleted: [byEntry(OLD, OLD)] }, 'no direct entry');
  const dead = `${HOOKS}/dead${TEST_EXT}`;
  const base = reader({ map: { files: map.files, direct: { [OLD]: [dead] } }, named: { [OLD]: [TC] } });
  assert.deepEqual(pick({ own: [OLD], tier: 'direct', exists: gone(OLD), base }), { kind: 'files', files: [{ file: TC, by: [OLD] }], deleted: [byName(OLD)] }, 'a direct entry with every test gone');
});

test('own-files-deleted-path DP-8 a base map that cannot be read, is not JSON, has no files object or holds no array for the key goes to the name search', () => {
  const named = { [OLD]: [TB] };
  const unusable = [
    reader({ mapError: 'cannot read at origin/main: fatal', named }),
    reader({ mapError: 'not JSON: Unexpected token', named }),
    reader({ map: { files: 5 }, named }),
    reader({ map: { files: [OLD] }, named }),
    reader({ map: { files: { [OLD]: 'x' } }, named }),
    reader({ map: null, named }),
  ];
  for (const base of unusable) {
    assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base }), { kind: 'files', files: [{ file: TB, by: [OLD] }], deleted: [byName(OLD)] });
    assert.deepEqual(base.calls.named, [OLD]);
  }
});

test('own-files-deleted-path DP-9 the name search keeps only the tests still in the suite; one that finds none leaves the path unresolved', () => {
  const base = reader({ map: {}, named: { [OLD]: [TA, 'plugins/other/x.test.mjs'] } });
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base }), { kind: 'files', files: [{ file: TA, by: [OLD] }], deleted: [byName(OLD)] });
  const outside = reader({ map: {}, named: { [OLD]: ['plugins/other/x.test.mjs'] } });
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base: outside }), { kind: 'whole', reason: noBase(OLD) });
  const none = reader({ map: {} });
  assert.deepEqual(pick({ own: [OLD], exists: gone(OLD), base: none }), { kind: 'whole', reason: noBase(OLD) });
});

test('own-files-deleted-path DP-10 when neither finds anything the reason names the path, says no entry or test names it, and carries no deleted list', () => {
  const result = pick({ own: [OLD, modPath('old2')], exists: gone(OLD, modPath('old2')), base: reader({ map: { files: {} } }) });
  assert.deepEqual(result, { kind: 'whole', reason: `${noCover(OLD, modPath('old2'))} (deleted, and no entry or test at origin/main names: ${OLD}, ${modPath('old2')})` });
  assert.ok(!('deleted' in result));
});

test('own-files-deleted-path DP-11 a git failure in the name search gives the failure form; later searches are skipped; a base entry still resolves a later path', () => {
  const first = modPath('a-old');
  const second = modPath('b-old');
  const third = modPath('c-old');
  const base = reader({ map: { files: { [third]: [TA] } }, fail: "error: 'refs/remotes/origin/main:x': unable to read abc" });
  const result = pick({ own: [first, second, third], exists: gone(first, second, third), base });
  assert.deepEqual(result, {
    kind: 'whole',
    reason: `${noCover(first, second)} (deleted, and git failed searching origin/main for ${first}, ${second}: error: 'refs/remotes/origin/main:x': unable to read abc)`,
    deleted: [byEntry(third, third)],
  });
  assert.deepEqual(base.calls.named, [first], 'the search ran once and was skipped after it failed');
});

test('own-files-deleted-path DP-12 a resolved path is not named in the reason; the parenthesis names only the unresolved deleted paths', () => {
  const unresolved = modPath('gone2');
  const kept = modPath('new');
  const base = reader({ map: { files: { [OLD]: [TA] } } });
  assert.deepEqual(pick({ own: [unresolved, kept, OLD], exists: gone(unresolved, OLD), base }), {
    kind: 'whole',
    reason: `${noCover(unresolved, kept)} (deleted, and no entry or test at origin/main names: ${unresolved})`,
    deleted: [byEntry(OLD, OLD)],
  });
  assert.deepEqual(pick({ own: [kept, OLD], exists: gone(OLD), base: reader({ map: { files: { [OLD]: [TA] } } }) }), {
    kind: 'whole',
    reason: noCover(kept),
    deleted: [byEntry(OLD, OLD)],
  });
});

test('own-files-deleted-path DP-13 the old side of a rename is taken by DP and the new side by S4', () => {
  const fresh = modPath('fresh');
  const base = reader({ map: { files: { [OLD]: [TA] } } });
  assert.deepEqual(pick({ own: [OLD, fresh], map: { files: { [fresh]: [TB] } }, exists: gone(OLD), base }), {
    kind: 'files',
    files: [{ file: TA, by: [OLD] }, { file: TB, by: [fresh] }],
    deleted: [byEntry(OLD, OLD)],
  });
});

test('own-files-deleted-path DP-14 S8 runs after DP: a deleted fixtures module resolved by DP also selects the scanners; a deleted module does not', () => {
  const fixtures = `${HOOKS}/x-fixtures.mjs`;
  const map = { scanners: [TC] };
  const scanned = reader({ map: { files: { [fixtures]: [TA] } } });
  assert.deepEqual(pick({ own: [fixtures], map, exists: gone(fixtures), base: scanned }),
    { kind: 'files', files: [{ file: TA, by: [fixtures] }, { file: TC, by: [fixtures] }], deleted: [byEntry(fixtures, fixtures)] });
  const module = reader({ map: { files: { [OLD]: [TA] } } });
  assert.deepEqual(pick({ own: [OLD], map, exists: gone(OLD), base: module }),
    { kind: 'files', files: [{ file: TA, by: [OLD] }], deleted: [byEntry(OLD, OLD)] });
});

// A folder of plain files (path relative to it -> text), for the functions that read the tree.
function files(content) {
  const root = tmpFolder('devkit-map-');
  for (const [path, text] of Object.entries(content)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const importing = (spec) => `${IMPORT} ${JSON.stringify(spec)};\n`;

test('selective-tests-by-map-2 AC-2 AC-3 T-5 sharedUses finds the tests that import a shared helper directly, through another shared helper or through a -fixtures module, and no other', () => {
  const root = files({
    [`${HOOKS}/test-fixtures.mjs`]: 'export const a = 1;\n',
    [`${HOOKS}/test-tmp.mjs`]: importing('./test-fixtures.mjs'),
    [`${HOOKS}/x-fixtures.mjs`]: importing('./test-fixtures.mjs'),
    [`${HOOKS}/product.mjs`]: importing('./test-fixtures.mjs'),
    [`${HOOKS}/direct${TEST_EXT}`]: importing('./test-fixtures.mjs'),
    [`${HOOKS}/viashared${TEST_EXT}`]: importing('./test-tmp.mjs'),
    [`${HOOKS}/viafixtures${TEST_EXT}`]: importing('./x-fixtures.mjs'),
    [`${HOOKS}/viaproduct${TEST_EXT}`]: importing('./product.mjs'),
    [`${HOOKS}/dynamic${TEST_EXT}`]: `await ${IMPORT}('./test-fixtures.mjs');\n`,
    [`${HOOKS}/other${TEST_EXT}`]: importing('./test-tmp.mjs'),
    [`${HOOKS}/none${TEST_EXT}`]: 'export const a = 1;\n',
    [`${SETUP}/parent${TEST_EXT}`]: importing('../../../../openspec/hooks/test-fixtures.mjs'),
  });
  const map = { slow: [], shared: { [`${HOOKS}/test-fixtures.mjs`]: [], [`${HOOKS}/test-tmp.mjs`]: [] }, files: {} };
  const uses = suiteScript.sharedUses(root, map, suiteScript.suiteFiles(root));
  const at = (name) => `${HOOKS}/${name}${TEST_EXT}`;
  assert.deepEqual(uses.get(`${HOOKS}/test-fixtures.mjs`), [at('direct'), at('dynamic'), at('other'), at('viafixtures'), at('viashared'), `${SETUP}/parent${TEST_EXT}`].sort());
  assert.deepEqual(uses.get(`${HOOKS}/test-tmp.mjs`), [at('other'), at('viashared')]);
  assert.ok(!uses.get(`${HOOKS}/test-fixtures.mjs`).includes(at('viaproduct')), 'a product module is not followed');
  assert.ok(!uses.get(`${HOOKS}/test-fixtures.mjs`).includes(at('none')));
});

// ---------------------------------------------------------------- selective-tests-by-map-2: the map and its check (D-3)
// Invariant: `mapProblems` refuses a map that names a path that is not there (M1) or not a suite test (M2), lets a test select itself
// (M3), keeps one path from being a file entry and a shared helper (M4), leaves a script no key covers (M5) or a test no entry links
// (M6) or has a wrong shape (M7); `readTestMap` refuses a missing or unparsable file. Layer: the pure functions of
// scripts/test-suite.mjs. Suite: test-suite.

const MAP_FILES = {
  [`${HOOKS}/a${TEST_EXT}`]: '',
  [`${HOOKS}/b${TEST_EXT}`]: '',
  [`${HOOKS}/mod.mjs`]: 'export const m = 1;\n',
  [`${HOOKS}/helper.mjs`]: 'export const h = 1;\n',
  [`${HOOKS}/fixtures/f.json`]: '{}\n',
  'docs/guide.md': '# guide\n',
};
const goodMap = () => ({
  slow: [TB],
  shared: { [`${HOOKS}/helper.mjs`]: [] },
  files: { [`${HOOKS}/mod.mjs`]: [TA], 'docs/guide.md': [TB], [`${HOOKS}/fixtures/`]: [TA] },
});
const problemsOf = (root, map) => suiteScript.mapProblems(root, map, suiteScript.suiteFiles(root));
const said = (problems) => problems.map((p) => `${p.entry}: ${p.why}`);

test('selective-tests-by-map-2 AC-9 T-10 M1 a key, value, shared key, shared link or slow item that names a missing path is a problem naming it; a folder key on a file is one; existing paths are none', () => {
  const root = files(MAP_FILES);
  assert.deepEqual(problemsOf(root, goodMap()), []);
  const ghost = `${HOOKS}/ghost.mjs`;
  const cases = {
    'a files key': (m) => { m.files[ghost] = [TA]; },
    'a files value': (m) => { m.files[`${HOOKS}/mod.mjs`].push(`${HOOKS}/ghost${TEST_EXT}`); },
    'a shared key': (m) => { m.shared[ghost] = []; },
    'a shared link': (m) => { m.shared[`${HOOKS}/helper.mjs`].push(`${HOOKS}/ghost${TEST_EXT}`); },
    'a slow item': (m) => { m.slow.push(`${HOOKS}/ghost${TEST_EXT}`); },
  };
  for (const [name, edit] of Object.entries(cases)) {
    const map = goodMap();
    edit(map);
    const found = problemsOf(root, map);
    assert.equal(found.length, 1, `${name}: ${JSON.stringify(found)}`);
    assert.match(found[0].why, /^names .*ghost.*, which does not exist$/, name);
  }
  const folderOnFile = goodMap();
  folderOnFile.files['docs/guide.md/'] = [TA];
  assert.deepEqual(problemsOf(root, folderOnFile).map((p) => [p.entry, p.why]), [['docs/guide.md/', 'is not a folder']]);
  const noFolder = goodMap();
  noFolder.files['docs/nothing/'] = [TA];
  assert.match(said(problemsOf(root, noFolder)).join('\n'), /docs\/nothing\/: names docs\/nothing\/, which does not exist/);
});

test('selective-tests-by-map-2 AC-9 T-11 M2 a value, a shared link or a slow item that is no test file of the suite is a problem; a suite file is none', () => {
  const root = files(MAP_FILES);
  const mod = `${HOOKS}/mod.mjs`;
  for (const [name, edit] of Object.entries({
    'a files value': (m) => { m.files[mod].push(mod); },
    'a shared link': (m) => { m.shared[`${HOOKS}/helper.mjs`].push(mod); },
    'a slow item': (m) => { m.slow.push(mod); },
  })) {
    const map = goodMap();
    edit(map);
    const found = problemsOf(root, map);
    assert.equal(found.length, 1, `${name}: ${JSON.stringify(found)}`);
    assert.equal(found[0].why, `links ${mod}, which is not a test file of the suite`, name);
  }
  const fine = goodMap();
  fine.shared[`${HOOKS}/helper.mjs`].push(TA);
  fine.slow.push(TA);
  assert.deepEqual(problemsOf(root, fine), []);
});

test('selective-tests-by-map-2 AC-9 T-12 M3 a suite test as a key and M4 one path as a file entry and a shared helper are problems; apart they are none', () => {
  const root = files(MAP_FILES);
  const itself = goodMap();
  itself.files[TA] = [TB];
  itself.shared[TB] = [];
  assert.deepEqual(said(problemsOf(root, itself)).sort(), [
    `${TA}: is a test file of the suite: it selects itself`,
    `${TB}: is a test file of the suite: it selects itself`,
  ].sort());
  const both = goodMap();
  both.files[`${HOOKS}/helper.mjs`] = [TA];
  assert.deepEqual(said(problemsOf(root, both)), [`${HOOKS}/helper.mjs: is both a file entry and a shared helper`]);
  assert.deepEqual(problemsOf(root, goodMap()), []);
});

test('selective-tests-by-map-2 AC-9 T-13 M5 a module under a suite folder that no key covers is a problem; an exact key, a folder key, a shared key or a key with an empty list covers it', () => {
  const root = files({ ...MAP_FILES, [`${HOOKS}/orphan.mjs`]: '', [`${HOOKS}/sub/deep.mjs`]: '', [`${HOOKS}/sub/deeper/x.json`]: '{}' });
  const orphan = `${HOOKS}/orphan.mjs`;
  const base = () => { const m = goodMap(); m.files[`${HOOKS}/sub/`] = [TA]; return m; };
  assert.deepEqual(said(problemsOf(root, base())), [`${orphan}: is not covered by the map`]);
  const exact = base(); exact.files[orphan] = [TA];
  assert.deepEqual(problemsOf(root, exact), [], 'an exact key');
  const shared = base(); shared.shared[orphan] = [];
  assert.deepEqual(problemsOf(root, shared), [], 'a shared key');
  const empty = base(); empty.files[orphan] = [];
  assert.deepEqual(problemsOf(root, empty), [], 'a key with an empty list still covers it');
  const folder = base(); folder.files[`${HOOKS}/`] = [TA];
  assert.deepEqual(problemsOf(root, folder), [], 'a folder key');
  const noSub = goodMap(); noSub.files[orphan] = [TA];
  assert.deepEqual(said(problemsOf(root, noSub)).sort(), [`${HOOKS}/sub/deep.mjs: is not covered by the map`, `${HOOKS}/sub/deeper/x.json: is not covered by the map`], 'a folder no key covers, its nested files included');
});

test('selective-tests-by-map-2 AC-9 T-14 M6 a test linked to nothing is a problem, a test that only imports a shared helper too; a files value or a shared link makes it none', () => {
  const root = files({ ...MAP_FILES, [`${HOOKS}/c${TEST_EXT}`]: importing('./helper.mjs') });
  const unlinked = goodMap();
  assert.deepEqual(said(problemsOf(root, unlinked)), [`${TC}: is linked to nothing`], 'importing a shared helper is no link');
  const slowOnly = goodMap(); slowOnly.slow.push(TC);
  assert.deepEqual(said(problemsOf(root, slowOnly)), [`${TC}: is linked to nothing`], 'a slow mark is no link');
  const byFiles = goodMap(); byFiles.files[`${HOOKS}/mod.mjs`].push(TC);
  assert.deepEqual(problemsOf(root, byFiles), []);
  const byShared = goodMap(); byShared.shared[`${HOOKS}/helper.mjs`].push(TC);
  assert.deepEqual(problemsOf(root, byShared), []);
  const bare = files({ ...MAP_FILES, [`${HOOKS}/c${TEST_EXT}`]: 'export const a = 1;\n' });
  assert.deepEqual(said(problemsOf(bare, goodMap())), [`${TC}: is linked to nothing`], 'a test that imports nothing');
});

test('selective-tests-by-map-2 AC-9 T-15 M7 and the input cases: a missing file, an empty file, not JSON, an array, an unknown key and a value that is no array of strings', () => {
  const read = (content) => suiteScript.readTestMap(files(content));
  assert.deepEqual(read({}), { error: 'cannot read: ENOENT' });
  assert.match(read({ 'scripts/test-map.json': '' }).error, /^not JSON: /);
  assert.match(read({ 'scripts/test-map.json': '{' }).error, /^not JSON: /);
  assert.deepEqual(read({ 'scripts/test-map.json': JSON.stringify(goodMap()) }), { map: goodMap() });

  const root = files(MAP_FILES);
  assert.deepEqual(said(problemsOf(root, [])), ['the map: is not an object']);
  assert.deepEqual(said(problemsOf(root, null)), ['the map: is not an object']);
  assert.deepEqual(said(problemsOf(root, 'text')), ['the map: is not an object']);
  const extra = { ...goodMap(), other: [] };
  assert.deepEqual(said(problemsOf(root, extra)), ['other: is not a key of the map (slow, shared, files, scanners, direct)']);
  const notArray = goodMap(); notArray.files[`${HOOKS}/mod.mjs`] = TA;
  assert.deepEqual(said(problemsOf(root, notArray)), [`${HOOKS}/mod.mjs: is not an array of strings`]);
  const notStrings = goodMap(); notStrings.slow = [TB, 3];
  assert.deepEqual(said(problemsOf(root, notStrings)), ['slow: is not an array of strings']);
  const sharedWrong = goodMap(); sharedWrong.shared = [];
  assert.deepEqual(said(problemsOf(root, sharedWrong)), ['shared: is not an object']);
  const filesWrong = goodMap(); filesWrong.files = 'x';
  assert.deepEqual(said(problemsOf(root, filesWrong)), ['files: is not an object']);
});

test('selective-tests-by-map-2 AC-9 AC-2 T-16 the repository\'s own map has no problem, marks slow tests, shares test-fixtures.mjs and links a script by its code lines, not by a comment', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const listed = suiteFiles(REPO_ROOT);
  assert.deepEqual(suiteScript.mapProblems(REPO_ROOT, found.map, listed), []);
  assert.ok(Object.hasOwn(found.map.shared, `${HOOKS}/test-fixtures.mjs`), 'test-fixtures.mjs is a shared helper');
  assert.ok(found.map.slow.length > 0, 'slow is not empty');
  assert.deepEqual(found.map.slow.filter((file) => !listed.includes(file)), [], 'slow holds suite files only');
  const entry = found.map.files['scripts/test-suite.mjs'];
  assert.ok(entry.includes(`${HOOKS}/test-suite${TEST_EXT}`), 'the script entry holds its own test');
  // ship-entry.test.mjs names scripts/test-suite.mjs only in comments (ADR 0026's "Run by" header line): a comment links nothing (D-4).
  assert.ok(!entry.includes(`${SETUP}/ship-entry${TEST_EXT}`), 'a test that names the script in a comment is not linked to it');
});

// Invariant: an edit of the shared join's script selects the tests that exercise it through the train and through the merge script.
// Layer: the data of scripts/test-map.json. Suite: test-suite (train-head-selection-nits T-2).
test('train-head-selection-nits T-2 the map links release-merge.mjs to train-head.test.mjs and train-head.mjs to every test of train-loop.mjs', () => {
  const { files } = suiteScript.readTestMap(REPO_ROOT).map;
  assert.ok(files[`${HOOKS}/release-merge.mjs`].includes(`${HOOKS}/train-head.test.mjs`), 'release-merge.mjs selects train-head.test.mjs');
  const missing = files[`${HOOKS}/train-loop.mjs`].filter((test) => !files[`${HOOKS}/train-head.mjs`].includes(test));
  assert.deepEqual(missing, [], 'train-head.mjs selects what train-loop.mjs selects');
});

// Invariant: a document key of the repository's map (a non-code path outside plugins/) lists no slow test, the fast readers of the eight
// named documents stay linked, the hub links of tests that neither import nor run change-loop.mjs or deliver-check.mjs stay dropped, and no
// files key has an empty list. Layer: the data of scripts/test-map.json (design D-1 to D-4 of test-map-hub-links). Suite: test-suite.

// D-1: a document key is a non-code path outside plugins/ (not .mjs, .js, .cjs, .py or .sh, and no bin/ segment).
function isDocumentKey(key) {
  if (key.startsWith('plugins/')) return false;
  if (/\.(mjs|js|cjs|py|sh)$/.test(key)) return false;
  return !key.split('/').includes('bin');
}

// The sorted `<key>: <test>` strings of each document key whose list holds a test of `map.slow`.
function slowDocumentLinks(map) {
  const slow = new Set(map.slow);
  const found = [];
  for (const [key, tests] of Object.entries(map.files)) {
    if (!isDocumentKey(key)) continue;
    for (const file of tests) if (slow.has(file)) found.push(`${key}: ${file}`);
  }
  return found.sort();
}

test('test-map-hub-links AC-1 a document key is a non-code path outside plugins/', () => {
  for (const key of ['openspec/roadmap.md', 'CHANGELOG.md', '.claude-plugin/marketplace.json', '.gitignore', 'docs/adr/']) {
    assert.equal(isDocumentKey(key), true, `${key} is a document key`);
  }
  for (const key of [
    'plugins/openspec/README.md', 'scripts/test-suite.mjs', 'x.js', 'x.cjs', 'scripts/check.py',
    'plugins/openspec/skills/devkit/scripts/install-schemas.sh', 'tools/run.sh', '.compozy/bin/devkit-kit',
  ]) {
    assert.equal(isDocumentKey(key), false, `${key} is not a document key`);
  }
});

test('test-map-hub-links AC-1 slowDocumentLinks names each document key that lists a slow test', () => {
  const S = 'plugins/openspec/hooks/slow.test.mjs';
  const F = 'plugins/openspec/hooks/fast.test.mjs';
  const of = (files) => slowDocumentLinks({ slow: [S], shared: {}, files });
  assert.deepEqual(of({ 'docs/a.md': [F, S] }), [`docs/a.md: ${S}`]);
  assert.deepEqual(of({ 'docs/a.md': [F] }), []);
  assert.deepEqual(of({ 'scripts/x.mjs': [S] }), []);
  assert.deepEqual(of({ 'plugins/openspec/README.md': [S] }), []);
  assert.deepEqual(of({ 'openspec/b.md': [S], 'docs/a.md': [S] }), [`docs/a.md: ${S}`, `openspec/b.md: ${S}`]);
});

test('delta-strict-canonical-length AC-5 the repository\'s map selects specs-strict for a file of any change folder', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  assert.deepEqual(found.map.files['openspec/changes/'], [`${HOOKS}/specs-strict${TEST_EXT}`]);
});

test('test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository\'s map links no slow test to a document, keeps the named documents\' readers and the hubs\' dropped links out, and has no empty list', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const { map } = found;
  const listed = suiteFiles(REPO_ROOT);
  const stem = (name) => {
    const hits = listed.filter((file) => file.split('/').pop() === name + TEST_EXT);
    assert.equal(hits.length, 1, `${name} names exactly one suite test file`);
    return hits[0];
  };
  const LIVE_FILES = ['openspec/roadmap.md', 'openspec/config.yaml'];
  assert.deepEqual(slowDocumentLinks(map).filter((link) => !LIVE_FILES.some((key) => link.startsWith(`${key}: `))), [], 'a document key other than a live file lists no slow test');
  // D-3: the fast tests that read each of the eight named documents from the checkout; for the two live files (fast-suite D-13), every
  // test that reads them from the checkout, slow ones included (openspec/changes/fast-suite/proof/live-readers.txt), and the four readers
  // ship-change-skill-reader-map found (its proof/red-phase2-map.txt).
  const readers = {
    'openspec/roadmap.md': ['guard', 'change-loop-remote-state-budget'],
    'openspec/config.yaml': [
      'guard', 'test-suite', 'change-loop-compozy', 'change-loop-declared-ends', 'change-loop-remote-state-locate', 'deliver-check-archive-summary',
      'delivery-models-archive', 'project-loop-documents', 'release-note', 'release-tags', 'roadmap-loop-followups', 'roadmap-loop-upfront-board',
      'stage-models-spend', 'compozy-driver', 'git-fake', 'roadmap-board', 'specs-strict',
    ],
    'CHANGELOG.md': ['guard'],
    'CONTRIBUTING.md': ['guard', 'test-suite'],
    'README.md': ['guard', 'test-suite'],
    'docs/openspec-flow.md': ['guard', 'review-round', 'status-line', 'removed-reader-prose'],
    'docs/catalog.md': ['guard'],
    '.claude-plugin/marketplace.json': ['guard', 'project-settings'],
  };
  for (const [key, stems] of Object.entries(readers)) {
    for (const name of stems.flatMap(partsOf)) assert.ok((map.files[key] ?? []).includes(stem(name)), `${key} keeps its reader ${name}`);
  }
  // D-4: the tests that reach a hub only through test-fixtures.mjs, guard.mjs or another module and run none of its code are not linked.
  const dropped = {
    'plugins/openspec/hooks/change-loop.mjs': [
      'delivery-row', 'delivery-row-release', 'deliver-check-cli', 'deliver-check', 'flow-check', 'merge-setup', 'release-merge', 'release-note', 'gh-version', 'github-setup',
    ],
    'plugins/openspec/hooks/deliver-check.mjs': ['devkit-kit', 'compozy-driver', 'gh-version', 'github-setup'],
  };
  for (const [hub, stems] of Object.entries(dropped)) {
    for (const name of stems.flatMap(partsOf)) assert.ok(!map.files[hub].includes(stem(name)), `${hub} does not link ${name}`);
  }
  for (const part of partsOf('change-loop')) assert.ok(map.files['plugins/openspec/hooks/change-loop.mjs'].includes(`${HOOKS}/${part}${TEST_EXT}`), `change-loop.mjs keeps its own test ${part}`);
  for (const part of partsOf('deliver-check')) assert.ok(map.files['plugins/openspec/hooks/deliver-check.mjs'].includes(`${HOOKS}/${part}${TEST_EXT}`), `deliver-check.mjs keeps its own test ${part}`);
  const empty = Object.entries(map.files).filter(([, tests]) => tests.length === 0).map(([key]) => key);
  assert.deepEqual(empty, [], 'no files key has an empty list');
});

// fast-suite D-8: the tests each hub keeps, the rows of openspec/changes/fast-suite/proof/hub-classes.txt marked `kept` for the hub (the
// same lists the map's two keys hold), and git-seam, which git-seam-tests D-13 links from every production script its scan reads. A file that
// fast-suite D-6 split is written as its part stems, not through SPLIT_PARTS. A file slow-files-split-2 split is written as its part stems too, and a file roadmap-named-split split.
const KEPT_HUB_READERS = {
  'plugins/openspec/hooks/change-loop.mjs': [
    'gen-agents', 'change-loop-compozy', 'change-loop-compozy-record', 'change-loop-compozy-triage', 'change-loop-declared-ends', 'change-loop-declared-rounds', 'change-loop-guard-modes', 'change-loop-next', 'change-loop-open',
    'change-loop-post-merge', 'change-loop-release-note', 'change-loop-remote-state-budget', 'change-loop-remote-state-locate', 'change-loop-remote-worker', 'change-loop-remote-jira', 'change-state-listing',
    'change-state-since', 'change-state-stages', 'compozy-driver', 'deliver-check-archive-review-fix', 'delivery-models-archive', 'delivery-models-rows',
    'delivery-train-after', 'delivery-train-after-citations', 'delivery-train-after-real-run', 'delivery-train-archives', 'delivery-train-boarding', 'delivery-train-depart', 'delivery-train-depart-failures', 'delivery-train-next', 'guard',
    'jira-task', 'project-loop-documents', 'project-loop-next', 'project-loop-rounds', 'project-loop-start', 'release-tags',
    'roadmap-loop-followups', 'roadmap-loop-sessions', 'roadmap-loop-upfront-board', 'roadmap-loop-upfront-check', 'roadmap-loop', 'stage-models-retry',
    'stage-models-roadmap', 'stage-models-spend', 'stage-models-table', 'status-line', 'version-pin', 'changes-under-way', 'setup-block', 'git-seam',
    'roadmap-named', 'roadmap-named-command', 'roadmap-named-readers', 'roadmap-named-status', 'roadmap-named-status-conducted', 'train-head-gate',
  ],
  'plugins/openspec/hooks/deliver-check.mjs': [
    'change-loop-compozy', 'change-loop-compozy-record', 'change-loop-compozy-triage', 'change-loop-declared-ends', 'change-loop-declared-rounds', 'change-loop-guard-modes', 'change-loop-next', 'change-loop-open',
    'change-loop-post-merge', 'change-loop-release-note', 'change-loop-remote-state-budget', 'change-loop-remote-state-locate', 'change-loop-remote-worker', 'change-loop-remote-jira', 'change-state-stages',
    'delivery-row', 'delivery-row-release', 'deliver-check-archive-phase',
    'deliver-check-archive-review-fix', 'deliver-check-archive-summary', 'deliver-check-cli', 'deliver-check-items',
    'deliver-check-merge-mode', 'deliver-check-own-files', 'deliver-check-records', 'deliver-check-update-step', 'delivery-models-archive',
    'delivery-models-rows', 'delivery-models-support', 'delivery-train-after', 'delivery-train-after-citations', 'delivery-train-after-real-run', 'delivery-train-archives', 'delivery-train-boarding',
    'delivery-train-depart', 'delivery-train-depart-failures', 'delivery-train-next', 'flow-check', 'guard', 'guard-pr-merge', 'merge-setup', 'project-loop-documents', 'project-loop-next',
    'project-loop-rounds', 'project-loop-start', 'refused-commit', 'release-merge', 'release-note', 'release-tags', 'removed-reader-prose', 'roadmap-loop-followups',
    'roadmap-loop-upfront-board', 'roadmap-loop-upfront-check', 'roadmap-loop', 'stage-models-retry', 'stage-models-roadmap',
    'stage-models-spend', 'stage-models-table', 'status-line', 'test-suite', 'version-pin', 'changes-under-way', 'setup-block', 'git-seam',
    'roadmap-named', 'roadmap-named-readers', 'train-head-gate', 'unnumbered-adr-citations',
  ],
};

// The one suite file named `<name>` plus the test extension; a name that matches none or several is a plan error.
function suiteStem(listed, name) {
  const hits = listed.filter((file) => file.split('/').pop() === name + TEST_EXT);
  if (hits.length !== 1) throw new Error(`${name} names ${hits.length} suite test files, not one`);
  return hits[0];
}

// The sorted problems of `hub`'s list in `map` against the kept stems: `<hub>: missing <test>` and `<hub>: extra <test>`.
function hubLinkProblems(map, listed, hub, stems) {
  const expected = new Set(stems.map((name) => suiteStem(listed, name)));
  const actual = new Set(map.files[hub] ?? []);
  const missing = [...expected].filter((file) => !actual.has(file)).map((file) => `${hub}: missing ${file}`);
  const extra = [...actual].filter((file) => !expected.has(file)).map((file) => `${hub}: extra ${file}`);
  return [...missing, ...extra].sort();
}

test('test-map-hub-links AC-3 AC-4 hubLinkProblems names a kept reader the hub list lacks and a link it holds beyond the kept ones', () => {
  const T = (name) => `${HOOKS}/${name}${TEST_EXT}`;
  const listed = [T('a'), T('b'), T('c')];
  const hub = 'plugins/openspec/hooks/hub.mjs';
  const of = (tests) => hubLinkProblems({ files: { [hub]: tests } }, listed, hub, ['a', 'b']);
  assert.deepEqual(of([T('a'), T('b')]), []);
  assert.deepEqual(of([T('b'), T('a')]), [], 'the order of the list does not matter');
  assert.deepEqual(of([T('a')]), [`${hub}: missing ${T('b')}`]);
  assert.deepEqual(of([T('a'), T('b'), T('c')]), [`${hub}: extra ${T('c')}`]);
  assert.deepEqual(of([T('a'), T('c')]), [`${hub}: extra ${T('c')}`, `${hub}: missing ${T('b')}`]);
  assert.deepEqual(hubLinkProblems({ files: {} }, listed, hub, ['a']), [`${hub}: missing ${T('a')}`], 'an absent key misses every kept reader');
  assert.throws(() => hubLinkProblems({ files: {} }, listed, hub, ['nope']), /nope names 0 suite test files/);
});

for (const [ac, hub] of [['AC-3', 'plugins/openspec/hooks/change-loop.mjs'], ['AC-4', 'plugins/openspec/hooks/deliver-check.mjs']]) {
  test(`test-map-hub-links ${ac} the map links ${hub} to exactly its kept readers`, () => {
    const found = suiteScript.readTestMap(REPO_ROOT);
    assert.equal(found.error, undefined, found.error);
    assert.deepEqual(hubLinkProblems(found.map, suiteFiles(REPO_ROOT), hub, KEPT_HUB_READERS[hub]), []);
  });
}

// ---------------------------------------------------------------- fast-suite: the six hub keys (D-8)
// Invariant: each of the six hub keys lists only the test files that import, spawn or read the script, or run it through a fixtures module
// (the kept rows of openspec/changes/fast-suite/proof/hub-classes.txt), so the tests that reach it only through another product module are
// not in it, and each hub keeps its own test files. Layer: the data of scripts/test-map.json. Suite: test-suite.

// The rows of proof/hub-classes.txt marked `dropped` (class "through a product module"), by stem.
const HUB_DROPPED = {
  'plugins/openspec/hooks/change-loop.mjs': ['deliver-check-archive-summary', 'delivery-models-support'],
  'plugins/openspec/hooks/deliver-check.mjs': [],
  'plugins/openspec/hooks/guard.mjs': ['compozy-driver', 'gh-version', 'github-setup'],
  'plugins/openspec/hooks/flow-check.mjs': [
    'compozy-driver', 'delivery-row', 'delivery-row-release', 'deliver-check-archive-phase', 'deliver-check-cli',
    'deliver-check-items', 'deliver-check-merge-mode', 'deliver-check-own-files', 'deliver-check-records', 'deliver-check-update-step',
    'delivery-models-support', 'merge-setup', 'release-merge', 'release-note', 'gh-version', 'github-setup',
  ],
  'plugins/openspec/hooks/train-loop.mjs': [
    'change-loop-compozy', 'change-loop-compozy-record', 'change-loop-compozy-triage', 'change-loop-declared-ends', 'change-loop-declared-rounds', 'change-loop-guard-modes', 'change-loop-next', 'change-loop-open', 'change-loop-post-merge',
    'change-loop-release-note', 'change-loop-remote-state-budget', 'change-loop-remote-state-locate', 'change-loop-remote-worker', 'change-loop-remote-jira', 'change-state-stages', 'compozy-driver',
    'delivery-row', 'delivery-row-release', 'deliver-check-archive-phase', 'deliver-check-archive-review-fix', 'deliver-check-archive-summary',
    'deliver-check-cli', 'deliver-check-items', 'deliver-check-merge-mode', 'deliver-check-own-files', 'deliver-check-records',
    'deliver-check-update-step', 'delivery-models-archive', 'delivery-models-rows', 'delivery-models-support', 'delivery-train-boarding',
    'flow-check', 'guard', 'merge-setup', 'project-loop-documents', 'project-loop-next', 'project-loop-rounds', 'project-loop-start',
    'release-merge', 'release-note', 'release-tags', 'roadmap-loop-followups', 'roadmap-loop-upfront-board', 'roadmap-loop-upfront-check',
    'roadmap-loop', 'stage-models-retry', 'stage-models-roadmap', 'stage-models-spend', 'stage-models-table', 'status-line', 'version-pin',
    'changes-under-way', 'gh-version', 'github-setup', 'setup-block',
  ],
  'plugins/openspec/hooks/delivery-row.mjs': [
    'compozy-driver', 'deliver-check-archive-phase', 'deliver-check-archive-summary', 'deliver-check-cli', 'deliver-check-items',
    'deliver-check-merge-mode', 'deliver-check-own-files', 'deliver-check-records', 'deliver-check-update-step', 'delivery-models-support',
    'delivery-train-depart', 'delivery-train-depart-failures', 'delivery-train-next', 'merge-setup', 'project-loop-documents', 'project-loop-next', 'project-loop-rounds',
    'project-loop-start', 'release-merge', 'roadmap-loop-upfront-check', 'stage-models-roadmap', 'stage-models-spend', 'stage-models-table',
    'status-line', 'changes-under-way', 'gh-version', 'github-setup', 'setup-block',
  ],
};
// Each hub's own test files, by stem (a split stem through SPLIT_PARTS). train-loop.mjs's are the delivery-train files the classes keep:
// delivery-train-boarding runs none of train-loop.mjs's functions beyond loading (proof/hub-coverage.txt) and its class drops it.
const HUB_OWN = {
  'plugins/openspec/hooks/change-loop.mjs': partsOf('change-loop'),
  'plugins/openspec/hooks/deliver-check.mjs': partsOf('deliver-check'),
  'plugins/openspec/hooks/guard.mjs': ['guard'],
  'plugins/openspec/hooks/flow-check.mjs': ['flow-check'],
  'plugins/openspec/hooks/train-loop.mjs': ['delivery-train-after', 'delivery-train-after-citations', 'delivery-train-after-real-run', 'delivery-train-archives', 'delivery-train-depart', 'delivery-train-depart-failures', 'delivery-train-next'],
  'plugins/openspec/hooks/delivery-row.mjs': ['delivery-row', 'delivery-row-release'],
};

test('fast-suite AC-8 the six hub keys keep their direct tests and leave out the dropped ones', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const listed = suiteFiles(REPO_ROOT);
  for (const [hub, stems] of Object.entries(HUB_DROPPED)) {
    const links = found.map.files[hub] ?? [];
    const kept = stems.filter((name) => links.includes(suiteStem(listed, name)));
    assert.deepEqual(kept, [], `${hub} leaves out the tests that reach it only through another product module`);
  }
  for (const [hub, stems] of Object.entries(HUB_OWN)) {
    const links = found.map.files[hub] ?? [];
    const missing = stems.filter((name) => !links.includes(suiteStem(listed, name)));
    assert.deepEqual(missing, [], `${hub} keeps its own test files`);
  }
});

// Invariant: M5 asks for a key only for a file git tracks, so an untracked or git-ignored file under a suite folder (a macOS `.DS_Store`,
// an editor's backup) refuses no run; where git cannot tell (no work tree of its own, no tracked file), the disk walk decides and the
// check is never weaker. Layer: the pure function mapProblems of scripts/test-suite.mjs (D-3, "The M5 list"). Suite: test-suite.

// A `files()` folder made a git work tree of its own, everything written committed on `main`.
function gitFiles(content) {
  const root = files(content);
  gitIn(root, 'init', '-q', '-b', 'main');
  gitIn(root, 'add', '-A');
  gitIn(root, 'commit', '-q', '-m', 'base');
  return root;
}
const ORPHAN = `${HOOKS}/orphan.mjs`;
const STRAY = `${HOOKS}/stray.mjs`;
const DS_STORE = `${HOOKS}/.DS_Store`;
const notCovered = (path) => `${path}: is not covered by the map`;

test('selective-tests-by-map-2 AC-9 T-31 M5 on git\'s list: an untracked or an ignored file is no problem; a tracked module no key covers is one, committed or only staged; a deleted tracked file is none', () => {
  const root = gitFiles({ ...MAP_FILES, '.gitignore': 'ignored.log\n' });
  for (const path of [DS_STORE, STRAY, `${HOOKS}/ignored.log`]) writeFileSync(join(root, path), '');
  assert.deepEqual(problemsOf(root, goodMap()), [], 'untracked .DS_Store and stray.mjs, and a file the .gitignore ignores');

  const committed = gitFiles({ ...MAP_FILES, [ORPHAN]: '' });
  assert.deepEqual(said(problemsOf(committed, goodMap())), [notCovered(ORPHAN)], 'a committed module no key covers');

  const staged = gitFiles(MAP_FILES);
  writeFileSync(join(staged, ORPHAN), '');
  gitIn(staged, 'add', ORPHAN);
  assert.deepEqual(said(problemsOf(staged, goodMap())), [notCovered(ORPHAN)], 'a module only staged');

  const covered = gitFiles(MAP_FILES);
  rmSync(join(covered, `${HOOKS}/fixtures/f.json`));
  assert.deepEqual(problemsOf(covered, goodMap()), [], 'a tracked file a folder key covers, deleted and not staged');

  const gone = gitFiles({ ...MAP_FILES, [ORPHAN]: '' });
  rmSync(join(gone, ORPHAN));
  assert.deepEqual(problemsOf(gone, goodMap()), [], 'a tracked module no key covers, deleted and not staged: M5 asks a key only for a file that exists');
});

test('selective-tests-by-map-2 AC-9 T-32 M5 falls back to the walk where git cannot tell: no work tree, a folder inside another repository, a work tree whose suite folders track no file', () => {
  const walked = (root, env) => said(suiteScript.mapProblems(root, goodMap(), suiteFiles(root), env));

  const bare = files({ ...MAP_FILES, [STRAY]: '', [DS_STORE]: '' });
  assert.deepEqual(walked(bare, { ...process.env, GIT_CEILING_DIRECTORIES: dirname(bare) }), [notCovered(DS_STORE), notCovered(STRAY)], 'no git work tree');

  const outer = gitFiles(Object.fromEntries(Object.entries(MAP_FILES).map(([path, text]) => [`inner/${path}`, text])));
  const inner = join(outer, 'inner');
  writeFileSync(join(inner, STRAY), '');
  assert.deepEqual(walked(inner, process.env), [notCovered(STRAY)], 'a folder inside an enclosing repository is not a work tree of its own');

  const empty = files(MAP_FILES);
  gitIn(empty, 'init', '-q', '-b', 'main');
  gitIn(empty, 'add', 'docs/guide.md');
  writeFileSync(join(empty, STRAY), '');
  assert.deepEqual(walked(empty, process.env), [notCovered(STRAY)], 'a work tree whose suite folders track no file');
});

// ---------------------------------------------------------------- selective-tests-by-map-2: the mode, end to end (D-1, D-5, D-6)
// Invariant: `node scripts/test-suite.mjs --own-files` runs the tests the branch's own files map to, prints which ones and why before the
// first `start` line, runs the whole suite when it cannot tell or the branch is a train branch, exits 0 with no run when nothing maps,
// and refuses a bad map or a bad argument before any file runs; without the flag nothing of it runs. Layer: the script, run in a
// synthetic git tree. Suite: test-suite.

const E_A = `${HOOKS}/a${TEST_EXT}`;
const E_B = `${HOOKS}/b${TEST_EXT}`;
const E_C = `${HOOKS}/c${TEST_EXT}`;
const E_ALL = [E_A, E_B, E_C];
const E_MOD = `${HOOKS}/mod.mjs`;
const E_OTHER = `${HOOKS}/other.mjs`;
const E_LATE = `${HOOKS}/late.mjs`;
const E_CHECK = `${HOOKS}/deliver-check.mjs`;
const eMap = (files = {}) => ({
  slow: [],
  shared: {},
  files: { [E_MOD]: [E_A], [E_OTHER]: [E_B], [E_CHECK]: [E_C], 'openspec/config.yaml': [E_B], ...files },
});
const eFiles = (map = eMap(), extra = {}) => ({
  [E_A]: probe({ name: 'suite-speed probe alpha' }),
  [E_B]: probe({ name: 'suite-speed probe beta' }),
  [E_C]: probe({ name: 'suite-speed probe gamma' }),
  [E_MOD]: 'export const m = 1;\n',
  [E_OTHER]: 'export const o = 1;\n',
  'openspec/config.yaml': 'context: |\n  one\n',
  'CHANGELOG.md': '# Changelog\n',
  'scripts/test-map.json': JSON.stringify(map),
  ...extra,
});
const selectedLines = (out) => out.stdout.split('\n').filter((line) => line.startsWith('selected '));
const noStack = (out) => assert.ok(!/^\s+at /m.test(out.stderr), `a stack trace on stderr: ${out.stderr}`);

test('selective-tests-by-map-2 AC-1 T-17 a branch that touches a mapped module prints the selected lines with their by and starts only those files', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(selectedLines(out), [`selected ${E_A} by ${E_MOD}`]);
  assert.deepEqual(startLines(out), [E_A]);
  assert.ok(out.stdout.indexOf('selected ') < out.stdout.indexOf('start '), 'the selected lines come before the first start line');
  assert.match(out.stdout, /suite: 1 files, 1 tests, 1 pass, 0 fail,/);
});

test('selective-tests-by-map-2 AC-4 AC-6 T-18 a branch of docs and openspec/ files only exits 0, says it selected no test file, starts none and leaves no run root', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { 'docs/guide.md': '# guide\n', 'openspec/changes/x/tasks.md': '# tasks\n' });
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(out.stdout.trim().split('\n'), ['selected no test file: 2 own files, none maps to a test']);
  assert.deepEqual(readdirSync(out.base), [], 'no run root was made');
  assert.ok(!out.stdout.includes('suite:'), 'no suite line');
});

test('selective-tests-by-map-2 AC-4 T-19 an unmapped code file starts every suite file after a line that names it', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { 'scripts/x.py': 'print(1)\n' });
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(selectedLines(out), ['selected the whole suite: no entry of scripts/test-map.json covers scripts/x.py']);
  assert.deepEqual(startLines(out).sort(), E_ALL);
});

test('selective-tests-by-map-2 AC-7 T-20 a train branch, from the pull request variable or the local branch, runs the whole suite; another branch name stays selective', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const train = await run(root, ['--own-files'], { env: { GITHUB_HEAD_REF: 'train/7' } });
  assert.equal(train.code, 0, either(train));
  assert.deepEqual(selectedLines(train), ['selected the whole suite: train/7 is a train branch']);
  assert.deepEqual(startLines(train).sort(), E_ALL);

  const plain = await run(root, ['--own-files'], { env: { GITHUB_HEAD_REF: 'feature' } });
  assert.equal(plain.code, 0, either(plain));
  assert.deepEqual(startLines(plain), [E_A], 'the same tree, another branch name, is selective');

  gitIn(root, 'switch', '-q', '-c', 'train/3');
  const local = await run(root, ['--own-files']);
  assert.equal(local.code, 0, either(local));
  assert.deepEqual(selectedLines(local), ['selected the whole suite: train/3 is a train branch']);
  assert.deepEqual(startLines(local).sort(), E_ALL);

  gitIn(root, 'switch', '-q', '-c', 'train/3x');
  const near = await run(root, ['--own-files']);
  assert.deepEqual(startLines(near), [E_A], 'train/3x is not a train branch');
});

test('selective-tests-by-map-2 AC-1 T-21 an uncommitted, a staged and an untracked own file count; an uncommitted openspec/ file selects nothing until it is committed', async () => {
  const root = tree(eFiles(eMap({ [E_LATE]: [E_C] })));
  writeFileSync(join(root, E_MOD), 'export const m = 3;\n'); // modified, not staged
  writeFileSync(join(root, E_OTHER), 'export const o = 3;\n'); // staged
  gitIn(root, 'add', E_OTHER);
  writeFileSync(join(root, E_LATE), 'export const l = 1;\n'); // untracked
  const dirty = await run(root, ['--own-files']);
  assert.equal(dirty.code, 0, either(dirty));
  assert.deepEqual(selectedLines(dirty), [`selected ${E_A} by ${E_MOD}`, `selected ${E_B} by ${E_OTHER}`, `selected ${E_C} by ${E_LATE}`]);

  const config = tree(eFiles());
  writeFileSync(join(config, 'openspec/config.yaml'), 'context: |\n  two\n');
  const unsaved = await run(config, ['--own-files']);
  assert.equal(unsaved.code, 0, either(unsaved));
  assert.deepEqual(selectedLines(unsaved), ['selected no test file: no own file']);
  commitOnBranch(config, {});
  const saved = await run(config, ['--own-files']);
  assert.deepEqual(selectedLines(saved), [`selected ${E_B} by openspec/config.yaml`]);
});

test('selective-tests-by-map-2 AC-4 T-22 when the own files cannot be told, the whole suite runs: no origin/main, no git repository, no commit; release files only select nothing', async () => {
  const noBase = tree(eFiles());
  gitIn(noBase, 'update-ref', '-d', 'refs/remotes/origin/main');
  const missing = await run(noBase, ['--own-files']);
  assert.equal(missing.code, 0, either(missing));
  assert.deepEqual(selectedLines(missing), ['selected the whole suite: origin/main is missing']);
  assert.deepEqual(startLines(missing).sort(), E_ALL);

  const bare = tree(eFiles(), { git: false });
  const nogit = await run(bare, ['--own-files'], { env: { GIT_CEILING_DIRECTORIES: dirname(bare) } });
  assert.equal(nogit.code, 0, either(nogit));
  assert.equal(selectedLines(nogit).length, 1);
  assert.ok(selectedLines(nogit)[0].startsWith('selected the whole suite: git cannot tell the own files: '), selectedLines(nogit)[0]);
  assert.deepEqual(startLines(nogit).sort(), E_ALL);
  noStack(nogit);

  const unborn = tree(eFiles());
  gitIn(unborn, 'checkout', '-q', '--orphan', 'unborn');
  const empty = await run(unborn, ['--own-files']);
  assert.equal(empty.code, 0, either(empty));
  assert.deepEqual(selectedLines(empty), ['selected the whole suite: no commit']);

  const release = tree(eFiles());
  commitOnBranch(release, { 'CHANGELOG.md': '# Changelog\n\n## 1.0.0\n' });
  const none = await run(release, ['--own-files']);
  assert.equal(none.code, 0, either(none));
  assert.deepEqual(selectedLines(none), ['selected no test file: no own file']);
  assert.deepEqual(startLines(none), []);
});

test('selective-tests-by-map-2 AC-9 T-23 a map that names a missing file exits 1 naming the entry and starts no file', async () => {
  const ghost = `${HOOKS}/ghost.mjs`;
  const root = tree(eFiles(eMap({ [ghost]: [E_A] })));
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 1, either(out));
  assert.ok(out.stderr.includes(`scripts/test-map.json: ${ghost}: names ${ghost}, which does not exist`), out.stderr);
  assert.ok(out.stderr.includes('refused: 1 test map problems'), out.stderr);
  assert.deepEqual(startLines(out), []);
  noStack(out);
});

test('selective-tests-by-map-2 AC-9 T-23 a missing or unreadable map file exits 1 before any file runs', async () => {
  const missing = tree(eFiles());
  rmSync(join(missing, 'scripts', 'test-map.json'));
  const out = await run(missing, ['--own-files']);
  assert.equal(out.code, 1, either(out));
  assert.ok(out.stderr.includes('scripts/test-map.json: cannot read: ENOENT'), out.stderr);
  assert.deepEqual(startLines(out), []);

  const broken = tree(eFiles(undefined, { 'scripts/test-map.json': '{' }));
  const notJson = await run(broken, ['--own-files']);
  assert.equal(notJson.code, 1, either(notJson));
  assert.match(notJson.stderr, /scripts\/test-map\.json: not JSON: /);
  assert.deepEqual(startLines(notJson), []);
});

test('selective-tests-by-map-2 AC-1 T-24 --own-files with a file argument or a value exits 2 and starts no file', async () => {
  const root = tree(eFiles());
  const withFile = await run(root, ['--own-files', E_A]);
  assert.equal(withFile.code, 2, either(withFile));
  assert.ok(withFile.stderr.includes('--own-files takes no file argument'), withFile.stderr);
  assert.match(withFile.stderr, /^usage: node scripts\/test-suite\.mjs .*\[--own-files \[--direct\]\]/m);
  assert.deepEqual(startLines(withFile), []);
  const withValue = await run(root, ['--own-files=x']);
  assert.equal(withValue.code, 2, either(withValue));
  assert.ok(withValue.stderr.includes('unknown argument: --own-files=x'), withValue.stderr);
  assert.deepEqual(startLines(withValue), []);
});

test('selective-tests-by-map-2 AC-8 T-25 a whole run of a tree with a broken map and no deliver-check.mjs runs every file as before', async () => {
  const root = tree(eFiles(undefined, { 'scripts/test-map.json': '{' }), { link: false });
  const out = await run(root, []);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(startLines(out).sort(), E_ALL);
  assert.ok(!out.stdout.includes('selected '), out.stdout);
  assert.match(out.stdout, /suite: 3 files, 3 tests, 3 pass, 0 fail,/);
});

// Invariant: under --own-files the reporter and a name pattern reach the selected children, and a selected file where the pattern leaves no
// test to run fails the run with its reason (loop-place-and-evidence-followups D-3, D-4). Layer: the script, run in a synthetic git tree.
// Suite: test-suite.
test('selective-tests-by-map-2 AC-1 T-26 under --own-files, the reporter and a name pattern reach the selected children', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const out = await run(root, ['--own-files', '--reporter=tap', '--test-name-pattern=alpha']);
  assert.equal(out.code, 0, either(out));
  assert.match(out.stdout, /^ok 1 - suite-speed probe alpha$/m, 'the tap reporter reached the child');
  assert.deepEqual(startLines(out), [E_A]);
  const skipped = await run(root, ['--own-files', '--test-name-pattern=beta']);
  assert.equal(skipped.code, 1, either(skipped));
  assert.match(skipped.stdout, new RegExp(`^FAIL \\d+\\.\\ds ${E_A} no test ran under --test-name-pattern=beta$`, 'm'));
  assert.deepEqual(startLines(skipped), [E_A], 'the file still starts');
  assert.ok(!skipped.stdout.includes('suite-speed probe alpha'), 'alpha ran although the pattern names beta');
});

// Invariant: the map check refuses no run over a file the repository does not hold (an ignored one), and an untracked file no key covers is
// an own file that selects the whole suite, while a committed module no key covers is refused. Layer: the script, run in a synthetic git
// tree whose committed .gitignore is the repository's (D-3, "The M5 list"). Suite: test-suite.
const NOT_COVERED = 'is not covered by the map';
const IGNORING = { '.gitignore': '.DS_Store\n__pycache__/\n' };

test('selective-tests-by-map-2 AC-9 T-33 an ignored .DS_Store and __pycache__ change no selected line; an untracked stray file no key covers selects the whole suite; a committed one is refused', async () => {
  const root = tree(eFiles(undefined, IGNORING));
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const clean = await run(root, ['--own-files']);
  assert.equal(clean.code, 0, either(clean));
  assert.deepEqual(selectedLines(clean), [`selected ${E_A} by ${E_MOD}`]);
  writeFileSync(join(root, HOOKS, '.DS_Store'), '');
  mkdirSync(join(root, HOOKS, '__pycache__'));
  writeFileSync(join(root, HOOKS, '__pycache__', 'x.pyc'), '');
  const littered = await run(root, ['--own-files']);
  assert.equal(littered.code, 0, either(littered));
  assert.ok(!either(littered).includes(NOT_COVERED), either(littered));
  assert.deepEqual(selectedLines(littered), selectedLines(clean), 'the same selected lines as the same run without the ignored files');
  assert.deepEqual(startLines(littered), [E_A]);

  const stray = tree(eFiles(undefined, IGNORING));
  commitOnBranch(stray, { [E_MOD]: 'export const m = 2;\n' });
  writeFileSync(join(stray, HOOKS, 'stray.tmp'), '');
  const whole = await run(stray, ['--own-files']);
  assert.equal(whole.code, 0, either(whole));
  assert.deepEqual(selectedLines(whole), [`selected the whole suite: no entry of scripts/test-map.json covers ${HOOKS}/stray.tmp`]);
  assert.ok(!either(whole).includes(NOT_COVERED), either(whole));
  assert.deepEqual(startLines(whole).sort(), E_ALL);

  const orphan = tree(eFiles(undefined, IGNORING));
  commitOnBranch(orphan, { [`${HOOKS}/orphan.mjs`]: 'export const o = 1;\n' });
  const refused = await run(orphan, ['--own-files']);
  assert.equal(refused.code, 1, either(refused));
  assert.ok(refused.stderr.includes(`scripts/test-map.json: ${HOOKS}/orphan.mjs: ${NOT_COVERED}`), refused.stderr);
  assert.deepEqual(startLines(refused), []);
});

// Invariant: the script reads the branch it is on through `currentBranch` of deliver-check.mjs, the owner of the train rule, so
// DEVKIT_BRANCH wins over GITHUB_HEAD_REF, which wins over the git branch (D-5). Layer: the script, run in a synthetic git tree on the local
// branch `feature`. Suite: test-suite. With both variables blank, the local branch decides: T-20.
test('selective-tests-by-map-2 AC-7 T-34 DEVKIT_BRANCH names the branch: train/4 runs the whole suite on a local feature branch, and feature beside GITHUB_HEAD_REF=train/7 stays selective', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const train = await run(root, ['--own-files'], { env: { DEVKIT_BRANCH: 'train/4' } });
  assert.equal(train.code, 0, either(train));
  assert.deepEqual(selectedLines(train), ['selected the whole suite: train/4 is a train branch']);
  assert.deepEqual(startLines(train).sort(), E_ALL);

  const wins = await run(root, ['--own-files'], { env: { DEVKIT_BRANCH: 'feature', GITHUB_HEAD_REF: 'train/7' } });
  assert.equal(wins.code, 0, either(wins));
  assert.deepEqual(selectedLines(wins), [`selected ${E_A} by ${E_MOD}`], 'DEVKIT_BRANCH wins over GITHUB_HEAD_REF, as in currentBranch');
  assert.deepEqual(startLines(wins), [E_A]);
});

// Invariant: the own files are the diff against the base `stalenessBase(root, process.env)` gives: `GITHUB_BASE_REF` in CI, else origin/HEAD
// (D-2). Layer: the script, run in a synthetic git tree with a second origin branch `origin/release`, one commit past `origin/main` that
// touches module A; the branch under test is made from it and touches module B. Suite: test-suite. The case passes on the code as it stands:
// the mutation of task 2.9 (`{}` in place of `process.env` in the script's `stalenessBase` call) is what turns it red.
test('selective-tests-by-map-2 AC-1 T-35 GITHUB_BASE_REF names the base: release selects only what the branch added past it, and a blank one diffs against origin/main', async () => {
  const root = tree(eFiles());
  gitIn(root, 'switch', '-q', '-c', 'release');
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' }, 'release adds module A');
  gitIn(root, 'update-ref', 'refs/remotes/origin/release', 'HEAD');
  gitIn(root, 'switch', '-q', '-c', 'work');
  commitOnBranch(root, { [E_OTHER]: 'export const o = 2;\n' }, 'work adds module B');

  const ci = await run(root, ['--own-files'], { env: { GITHUB_BASE_REF: 'release' } });
  assert.equal(ci.code, 0, either(ci));
  assert.deepEqual(selectedLines(ci), [`selected ${E_B} by ${E_OTHER}`], 'against origin/release only module B is own');
  assert.deepEqual(startLines(ci), [E_B]);

  const local = await run(root, ['--own-files']);
  assert.equal(local.code, 0, either(local));
  assert.deepEqual(selectedLines(local).sort(), [`selected ${E_A} by ${E_MOD}`, `selected ${E_B} by ${E_OTHER}`].sort(), 'a blank GITHUB_BASE_REF diffs against origin/main: A and B are own');
  assert.deepEqual(startLines(local).sort(), [E_A, E_B]);
});

// Invariant: the agents read the selective command as the project's test command and gate, and the train keeps the whole command.
// Layer: the text of openspec/config.yaml. Suite: test-suite.test.mjs.
test('selective-tests-by-map-2 AC-5 T-30 the config names the selective command as the test command and the gate, and the train keeps the whole command', () => {
  const config = readFileSync(join(REPO_ROOT, 'openspec', 'config.yaml'), 'utf8').split('\n');
  const line = (prefix) => config.find((l) => l.startsWith(prefix));
  assert.equal(line('  Test command: '), '  Test command: node scripts/test-suite.mjs --own-files && python3 scripts/check.py');
  const gates = line('  Gates: ');
  assert.ok(gates, 'openspec/config.yaml has no Gates line');
  assert.ok(gates.includes('`node scripts/test-suite.mjs --own-files`'), 'the Gates line does not name the selective command');
  assert.ok(gates.includes('`python3 scripts/check.py`'), 'the Gates line does not name the check part');
  assert.ok(gates.includes('--test-name-pattern="^<name>"'), 'the Gates line lost the sentence on --test-name-pattern');
  assert.ok(config.includes('    train: "DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py"'), 'devkit.delivery.train is not the whole command on real git');
  const history = line('  Test history: ');
  assert.ok(history.includes("CI's push run checks out at depth 1"), 'the Test history line does not say the depth is the push run');
});

// Invariant: the documents the sessions read name the selective command and its map, after the whole-suite row they keep.
// Layer: the text of CLAUDE.md, CONTRIBUTING.md and docs/openspec-flow.md. Suite: test-suite.test.mjs.
test('selective-tests-by-map-2 AC-5 T-30 CLAUDE.md has the selective row after the whole one, CONTRIBUTING.md names the mode and the map, and the flow page names the project test command', () => {
  const claude = readFileSync(join(REPO_ROOT, 'CLAUDE.md'), 'utf8').split('\n');
  const whole = claude.findIndex((l) => l.includes('node scripts/test-suite.mjs'));
  assert.ok(whole >= 0 && !claude[whole].includes('--own-files'), 'the first CLAUDE.md line with the command is not the whole-suite row');
  const selective = claude.findIndex((l, i) => i > whole && l.startsWith('|') && l.includes('node scripts/test-suite.mjs --own-files'));
  assert.ok(selective > whole, 'CLAUDE.md has no Commands row with --own-files after the whole-suite row');
  assert.ok(claude[selective].includes('scripts/test-map.json'), 'the selective row does not name the map');
  assert.ok(claude.some((l, i) => i > selective && l.startsWith('- ') && l.includes('scripts/test-map.json')), 'CLAUDE.md has no working rule on the map upkeep');
  const contributing = readFileSync(join(REPO_ROOT, 'CONTRIBUTING.md'), 'utf8');
  assert.ok(contributing.includes('--own-files'), 'CONTRIBUTING.md does not name --own-files');
  assert.ok(contributing.includes('scripts/test-map.json'), 'CONTRIBUTING.md does not name scripts/test-map.json');
  const flow = readFileSync(join(REPO_ROOT, 'docs', 'openspec-flow.md'), 'utf8');
  assert.ok(flow.includes("the project's test command runs once, in the evidence stage that follows"), 'the flow page does not name the project test command');
  assert.ok(!flow.includes('the whole test suite runs once, in the evidence stage that follows'), 'the flow page still says the whole test suite');
});

// ---- fast-suite: the runner holds its pace (ADR [fast-suite] decision 2) ----
// Invariant: the default pool is a share of the cores and holds a start while the machine is loaded, never while none of its files
// runs, and a given --concurrency is fixed. Layer: the runner (scripts/test-suite.mjs). Suite: test-suite.

// A pool run in process: `readLoad` is given, the files run for `ms` each, and the events say what started when.
async function poolRun({ files, cap, limit, readLoad, wait = true, ms = 60 }) {
  const said = [];
  const events = [];
  let running = 0;
  let most = 0;
  const pace = { cap, wait, limit, readLoad, pollMs: 5, say: (line) => said.push(line) };
  const results = await suiteScript.runPool(files, pace, { signal: null }, async (file) => {
    running += 1;
    most = Math.max(most, running);
    events.push(`start ${file}`);
    await new Promise((resolve) => setTimeout(resolve, ms));
    running -= 1;
    events.push(`end ${file}`);
    return file;
  });
  return { said, events, most, results };
}

test('fast-suite AC-4 the default pool is three quarters of the cores, at least one', () => {
  const given = [1, 2, 4, 8, 14].map((cores) => suiteScript.defaultConcurrency(cores));
  assert.deepEqual(given, [1, 1, 3, 6, 10]);
});

test('fast-suite AC-4 mayStart holds a start only for the cap or for the load while a file runs', () => {
  const { mayStart } = suiteScript;
  const base = { active: 1, cap: 3, load: 1, limit: 4, wait: true };
  assert.equal(mayStart(base), true, 'under the cap, load under the limit');
  assert.equal(mayStart({ ...base, active: 3 }), false, 'at the cap');
  assert.equal(mayStart({ ...base, load: 4 }), false, 'load at the limit with one running');
  assert.equal(mayStart({ ...base, load: 4, active: 0 }), true, 'load at the limit with none running');
  assert.equal(mayStart({ ...base, load: 4, wait: false }), true, 'load at the limit with the wait off');
});

test('fast-suite AC-4 the pool waits for the load to fall and prints one hold line', async () => {
  let reads = 0;
  let readsAtSecondStart = 0;
  const readLoad = () => {
    reads += 1;
    return reads <= 3 ? 5 : 1;
  };
  const said = [];
  const events = [];
  const pace = { cap: 3, wait: true, limit: 4, readLoad, pollMs: 5, say: (line) => said.push(line) };
  await suiteScript.runPool(['a', 'b'], pace, { signal: null }, async (file) => {
    events.push(`start ${file}`);
    if (file === 'b') readsAtSecondStart = reads;
    await new Promise((resolve) => setTimeout(resolve, 80));
    events.push(`end ${file}`);
  });
  assert.deepEqual(events, ['start a', 'start b', 'end a', 'end b'], 'the second file starts while the first still runs, once the load fell');
  assert.ok(readsAtSecondStart >= 4, `the second file started after the load read 1 (reads: ${readsAtSecondStart})`);
  assert.deepEqual(said, ['hold: load 5.0 at or above 4, 1 running']);
});

test('fast-suite AC-4 a loaded machine slows the pool and never stalls it', async () => {
  const out = await poolRun({ files: ['a', 'b', 'c'], cap: 3, limit: 4, readLoad: () => 99, ms: 20 });
  assert.deepEqual(out.results.sort(), ['a', 'b', 'c'], 'all three files ran and the pool ended');
  assert.equal(out.most, 1, 'one at a time');
});

test('fast-suite AC-4 --concurrency fixes the pool and turns the wait off', async () => {
  const files = [`${HOOKS}/a${TEST_EXT}`];
  const dflt = suiteScript.parseArgs([], REPO_ROOT, files);
  assert.equal(dflt.concurrency, suiteScript.defaultConcurrency(availableParallelism()));
  assert.equal(dflt.wait, true);
  const fixed = suiteScript.parseArgs(['--concurrency=2'], REPO_ROOT, files);
  assert.equal(fixed.concurrency, 2);
  assert.equal(fixed.wait, false);
  const out = await run(tree({ [`${HOOKS}/a${TEST_EXT}`]: probe() }), ['--concurrency=2']);
  assert.equal(out.code, 0, either(out));
  assert.match(out.stdout, /^suite: .*, concurrency 2$/m);
});

// ---- fast-suite: the unit-tests stage names the declared command (ADR [fast-suite] decision 1) ----
// Invariant: the stage, its role and the roles page say the declared command runs, not the whole suite, and this repository declares none.
// Layer: the documents and schemas. Suite: test-suite.

test('fast-suite AC-1 the unit-tests stage and the test runner name the declared command, not the whole suite', () => {
  const read = (path) => readFileSync(join(REPO_ROOT, path), 'utf8');
  for (const schema of ['devkit', 'devkit-lite']) {
    for (const base of ['plugins/openspec/schemas', 'openspec/schemas']) {
      const path = `${base}/${schema}/schema.yaml`;
      const text = read(path);
      const stage = text.slice(text.indexOf('- id: unit-tests'));
      const description = /^    description: (.*)$/m.exec(stage)[1];
      const gate = /^\s+Gate: (.*)$/m.exec(stage)[1];
      assert.match(description, /declared unit command/, `${path}: the description`);
      assert.match(gate, /declared unit command/, `${path}: the gate`);
      assert.ok(!/whole suite/i.test(description + gate), `${path}: still says the whole suite`);
    }
  }
  const runner = read('plugins/core/agents/test-runner.md');
  assert.match(/^description: (.*)$/m.exec(runner)[1], /declared unit command/, 'test-runner.md description');
  assert.ok(!/whole unit suite|over the whole suite/.test(runner), 'test-runner.md still says the whole suite');
  const roles = read('docs/roles.md');
  assert.match(roles, /^- Does: Runs the unit command and the coverage command the project declares/m, 'docs/roles.md');
  assert.ok(!roles.includes('Runs the whole unit suite'), 'docs/roles.md still says the whole unit suite');
  assert.ok(!/^\s+unit:/m.test(read('openspec/config.yaml')), 'openspec/config.yaml declares devkit.tests.unit');
});

// ---------------------------------------------------------------- loop-place-and-evidence-followups: a judged file where no test ran
// Invariant: with a name or skip pattern and file arguments (or a selected file of --own-files), a file where the pattern leaves no test to run
// is FAIL and its summary line says `no test ran under <patterns>`; any other run is judged as before. Layer: the script, run in a synthetic
// tree with the runner of the running Node. Suite: test-suite.
const L_A = `${HOOKS}/a${TEST_EXT}`;
const L_B = `${HOOKS}/b${TEST_EXT}`;
const lTree = () => tree({
  [L_A]: probe({ name: 'lpe alpha' }),
  [L_B]: probe({ name: 'lpe beta' }),
});
const failLine = (file, patterns) => new RegExp(`^FAIL \\d+\\.\\ds ${file.replace(/[.]/g, '\\.')} no test ran under ${patterns.replace(/[.^$*+?()[\]{}|\\]/g, '\\$&')}$`, 'm');

test('loop-place-and-evidence-followups AC-1 a pattern that matches no test of a named file fails it, naming the file; a matching pattern passes', async () => {
  const root = lTree();
  const ok = await run(root, [L_A, '--test-name-pattern=^lpe']);
  assert.equal(ok.code, 0, either(ok));
  assert.ok(!ok.stdout.includes('no test ran'), ok.stdout);
  const none = await run(root, [L_A, '--test-name-pattern=^nomatch']);
  assert.equal(none.code, 1, either(none));
  assert.match(none.stdout, failLine(L_A, '--test-name-pattern=^nomatch'));
  assert.match(none.stdout, new RegExp(`^=== ${L_A.replace(/[.]/g, '\\.')}: FAIL \\d+\\.\\ds$`, 'm'), 'the file line keeps its format');
});

test('loop-place-and-evidence-followups AC-2 one empty file among two named files fails the run and only its line says no test ran', async () => {
  const root = lTree();
  const out = await run(root, [L_A, L_B, '--test-name-pattern=alpha']);
  assert.equal(out.code, 1, either(out));
  assert.match(out.stdout, failLine(L_B, '--test-name-pattern=alpha'));
  assert.match(out.stdout, new RegExp(`^pass \\d+\\.\\ds ${L_A.replace(/[.]/g, '\\.')}$`, 'm'));
  assert.equal(out.stdout.split('\n').filter((line) => line.includes('no test ran')).length, 1, out.stdout);
});

test('loop-place-and-evidence-followups AC-3 a skip pattern that skips every test of a named file fails it the same way', async () => {
  const root = lTree();
  const out = await run(root, [L_A, '--test-skip-pattern=.']);
  assert.equal(out.code, 1, either(out));
  assert.match(out.stdout, failLine(L_A, '--test-skip-pattern=.'));
  const both = await run(root, [L_A, '--test-name-pattern=^lpe', '--test-skip-pattern=alpha']);
  assert.equal(both.code, 1, either(both));
  assert.match(both.stdout, failLine(L_A, '--test-name-pattern=^lpe --test-skip-pattern=alpha'));
});

test('loop-place-and-evidence-followups AC-1 a named file whose only matching tests are skip or todo fails', async () => {
  const skipOption = '{ sk' + 'ip: true }';
  const todoOption = '{ to' + 'do: true }';
  const body = (option) => [
    `${IMPORT} { test } ${FROM} 'node:test';`,
    `test('lpe marked', ${option}, () => {});`,
    '',
  ].join('\n');
  const root = tree({ [L_A]: body(skipOption), [L_B]: body(todoOption) });
  for (const file of [L_A, L_B]) {
    const out = await run(root, [file, '--test-name-pattern=^lpe']);
    assert.equal(out.code, 1, either(out));
    assert.match(out.stdout, failLine(file, '--test-name-pattern=^lpe'));
  }
});

test('loop-place-and-evidence-followups AC-1 --reporter=tap with a judged file still writes the tap lines to stdout', async () => {
  const root = lTree();
  const out = await run(root, [L_A, '--reporter=tap', '--test-name-pattern=^lpe']);
  assert.equal(out.code, 0, either(out));
  assert.match(out.stdout, /^ok 1 - lpe alpha$/m);
  assert.ok(!/^\{"name"/m.test(out.stdout), 'the second reporter wrote to stdout');
});

test('loop-place-and-evidence-followups AC-1 under --own-files, a selected file where the pattern runs no test fails the run', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const out = await run(root, ['--own-files', '--test-name-pattern=beta']);
  assert.equal(out.code, 1, either(out));
  assert.match(out.stdout, failLine(E_A, '--test-name-pattern=beta'));
  const fine = await run(root, ['--own-files', '--test-name-pattern=alpha']);
  assert.equal(fine.code, 0, either(fine));
});

test('loop-place-and-evidence-followups AC-4 an unfiltered run over a file with no test passes, with no .ran reporter in its child; a judged run has one', async () => {
  const listing = `readdirSync(join(process.env.TMPDIR, '..')).some((name) => name.endsWith('.ran'))`;
  const root = tree({
    [L_A]: probe({ name: 'lpe no second reporter', body: `  assert.equal(${listing}, false);` }),
    [L_B]: `${IMPORT} '${'node:path'}';\n`,
  });
  const plain = await run(root, []);
  assert.equal(plain.code, 0, either(plain));
  assert.ok(!plain.stdout.includes('no test ran'), plain.stdout);
  const judged = tree({ [L_A]: probe({ name: 'lpe second reporter', body: `  assert.equal(${listing}, true);` }) });
  const out = await run(judged, [L_A, '--test-name-pattern=^lpe']);
  assert.equal(out.code, 0, either(out));
});

test('loop-place-and-evidence-followups AC-4 --own-files with a pattern and a none selection exits 0 with its selected-no-test-file line', async () => {
  const root = tree(eFiles());
  commitOnBranch(root, { 'docs/guide.md': '# guide\n' });
  const out = await run(root, ['--own-files', '--test-name-pattern=^nomatch']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(out.stdout.trim().split('\n'), ['selected no test file: 1 own files, none maps to a test']);
  assert.deepEqual(startLines(out), []);
});

test('loop-place-and-evidence-followups AC-1 testsRan leaves out the file\'s stand-in and skip/todo lines, counts nested tests, and reads an empty or broken text as 0', async () => {
  const f = 'plugins/x/a.test.mjs';
  const line = (name, nesting) => `${JSON.stringify({ name, nesting })}\n`;
  assert.equal(suiteScript.testsRan('', f), 0);
  assert.equal(suiteScript.testsRan(undefined, f), 0);
  assert.equal(suiteScript.testsRan('not json\n{broken\n', f), 0);
  assert.equal(suiteScript.testsRan(line(f, 0), f), 0, 'the runner\'s stand-in for the file is not a test');
  assert.equal(suiteScript.testsRan(line(f, 0) + line('real', 0), f), 1);
  assert.equal(suiteScript.testsRan(line(f, 1), f), 1, 'a nested test that bears the file name is a test');
  assert.equal(suiteScript.testsRan(line('suite', 0) + line('inner one', 1) + line('inner two', 1) + 'junk\n', f), 3);
  // the reporter module: skip, todo and suite events are not counted
  const { default: ran } = await import(pathToFileURL(RAN).href);
  const event = (type, data) => ({ type, data: { name: 'n', nesting: 0, details: { type: 'test' }, ...data } });
  const source = (async function* () {
    yield event('test:pass', {});
    yield event('test:fail', { nesting: 1 });
    yield event('test:pass', { skip: true });
    yield event('test:pass', { todo: true });
    yield event('test:pass', { details: { type: 'suite' } });
    yield event('test:start', {});
  })();
  const seen = [];
  for await (const chunk of ran(source)) seen.push(chunk);
  assert.deepEqual(seen, [line('n', 0), line('n', 1)]);
});

// ---------------------------------------------------------------- fast-suite: the scanners, rule S8 (D-12)
// Invariant: after the rule an own path took, a test file or a fixtures module under plugins/, kept or deleted, also selects every test of
// the map's `scanners` (the suite tests that read every test file and fixtures module under plugins/); no other path does, and a path that
// gives the whole suite still gives it. `mapProblems` checks the `scanners` list as it checks a links list. Layer: the pure functions of
// scripts/test-suite.mjs, and the script run in a synthetic git tree. Suite: test-suite.

test('fast-suite AC-8 S8 a kept or deleted test file under plugins selects the scanners, each by that file', () => {
  const gone = `${HOOKS}/gone${TEST_EXT}`;
  const notThere = (path) => path !== gone;
  assert.deepEqual(pick({ own: [TA], map: { scanners: [TB] } }), { kind: 'files', files: [{ file: TA, by: [TA] }, { file: TB, by: [TA] }] }, 'S1 and S8');
  assert.deepEqual(pick({ own: [gone], map: { scanners: [TB] }, exists: notThere }), { kind: 'files', files: [{ file: TB, by: [gone] }] }, 'S2 and S8');
  assert.deepEqual(pick({ own: [TA] }), { kind: 'files', files: [{ file: TA, by: [TA] }] }, 'no scanners key: S1 alone');
  assert.deepEqual(pick({ own: [gone], exists: notThere }), { kind: 'none', count: 1 }, 'no scanners key: S2 alone');
});

test('fast-suite AC-8 S8 a fixtures module selects the scanners whichever rule it takes', () => {
  const fixtures = `${HOOKS}/x-fixtures.mjs`;
  assert.deepEqual(pick({ own: [fixtures], map: { files: { [fixtures]: [TA] }, scanners: [TB] } }),
    { kind: 'files', files: [{ file: TA, by: [fixtures] }, { file: TB, by: [fixtures] }] }, 'S4 and S8');
  const shared = `${HOOKS}/test-fixtures.mjs`;
  assert.deepEqual(pick({ own: [shared], map: { shared: { [shared]: [] }, scanners: [TB] }, uses: new Map([[shared, [TC]]]) }),
    { kind: 'files', files: [{ file: TB, by: [shared] }, { file: TC, by: [shared] }] }, 'S3 and S8');
  const panel = 'plugins/panel/hooks/y-fixtures.mjs';
  assert.deepEqual(pick({ own: [panel], map: { files: { 'plugins/panel/': [TA] }, scanners: [TB] } }),
    { kind: 'files', files: [{ file: TA, by: [panel] }, { file: TB, by: [panel] }] }, 'a folder key and S8');
});

test('fast-suite AC-8 S8 selects no scanner for a path that is no test file or fixtures module under plugins', () => {
  const only = (path) => ({ kind: 'files', files: [{ file: TA, by: [path] }] });
  assert.deepEqual(pick({ own: [TA], map: { scanners: [TB] } }), { kind: 'files', files: [{ file: TA, by: [TA] }, { file: TB, by: [TA] }] }, 'the control: a test file under plugins/ selects the scanner');
  const mod = `${HOOKS}/mod.mjs`;
  assert.deepEqual(pick({ own: [mod], map: { files: { [mod]: [TA] }, scanners: [TB] } }), only(mod), 'G3 and G4 false: a module');
  const helper = `${HOOKS}/test-tmp.mjs`;
  assert.deepEqual(pick({ own: [helper], map: { shared: { [helper]: [] }, scanners: [TB] }, uses: new Map([[helper, [TA]]]) }), only(helper), 'G4 false: a shared helper that is no fixtures module');
  const outside = 'scripts/x.test.mjs';
  assert.deepEqual(pick({ own: [outside], map: { files: { [outside]: [TA] }, scanners: [TB] } }), only(outside), 'G1 false: a test file outside plugins/');
  const vendored = 'plugins/panel/node_modules/z/a.test.mjs';
  assert.deepEqual(pick({ own: [vendored], map: { files: { 'plugins/panel/': [TA] }, scanners: [TB] } }), only(vendored), 'G2 false: under node_modules');
  const data = `${HOOKS}/fixtures/a.json`;
  assert.deepEqual(pick({ own: [data], map: { files: { [`${HOOKS}/fixtures/`]: [TA] }, scanners: [TB] } }), only(data), 'a file of a fixtures folder');
});

test('fast-suite AC-8 S8 adds nothing when another own path gives the whole suite', () => {
  const unmapped = `${HOOKS}/unmapped.mjs`;
  assert.deepEqual(pick({ own: [TA], map: { scanners: [TB] } }), { kind: 'files', files: [{ file: TA, by: [TA] }, { file: TB, by: [TA] }] }, 'the control: TA alone selects the scanner');
  assert.deepEqual(pick({ own: [TA, unmapped], map: { scanners: [TB] } }), { kind: 'whole', reason: noCover(unmapped) });
});

test('fast-suite AC-8 mapProblems checks the scanners list as it checks a links list', () => {
  const root = files(MAP_FILES);
  const withScanners = (scanners) => ({ ...goodMap(), scanners });
  assert.deepEqual(said(problemsOf(root, withScanners('x'))), ['scanners: is not an array of strings']);
  const ghost = `${HOOKS}/ghost${TEST_EXT}`;
  assert.deepEqual(said(problemsOf(root, withScanners([ghost]))), [`scanners: names ${ghost}, which does not exist`]);
  const mod = `${HOOKS}/mod.mjs`;
  assert.deepEqual(said(problemsOf(root, withScanners([mod]))), [`scanners: links ${mod}, which is not a test file of the suite`]);
  const withC = files({ ...MAP_FILES, [`${HOOKS}/c${TEST_EXT}`]: '' });
  assert.deepEqual(said(problemsOf(withC, withScanners([TC]))), [], 'a suite test linked only by scanners is linked');
  assert.deepEqual(problemsOf(root, withScanners([TA])), []);
});

test('fast-suite AC-8 a branch that adds a test file prints the scanners\' selected lines and starts them', async () => {
  const E_NEW = `${HOOKS}/new${TEST_EXT}`;
  const map = { ...eMap({ [E_OTHER]: [E_B, E_NEW] }), scanners: [E_B] }; // the map is read on the head only: the base may link E_NEW (M6)
  const added = tree(eFiles(map));
  commitOnBranch(added, { [E_NEW]: probe({ name: 'suite-speed probe new' }) });
  const out = await run(added, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(selectedLines(out), [`selected ${E_B} by ${E_NEW}`, `selected ${E_NEW} by ${E_NEW}`]);
  assert.deepEqual(startLines(out).sort(), [E_B, E_NEW]);

  const edited = tree(eFiles({ ...eMap(), scanners: [E_B] }));
  commitOnBranch(edited, { [E_MOD]: 'export const m = 2;\n' });
  const plain = await run(edited, ['--own-files']);
  assert.equal(plain.code, 0, either(plain));
  assert.deepEqual(selectedLines(plain), [`selected ${E_A} by ${E_MOD}`], 'a module selects no scanner');
  assert.deepEqual(startLines(plain), [E_A]);
});

// ---------------------------------------------------------------- fast-suite: the live files and the agent files (D-12, D-13)
// Invariant: the repository's map lists the six scanners, every test that reads openspec/roadmap.md or openspec/config.yaml from the
// checkout under that file's key, and every agent file of plugins/core/agents/ selects tests, by its exact key or by the folder key, never
// the whole suite. Layer: the data of scripts/test-map.json. Suite: test-suite.

// The live readers of openspec/config.yaml, the rows of openspec/changes/fast-suite/proof/live-readers.txt. The files slow-files-split-2 split are named by the part that holds the reading
// test (its proof/live-readers.txt), and the four readers ship-change-skill-reader-map found (its proof/red-phase2-map.txt).
const CONFIG_LIVE_READERS = [
  'change-loop-compozy', 'change-loop-declared-ends', 'change-loop-remote-state-locate', 'deliver-check-archive-summary', 'delivery-models-archive', 'guard',
  'project-loop-documents', 'release-note', 'release-tags', 'roadmap-loop-followups', 'roadmap-loop-upfront-board', 'stage-models-spend', 'test-suite',
  'compozy-driver', 'git-fake', 'roadmap-board', 'specs-strict',
];

test('fast-suite AC-8 the repository\'s map lists the scanners, the live files\' readers and every agent file', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const { map } = found;
  const listed = suiteFiles(REPO_ROOT);
  assert.deepEqual(map.scanners, [`${HOOKS}/git-seam${TEST_EXT}`, `${HOOKS}/guard${TEST_EXT}`, `${HOOKS}/test-map-documents${TEST_EXT}`, `${HOOKS}/test-suite${TEST_EXT}`, `${HOOKS}/test-tmp${TEST_EXT}`, `${HOOKS}/unnumbered-adr-citations${TEST_EXT}`]);
  for (const name of ['change-loop-remote-state-budget', 'guard']) {
    assert.ok((map.files['openspec/roadmap.md'] ?? []).includes(suiteStem(listed, name)), `openspec/roadmap.md lists ${name}`);
  }
  const config = map.files['openspec/config.yaml'] ?? [];
  assert.deepEqual(CONFIG_LIVE_READERS.filter((name) => !config.includes(suiteStem(listed, name))), [], 'openspec/config.yaml lists every live reader');
  assert.ok((map.files['plugins/core/agents/'] ?? []).length > 0, 'the folder key plugins/core/agents/ lists the folder-wide readers');
  const agents = readdirSync(join(REPO_ROOT, 'plugins', 'core', 'agents')).filter((name) => name.endsWith('.md'));
  assert.ok(agents.length > 0);
  for (const name of agents) {
    const path = `plugins/core/agents/${name}`;
    const selection = suiteScript.selectTests({
      own: [path], map: { slow: [], shared: {}, files: {}, scanners: [], ...map }, suite: listed, exists: () => true, uses: new Map(),
    });
    assert.equal(selection.kind, 'files', `${path}: ${selection.reason ?? selection.kind}`);
  }
});

// ---------------------------------------------------------------- fast-suite: the direct tier (D-14)
// Invariant: `--direct`, given with `--own-files`, is the phase gates' tier: an own file whose exact key has a `direct` entry selects only
// those tests (D-R2), an own test file selects itself (D-R1), S8 adds the scanners (D-R3), and every other own path takes the rule it takes
// without the flag (D-R4); the script prints a `tier: direct` line before the selected lines, and `mapProblems` checks the `direct` entries
// (M7, M8). Without the flag nothing changes. Layer: the pure functions of scripts/test-suite.mjs, and the script run in a synthetic git
// tree. Suite: test-suite.

const TIER_LINE = 'tier: direct (the phase gates; the full --own-files runs at the evidence gate)';

test('fast-suite AC-3 --direct needs --own-files and turns the direct tier on', async () => {
  const listed = [`${HOOKS}/a${TEST_EXT}`];
  assert.equal(suiteScript.parseArgs(['--own-files', '--direct'], REPO_ROOT, listed).direct, true);
  assert.equal(suiteScript.parseArgs(['--own-files'], REPO_ROOT, listed).direct, false);
  assert.throws(() => suiteScript.parseArgs(['--direct'], REPO_ROOT, listed), (error) => error instanceof suiteScript.UsageError && error.message === '--direct needs --own-files');
  assert.throws(() => suiteScript.parseArgs(['--own-files', '--direct=x'], REPO_ROOT, listed), (error) => error instanceof suiteScript.UsageError && error.message === 'unknown argument: --direct=x');
  const out = await run(tree(eFiles()), ['--direct']);
  assert.equal(out.code, 2, either(out));
  assert.ok(out.stderr.includes('--direct needs --own-files'), out.stderr);
  assert.match(out.stderr, /^usage: node scripts\/test-suite\.mjs .*\[--own-files \[--direct\]\]/m);
  assert.deepEqual(startLines(out), []);
});

test('fast-suite AC-3 D-R2 an own file with a direct entry selects only its direct tests, and only in the direct tier', () => {
  const M = modPath('m');
  const map = { files: { [M]: [TA, TB] }, direct: { [M]: [TA] } };
  assert.deepEqual(pick({ own: [M], map, tier: 'direct' }), { kind: 'files', files: [{ file: TA, by: [M] }] }, 'G5, G6 and G7 true');
  const full = { kind: 'files', files: [{ file: TA, by: [M] }, { file: TB, by: [M] }] };
  assert.deepEqual(pick({ own: [M], map, tier: 'full' }), full, 'G5 false: the full tier');
  assert.deepEqual(pick({ own: [M], map }), full, 'no tier is the full tier');
});

test('fast-suite AC-3 D-R2 a folder key or a key with no direct entry keeps its files list in the direct tier', () => {
  const M = modPath('m');
  const N = modPath('n');
  const folder = `${HOOKS}/sub/`;
  const inFolder = `${HOOKS}/sub/m.mjs`;
  const map = { files: { [folder]: [TA, TB], [M]: [TA, TB], [N]: [TA, TB] }, direct: { [folder]: [TA], [M]: [TA] } };
  assert.deepEqual(pick({ own: [M], map, tier: 'direct' }), { kind: 'files', files: [{ file: TA, by: [M] }] }, 'the control: an exact key with a direct entry narrows');
  assert.deepEqual(pick({ own: [inFolder], map, tier: 'direct' }), { kind: 'files', files: [{ file: TA, by: [inFolder] }, { file: TB, by: [inFolder] }] }, 'G6 false: a folder key');
  assert.deepEqual(pick({ own: [N], map, tier: 'direct' }), { kind: 'files', files: [{ file: TA, by: [N] }, { file: TB, by: [N] }] }, 'G7 false: no direct entry');
});

test('fast-suite AC-3 D-R1 an own test file selects itself in the direct tier', () => {
  const M = modPath('m');
  const map = { files: { [M]: [TA, TB] }, direct: { [M]: [TA] } };
  assert.deepEqual(pick({ own: [TB], map, tier: 'direct' }), { kind: 'files', files: [{ file: TB, by: [TB] }] });
  assert.deepEqual(pick({ own: [M, TB], map, tier: 'direct' }), { kind: 'files', files: [{ file: TA, by: [M] }, { file: TB, by: [TB] }] }, 'no TB by M');
});

test('fast-suite AC-3 D-R3 the direct tier adds the scanners as the full tier does', () => {
  const M = modPath('m');
  assert.deepEqual(pick({ own: [TA], map: { scanners: [TC] }, tier: 'direct' }), { kind: 'files', files: [{ file: TA, by: [TA] }, { file: TC, by: [TA] }] });
  assert.deepEqual(pick({ own: [M], map: { files: { [M]: [TA, TB] }, direct: { [M]: [TA] }, scanners: [TC] }, tier: 'direct' }),
    { kind: 'files', files: [{ file: TA, by: [M] }] }, 'no scanner for a module');
  const fixtures = `${HOOKS}/x-fixtures.mjs`;
  assert.deepEqual(pick({ own: [fixtures], map: { files: { [fixtures]: [TB] }, scanners: [TC] }, tier: 'direct' }),
    { kind: 'files', files: [{ file: TB, by: [fixtures] }, { file: TC, by: [fixtures] }] }, 'a fixtures module with no direct entry');
});

test('fast-suite AC-3 D-R4 an own file with no direct entry takes the rule it takes in the full tier', () => {
  const M = modPath('m');
  const direct = { files: { [M]: [TA, TB] }, direct: { [M]: [TA] } };
  assert.deepEqual(pick({ own: [M], map: direct, tier: 'direct' }), { kind: 'files', files: [{ file: TA, by: [M] }] }, 'the control: the tier is on');
  const helper = modPath('helper');
  assert.deepEqual(pick({ own: [helper], map: { shared: { [helper]: [] } }, uses: new Map([[helper, [TC]]]), tier: 'direct' }), { kind: 'files', files: [{ file: TC, by: [helper] }] }, 'S3');
  assert.deepEqual(pick({ own: ['openspec/x.md'], tier: 'direct' }), { kind: 'none', count: 1 }, 'S5');
  assert.deepEqual(pick({ own: ['README.md'], tier: 'direct' }), { kind: 'none', count: 1 }, 'S6');
  const unmapped = modPath('unmapped');
  assert.deepEqual(pick({ own: [unmapped], tier: 'direct' }), { kind: 'whole', reason: noCover(unmapped) }, 'S7');
  assert.deepEqual(pick({ own: [M, unmapped], map: direct, tier: 'direct' }), { kind: 'whole', reason: noCover(unmapped) }, 'the whole suite wins in both tiers');
  const gone = `${HOOKS}/gone${TEST_EXT}`;
  assert.deepEqual(pick({ own: [gone], exists: (path) => path !== gone, tier: 'direct' }), { kind: 'none', count: 1 }, 'S2');
});

test('fast-suite AC-8 mapProblems checks the direct entries (M7, M8)', () => {
  const root = files(MAP_FILES);
  const M = `${HOOKS}/mod.mjs`;
  const withDirect = (direct) => ({ ...goodMap(), direct });
  assert.deepEqual(said(problemsOf(root, withDirect('x'))), ['direct: is not an object']);
  assert.deepEqual(said(problemsOf(root, withDirect({ [M]: 'x' }))), [`direct ${M}: is not an array of strings`]);
  const helper = `${HOOKS}/helper.mjs`;
  assert.deepEqual(said(problemsOf(root, withDirect({ [helper]: [TA] }))), [`direct ${helper}: is not an exact key of files`], 'a key no files key has');
  const folder = `${HOOKS}/fixtures/`;
  assert.deepEqual(said(problemsOf(root, withDirect({ [folder]: [TA] }))), [`direct ${folder}: is not an exact key of files`], 'a folder key of files');
  assert.deepEqual(said(problemsOf(root, withDirect({ [M]: [] }))), [`direct ${M}: is empty`]);
  assert.deepEqual(said(problemsOf(root, withDirect({ [M]: [TB] }))), [`direct ${M}: names ${TB}, which files ${M} does not list`]);
  assert.deepEqual(problemsOf(root, withDirect({ [M]: [TA] })), [], 'a valid direct entry; TA, named by direct and by its files key, is linked');
});

test('fast-suite AC-3 a spawned --own-files --direct run prints the tier and runs only the direct tests; a train branch runs the whole suite', async () => {
  const map = { ...eMap({ [E_MOD]: [E_A, E_B] }), direct: { [E_MOD]: [E_A] } };
  const root = tree(eFiles(map));
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  const direct = await run(root, ['--own-files', '--direct']);
  assert.equal(direct.code, 0, either(direct));
  const lines = direct.stdout.split('\n');
  assert.ok(lines.includes(TIER_LINE), direct.stdout);
  assert.ok(lines.indexOf(TIER_LINE) < lines.indexOf(`selected ${E_A} by ${E_MOD}`), 'the tier line comes before the selected lines');
  assert.deepEqual(selectedLines(direct), [`selected ${E_A} by ${E_MOD}`]);
  assert.deepEqual(startLines(direct), [E_A]);

  const full = await run(root, ['--own-files']);
  assert.equal(full.code, 0, either(full));
  assert.deepEqual(selectedLines(full), [`selected ${E_A} by ${E_MOD}`, `selected ${E_B} by ${E_MOD}`]);
  assert.ok(!full.stdout.includes('tier:'), 'no tier line without --direct');

  const train = await run(root, ['--own-files', '--direct'], { env: { GITHUB_HEAD_REF: 'train/7' } });
  assert.equal(train.code, 0, either(train));
  assert.deepEqual(selectedLines(train), ['selected the whole suite: train/7 is a train branch']);
  assert.deepEqual(startLines(train).sort(), E_ALL);
});

// ---------------------------------------------------------------- fast-suite: the direct entries (D-15)
// Invariant: the map's `direct` key gives each hook script the test files written for it (D-15's table, as
// openspec/changes/fast-suite/proof/direct-entries.txt confirms it, less the exceptions it reports), each of the six hubs of D-8 has one,
// and every hook script has a decision: a direct entry or a reason for none; and the devkit template's entry (test-map-named-roadmaps) and scripts/check.py's (check-py-home-path-in-changes).
// Layer: the data of scripts/test-map.json. Suite: test-suite.

// The devkit template and the suite tests that read it from the checkout (test-map-named-roadmaps, H-1); T-0 below and T-1 read them.
const TEMPLATE = 'plugins/openspec/skills/devkit/templates/config.yaml';
const TEMPLATE_READERS = [
  `${HOOKS}/deliver-check-cli${TEST_EXT}`,
  `${HOOKS}/guard${TEST_EXT}`,
  `${SETUP}/github-setup${TEST_EXT}`,
  `${SETUP}/setup-block${TEST_EXT}`,
];

// Stems; each is plugins/openspec/hooks/<stem> plus the test extension.
const DIRECT_ENTRIES = {
  'archive-links.mjs': ['archive-links'],
  'board-reads.mjs': ['board-reads', 'roadmap-board'], // panel-readable-roadmap D-1: the reads and the board that prints them
  'change-loop.mjs': [
    'change-loop-compozy', 'change-loop-compozy-record', 'change-loop-compozy-triage', 'change-loop-declared-ends', 'change-loop-declared-rounds', 'change-loop-guard-modes', 'change-loop-next', 'change-loop-open', 'change-loop-post-merge',
    'change-loop-release-note', 'change-loop-remote-worker', 'change-loop-remote-jira', 'change-loop-remote-state-budget', 'change-loop-remote-state-locate', 'change-state-listing', 'change-state-since', 'change-state-stages', 'stage-models-retry',
    'stage-models-table', 'train-head-gate', 'version-pin', 'roadmap-named', 'roadmap-named-command', 'roadmap-named-readers',
  ],
  'compozy-driver.mjs': ['compozy-driver'],
  'delivery-row.mjs': ['delivery-row', 'delivery-row-release', 'removed-reader-prose', 'train-head-gate'],
  'deliver-check.mjs': [
    'deliver-check-archive-phase', 'deliver-check-archive-review-fix', 'deliver-check-archive-summary', 'deliver-check-cli', 'deliver-check-items',
    'deliver-check-merge-mode', 'deliver-check-own-files', 'deliver-check-records', 'deliver-check-update-step', 'delivery-models-archive',
    'delivery-models-rows', 'delivery-models-support', 'refused-commit', 'release-note', 'release-tags', 'removed-reader-prose', 'train-head-gate', 'roadmap-named-readers',
  ],
  'flow-check.mjs': ['flow-check'],
  'guard.mjs': ['git-seam', 'guard', 'guard-pr-merge', 'stage-models-spend', 'train-head-gate', 'roadmap-named', 'roadmap-named-readers'],
  'jira-task.mjs': ['jira-task'],
  'machine-probe.mjs': ['git-seam', 'roadmap-loop-remote-items', 'roadmap-loop-upfront-check'],
  'merge-setup.mjs': ['merge-setup', 'roadmap-board-gh-once'],
  'project-loop.mjs': ['project-loop-documents', 'project-loop-next', 'project-loop-rounds', 'project-loop-start'],
  'release-merge.mjs': ['release-merge', 'removed-reader-prose'],
  'request-file.mjs': ['request-file'],
  'roadmap-loop.mjs': ['change-state-since', 'roadmap-board', 'roadmap-board-gh-once', 'roadmap-loop', 'roadmap-loop-followups', 'roadmap-loop-remote-items', 'roadmap-loop-sessions', 'roadmap-loop-upfront-board', 'roadmap-loop-upfront-check', 'roadmap-overlaps', 'stage-models-roadmap', 'roadmap-named', 'roadmap-named-command', 'roadmap-named-status', 'roadmap-named-status-conducted', 'roadmap-named-status-runs'],
  'run-file.mjs': ['roadmap-loop-conductor', 'roadmap-loop-remote-items', 'roadmap-loop-sessions', 'roadmap-named', 'roadmap-named-readers', 'run-file'], // roadmap-run-preopens-sessions D-15
  'standing-answers.mjs': ['standing-answers'],
  'status-line.mjs': ['status-line', 'roadmap-named'],
  'test-slots.mjs': ['test-slots'],
  // delivery-train-boarding runs none of train-loop.mjs's functions beyond loading: its class leaves it out of the key, so of every direct entry.
  'train-head.mjs': ['train-head', 'train-head-gate'],
  'train-loop.mjs': ['delivery-train-after', 'delivery-train-after-citations', 'delivery-train-after-real-run', 'delivery-train-archives', 'delivery-train-depart', 'delivery-train-depart-failures', 'delivery-train-next', 'train-head'],
};
// The hook scripts with no direct entry, each with its reason (D-R4).
const NO_DIRECT = {
  'test-tmp.mjs': 'a shared helper (S3) with no files key',
};
// The direct entries of keys outside the hooks folder, each by its full path: the devkit template, and scripts/check.py (check-py-home-path-in-changes).
const OTHER_DIRECT_ENTRIES = { [TEMPLATE]: TEMPLATE_READERS, 'scripts/check.py': [`${HOOKS}/check-home-path${TEST_EXT}`] };

test('fast-suite AC-8 the repository\'s map gives each hook script its direct entry', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const { map } = found;
  const expected = {
    ...Object.fromEntries(Object.entries(DIRECT_ENTRIES).map(([script, stems]) => [`${HOOKS}/${script}`, stems.map((name) => `${HOOKS}/${name}${TEST_EXT}`).sort()])),
    ...OTHER_DIRECT_ENTRIES,
  };
  assert.deepEqual(map.direct, expected);
  for (const hub of ['change-loop.mjs', 'deliver-check.mjs', 'guard.mjs', 'flow-check.mjs', 'train-loop.mjs', 'delivery-row.mjs']) {
    assert.ok((map.direct?.[`${HOOKS}/${hub}`] ?? []).length > 0, `${hub} has a direct entry`);
  }
  const scripts = readdirSync(join(REPO_ROOT, HOOKS)).filter((name) => name.endsWith('.mjs') && !name.endsWith(TEST_EXT) && !/(?:^|-)fixtures\.mjs$/.test(name));
  const undecided = scripts.filter((name) => !Object.hasOwn(DIRECT_ENTRIES, name) && !Object.hasOwn(NO_DIRECT, name));
  assert.deepEqual(undecided, [], 'a new hook script needs a direct entry or a NO_DIRECT reason');
});

// ---------------------------------------------------------------- test-map-named-roadmaps: the devkit template and roadmap-named (AC-1 to AC-4)
// Invariant: the devkit template selects exactly the four suite tests that read it from the checkout, in the full and the direct tier, never
// the whole suite; the parts of roadmap-named.test.mjs sit where their measure and their scripts place them (roadmap-named-split). Layer: the data of
// scripts/test-map.json, read through the pure functions selectTests and sharedUses of scripts/test-suite.mjs. Suite: test-suite.

// The selection `node scripts/test-suite.mjs --own-files [--direct]` makes for the own paths `own` over the repository's map.
const realSelection = (map, listed, own, tier) => suiteScript.selectTests({
  own,
  map: { slow: [], shared: {}, files: {}, scanners: [], direct: {}, ...map },
  suite: listed,
  exists: (path) => existsSync(join(REPO_ROOT, path)),
  uses: suiteScript.sharedUses(REPO_ROOT, { shared: {}, ...map }, listed),
  tier,
});
// A test reads the template by its path, whole or joined.
const READS_TEMPLATE = /templates\/config\.yaml|['"]templates['"],\s*['"]config\.yaml['"]/;

test('test-map-named-roadmaps AC-1 AC-4 the devkit template selects exactly its four readers in the full and the direct tier, never the whole suite', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const { map } = found;
  const listed = suiteFiles(REPO_ROOT);
  const readersBy = { kind: 'files', files: TEMPLATE_READERS.map((file) => ({ file, by: [TEMPLATE] })) };
  for (const tier of ['full', 'direct']) {
    assert.deepEqual(realSelection(map, listed, [TEMPLATE], tier), readersBy, `the ${tier} tier`);
  }
  assert.deepEqual(map.files[TEMPLATE], TEMPLATE_READERS);
  assert.deepEqual(map.direct[TEMPLATE], TEMPLATE_READERS);
  const self = `${HOOKS}/test-suite${TEST_EXT}`;
  const readers = listed.filter((file) => file !== self && READS_TEMPLATE.test(readFileSync(join(REPO_ROOT, file), 'utf8')));
  assert.deepEqual([...readers].sort(), TEMPLATE_READERS, 'every suite test that reads the template is listed by its key');
});

// The six parts of roadmap-named.test.mjs, each with its seconds alone at concurrency 3 on 14 cores, from
// openspec/changes/roadmap-named-split/proof/parts-alone.txt (one-minute load before and after: 6.47/6.24, 6.24/6.35, 6.35/6.31, 6.31/6.54,
// 6.54/5.91 and 5.91/6.53, in this order). A part above fast-suite's per-file bound (ADR 0037) belongs in `slow`.
const ROADMAP_NAMED_PARTS = {
  'roadmap-named': 9.9,
  'roadmap-named-command': 21.9,
  'roadmap-named-status': 10.2,
  'roadmap-named-status-runs': 36.4,
  'roadmap-named-status-conducted': 21.1,
  'roadmap-named-readers': 12.5,
};
const FAST_FILE_LIMIT = 120;
// The decision for each exact `files` key: the parts that use its script. An empty list is a decision too.
const ROADMAP_NAMED_FILES = {
  [`${HOOKS}/change-loop-fixtures.mjs`]: ['roadmap-named', 'roadmap-named-command'],
  [`${HOOKS}/change-loop.mjs`]: ['roadmap-named', 'roadmap-named-command', 'roadmap-named-status', 'roadmap-named-status-conducted', 'roadmap-named-readers'],
  [`${HOOKS}/deliver-check.mjs`]: ['roadmap-named', 'roadmap-named-readers'],
  [`${HOOKS}/delivery-row.mjs`]: [],
  [`${HOOKS}/delivery-train-fixtures.mjs`]: ['roadmap-named-readers'],
  [`${HOOKS}/guard.mjs`]: Object.keys(ROADMAP_NAMED_PARTS),
  [`${HOOKS}/roadmap-loop-fixtures.mjs`]: Object.keys(ROADMAP_NAMED_PARTS),
  [`${HOOKS}/roadmap-loop.mjs`]: Object.keys(ROADMAP_NAMED_PARTS),
  [`${HOOKS}/run-file.mjs`]: ['roadmap-named', 'roadmap-named-command', 'roadmap-named-status-runs', 'roadmap-named-status-conducted', 'roadmap-named-readers'],
  [`${HOOKS}/stage-models-fixtures.mjs`]: ['roadmap-named-readers'],
  [`${HOOKS}/status-line.mjs`]: ['roadmap-named'],
  'plugins/openspec/skills/ship-change/SKILL.md': [],
  [`${HOOKS}/roadmap-named-fixtures.mjs`]: Object.keys(ROADMAP_NAMED_PARTS),
};
// The decision for each `direct` entry, by hook script: the parts written for it.
const ROADMAP_NAMED_WRITTEN_FOR = {
  'change-loop.mjs': ['roadmap-named', 'roadmap-named-command', 'roadmap-named-readers'],
  'deliver-check.mjs': ['roadmap-named-readers'],
  'delivery-row.mjs': [],
  'guard.mjs': ['roadmap-named', 'roadmap-named-readers'],
  'roadmap-loop.mjs': ['roadmap-named', 'roadmap-named-command', 'roadmap-named-status', 'roadmap-named-status-runs', 'roadmap-named-status-conducted'],
  'run-file.mjs': ['roadmap-named', 'roadmap-named-readers'],
  'status-line.mjs': ['roadmap-named'],
};
const roadmapNamedPart = (stem) => `${HOOKS}/${stem}${TEST_EXT}`;

// Where `map` departs from the decisions, one sorted string per fault. Only the parts are read in each list.
function roadmapNamedPlacementProblems(map, { parts, files, writtenFor, limit }) {
  const problems = [];
  const stems = Object.keys(parts);
  for (const stem of stems) {
    const part = roadmapNamedPart(stem);
    const held = map.slow.includes(part);
    if (held && parts[stem] <= limit) problems.push(`slow holds ${part}, at ${parts[stem]} s, not over ${limit} s`);
    if (!held && parts[stem] > limit) problems.push(`slow misses ${part}, at ${parts[stem]} s, over ${limit} s`);
    if (!Object.values(map.files).some((list) => list.includes(part))) problems.push(`${part} is in no files list`);
  }
  const written = Object.fromEntries(Object.entries(writtenFor).map(([script, list]) => [`${HOOKS}/${script}`, list]));
  // A folder key (ending in `/`) takes no decision.
  for (const key of new Set([...Object.keys(files), ...Object.keys(map.files).filter((name) => !name.endsWith('/'))])) {
    const listed = stems.filter((stem) => (map.files[key] ?? []).includes(roadmapNamedPart(stem)));
    if (!Object.hasOwn(files, key)) {
      if (listed.length > 0) problems.push(`${key} lists a part and has no decision`);
      continue;
    }
    for (const stem of files[key].filter((name) => !listed.includes(name))) problems.push(`${key} misses ${roadmapNamedPart(stem)}`);
    for (const stem of listed.filter((name) => !files[key].includes(name))) problems.push(`${key} lists ${roadmapNamedPart(stem)}, which it leaves out`);
  }
  for (const key of new Set([...Object.keys(written), ...Object.keys(map.direct)])) {
    const listed = stems.filter((stem) => (map.direct[key] ?? []).includes(roadmapNamedPart(stem)));
    const expected = written[key] ?? [];
    for (const stem of expected.filter((name) => !listed.includes(name))) problems.push(`direct ${key} misses ${roadmapNamedPart(stem)}`);
    for (const stem of listed.filter((name) => !expected.includes(name))) problems.push(`direct ${key} lists ${roadmapNamedPart(stem)}, which is not written for it`);
  }
  return problems.sort();
}

test('roadmap-named-split AC-4 roadmapNamedPlacementProblems names a part in slow, a part in no list, a kept part a key misses, a part a key lists beyond its decision, a direct entry off its decision and a key with no decision', () => {
  const [one, two] = ['one', 'two'].map(roadmapNamedPart);
  const direct = `${HOOKS}/a.mjs`;
  const tables = { parts: { one: 10, two: 130 }, files: { 'a.mjs': ['one'], 'b.mjs': ['one'] }, writtenFor: { 'a.mjs': ['one'] }, limit: 120 };
  // `two` sits in a folder key only, so taking it out of every list is one fault and no key's miss.
  const clean = { slow: [two], files: { 'a.mjs': [one], 'b.mjs': [one], 'folder/': [two] }, direct: { [direct]: [one] } };
  const after = (mutate) => {
    const map = structuredClone(clean);
    mutate(map);
    return roadmapNamedPlacementProblems(map, tables);
  };
  assert.deepEqual(after(() => {}), []);
  assert.deepEqual(after((map) => map.slow.push(one)), [`slow holds ${one}, at 10 s, not over 120 s`]);
  assert.deepEqual(after((map) => { map.slow = []; }), [`slow misses ${two}, at 130 s, over 120 s`]);
  assert.deepEqual(after((map) => { map.files['folder/'] = []; }), [`${two} is in no files list`]);
  assert.deepEqual(after((map) => { map.files['b.mjs'] = []; }), [`b.mjs misses ${one}`]);
  assert.deepEqual(after((map) => map.files['a.mjs'].push(two)), [`a.mjs lists ${two}, which it leaves out`]);
  assert.deepEqual(after((map) => { map.direct[direct] = []; }), [`direct ${direct} misses ${one}`]);
  assert.deepEqual(after((map) => map.direct[direct].push(two)), [`direct ${direct} lists ${two}, which is not written for it`]);
  assert.deepEqual(after((map) => { map.files['c.mjs'] = [one]; }), ['c.mjs lists a part and has no decision']);
});

test('roadmap-named-split AC-3 AC-4 the map places each part of roadmap-named.test.mjs as decided: none slow, each files key the parts that use its script, each direct entry the parts written for it', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const { map } = found;
  const listed = suiteFiles(REPO_ROOT);
  const tables = { parts: ROADMAP_NAMED_PARTS, files: ROADMAP_NAMED_FILES, writtenFor: ROADMAP_NAMED_WRITTEN_FOR, limit: FAST_FILE_LIMIT };
  assert.deepEqual(roadmapNamedPlacementProblems(map, tables), []);

  // Both sides of each narrowed entry: a kept part taken out, and a left-out part put in, is each the one problem.
  const stems = Object.keys(ROADMAP_NAMED_PARTS);
  const narrowed = [
    ...Object.entries(ROADMAP_NAMED_FILES).filter(([, kept]) => kept.length < stems.length)
      .map(([key, kept]) => ({ field: 'files', key, kept, label: key, beyond: 'which it leaves out' })),
    ...Object.entries(ROADMAP_NAMED_WRITTEN_FOR)
      .map(([script, kept]) => ({ field: 'direct', key: `${HOOKS}/${script}`, kept, label: `direct ${HOOKS}/${script}`, beyond: 'which is not written for it' })),
  ];
  for (const { field, key, kept, label, beyond } of narrowed) {
    for (const stem of stems) {
      const part = roadmapNamedPart(stem);
      const copy = structuredClone(map);
      const keeps = kept.includes(stem);
      copy[field][key] = keeps ? copy[field][key].filter((file) => file !== part) : [...copy[field][key], part];
      const problem = keeps ? `${label} misses ${part}` : `${label} lists ${part}, ${beyond}`;
      assert.deepEqual(roadmapNamedPlacementProblems(copy, tables), [problem], problem);
    }
  }

  const all = stems.map(roadmapNamedPart).sort();
  const selected = (own, tier) => {
    const selection = realSelection(map, listed, [own], tier);
    assert.notEqual(selection.kind, 'whole', `${own} in the ${tier} tier`);
    return (selection.files ?? []).map(({ file }) => file).filter((file) => all.includes(file)).sort();
  };
  for (const [script, kept] of Object.entries(ROADMAP_NAMED_WRITTEN_FOR)) {
    assert.deepEqual(selected(`${HOOKS}/${script}`, 'direct'), kept.map(roadmapNamedPart).sort(), `${script} in the direct tier`);
  }
  for (const [key, kept] of Object.entries(ROADMAP_NAMED_FILES)) {
    if (!key.endsWith('.md')) assert.deepEqual(selected(key, 'full'), kept.map(roadmapNamedPart).sort(), `${key} in the full tier`);
  }
  assert.deepEqual(selected(`${HOOKS}/test-fixtures.mjs`, 'full'), all, 'test-fixtures.mjs selects every part through S3');

  // Joined, so this file's own text is not read as an importer.
  const imported = `from './roadmap-named-${'fixtures.mjs'}'`;
  const importers = listed.filter((file) => readFileSync(join(REPO_ROOT, file), 'utf8').includes(imported));
  assert.deepEqual(map.files[`${HOOKS}/roadmap-named-fixtures.mjs`], [...importers].sort(), 'the fixtures key lists exactly its importers');
});

// ---- test-map-adr-amendments: an amended ADR selects the test that reads its lines ----
// Invariant: an edit of ADR 0017 selects the fast test that reads its `Amended by` lines, in both tiers; without the key it selects
// none. Layer: the data of scripts/test-map.json, read through the pure selectTests and sharedUses of scripts/test-suite.mjs.
// Suite: test-suite.
const ADR_0017 = 'docs/adr/0017-a-change-state-is-derived-in-one-place.md';
const ROADMAP_BOARD = `${HOOKS}/roadmap-board${TEST_EXT}`;

test('test-map-adr-amendments AC-1 AC-2 AC-3 an edit of ADR 0017 selects roadmap-board.test.mjs in the full and the direct tier, and none without its key', () => {
  const found = suiteScript.readTestMap(REPO_ROOT);
  assert.equal(found.error, undefined, found.error);
  const { map } = found;
  const listed = suiteFiles(REPO_ROOT);
  for (const tier of ['full', 'direct']) {
    assert.deepEqual(realSelection(map, listed, [ADR_0017], tier), { kind: 'files', files: [{ file: ROADMAP_BOARD, by: [ADR_0017] }] }, `the ${tier} tier selects roadmap-board.test.mjs for ADR 0017`);
  }
  assert.deepEqual(map.files[ADR_0017], [ROADMAP_BOARD], 'the key lists roadmap-board.test.mjs and nothing else');
  assert.equal(map.slow.includes(ROADMAP_BOARD), false, 'roadmap-board.test.mjs is not slow');
  assert.ok(readFileSync(join(REPO_ROOT, ROADMAP_BOARD), 'utf8').includes('0017-a-change-state-is-derived-in-one-place.md'), 'the listed test reads the ADR');
  const without = { ...map, files: Object.fromEntries(Object.entries(map.files).filter(([key]) => key !== ADR_0017)) };
  for (const tier of ['full', 'direct']) {
    assert.deepEqual(realSelection(without, listed, [ADR_0017], tier), { kind: 'none', count: 1 }, `without the key the ${tier} tier selects no test`);
  }
});

// ---- fast-suite: where the gates run (D-16) ----
// Invariant: the agents read the direct tier as every phase gate's command but the last and the full selection as the evidence
// gate's. Layer: the text of openspec/config.yaml, CLAUDE.md, CONTRIBUTING.md and docs/openspec-flow.md. Suite: test-suite.
test('fast-suite AC-3 the config and the documents put the direct tier on the phase gates and the full selection on the evidence gate', () => {
  const direct = 'node scripts/test-suite.mjs --own-files --direct';
  const config = readFileSync(join(REPO_ROOT, 'openspec', 'config.yaml'), 'utf8').split('\n');
  const gates = config.find((l) => l.startsWith('  Gates: '));
  assert.ok(gates, 'openspec/config.yaml has no Gates line');
  assert.ok(gates.includes(`\`${direct}\``), 'the Gates line does not name the direct tier');
  assert.ok(gates.includes('`node scripts/test-suite.mjs --own-files`'), 'the Gates line does not name the full selection');
  assert.ok(gates.includes('the evidence gate'), 'the Gates line does not name the evidence gate');
  const claude = readFileSync(join(REPO_ROOT, 'CLAUDE.md'), 'utf8').split('\n');
  const full = claude.findIndex((l) => l.startsWith('|') && l.includes('`node scripts/test-suite.mjs --own-files`'));
  assert.ok(full >= 0, 'CLAUDE.md has no Commands row with --own-files');
  const directRow = claude.findIndex((l) => l.startsWith('|') && l.includes(`\`${direct}\``));
  assert.ok(directRow > full, 'CLAUDE.md has no Commands row with --own-files --direct after the --own-files row');
  const contributing = readFileSync(join(REPO_ROOT, 'CONTRIBUTING.md'), 'utf8');
  assert.ok(contributing.includes('--direct'), 'CONTRIBUTING.md does not name --direct');
  assert.ok(contributing.includes('`direct`'), 'CONTRIBUTING.md does not name the direct key');
  const flow = readFileSync(join(REPO_ROOT, 'docs', 'openspec-flow.md'), 'utf8');
  assert.ok(flow.includes('--own-files --direct'), 'the flow page does not name --own-files --direct');
});

// ---------------------------------------------------------------- train-failure-record: the failed reporter and the report (D-2, D-3)
// Invariant: with DEVKIT_TRAIN_REPORT_DIR set, the run writes a version 1 report naming each failing test with its file, full name and
// error, and keeps the TAP of each failing file; without it nothing changes; no test file sees the variable and the report never changes
// the exit code. Layer: `scripts/test-suite-failed.mjs` on the installed Node, and the script run in a synthetic tree. Suite: test-suite.

const jsonLines = (text) => text.split('\n').filter((line) => line !== '').map((line) => JSON.parse(line));

// The chunks the failed reporter yields for hand-built events.
async function reported(events) {
  const { default: failed } = await import(pathToFileURL(FAILED).href);
  const source = (async function* () { yield* events; })();
  const seen = [];
  for await (const chunk of failed(source)) seen.push(chunk);
  return jsonLines(seen.join(''));
}

test('train-failure-record D-3 the failed reporter names a nested test by its parents, skips the file wrapper and a parent failed only by its subtests', () => {
  const folder = tmpFolder('devkit-failed-');
  const head = `${IMPORT} { describe, it, test } ${FROM} 'node:test';\n`;
  writeFileSync(join(folder, `nested${TEST_EXT}`), `${head}`
    + "test('outer', async (t) => {\n  await t.test('inner', () => { throw new Error('inner broke'); });\n  await t.test('fine', () => {});\n});\n"
    + "describe('group', () => {\n  it('thrown text', () => { throw 'only a string'; });\n});\n"
    + "test('alone', () => { throw new TypeError('alone broke'); });\n");
  writeFileSync(join(folder, `load${TEST_EXT}`), "throw new Error('at load');\n");
  const lines = (file) => {
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    const r = spawnSync(process.execPath, ['--test', `--test-reporter=${pathToFileURL(FAILED).href}`, '--test-reporter-destination=stdout', file], { cwd: folder, env, encoding: 'utf8' });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    return jsonLines(r.stdout);
  };
  const nested = lines(`nested${TEST_EXT}`);
  assert.deepEqual(nested.map((l) => l.name), ['outer > inner', 'group > thrown text', 'alone']);
  assert.deepEqual(nested.map((l) => Object.keys(l)), [['name', 'error'], ['name', 'error'], ['name', 'error']]);
  assert.match(nested[0].error, /^Error: inner broke\n\s+at /, 'the stack of the cause, not of the wrapping ERR_TEST_FAILURE');
  assert.equal(nested[1].error, 'only a string');
  assert.match(nested[2].error, /^TypeError: alone broke\n/);
  assert.deepEqual(lines(`load${TEST_EXT}`), [], 'the wrapper of a file that throws at load is no test');
});

// Invariant (readiness note on D-3): the reporter gets no file argument, so the file's own wrapper event is the one at nesting 0 whose
// relative `name` is its absolute `file` seen from the working folder; a test whose name is only the end of that path is a test.
test('train-failure-record D-3 the wrapper is told by relating the relative name to the absolute file; a test named like the end of the path is kept', async () => {
  const rel = `${HOOKS}/b${TEST_EXT}`;
  const file = join(process.cwd(), rel);
  const fail = (name, nesting, error = { failureType: 'testCodeFailure', cause: 'x' }) => ({ type: 'test:fail', data: { name, nesting, file, details: { error } } });
  const start = (name, nesting) => ({ type: 'test:start', data: { name, nesting, file } });
  const seen = await reported([
    start(rel, 0), fail(rel, 0),
    start(`b${TEST_EXT}`, 0), fail(`b${TEST_EXT}`, 0),
    start('parent', 0), start(rel, 1), fail(rel, 1), fail('parent', 0, { failureType: 'subtestsFailed', cause: '1 subtest failed' }),
    start('no cause', 0), fail('no cause', 0, { failureType: 'testCodeFailure', stack: 'Error: bare\n    at here' }),
  ]);
  assert.deepEqual(seen, [
    { name: `b${TEST_EXT}`, error: 'x' },
    { name: `parent > ${rel}`, error: 'x' },
    { name: 'no cause', error: 'Error: bare\n    at here' },
  ]);
});

test('train-failure-record D-3 todo: a failing todo test is not reported, a failing test beside it is', () => {
  const folder = tmpFolder('devkit-failed-');
  const option = '{ to' + 'do: true }'; // joined from pieces, so that scripts/check.py finds no test of that form in this file
  writeFileSync(join(folder, `later${TEST_EXT}`), `${IMPORT} { test } ${FROM} 'node:test';\n`
    + `test('not yet', ${option}, () => { throw new Error('not yet broke'); });\n`
    + "test('broken', () => { throw new Error('broken broke'); });\n");
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', `--test-reporter=${pathToFileURL(FAILED).href}`, '--test-reporter-destination=stdout', `later${TEST_EXT}`], { cwd: folder, env, encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.deepEqual(jsonLines(r.stdout).map((l) => l.name), ['broken']);
});

const R_BAD = `${HOOKS}/bad${TEST_EXT}`;
const R_GOOD = `${HOOKS}/good${TEST_EXT}`;
// A file with one failing test inside a parent and one passing sibling; `pad` makes it the larger file, which the runner starts first.
const failingFile = (parent, child, error, pad = 0) => [
  `${IMPORT} { test } ${FROM} 'node:test';`,
  `test(${JSON.stringify(parent)}, async (t) => {`,
  `  await t.test(${JSON.stringify(child)}, () => { throw new Error(${JSON.stringify(error)}); });`,
  '});',
  `test('${parent} sibling passes', () => {});`,
  `// ${'-'.repeat(pad)}`,
  '',
].join('\n');

// Runs the copy of the script with the report folder set to a fresh one; `files` lists what the folder holds afterwards.
async function reportRun(root, args = [], { env = {}, folder = tmpFolder('devkit-suite-report-') } = {}) {
  const running = start(root, args, { env: { ...env, DEVKIT_TRAIN_REPORT_DIR: folder } });
  const out = await running.done;
  const own = `test-suite-${running.child.pid}`;
  const files = existsSync(folder) ? readdirSync(folder, { recursive: true }).map(String).sort() : [];
  const report = files.includes(`${own}.json`) ? JSON.parse(readFileSync(join(folder, `${own}.json`), 'utf8')) : null;
  return { out, folder, own, files, report };
}

// A test that is green on the code before the report: it holds the "without the variable" half of AC-9.
test('train-failure-record AC-9 without DEVKIT_TRAIN_REPORT_DIR the runner writes no report and runs as before', async () => {
  const listing = "readdirSync(join(process.env.TMPDIR, '..')).filter((name) => !/^\\d\\d$/.test(name))";
  const root = tree({ [R_BAD]: probe({ name: 'report probe fails with no folder', body: `assert.deepEqual(${listing}, []);\nassert.fail('on purpose');` }) });
  const out = await run(root, []);
  assert.equal(out.code, 1, either(out));
  assert.match(out.stdout, /on purpose/, 'the file failed on its own assertion: its run root holds no .tap and no .failed');
  assert.equal(out.stderr, '');
  assert.deepEqual(readdirSync(out.base), []);
  assert.equal(gitIn(root, 'status', '--porcelain'), '', 'nothing was written in the tree');
});

test('train-failure-record AC-9 a failing test is reported with its file, full name and error, and only its file\'s TAP is kept', async () => {
  const other = `${HOOKS}/another${TEST_EXT}`;
  const root = tree({
    [R_BAD]: failingFile('outer', 'inner', 'the bad one broke', 600), // the larger file: started first, reported second
    [other]: failingFile('first', 'child', 'another broke'),
    [R_GOOD]: probe({ name: 'report probe passes' }),
  });
  const { out, folder, own, files, report } = await reportRun(root);
  assert.equal(out.code, 1, either(out));
  assert.deepEqual(Object.keys(report), ['version', 'tests', 'taps']);
  assert.equal(report.version, 1);
  assert.deepEqual(report.tests.map((t) => [t.file, t.name]), [[other, 'first > child'], [R_BAD, 'outer > inner']]);
  assert.match(report.tests[1].error, /^Error: the bad one broke\n\s+at /);
  assert.deepEqual(report.taps.map((t) => t.file), [other, R_BAD]);
  for (const { path } of report.taps) assert.match(path, new RegExp(`^${own}/\\d\\d\\.tap$`));
  assert.deepEqual(files, [own, ...report.taps.map((t) => t.path), `${own}.json`].sort(), 'no TAP of the passing file');
  const tap = readFileSync(join(folder, report.taps[1].path), 'utf8');
  assert.match(tap, /^TAP version 13$/m);
  assert.match(tap, /not ok 1 - inner/);
  assert.equal(out.stderr, '');
  assert.deepEqual(readdirSync(out.base), [], 'the run root is gone');
});

// Invariant (readiness note on D-2): a file of a whole-suite run is not judged and its reporter had no destination; with the two report
// reporters beside it Node takes the arguments only when that reporter names stdout.
test('train-failure-record AC-9 D-2 with the folder set, a whole-suite run\'s file keeps its own reporter on stdout beside the two report reporters', async () => {
  const root = tree({ [R_GOOD]: probe({ name: 'report probe seen on stdout' }) });
  for (const [args, shown] of [[[], /✔ report probe seen on stdout/], [['--reporter=tap'], /^ok 1 - report probe seen on stdout$/m]]) {
    const { out, report } = await reportRun(root, args);
    assert.equal(out.code, 0, either(out));
    assert.match(out.stdout, shown);
    assert.ok(!either(out).includes('--test-reporter-destination'), either(out));
    assert.match(out.stdout, /suite: 1 files, /);
    assert.notEqual(report, null);
  }
});

test('train-failure-record AC-9 a file that throws at load or leaves a file is reported with no test name and the end of its output or its names', async () => {
  const load = `${HOOKS}/load${TEST_EXT}`;
  const left = `${HOOKS}/left${TEST_EXT}`;
  const many = `${HOOKS}/many${TEST_EXT}`;
  const root = tree({
    [load]: "for (let i = 1; i <= 40; i += 1) process.stderr.write(`noise ${i}.\\n`);\nthrow new Error('broke at load');\n",
    [left]: probe({ name: 'report probe leaves a folder', body: "mkdirSync(join(process.env.TMPDIR, 'left-behind'));" }),
    [many]: probe({ name: 'report probe leaves twelve', body: "for (let i = 0; i < 12; i += 1) writeFileSync(join(process.env.TMPDIR, 'f' + String(i).padStart(2, '0')), '');" }),
  });
  const { out, folder, report } = await reportRun(root);
  assert.equal(out.code, 1, either(out));
  assert.deepEqual(report.tests.map((t) => [t.file, t.name]), [[left, null], [load, null], [many, null]]);
  const error = Object.fromEntries(report.tests.map((t) => [t.file, t.error]));
  assert.equal(error[left], 'left in its TMPDIR: left-behind');
  assert.equal(error[many], 'left in its TMPDIR: f00, f01, f02, f03, f04, f05, f06, f07, f08, f09, and 2 more');
  const printed = out.stdout.split(`=== ${load}\n`)[1].split(`=== ${load}: `)[0].replace(/\n$/, '').split('\n');
  assert.ok(printed.length > 20, 'the output is longer than the part kept');
  assert.equal(error[load], printed.slice(-20).join('\n'), 'the last 20 lines of the file\'s output');
  assert.deepEqual(report.taps.map((t) => t.file), [left, load, many]);
  for (const { path } of report.taps) assert.match(readFileSync(join(folder, path), 'utf8'), /^TAP version 13$/m);
});

test('train-failure-record AC-9 a line of the failed reporter\'s file that is cut or is no failing test is skipped', () => {
  const good = { name: 'a > b', error: 'Error: x' };
  const text = [JSON.stringify(good), 'null', '7', JSON.stringify({ name: 'no error' }), JSON.stringify({ name: 3, error: 'x' }), JSON.stringify({ ...good, more: 1 }), '{"name":"cut', ''].join('\n');
  assert.deepEqual(suiteScript.failedTests(text), [good, good]);
  assert.deepEqual(suiteScript.failedTests(''), []);
});

test('train-failure-record AC-9 a green run writes an empty report and exits 0; the report never changes the exit code', async () => {
  const empty = { version: 1, tests: [], taps: [] };
  const green = await reportRun(tree({ [R_GOOD]: probe() }));
  assert.equal(green.out.code, 0, either(green.out));
  assert.deepEqual(green.report, empty);
  assert.deepEqual(green.files, [`${green.own}.json`]);

  const none = tree(eFiles());
  commitOnBranch(none, { 'docs/guide.md': '# guide\n' });
  const nothing = await reportRun(none, ['--own-files']);
  assert.equal(nothing.out.code, 0, either(nothing.out));
  assert.match(nothing.out.stdout, /^selected no test file: /m);
  assert.deepEqual(nothing.report, empty);

  const usage = await reportRun(tree({ [R_GOOD]: probe() }), ['--no-such-option']);
  assert.equal(usage.out.code, 2, either(usage.out));
  assert.deepEqual(usage.files, []);

  // A folder that is not there is not made; the run says so once and keeps its exit code, green or red.
  for (const [files, code] of [[{ [R_GOOD]: probe() }, 0], [{ [R_BAD]: failingFile('outer', 'inner', 'x'), [R_GOOD]: probe() }, 1]]) {
    const folder = join(tmpFolder('devkit-suite-report-'), 'missing');
    const lost = await reportRun(tree(files), [], { folder });
    assert.equal(lost.out.code, code, either(lost.out));
    assert.equal(existsSync(folder), false);
    assert.match(lost.out.stderr, /^report: .*ENOENT.*\n$/, 'one line');
    assert.match(lost.out.stdout, /^suite: /m);
  }
});

test('train-failure-record AC-9 an interrupted run writes no report', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const root = tree({ [R_BAD]: probe({ name: 'report probe waits', body: "writeFileSync(join(process.env.PROBE_MARKS, 'up'), '1');\nawait new Promise((resolve) => setTimeout(resolve, 30000));" }) });
  const folder = tmpFolder('devkit-suite-report-');
  const running = start(root, [], { env: { PROBE_MARKS: marks, DEVKIT_TRAIN_REPORT_DIR: folder } });
  const deadline = Date.now() + 20_000;
  while (!existsSync(join(marks, 'up'))) {
    if (Date.now() > deadline) {
      running.child.kill('SIGKILL');
      assert.fail(`the probe never started: ${running.seen.stdout}${running.seen.stderr}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  running.child.kill('SIGTERM');
  const out = await running.done;
  assert.equal(out.code, 143, either(out));
  // The report is the JSON file; a TAP of a file that ended while the run stopped may be there, and no departure reads it without one.
  assert.deepEqual(readdirSync(folder).filter((name) => name.endsWith('.json')), []);
});

test('train-failure-record AC-9 a test file does not see DEVKIT_TRAIN_REPORT_DIR', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const body = "writeFileSync(join(process.env.PROBE_MARKS, 'seen.json'), JSON.stringify({ has: 'DEVKIT_TRAIN_REPORT_DIR' in process.env }));";
  const root = tree({ [R_GOOD]: probe({ name: 'report probe records the variable', body }) });
  for (const value of [tmpFolder('devkit-suite-report-'), '']) {
    const out = await run(root, [], { env: { PROBE_MARKS: marks, DEVKIT_TRAIN_REPORT_DIR: value } });
    assert.equal(out.code, 0, either(out));
    assert.deepEqual(JSON.parse(readFileSync(join(marks, 'seen.json'), 'utf8')), { has: false }, `set to ${JSON.stringify(value)}`);
  }
});

// ---------------------------------------------------------------- report-listener-warning
// Invariant: a report run's output holds no listener-limit warning and still holds every other warning; a run with the run's reporter alone is
// started as before (report-listener-warning). Layer: `runFile` of `scripts/test-suite.mjs`, through a copy of the script (`tree`, `run`,
// `reportRun`). Suite: test-suite.
const LISTENER_WARNING = /MaxListenersExceededWarning|--trace-warnings/;

test('train-failure-record AC-9 report-listener-warning AC-1 with the folder set, a failing file\'s output and its fallback error hold no listener warning', async () => {
  const load = `${HOOKS}/load${TEST_EXT}`;
  const root = tree({
    [load]: "throw new Error('broke at load');\n",
    [R_GOOD]: probe({ name: 'report probe passes quietly' }),
  });
  const { out, report } = await reportRun(root);
  assert.equal(out.code, 1, either(out));
  assert.doesNotMatch(either(out), LISTENER_WARNING);
  assert.deepEqual(report.tests.map((t) => [t.file, t.name]), [[load, null]]);
  assert.doesNotMatch(report.tests[0].error, LISTENER_WARNING);
});

test('train-failure-record AC-9 report-listener-warning AC-2 with the folder set, another warning still shows', async () => {
  const root = tree({ [R_GOOD]: probe({ name: 'report probe warns', body: "process.emitWarning('x', 'OtherWarning');" }) });
  const { out } = await reportRun(root);
  assert.equal(out.code, 0, either(out));
  assert.match(either(out), /OtherWarning: x/);
  assert.doesNotMatch(either(out), /MaxListenersExceededWarning/);
});

test('train-failure-record AC-9 report-listener-warning AC-3 with no folder and no judged file the runner\'s arguments are as before; with either the warning is off', async () => {
  const marks = tmpFolder('devkit-suite-marks-');
  const body = "writeFileSync(join(process.env.PROBE_MARKS, 'argv.json'), JSON.stringify(process.execArgv));";
  const root = tree({ [R_GOOD]: probe({ name: 'report probe records its arguments', body }) });
  const argv = () => JSON.parse(readFileSync(join(marks, 'argv.json'), 'utf8'));
  const env = { PROBE_MARKS: marks };

  const plain = await run(root, [], { env });
  assert.equal(plain.code, 0, either(plain));
  assert.deepEqual(argv().filter((arg) => arg.startsWith('--disable-warning')), []);

  const reported = await reportRun(root, [], { env });
  assert.equal(reported.out.code, 0, either(reported.out));
  assert.ok(argv().includes('--disable-warning=MaxListenersExceededWarning'), JSON.stringify(argv()));

  const judged = await run(root, [R_GOOD, '--test-name-pattern=^report probe'], { env }); // a file named under a name filter is judged
  assert.equal(judged.code, 0, either(judged));
  assert.ok(argv().includes('--disable-warning=MaxListenersExceededWarning'), JSON.stringify(argv()));
});

// ---------------------------------------------------------------- own-files-deleted-path: the base reader (D-3, D-8 layer B)
// Invariant: `baseReader` reads the tip of `origin/<base>`, never the working tree or the merge base, and maps git's answers to `{ map }`,
// `{ tests }` or `{ error }`: any line on standard error, whatever git's status, is a failed search. Layer: `baseReader` of
// scripts/test-suite.mjs on fixture repositories made with real git. Suite: test-suite.

// The seam with no runner installed, which `git-seam-tests S-1` and `S-2` pin to be exactly this (the test file does not import guard.mjs).
const REAL_SEAM = {
  execGit: (args, options) => execFileSync('git', args, options),
  spawnGit: (args, options) => spawnSync('git', args, options),
};
const DP_MAP = 'scripts/test-map.json';

// A repository whose `origin/main` is at its one commit, on branch `main`.
function baseRepo(content) {
  const root = tmpFolder('devkit-base-repo-');
  gitIn(root, 'init', '-q', '-b', 'main');
  for (const [path, text] of Object.entries(content)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  gitIn(root, 'add', '-A');
  gitIn(root, 'commit', '-q', '-m', 'base');
  gitIn(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  return root;
}

test('own-files-deleted-path DP-15 map() reads the map at the tip of origin/main, not the merge base or the working tree; an absent or not-JSON map is an error', () => {
  const root = baseRepo({ [DP_MAP]: '{"files":{"merge-base":["a"]}}\n' });
  gitIn(root, 'switch', '-q', '-c', 'feature');
  commitOnBranch(root, { [DP_MAP]: '{"files":{"working-tree":["a"]}}\n' });
  gitIn(root, 'switch', '-q', 'main');
  commitOnBranch(root, { [DP_MAP]: '{"files":{"tip":["a"]}}\n' });
  gitIn(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  gitIn(root, 'switch', '-q', 'feature');
  const reader = suiteScript.baseReader(root, 'main', REAL_SEAM);
  assert.equal(reader.ref, 'origin/main');
  assert.deepEqual(reader.map(), { map: { files: { tip: ['a'] } } });
  assert.equal(reader.map(), reader.map(), 'the read is memoized');

  const absent = suiteScript.baseReader(baseRepo({ 'x.txt': 'x\n' }), 'main', REAL_SEAM).map();
  assert.match(absent.error, /^cannot read at origin\/main: fatal: /);
  assert.ok(!('map' in absent));
  const broken = suiteScript.baseReader(baseRepo({ [DP_MAP]: '{' }), 'main', REAL_SEAM).map();
  assert.match(broken.error, /^not JSON: /);
});

test('own-files-deleted-path DP-16 named() finds the suite tests whose text at the base holds the full path, and only those', () => {
  const gonePath = 'plugins/x/gone.mjs';
  const root = baseRepo({
    [`${HOOKS}/a${TEST_EXT}`]: `// ${gonePath}\n`,
    [`${HOOKS}/b${TEST_EXT}`]: '// gone.mjs\n',
    [`${HOOKS}/c-fixtures.mjs`]: `// ${gonePath}\n`,
    [`plugins/other/d${TEST_EXT}`]: `// ${gonePath}\n`,
    'notes/old.txt': `${gonePath}\n`,
  });
  gitIn(root, 'switch', '-q', '-c', 'feature');
  commitOnBranch(root, { [`${HOOKS}/e${TEST_EXT}`]: `// ${gonePath}\n` });
  const reader = suiteScript.baseReader(root, 'main', REAL_SEAM);
  assert.deepEqual(reader.named(gonePath), { tests: [`${HOOKS}/a${TEST_EXT}`] }, 'a comment counts; a basename, a fixtures module, a test outside the suite folders and a test added on the branch do not');
  assert.deepEqual(reader.named('plugins/none.mjs'), { tests: [] });
});

test('own-files-deleted-path DP-17 named() turns a git failure into an error whatever git\'s status: an unreadable object with no other hit (1), with another hit (0), an unknown ref (128)', () => {
  const gonePath = 'plugins/x/gone.mjs';
  const root = baseRepo({ [`${HOOKS}/a${TEST_EXT}`]: `// ${gonePath}\n`, 'notes/old.txt': 'old notes\n' });
  const sha = gitIn(root, 'rev-parse', 'refs/remotes/origin/main:notes/old.txt');
  rmSync(join(root, '.git', 'objects', sha.slice(0, 2), sha.slice(2)), { force: true });
  const reader = suiteScript.baseReader(root, 'main', REAL_SEAM);
  const firstError = (needle) => spawnSync('git', ['-C', root, 'grep', '-I', '-l', '-z', '-F', '-e', needle, 'refs/remotes/origin/main'], { encoding: 'utf8' })
    .stderr.split('\n').find((line) => line.trim() !== '').trim();

  const noHit = reader.named('plugins/none.mjs');
  assert.deepEqual(Object.keys(noHit), ['error']);
  assert.equal(noHit.error, firstError('plugins/none.mjs'));
  assert.match(noHit.error, /^error: .*unable to read /);

  const hit = reader.named(gonePath);
  assert.deepEqual(Object.keys(hit), ['error'], 'git found a test and still failed: the search was not complete');
  assert.equal(hit.error, firstError(gonePath));

  const unknown = suiteScript.baseReader(root, 'nope', REAL_SEAM).named(gonePath);
  assert.deepEqual(Object.keys(unknown), ['error']);
  assert.match(unknown.error, /^fatal: /);
});

// ---------------------------------------------------------------- own-files-deleted-path: the script on a deleted path (D-8 layer C)
// Invariant: `--own-files` prints a `deleted` line for each deleted own path a base rule took, runs only what the rule selects, and runs the
// whole suite, naming the unresolved paths and why, only when the rule resolves nothing; every other path keeps its result. Layer: the
// script, run in a synthetic git tree. Suite: test-suite.

const DP_SUB = `${HOOKS}/sub`;
const deletedOf = (out) => out.stdout.split('\n').filter((line) => line.startsWith('deleted '));
const tierOf = (out) => out.stdout.split('\n').filter((line) => line.startsWith('tier: ') || line.startsWith('deleted ') || line.startsWith('selected '));
const entryLine = (path, key = path) => `deleted ${path}: the entry ${key} of scripts/test-map.json at origin/main`;
// A commit on the tree's branch that removes `gone` (paths) and writes `content` (path -> text).
function changeOnBranch(root, { gone = [], content = {} }) {
  for (const path of gone) rmSync(join(root, path), { force: true });
  commitOnBranch(root, content, 'change');
}
// The tree whose base map holds the map's own key and whose branch deletes E_MOD, dropping its key from the map (B-1: the map is an own path).
const dropModTree = () => {
  const root = tree(eFiles(eMap({ [DP_MAP]: [E_A] })));
  const branch = eMap({ [DP_MAP]: [E_A] });
  delete branch.files[E_MOD];
  changeOnBranch(root, { gone: [E_MOD], content: { [DP_MAP]: JSON.stringify(branch) } });
  return root;
};

test('own-files-deleted-path DP-18 a deleted mapped module whose key left the map runs its base entry\'s tests, with the deleted line, and not the whole suite', async () => {
  const root = dropModTree();
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(deletedOf(out), [entryLine(E_MOD)]);
  assert.deepEqual(selectedLines(out), [`selected ${E_A} by ${E_MOD}, ${DP_MAP}`]);
  assert.deepEqual(startLines(out), [E_A]);
  assert.ok(out.stdout.indexOf('deleted ') < out.stdout.indexOf('selected '), 'the deleted line comes first');
});

test('own-files-deleted-path DP-19 in --direct the base direct entry of the exact key is run, not the files list', async () => {
  const baseMap = { ...eMap({ [DP_MAP]: [E_A], [E_MOD]: [E_A, E_B] }), direct: { [E_MOD]: [E_A] } };
  const root = tree(eFiles(baseMap));
  const branch = eMap({ [DP_MAP]: [E_A] });
  delete branch.files[E_MOD];
  changeOnBranch(root, { gone: [E_MOD], content: { [DP_MAP]: JSON.stringify({ ...branch, direct: {} }) } });
  const out = await run(root, ['--own-files', '--direct']);
  assert.equal(out.code, 0, either(out));
  const lines = tierOf(out);
  assert.match(lines[0], /^tier: direct /);
  assert.deepEqual(lines.slice(1), [entryLine(E_MOD), `selected ${E_A} by ${E_MOD}, ${DP_MAP}`]);
  assert.deepEqual(startLines(out), [E_A], 'b, which the files list names, does not start');
});

test('own-files-deleted-path DP-20 a deleted file no entry covers runs the suite tests that name it at the base, with the named-by-tests line', async () => {
  const root = tree(eFiles(eMap(), { 'scripts/gone.py': 'print("gone")\n', [E_B]: `${probe({ name: 'suite-speed probe beta' })}// scripts/gone.py\n` }));
  changeOnBranch(root, { gone: ['scripts/gone.py'] });
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(deletedOf(out), ['deleted scripts/gone.py: named by tests at origin/main']);
  assert.deepEqual(selectedLines(out), [`selected ${E_B} by scripts/gone.py`]);
  assert.deepEqual(startLines(out), [E_B]);
});

test('own-files-deleted-path DP-21 a deleted file nothing names runs the whole suite and the reason says no entry or test names it', async () => {
  const root = tree(eFiles(eMap(), { 'scripts/gone.py': 'print("gone")\n' }));
  changeOnBranch(root, { gone: ['scripts/gone.py'] });
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(selectedLines(out), ['selected the whole suite: no entry of scripts/test-map.json covers scripts/gone.py (deleted, and no entry or test at origin/main names: scripts/gone.py)']);
  assert.deepEqual(deletedOf(out), []);
  assert.deepEqual(startLines(out).sort(), E_ALL);
});

test('own-files-deleted-path DP-22 an unreadable object at the base is a git failure: the whole suite runs and the reason carries git\'s first error line', async () => {
  const root = tree(eFiles(eMap(), { 'scripts/gone.py': 'print("unreadable")\n' }));
  const sha = gitIn(root, 'rev-parse', 'refs/remotes/origin/main:scripts/gone.py');
  changeOnBranch(root, { gone: ['scripts/gone.py'] });
  rmSync(join(root, '.git', 'objects', sha.slice(0, 2), sha.slice(2)), { force: true });
  const out = await run(root, ['--own-files']);
  assert.equal(out.code, 0, either(out));
  const [line] = selectedLines(out);
  const head = 'selected the whole suite: no entry of scripts/test-map.json covers scripts/gone.py (deleted, and git failed searching origin/main for scripts/gone.py: ';
  assert.ok(line.startsWith(head), line);
  assert.ok(line.slice(head.length).startsWith(`error: 'refs/remotes/origin/main:scripts/gone.py': unable to read ${sha}`), line);
  assert.deepEqual(startLines(out).sort(), E_ALL);
});

test('own-files-deleted-path DP-23 a deleted suite test, openspec/ path, root markdown file, path under a current folder key, and a train branch keep today\'s result and print no deleted line', async () => {
  // (a) a deleted suite test: the map, which lost it from every list, is an own path
  const a = tree(eFiles(eMap({ [DP_MAP]: [E_A] })));
  changeOnBranch(a, { gone: [E_C], content: { [DP_MAP]: JSON.stringify(eMap({ [DP_MAP]: [E_A], [E_CHECK]: [E_A] })) } });
  const outA = await run(a, ['--own-files']);
  assert.equal(outA.code, 0, either(outA));
  assert.deepEqual(selectedLines(outA), [`selected ${E_A} by ${DP_MAP}`]);
  assert.deepEqual(deletedOf(outA), []);
  // (b) a deleted openspec/ file and (c) a deleted root markdown file
  for (const path of ['openspec/x.md', 'NOTES.md']) {
    const root = tree(eFiles(eMap(), { [path]: '# x\n' }));
    changeOnBranch(root, { gone: [path] });
    const out = await run(root, ['--own-files']);
    assert.equal(out.code, 0, either(out));
    assert.deepEqual(selectedLines(out), ['selected no test file: 1 own files, none maps to a test'], path);
    assert.deepEqual(deletedOf(out), [], path);
  }
  // (d) a deleted path under a current folder key
  const d = tree(eFiles(eMap({ [`${DP_SUB}/`]: [E_B] }), { [`${DP_SUB}/one.mjs`]: 'export const one = 1;\n', [`${DP_SUB}/two.mjs`]: 'export const two = 2;\n' }));
  changeOnBranch(d, { gone: [`${DP_SUB}/one.mjs`] });
  const outD = await run(d, ['--own-files']);
  assert.equal(outD.code, 0, either(outD));
  assert.deepEqual(selectedLines(outD), [`selected ${E_B} by ${DP_SUB}/one.mjs`]);
  assert.deepEqual(deletedOf(outD), []);
  // (e) the DP-18 tree on a train branch
  const outE = await run(dropModTree(), ['--own-files'], { env: { GITHUB_HEAD_REF: 'train/7' } });
  assert.equal(outE.code, 0, either(outE));
  assert.deepEqual(selectedLines(outE), ['selected the whole suite: train/7 is a train branch']);
  assert.deepEqual(deletedOf(outE), []);
});

// ---------------------------------------------------------------- suite-lock-in-runner
// Invariant: scripts/test-suite.mjs takes the machine's test slot after its selection and before its first file, as the train's when a
// train report folder is set, waits naming the holder, runs under a recorded slot of an ancestor process, fails on a ledger it cannot
// use, and gives its own slot back on every end. Layer: the script, run on a synthetic tree with its own DEVKIT_STATE_DIR, against
// test-slots.mjs. Suite: test-suite.

const LOOP = fileURLToPath(new URL('./roadmap-loop.mjs', import.meta.url));
const LEDGER_MODULE = new URL('./test-slots.mjs', import.meta.url).href;
const A_FILE = `${HOOKS}/a${TEST_EXT}`;
const TRAIN_WAITS = 'devkit-test: the train waits for 1 test runs to end';
const TRAIN_SUITE = "devkit-test: waiting for the train's suite";
const suiteWait = (owner) => `devkit-test: waiting for a whole-suite slot (${owner})`;
const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const slotLines = (out) => out.stderr.split('\n').filter((line) => line.startsWith('devkit-test:'));
const ledgerIn = (state) => join(state, 'test-slots.json');
const newState = () => tmpFolder('devkit-suite-state-');

// The pids a ledger file records, as written (an entry of a process that has ended is not dropped); null where there is no ledger.
function heldIn(file) {
  const ledger = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  if (!ledger) return null;
  return {
    suite: ledger.suite?.pid ?? null, trainWaiting: ledger.trainWaiting?.pid ?? null, suiteWaiting: ledger.suiteWaiting?.pid ?? null,
    gates: ledger.gates.map((gate) => gate.pid),
  };
}
const held = (entries = {}) => ({ suite: null, trainWaiting: null, suiteWaiting: null, gates: [], ...entries });

// A process of its own, a sibling of every runner the test starts and never its ancestor (design.md D-4).
function sibling(t) {
  const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1 << 30)'], { stdio: 'ignore' });
  t.after(() => child.kill('SIGKILL'));
  return child.pid;
}

// A slot a sibling holds in the ledger of `state`, until `release` or the test's end.
function holder(t, state, { kind = 'suite', owner = 'w' } = {}) {
  const pid = sibling(t);
  const env = { DEVKIT_STATE_DIR: state };
  assert.deepEqual(tryTakeSlot({ owner, kind, clone: '/clone-w', pid, gates: 2, env }), { taken: true });
  return { pid, release: () => releaseSlots({ pid, env }) };
}

// A run still going when its test ends is stopped, so that a failed assertion leaves no process behind.
function stopAfter(t, child, done) {
  t.after(async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    child.kill('SIGTERM');
    const late = setTimeout(() => child.kill('SIGKILL'), 15_000);
    await done;
    clearTimeout(late);
  });
}

// `start`, stopped with the test.
function launch(t, root, args, options) {
  const running = start(root, args, options);
  stopAfter(t, running.child, running.done);
  return running;
}

// Any node command, with the shape `start` gives.
function spawned(t, argv, { cwd, env }) {
  const child = spawn(process.execPath, argv, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const seen = { stdout: '', stderr: '' };
  child.stdout.on('data', (chunk) => { seen.stdout += chunk; });
  child.stderr.on('data', (chunk) => { seen.stderr += chunk; });
  const done = new Promise((resolve) => { child.on('close', (code, signal) => resolve({ code, signal, ...seen })); });
  stopAfter(t, child, done);
  return { child, seen, done };
}
const callEnv = (state, env = {}) => ({ ...process.env, ...BLANK_ENV, TMPDIR: tmpFolder('devkit-b-'), DEVKIT_STATE_DIR: state, ...env });

// Waits until `check` holds; fails with the run's output when the run ends first or the time runs out.
async function seenBy(running, check, what) {
  const deadline = Date.now() + 20_000;
  let ended = false;
  running.done.then(() => { ended = true; });
  while (!check()) {
    if (ended || Date.now() > deadline) assert.fail(`${what} ${ended ? '(the run ended first)' : '(timed out)'}: ${running.seen.stdout}${running.seen.stderr}`);
    await pause(50);
  }
}

// The end of a run that has nothing, or nothing any more, to wait for.
async function endsSoon(running, what) {
  let timer;
  const late = new Promise((resolve) => { timer = setTimeout(resolve, 60_000, null); });
  const out = await Promise.race([running.done, late]);
  clearTimeout(timer);
  if (!out) assert.fail(`${what}: the run did not end: ${running.seen.stdout}${running.seen.stderr}`);
  return out;
}

// The run waits with exactly `line`, printed once, and starts no file while the slot is held.
async function waitsOn(running, line, what) {
  await seenBy(running, () => running.seen.stderr.includes(`${line}\n`), `${what}: the wait line ${line}`);
  await pause(500);
  assert.deepEqual(slotLines(running.seen), [line], `${what}: one wait line`);
  assert.deepEqual(startLines(running.seen), [], `${what}: a file started while the slot was held`);
}

async function stops(running, signal, code, what) {
  running.child.kill(signal);
  const out = await endsSoon(running, what);
  assert.equal(out.code, code, `${what}: ${either(out)}`);
  return out;
}

// A probe that copies the ledger at PROBE_LEDGER, as it is while the file runs, to PROBE_SEEN.
const recording = probe({
  name: 'suite-lock-in-runner probe records the ledger',
  body: "writeFileSync(process.env.PROBE_SEEN, existsSync(process.env.PROBE_LEDGER) ? readFileSync(process.env.PROBE_LEDGER, 'utf8') : 'null');",
});

test('suite-lock-in-runner AC-1 S-1 a selective run started under a held whole-suite slot waits, names the holder and starts once the slot is free', async (t) => {
  const state = newState();
  const whole = holder(t, state);
  const running = launch(t, tree({ [A_FILE]: probe() }), [A_FILE], { state });
  await waitsOn(running, suiteWait('w'), 'under the whole suite of w');
  whole.release();
  const out = await endsSoon(running, 'after the release');
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(startLines(out), [A_FILE]);
  assert.deepEqual(slotLines(out), [suiteWait('w')]);
  assert.deepEqual(heldIn(ledgerIn(state)), held());
});

test('suite-lock-in-runner AC-1 S-2 every kind of selective run waits under a held whole suite, and under the train\'s with the train\'s line', async (t) => {
  const root = tree(eFiles());
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  for (const [args, owner, line, selected] of [
    [['--own-files'], 'w', suiteWait('w'), [`selected ${E_A} by ${E_MOD}`]],
    [['--own-files', '--direct'], 'w', suiteWait('w'), [`selected ${E_A} by ${E_MOD}`]],
    [[E_A], '@train', TRAIN_SUITE, []],
  ]) {
    const what = args.join(' ');
    const state = newState();
    const whole = holder(t, state, { owner });
    const running = launch(t, root, args, { state });
    await waitsOn(running, line, what);
    assert.deepEqual(selectedLines(running.seen), selected, what);
    await stops(running, 'SIGTERM', 143, what);
    assert.deepEqual(startLines(running.seen), [], what);
    assert.deepEqual(heldIn(ledgerIn(state)), held({ suite: whole.pid }), what);
  }
});

test('suite-lock-in-runner AC-2 S-3 a whole run waits for held gates naming them, and a selective run started meanwhile waits for it', async (t) => {
  const state = newState();
  const gates = ['g1', 'g2'].map((owner) => holder(t, state, { kind: 'gate', owner }).pid);
  const root = tree({ [A_FILE]: probe() });
  const whole = launch(t, root, [], { state });
  await waitsOn(whole, 'devkit-test: the whole suite waits for 2 test runs to end (g1, g2)', 'the whole run');
  assert.deepEqual(heldIn(ledgerIn(state)), held({ suiteWaiting: whole.child.pid, gates }));
  const one = launch(t, root, [A_FILE], { state });
  await waitsOn(one, suiteWait(basename(root)), 'the selective run behind the waiting whole suite');
  await stops(one, 'SIGTERM', 143, 'the selective run');
  await stops(whole, 'SIGTERM', 143, 'the whole run');
  assert.deepEqual(startLines(whole.seen), []);
  assert.deepEqual(heldIn(ledgerIn(state)), held({ gates }));
});

test('suite-lock-in-runner AC-3 S-4 a whole run waits for the gates as a change\'s, and as the train\'s on a train branch or with a train report folder', async (t) => {
  const detached = tree(eFiles());
  gitIn(detached, 'switch', '-q', '--detach');
  for (const { what, root, args, env, line, waits, selected } of [
    {
      what: 'git cannot tell the own files', root: tree(eFiles(), { git: false }), args: ['--own-files'], env: {},
      line: 'devkit-test: the whole suite waits for 1 test runs to end (g)', waits: 'suiteWaiting', selected: /^selected the whole suite: git cannot tell the own files: /,
    },
    {
      what: 'a train branch', root: tree(eFiles()), args: ['--own-files'], env: { GITHUB_HEAD_REF: 'train/7' },
      line: TRAIN_WAITS, waits: 'trainWaiting', selected: /^selected the whole suite: train\/7 is a train branch$/,
    },
    {
      what: 'a train report folder on a detached HEAD', root: detached, args: [], env: { DEVKIT_TRAIN_REPORT_DIR: tmpFolder('devkit-suite-report-') },
      line: TRAIN_WAITS, waits: 'trainWaiting', selected: null,
    },
  ]) {
    const state = newState();
    const gate = holder(t, state, { kind: 'gate', owner: 'g' });
    const running = launch(t, root, args, { state, env });
    await waitsOn(running, line, what);
    if (selected) assert.match(selectedLines(running.seen).join('\n'), selected, what);
    assert.deepEqual(heldIn(ledgerIn(state)), held({ [waits]: running.child.pid, gates: [gate.pid] }), what);
    await stops(running, 'SIGTERM', 143, what);
    assert.deepEqual(startLines(running.seen), [], what);
    assert.deepEqual(heldIn(ledgerIn(state)), held({ gates: [gate.pid] }), what);
  }
});

test('suite-lock-in-runner AC-4 S-5 the runner inside a test-run command runs under its slot, and a whole run under a gate takes the whole-suite slot', async (t) => {
  const root = tree({ [A_FILE]: recording, 'openspec/changes/.keep': '' });
  for (const [outer, args] of [['gate', [A_FILE]], ['suite', []], ['suite', [A_FILE]], ['gate', []]]) {
    const whole = args.length === 0;
    const what = `${whole ? 'a whole run' : 'a named file'} under a typed ${outer}`;
    const state = newState();
    const seenFile = join(tmpFolder('devkit-suite-marks-'), 'seen.json');
    const call = spawned(t, [LOOP, 'test-run', '--kind', outer, '--', process.execPath, join('scripts', 'test-suite.mjs'), ...args],
      { cwd: root, env: callEnv(state, { PROBE_LEDGER: ledgerIn(state), PROBE_SEEN: seenFile }) });
    const out = await endsSoon(call, what);
    assert.equal(out.code, 0, `${what}: ${either(out)}`);
    assert.deepEqual(slotLines(out), [], what);
    const seen = heldIn(seenFile);
    if (whole && outer === 'gate') {
      assert.deepEqual(seen.gates, [], `${what}: the call's gate is gone`);
      assert.equal(typeof seen.suite, 'number', `${what}: the runner holds the whole-suite slot`);
      assert.notEqual(seen.suite, call.child.pid, `${what}: the slot is the runner's`);
    } else {
      assert.deepEqual(seen, held(outer === 'suite' ? { suite: call.child.pid } : { gates: [call.child.pid] }), `${what}: only the call's entry`);
    }
    assert.deepEqual(heldIn(ledgerIn(state)), held(), what);
  }
});

test('suite-lock-in-runner AC-4 S-6 a runner started by a test file runs under the outer run\'s slot', async (t) => {
  const inner = tree({ [A_FILE]: recording });
  // The named file first: the whole run takes the outer run's gate out of the ledger.
  const starting = probe({
    name: 'suite-lock-in-runner probe starts two runners',
    body: [
      `const { spawnSync } = await ${IMPORT}('node:child_process');`,
      `for (const [name, args] of [['named', [${JSON.stringify(A_FILE)}]], ['whole', []]]) {`,
      "  const r = spawnSync(process.execPath, [join(process.env.PROBE_INNER, 'scripts', 'test-suite.mjs'), ...args], {",
      "    cwd: process.env.PROBE_INNER, encoding: 'utf8', timeout: 60_000,",
      "    env: { ...process.env, DEVKIT_STATE_DIR: process.env.PROBE_STATE, PROBE_SEEN: join(process.env.PROBE_OUT, `${name}.seen`) },",
      '  });',
      "  writeFileSync(join(process.env.PROBE_OUT, `${name}.json`), JSON.stringify({ pid: r.pid, status: r.status, stdout: r.stdout, stderr: r.stderr }));",
      '}',
    ].join('\n'),
  });
  const state = newState();
  const marks = tmpFolder('devkit-suite-marks-');
  const running = launch(t, tree({ [A_FILE]: starting }), [A_FILE], {
    state, env: { PROBE_INNER: inner, PROBE_STATE: state, PROBE_OUT: marks, PROBE_LEDGER: ledgerIn(state) },
  });
  const out = await endsSoon(running, 'the outer run');
  assert.equal(out.code, 0, either(out));
  for (const name of ['named', 'whole']) {
    const ran = JSON.parse(readFileSync(join(marks, `${name}.json`), 'utf8'));
    assert.equal(ran.status, 0, `${name}: ${either(ran)}`);
    assert.deepEqual(slotLines(ran), [], name);
    const expected = name === 'named' ? held({ gates: [running.child.pid] }) : held({ suite: ran.pid });
    assert.deepEqual(heldIn(join(marks, `${name}.seen`)), expected, name);
  }
  assert.deepEqual(heldIn(ledgerIn(state)), held());
});

test('suite-lock-in-runner AC-5 S-7 a run that gets SIGINT, SIGTERM or SIGHUP waiting or running leaves no entry of its own and keeps the others', async (t) => {
  const one = tree({ [A_FILE]: probe() });
  for (const [signal, code] of [['SIGINT', 130], ['SIGHUP', 129]]) {
    const what = `${signal} while waiting`;
    const state = newState();
    const whole = holder(t, state);
    const running = launch(t, one, [A_FILE], { state });
    await waitsOn(running, suiteWait('w'), what);
    const out = await stops(running, signal, code, what);
    assert.deepEqual(startLines(out), [], what);
    assert.match(out.stdout, /^interrupted; still running: $/m, what);
    assert.deepEqual(heldIn(ledgerIn(state)), held({ suite: whole.pid }), what);
  }

  const waiter = tree({
    [A_FILE]: probe({
      name: 'suite-lock-in-runner probe waits to be stopped',
      body: "writeFileSync(process.env.PROBE_MARKER, 'here');\nawait new Promise((resolve) => setTimeout(resolve, 30000));",
    }),
  });
  for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) {
    for (const args of [[], [A_FILE]]) {
      const what = `${signal} while a ${args.length ? 'selective' : 'whole'} run runs`;
      const state = newState();
      const marker = join(tmpFolder('devkit-suite-marks-'), 'running');
      const running = launch(t, waiter, args, { state, env: { PROBE_MARKER: marker } });
      await seenBy(running, () => existsSync(marker), `${what}: the file to run`);
      const own = args.length ? { gates: [running.child.pid] } : { suite: running.child.pid };
      assert.deepEqual(heldIn(ledgerIn(state)), held(own), what);
      // Another process's entry, recorded while the run holds its slot: the train's wait.
      const train = sibling(t);
      assert.equal(tryTakeSlot({ owner: '@train', kind: 'suite', clone: '/clone-t', pid: train, gates: 2, env: { DEVKIT_STATE_DIR: state } }).taken, false, what);
      await stops(running, signal, code, what);
      assert.deepEqual(heldIn(ledgerIn(state)), held({ trainWaiting: train }), what);
    }
  }
});

test('suite-lock-in-runner AC-1 S-8 a run that starts no test file, or runs where no ledger module is, takes no slot', async (t) => {
  const state = newState();
  holder(t, state);
  const before = readFileSync(ledgerIn(state), 'utf8');
  const nothing = tree(eFiles());
  commitOnBranch(nothing, { 'docs/guide.md': '# guide\n' });
  for (const { what, root, args, code, selected, started } of [
    { what: 'no file selected', root: nothing, args: ['--own-files'], code: 0, selected: ['selected no test file: 1 own files, none maps to a test'], started: [] },
    { what: 'an unknown option', root: nothing, args: ['--no-such-option'], code: 2, selected: [], started: [] },
    { what: 'no deliver-check.mjs', root: tree({ [A_FILE]: probe() }, { link: false }), args: [], code: 0, selected: [], started: [A_FILE] },
  ]) {
    const out = await endsSoon(launch(t, root, args, { state }), what);
    assert.equal(out.code, code, `${what}: ${either(out)}`);
    assert.deepEqual(selectedLines(out), selected, what);
    assert.deepEqual(startLines(out), started, what);
    assert.deepEqual(slotLines(out), [], what);
    assert.equal(readFileSync(ledgerIn(state), 'utf8'), before, what);
  }
});

// A caller of the installed pack's kind: a process that writes its own ledger entry and starts the runner as its child, handing it
// nothing. It passes SIGTERM on to that child and ends with its code.
function installedCaller(t, root, kind, args, env) {
  const script = `
    const { spawn } = require('node:child_process');
    import(${JSON.stringify(LEDGER_MODULE)}).then(({ tryTakeSlot }) => {
      tryTakeSlot({ owner: 'caller', kind: ${JSON.stringify(kind)}, clone: '/c', pid: process.pid, gates: 2 });
      const child = spawn(process.execPath, ${JSON.stringify([join(root, 'scripts', 'test-suite.mjs'), ...args])}, { stdio: 'inherit' });
      process.on('SIGTERM', () => child.kill('SIGTERM'));
      child.on('close', (code) => process.exit(code ?? 1));
    });
  `;
  return spawned(t, ['-e', script], { cwd: root, env });
}

test('suite-lock-in-runner AC-4 S-9 a runner whose parent process holds a slot and hands it nothing runs under that slot', async (t) => {
  const root = tree({ [A_FILE]: recording });
  for (const [kind, args] of [['gate', [A_FILE]], ['suite', [A_FILE]], ['gate', []]]) {
    const whole = args.length === 0;
    const what = `${whole ? 'a whole run' : 'a named file'} under its parent's ${kind}`;
    const state = newState();
    const seenFile = join(tmpFolder('devkit-suite-marks-'), 'seen.json');
    const parent = installedCaller(t, root, kind, args, callEnv(state, { PROBE_LEDGER: ledgerIn(state), PROBE_SEEN: seenFile }));
    const out = await endsSoon(parent, what);
    assert.equal(out.code, 0, `${what}: ${either(out)}`);
    assert.deepEqual(slotLines(out), [], what);
    const seen = heldIn(seenFile);
    if (whole) {
      assert.deepEqual(seen.gates, [], `${what}: the parent's gate is gone`);
      assert.equal(typeof seen.suite, 'number', `${what}: the runner holds the whole-suite slot`);
      assert.notEqual(seen.suite, parent.child.pid, `${what}: the slot is the runner's`);
    } else {
      assert.deepEqual(seen, held(kind === 'suite' ? { suite: parent.child.pid } : { gates: [parent.child.pid] }), `${what}: only the parent's entry`);
    }
  }
  const state = newState();
  const other = holder(t, state);
  const running = launch(t, root, [A_FILE], { state });
  await waitsOn(running, suiteWait('w'), 'a sibling\'s slot is no caller\'s');
  await stops(running, 'SIGTERM', 143, 'the run beside a sibling');
  assert.deepEqual(heldIn(ledgerIn(state)), held({ suite: other.pid }));
});

test('suite-lock-in-runner AC-8 S-10 outside a run the train\'s runner waits for a typed whole suite and holds a typed gate back', async (t) => {
  const root = tree(eFiles(undefined, { 'openspec/changes/.keep': '' }));
  gitIn(root, 'switch', '-q', '-c', 'train/7');
  const state = newState();
  const whole = holder(t, state);
  const train = launch(t, root, ['--own-files'], { state });
  await waitsOn(train, suiteWait('w'), 'the train\'s runner');
  assert.deepEqual(selectedLines(train.seen), ['selected the whole suite: train/7 is a train branch']);
  assert.deepEqual(heldIn(ledgerIn(state)), held({ suite: whole.pid, trainWaiting: train.child.pid }));
  const gate = spawned(t, [LOOP, 'test-run', '--kind', 'gate', '--', 'true'], { cwd: root, env: callEnv(state) });
  await seenBy(gate, () => gate.seen.stderr.includes(`${TRAIN_SUITE}\n`), 'the typed gate: the train\'s line');
  await stops(gate, 'SIGTERM', 143, 'the typed gate');
  await stops(train, 'SIGTERM', 143, 'the train\'s runner');
  assert.deepEqual(heldIn(ledgerIn(state)), held({ suite: whole.pid }));
});

test('suite-lock-in-runner AC-5 S-11 a ledger that cannot be used ends the run before any file, and one that cannot be given back only warns', async (t) => {
  const root = tree({ [A_FILE]: probe({ name: 'suite-lock-in-runner probe locks the ledger', body: "if (process.env.PROBE_LOCK) writeFileSync(process.env.PROBE_LOCK, '');" }) });
  const notAFolder = join(newState(), 'file');
  writeFileSync(notAFolder, '');
  const locked = newState();
  writeFileSync(join(locked, 'test-slots.lock'), '');
  for (const [what, state, why] of [['a state folder that cannot be made', notAFolder, /./], ['a held ledger lock', locked, /the ledger lock .+ is held/]]) {
    const out = await endsSoon(launch(t, root, [A_FILE], { state }), what);
    assert.equal(out.code, 1, `${what}: ${either(out)}`);
    assert.equal(slotLines(out).length, 1, `${what}: ${out.stderr}`);
    assert.match(slotLines(out)[0], /^devkit-test: the test-slot ledger cannot be used: ./, what);
    assert.match(slotLines(out)[0], why, what);
    assert.deepEqual(startLines(out), [], what);
    assert.deepEqual(readdirSync(out.base), [], `${what}: the run root is left`);
  }
  const state = newState();
  const out = await endsSoon(launch(t, root, [A_FILE], { state, env: { PROBE_LOCK: join(state, 'test-slots.lock') } }), 'the give-back');
  assert.equal(out.code, 0, either(out));
  assert.equal(slotLines(out).length, 1, out.stderr);
  assert.match(slotLines(out)[0], /^devkit-test: the test slot could not be given back: ./);
  assert.match(out.stdout, /^suite: 1 files, 1 tests, 1 pass, 0 fail,/m);
});

test('suite-lock-in-runner AC-1 S-12 an --own-files selection, direct tier or not, takes a gate slot and starts beside a held gate', async (t) => {
  const root = tree(eFiles(undefined, { [E_A]: recording }));
  commitOnBranch(root, { [E_MOD]: 'export const m = 2;\n' });
  for (const args of [['--own-files'], ['--own-files', '--direct']]) {
    const what = args.join(' ');
    const state = newState();
    const gate = holder(t, state, { kind: 'gate', owner: 'g' });
    const seenFile = join(tmpFolder('devkit-suite-marks-'), 'seen.json');
    const running = launch(t, root, args, { state, env: { PROBE_LEDGER: ledgerIn(state), PROBE_SEEN: seenFile } });
    const out = await endsSoon(running, what);
    assert.equal(out.code, 0, `${what}: ${either(out)}`);
    assert.deepEqual(selectedLines(out), [`selected ${E_A} by ${E_MOD}`], what);
    assert.deepEqual(slotLines(out), [], what);
    assert.deepEqual(heldIn(seenFile), held({ gates: [gate.pid, running.child.pid] }), what);
    assert.deepEqual(heldIn(ledgerIn(state)), held({ gates: [gate.pid] }), what);
  }
});

test('suite-lock-in-runner AC-1 S-13 a direct start counts 2 gate slots: it starts beside one held gate and waits for one of two', async (t) => {
  const root = tree({ [A_FILE]: recording });
  const runBeside = (state, seenFile) => launch(t, root, [A_FILE], { state, env: { PROBE_LEDGER: ledgerIn(state), PROBE_SEEN: seenFile } });

  const one = newState();
  const single = holder(t, one, { kind: 'gate', owner: 'g1' });
  const seenBesideOne = join(tmpFolder('devkit-suite-marks-'), 'seen.json');
  const second = runBeside(one, seenBesideOne);
  const beside = await endsSoon(second, 'beside one gate');
  assert.equal(beside.code, 0, either(beside));
  assert.deepEqual(slotLines(beside), []);
  assert.deepEqual(heldIn(seenBesideOne), held({ gates: [single.pid, second.child.pid] }));

  const two = newState();
  const [first, other] = ['g1', 'g2'].map((owner) => holder(t, two, { kind: 'gate', owner }));
  const seenAfter = join(tmpFolder('devkit-suite-marks-'), 'seen.json');
  const third = runBeside(two, seenAfter);
  const line = 'devkit-test: waiting for a gate slot (2 of 2 in flight)';
  await waitsOn(third, line, 'beside two gates');
  assert.deepEqual(heldIn(ledgerIn(two)), held({ gates: [first.pid, other.pid] }));
  first.release();
  const out = await endsSoon(third, 'after one release');
  assert.equal(out.code, 0, either(out));
  assert.deepEqual(startLines(out), [A_FILE]);
  assert.deepEqual(slotLines(out), [line]);
  assert.deepEqual(heldIn(seenAfter), held({ gates: [other.pid, third.child.pid] }));
  assert.deepEqual(heldIn(ledgerIn(two)), held({ gates: [other.pid] }));
});
