// Tests for merge-setup.mjs. Run by `node scripts/test-suite.mjs`, in a process of its own; alone:
// `node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { fileURLToPath } from 'node:url';
import { DEVKIT_REVIEWS_CHECK, WORKFLOW_PATH, RULESET_NAME, MERGE_METHODS, mergeSetup, requiredChecks } from './merge-setup.mjs';
import * as M from './merge-setup.mjs';
import { makeGh } from './deliver-check.mjs';
import { fakeGh, gitRepo, put, commitAll, git, shipRepo, check } from './test-fixtures.mjs';
import { noteRepo, ciProve, stepCommit, prJson, PR_BODY, conversation, head } from './deliver-check-fixtures.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..', '..');

test('constants: the check name, the workflow path, the ruleset name and the method fields (design D4)', () => {
  assert.equal(DEVKIT_REVIEWS_CHECK, 'devkit-reviews');
  assert.equal(WORKFLOW_PATH, '.github/workflows/devkit-reviews.yml');
  assert.equal(RULESET_NAME, 'devkit');
  assert.deepEqual(MERGE_METHODS, { squash: 'allow_squash_merge', merge: 'allow_merge_commit', rebase: 'allow_rebase_merge' });
});

// ---------------------------------------------------------------- the workflow files (design D5)

const files = {
  'this repository': join(repoRoot, WORKFLOW_PATH),
  'the setup template': join(repoRoot, 'plugins', 'openspec', 'skills', 'devkit', 'templates', 'devkit-reviews.yml'),
};
const read = (label) => {
  assert.ok(existsSync(files[label]), `${label}: ${files[label]} exists`);
  return readFileSync(files[label], 'utf8');
};

for (const label of Object.keys(files)) {
  test(`workflow (${label}): the job id is the check name, with no job name and no paths filter`, () => {
    const yml = read(label);
    const jobs = yml.slice(yml.indexOf('\njobs:'));
    assert.deepEqual([...jobs.matchAll(/^ {2}([\w-]+):\s*$/gm)].map((m) => m[1]), [DEVKIT_REVIEWS_CHECK], 'exactly one job, named by the constant');
    assert.doesNotMatch(yml, /^ {4}name:/m, 'a job name would replace the job id as the check name');
    assert.doesNotMatch(yml, /\bpaths(-ignore)?:/, 'a path filter makes a required check never report');
  });

  test(`workflow (${label}): pull_request only, never pull_request_target, read-only token`, () => {
    const yml = read(label);
    assert.match(yml, /^on:\n {2}pull_request:\s*$/m);
    assert.doesNotMatch(yml, /pull_request_target/);
    assert.doesNotMatch(yml, /^ {2}(push|schedule|workflow_dispatch):/m);
    assert.match(yml, /^permissions:\n {2}contents: read\s*$/m);
    assert.doesNotMatch(yml, /secrets\./);
  });

  test(`workflow (${label}): checks out the PR head with full history and runs Node 22`, () => {
    const yml = read(label);
    assert.match(yml, /uses: actions\/checkout@v4\n\s+with:\n\s+ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}\n\s+fetch-depth: 0/);
    assert.match(yml, /node-version: 22/);
  });
}

test('workflow (this repository): runs the checker from the checkout with --ci', () => {
  assert.match(read('this repository'), /^ {6}- run: node plugins\/openspec\/hooks\/deliver-check\.mjs --ci$/m);
});

