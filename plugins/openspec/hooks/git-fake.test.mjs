// node scripts/test-suite.mjs plugins/openspec/hooks/git-fake.test.mjs
// git-seam-tests (D-5, D-6, D-11): the in-memory git of scripts/git-fake.mjs, its switch and its child processes.
// Invariants: the fake answers every form of its table as real git does (F-1, a differential test that builds the same
// repository with the fake and with the real program and compares status, standard output and, where the form's text is
// settled, standard error), refuses every other form loudly and records the refusal so a caught refusal still fails the
// test (F-2 to F-10), and carries its repositories to child Node processes (P-1 to P-6, X-1 to X-4, W-1 to W-7).
// Layer: scripts/git-fake.mjs and scripts/git-fake-preload.mjs. Suite: this file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync, chmodSync, symlinkSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { createGitFake, suiteGitMode, GitSwitchError } from '../../../scripts/git-fake.mjs';

const BASE_ENV = {
  PATH: process.env.PATH, LANG: 'C', LC_ALL: 'C', HOME: process.env.HOME, TMPDIR: process.env.TMPDIR,
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_AUTHOR_NAME: 'A U Thor', GIT_AUTHOR_EMAIL: 'author@example.com', GIT_COMMITTER_NAME: 'C O Mitter', GIT_COMMITTER_EMAIL: 'committer@example.com',
};
const T0 = 1_700_000_000;

// A world: the same folders on the real program's side and on the fake's side. A call names `$name` placeholders
// (`$R` is the main folder) that each side replaces with its own path; what it prints is compared with the path put back.
function world() {
  const fake = createGitFake();
  const sides = {
    real: { base: realpathSync(tmpFolder('devkit-gitfake-real-')), extra: new Map() },
    fake: { base: realpathSync(tmpFolder('devkit-gitfake-fake-')), extra: new Map() },
  };
  let clock = 0;
  const names = new Set(['R']);
  const rootOf = (side, name) => (name === 'R' ? sides[side].base : sides[side].extra.get(name));
  const swap = (side, text) => {
    let out = String(text);
    for (const name of [...names].sort((a, b) => b.length - a.length)) out = out.split(`$${name}`).join(rootOf(side, name));
    return out;
  };
  const back = (side, text) => {
    let out = String(text);
    for (const name of [...names].sort((a, b) => rootOf(side, b).length - rootOf(side, a).length)) out = out.split(rootOf(side, name)).join(`$${name}`);
    return out;
  };
  const env = (extra) => ({
    ...BASE_ENV, GIT_AUTHOR_DATE: `${T0 + clock} +0000`, GIT_COMMITTER_DATE: `${T0 + clock} +0000`, ...extra,
  });
  const exec = (side, args, { cwd = '$R', input, extra } = {}) => {
    const realArgs = args.map((arg) => swap(side, arg));
    const options = { cwd: swap(side, cwd), env: env(extra), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] };
    if (input !== undefined) {
      options.input = input;
      options.stdio = ['pipe', 'pipe', 'pipe'];
    }
    const result = side === 'real' ? spawnSync('git', realArgs, options) : fake.runner.spawnSync(realArgs, options);
    return { status: result.status, stdout: back(side, result.stdout), stderr: back(side, result.stderr) };
  };
  const w = {
    fake,
    path: (side, text) => swap(side, text),
    // A folder both sides have, named by a placeholder (`$origin`).
    folder(name) {
      names.add(name);
      for (const side of ['real', 'fake']) sides[side].extra.set(name, realpathSync(tmpFolder(`devkit-gitfake-${side}-${name}-`)));
      return '$' + name;
    },
    tick(seconds = 60) {
      clock += seconds;
    },
    write(path, content, { mode } = {}) {
      for (const side of ['real', 'fake']) {
        const file = swap(side, path);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, content);
        if (mode) chmodSync(file, mode);
      }
    },
    remove(path) {
      for (const side of ['real', 'fake']) rmSync(swap(side, path), { recursive: true, force: true });
    },
    link(target, path) {
      for (const side of ['real', 'fake']) symlinkSync(target, swap(side, path));
    },
    read(side, path) {
      return readFileSync(swap(side, path), 'utf8');
    },
    // The same call on both sides: the status and the standard output must be equal, and the standard error too when `stderr: true`
    // (the text of git's advice moves between versions, so only the forms whose text is settled ask for it).
    git(args, options = {}) {
      const real = exec('real', args, options);
      const mine = exec('fake', args, options);
      const label = `git ${args.join(' ')}`;
      assert.equal(mine.status, real.status, `${label}: status\nreal stderr: ${real.stderr}\nfake stderr: ${mine.stderr}`);
      // `same` is applied to both standard outputs before they are compared: a form whose text moves between git versions
      // compares on what every version agrees on, and a case of its own pins the fake's choice.
      const same = options.same ?? ((text) => text);
      assert.equal(same(mine.stdout), same(real.stdout), `${label}: stdout`);
      if (options.stderr === true) assert.equal(mine.stderr, real.stderr, `${label}: stderr`);
      return real;
    },
    // A call whose answer is the fake's alone (its text is a refusal or has no real counterpart).
    fakeOnly(args, options = {}) {
      return exec('fake', args, options);
    },
    realOnly(args, options = {}) {
      return exec('real', args, options);
    },
  };
  return w;
}

const init = (w, { branch = 'main', dir = '$R' } = {}) => {
  w.git(['init', '-q', '-b', branch, dir]);
  return dir;
};

// ---------------------------------------------------------------- F-1 families: the repository, the index and the commit

test('git-seam-tests F-1 repository: init, config and remote answer as git does', () => {
  const w = world();
  w.folder('origin');
  w.git(['init', '-b', 'trunk', '$R'], { stderr: false });
  w.git(['-C', '$R', 'config', 'user.name', 'Some One']);
  w.git(['-C', '$R', 'config', 'user.name']);
  w.git(['-C', '$R', 'config', '--get', 'user.name']);
  w.git(['-C', '$R', 'config', 'user.nothing']);
  w.git(['-C', '$R', 'config', 'core.thing', 'a b']);
  w.git(['-C', '$R', 'config', 'core.thing']);
  w.git(['-C', '$R', 'remote', 'add', 'origin', '$origin']);
  w.git(['-C', '$R', 'remote', 'get-url', 'origin']);
  w.git(['-C', '$R', 'remote', 'add', 'origin', '$origin'], { stderr: true });
  w.git(['-C', '$R', 'remote', 'get-url', 'nowhere'], { stderr: true });
  w.git(['init', '-q', '--bare', '$origin']);
  w.git(['-C', '$origin', 'rev-parse', '--is-bare-repository'], { stderr: false });
  w.git(['init', '-q', '$R']);
  w.git(['-C', '$R', 'symbolic-ref', '--short', 'HEAD']);
});

test('git-seam-tests F-1 index: add, status, ls-files and commit answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'a\n');
  w.write('$R/sub/b.txt', 'b\n');
  w.write('$R/sub/deep/c.txt', 'c\n');
  w.write('$R/run.sh', '#!/bin/sh\n', { mode: 0o755 });
  w.write('$R/.gitignore', '*.log\nbuild/\n/top.txt\n');
  w.write('$R/x.log', 'x');
  w.write('$R/build/o.js', 'o');
  w.write('$R/top.txt', 't');
  w.write('$R/sub/top.txt', 't2');
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'status', '--porcelain', '-b']);
  w.git(['-C', '$R', 'status', '--porcelain', '-uall']);
  w.git(['-C', '$R', 'status', '--porcelain', '--untracked-files=no']);
  w.git(['-C', '$R', 'status', '--porcelain', '-z', '-uall']);
  w.git(['-C', '$R', 'ls-files', '--others', '--exclude-standard']);
  w.git(['-C', '$R', 'add', 'a.txt']);
  w.git(['-C', '$R', 'add', 'sub']);
  w.git(['-C', '$R', 'add', 'missing.txt'], { stderr: true });
  w.git(['-C', '$R', 'status', '--porcelain', '-b']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'ls-files', '-z', '--cached']);
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.git(['-C', '$R', 'rev-parse', 'HEAD']);
  w.git(['-C', '$R', 'status', '--porcelain', '-b']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'nothing']);
  w.git(['-C', '$R', 'commit', '-m', 'nothing']);
  w.tick();
  w.git(['-C', '$R', 'commit', '-q', '--allow-empty', '-m', 'two', '-m', 'second paragraph']);
  w.git(['-C', '$R', 'rev-parse', 'HEAD', 'HEAD^', 'HEAD~1', 'HEAD^{commit}', '@']);
  w.write('$R/a.txt', 'a changed\n');
  w.write('$R/new.txt', 'new\n');
  w.remove('$R/sub/b.txt');
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'add', 'new.txt']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.tick();
  w.git(['-C', '$R', 'commit', '-q', '-m', 'only a', '--', 'a.txt']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'add', '-A']);
  w.tick();
  w.git(['-C', '$R', 'commit', '-q', '-m', 'rest']);
  w.git(['-C', '$R', 'status', '--porcelain', '-b']);
  w.git(['-C', '$R', 'ls-files', '--others', '--exclude-standard']);
});

test('git-seam-tests F-1 index: commit output, renames and quoted names answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'one\ntwo\nthree\n');
  w.write('$R/keep.txt', 'k\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-m', 'first']);
  w.tick();
  w.write('$R/a.txt', 'one\nTWO\nthree\nfour\n');
  w.write('$R/new file.txt', 'n\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-m', 'second']);
  w.tick();
  w.write('$R/moved.txt', 'k\n');
  w.remove('$R/keep.txt');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'status', '--porcelain', '-z']);
  w.write('$R/café.txt', 'x');
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'status', '--porcelain', '-z']);
});

