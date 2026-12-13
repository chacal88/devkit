// node scripts/test-suite.mjs plugins/openspec/hooks/check-local-identity.test.mjs
// local-identity: `scripts/check.py` refuses a checkout whose local git config names an example address, so no commit takes a
// placeholder author. Run by `node scripts/test-suite.mjs`, in a process of its own.
// Invariant: a checkout whose local git config names an example address in user.name or user.email fails scripts/check.py with one line that removes the local identity; any other address, no local value, a root that is no repository and a .git that is none pass.
// Layer: scripts/check.py#check_local_identity, run as a process on a scratch repository made on real git. Suite: check-local-identity.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync, mkdirSync, statSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { git, GIT_ENV } from './test-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK_PY = join(HERE, '..', '..', '..', 'scripts', 'check.py');
const PREFIX = 'devkit-check-local-identity-';
const PASSED = /all checks passed/;

// The one problem line, naming the keys that hold an example address.
const line = (keys) => `git config --local: an example address in ${keys}; remove the local identity with: git config --local --unset-all user.name; git config --local --unset-all user.email`;

// A new scratch repository with the local identity given; a key not given is not set.
function repo({ name, email } = {}) {
  const root = tmpFolder(PREFIX);
  git(root, 'init', '-q', '-b', 'main');
  if (name !== undefined) git(root, 'config', 'user.name', name);
  if (email !== undefined) git(root, 'config', 'user.email', email);
  return root;
}

// The repository check run on `root`, with the machine's global and system configuration out of reach unless `env` says otherwise.
const check = (root, env = GIT_ENV) => spawnSync('python3', [CHECK_PY, '--root', root], { encoding: 'utf8', env });

const assertFails = (root, keys, label) => {
  const r = check(root);
  assert.equal(r.status, 1, `${label}: ${r.stdout}${r.stderr}`);
  assert.equal(r.stdout.trim(), line(keys), label);
};

const assertPasses = (root, label, env) => {
  const r = check(root, env);
  assert.equal(r.status, 0, `${label}: ${r.stdout}${r.stderr}`);
  assert.match(r.stdout, PASSED, label);
};

test('local-identity AC-3 an example address in user.email fails check.py with the one line that removes the local identity', (t) => {
  realGit(t);
  for (const email of ['proof@example.com', 'probe@example.invalid', 'a@mail.example.org', 'A@EXAMPLE.COM', 'a@example']) {
    assertFails(repo({ name: 'devkit test', email }), 'user.email', email);
  }
});

test('local-identity AC-3 an example address in user.name fails too, and both keys give one line naming both', (t) => {
  realGit(t);
  assertFails(repo({ name: 'x@example.com', email: 'dev@acme.test' }), 'user.name', 'the name alone');
  assertFails(repo({ name: 'Dev <dev@example.com>', email: 'dev@acme.test' }), 'user.name', 'an address in angle brackets');
  assertFails(repo({ name: 'proof@example.com', email: 'proof@example.com' }), 'user.name and user.email', 'both keys');
});

test('local-identity AC-3 a real-looking address, the fixtures\' address and near-miss domains pass', (t) => {
  realGit(t);
  for (const email of ['ana@acme.test', 'test@devkit.invalid', 'a@myexample.com', 'a@examples.com', 'a@example-mail.com']) {
    assertPasses(repo({ name: 'devkit test', email }), email);
  }
});

test('local-identity AC-3 no local identity passes, and a root that is no repository or whose .git is none is not read', (t) => {
  realGit(t);
  assertPasses(repo(), 'a repository with no local identity');
  assertPasses(tmpFolder(PREFIX), 'a root with no .git');
  const root = tmpFolder(PREFIX);
  mkdirSync(join(root, '.git'));
  writeFileSync(join(root, '.git', 'devkit-git-fake'), '');
  assertPasses(root, 'a .git that is no repository');
});

test('local-identity AC-3 a linked worktree, where .git is a file, is checked like the main checkout', (t) => {
  realGit(t);
  const main = repo({ name: 'devkit test', email: 'proof@example.com' });
  git(main, 'commit', '-q', '--allow-empty', '-m', 'init');
  const linked = join(tmpFolder(PREFIX), 'linked');
  git(main, 'worktree', 'add', '-q', '-b', 'linked', linked);
  assert.ok(statSync(join(linked, '.git')).isFile(), 'the linked root has a .git file');
  assertFails(linked, 'user.email', 'a linked worktree');
});

test('local-identity AC-3 an example address set only in the global config passes, since only the local identity is read', (t) => {
  realGit(t);
  const globalConfig = join(tmpFolder(PREFIX), 'gitconfig');
  writeFileSync(globalConfig, '[user]\n\tname = proof@example.com\n\temail = proof@example.com\n');
  assertPasses(repo(), 'a global example address', { ...GIT_ENV, GIT_CONFIG_GLOBAL: globalConfig });
});