test('workflow (the setup template): downloads the checker from chacal88/devkit/{{ref}} into $RUNNER_TEMP only and runs it from there', () => {
  const yml = read('the setup template');
  assert.match(yml, /https:\/\/raw\.githubusercontent\.com\/chacal88\/devkit\/\{\{ref\}\}\/plugins\/openspec\/hooks/);
  const targets = [...yml.matchAll(/curl [^\n]*-o "?([^"\s]+)"?/g)].map((m) => m[1]);
  assert.deepEqual(targets, ['$RUNNER_TEMP/guard.mjs', '$RUNNER_TEMP/deliver-check.mjs', '$RUNNER_TEMP/merge-setup.mjs'], 'deliver-check.mjs imports merge-setup.mjs; a file downloaded into the workspace would make every review stale');
  assert.match(yml, /^ {10}# .*\{\{tag\}\}/m, 'a comment names the tag the sha was resolved from');
  assert.match(yml, /^ {6}- run: node "\$RUNNER_TEMP\/deliver-check\.mjs" --ci$/m);
  assert.doesNotMatch(yml, /plugins\/openspec\/hooks\/deliver-check\.mjs --ci/, 'no copy of the repository path in the consumer template');
});

// ---------------------------------------------------------------- the preflight (design D4, AC-6, AC-8)

const POINTER = '; run the GitHub step of /devkit setup to configure it';
const K = {
  repo: 'api-GET-repos__owner___repo_',
  rules: (b = 'main') => `api-GET-repos__owner___repo__rules_branches_${b}`,
  classic: (b = 'main') => `api-GET-repos__owner___repo__branches_${b}_protection_required_status_checks`,
};
const ruleFor = (...contexts) => [{ type: 'pull_request', parameters: {} }, { type: 'required_status_checks', parameters: { required_status_checks: contexts.map((context) => ({ context })) } }];
const NOT_PROTECTED = { exit: 1, stderr: 'gh: Branch not protected (HTTP 404)\n' };

// A repo whose HEAD has (or lacks) the workflow, and a fake gh answering a fully prepared repository
// unless `over` replaces a piece. `over.repo` merges into the settings; `rules`/`classic` replace fixtures.
function prepared({ committed = true, uncommittedOnly = false, repo = {}, rules = ruleFor('check', DEVKIT_REVIEWS_CHECK), classic = NOT_PROTECTED, method = 'squash' } = {}) {
  const root = gitRepo({ files: committed ? { [WORKFLOW_PATH]: 'name: x\n' } : {} });
  if (uncommittedOnly) put(root, { [WORKFLOW_PATH]: 'name: x\n' });
  const gh = fakeGh();
  gh.set(K.repo, { stdout: { default_branch: 'main', allow_auto_merge: true, allow_squash_merge: true, allow_merge_commit: true, allow_rebase_merge: true, ...repo } });
  gh.set(K.rules(), typeof rules === 'object' && rules !== null && 'exit' in rules ? rules : { stdout: rules });
  gh.set(K.classic(), 'exit' in classic ? classic : { stdout: classic });
  return { root, gh, run: () => mergeSetup(makeGh(root, gh.env), root, method) };
}

test('mergeSetup: all four facts met is ok, with the default branch and the exact gh calls (AC-6)', () => {
  const t = prepared();
  assert.deepEqual(t.run(), { ok: true, missing: [], defaultBranch: 'main' });
  assert.deepEqual(t.gh.calls(), [
    ['api', 'repos/{owner}/{repo}'],
    ['api', 'repos/{owner}/{repo}/rules/branches/main'],
    ['api', 'repos/{owner}/{repo}/branches/main/protection/required_status_checks'],
  ]);
});

test('mergeSetup: each fact missing alone is listed with its exact text and the /devkit setup pointer (AC-6)', () => {
  const cases = [
    [{ repo: { allow_auto_merge: false } }, 'auto-merge is not allowed (allow_auto_merge)'],
    [{ rules: [] }, 'no active rule requires the devkit-reviews check on main'],
    [{ rules: ruleFor('check') }, 'no active rule requires the devkit-reviews check on main'],
    [{ committed: false }, '.github/workflows/devkit-reviews.yml is not committed'],
    [{ committed: false, uncommittedOnly: true }, '.github/workflows/devkit-reviews.yml is not committed'],
  ];
  for (const [over, text] of cases) {
    const r = prepared(over).run();
    assert.equal(r.ok, false, text);
    assert.deepEqual(r.missing, [text + POINTER], JSON.stringify(over));
  }
});

test('mergeSetup: the merge method must be allowed, per method (AC-8)', () => {
  for (const [method, field] of Object.entries(MERGE_METHODS)) {
    const r = prepared({ method, repo: { [field]: false } }).run();
    assert.deepEqual(r.missing, [`${method} merges are not allowed (${field})${POINTER}`], method);
  }
  // another method being off does not matter
  assert.equal(prepared({ method: 'rebase', repo: { allow_squash_merge: false } }).run().ok, true);
});

test('mergeSetup: several facts missing are all listed, in the table order', () => {
  const r = prepared({ committed: false, rules: [], repo: { allow_auto_merge: false, allow_squash_merge: false } }).run();
  assert.deepEqual(r.missing.map((m) => m.split(' ')[0]), ['auto-merge', 'squash', 'no', '.github/workflows/devkit-reviews.yml']);
});

test('mergeSetup: classic branch protection naming devkit-reviews counts, by contexts or by checks[].context', () => {
  assert.equal(prepared({ rules: [], classic: { contexts: ['check', DEVKIT_REVIEWS_CHECK] } }).run().ok, true);
  assert.equal(prepared({ rules: [], classic: { contexts: [], checks: [{ context: DEVKIT_REVIEWS_CHECK, app_id: 1 }] } }).run().ok, true);
  assert.equal(prepared({ rules: [], classic: { contexts: ['check'], checks: [{ context: 'check' }] } }).run().ok, false);
});

test('mergeSetup: classic protection answering 404 or 403 is "none", not an error', () => {
  for (const stderr of ['gh: Branch not protected (HTTP 404)\n', 'gh: Not Found (HTTP 404)\n', 'gh: Upgrade to GitHub Pro (HTTP 403)\n']) {
    const r = prepared({ rules: [], classic: { exit: 1, stderr } }).run();
    assert.deepEqual(r.missing, ['no active rule requires the devkit-reviews check on main' + POINTER], stderr);
    assert.equal(r.error, undefined, stderr);
  }
});

test('mergeSetup: any other gh error fails closed as "cannot read the repository settings" (design D4)', () => {
  const settings = prepared();
  settings.gh.set(K.repo, { exit: 1, stderr: 'gh: connection reset\nsecond line\n' });
  let r = settings.run();
  assert.equal(r.ok, false);
  assert.equal(r.error, 'cannot read the repository settings: gh: connection reset');
  assert.deepEqual(r.missing, [r.error + POINTER]);

  r = prepared({ rules: { exit: 1, stderr: 'gh: Server Error (HTTP 500)\n' } }).run();
  assert.equal(r.error, 'cannot read the repository settings: gh: Server Error (HTTP 500)');

  r = prepared({ classic: { exit: 1, stderr: 'gh: Server Error (HTTP 502)\n' } }).run();
  assert.match(r.error, /^cannot read the repository settings: gh: Server Error \(HTTP 502\)$/);

  r = prepared({ repo: { default_branch: undefined } }).run();
  assert.match(r.error, /^cannot read the repository settings: .*default branch/i);
});

test('mergeSetup: gh missing from PATH fails closed', () => {
  const t = prepared();
  const r = mergeSetup(makeGh(t.root, { ...process.env, PATH: '/nonexistent' }), t.root, 'squash');
  assert.equal(r.ok, false);
  assert.match(r.error, /^cannot read the repository settings: gh is not installed/);
});

// merge-setup-at-base: the workflow only on the local origin/main (H-5). Made with git, never by hand: the workflow is committed,
// refs/remotes/origin/main is moved there, then the workflow is removed and committed on the branch. No remote is configured.
const WF_LINE = `${WORKFLOW_PATH} is not committed${POINTER}`;
function onlyOnBase(over = {}) {
  const t = prepared(over);
  git(t.root, 'update-ref', 'refs/remotes/origin/main', git(t.root, 'rev-parse', 'HEAD'));
  git(t.root, 'rm', '-q', WORKFLOW_PATH);
  commitAll(t.root, 'drop the workflow');
  return t;
}

// Invariant: the workflow is the only missing fact and origin/main holds it, so the answer says atBase, with no extra gh call.
// Layer: mergeSetup, the preflight. Suite: merge-setup.test.mjs.
test('merge-setup-at-base T1: the workflow only on origin/main answers atBase, with the same three gh calls', () => {
  const t = onlyOnBase();
  assert.deepEqual(t.run(), { ok: false, missing: [WF_LINE], defaultBranch: 'main', atBase: true });
  assert.deepEqual(t.gh.calls(), [
    ['api', 'repos/{owner}/{repo}'],
    ['api', 'repos/{owner}/{repo}/rules/branches/main'],
    ['api', 'repos/{owner}/{repo}/branches/main/protection/required_status_checks'],
  ]);
});

// Invariant: a stop for a setting never turns into a base merge: with another fact missing there is no atBase.
// Layer: mergeSetup. Suite: merge-setup.test.mjs.
test('merge-setup-at-base T2: another fact missing beside the workflow gives no atBase', () => {
  for (const t of [onlyOnBase({ repo: { allow_auto_merge: false } }), prepared({ committed: false, repo: { allow_auto_merge: false } })]) {
    const r = t.run();
    assert.deepEqual(r.missing, ['auto-merge is not allowed (allow_auto_merge)' + POINTER, WF_LINE]);
    assert.equal('atBase' in r, false);
  }
});

// Invariant: with the workflow at HEAD, no other missing fact gives atBase.
// Layer: mergeSetup. Suite: merge-setup.test.mjs.
test('merge-setup-at-base T3: each of the three other facts missing alone, with the workflow at HEAD, gives no atBase', () => {
  for (const over of [{ repo: { allow_auto_merge: false } }, { repo: { allow_squash_merge: false } }, { rules: [] }]) {
    const t = prepared(over);
    git(t.root, 'update-ref', 'refs/remotes/origin/main', git(t.root, 'rev-parse', 'HEAD'));
    const r = t.run();
    assert.equal(r.ok, false, JSON.stringify(over));
    assert.equal('atBase' in r, false, JSON.stringify(over));
  }
});

// Invariant: with no local origin/main, or one without the file, the stop is today's: no atBase.
// Layer: mergeSetup. Suite: merge-setup.test.mjs.
test('merge-setup-at-base T4: no origin/main ref, or one without the workflow, gives no atBase', () => {
  const noRef = prepared({ committed: false });
  const withoutFile = prepared({ committed: false });
  git(withoutFile.root, 'update-ref', 'refs/remotes/origin/main', git(withoutFile.root, 'rev-parse', 'HEAD'));
  for (const t of [noRef, withoutFile]) {
    const r = t.run();
    assert.deepEqual(r.missing, [WF_LINE]);
    assert.equal(r.ok, false);
    assert.equal('atBase' in r, false);
  }
});

// Invariant: unreadable settings fail closed as today, whatever origin/main holds.
// Layer: mergeSetup. Suite: merge-setup.test.mjs.
test('merge-setup-at-base T5: unreadable settings with the workflow only on origin/main keep today\'s failure', () => {
  const t = onlyOnBase();
  t.gh.set(K.repo, { exit: 1, stderr: 'gh: connection reset\n' });
  const error = 'cannot read the repository settings: gh: connection reset';
  assert.deepEqual(t.run(), { ok: false, missing: [error + POINTER], error });
});

test('requiredChecks: the rule and classic contexts of a branch, unique; an error object when gh fails', () => {
  const t = prepared({ rules: ruleFor('check', 'x'), classic: { contexts: ['x', 'y'] } });
  assert.deepEqual(requiredChecks(makeGh(t.root, t.gh.env), 'main'), { contexts: ['check', 'x', 'y'] });
  const bad = prepared({ rules: { exit: 1, stderr: 'gh: boom\n' } });
  assert.deepEqual(requiredChecks(makeGh(bad.root, bad.gh.env), 'main'), { error: 'gh: boom' });
});

// The consumer workflow has only what it downloads: --ci (and guard.mjs ci) must run from exactly those files.
test('workflow (the setup template): deliver-check --ci and guard.mjs ci run from only the files the template downloads', () => {
  const yml = read('the setup template');
  const names = [...yml.matchAll(/curl [^\n]*-o "?([^"\s]+)"?/g)].map((m) => basename(m[1]));
  assert.ok(names.includes('deliver-check.mjs') && names.includes('guard.mjs') && names.includes('merge-setup.mjs'), names.join(', '));
  const dir = tmpFolder('devkit-downloaded-');
  for (const n of names) copyFileSync(join(here, n), join(dir, n));
  const root = gitRepo({ changes: { feat: { 'tasks.md': '- [x] 1.1 a\n' } } });
  const env = { ...process.env, DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' };
  for (const args of [[join(dir, 'deliver-check.mjs'), '--ci', '--json'], [join(dir, 'guard.mjs'), 'ci', '--json']]) {
    const r = spawnNodeSync('node', args, { cwd: root, encoding: 'utf8', env });
    assert.equal(r.status, 1, `${basename(args[0])}: ${r.stderr}`);
    const j = JSON.parse(r.stdout);
    assert.deepEqual([j.mode, j.change, j.pass], ['ci', 'feat', false], basename(args[0]));
    assert.doesNotMatch(r.stderr, /ERR_MODULE_NOT_FOUND|Cannot find module/);
  }
});

// The same download set, for a change with a release note: the checker reads the note and the delivery step's commit with no other file.
test('release-note AC-9 boundary: deliver-check --ci and guard.mjs ci run from the three downloaded files for a noted change', () => {
  const yml = read('the setup template');
  const names = [...yml.matchAll(/curl [^\n]*-o "?([^"\s]+)"?/g)].map((m) => basename(m[1]));
  const dir = tmpFolder('devkit-downloaded-');
  for (const n of names) copyFileSync(join(here, n), join(dir, n));
  const root = noteRepo();
  ciProve(root, 'feat');
  stepCommit(root);
  const env = { ...process.env, DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' };
  for (const args of [[join(dir, 'deliver-check.mjs'), '--ci', '--json'], [join(dir, 'guard.mjs'), 'ci', '--json']]) {
    const r = spawnNodeSync('node', args, { cwd: root, encoding: 'utf8', env });
    assert.doesNotMatch(r.stderr, /ERR_MODULE_NOT_FOUND|Cannot find module/, basename(args[0]));
    assert.equal(r.status, 0, `${basename(args[0])}: ${r.stdout}${r.stderr}`);
    const j = JSON.parse(r.stdout);
    assert.deepEqual([j.mode, j.change, j.pass], ['ci', 'feat', true], basename(args[0]));
  }
});

// Invariant: the base-merge answer needs no file beyond the three a consumer's CI downloads (AC-7). Layer: the consumer download boundary. Suite: merge-setup.test.mjs.
test('merge-setup-at-base T12 deliver-check.mjs gives update-branch for a workflow only the base holds, run from the three downloaded files (AC-1, AC-7)', () => {
  const dir = tmpFolder('devkit-downloaded-');
  for (const n of ['deliver-check.mjs', 'guard.mjs', 'merge-setup.mjs']) copyFileSync(join(here, n), join(dir, n));
  const t = shipRepo({ ship: 'merge' });
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(t.root, 'rm', '-q', WORKFLOW_PATH);
  commitAll(t.root, 'drop the workflow');
  t.gh.set('pr-view', { stdout: prJson({ headRefOid: head(t.root), body: PR_BODY }) });
  t.gh.set('pr-checks', { stdout: [check('build', 'pass')] });
  t.gh.set('api-graphql', { stdout: conversation({}) });
  const r = spawnNodeSync('node', [join(dir, 'deliver-check.mjs'), 'feat', '--json'], { cwd: t.root, encoding: 'utf8', env: { ...t.env, DEVKIT_HOST: 'cli', CLAUDE_CODE_ENTRYPOINT: '' } });
  assert.doesNotMatch(r.stderr, /ERR_MODULE_NOT_FOUND|Cannot find module/);
  const j = JSON.parse(r.stdout);
  assert.deepEqual([j.next.step, j.next.number], ['update-branch', 12], r.stdout);
});

test('guard.mjs ci with deliver-check.mjs but without merge-setup.mjs fails closed naming the missing files', () => {
  const dir = tmpFolder('devkit-partial-');
  for (const n of ['guard.mjs', 'deliver-check.mjs']) copyFileSync(join(here, n), join(dir, n));
  const root = gitRepo({ changes: { feat: { 'tasks.md': '- [x] 1.1 a\n' } } });
  const r = spawnNodeSync('node', [join(dir, 'guard.mjs'), 'ci'], { cwd: root, encoding: 'utf8', env: { ...process.env, DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' } });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /guard\.mjs ci needs deliver-check\.mjs and merge-setup\.mjs in the same folder/);
});

// ---------------------------------------------------------------- gh-version: the minimum gh and its reading (AC-1, AC-5)

test('gh-version 1: parseGhVersion reads only the first line', () => {
  assert.equal(M.parseGhVersion('gh version 2.46.0 (2024-03-18)\nhttps://github.com/cli/cli/releases/tag/v2.46.0\n'), '2.46.0');
  assert.equal(M.parseGhVersion('gh version 2.105.0 (2026-11-17)'), '2.105.0');
  assert.equal(M.parseGhVersion('gh version 2.46.0 (2024-03-18)\r\nhttps://x\r\n'), '2.46.0');
  assert.equal(M.parseGhVersion('gh version 2.50.0-rc.1 (x)'), '2.50.0');
});

test('gh-version 2: parseGhVersion gives null for odd input', () => {
  for (const text of ['', undefined, null, 'gh version DEV', 'gh version 2.46', 'hello\ngh version 2.46.0 (x)\n']) {
    assert.equal(M.parseGhVersion(text), null, String(text));
  }
});

test('gh-version 3: versionOlder compares numbers and the minimum is 2.50.0', () => {
  assert.equal(M.GH_MIN_VERSION, '2.50.0');
  assert.equal(M.versionOlder('2.46.0', '2.50.0'), true);
  assert.equal(M.versionOlder('2.50.0', '2.50.0'), false);
  assert.equal(M.versionOlder('2.105.0', '2.50.0'), false);
  assert.equal(M.versionOlder('2.9.9', '2.50.0'), true);
  assert.equal(M.versionOlder('3.0.0', '2.50.0'), false);
});

test('gh-version 4: ghVersion runs gh --version once and sorts the answer', () => {
  const run = (r) => {
    const calls = [];
    const gh = (args) => { calls.push(args); return { status: 0, stdout: '', stderr: '', missing: false, timedOut: false, overflowed: false, ...r }; };
    return { v: M.ghVersion(gh), calls };
  };
  let o = run({ stdout: 'gh version 2.46.0 (2024-03-18)\n' });
  assert.deepEqual(o.v, { installed: '2.46.0', missing: false, why: null });
  assert.deepEqual(o.calls, [['--version']]);
  o = run({ status: null, missing: true });
  assert.deepEqual(o.v, { installed: null, missing: true, why: 'gh is not installed or not on PATH' });
  assert.deepEqual(o.calls, [['--version']]);
  o = run({ status: 1, stderr: 'boom\n' });
  assert.deepEqual(o.v, { installed: null, missing: false, why: 'boom' });
  assert.deepEqual(o.calls, [['--version']]);
  o = run({ status: null, timedOut: true });
  assert.deepEqual(o.v, { installed: null, missing: false, why: 'gh timed out' });
  assert.deepEqual(o.calls, [['--version']]);
  o = run({ stdout: 'gh version DEV\nmore\n' });
  assert.deepEqual(o.v, { installed: null, missing: false, why: 'gh --version printed gh version DEV' });
  o = run({ stdout: '' });
  assert.equal(o.v.why, 'gh --version printed nothing');
  assert.deepEqual(o.calls, [['--version']]);
});

// ---------------------------------------------------------------- board-read-fits-pane-limit: the read-once scope
// Invariant: inside a scope a read-only call answered with exit 0 reaches `gh` once for the same arguments and input, from any
// directory when it is clone-wide and from one directory otherwise; any other call, and every call outside a scope, reaches it
// every time.
// Layer: merge-setup.mjs#makeGh's runner, withReadOnceGh, readOnlyGhCall, clonewideGhCall, readOnceOpen, on the fakeGh() of
// test-fixtures.mjs.
// Suite: merge-setup.

const READ_ROUTE = 'repos/{owner}/{repo}/rules/branches/main';
const READ_KEY = 'api-GET-repos__owner___repo__rules_branches_main';
const readWorld = (fixture = { stdout: [] }) => {
  const g = fakeGh();
  g.set(READ_KEY, fixture);
  return { g, root: gitRepo() };
};

// board-read-fits-pane-limit U1: AC-1 (unit), one scope, one read-only call twice.
test('board-read-fits-pane-limit U1: inside a scope a read-only call is made once', () => {
  const { g, root } = readWorld();
  const run = M.makeGh(root, g.env);
  const [a, b] = M.withReadOnceGh(() => [run(['api', READ_ROUTE]), run(['api', READ_ROUTE])]);
  assert.equal(g.calls().length, 1);
  assert.equal(a.status, 0);
  assert.deepEqual(a, b);
  assert.notEqual(a, b, 'each caller gets its own result object');
});

// board-read-fits-pane-limit U2: AC-1 (unit), each of the four variants of the key (the first uses a per-directory call: the route is
// clone-wide, U13).
test('board-read-fits-pane-limit U2: the key is the directory, the arguments and the input', () => {
  const { g, root } = readWorld();
  const other = gitRepo();
  g.set('api-GET-repos__owner___repo__rules_branches_dev', { stdout: [] });
  g.set('api-GET-repos__owner___repo_', { stdout: {} });
  g.set('pr-view', { stdout: { number: 12 } });
  const count = () => g.calls().length;
  const base = count();
  M.withReadOnceGh(() => {
    M.makeGh(root, g.env)(['pr', 'view', '--json', 'number']);
    M.makeGh(other, g.env)(['pr', 'view', '--json', 'number']);
  });
  assert.equal(count() - base, 2, 'two folders, same arguments: two calls');

  const b1 = count();
  M.withReadOnceGh(() => {
    const run = M.makeGh(root, g.env);
    run(['api', READ_ROUTE]);
    run(['api', 'repos/{owner}/{repo}/rules/branches/dev']);
  });
  assert.equal(count() - b1, 2, 'one runner, different arguments: two calls');

  const b2 = count();
  M.withReadOnceGh(() => {
    const run = M.makeGh(root, g.env);
    run(['api', READ_ROUTE], { input: 'a' });
    run(['api', READ_ROUTE], { input: 'b' });
  });
  assert.equal(count() - b2, 2, 'same arguments, different input: two calls');

  const b3 = count();
  M.withReadOnceGh(() => {
    const run = M.makeGh(root, g.env);
    run(['api', READ_ROUTE], { timeout: 5000 });
    run(['api', READ_ROUTE], { timeout: 9000 });
  });
  assert.equal(count() - b3, 1, 'a different timeout is the same call');
});

// board-read-fits-pane-limit U3: AC-1 and AC-5 (the allowlist), one entry per shape the allowlist names.
test('board-read-fits-pane-limit U3: readOnlyGhCall accepts each read shape', () => {
  const route = READ_ROUTE;
  const reads = [
    ['api', route],
    ['api', 'repos/{owner}/{repo}/pulls/1/files', '--paginate', '--jq', '.[].filename'],
    ['api', 'graphql', '-F', 'owner={owner}', '-f', 'query=query($owner: String!) { viewer { login } }'],
    ['api', 'graphql', '-f', 'query={ viewer { login } }'],
    ['pr', 'view', '--json', 'number'],
    ['pr', 'view', '12', '--json', 'number'],
    ['pr', 'list', '--state', 'all', '--json', 'number'],
    ['pr', 'checks', '12', '--required', '--json', 'name'],
  ];
  for (const args of reads) assert.equal(M.readOnlyGhCall(args), true, JSON.stringify(args));
});

// board-read-fits-pane-limit U4: AC-5 (no write is remembered), one case per guard of the allowlist.
test('board-read-fits-pane-limit U4: readOnlyGhCall refuses every other shape, one case per guard', () => {
  const route = READ_ROUTE;
  const refused = [
    ['api', '-X', 'POST', route],
    ['api', '--method', 'GET', route],
    ['api', '-XPATCH', route],
    ['api', '--method=GET', route],
    ['api', route, '-f', 'a=b'],
    ['api', route, '-F', 'a=1'],
    ['api', route, '--field', 'a=b'],
    ['api', route, '--raw-field', 'a=b'],
    ['api', route, '--field=a=b'],
    ['api', route, '-fa=b'],
    ['api', route, '--input', 'body.json'],
    ['api', 'graphql', '-f', 'query=mutation { x }'],
    ['api', 'graphql', '-f', 'query=  mutation { x }'],
    ['api', 'graphql', '-F', 'owner=x'],
    ['api', 'graphql', '--input', 'q.json'],
    ['pr', 'checks', '12', '--watch'],
    ['pr', 'view', '--web'],
    ['pr', 'list', '-w'],
    ['pr', 'merge', '12'],
    ['pr', 'close', '12'],
    ['pr', 'edit', '12'],
    ['pr', 'create'],
    ['pr', 'comment', '12'],
    ['run', 'view', '1'],
    ['repo', 'view'],
    ['--version'],
    [],
  ];
  for (const args of refused) assert.equal(M.readOnlyGhCall(args), false, JSON.stringify(args));
});

// board-read-fits-pane-limit U5: AC-5, two variants each asserted: a write and a call with an option the key does not know.
test('board-read-fits-pane-limit U5: in a scope a write and an unlisted option are made each time', () => {
  const { g, root } = readWorld();
  g.set('pr-merge', { stdout: '' });
  const run = M.makeGh(root, g.env);
  M.withReadOnceGh(() => {
    run(['pr', 'merge', '12', '--squash']);
    run(['pr', 'merge', '12', '--squash']);
  });
  assert.equal(g.calls().length, 2, 'a write is made twice');
  M.withReadOnceGh(() => {
    run(['api', READ_ROUTE], { stdio: 'pipe' });
    run(['api', READ_ROUTE], { stdio: 'pipe' });
  });
  assert.equal(g.calls().length, 4, 'a call with an unlisted option is made twice');
});

// board-read-fits-pane-limit U5b: AC-5, a write shape that fails is not remembered either (a refusal is not an answer).
test('board-read-fits-pane-limit U5b: a write answered with exit 0 is not remembered, each write shape', () => {
  const { g, root } = readWorld();
  const run = M.makeGh(root, g.env);
  g.set('pr-edit', { stdout: '' });
  g.set('pr-close', { stdout: '' });
  g.set('api-POST-repos__owner___repo__rules_branches_main', { stdout: {} });
  const shapes = [
    ['pr', 'edit', '12', '--title', 'x'],
    ['pr', 'close', '12'],
    ['api', '-X', 'POST', READ_ROUTE],
  ];
  for (const args of shapes) {
    const before = g.calls().length;
    M.withReadOnceGh(() => { run(args); run(args); });
    assert.equal(g.calls().length - before, 2, JSON.stringify(args));
  }
});

// board-read-fits-pane-limit U6: AC-3 (fails), a failed read is not remembered and returns the same failure.
test('board-read-fits-pane-limit U6: a failed read is made again and returns the same failure', () => {
  const { g, root } = readWorld({ exit: 1, stderr: 'gh: boom\n' });
  const run = M.makeGh(root, g.env);
  const [a, b] = M.withReadOnceGh(() => [run(['api', READ_ROUTE]), run(['api', READ_ROUTE])]);
  assert.equal(g.calls().length, 2);
  assert.equal(a.status, 1);
  assert.equal(a.stderr, 'gh: boom\n');
  assert.equal(b.status, 1);
  assert.deepEqual(a, b);
});

// board-read-fits-pane-limit U7: AC-3 (times out), a read cut by its timeout is not remembered; the spawner stands in for gh and reports the timeout at once, so no clock is raced (merge-setup-timeout-test-load).
test('board-read-fits-pane-limit U7: a read cut by its timeout is made again', () => {
  const seen = [];
  const spawn = (cmd, args, opts) => { seen.push([cmd, args, opts.cwd, opts.timeout]); return { pid: 0, output: [null, '', ''], stdout: '', stderr: '', status: null, signal: 'SIGTERM', error: Object.assign(new Error('spawnSync gh ETIMEDOUT'), { code: 'ETIMEDOUT' }) }; };
  const run = M.makeGh(here, { ...process.env, PATH: '/nonexistent' }, 300, spawn);
  const [a, b] = M.withReadOnceGh(() => [run(['api', READ_ROUTE]), run(['api', READ_ROUTE])]);
  assert.deepEqual(seen, [['gh', ['api', READ_ROUTE], here, 300], ['gh', ['api', READ_ROUTE], here, 300]], 'both calls reach the spawner');
  assert.equal(a.timedOut, true);
  assert.equal(b.timedOut, true);
  assert.equal(a.status, null);
  assert.deepEqual(a, b);
});

// board-read-fits-pane-limit U8: AC-3, the same call later returns what gh returns then, and that answer is remembered.
test('board-read-fits-pane-limit U8: a failure, then an answer, then the answer from the memo', () => {
  const g = fakeGh();
  g.set(READ_KEY, { exit: 1 }, 1);
  g.set(READ_KEY, { stdout: [] }, 2);
  const run = M.makeGh(gitRepo(), g.env);
  const r = M.withReadOnceGh(() => [run(['api', READ_ROUTE]), run(['api', READ_ROUTE]), run(['api', READ_ROUTE])]);
  assert.deepEqual(r.map((x) => x.status), [1, 0, 0]);
  assert.equal(g.calls().length, 2);
});

// board-read-fits-pane-limit U9: AC-3, a failure does not touch the answers remembered for other calls.
test('board-read-fits-pane-limit U9: a failure does not touch another remembered read', () => {
  const { g, root } = readWorld();
  g.set('api-GET-repos__owner___repo__rules_branches_dev', { exit: 1, stderr: 'gh: nope\n' });
  const run = M.makeGh(root, g.env);
  const [first, , again] = M.withReadOnceGh(() => [
    run(['api', READ_ROUTE]),
    run(['api', 'repos/{owner}/{repo}/rules/branches/dev']),
    run(['api', READ_ROUTE]),
  ]);
  assert.equal(g.calls().length, 2, 'the first route reached gh once, the failing one once');
  assert.deepEqual(again, first);
});

// board-read-fits-pane-limit U10: AC-5 (unit), with no scope open every call is made.
test('board-read-fits-pane-limit U10: outside a scope every call is made', () => {
  const { g, root } = readWorld();
  const run = M.makeGh(root, g.env);
  assert.equal(M.readOnceOpen(), false);
  run(['api', READ_ROUTE]);
  run(['api', READ_ROUTE]);
  assert.equal(g.calls().length, 2);
});

// board-read-fits-pane-limit U11: AC-5 (the memo never outlives its run), each of five variants of the scope.
test('board-read-fits-pane-limit U11: the scope opens, nests, returns and closes', () => {
  const { g, root } = readWorld();
  const run = M.makeGh(root, g.env);
  assert.equal(M.withReadOnceGh(() => M.readOnceOpen()), true, 'open inside');
  assert.equal(M.readOnceOpen(), false, 'closed after');
  assert.equal(M.withReadOnceGh(() => 7), 7, 'returns what fn returns');

  M.withReadOnceGh(() => {
    run(['api', READ_ROUTE]);
    M.withReadOnceGh(() => { run(['api', READ_ROUTE]); });
    assert.equal(M.readOnceOpen(), true, 'the outer scope stays open after a nested one');
  });
  assert.equal(g.calls().length, 1, 'a nested scope shares the outer memo');

  const boom = new Error('x');
  assert.throws(() => M.withReadOnceGh(() => { throw boom; }), boom);
  assert.equal(M.readOnceOpen(), false, 'a throw closes the scope it opened');

  M.withReadOnceGh(() => { run(['api', READ_ROUTE]); });
  assert.equal(g.calls().length, 2, 'a call made in a closed scope is made again in a new one');
});

// board-read-fits-pane-limit U12: AC-1 (which reads are shared across directories), each case asserted: the four clone-wide classes, and
// the shapes that stay per directory, one case per guard.
test('board-read-fits-pane-limit U12: clonewideGhCall names the four clone-wide classes and nothing else', () => {
  const clonewide = [
    ['api', 'repos/{owner}/{repo}'],
    ['api', READ_ROUTE],
    ['api', 'repos/{owner}/{repo}/contents/openspec/trains/3.md?ref=abc'],
    ['pr', 'list', '--state', 'all', '--limit', '100', '--json', 'number'],
    ['pr', 'list', '--base', 'main', '--state', 'open', '--json', 'number'],
    ['pr', 'view', '12', '--json', 'state'],
    ['pr', 'checks', '12', '--required', '--json', 'name'],
  ];
  for (const args of clonewide) assert.equal(M.clonewideGhCall(args), true, JSON.stringify(args));
  const perDirectory = [
    ['pr', 'view', '--json', 'number'],
    ['pr', 'checks', '--json', 'name'],
    ['pr', 'view', 'feat', '--json', 'number'],
    ['pr', 'view', '--json', 'number', '12'],
    ['pr', 'list', '--head', 'feat', '--state', 'all'],
    ['pr', 'list', '-H', 'feat'],
    ['pr', 'list', '--head=feat'],
    ['pr', 'list', '-Hfeat'],
    ['pr', 'view', '12', '-R', 'o/r', '--json', 'number'],
    ['pr', 'list', '--repo', 'o/r'],
    ['pr', 'list', '--repo=o/r'],
    ['pr', 'checks', '12', '-Ro/r'],
    ['api', 'graphql', '-F', 'owner={owner}', '-F', 'name={repo}', '-f', 'query=query { viewer { login } }'],
    ['api', 'user'],
    ['api', 'repos/o/r'],
    ['api', 'repos/{owner}/{repo}x'],
    ['api', '-X', 'POST', 'repos/{owner}/{repo}/pulls'],
    ['pr', 'checks', '12', '--watch'],
    ['pr', 'merge', '12'],
    [],
  ];
  for (const args of perDirectory) assert.equal(M.clonewideGhCall(args), false, JSON.stringify(args));
});

// The same call from two checkouts of one clone (`root` and `other`) in one scope: the number of calls `gh` received.
const fromTwoFolders = (g, args) => {
  const root = gitRepo();
  const other = gitRepo();
  const before = g.calls().length;
  const [a, b] = M.withReadOnceGh(() => [M.makeGh(root, g.env)(args), M.makeGh(other, g.env)(args)]);
  return { added: g.calls().length - before, a, b };
};

// board-read-fits-pane-limit U13: AC-1 (clone-wide class: `gh api repos/{owner}/{repo}...`), one route from two directories.
test('board-read-fits-pane-limit U13: a repository route asked from two directories reaches gh once', () => {
  const { g } = readWorld();
  const r = fromTwoFolders(g, ['api', READ_ROUTE]);
  assert.equal(r.added, 1);
  assert.equal(r.a.status, 0);
  assert.deepEqual(r.a, r.b);
});

// board-read-fits-pane-limit U14: AC-1 (clone-wide class: `pr list` without `--head`), one list from two directories.
test('board-read-fits-pane-limit U14: a pull request list without --head asked from two directories reaches gh once', () => {
  const g = fakeGh();
  g.set('pr-list-state-all', { stdout: [] });
  const r = fromTwoFolders(g, ['pr', 'list', '--state', 'all', '--limit', '100', '--json', 'number']);
  assert.equal(r.added, 1);
  assert.deepEqual(r.a, r.b);
});

// board-read-fits-pane-limit U15: AC-1 (clone-wide class: `pr view <n>`), one numbered view from two directories.
test('board-read-fits-pane-limit U15: a numbered pull request view asked from two directories reaches gh once', () => {
  const g = fakeGh();
  g.set('pr-view', { stdout: { number: 12 } });
  const r = fromTwoFolders(g, ['pr', 'view', '12', '--json', 'number']);
  assert.equal(r.added, 1);
  assert.deepEqual(r.a, r.b);
});

// board-read-fits-pane-limit U16: AC-1 (clone-wide class: `pr checks <n>`), one numbered checks read from two directories.
test('board-read-fits-pane-limit U16: numbered pull request checks asked from two directories reach gh once', () => {
  const g = fakeGh();
  g.set('pr-checks', { stdout: [] });
  const r = fromTwoFolders(g, ['pr', 'checks', '12', '--required', '--json', 'name']);
  assert.equal(r.added, 1);
  assert.deepEqual(r.a, r.b);
});

// Asked twice from `root` in one scope, then once from `other`: the numbers of calls `gh` received after each step.
const perFolderCounts = (g, args) => {
  const root = gitRepo();
  const other = gitRepo();
  const before = g.calls().length;
  let afterRoot = 0;
  M.withReadOnceGh(() => {
    const fromRoot = M.makeGh(root, g.env);
    fromRoot(args);
    fromRoot(args);
    afterRoot = g.calls().length - before;
    M.makeGh(other, g.env)(args);
  });
  return { afterRoot, afterOther: g.calls().length - before };
};

// board-read-fits-pane-limit U17: AC-1 (branch-dependent: `pr view` with no number), each of two variants asserted: one folder, two folders.
test('board-read-fits-pane-limit U17: a pull request view with no number is asked once per directory', () => {
  const g = fakeGh();
  g.set('pr-view', { stdout: { number: 12 } });
  const c = perFolderCounts(g, ['pr', 'view', '--json', 'number']);
  assert.equal(c.afterRoot, 1, 'twice from one folder: one call');
  assert.equal(c.afterOther, 2, 'then from a second folder: a second call');
});

// board-read-fits-pane-limit U18: AC-1 (branch-dependent: `pr list --head`), each of two variants asserted: one folder, two folders.
test('board-read-fits-pane-limit U18: a pull request list by head is asked once per directory', () => {
  const g = fakeGh();
  g.set('pr-list-head-feat', { stdout: [] });
  const c = perFolderCounts(g, ['pr', 'list', '--head', 'feat', '--state', 'all', '--json', 'number']);
  assert.equal(c.afterRoot, 1, 'twice from one folder: one call');
  assert.equal(c.afterOther, 2, 'then from a second folder: a second call');
});

// board-read-fits-pane-limit U19: AC-1 (the two classes kept per directory), each of two variants asserted: a GraphQL query, a named repository.
test('board-read-fits-pane-limit U19: a GraphQL query and a call naming a repository are asked once per directory', () => {
  const g = fakeGh();
  g.set('api-graphql', { stdout: {} });
  const graphql = fromTwoFolders(g, ['api', 'graphql', '-F', 'owner={owner}', '-F', 'name={repo}', '-f', 'query=query { viewer { login } }']);
  assert.equal(graphql.added, 2, 'a GraphQL query from two folders: two calls');
  g.set('pr-view', { stdout: { number: 12 } });
  const named = fromTwoFolders(g, ['pr', 'view', '12', '-R', 'o/r', '--json', 'number']);
  assert.equal(named.added, 2, 'a call naming a repository from two folders: two calls');
});