test('git-seam-tests F-1 refs: branch, switch, checkout, symbolic-ref, update-ref and rev-parse answer as git does', () => {
  const w = world();
  init(w);
  w.git(['-C', '$R', 'branch', '--show-current']);
  w.git(['-C', '$R', 'symbolic-ref', '--short', 'HEAD']);
  w.git(['-C', '$R', 'symbolic-ref', 'HEAD']);
  w.git(['-C', '$R', 'rev-parse', '--verify', '-q', 'HEAD']);
  w.write('$R/a.txt', 'a\n');
  w.git(['-C', '$R', 'add', 'a.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.tick();
  w.git(['-C', '$R', 'branch', 'feat']);
  w.git(['-C', '$R', 'branch', 'feat']);
  w.git(['-C', '$R', 'branch']);
  w.git(['-C', '$R', 'branch', '--list']);
  w.git(['-C', '$R', 'branch', '--list', 'fe*']);
  w.git(['-C', '$R', 'branch', '--show-current']);
  w.git(['-C', '$R', 'switch', '-q', 'feat']);
  w.git(['-C', '$R', 'branch', '--show-current']);
  w.write('$R/b.txt', 'b\n');
  w.git(['-C', '$R', 'add', 'b.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'on feat']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'rev-parse', '--abbrev-ref', 'HEAD']);
  w.git(['-C', '$R', 'rev-parse', 'feat', 'feat^', 'refs/heads/feat', 'heads/feat']);
  w.git(['-C', '$R', 'checkout', '-q', '-b', 'other']);
  w.git(['-C', '$R', 'checkout', '-q', 'main']);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'third', 'feat']);
  w.git(['-C', '$R', 'switch', '-q', '-C', 'third', 'main']);
  w.git(['-C', '$R', 'switch', '-q', '--detach', 'feat']);
  w.git(['-C', '$R', 'branch', '--show-current']);
  w.git(['-C', '$R', 'symbolic-ref', '-q', 'HEAD']);
  w.git(['-C', '$R', 'symbolic-ref', 'HEAD']);
  w.git(['-C', '$R', 'rev-parse', '--abbrev-ref', 'HEAD']);
  w.git(['-C', '$R', 'branch']);
  w.git(['-C', '$R', 'checkout', '-q', 'main']);
  w.git(['-C', '$R', 'switch', '-q', 'nonexistent'], { stderr: true });
  w.git(['-C', '$R', 'checkout', '-q', 'nonexistent'], { stderr: true });
  w.git(['-C', '$R', 'branch', '-d', 'other']);
  w.git(['-C', '$R', 'branch', '-d', 'feat']);
  w.git(['-C', '$R', 'branch', '-D', 'feat']);
  w.git(['-C', '$R', 'branch', '-D', 'feat']);
  w.git(['-C', '$R', 'branch', '-D', 'main']);
  w.git(['-C', '$R', 'update-ref', 'refs/heads/made', 'HEAD']);
  w.git(['-C', '$R', 'rev-parse', '--verify', 'refs/heads/made^{commit}']);
  w.git(['-C', '$R', 'update-ref', '-d', 'refs/heads/made']);
  w.git(['-C', '$R', 'rev-parse', '--verify', '-q', 'refs/heads/made']);
  w.git(['-C', '$R', 'rev-parse', '--verify', 'refs/heads/made'], { stderr: true });
  w.git(['-C', '$R', 'rev-parse', 'no-such-ref'], { stderr: false });
  w.git(['-C', '$R', 'rev-parse', '--verify', 'HEAD^{commit}']);
});

test('git-seam-tests F-1 refs: rev-parse path forms answer as git does at the top and in a subfolder', () => {
  const w = world();
  init(w);
  w.write('$R/sub/deep/a.txt', 'a\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  for (const cwd of ['$R', '$R/sub', '$R/sub/deep']) {
    w.git(['rev-parse', '--show-toplevel'], { cwd });
    w.git(['rev-parse', '--git-dir'], { cwd });
    w.git(['rev-parse', '--git-common-dir'], { cwd });
    w.git(['rev-parse', '--absolute-git-dir'], { cwd });
    w.git(['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd });
    w.git(['rev-parse', '--path-format=absolute', '--git-dir'], { cwd });
    w.git(['rev-parse', '--path-format=absolute', '--show-toplevel'], { cwd });
  }
  w.git(['init', '-q', '--bare', '$R/_bare.git']);
  w.git(['rev-parse', '--show-toplevel'], { cwd: '$R/_bare.git', stderr: false });
  w.git(['rev-parse', '--git-dir'], { cwd: '$R/_bare.git', stderr: false });
});

// ---------------------------------------------------------------- F-1 families: history reads

function history(w) {
  init(w);
  w.write('$R/a.txt', 'one\n');
  w.write('$R/sub/b.txt', 'bee\n');
  w.write('$R/lib/c.js', 'const c = 1;\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'first commit', '-m', 'body line']);
  w.tick();
  w.write('$R/a.txt', 'one\ntwo\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'second', '--', 'a.txt']);
  w.tick();
  w.git(['-C', '$R', 'branch', 'side']);
  w.write('$R/sub/b.txt', 'bee\nbaz\n');
  w.write('$R/new.txt', 'n\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'third']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'side']);
  w.write('$R/side.txt', 's\n');
  w.git(['-C', '$R', 'add', 'side.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'on side']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
}

test('git-seam-tests F-1 reads: rev-list, merge-base and log answer as git does', () => {
  const w = world();
  history(w);
  for (const args of [
    ['rev-list', 'HEAD'], ['rev-list', '--count', 'HEAD'], ['rev-list', '--reverse', 'HEAD'], ['rev-list', 'side..main'], ['rev-list', 'main..side'],
    ['rev-list', 'main...side'], ['rev-list', 'main', '^side'], ['rev-list', '--first-parent', 'main'], ['rev-list', '--count', 'side..main'],
    ['rev-list', 'main', 'side'],
    ['log', '--format=%H %h %P', 'HEAD'], ['log', '--format=%s', '-n', '2'], ['log', '--format=%s', '-1'], ['log', '--format=%s', '--first-parent', 'side'],
    ['log', '--format=%B%x00', 'HEAD'], ['log', '--format=%H%x1e%s%x00', 'main', 'side'], ['log', '--format=%h|%s', '--max-count=2', 'main'],
    ['merge-base', '--is-ancestor', 'side', 'main'], ['merge-base', '--is-ancestor', 'main~1', 'main'], ['merge-base', '--is-ancestor', 'main', 'main~1'],
    ['rev-list', 'nope'], ['log', '--format=%s', 'nope'],
  ]) w.git(['-C', '$R', ...args], { stderr: false });
  w.git(['-C', '$R', 'rev-list', 'HEAD']);
  w.git(['-C', '$R', 'log', '--format=%s', 'HEAD']);
});

test('git-seam-tests F-1 reads: show, cat-file, ls-tree, diff and diff-tree answer as git does', () => {
  const w = world();
  history(w);
  const main = w.git(['-C', '$R', 'rev-parse', 'main']).stdout.trim();
  for (const args of [
    ['show', 'main:a.txt'], ['show', 'main~2:sub/b.txt'], ['show', 'main:missing.txt'], ['show', `${main}:lib/c.js`], ['show', 'HEAD:sub'],
    ['cat-file', '-e', 'main'], ['cat-file', '-e', 'main:a.txt'], ['cat-file', '-e', '0123456789012345678901234567890123456789'],
    ['cat-file', '-t', 'main'], ['cat-file', '-t', 'main:a.txt'], ['cat-file', '-t', 'main^{tree}'], ['cat-file', '-p', 'main'], ['cat-file', '-p', 'main:a.txt'], ['cat-file', '-p', 'main^{tree}'],
    ['ls-tree', 'main'], ['ls-tree', '-r', 'main'], ['ls-tree', '-r', '--name-only', 'main'], ['ls-tree', '-z', 'main~1'], ['ls-tree', 'main', 'sub'], ['ls-tree', 'main', 'sub/'],
    ['diff', '--name-only', 'main~2', 'main'], ['diff', '--name-only', 'main~2..main'], ['diff', '--name-only', 'main...side'], ['diff', '--name-only', 'main..side'],
    ['diff', '--name-only', '-z', 'main~2', 'main'], ['diff', '--name-only', 'main~2', 'main', '--', 'sub'], ['diff', '--name-only', '--no-renames', 'main~2', 'main'],
    ['diff', '--name-only'], ['diff', '--name-only', '--cached'], ['diff', '--cached', '--name-only', 'main~1'],
    ['diff-tree', '--name-only', '-r', 'main'], ['diff-tree', '--name-only', '-r', '--no-commit-id', 'main'], ['diff-tree', '--no-commit-id', '--name-only', 'main'],
    ['diff-tree', '--name-only', '-r', 'main~2', 'main'], ['diff-tree', '-r', '--name-only', '--no-renames', '--no-commit-id', 'side'], ['diff-tree', '--root', '--no-commit-id', '--name-only', '-r', 'main~2'],
    ['diff-tree', '--no-commit-id', '--name-only', '-r', 'main~2'], ['diff-tree', '-r', '--name-only', '-z', 'main'], ['diff-tree', '--name-only', 'main~2', 'main'],
  ]) w.git(['-C', '$R', ...args], { stderr: false });
  w.write('$R/a.txt', 'dirty\n');
  w.write('$R/untracked.txt', 'u\n');
  w.git(['-C', '$R', 'diff', '--name-only']);
  w.git(['-C', '$R', 'add', 'a.txt']);
  w.git(['-C', '$R', 'diff', '--name-only']);
  w.git(['-C', '$R', 'diff', '--cached', '--name-only']);
  w.git(['-C', '$R', 'diff', '--name-only', '--cached']);
});

test('git-seam-tests F-1 reads: grep answers as git does for the working tree, the index and a revision', () => {
  const w = world();
  history(w);
  w.write('$R/bin.dat', 'abc\0def\n');
  w.git(['-C', '$R', 'add', 'bin.dat']);
  for (const args of [
    ['grep', 'two'], ['grep', '-l', 'o'], ['grep', '-q', 'two'], ['grep', '-q', 'absent'], ['grep', 'absent'], ['grep', '-F', 'const'], ['grep', '-l', '-z', 'e'],
    ['grep', '-I', 'abc'], ['grep', 'abc'], ['grep', '-e', 'one', '-e', 'baz'], ['grep', '-l', 'bee', '--', 'sub'], ['grep', '-F', '-e', 'a.', 'main'], ['grep', 'bee', 'main~1'],
    ['grep', '-l', 'bee', 'main'], ['grep', '-z', 'bee', 'main'], ['grep', 'b\\(e\\+\\)', 'main'], ['grep', 'a\\|c', 'main', '--', 'lib'],
  ]) w.git(['-C', '$R', ...args], { stderr: false });
});

test('git-seam-tests F-1 reads: log, ls-files and status answer as git does with a pathspec relative to a subfolder', () => {
  const w = world();
  history(w);
  w.git(['ls-files'], { cwd: '$R/sub' });
  w.git(['ls-files', '--others', '--exclude-standard'], { cwd: '$R/sub' });
  w.write('$R/sub/u.txt', 'u');
  w.git(['status', '--porcelain'], { cwd: '$R/sub' });
  w.git(['ls-files', '--others', '--exclude-standard'], { cwd: '$R/sub' });
  w.git(['add', 'u.txt'], { cwd: '$R/sub' });
  w.git(['status', '--porcelain'], { cwd: '$R/sub' });
});

// ---------------------------------------------------------------- F-1 families: remotes

function origin(w) {
  w.folder('origin');
  w.git(['init', '-q', '--bare', '-b', 'main', '$origin']);
  init(w);
  w.write('$R/a.txt', 'a\n');
  w.write('$R/sub/b.txt', 'b\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.git(['-C', '$R', 'remote', 'add', 'origin', '$origin']);
}

test('git-seam-tests F-1 remotes: push, ls-remote and fetch answer as git does between two repositories', () => {
  const w = world();
  origin(w);
  w.git(['-C', '$R', 'push', '-u', 'origin', 'main']);
  w.git(['-C', '$R', 'status', '--porcelain', '-b']);
  w.git(['-C', '$R', 'rev-parse', 'origin/main', 'refs/remotes/origin/main']);
  w.git(['-C', '$R', 'config', 'branch.main.remote']);
  w.git(['-C', '$R', 'config', 'branch.main.merge']);
  w.git(['-C', '$R', 'ls-remote', '--heads', 'origin']);
  w.git(['-C', '$R', 'ls-remote', '--heads', '$origin']);
  w.git(['-C', '$R', 'ls-remote', '--heads', 'origin', 'main']);
  w.git(['-C', '$R', 'ls-remote', '--heads', 'origin', 'nothing']);
  w.git(['-C', '$R', 'ls-remote', '--heads', '$R/nowhere'], { stderr: false });
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', '-c', 'feat']);
  w.write('$R/f.txt', 'f\n');
  w.git(['-C', '$R', 'add', 'f.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'feature']);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'feat']);
  w.git(['-C', '$R', 'push', 'origin', 'HEAD:refs/heads/other'], { stderr: true });
  w.git(['-C', '$R', 'push', '-q', 'origin', 'HEAD:renamed']);
  w.git(['-C', '$R', 'ls-remote', '--heads', 'origin']);
  w.git(['-C', '$R', 'rev-parse', '--verify', '-q', 'refs/remotes/origin/feat']);
  w.git(['-C', '$origin', 'rev-parse', 'feat', 'main']);
  w.git(['-C', '$origin', 'branch']);
  w.folder('clone');
  w.git(['init', '-q', '-b', 'main', '$clone']);
  w.git(['-C', '$clone', 'remote', 'add', 'origin', '$origin']);
  w.git(['-C', '$clone', 'fetch', 'origin'], { stderr: true });
  w.git(['-C', '$clone', 'fetch', '-q', 'origin']);
  w.git(['-C', '$clone', 'rev-parse', 'origin/main', 'origin/feat']);
  w.git(['-C', '$clone', 'switch', '-q', 'feat']);
  w.git(['-C', '$clone', 'branch', '--show-current']);
  w.git(['-C', '$clone', 'config', 'branch.feat.remote']);
  w.git(['-C', '$clone', 'ls-files']);
  w.git(['-C', '$clone', 'status', '--porcelain', '-b']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/m.txt', 'm\n');
  w.git(['-C', '$R', 'add', 'm.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'main moves']);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main']);
  w.git(['-C', '$R', 'status', '--porcelain', '-b']);
  w.git(['-C', '$clone', 'fetch', 'origin', '--prune', '--quiet']);
  w.git(['-C', '$clone', 'rev-list', '--count', 'main..origin/main'], { stderr: false });
  w.git(['-C', '$clone', 'fetch', '-q', '--prune', 'origin']);
  w.git(['-C', '$clone', 'fetch', '-q', '--no-tags', '--no-write-fetch-head', 'origin', 'main']);
  w.git(['-C', '$clone', 'fetch', '-q', 'origin', '+refs/heads/main:refs/remotes/origin/pinned']);
  w.git(['-C', '$clone', 'rev-parse', 'origin/pinned']);
});

test('git-seam-tests F-1 remotes: push --force-with-lease=<ref>:<expected> answers as git does for a new branch, an expected value and a stale one', () => {
  const w = world();
  origin(w);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main']);
  w.git(['-C', '$R', 'branch', 'feat']);
  w.git(['-C', '$R', 'push', '-q', '--force-with-lease=refs/heads/feat:', 'origin', 'feat:refs/heads/feat']);
  w.git(['-C', '$R', 'ls-remote', 'origin']);
  w.git(['-C', '$R', 'ls-remote', 'origin', 'refs/heads/feat']);
  w.git(['-C', '$R', 'ls-remote', 'origin', 'refs/heads/none']);
  w.git(['-C', '$R', 'ls-remote', '--heads', 'origin']);
  w.git(['-C', '$R', 'push', '-q', '--force-with-lease=refs/heads/feat:', 'origin', 'feat:refs/heads/feat'], { stderr: false });
  w.tick();
  w.write('$R/f.txt', 'f\n');
  w.git(['-C', '$R', 'switch', '-q', 'feat']);
  w.git(['-C', '$R', 'add', 'f.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'feat work']);
  const before = w.git(['-C', '$R', 'rev-parse', 'origin/feat']).stdout.trim();
  w.git(['-C', '$R', 'push', '-q', `--force-with-lease=refs/heads/feat:${before}`, 'origin', 'feat:refs/heads/feat']);
  w.git(['-C', '$R', 'ls-remote', '--heads', 'origin']);
  w.git(['-C', '$R', 'push', '-q', `--force-with-lease=refs/heads/feat:${before}`, 'origin', 'feat:refs/heads/feat'], { stderr: false });
});

test('git-seam-tests F-1 remotes: a rejected push, a forced lease and the checked out branch answer as git does', () => {
  const w = world();
  origin(w);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main']);
  w.folder('clone');
  w.git(['init', '-q', '-b', 'main', '$clone']);
  w.git(['-C', '$clone', 'remote', 'add', 'origin', '$origin']);
  w.git(['-C', '$clone', 'fetch', '-q', 'origin']);
  w.git(['-C', '$clone', 'switch', '-q', 'main']);
  w.tick();
  w.write('$clone/c.txt', 'c\n');
  w.git(['-C', '$clone', 'add', 'c.txt']);
  w.git(['-C', '$clone', 'commit', '-q', '-m', 'clone work']);
  w.git(['-C', '$clone', 'push', '-q', 'origin', 'main']);
  w.tick();
  w.write('$R/r.txt', 'r\n');
  w.git(['-C', '$R', 'add', 'r.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'other work']);
  w.git(['-C', '$R', 'push', 'origin', 'main'], { stderr: false });
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main'], { stderr: false });
  w.git(['-C', '$R', 'push', '-q', '--force-with-lease', 'origin', 'main'], { stderr: false });
  w.git(['-C', '$R', 'fetch', '-q', 'origin']);
  w.git(['-C', '$R', 'push', '-q', '--force-with-lease', 'origin', 'main'], { stderr: false });
  w.git(['-C', '$R', 'push', '-q', 'nowhere', 'main'], { stderr: false });
  w.git(['-C', '$clone', 'push', '-q', '$R', 'main'], { stderr: false });
  w.git(['-C', '$R', 'push', '-q', 'origin', 'nobranch'], { stderr: false });
  w.git(['-C', '$clone', 'push', '-q'], { stderr: false });
});

// ---------------------------------------------------------------- F-1 families: merge, cherry-pick, merge-tree

function diverged(w) {
  history(w);
  w.git(['-C', '$R', 'switch', '-q', 'main']);
}

test('git-seam-tests F-1 merge: fast-forward, true merge, already up to date and a refused fast-forward answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'a\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', '-c', 'ff']);
  w.write('$R/ff.txt', 'ff\n');
  w.git(['-C', '$R', 'add', 'ff.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'ff work']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.git(['-C', '$R', 'merge', '-q', '--ff-only', 'ff']);
  w.git(['-C', '$R', 'merge', '--ff-only', 'ff']);
  w.git(['-C', '$R', 'merge', '--no-ff', '--no-edit', 'ff']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'side', 'main~0']);
  w.write('$R/side.txt', 'side\n');
  w.git(['-C', '$R', 'add', 'side.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'side work']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/main.txt', 'main\n');
  w.git(['-C', '$R', 'add', 'main.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'main work']);
  w.tick();
  w.git(['-C', '$R', 'merge', '--ff-only', 'side']);
  w.git(['-C', '$R', 'merge', '-q', '--no-edit', 'side']);
  w.git(['-C', '$R', 'log', '--format=%H %P %s', '-n', '1']);
  w.git(['-C', '$R', 'cat-file', '-p', 'HEAD']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'merge', '--no-edit', 'side']);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'next']);
  w.git(['-C', '$R', 'merge', '--no-ff', '--no-edit', 'side']);
  w.git(['-C', '$R', 'merge', '-q', '--no-ff', '--no-edit', 'main']);
  w.git(['-C', '$R', 'log', '--format=%s', '-n', '1']);
  w.git(['-C', '$R', 'merge', '-q', '--no-edit', 'nope'], { stderr: false });
});

test('git-seam-tests F-1 merge: a merge of a remote-tracking branch and an unrelated history answer as git does', () => {
  const w = world();
  origin(w);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main']);
  w.folder('clone');
  w.git(['init', '-q', '-b', 'main', '$clone']);
  w.git(['-C', '$clone', 'remote', 'add', 'origin', '$origin']);
  w.git(['-C', '$clone', 'fetch', '-q', 'origin']);
  w.git(['-C', '$clone', 'switch', '-q', 'main']);
  w.tick();
  w.write('$R/r.txt', 'r\n');
  w.git(['-C', '$R', 'add', 'r.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'remote moves']);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main']);
  w.git(['-C', '$clone', 'fetch', '-q', 'origin']);
  w.tick();
  w.write('$clone/c.txt', 'c\n');
  w.git(['-C', '$clone', 'add', 'c.txt']);
  w.git(['-C', '$clone', 'commit', '-q', '-m', 'clone moves']);
  w.tick();
  w.git(['-C', '$clone', 'merge', '-q', '--no-ff', '--no-edit', 'origin/main']);
  w.git(['-C', '$clone', 'log', '--format=%s', '-n', '1']);
  w.git(['-C', '$clone', 'cat-file', '-p', 'HEAD']);
  w.folder('lone');
  w.git(['init', '-q', '-b', 'main', '$lone']);
  w.write('$lone/l.txt', 'l\n');
  w.git(['-C', '$lone', 'add', '-A']);
  w.git(['-C', '$lone', 'commit', '-q', '-m', 'lone']);
  w.git(['-C', '$clone', 'remote', 'add', 'lone', '$lone']);
  w.git(['-C', '$clone', 'fetch', '-q', 'lone']);
  w.git(['-C', '$clone', 'merge', '-q', '--no-edit', 'lone/main'], { stderr: false });
});

test('git-seam-tests F-1 merge: a local change in the way and an unrelated local change answer as git does', () => {
  const w = world();
  diverged(w);
  w.write('$R/side.txt', 'untracked in the way\n');
  w.git(['-C', '$R', 'merge', '-q', '--no-edit', 'side']);
  w.remove('$R/side.txt');
  w.write('$R/a.txt', 'dirty but untouched by the merge\n');
  w.git(['-C', '$R', 'merge', '-q', '--no-edit', 'side']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'status', '--porcelain']);
});

test('git-seam-tests F-1 merge: a fast-forward over a dirty file and a switch over a dirty file answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'one\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', '-c', 'topic']);
  w.write('$R/a.txt', 'topic\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'topic', '--', 'a.txt']);
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/a.txt', 'dirty\n');
  w.git(['-C', '$R', 'merge', '--ff-only', 'topic']);
  w.git(['-C', '$R', 'switch', 'topic']);
  w.git(['-C', '$R', 'switch', '-q', 'topic']);
  w.git(['-C', '$R', 'add', 'a.txt']);
  w.git(['-C', '$R', 'switch', '-q', 'topic']);
  w.write('$R/untracked.txt', 'u\n');
  w.git(['-C', '$R', 'status', '--porcelain']);
});

test('git-seam-tests F-1 merge: cherry-pick and merge-tree answer as git does when no path changed on both sides', () => {
  const w = world();
  diverged(w);
  const side = w.git(['-C', '$R', 'rev-parse', 'side']).stdout.trim();
  w.git(['-C', '$R', 'merge-tree', '--write-tree', 'main', 'side']);
  w.git(['-C', '$R', 'merge-tree', '--write-tree', '--name-only', 'main', 'side']);
  w.git(['-C', '$R', 'merge-tree', '--write-tree', '--name-only', '--no-messages', 'main', 'side']);
  w.git(['-C', '$R', 'cherry-pick', side]);
  w.git(['-C', '$R', 'log', '--format=%H %P %s', '-n', '1']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'status', '--porcelain']);
});

test('git-seam-tests F-1 merge: the reads of a merge commit (diff-tree -m, first-parent walks) answer as git does', () => {
  const w = world();
  diverged(w);
  w.git(['-C', '$R', 'merge', '-q', '--no-edit', 'side']);
  for (const args of [
    ['diff-tree', '--name-only', '-r', 'HEAD'], ['diff-tree', '--name-only', '-r', '-m', 'HEAD'], ['diff-tree', '--no-commit-id', '--name-only', '-r', '-m', 'HEAD'],
    ['diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD^1', 'HEAD'], ['diff-tree', '--name-only', 'HEAD^1', 'HEAD'], ['diff-tree', '--name-only', '-z', '-r', '-m', 'HEAD'],
    ['rev-list', '--first-parent', 'HEAD'], ['rev-list', '--first-parent', '--count', 'HEAD'], ['log', '--first-parent', '--format=%s', 'HEAD'], ['log', '--format=%h %P', 'HEAD'],
    ['rev-list', 'HEAD^2..HEAD'], ['rev-list', 'HEAD^1...HEAD^2'], ['merge-base', '--is-ancestor', 'HEAD^2', 'HEAD'], ['rev-parse', 'HEAD^2', 'HEAD^1^', 'HEAD~2'],
    ['show', 'HEAD^2:side.txt'], ['diff', '--name-only', 'HEAD^1', 'HEAD'], ['diff', '--name-only', 'HEAD^2...HEAD'],
  ]) w.git(['-C', '$R', ...args], { stderr: false });
});

test('git-seam-tests F-1 config: -c values are read as git reads them, for the identity and for get', () => {
  const w = world();
  init(w);
  const noIdentity = { GIT_AUTHOR_NAME: undefined, GIT_AUTHOR_EMAIL: undefined, GIT_COMMITTER_NAME: undefined, GIT_COMMITTER_EMAIL: undefined };
  w.git(['-c', 'user.name=Cfg Name', '-c', 'user.email=cfg@example.com', '-C', '$R', 'commit', '-q', '--allow-empty', '-m', 'by config'], { extra: noIdentity });
  w.git(['-C', '$R', 'cat-file', '-p', 'HEAD']);
  w.git(['-C', '$R', 'config', 'user.name', 'Repo Name']);
  w.git(['-C', '$R', 'config', 'user.email', 'repo@example.com']);
  w.tick();
  w.git(['-C', '$R', 'commit', '-q', '--allow-empty', '-m', 'by the repository config'], { extra: noIdentity });
  w.git(['-C', '$R', 'cat-file', '-p', 'HEAD']);
  w.git(['-c', 'user.name=Other', '-C', '$R', 'config', 'user.name']);
});

// The identity of a commit comes from the environment and from the config files git reads, in git's order: the system file
// (`GIT_CONFIG_SYSTEM`, or none with `GIT_CONFIG_NOSYSTEM`), then the global files (`GIT_CONFIG_GLOBAL` alone, or
// `$XDG_CONFIG_HOME/git/config` and `$HOME/.gitconfig`), then the repository's. A machine that holds its identity in a global
// file (the CI runner does) must give the fake the same author git gives.
const NO_IDENT_ENV = { GIT_AUTHOR_NAME: undefined, GIT_AUTHOR_EMAIL: undefined, GIT_COMMITTER_NAME: undefined, GIT_COMMITTER_EMAIL: undefined, EMAIL: undefined };
function identityFolder(files) {
  const dir = realpathSync(tmpFolder('devkit-gitfake-ident-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}
const commitAs = (w, extra, message) => {
  w.tick();
  const done = w.git(['-C', '$R', 'commit', '-q', '--allow-empty', '-m', message], { extra: { ...NO_IDENT_ENV, ...extra }, stderr: false });
  if (done.status === 0) w.git(['-C', '$R', 'cat-file', '-p', 'HEAD']);
  return done.status;
};

test('git-seam-tests F-1 identity: GIT_CONFIG_GLOBAL, $HOME/.gitconfig and the XDG file give the author git gives', () => {
  const w = world();
  init(w);
  const home = identityFolder({
    '.gitconfig': '[user]\n\temail = home@example.com\n# a comment\n[core]\n\teditor = true\n',
    'xdg/git/config': '[user]\n\tname = "Xdg Name"\n\temail = xdg@example.com ; trailing comment\n',
    'both/.gitconfig': '[User]\n\tName = Home Name\n\tEmail = home-both@example.com\n',
  });
  const none = { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
  assert.equal(commitAs(w, { ...none, GIT_CONFIG_GLOBAL: join(home, '.gitconfig'), GIT_AUTHOR_NAME: 'Env Name', GIT_COMMITTER_NAME: 'Env Name' }, 'one global file'), 0);
  assert.equal(commitAs(w, { ...none, GIT_CONFIG_GLOBAL: undefined, HOME: home, XDG_CONFIG_HOME: join(home, 'xdg') }, 'home beside xdg'), 0);
  assert.equal(commitAs(w, { ...none, GIT_CONFIG_GLOBAL: undefined, HOME: join(home, 'both'), XDG_CONFIG_HOME: undefined }, 'home alone, section and key names in capitals'), 0);
  assert.equal(commitAs(w, { ...none, GIT_CONFIG_GLOBAL: join(home, 'xdg/git/config'), HOME: home }, 'global file given, home ignored'), 0);
  w.git(['-C', '$R', 'config', 'user.email', 'repo@example.com']);
  assert.equal(commitAs(w, { ...none, GIT_CONFIG_GLOBAL: join(home, 'xdg/git/config') }, 'the repository beats the global file'), 0);
});

test('git-seam-tests F-1 identity: the system file, GIT_CONFIG_NOSYSTEM, author.* and committer.* keys and EMAIL answer as git does', () => {
  const w = world();
  init(w);
  const home = identityFolder({
    'system': '[user]\n\tname = Sys Name\n\temail = sys@example.com\n',
    'roles': '[user]\n\tname = User Name\n\temail = user@example.com\n[author]\n\tname = Author Name\n[committer]\n\temail = committer-cfg@example.com\n',
    'name-only': '[user]\n\tname = Only Name\n',
  });
  const none = { GIT_CONFIG_GLOBAL: '/dev/null' };
  assert.equal(commitAs(w, { ...none, GIT_CONFIG_SYSTEM: join(home, 'system') }, 'the system file'), 0);
  // With the system file left out, the email falls to EMAIL (the system file's `user.email` would have beaten it).
  assert.equal(commitAs(w, { GIT_CONFIG_GLOBAL: join(home, 'name-only'), GIT_CONFIG_SYSTEM: join(home, 'system'), EMAIL: 'mail@example.com' }, 'a system email beats EMAIL'), 0);
  assert.equal(commitAs(w, { GIT_CONFIG_GLOBAL: join(home, 'name-only'), GIT_CONFIG_SYSTEM: join(home, 'system'), GIT_CONFIG_NOSYSTEM: '1', EMAIL: 'mail@example.com' }, 'nosystem wins over a given system file'), 0);
  assert.equal(commitAs(w, { GIT_CONFIG_GLOBAL: join(home, 'roles'), GIT_CONFIG_SYSTEM: '/dev/null' }, 'author and committer keys beat user keys'), 0);
  assert.equal(commitAs(w, { GIT_CONFIG_GLOBAL: join(home, 'roles'), GIT_CONFIG_SYSTEM: '/dev/null', GIT_AUTHOR_NAME: 'Env Author' }, 'the environment beats author.name'), 0);
  assert.equal(commitAs(w, { GIT_CONFIG_GLOBAL: join(home, 'name-only'), GIT_CONFIG_SYSTEM: '/dev/null', EMAIL: 'mail@example.com' }, 'EMAIL fills a missing email'), 0);
  assert.equal(commitAs(w, { GIT_CONFIG_GLOBAL: join(home, 'roles'), GIT_CONFIG_SYSTEM: '/dev/null', EMAIL: 'mail@example.com' }, 'EMAIL loses to user.email'), 0);
  w.git(['-C', '$R', 'config', 'user.email']);
  w.git(['-C', '$R', 'config', 'author.name'], { extra: { GIT_CONFIG_GLOBAL: join(home, 'roles'), GIT_CONFIG_SYSTEM: '/dev/null' } });
});

test('git-seam-tests F-1 identity: a commit with no name or email anywhere fails as git fails or both give the same status', () => {
  const w = world();
  init(w);
  const home = identityFolder({ '.keep': '' });
  w.git(['-C', '$R', 'commit', '-q', '--allow-empty', '-m', 'no identity'], { extra: { ...NO_IDENT_ENV, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', HOME: home, XDG_CONFIG_HOME: undefined }, stderr: false });
});

// ---------------------------------------------------------------- F-1 families: worktrees

test('git-seam-tests F-1 worktree: add, list, remove and prune answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'a\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.git(['-C', '$R', 'worktree', 'list', '--porcelain']);
  w.git(['-C', '$R', 'worktree', 'add', '-q', '-b', 'wt1', '$R/_wt1']);
  w.git(['-C', '$R', 'worktree', 'add', '-q', '--detach', '$R/_wt2', 'main']);
  w.git(['-C', '$R', 'worktree', 'list', '--porcelain']);
  // The padding between the path column and the next moves between git versions (one space after the longest path in one
  // runner's git, two in this fake and in git 2.50), and no hook reads this form (they read `--porcelain`): the columns
  // compare with each run of spaces as one, and the fake's own padding is pinned in the case below.
  w.git(['-C', '$R', 'worktree', 'list'], { same: (text) => text.replace(/ +/g, ' ') });
  w.git(['-C', '$R/_wt1', 'branch', '--show-current']);
  w.git(['-C', '$R/_wt1', 'rev-parse', '--show-toplevel']);
  w.git(['-C', '$R/_wt1', 'rev-parse', '--git-dir']);
  w.git(['-C', '$R/_wt1', 'rev-parse', '--git-common-dir']);
  w.git(['-C', '$R/_wt1', 'rev-parse', '--path-format=absolute', '--git-common-dir']);
  w.git(['-C', '$R/_wt1', 'ls-files']);
  w.write('$R/_wt1/w.txt', 'w\n');
  w.git(['-C', '$R/_wt1', 'add', 'w.txt']);
  w.git(['-C', '$R/_wt1', 'commit', '-q', '-m', 'in worktree']);
  w.git(['-C', '$R', 'rev-parse', 'wt1']);
  w.git(['-C', '$R', 'branch']);
  w.git(['-C', '$R', 'switch', '-q', 'wt1'], { stderr: false });
  w.git(['-C', '$R', 'branch', '-D', 'wt1'], { stderr: false });
  w.git(['-C', '$R', 'worktree', 'add', '-q', '$R/_wt3', 'wt1'], { stderr: false });
  w.git(['-C', '$R', 'worktree', 'add', '-q', '-b', 'wt1', '$R/_wt3'], { stderr: false });
  w.git(['-C', '$R', 'worktree', 'remove', '$R/_wt1'], { stderr: false });
  w.git(['-C', '$R', 'worktree', 'remove', '$R/_wt2']);
  w.git(['-C', '$R', 'worktree', 'list', '--porcelain']);
  w.remove('$R/_wt1');
  w.git(['-C', '$R', 'worktree', 'list', '--porcelain']);
  w.git(['-C', '$R', 'worktree', 'prune']);
  w.git(['-C', '$R', 'worktree', 'list', '--porcelain']);
  w.git(['-C', '$R', 'branch', '-D', 'wt1']);
});

// ---------------------------------------------------------------- F-2 to F-10 and the process shape

// ---------------------------------------------------------------- F-1 forms the batch-1 conversions added (git-seam-tests task 3.2)

// A repository on `main` with two commits and a folder, as the forms below read it.
const twoCommits = (w) => {
  init(w);
  w.write('$R/a.txt', 'one\ntwo\nthree\n');
  w.write('$R/dir/b.txt', 'b\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'first']);
  w.tick();
  w.write('$R/a.txt', 'one\ntwo\nthree\nfour\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'second']);
  w.tick();
};

test('git-seam-tests F-1 repository: a folder with no repository, symbolic-ref of another name and the shallow and git-path reads answer as git does', () => {
  const w = world();
  w.folder('plain');
  w.git(['-C', '$plain', 'rev-parse', '--show-toplevel'], { stderr: true });
  w.git(['-C', '$plain', 'symbolic-ref', '--short', '-q', 'HEAD'], { stderr: true });
  w.git(['-C', '$plain', 'status', '--porcelain'], { stderr: true });
  twoCommits(w);
  w.git(['-C', '$R', 'symbolic-ref', '--short', '-q', 'refs/remotes/origin/HEAD']);
  w.git(['-C', '$R', 'symbolic-ref', 'refs/remotes/origin/HEAD'], { stderr: true });
  w.git(['-C', '$R', 'rev-parse', '--is-shallow-repository']);
  w.git(['-C', '$R', 'rev-parse', '--git-path', 'rebase-merge']);
  w.git(['-C', '$R', 'rev-parse', '--path-format=absolute', '--git-path', 'MERGE_HEAD']);
  w.git(['-C', '$R', 'worktree', 'add', '-q', '-b', 'wt', '$R/_wt']);
  w.git(['-C', '$R/_wt', 'rev-parse', '--git-path', 'rebase-merge']);
});

test('git-seam-tests F-1 refs: branch --all, branch -m and checkout -B answer as git does', () => {
  const w = world();
  w.folder('origin');
  twoCommits(w);
  w.git(['init', '-q', '--bare', '$origin']);
  w.git(['-C', '$R', 'remote', 'add', 'origin', '$origin']);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main']);
  w.git(['-C', '$R', 'fetch', '-q', 'origin']);
  w.git(['-C', '$R', 'branch', 'side']);
  // `fetch` writes `refs/remotes/origin/HEAD` from git 2.48 on (the fake does, as D-5 says), and an older git does not: these
  // two compare on the lines every version prints, and the case below pins that the fake lists the pointer.
  const withoutPointer = (text) => text.split('\n').filter((line) => !/\/HEAD -> /.test(line)).join('\n');
  w.git(['-C', '$R', 'branch', '--list', '--all'], { same: withoutPointer });
  w.git(['-C', '$R', 'branch', '-a'], { same: withoutPointer });
  w.git(['-C', '$R', 'branch', '-m', 'side', 'renamed']);
  w.git(['-C', '$R', 'branch', '--list']);
  w.git(['-C', '$R', 'branch', '-m', 'main', 'trunk']);
  w.git(['-C', '$R', 'branch', '--show-current']);
  w.git(['-C', '$R', 'branch', '-m', 'trunk', 'renamed'], { stderr: false });
  w.git(['-C', '$R', 'checkout', '-q', '-B', 'renamed']);
  w.git(['-C', '$R', 'checkout', '-q', '-B', 'fresh']);
  w.git(['-C', '$R', 'branch', '--show-current']);
  w.git(['-C', '$R', 'remote']);
  w.git(['-C', '$R', 'remote', '-v']);
});

test('git-seam-tests F-1 fake choices: worktree list pads two spaces and a fetch lists the pointer origin/HEAD (git 2.48 and later)', () => {
  const w = world();
  w.folder('origin');
  twoCommits(w);
  w.git(['init', '-q', '--bare', '$origin']);
  w.git(['-C', '$R', 'remote', 'add', 'origin', '$origin']);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'main']);
  w.git(['-C', '$R', 'fetch', '-q', 'origin']);
  assert.equal(w.fakeOnly(['-C', '$R', 'branch', '--list', '--all']).stdout, '* main\n  remotes/origin/HEAD -> origin/main\n  remotes/origin/main\n');
  w.git(['-C', '$R', 'worktree', 'add', '-q', '-b', 'wt1', '$R/_wt1']);
  const lines = w.fakeOnly(['-C', '$R', 'worktree', 'list']).stdout.split('\n').filter(Boolean);
  assert.deepEqual(lines.map((line) => /^\S+( +)/.exec(line)[1].length), [7, 2]);
});

test('git-seam-tests F-1 reads: status with --porcelain=v1 and a pathspec, and diff of the working folder against a revision with --binary', () => {
  const w = world();
  twoCommits(w);
  w.write('$R/a.txt', 'one\n2\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\neleven\n');
  w.write('$R/dir/c.txt', 'new file\n');
  w.write('$R/untracked.txt', 'u\n');
  w.git(['-C', '$R', 'add', 'dir/c.txt']);
  w.git(['-C', '$R', 'status', '--porcelain=v1', '-z', '-uall']);
  w.git(['-C', '$R', 'status', '--porcelain', '-z', '-uall', '--', 'dir']);
  w.git(['-C', '$R', 'status', '--porcelain', '--', 'a.txt', 'untracked.txt']);
  w.git(['-C', '$R', 'status', '--porcelain', '--', 'nothing-here']);
  w.git(['-C', '$R', 'diff', 'HEAD', '--binary']);
  w.write('$R/a.txt', 'one\ntwo\nthree\nfour\n');
  w.git(['-C', '$R', 'diff', 'HEAD', '--binary']);
  w.write('$R/dir/b.txt', 'b\nmore\n');
  w.write('$R/empty.txt', '');
  w.git(['-C', '$R', 'add', 'empty.txt']);
  w.git(['-C', '$R', 'diff', 'HEAD', '--binary']);
  w.remove('$R/dir/b.txt');
  w.git(['-C', '$R', 'rm', '-q', '--cached', 'a.txt']);
  w.git(['-C', '$R', 'diff', 'HEAD', '--binary']);
  w.write('$R/mode.sh', 'echo\n', { mode: 0o755 });
  w.git(['-C', '$R', 'add', 'mode.sh']);
  w.git(['-C', '$R', 'diff', 'HEAD', '--binary']);
  const refused = w.fakeOnly(['-C', '$R', 'diff', 'HEAD']);
  assert.equal(refused.status, 129);
});

test('git-seam-tests F-1 reads: rev-list --parents, --max-parents, --merges and -n, merge-base of two revisions, cat-file blob and log with a pathspec answer as git does', () => {
  const w = world();
  twoCommits(w);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'side', 'HEAD~1']);
  w.write('$R/side.txt', 'side\n');
  w.git(['-C', '$R', 'add', 'side.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'side work']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.git(['-C', '$R', 'merge', '-q', '--no-ff', '-m', 'merge side', 'side']);
  w.tick();
  w.write('$R/dir/b.txt', 'b2\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'third', '--', 'dir/b.txt']);
  w.git(['-C', '$R', 'rev-list', '--parents', 'HEAD']);
  w.git(['-C', '$R', 'rev-list', '--parents', 'HEAD~2..HEAD']);
  w.git(['-C', '$R', 'rev-list', '--max-parents=0', 'HEAD']);
  w.git(['-C', '$R', 'rev-list', '--first-parent', '--merges', '-n', '1', 'HEAD', '^side']);
  w.git(['-C', '$R', 'rev-list', '--merges', 'HEAD']);
  w.git(['-C', '$R', 'rev-list', '-n', '2', 'HEAD']);
  w.git(['-C', '$R', 'rev-list', '--reverse', '-n', '2', 'HEAD']);
  w.git(['-C', '$R', 'merge-base', 'main', 'side']);
  w.git(['-C', '$R', 'merge-base', 'HEAD', 'HEAD~1']);
  w.git(['-C', '$R', 'cat-file', 'blob', 'HEAD:a.txt']);
  w.git(['-C', '$R', 'cat-file', 'blob', 'HEAD:nothing.txt'], { stderr: false });
  w.git(['-C', '$R', 'log', '--topo-order', '--format=%H', '--', 'a.txt']);
  w.git(['-C', '$R', 'log', '--topo-order', '-1', '--format=%H', '--', 'dir/b.txt']);
  w.git(['-C', '$R', 'log', '--topo-order', '--format=%H', '--', 'side.txt']);
  w.git(['-C', '$R', 'log', '--topo-order', '--format=%H', '--', 'dir']);
});

test('git-seam-tests F-1 reads: cat-file --batch, diff --diff-filter, rev-list --all and remote set-url answer as git does', () => {
  const w = world();
  twoCommits(w);
  w.write('$R/dir/c.txt', 'c\n');
  w.git(['-C', '$R', 'rm', '-q', 'dir/b.txt']);
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'third']);
  const first = w.git(['-C', '$R', 'rev-list', '--max-parents=0', 'HEAD']).stdout.trim();
  const head = w.git(['-C', '$R', 'rev-parse', 'HEAD']).stdout.trim();
  w.git(['-C', '$R', 'cat-file', '--batch'], { input: `${first}:./a.txt\n${head}:./a.txt\n${head}:./nothing.txt\n${head}:./dir/c.txt\n` });
  w.git(['-C', '$R/dir', 'cat-file', '--batch'], { input: `${head}:./c.txt\n` });
  w.git(['-C', '$R', 'diff', '--name-only', '--diff-filter=A', first, 'HEAD']);
  w.git(['-C', '$R', 'diff', '--cached', '--quiet']);
  w.write('$R/staged.txt', 's\n');
  w.git(['-C', '$R', 'add', 'staged.txt']);
  w.git(['-C', '$R', 'diff', '--cached', '--quiet']);
  w.git(['-C', '$R', 'diff', '--cached', '--name-only', '--exit-code']);
  w.git(['-C', '$R', 'rm', '-q', '--cached', 'staged.txt']);
  w.git(['-C', '$R', 'diff', '-U0', '--no-renames', first, 'HEAD', '--', 'a.txt']);
  w.git(['-C', '$R', 'diff', '-U0', '--no-renames', first, 'HEAD']);
  w.git(['-C', '$R', 'diff', '--numstat', '--no-renames', first, 'HEAD']);
  w.git(['-C', '$R', 'diff', '--numstat', '--no-renames', first, 'HEAD', '--', 'a.txt']);
  w.git(['-C', '$R', 'diff', '--find-renames', '--name-status', first, 'HEAD']);
  w.git(['-C', '$R', 'diff', '--name-only', '--no-renames', '--diff-filter=AM', first, 'HEAD', '--', 'dir']);
  w.git(['-C', '$R', 'diff', '--name-only', '--diff-filter=D', first, 'HEAD']);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'side', 'HEAD~1']);
  w.write('$R/s.txt', 's\n');
  w.git(['-C', '$R', 'add', 's.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'side']);
  w.git(['-C', '$R', 'rev-list', '--count', '--all']);
  w.git(['-C', '$R', 'rev-list', '--all']);
  w.git(['-C', '$R', 'remote', 'add', 'origin', '/nowhere/one']);
  w.git(['-C', '$R', 'remote', 'set-url', 'origin', '/nowhere/two']);
  w.git(['-C', '$R', 'remote', 'get-url', 'origin']);
  w.git(['-C', '$R', 'remote', 'set-url', 'nope', '/nowhere/two'], { stderr: true });
});

// train-citation-scan-added-lines AC-2: the invariant is "the fake answers the flags of the citation scan's diff as git does"; the layer
// that owns it is scripts/git-fake.mjs; its suite is this file.
test('train-citation-scan-added-lines F-1 reads: diff -U0 with --no-ext-diff, --no-textconv, --text and --literal-pathspecs answers as git does', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'Keep.\n');
  w.write('$R/bin.md', 'x\0y\n');
  w.write('$R/:x.md', 'k\n');
  w.write('$R/a[1].md', 'k\n');
  w.write('$R/a1.md', 'k\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.tick();
  w.write('$R/a.txt', 'Keep.\nAmends.\n');
  w.write('$R/bin.md', 'text\nAmends.\n');
  w.write('$R/new.bin', 'Amends.\0\x01');
  w.write('$R/:x.md', 'k\nAmends.\n');
  w.write('$R/a[1].md', 'k\nAmends.\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'two']);
  const scan = (path, ...text) => ['-C', '$R', '--literal-pathspecs', '-c', 'color.diff=false', 'diff', '-U0', '--no-ext-diff', '--no-textconv', ...text, '--no-renames', 'HEAD~1', 'HEAD', '--', path];
  for (const path of ['a.txt', 'bin.md', 'new.bin', ':x.md', 'a[1].md']) w.git(scan(path, '--text'));
  w.git(scan('a.txt'));
  const refused = w.fakeOnly(['-C', '$R', 'diff', '--numstat', '--text', 'HEAD~1', 'HEAD']);
  assert.equal(refused.status, 129);
  assert.match(refused.stderr, /\[--text other than with a patch\]/);
});

// citation-scan-oversized-file: the invariant is "the fake answers the context-line diff of the citation scan and its read of one path of
// a tree as git does"; the layer that owns it is scripts/git-fake.mjs; its suite is this file.
test('citation-scan-oversized-file F-1 reads: diff -U1 with diff.interHunkContext pinned, and ls-tree -z of one path, answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/near.txt', 'a\nb\nc\nd\ne\n');
  w.write('$R/far.txt', 'a\nb\nc\nd\ne\n');
  w.write('$R/dir/nested.txt', 'n\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  w.tick();
  w.write('$R/near.txt', 'a\nX\nb\nc\nY\nd\ne\n');
  w.write('$R/far.txt', 'a\nX\nb\nc\nd\nY\ne\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'two']);
  const pinned = ['-C', '$R', '--literal-pathspecs', '-c', 'color.diff=false', '-c', 'diff.interHunkContext=0'];
  const scan = (path) => [...pinned, 'diff', '-U1', '--no-ext-diff', '--no-textconv', '--text', '--no-renames', 'HEAD~1', 'HEAD', '--', path];
  for (const path of ['near.txt', 'far.txt']) w.git(scan(path));
  w.git(['-C', '$R', 'config', 'diff.interHunkContext', '5']);
  for (const path of ['near.txt', 'far.txt']) w.git(scan(path));
  for (const path of ['near.txt', 'dir/nested.txt', 'gone.txt']) w.git([...pinned, 'ls-tree', '-z', 'HEAD', '--', path]);
});

test('git-seam-tests F-1 worktree: add of a name only a remote-tracking branch has makes a local branch that tracks it', () => {
  const w = world();
  w.folder('origin');
  w.git(['init', '-q', '-b', 'main', '$origin']);
  w.write('$origin/a.txt', 'one\n');
  w.git(['-C', '$origin', 'add', '-A']);
  w.git(['-C', '$origin', 'commit', '-q', '-m', 'first']);
  w.git(['-C', '$origin', 'branch', 'rrr']);
  w.git(['clone', '-q', '$origin', '$R']);
  w.git(['-C', '$R', 'worktree', 'add', '-q', '$R/_wt', 'rrr']);
  w.git(['-C', '$R/_wt', 'rev-parse', '--abbrev-ref', 'HEAD']);
  w.git(['-C', '$R', 'config', 'branch.rrr.remote']);
  w.git(['-C', '$R', 'config', 'branch.rrr.merge']);
  w.git(['-C', '$R', 'worktree', 'list', '--porcelain']);
});

test('git-seam-tests F-1 index: mv, rm and checkout of paths answer as git does', () => {
  const w = world();
  twoCommits(w);
  w.git(['-C', '$R', 'mv', 'a.txt', 'moved.txt']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'mv', 'dir', 'other']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'mv', 'nothing.txt', 'x.txt'], { stderr: true });
  w.git(['-C', '$R', 'mv', 'moved.txt', 'other']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'rm', 'other/moved.txt']);
  w.git(['-C', '$R', 'rm', '-q', '-r', '--', 'other']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'rm', '-q', 'nothing.txt'], { stderr: true });
  w.git(['-C', '$R', 'rm', '-q', '--cached', '--ignore-unmatch', '--', 'nothing.txt']);
  w.git(['-C', '$R', 'checkout', 'HEAD', '--', 'a.txt', 'dir']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.write('$R/a.txt', 'changed\n');
  w.git(['-C', '$R', 'checkout', '-q', 'HEAD~1', '--', 'a.txt']);
  assert.equal(w.read('fake', '$R/a.txt'), w.read('real', '$R/a.txt'));
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'checkout', 'HEAD', '--', 'nothing.txt'], { stderr: true });
});

test('git-seam-tests F-1 remotes: clone answers as git does for the refs, the config and the files it makes', () => {
  const w = world();
  w.folder('origin');
  w.folder('clone');
  w.git(['init', '-q', '-b', 'main', '$origin']);
  w.write('$origin/a.txt', 'one\n');
  w.git(['-C', '$origin', 'add', '-A']);
  w.git(['-C', '$origin', 'commit', '-q', '-m', 'first']);
  w.git(['-C', '$origin', 'branch', 'other']);
  w.git(['clone', '-q', '$origin', '$clone/c']);
  w.git(['-C', '$clone/c', 'branch', '--list', '--all']);
  w.git(['-C', '$clone/c', 'symbolic-ref', '--short', '-q', 'refs/remotes/origin/HEAD']);
  w.git(['-C', '$clone/c', 'status', '--porcelain', '-b']);
  w.git(['-C', '$clone/c', 'remote', '-v']);
  w.git(['-C', '$clone/c', 'config', 'branch.main.remote']);
  w.git(['-C', '$clone/c', 'log', '--format=%H %s']);
  w.git(['-C', '$clone/c', 'ls-files']);
  assert.equal(w.read('fake', '$clone/c/a.txt'), 'one\n');
  w.git(['clone', '-q', '$origin', '$clone/c'], { stderr: false });
  w.git(['clone', '-q', '$clone/nothing', '$clone/d'], { stderr: false });
});

test('git-seam-tests F-1 merge: a line-by-line merge, a conflict, its resolution, --no-commit and --abort answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n');
  w.write('$R/b.txt', 'b\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'base']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', '-c', 'side']);
  w.write('$R/a.txt', '1\n2\n3 side\n4\n5\n6\n7\n8\n9\n10 side\n');
  w.write('$R/b.txt', 'b side\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'side', '--', 'a.txt', 'b.txt']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/a.txt', '1 main\n2\n3\n4\n5\n6 main\n7\n8\n9\n10\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'main', '--', 'a.txt']);
  w.tick();
  w.git(['-C', '$R', 'merge-tree', '--write-tree', 'main', 'side']);
  // Changes in different places of one file merge on their own.
  w.git(['-C', '$R', 'switch', '-q', '-c', 'clean']);
  w.git(['-C', '$R', 'merge', '--no-ff', '-m', 'clean merge', 'side'], { stderr: false });
  w.git(['-C', '$R', 'show', 'HEAD:a.txt']);
  w.git(['-C', '$R', 'log', '--format=%P %s', '-n', '1']);
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.git(['-C', '$R', 'merge', '-q', '--no-ff', '-m', 'quiet clean merge', 'side']);
  w.git(['-C', '$R', 'show', 'HEAD:b.txt']);
  // The same lines changed on both sides conflict.
  w.git(['-C', '$R', 'switch', '-q', '-c', 'left', 'side~0']);
  w.write('$R/c.txt', 'c left\n');
  w.write('$R/a.txt', '1\n2\n3 left\n4\n5\n6\n7\n8\n9\n10 side\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'left']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'side']);
  w.write('$R/a.txt', '1\n2\n3 right\n4\n5\n6\n7\n8\n9\n10 side\n');
  w.write('$R/c.txt', 'c right\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'right']);
  w.tick();
  w.git(['-C', '$R', 'merge-tree', '--write-tree', 'side', 'left']);
  w.git(['-C', '$R', 'merge-tree', '--write-tree', '--name-only', '--no-messages', 'side', 'left']);
  w.git(['-C', '$R', 'merge', '--no-ff', '-m', 'conflicting', 'left']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'diff', '--name-only', '--diff-filter=U']);
  assert.equal(w.read('fake', '$R/a.txt'), w.read('real', '$R/a.txt'));
  assert.equal(w.read('fake', '$R/c.txt'), w.read('real', '$R/c.txt'));
  w.git(['-C', '$R', 'merge', '--abort']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  assert.equal(w.read('fake', '$R/a.txt'), w.read('real', '$R/a.txt'));
  w.git(['-C', '$R', 'merge', '--abort'], { stderr: true });
  w.git(['-C', '$R', 'merge', '-q', '--no-ff', '-m', 'conflicting', 'left']);
  w.write('$R/a.txt', '1\n2\n3 both\n4\n5\n6\n7\n8\n9\n10 side\n');
  w.write('$R/c.txt', 'c both\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'resolved']);
  w.git(['-C', '$R', 'log', '--format=%P %s', '-n', '1']);
  w.git(['-C', '$R', 'show', 'HEAD:a.txt']);
  // A merge that stops before the commit, then the commit by hand.
  w.git(['-C', '$R', 'switch', '-q', '-c', 'stop', 'main~1']);
  w.write('$R/stop.txt', 'stop\n');
  w.git(['-C', '$R', 'add', 'stop.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'stop work']);
  w.git(['-C', '$R', 'merge', '--no-ff', '--no-commit', 'left']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'by hand']);
  w.git(['-C', '$R', 'log', '--format=%P %s', '-n', '1']);
});

test('git-seam-tests F-1 rebase: a branch with its own commits goes on the base, a branch already on it and a branch behind it answer as git does, and a conflict or a dirty tree is refused', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'one\n');
  w.write('$R/b.txt', 'b\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'base']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', '-c', 'feat']);
  w.write('$R/feat.txt', 'feat\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'feat one']);
  w.tick();
  w.write('$R/feat2.txt', 'feat two\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'feat two']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/a.txt', 'one\nmain\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'main moves', '--', 'a.txt']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'feat']);
  w.write('$R/untracked.txt', 'left alone\n');
  w.git(['-C', '$R', 'rebase', '--autostash', 'main'], { stderr: false });
  w.git(['-C', '$R', 'log', '--format=%H %P %s']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'ls-files']);
  assert.equal(w.read('fake', '$R/a.txt'), w.read('real', '$R/a.txt'));
  w.git(['-C', '$R', 'rebase', '-q', 'main']);
  w.git(['-C', '$R', 'rebase', 'main'], { stderr: false });
  w.git(['-C', '$R', 'rev-parse', 'HEAD']);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'behind', 'HEAD~2']);
  w.git(['-C', '$R', 'rebase', '-q', 'main']);
  w.git(['-C', '$R', 'rev-parse', 'HEAD', 'main']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'rebase', 'nothing'], { stderr: true });
  // A commit that becomes empty on the base is dropped.
  w.git(['-C', '$R', 'switch', '-q', '-c', 'twin', 'HEAD~1']);
  w.write('$R/a.txt', 'one\nmain\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'the same change', '--', 'a.txt']);
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.git(['-C', '$R', 'commit', '-q', '--allow-empty', '-m', 'empty on main']);
  w.git(['-C', '$R', 'switch', '-q', 'twin']);
  w.git(['-C', '$R', 'rebase', '-q', 'main']);
  w.git(['-C', '$R', 'log', '--format=%s']);
  // The refusals: a path changed on both sides, and a tree with changes git would stash.
  w.git(['-C', '$R', 'switch', '-q', '-c', 'clash', 'main']);
  w.write('$R/a.txt', 'one\nclash\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'clash', '--', 'a.txt']);
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/a.txt', 'one\nmain\nmore\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'main again', '--', 'a.txt']);
  w.git(['-C', '$R', 'switch', '-q', 'clash']);
  assert.equal(w.fakeOnly(['-C', '$R', 'rebase', 'main']).status, 129);
  w.git(['-C', '$R', 'switch', '-q', 'feat']);
  w.write('$R/a.txt', 'dirty\n');
  w.git(['-C', '$R', 'rebase', 'main'], { stderr: false });
  assert.equal(w.fakeOnly(['-C', '$R', 'rebase', '--autostash', 'main']).status, 129);
});

test('git-seam-tests F-1 remotes: remote remove drops the remote, its tracking branches and the branches that tracked it', () => {
  const w = world();
  w.folder('origin');
  w.git(['init', '-q', '-b', 'main', '$origin']);
  w.write('$origin/a.txt', 'one\n');
  w.git(['-C', '$origin', 'add', '-A']);
  w.git(['-C', '$origin', 'commit', '-q', '-m', 'first']);
  w.git(['clone', '-q', '$origin', '$R']);
  w.git(['-C', '$R', 'remote', 'add', 'second', '$origin']);
  w.git(['-C', '$R', 'fetch', '-q', 'second']);
  w.git(['-C', '$R', 'branch', '--list', '--all']);
  w.git(['-C', '$R', 'remote', 'remove', 'origin']);
  w.git(['-C', '$R', 'remote', '-v']);
  w.git(['-C', '$R', 'branch', '--list', '--all']);
  w.git(['-C', '$R', 'config', 'remote.origin.url']);
  w.git(['-C', '$R', 'config', 'branch.main.remote']);
  w.git(['-C', '$R', 'config', 'branch.main.merge']);
  w.git(['-C', '$R', 'rev-parse', '--verify', '-q', 'refs/remotes/origin/main']);
  w.git(['-C', '$R', 'remote', 'rm', 'second']);
  w.git(['-C', '$R', 'remote']);
  w.git(['-C', '$R', 'remote', 'remove', 'origin'], { stderr: true });
});

test('git-seam-tests F-1 remotes: pull --ff-only of a branch brings the remote branch when the local one is behind or level, and refuses a divergence as git does', () => {
  const w = world();
  w.folder('origin');
  w.folder('other');
  w.git(['init', '-q', '-b', 'main', '$origin']);
  w.write('$origin/a.txt', 'one\n');
  w.git(['-C', '$origin', 'add', '-A']);
  w.git(['-C', '$origin', 'commit', '-q', '-m', 'first']);
  w.git(['-C', '$origin', 'branch', 'feat']);
  w.git(['clone', '-q', '$origin', '$R']);
  w.git(['-C', '$R', 'switch', '-q', 'feat']);
  w.git(['clone', '-q', '$origin', '$other/c']);
  w.git(['-C', '$other/c', 'switch', '-q', 'feat']);
  w.tick();
  w.write('$other/c/b.txt', 'two\n');
  w.git(['-C', '$other/c', 'add', '-A']);
  w.git(['-C', '$other/c', 'commit', '-q', '-m', 'second']);
  w.git(['-C', '$other/c', 'push', '-q', 'origin', 'feat']);
  w.git(['-C', '$R', 'pull', '-q', '--ff-only', 'origin', 'feat']);
  w.git(['-C', '$R', 'log', '--format=%H %P %s']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'rev-parse', 'origin/feat', 'HEAD']);
  w.git(['-C', '$R', 'pull', '-q', '--ff-only', 'origin', 'feat']);
  w.git(['-C', '$R', 'pull', '--ff-only', 'origin', 'feat'], { stderr: false });
  // A local commit the remote lacks, and one it has: the branches diverged, which --ff-only refuses.
  w.tick();
  w.write('$R/local.txt', 'local\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'local']);
  w.tick();
  w.write('$other/c/c.txt', 'three\n');
  w.git(['-C', '$other/c', 'add', '-A']);
  w.git(['-C', '$other/c', 'commit', '-q', '-m', 'third']);
  w.git(['-C', '$other/c', 'push', '-q', 'origin', 'feat']);
  w.git(['-C', '$R', 'pull', '-q', '--ff-only', 'origin', 'feat']);
  w.git(['-C', '$R', 'log', '--format=%H %s']);
  assert.equal(w.fakeOnly(['-C', '$R', 'pull', 'origin', 'feat']).status, 129);
  assert.equal(w.fakeOnly(['-C', '$R', 'pull', '--ff-only']).status, 129);
});

test('git-seam-tests F-1 reads: for-each-ref with a format and patterns, and branch --remotes with a pattern, answer as git does', () => {
  const w = world();
  w.folder('origin');
  w.git(['init', '-q', '-b', 'main', '$origin']);
  w.write('$origin/a.txt', 'one\n');
  w.git(['-C', '$origin', 'add', '-A']);
  w.git(['-C', '$origin', 'commit', '-q', '-m', 'first']);
  w.git(['-C', '$origin', 'branch', 'claim/one']);
  w.git(['-C', '$origin', 'branch', 'claim/two']);
  w.git(['-C', '$origin', 'branch', 'other']);
  w.git(['clone', '-q', '$origin', '$R']);
  w.tick();
  w.write('$R/b.txt', 'two\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'second']);
  w.git(['-C', '$R', 'branch', 'work']);
  w.git(['-C', '$R', 'update-ref', 'refs/tags/v1', 'HEAD']);
  w.git(['-C', '$R', 'for-each-ref']);
  w.git(['-C', '$R', 'for-each-ref', '--format=%(refname)']);
  w.git(['-C', '$R', 'for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads']);
  w.git(['-C', '$R', 'for-each-ref', '--format=%(refname:strip=3)', 'refs/remotes/origin']);
  w.git(['-C', '$R', 'for-each-ref', '--format=%(refname:short)', 'refs/heads/w*', 'refs/tags']);
  w.git(['-C', '$R', 'for-each-ref', 'refs/heads/nothing']);
  w.git(['-C', '$R', 'for-each-ref', '--format=%(refname:strip=2)', 'refs/remotes/origin/claim']);
  w.git(['-C', '$R', 'branch', '--list', '--remotes', 'origin/c*']);
  w.git(['-C', '$R', 'branch', '-r']);
  w.git(['-C', '$R', 'branch', '--remotes', '--list']);
  w.git(['-C', '$R', 'branch', '--list', '--remotes', 'origin/nothing*']);
});

test('git-seam-tests F-1 reset: --hard, --soft and --mixed move the branch and, as each says, the index and the files', () => {
  const w = world();
  twoCommits(w);
  w.write('$R/a.txt', 'one\ntwo\nthree\nfour\nfive\n');
  w.write('$R/dir/new.txt', 'new\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'third']);
  w.tick();
  w.write('$R/untracked.txt', 'kept\n');
  w.git(['-C', '$R', 'reset', '-q', '--mixed', 'HEAD~1']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'rev-parse', 'HEAD']);
  assert.equal(w.read('fake', '$R/a.txt'), 'one\ntwo\nthree\nfour\nfive\n');
  w.git(['-C', '$R', 'reset', '-q', '--soft', 'HEAD~1']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'log', '--format=%H %s']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'again', '--allow-empty']);
  w.write('$R/a.txt', 'dirty\n');
  w.git(['-C', '$R', 'reset', '-q', '--hard']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  assert.equal(w.read('fake', '$R/a.txt'), w.read('real', '$R/a.txt'));
  w.git(['-C', '$R', 'reset', '-q', '--hard', 'HEAD~1']);
  w.git(['-C', '$R', 'status', '--porcelain']);
  w.git(['-C', '$R', 'ls-files']);
  w.git(['-C', '$R', 'log', '--format=%H %s']);
  w.git(['-C', '$R', 'reset', '--hard', 'HEAD']);
  w.git(['-C', '$R', 'reset', '-q', '--hard', 'nothing'], { stderr: true });
  w.git(['-C', '$R', 'status', '--porcelain']);
  assert.equal(w.fakeOnly(['-C', '$R', 'reset', '-q', '--hard', 'HEAD', '--', 'a.txt']).status, 129);
});

test('git-seam-tests F-1 reads: branch --set-upstream-to sets the tracking of a branch and status --short lists the changes as git does', () => {
  const w = world();
  w.folder('origin');
  w.git(['init', '-q', '-b', 'main', '$origin']);
  w.write('$origin/a.txt', 'one\n');
  w.git(['-C', '$origin', 'add', '-A']);
  w.git(['-C', '$origin', 'commit', '-q', '-m', 'first']);
  w.git(['-C', '$origin', 'branch', 'develop']);
  w.git(['clone', '-q', '$origin', '$R']);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'work']);
  w.git(['-C', '$R', 'rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
  w.git(['-C', '$R', 'branch', '--set-upstream-to=origin/develop']);
  w.git(['-C', '$R', 'rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
  w.git(['-C', '$R', 'rev-parse', '--symbolic-full-name', '@{upstream}']);
  w.git(['-C', '$R', 'config', 'branch.work.remote']);
  w.git(['-C', '$R', 'config', 'branch.work.merge']);
  w.git(['-C', '$R', 'status', '--porcelain', '-b']);
  w.git(['-C', '$R', 'branch', '--set-upstream-to=origin/main', 'main']);
  w.git(['-C', '$R', 'config', 'branch.main.merge']);
  w.git(['-C', '$R', 'branch', '--set-upstream-to=origin/nothing']);
  w.write('$R/a.txt', 'changed\n');
  w.write('$R/new.txt', 'new\n');
  w.write('$R/staged.txt', 'staged\n');
  w.git(['-C', '$R', 'add', 'staged.txt']);
  w.git(['-C', '$R', 'status', '--short']);
  w.git(['-C', '$R', 'status', '-s']);
  w.git(['-C', '$R', 'status', '--short', '-b']);
  w.git(['-C', '$R', 'status', '--short', '--', 'a.txt']);
});

test('git-seam-tests F-1 history: hash-object names a file or the empty tree, and commit-tree makes a commit with no parent or with the parents given', () => {
  const w = world();
  twoCommits(w);
  const empty = w.git(['-C', '$R', 'hash-object', '-t', 'tree', '/dev/null']).stdout.trim();
  w.git(['-C', '$R', 'hash-object', 'a.txt']);
  w.git(['-C', '$R', 'hash-object', '-t', 'blob', '-w', 'dir/b.txt']);
  const root = w.git(['-C', '$R', 'commit-tree', empty, '-m', 'unrelated root']).stdout.trim();
  w.git(['-C', '$R', 'cat-file', '-p', root]);
  const child = w.git(['-C', '$R', 'commit-tree', 'HEAD^{tree}', '-p', 'HEAD', '-m', 'child']).stdout.trim();
  w.git(['-C', '$R', 'rev-list', '--parents', '-n', '1', child]);
  const twin = w.git(['-C', '$R', '-c', 'user.name=t', '-c', 'user.email=t@t.t', 'commit-tree', 'HEAD^{tree}', '-m', 'elsewhere']).stdout.trim();
  w.git(['-C', '$R', 'log', '--format=%H %P %s', '-n', '1', twin]);
  w.git(['-C', '$R', 'update-ref', 'refs/remotes/origin/main', twin]);
  w.git(['-C', '$R', 'merge-base', 'HEAD', twin]);
  w.git(['-C', '$R', 'merge-base', 'HEAD', child]);
  w.git(['-C', '$R', 'commit-tree', 'HEAD^{tree}', '-m', 'one', '-m', 'two']);
  assert.equal(w.fakeOnly(['-C', '$R', 'commit-tree', 'HEAD^{tree}', '-F', 'a.txt']).status, 129);
  assert.equal(w.fakeOnly(['-C', '$R', 'hash-object', '-t', 'tree', 'a.txt']).status, 129);
});

test('git-seam-tests F-1 remotes: push goes to the push url when one is set, and fails when it names no repository, while fetch still reads the url', () => {
  const w = world();
  w.folder('origin');
  w.folder('mirror');
  w.git(['init', '-q', '-b', 'main', '$origin']);
  w.write('$origin/a.txt', 'one\n');
  w.git(['-C', '$origin', 'add', '-A']);
  w.git(['-C', '$origin', 'commit', '-q', '-m', 'first']);
  w.git(['clone', '-q', '$origin', '$R']);
  w.git(['init', '-q', '--bare', '$mirror/m.git']);
  w.git(['-C', '$R', 'remote', 'set-url', '--push', 'origin', '$mirror/m.git']);
  w.git(['-C', '$R', 'switch', '-q', '-c', 'work']);
  w.write('$R/b.txt', 'two\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'second']);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'work']);
  w.git(['-C', '$mirror/m.git', 'rev-parse', 'refs/heads/work']);
  w.git(['-C', '$origin', 'rev-parse', '--verify', '-q', 'refs/heads/work']);
  w.git(['-C', '$R', 'remote', 'set-url', '--push', 'origin', '$mirror/no-such-remote.git']);
  w.git(['-C', '$R', 'push', '-q', 'origin', 'work'], { stderr: false });
  w.git(['-C', '$R', 'fetch', '-q', 'origin']);
  w.git(['-C', '$R', 'rev-parse', 'refs/remotes/origin/main']);
});

test('git-seam-tests F-1 merge-file: -p prints the merge of three files outside any repository, and exits with the number of conflicts', () => {
  const w = world();
  w.folder('plain');
  w.write('$plain/base', '1\n2\n3\n4\n5\n6\n7\n8\n9\n');
  w.write('$plain/ours', '1\n2 ours\n3\n4\n5\n6\n7\n8\n9 ours\n');
  w.write('$plain/theirs', '1\n2\n3\n4\n5\n6 theirs\n7\n8\n9\n');
  w.git(['merge-file', '-p', '$plain/ours', '$plain/base', '$plain/theirs']);
  w.write('$plain/theirs', '1\n2 theirs\n3\n4\n5\n6\n7\n8\n9 theirs\n');
  const hit = w.git(['merge-file', '-p', '$plain/ours', '$plain/base', '$plain/theirs']);
  assert.equal(hit.status, 2);
  w.write('$plain/theirs', '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n');
  w.git(['-C', '$plain', 'merge-file', '-p', 'ours', 'base', 'theirs']);
  w.git(['merge-file', '-p', '$plain/ours', '$plain/base', '$plain/missing'], { stderr: false });
  assert.equal(w.fakeOnly(['merge-file', '$plain/ours', '$plain/base', '$plain/theirs']).status, 129);
});

test('git-seam-tests F-1 reads: grep answers as git does for the magic pathspecs exclude and glob', () => {
  const w = world();
  init(w);
  for (const path of ['x.test.mjs', 'x-fixtures.mjs', 'docs/x.md', 'openspec/changes/f/design.md', 'plugins/a/hooks/x.mjs', 'plugins/a/test/c.md']) w.write(`$R/${path}`, 'ADR [x]\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'files']);
  w.git(['-C', '$R', 'grep', '-I', '-l', '-F', '-e', 'ADR [x]', '--', '.', ':(exclude)openspec/changes', ':(exclude,glob)**/*.test.*', ':(exclude,glob)**/*-fixtures.*', ':(exclude,glob)**/test/**']);
  w.git(['-C', '$R', 'grep', '-l', '-F', '-e', 'ADR [x]', '--', ':!docs']);
  w.git(['-C', '$R', 'grep', '-l', '-F', '-e', 'ADR [x]', 'HEAD', '--', ':(glob)plugins/**/*.mjs']);
  const refused = w.fakeOnly(['-C', '$R', 'grep', '-l', '-F', '-e', 'ADR [x]', '--', ':(icase)DOCS']);
  assert.equal(refused.status, 129);
});

// own-files-deleted-path D-6. Invariant: the fake answers the two forms `baseReader` of scripts/test-suite.mjs sends (`show` and
// `grep -I -l -z -F -e <path>` at a remote-tracking ref) as real git does. Layer: scripts/git-fake.mjs. Suite: git-fake.
test('own-files-deleted-path F-1 reads: show and grep -I -l -z -F at a remote-tracking ref answer as git does', () => {
  const w = world();
  init(w);
  w.write('$R/plugins/openspec/hooks/a.test.mjs', '// plugins/x/gone.mjs\n');
  w.write('$R/plugins/openspec/hooks/b-fixtures.mjs', '// plugins/x/gone.mjs\n');
  w.write('$R/plugins/openspec/hooks/c.test.mjs', '// gone.mjs\n');
  w.write('$R/scripts/test-map.json', '{"files":{}}\n');
  w.write('$R/bin.dat', 'abc\0plugins/x/gone.mjs\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'base']);
  w.git(['-C', '$R', 'update-ref', 'refs/remotes/origin/main', 'HEAD']);
  w.git(['-C', '$R', 'show', 'refs/remotes/origin/main:scripts/test-map.json']);
  w.git(['-C', '$R', 'show', 'refs/remotes/origin/main:missing.json']);
  const hit = w.git(['-C', '$R', 'grep', '-I', '-l', '-z', '-F', '-e', 'plugins/x/gone.mjs', 'refs/remotes/origin/main']);
  assert.equal(hit.status, 0);
  assert.equal(hit.stdout.split('\0').filter(Boolean).length, 2, 'the comment in a test and the fixtures module match, the binary file is skipped');
  const miss = w.git(['-C', '$R', 'grep', '-I', '-l', '-z', '-F', '-e', 'plugins/none.mjs', 'refs/remotes/origin/main']);
  assert.equal(miss.status, 1);
});

test('git-seam-tests F-2 an unknown subcommand is refused with status 129, an empty output and the message of the table', () => {
  const w = world();
  init(w);
  for (const args of [['frobnicate'], ['stash'], ['bisect', 'start'], ['tag', 'v1'], ['clean', '-f']]) {
    const result = w.fakeOnly(['-C', '$R', ...args]);
    assert.equal(result.status, 129, args.join(' '));
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, `git fake: no answer for git -C $R ${args.join(' ')} (in $R); add the form to scripts/git-fake.mjs or mark the test realGit(t) [the subcommand ${args[0]}]\n`);
  }
  assert.equal(w.fake.refusals.length, 5, 'each refusal is recorded');
});

test('git-seam-tests F-3 an unknown flag of a known subcommand is refused', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'a');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'one']);
  for (const args of [['status', '--ignored'], ['commit', '-a', '-m', 'x'], ['add', '--patch'], ['branch', '--unset-upstream'], ['log', '--oneline'], ['rev-parse', '--symbolic'], ['merge', '--squash', 'main']]) {
    const result = w.fakeOnly(['-C', '$R', ...args]);
    assert.equal(result.status, 129, args.join(' '));
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^git fake: no answer for git -C \S+ /);
  }
});

test('git-seam-tests F-4 a GIT_ variable outside the allowed list is refused, and the allowed ones are read', () => {
  const w = world();
  init(w);
  for (const extra of [{ GIT_DIR: '/nowhere' }, { GIT_INDEX_FILE: '/x' }, { GIT_WORK_TREE: '/y' }, { GIT_OBJECT_DIRECTORY: '/z' }]) {
    const result = w.fakeOnly(['-C', '$R', 'rev-parse', '--show-toplevel'], { extra });
    assert.equal(result.status, 129, JSON.stringify(extra));
    assert.equal(result.stdout, '');
    assert.match(result.stderr, new RegExp(`the variable ${Object.keys(extra)[0]}\\]`));
  }
  const ok = w.fakeOnly(['-C', '$R', 'rev-parse', '--show-toplevel'], { extra: { GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true' } });
  assert.equal(ok.status, 0);
});

test('git-seam-tests F-5 a folder that holds a git folder the fake did not make is refused, naming the folder', () => {
  const w = world();
  w.folder('plain');
  w.write('$plain/.git/HEAD', 'ref: refs/heads/main\n');
  const result = w.fakeOnly(['-C', '$plain', 'rev-parse', '--show-toplevel']);
  assert.equal(result.status, 129);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /holds no fake repository\]/);
  const real = w.realOnly(['-C', '$plain', 'rev-parse', '--show-toplevel']);
  assert.equal(real.status, 128, 'real git reports a folder with no repository as fatal, the fake refuses it instead');
});

test('git-seam-tests F-7 execFileSync on the fake throws as the real one does, Command failed first', () => {
  const w = world();
  init(w);
  const root = w.path('fake', '$R');
  assert.throws(() => w.fake.runner.execFileSync(['-C', root, 'rev-parse', '--verify', '-q', 'nope'], { env: { ...BASE_ENV }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }), (error) => {
    assert.equal(error.status, 1);
    assert.match(error.message, /^Command failed: git -C \S+ rev-parse --verify -q nope/);
    assert.equal(error.stderr, '');
    return true;
  });
  assert.throws(() => w.fake.runner.execFileSync(['-C', root, 'frobnicate'], { env: { ...BASE_ENV }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }), (error) => {
    assert.equal(error.status, 129);
    assert.match(error.message, /^Command failed: git -C \S+ frobnicate\ngit fake: no answer for git/);
    return true;
  });
  assert.equal(w.fake.runner.execFileSync(['-C', root, 'symbolic-ref', '--short', 'HEAD'], { env: { ...BASE_ENV }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }), 'main\n');
});

test('git-seam-tests F-8 the fake gives Buffers without an encoding, null for an ignored stream and reads input', () => {
  const w = world();
  init(w);
  const root = w.path('fake', '$R');
  const options = { env: { ...BASE_ENV }, stdio: ['ignore', 'pipe', 'pipe'] };
  const bufferResult = w.fake.runner.spawnSync(['-C', root, 'symbolic-ref', '--short', 'HEAD'], options);
  assert.ok(Buffer.isBuffer(bufferResult.stdout) && Buffer.isBuffer(bufferResult.stderr));
  assert.equal(bufferResult.stdout.toString(), 'main\n');
  assert.deepEqual([bufferResult.status, bufferResult.signal, bufferResult.pid], [0, null, 0]);
  assert.deepEqual(bufferResult.output, [null, bufferResult.stdout, bufferResult.stderr]);
  const ignored = w.fake.runner.spawnSync(['-C', root, 'symbolic-ref', '--short', 'HEAD'], { env: { ...BASE_ENV }, stdio: 'ignore' });
  assert.deepEqual([ignored.status, ignored.stdout, ignored.stderr], [0, null, null]);
  const text = w.fake.runner.spawnSync(['-C', root, 'symbolic-ref', '--short', 'HEAD'], { env: { ...BASE_ENV }, encoding: 'utf8' });
  assert.equal(text.stdout, 'main\n');
  const missing = w.fake.runner.spawnSync(['rev-parse', 'HEAD'], { cwd: join(root, 'nowhere'), env: { ...BASE_ENV } });
  assert.equal(missing.error.code, 'ENOENT');
  assert.equal(missing.status, null);
  const withInput = w.fake.runner.spawnSync(['-C', root, 'symbolic-ref', '--short', 'HEAD'], { env: { ...BASE_ENV }, input: 'ignored by this form', encoding: 'utf8' });
  assert.equal(withInput.stdout, 'main\n');
});

test('git-seam-tests F-9 a merge with a file deleted on one side and changed on the other, and a cherry-pick with a path changed on both sides, are refused, and merge-tree names that path', () => {
  const w = world();
  init(w);
  w.write('$R/shared.txt', 'base\n');
  w.write('$R/other.txt', 'other\n');
  w.git(['-C', '$R', 'add', '-A']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'base']);
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', '-c', 'left']);
  w.write('$R/shared.txt', 'left\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'left changes shared', '--', 'shared.txt']);
  const leftSha = w.git(['-C', '$R', 'rev-parse', 'HEAD']).stdout.trim();
  w.tick();
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/shared.txt', 'right\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'main changes shared', '--', 'shared.txt']);
  // A line-by-line merge conflicts as git does (F-1 merge); a file one side deleted and the other changed is refused.
  w.git(['-C', '$R', 'switch', '-q', '-c', 'gone', 'main~1']);
  w.git(['-C', '$R', 'rm', '-q', 'other.txt']);
  w.git(['-C', '$R', 'commit', '-q', '-m', 'gone deletes other']);
  w.git(['-C', '$R', 'switch', '-q', 'main']);
  w.write('$R/other.txt', 'changed\n');
  w.git(['-C', '$R', 'commit', '-q', '-m', 'main changes other', '--', 'other.txt']);
  const merge = w.fakeOnly(['-C', '$R', 'merge', '-q', '--no-edit', 'gone']);
  assert.equal(merge.status, 129);
  assert.match(merge.stderr, /a path changed on both sides: other\.txt\]/);
  const pick = w.fakeOnly(['-C', '$R', 'cherry-pick', leftSha]);
  assert.equal(pick.status, 129);
  assert.match(pick.stderr, /a path changed on both sides: shared\.txt\]/);
  const tree = w.fakeOnly(['-C', '$R', 'merge-tree', '--write-tree', '--name-only', '--no-messages', 'main', 'left']);
  assert.equal(tree.status, 1);
  assert.match(tree.stdout, /^[0-9a-f]{40}\nshared\.txt\n$/);
  const real = w.realOnly(['-C', '$R', 'merge-tree', '--write-tree', '--name-only', '--no-messages', 'main', 'left']);
  assert.equal(real.status, 1, 'real git also reports the conflict');
  assert.equal(real.stdout.split('\n').slice(1).join('\n'), 'shared.txt\n');
  assert.equal(w.fakeOnly(['-C', '$R', 'ls-files']).stdout, 'other.txt\nshared.txt\n', 'the refused merge changed nothing');
});

test('git-seam-tests F-10 a real git in a fake repository fails with not a git repository', () => {
  const w = world();
  init(w);
  w.write('$R/a.txt', 'a');
  const real = w.realOnly(['-C', '$R', 'rev-parse', '--git-dir'].slice(0, 4));
  assert.equal(real.status, 0, 'the real side of this world is a real repository');
  const root = w.path('fake', '$R');
  assert.deepEqual(readdirSync(join(root, '.git')), ['devkit-git-fake'], 'the fake keeps the git folder real and empty but for its marker file');
  const result = spawnSync('git', ['-C', root, 'rev-parse', '--git-dir'], { encoding: 'utf8', env: { ...BASE_ENV, GIT_CEILING_DIRECTORIES: dirname(root) } });
  assert.equal(result.status, 128);
  assert.match(result.stderr, /not a git repository/);
});

// ---------------------------------------------------------------- the switch, the file hooks and the child processes (D-6)

const HERE = dirname(fileURLToPath(import.meta.url));
const FAKE_URL = pathToFileURL(join(HERE, '..', '..', '..', 'scripts', 'git-fake.mjs')).href;
const GUARD_URL = pathToFileURL(join(HERE, 'guard.mjs')).href;
const TMP_URL = pathToFileURL(join(HERE, 'test-tmp.mjs')).href;
const GIT_IDENTITY = "{ GIT_AUTHOR_NAME: 'a', GIT_AUTHOR_EMAIL: 'a@a.a', GIT_COMMITTER_NAME: 'a', GIT_COMMITTER_EMAIL: 'a@a.a', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' }";

// Run a scratch test file (and the files beside it) in a nested `node --test` with the switch set as asked.
function scratch(files, { mode = '' } = {}) {
  const folder = tmpFolder('devkit-gitfake-run-');
  for (const [name, source] of Object.entries(files)) writeFileSync(join(folder, name), source);
  const env = { ...process.env, DEVKIT_SUITE_GIT: mode };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=spec', join(folder, 'main.test.mjs')], { encoding: 'utf8', env, cwd: folder });
  return { ...result, output: `${result.stdout}${result.stderr}`, folder };
}

const PRELUDE = `
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import * as fakeModule from '${FAKE_URL}';
import { spawnGit, execGit } from '${GUARD_URL}';
import { tmpFolder } from '${TMP_URL}';
const { fakeGitFile, realGit, fakeGitActive, suiteGitMode, spawnNodeSync, spawnNode, fakeGitEnv, afterChild, copyRepo } = fakeModule;
const ENV = { ...process.env, ...${GIT_IDENTITY} };
const git = (root, ...args) => execGit(['-C', root, ...args], { encoding: 'utf8', env: ENV, stdio: ['ignore', 'pipe', 'pipe'] });
const make = () => { const root = tmpFolder('devkit-scratch-'); git(root, 'init', '-q', '-b', 'main'); writeFileSync(join(root, 'a.txt'), 'a\\n'); git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'one'); return root; };
`;

test('git-seam-tests W-1 suiteGitMode reads unset and empty as the fake, real as real, and refuses any other value naming it', () => {
  assert.equal(suiteGitMode({}), 'fake');
  assert.equal(suiteGitMode({ DEVKIT_SUITE_GIT: '' }), 'fake');
  assert.equal(suiteGitMode({ DEVKIT_SUITE_GIT: 'real' }), 'real');
  for (const value of ['Real', 'fake', '1', 'real ']) {
    assert.throws(() => suiteGitMode({ DEVKIT_SUITE_GIT: value }), (error) => {
      assert.ok(error instanceof GitSwitchError);
      assert.equal(error.value, value);
      assert.ok(error.message.includes(value) && error.message.includes('real'), error.message);
      return true;
    });
  }
});

test('git-seam-tests W-5 fakeGitFile throws at import on a bad value, so the file fails', () => {
  const result = scratch({
    'main.test.mjs': `${PRELUDE}\nfakeGitFile();\ntest('never runs', () => {});\n`,
  }, { mode: 'Real' });
  assert.notEqual(result.status, 0);
  assert.match(result.output, /DEVKIT_SUITE_GIT takes real or nothing: Real/);
});

test('git-seam-tests X-1 fakeGitActive is true after fakeGitFile in fake mode, false inside a realGit test and false in real mode', () => {
  const body = `${PRELUDE}
fakeGitFile();
test('state', async (t) => {
  const mode = suiteGitMode();
  assert.equal(fakeGitActive(), mode === 'fake', 'after fakeGitFile');
  await t.test('real layer', (inner) => {
    realGit(inner);
    assert.equal(fakeGitActive(), false, 'inside realGit');
    const root = make();
    assert.ok(spawnSync('git', ['-C', root, 'rev-parse', 'HEAD'], { stdio: 'ignore' }).status === 0, 'a real repository');
  });
  assert.equal(fakeGitActive(), mode === 'fake', 'after the real-layer test');
});
test('the next test is back on the fake', () => {
  assert.equal(fakeGitActive(), suiteGitMode() === 'fake');
});
`;
  for (const mode of ['', 'real']) {
    const result = scratch({ 'main.test.mjs': body }, { mode });
    assert.equal(result.status, 0, `mode ${JSON.stringify(mode)}\n${result.output}`);
  }
});

test('git-seam-tests W-4 realGit gives real git to that test only', () => {
  const result = scratch({
    'main.test.mjs': `${PRELUDE}
import { existsSync, readdirSync } from 'node:fs';
fakeGitFile();
test('fake by default', () => {
  const root = make();
  assert.deepEqual(readdirSync(join(root, '.git')), ['devkit-git-fake']);
});
test('real on request', (t) => {
  realGit(t);
  const root = make();
  assert.ok(existsSync(join(root, '.git', 'HEAD')));
});
test('fake again', () => {
  const root = make();
  assert.deepEqual(readdirSync(join(root, '.git')), ['devkit-git-fake']);
});
`,
  });
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /fake by default/);
  assert.match(result.output, /real on request/);
});

test('git-seam-tests F-6 a refusal the code under test caught and ignored still fails the test, naming the command', () => {
  const result = scratch({
    'main.test.mjs': `${PRELUDE}
fakeGitFile();
test('swallows a refusal', () => {
  const root = make();
  try { execGit(['-C', root, 'frobnicate', '--now'], { stdio: 'ignore' }); } catch { /* the code under test ignores it */ }
});
test('a clean test', () => { make(); });
`,
  });
  assert.notEqual(result.status, 0, result.output);
  assert.match(result.output, /frobnicate --now/);
  assert.match(result.output, /✔ a clean test/, 'the other test still passes');
  assert.match(result.output, /✖ swallows a refusal/);
});

// A hook a test starts as a child Node process: it reads HEAD through the seam, then commits, and says what it saw.
const HOOK = `
import { execGit } from '${GUARD_URL}';
const root = process.argv[2];
const mode = process.argv[3] ?? 'commit';
const options = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] };
const head = () => execGit(['-C', root, 'rev-parse', 'HEAD'], options).trim();
console.log(head());
if (mode === 'commit') execGit(['-C', root, 'commit', '-q', '--allow-empty', '-m', 'from the hook'], options);
if (mode === 'refuse') { try { execGit(['-C', root, 'frobnicate'], options); } catch { /* ignored on purpose */ } }
if (mode === 'wait-then-commit') {
  const { writeFileSync, readdirSync } = await import('node:fs');
  writeFileSync(process.argv[4] + '/' + process.pid, '');
  while (readdirSync(process.argv[4]).length < 2) await new Promise((done) => setTimeout(done, 20));
  execGit(['-C', root, 'commit', '-q', '--allow-empty', '-m', 'from ' + process.pid], options);
}
if (mode === 'grandchild') {
  const { spawnSync } = await import('node:child_process');
  const grand = spawnSync(process.execPath, [new URL(import.meta.url).pathname, root, 'plain'], { encoding: 'utf8' });
  console.log('grandchild saw ' + grand.stdout.trim() + ' status ' + grand.status);
}
if (mode === 'lost-state') {
  const { spawnSync } = await import('node:child_process');
  const env = { PATH: process.env.PATH, NODE_OPTIONS: process.env.NODE_OPTIONS };
  const grand = spawnSync(process.execPath, [new URL(import.meta.url).pathname, root, 'plain'], { encoding: 'utf8', env });
  console.log('grandchild status ' + grand.status + ' ' + grand.stderr.split('\\n').join(' | '));
}
if (mode === 'plain') { /* only the HEAD line above */ }
if (mode === 'commit') console.log(head());
`;

test('git-seam-tests P-1 a hook started through spawnNodeSync answers from the parent repositories, and what it committed is seen by the parent after', () => {
  const result = scratch({
    'hook.mjs': HOOK,
    'main.test.mjs': `${PRELUDE}
fakeGitFile();
test('hook', () => {
  const root = make();
  const before = git(root, 'rev-parse', 'HEAD').trim();
  const run = spawnNodeSync(process.execPath, [join(import.meta.dirname, 'hook.mjs'), root], { encoding: 'utf8', env: ENV });
  assert.equal(run.status, 0, run.stderr);
  const [saw, made] = run.stdout.trim().split('\\n');
  assert.equal(saw, before, 'the hook saw the parent commit');
  const after = git(root, 'rev-parse', 'HEAD').trim();
  assert.notEqual(after, before, 'the parent sees the hook commit');
  assert.equal(made, after);
  assert.equal(git(root, 'log', '--format=%s', '-n', '1').trim(), 'from the hook');
});
`,
  });
  assert.equal(result.status, 0, result.output);
});

test('git-seam-tests P-1 fakeGitEnv and afterChild carry the repositories to a child started another way, such as sh -c', () => {
  const result = scratch({
    'hook.mjs': HOOK,
    'main.test.mjs': `${PRELUDE}
fakeGitFile();
test('sh -c', () => {
  const root = make();
  const before = git(root, 'rev-parse', 'HEAD').trim();
  const run = spawnSync('sh', ['-c', '"$0" "$1" "$2"', process.execPath, join(import.meta.dirname, 'hook.mjs'), root], { encoding: 'utf8', env: fakeGitEnv(ENV) });
  afterChild();
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim().split('\\n')[0], before, 'the child saw the parent commit');
  assert.notEqual(git(root, 'rev-parse', 'HEAD').trim(), before, 'the parent sees what the child committed');
});
`,
  });
  assert.equal(result.status, 0, result.output);
});

test('git-seam-tests P-2 a grandchild started by that hook reaches the same fake', () => {
  const result = scratch({
    'hook.mjs': HOOK,
    'main.test.mjs': `${PRELUDE}
fakeGitFile();
test('grandchild', () => {
  const root = make();
  const before = git(root, 'rev-parse', 'HEAD').trim();
  const run = spawnNodeSync(process.execPath, [join(import.meta.dirname, 'hook.mjs'), root, 'grandchild'], { encoding: 'utf8', env: ENV });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, new RegExp('grandchild saw ' + before + ' status 0'));
});
`,
  });
  assert.equal(result.status, 0, result.output);
});

test('git-seam-tests P-3 a refusal of the child fails the parent test, naming the command', () => {
  const result = scratch({
    'hook.mjs': HOOK,
    'main.test.mjs': `${PRELUDE}
fakeGitFile();
test('child refusal', () => {
  const root = make();
  const run = spawnNodeSync(process.execPath, [join(import.meta.dirname, 'hook.mjs'), root, 'refuse'], { encoding: 'utf8', env: ENV });
  assert.equal(run.status, 0, 'the hook caught the refusal and went on');
});
test('a clean test', () => { make(); });
`,
  });
  assert.notEqual(result.status, 0, result.output);
  assert.match(result.output, /frobnicate/);
  assert.match(result.output, /✖ child refusal/);
  assert.match(result.output, /✔ a clean test/);
});

test('git-seam-tests P-4 a child whose environment lost DEVKIT_GIT_FAKE_STATE refuses every call, naming the variable', () => {
  const result = scratch({
    'hook.mjs': HOOK,
    'main.test.mjs': `${PRELUDE}
fakeGitFile();
test('lost state', () => {
  const root = make();
  const run = spawnNodeSync(process.execPath, [join(import.meta.dirname, 'hook.mjs'), root, 'lost-state'], { encoding: 'utf8', env: ENV });
  assert.equal(run.status, 0, run.stderr);
  console.log('RESULT ' + run.stdout.trim());
});
`,
  });
  assert.match(result.output, /RESULT .*grandchild status 1 .*DEVKIT_GIT_FAKE_STATE/s, result.output);
});

test('git-seam-tests P-5 two children that both changed the repositories are refused at read-back', async () => {
  const result = scratch({
    'hook.mjs': HOOK,
    'main.test.mjs': `${PRELUDE}
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
fakeGitFile();
test('two writers', async () => {
  const root = make();
  const barrier = tmpFolder('devkit-barrier-');
  const start = () => spawnNode(process.execPath, [join(import.meta.dirname, 'hook.mjs'), root, 'wait-then-commit', barrier], { env: ENV, stdio: 'ignore' });
  const first = start();
  const second = start();
  await Promise.all([once(first, 'close'), once(second, 'close')]);
});
`,
  });
  assert.notEqual(result.status, 0, result.output);
  assert.match(result.output, /two processes changed the repositories/);
});

test('git-seam-tests P-6 under the switch the wrappers add nothing and the child runs real git', () => {
  const result = scratch({
    'hook.mjs': HOOK,
    'main.test.mjs': `${PRELUDE}
fakeGitFile();
test('real child', () => {
  const root = make();
  assert.ok(spawnSync('git', ['-C', root, 'rev-parse', 'HEAD'], { stdio: 'ignore' }).status === 0, 'a real repository');
  const seen = spawnNodeSync(process.execPath, ['-e', 'console.log(JSON.stringify([process.env.NODE_OPTIONS ?? "", process.env.DEVKIT_GIT_FAKE_STATE ?? ""]))'], { encoding: 'utf8', env: { ...ENV, NODE_OPTIONS: '' } });
  assert.equal(seen.stdout.trim(), '["",""]');
  const run = spawnNodeSync(process.execPath, [join(import.meta.dirname, 'hook.mjs'), root], { encoding: 'utf8', env: ENV });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(fakeGitEnv(ENV), ENV, 'fakeGitEnv gives the environment back as it is');
  afterChild();
});
`,
  }, { mode: 'real' });
  assert.equal(result.status, 0, result.output);
});

test('git-seam-tests X-2 copyRepo gives the tree cpSync gives in real mode, and in fake mode a copy that answers as its source, where a plain cpSync copy is refused', () => {
  const body = `${PRELUDE}
import { cpSync, existsSync, readdirSync } from 'node:fs';
fakeGitFile();
const listing = (root) => readdirSync(root, { recursive: true }).filter((name) => !name.startsWith('.git' + '/') || suiteGitMode() === 'real').sort();
test('copy', () => {
  const from = make();
  const to = join(tmpFolder('devkit-scratch-'), 'copy');
  copyRepo(from, to);
  const plain = join(tmpFolder('devkit-scratch-'), 'plain');
  cpSync(from, plain, { recursive: true });
  assert.deepEqual(listing(to), listing(plain), 'the same tree as cpSync');
  assert.equal(git(to, 'log', '--format=%H').trim(), git(from, 'log', '--format=%H').trim());
  assert.equal(git(to, 'status', '--porcelain'), git(from, 'status', '--porcelain'));
  writeFileSync(join(to, 'b.txt'), 'b');
  git(to, 'add', 'b.txt');
  git(to, 'commit', '-q', '-m', 'in the copy');
  assert.notEqual(git(to, 'rev-parse', 'HEAD').trim(), git(from, 'rev-parse', 'HEAD').trim(), 'the copy moves alone');
  if (suiteGitMode() === 'fake') {
    const result = spawnGit(['-C', plain, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: ENV });
    assert.equal(result.status, 129, 'a plain cpSync copy of a fake repository is refused');
    assert.match(result.stderr, /holds no fake repository/);
    globalThis[Symbol.for('devkit.git-runner')].fake.refusals.length = 0;
  }
});
`;
  for (const mode of ['', 'real']) {
    const result = scratch({ 'main.test.mjs': body }, { mode });
    assert.equal(result.status, 0, `mode ${JSON.stringify(mode)}\n${result.output}`);
  }
});

const FIXTURES_URL = pathToFileURL(join(HERE, 'test-fixtures.mjs')).href;

test('git-seam-tests X-3 importing test-fixtures.mjs makes no git call, whatever the switch says', () => {
  const bin = tmpFolder('devkit-gitfake-bin-');
  const log = join(bin, 'calls.log');
  const real = process.env.PATH.split(':').map((dir) => join(dir, 'git')).find((file) => existsSync(file));
  writeFileSync(join(bin, 'git'), `#!/bin/sh\necho "$@" >> '${log}'\nexec '${real}' "$@"\n`, { mode: 0o755 });
  for (const mode of ['', 'real']) {
    const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, DEVKIT_SUITE_GIT: mode };
    const done = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(FIXTURES_URL)});`], { encoding: 'utf8', env });
    assert.equal(done.status, 0, `mode ${JSON.stringify(mode)}: ${done.stderr}`);
    assert.equal(existsSync(log) ? readFileSync(log, 'utf8') : '', '', `mode ${JSON.stringify(mode)}: the counting git saw a call at import`);
  }
});

test('git-seam-tests X-4 gitRepo on a branch gives the same branch, files and commit on the fake and on real git, and the fake folder holds only devkit-git-fake', () => {
  const answers = {};
  for (const mode of ['', 'real']) {
    const out = join(tmpFolder('devkit-gitfake-out-'), 'answer.json');
    const body = `${PRELUDE}
import { readdirSync } from 'node:fs';
import { gitRepo, git as fixtureGit, put, commitAll } from '${FIXTURES_URL}';
fakeGitFile();
test('repository', () => {
  const first = gitRepo({ branch: 'feat' });
  const other = gitRepo();
  put(first, { 'src/a.ts': 'a\\n' });
  commitAll(first, 'second');
  writeFileSync(${JSON.stringify(out)}, JSON.stringify({
    branch: fixtureGit(first, 'branch', '--show-current'),
    main: fixtureGit(other, 'branch', '--show-current'),
    files: fixtureGit(first, 'ls-files'),
    commits: fixtureGit(first, 'log', '--format=%s').split('\\n'),
    folder: readdirSync(join(first, '.git')),
  }));
});
`;
    const result = scratch({ 'main.test.mjs': body }, { mode });
    assert.equal(result.status, 0, `mode ${JSON.stringify(mode)}\n${result.output}`);
    answers[mode || 'fake'] = JSON.parse(readFileSync(out, 'utf8'));
  }
  const { folder: fakeFolder, ...fake } = answers.fake;
  const { folder: realFolder, ...real } = answers.real;
  assert.deepEqual(fake, real);
  assert.equal(fake.branch, 'feat');
  assert.deepEqual(fake.commits, ['second', 'initial']);
  assert.deepEqual(fakeFolder, ['devkit-git-fake']);
  assert.ok(realFolder.includes('HEAD'), 'the real folder is a git folder');
});

// ---------------------------------------------------------------- the runner and the switch (D-6)

const REPO_ROOT = join(HERE, '..', '..', '..');
const RUNNER_SCRIPT = join(REPO_ROOT, 'scripts', 'test-suite.mjs');
const RUNNER_RAN = join(REPO_ROOT, 'scripts', 'test-suite-ran.mjs');
const SUITE_HOOKS = 'plugins/openspec/hooks';
const SUITE_EXT = '.test' + '.mjs';
const RUNNER_ENV = { GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '', DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', DEVKIT_BYPASS: '' };

// A probe test file made of node built-ins whose name says what the switch was in its process.
const switchProbe = (label) => [
  `${'imp' + 'ort'} { test } ${'fr' + 'om'} 'node:test';`,
  `test(${JSON.stringify(`${label} switch=`)} + JSON.stringify(process.env.DEVKIT_SUITE_GIT ?? null), () => {});`,
  '',
].join('\n');

// A small repository of its own with the runner's script and three probe files, on a branch `feature` off `origin/main` that
// changed `mod.mjs` (so `--own-files` selects the first probe alone), as the suite's own runner tests make one.
function runnerTree() {
  const root = tmpFolder('devkit-gitfake-tree-');
  const files = {
    [`${SUITE_HOOKS}/a${SUITE_EXT}`]: switchProbe('alpha'),
    [`${SUITE_HOOKS}/b${SUITE_EXT}`]: switchProbe('beta'),
    [`${SUITE_HOOKS}/c${SUITE_EXT}`]: switchProbe('gamma'),
    [`${SUITE_HOOKS}/mod.mjs`]: 'export const m = 1;\n',
    [`${SUITE_HOOKS}/other.mjs`]: 'export const o = 1;\n',
    'openspec/config.yaml': 'context: |\n  one\n',
    'CHANGELOG.md': '# Changelog\n',
    'scripts/test-map.json': JSON.stringify({
      slow: [],
      shared: {},
      files: {
        [`${SUITE_HOOKS}/mod.mjs`]: [`${SUITE_HOOKS}/a${SUITE_EXT}`],
        [`${SUITE_HOOKS}/other.mjs`]: [`${SUITE_HOOKS}/b${SUITE_EXT}`],
        [`${SUITE_HOOKS}/deliver-check.mjs`]: [`${SUITE_HOOKS}/c${SUITE_EXT}`],
        'openspec/config.yaml': [`${SUITE_HOOKS}/b${SUITE_EXT}`],
      },
    }),
  };
  mkdirSync(join(root, 'scripts'), { recursive: true });
  copyFileSync(RUNNER_SCRIPT, join(root, 'scripts', 'test-suite.mjs'));
  copyFileSync(RUNNER_RAN, join(root, 'scripts', 'test-suite-ran.mjs'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  symlinkSync(join(REPO_ROOT, SUITE_HOOKS, 'deliver-check.mjs'), join(root, SUITE_HOOKS, 'deliver-check.mjs'));
  const identity = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t.t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t.t', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
  const git = (...args) => {
    const done = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', env: identity });
    assert.equal(done.status, 0, `git ${args.join(' ')}: ${done.stderr}`);
  };
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-q', '-m', 'base');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
  git('switch', '-q', '-c', 'feature');
  writeFileSync(join(root, SUITE_HOOKS, 'mod.mjs'), 'export const m = 2;\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'change');
  return root;
}

function runRunner(root, args, env = {}) {
  const base = tmpFolder('devkit-b-');
  const state = tmpFolder('devkit-gitfake-state-'); // no run of this file takes a slot of the user's own ledger (suite-lock-in-runner D-9)
  const done = spawnSync(process.execPath, [join(root, 'scripts', 'test-suite.mjs'), ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, ...RUNNER_ENV, TMPDIR: base, DEVKIT_STATE_DIR: state, ...env } });
  return { code: done.status, stdout: done.stdout, stderr: done.stderr };
}

const switchNames = (out) => [...out.stdout.matchAll(/(alpha|beta|gamma) switch=("real"|""|null)/g)].map((hit) => `${hit[1]}=${hit[2]}`).sort();

test('git-seam-tests W-2 the runner refuses a DEVKIT_SUITE_GIT other than real or nothing before any file runs: exit 2, the value, then the usage line', () => {
  const root = runnerTree();
  for (const value of ['Real', 'fake', '1']) {
    const out = runRunner(root, ['--own-files'], { DEVKIT_SUITE_GIT: value });
    assert.equal(out.code, 2, `${value}: ${out.stdout}${out.stderr}`);
    const lines = out.stderr.split('\n');
    assert.equal(lines[0], `DEVKIT_SUITE_GIT takes real or nothing: ${value}`);
    assert.match(lines[1], /^usage: node scripts\/test-suite\.mjs .*\[--own-files \[--direct\]\] \[<test file>\.\.\.\]$/);
    assert.ok(!out.stdout.includes('start '), 'no file started');
  }
  for (const value of ['', 'real']) assert.equal(runRunner(root, ['--own-files'], { DEVKIT_SUITE_GIT: value }).code, 0, `${JSON.stringify(value)} is accepted`);
});

test('git-seam-tests W-3 --own-files, with or without --direct, runs every file with DEVKIT_SUITE_GIT=real on a train branch, and the caller\'s value on a change branch', () => {
  const root = runnerTree();
  for (const args of [['--own-files'], ['--own-files', '--direct']]) {
    for (const caller of ['', 'real']) {
      const train = runRunner(root, args, { GITHUB_HEAD_REF: 'train/7', DEVKIT_SUITE_GIT: caller });
      assert.equal(train.code, 0, `${args.join(' ')} train: ${train.stdout}${train.stderr}`);
      assert.match(train.stdout, /selected the whole suite: train\/7 is a train branch/);
      assert.deepEqual(switchNames(train), ['alpha="real"', 'beta="real"', 'gamma="real"'], `${args.join(' ')} on a train branch, caller ${JSON.stringify(caller)}`);
    }
    const change = runRunner(root, args, { DEVKIT_SUITE_GIT: '' });
    assert.equal(change.code, 0, change.stdout + change.stderr);
    assert.deepEqual(switchNames(change), ['alpha=""'], `${args.join(' ')} on a change branch, caller empty`);
    const kept = runRunner(root, args, { DEVKIT_SUITE_GIT: 'real' });
    assert.deepEqual(switchNames(kept), ['alpha="real"'], `${args.join(' ')} on a change branch, caller real`);
  }
  const whole = runRunner(root, [], { DEVKIT_SUITE_GIT: '' });
  assert.deepEqual(switchNames(whole), ['alpha=""', 'beta=""', 'gamma=""'], 'a whole run without --own-files keeps the caller\'s value');
});

// Invariant: the delivery train runs the whole suite on real git, and the variable reaches the suite alone, not the check part.
// Layer: the text of openspec/config.yaml. Suite: this file.
test('git-seam-tests W-6 the train command in openspec/config.yaml sets DEVKIT_SUITE_GIT=real for the suite and not for the check', () => {
  const config = readFileSync(join(HERE, '..', '..', '..', 'openspec', 'config.yaml'), 'utf8').split('\n');
  const trains = config.filter((line) => line.startsWith('    train: '));
  assert.equal(trains.length, 1, 'openspec/config.yaml holds one train line');
  assert.equal(trains[0], '    train: "DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py"');
  const [suite, check] = trains[0].slice('    train: "'.length, -1).split(' && ');
  assert.equal(suiteGitMode({ DEVKIT_SUITE_GIT: suite.split(' ')[0].split('=')[1] }), 'real', 'the value the train sets is the one the suite reads as real');
  assert.ok(!check.includes('DEVKIT_SUITE_GIT'), 'the check part carries no switch');
});

// Invariant: CI runs the whole suite on real git for a push to main and the fake for a pull request, and the one suite command line stays as it is.
// Layer: the text of .github/workflows/ci.yml. Suite: this file.
test('git-seam-tests W-7 the Test suite step of ci.yml sets DEVKIT_SUITE_GIT to real on a push only and keeps its command line', () => {
  const text = readFileSync(join(HERE, '..', '..', '..', '.github', 'workflows', 'ci.yml'), 'utf8');
  const start = text.indexOf('      - name: Test suite\n');
  assert.notEqual(start, -1, 'ci.yml has no step named Test suite');
  const rest = text.slice(start + 1);
  const next = rest.indexOf('\n      - ');
  const step = next === -1 ? rest : rest.slice(0, next);
  const lines = step.split('\n');
  const envAt = lines.indexOf('        env:');
  assert.notEqual(envAt, -1, 'the Test suite step has no env: key');
  assert.equal(lines[envAt + 1], `          DEVKIT_SUITE_GIT: "\${{ github.event_name == 'push' && 'real' || '' }}"`);
  assert.ok(lines[envAt + 2] === undefined || !lines[envAt + 2].startsWith('          '), 'the env: of the Test suite step holds only the switch');
  assert.ok(step.includes("node scripts/test-suite.mjs ${{ github.event_name == 'pull_request' && '--own-files' || '' }}"), 'the suite command line changed');
  assert.equal(text.split('DEVKIT_SUITE_GIT').length - 1, 1, 'no other step of ci.yml sets the switch');
});
