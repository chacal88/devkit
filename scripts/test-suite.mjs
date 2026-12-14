#!/usr/bin/env node
// The devkit test suite: `node scripts/test-suite.mjs [--concurrency=<n>] [--reporter=<name>]
// [--test-name-pattern=<re>] [--test-skip-pattern=<re>] [--own-files [--direct]] [<test file>...]` (ADR 0026).
//
// Runs every `*.test.mjs` of the suite's four folders, each file in a process of its own (`node --test <file>`),
// several at once, each with its own empty real-path TMPDIR under one run root (made under the real TMPDIR when a Unix socket
// path under it fits, else under the real /tmp). Refuses a test file or a fixtures
// module that imports a test file, fails a file that leaves anything in its TMPDIR, and exits 1 when any file fails.
// The pool holds its pace (ADR 0037): by default at most three quarters of the cores run at once, and a new file waits while the
// machine's 1-minute load average is at or above its core count (one `hold:` line), never while none of the runner's files runs;
// `--concurrency=<n>` fixes the pool at <n> and turns the wait off.
// `--own-files` (ADR 0036) runs only the tests the branch's own files map to, by
// scripts/test-map.json, and prints each choice before the first `start` line; it runs the whole suite when it cannot tell, and on a
// train branch. An own path absent from disk that no entry covers (`ADR 0050`) first takes the tests the map at the tip of
// origin/<base> names for it, then the suite tests whose text there holds its full path, and gives the whole suite only when both find nothing
// or git fails; each path a rule takes prints a `deleted <path>:` line before the `selected` lines. S8, after the rule a path took: a test file or a fixtures module under plugins/, kept or deleted, also selects every test
// of the map's `scanners`. `--direct`, given with `--own-files`, is the phase gates' tier (ADR 0037 decision 5): an own file whose
// exact key has a `direct` entry of the map selects only those tests, and every other own path takes the rule it takes without it; a
// `tier: direct` line comes before the selected lines. Without `--own-files`, nothing of this runs and the map is never read.
// A run that selects a file of NESTING_FILES (one that runs the suite again inside its TMPDIR) under a folder over nestedTmpLimit prints one `nested run root:` line and runs on unchanged.
// `DEVKIT_TRAIN_REPORT_DIR`, when set, names a folder that gets `test-suite-<pid>.json`, each failing test's file, name and error, with each failing file's TAP (train-failure-record D-2); no test file sees the variable.
// `DEVKIT_TEST_CONCURRENCY` (a whole number from 1) is a ceiling on the files at once: a conducted roadmap run sets it through `roadmap-loop.mjs test-run` (helper-conductor D-25); any other value is ignored.
// A run that starts a test file first takes a slot of the machine's test slots (`plugins/openspec/hooks/test-slots.mjs`): the whole-suite
// slot for a whole run, else one of 2 gate slots, as `@train` when DEVKIT_TRAIN_REPORT_DIR is set or on a train branch. While the slot is
// taken it prints one `devkit-test:` line naming the holder and waits. Under a slot of a process above it, it takes none. It gives its own
// back on every end. A checkout with no plugins/openspec/hooks/deliver-check.mjs takes no slot.
// Exit codes: 0 green, or no test selected; 1 a failed file (a named file, or a selected one of --own-files, where a name or skip pattern leaves no
// test to run is one), a leftover, a refused import, a refused map, no test file or a ledger of test slots that fails before the first file; 2 a usage error;
// 130 after SIGINT; 143 after SIGTERM; 129 after SIGHUP.
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, rmdirSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism, loadavg, tmpdir } from 'node:os';
import { basename, dirname, join, posix, relative, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// The folders the suite reads, relative to the root: those whose tests the old command ran. The other tests of plugins/compozy and
// those of plugins/panel stay out (ADR 0026 decision 6).
const SUITE_FOLDERS = [
  'plugins/openspec/hooks',
  'plugins/openspec/skills/devkit/scripts',
  'plugins/core/skills/review-change/scripts',
  'plugins/compozy/kit/scripts',
];
const TEST_FILE = /\.test\.mjs$/;
const FIXTURES_FILE = /(?:^|-)fixtures\.mjs$/; // test-fixtures.mjs and every <name>-fixtures.mjs
const IMPORTED_TEST_FILE = /(?:\bfrom\s*|^\s*import\s*|\bimport\s*\(\s*)['"]([^'"]*\.test\.mjs)['"]/;
const FIXTURES = 'plugins/openspec/hooks/test-fixtures.mjs';
const USAGE = 'usage: node scripts/test-suite.mjs [--concurrency=<n>] [--reporter=<name>] [--test-name-pattern=<re>] [--test-skip-pattern=<re>] [--own-files [--direct]] [<test file>...]\n'
  + '  by default three quarters of the cores run at once and a new file waits while the load average is at or above the core count; --concurrency=<n> fixes the pool and turns the wait off\n'
  + '  --direct (with --own-files): the phase gates\' tier, an own file with a direct entry of the map runs only its own tests';
const LOAD_POLL_MS = 1000; // how often a held start reads the load again, when no file ends first
const STOP_WAIT_MS = 10_000;
const LEFT_NAMES_SHOWN = 10;
const REPORT_VARIABLE = 'DEVKIT_TRAIN_REPORT_DIR';
const DELIVER_CHECK = 'plugins/openspec/hooks/deliver-check.mjs';
const SIGNAL_EXIT = { SIGINT: 130, SIGTERM: 143, SIGHUP: 129 };
const FAIL_OUTPUT_LINES = 20; // what the report keeps of the output of a failed file that named no failing test
export const SOCKET_PATH_MAX_BYTES = 103; // the longest Unix socket path both platforms take: macOS sun_path holds 104 with the terminator, Linux 108
export const SOCKET_TAIL_BYTES = 29; // /devkit-ch-XXXXXX (17) + /daemon.sock (12): the deepest socket a suite test binds (test-fixtures.mjs daemon)
export const RUN_ROOT_NAME_BYTES = 20; // /devkit-suite-XXXXXX, the run root's own name
export const SHORT_TMP = '/tmp'; // the folder whose real path (/private/tmp on macOS) holds the run root when TMPDIR does not fit

export class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
  }
}

const slashed = (path) => path.split(sep).join('/');

// Every file under `folder` (absolute) for which `keep(name)` holds, as paths relative to `root` with `/`, no node_modules.
function walk(root, folder, keep) {
  const found = [];
  let entries;
  try {
    entries = readdirSync(folder, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return found;
    throw new UsageError(`cannot read ${slashed(relative(root, folder))}: ${error.message}`);
  }
  for (const entry of entries) {
    if (entry.name === 'node_modules') continue;
    const path = join(folder, entry.name);
    if (entry.isDirectory()) found.push(...walk(root, path, keep));
    else if (keep(entry.name)) found.push(slashed(relative(root, path)));
  }
  return found;
}

export function suiteFiles(root = ROOT) {
  return SUITE_FOLDERS.flatMap((folder) => walk(root, join(root, folder), (name) => TEST_FILE.test(name))).sort();
}

// `{ file, line, spec }` of every line of a *.test.mjs or a fixtures module under <root>/plugins that imports a *.test.mjs, sorted.
export function testImports(root = ROOT) {
  const found = [];
  for (const file of walk(root, join(root, 'plugins'), (name) => TEST_FILE.test(name) || FIXTURES_FILE.test(name))) {
    let text;
    try {
      text = readFileSync(join(root, file), 'utf8');
    } catch (error) {
      throw new UsageError(`cannot read ${file}: ${error.message}`);
    }
    text.split('\n').forEach((line, at) => {
      const hit = IMPORTED_TEST_FILE.exec(line);
      if (hit) found.push({ file, line: at + 1, spec: hit[1] });
    });
  }
  return found.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
}

const underSuiteFolder = (path) => SUITE_FOLDERS.some((folder) => path.startsWith(`${folder}/`));
const hasKey = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const byPath = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Whether an own path makes the scanners run (S8): under plugins/ (G1), not under node_modules (G2), a test file (G3) or a fixtures
// module (G4), kept or deleted.
const scanned = (path) => path.startsWith('plugins/') && !path.split('/').includes('node_modules') && (TEST_FILE.test(path) || FIXTURES_FILE.test(path.split('/').pop()));

// The map key that covers `path`: the exact key, else the longest folder key (one that ends in `/`) that is a prefix of it; null when none.
function coveringKey(files, path) {
  if (hasKey(files, path)) return path;
  let found = null;
  for (const key of Object.keys(files)) {
    if (key.endsWith('/') && path.startsWith(key) && (found === null || key.length > found.length)) found = key;
  }
  return found;
}

// The suite test files an own-path list selects (the header names the record): `{ kind: 'files', files:
// [{ file, by }] }`, `{ kind: 'whole', reason }` or `{ kind: 'none', count }`. `own` is the sorted own paths, `exists(path)` tells whether
// a path is on disk and `uses` maps each shared helper to the suite tests that use it (sharedUses). Each own path takes the first rule
// that matches: S1 a suite test, S2 a deleted one, S3 a shared helper, S4 a map entry, S5 openspec/, S6 docs, S7 anything else.
// S8, after the rule a path took: a test file or a fixtures module under plugins/, kept or deleted, also selects every test of the map's
// `scanners` (ADR 0037: the tests that read every test file and fixtures module under plugins/). `tier` is 'full' (the default) or
// 'direct' (ADR 0037 decision 5): in the direct tier, D-R2, a path whose S4 key is its own exact key with a `direct` entry selects
// only that entry's tests; every other rule is the full tier's.
// `base` is null or a reader `{ ref, map(), named(path) }` of origin/<base> (ADR 0050): the rule DP, at S4 with an empty
// list and at S7, for an own path absent from disk. It takes the tests the base map names for the path (its exact key, else its longest
// folder key; in the direct tier the `direct` entry of an exact key), then the suite tests whose text at the base holds the path, and leaves
// the path uncovered, so the whole suite, only when both find nothing or git fails. `deleted` lists the paths a rule took.
export function selectTests({ own, map, suite, exists, uses, tier = 'full', base = null }) {
  const slow = new Set(map.slow);
  const picked = new Map(); // test file -> the own paths that selected it
  const add = (file, path) => {
    if (!picked.has(file)) picked.set(file, new Set());
    picked.get(file).add(path);
  };
  const uncovered = [];
  const deleted = []; // the paths the rule DP took, with how
  const unresolved = []; // the deleted paths DP found nothing for
  let failure = null; // why a search failed, once one has
  const takeDeleted = (path) => {
    const read = base.map();
    if (isObject(read.map) && isObject(read.map.files)) {
      const key = coveringKey(read.map.files, path);
      if (key !== null) {
        const direct = tier === 'direct' && key === path && isObject(read.map.direct) && hasKey(read.map.direct, path) && Array.isArray(read.map.direct[path]);
        const list = direct ? read.map.direct[path] : read.map.files[key];
        const kept = Array.isArray(list) ? list.filter((file) => typeof file === 'string' && suite.includes(file)) : [];
        if (kept.length) {
          for (const file of kept) add(file, path);
          deleted.push({ path, rule: 'entry', key, ref: base.ref });
          return;
        }
      }
    }
    if (failure === null) {
      const found = base.named(path);
      if (found.error) {
        failure = found.error;
      } else {
        const kept = found.tests.filter((file) => suite.includes(file));
        if (kept.length) {
          for (const file of kept) add(file, path);
          deleted.push({ path, rule: 'named', ref: base.ref });
          return;
        }
      }
    }
    uncovered.push(path);
    unresolved.push(path);
  };
  const uncover = (path) => (base !== null && !exists(path) ? takeDeleted(path) : uncovered.push(path));
  for (const path of [...own].sort(byPath)) {
    if (suite.includes(path) && exists(path)) { // S1
      add(path, path);
    } else if (TEST_FILE.test(path) && underSuiteFolder(path) && !exists(path)) { // S2
      // a deleted test selects nothing
    } else if (hasKey(map.shared, path)) { // S3
      for (const file of uses.get(path) ?? []) if (!slow.has(file)) add(file, path);
      for (const file of map.shared[path]) add(file, path);
    } else if (coveringKey(map.files, path) !== null) { // S4
      const key = coveringKey(map.files, path);
      const narrowed = tier === 'direct' && key === path && hasKey(map.direct ?? {}, path); // D-R2: G5, G6, G7
      const tests = narrowed ? map.direct[path] : map.files[key];
      if (tests.length === 0) uncover(path); // a key that covers no test covers nothing
      for (const file of tests) add(file, path);
    } else if (path.startsWith('openspec/')) { // S5
      // the change's own records run no test
    } else if (path.endsWith('.md') && !path.startsWith('plugins/')) { // S6
      // docs run no test
    } else { // S7
      uncover(path);
    }
    if (scanned(path)) for (const file of map.scanners ?? []) add(file, path); // S8
  }
  const took = deleted.length ? { deleted } : {};
  if (uncovered.length) {
    let reason = `no entry of scripts/test-map.json covers ${uncovered.join(', ')}`;
    if (unresolved.length) {
      reason += failure === null ? ` (deleted, and no entry or test at ${base.ref} names: ${unresolved.join(', ')})`
        : ` (deleted, and git failed searching ${base.ref} for ${unresolved.join(', ')}: ${failure})`;
    }
    return { kind: 'whole', reason, ...took };
  }
  if (picked.size === 0) return { kind: 'none', count: own.length };
  return { kind: 'files', files: [...picked].sort(([a], [b]) => byPath(a, b)).map(([file, by]) => ({ file, by: [...by].sort(byPath) })), ...took };
}

const RELATIVE_IMPORT = /(?:\bfrom\s*|^\s*import\s*|\bimport\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;

// The repository paths a module imports by a relative specifier (static, side-effect or dynamic), resolved against its folder.
function relativeImports(root, file) {
  let text;
  try {
    text = readFileSync(join(root, file), 'utf8');
  } catch {
    return [];
  }
  const found = [];
  for (const line of text.split('\n')) {
    for (const hit of line.matchAll(RELATIVE_IMPORT)) found.push(posix.join(posix.dirname(file), hit[1]));
  }
  return found;
}

// A `Map` from each shared helper of the map to the sorted suite tests that use it: a test uses a helper when it imports it, or imports a
// shared helper or a test-support module (a `-fixtures.mjs` file under a suite folder) that uses it. The closure goes through those two
// kinds of module only and stops at every other one: a product module that imports a helper does not make its importers users of it.
export function sharedUses(root, map, suite) {
  const shared = new Set(Object.keys(map.shared));
  const follows = (file) => shared.has(file) || (FIXTURES_FILE.test(file.split('/').pop()) && underSuiteFolder(file));
  const users = new Map([...shared].map((helper) => [helper, new Set()]));
  for (const test of suite) {
    const seen = new Set();
    const stack = relativeImports(root, test);
    while (stack.length) {
      const file = stack.pop();
      if (seen.has(file)) continue;
      seen.add(file);
      if (shared.has(file)) users.get(file).add(test);
      if (follows(file)) stack.push(...relativeImports(root, file));
    }
  }
  return new Map([...users].map(([helper, tests]) => [helper, [...tests].sort(byPath)]));
}

export const MAP_FILE = 'scripts/test-map.json';
const MAP_KEYS = ['slow', 'shared', 'files', 'scanners', 'direct'];

// The parsed map of `root`, `{ map }`, or `{ error }` when the file cannot be read or is not JSON (what it is, an object or not, is `mapProblems`'s).
export function readTestMap(root = ROOT) {
  let text;
  try {
    text = readFileSync(join(root, MAP_FILE), 'utf8');
  } catch (error) {
    return { error: `cannot read: ${error.code || error.message}` };
  }
  return parseTestMap(text);
}

// `{ map }` of a map's text, or `{ error }` when it is not JSON; the one parse both the current map and the base map go through.
function parseTestMap(text) {
  try {
    return { map: JSON.parse(text) };
  } catch (error) {
    return { error: `not JSON: ${error.message}` };
  }
}

const GIT_READ = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 };
const firstLine = (text) => String(text ?? '').split('\n').map((line) => line.trim()).find((line) => line !== '') ?? '';

// The reader of the tip of origin/<base> that `selectTests` takes as `base` (ADR 0050): `{ ref, map(), named(path) }`.
// `seam` is `{ execGit, spawnGit }` of guard.mjs (ADR 0041), so the fake git answers both reads as git does. `map()` is `{ map }` or `{ error }`
// and is read once; `named(path)` is `{ tests }`, the suite tests whose text at the base holds the full path (`git grep -F`: a comment counts,
// a basename or a fixtures module does not), or `{ error }` when git failed: any line on standard error is a failure, whatever the status,
// because git reports an unreadable object with `error:` lines and goes on.
export function baseReader(root, base, seam) {
  const ref = `origin/${base}`;
  const rev = `refs/remotes/${ref}`;
  let read = null;
  return {
    ref,
    map() {
      if (read === null) {
        try {
          read = parseTestMap(seam.execGit(['-C', root, 'show', `${rev}:${MAP_FILE}`], GIT_READ));
        } catch (error) {
          read = { error: `cannot read at ${ref}: ${firstLine(error.stderr) || firstLine(error.message)}` };
        }
      }
      return read;
    },
    named(path) {
      const result = seam.spawnGit(['-C', root, 'grep', '-I', '-l', '-z', '-F', '-e', path, rev], GIT_READ);
      if (result.error) return { error: firstLine(result.error.message) };
      const complained = firstLine(result.stderr);
      if (complained) return { error: complained };
      if (result.status === 0) {
        const tests = result.stdout.split('\0').filter((item) => item !== '').map((item) => item.slice(`${rev}:`.length))
          .filter((file) => underSuiteFolder(file) && TEST_FILE.test(file));
        return { tests: [...new Set(tests)].sort(byPath) };
      }
      if (result.status === 1 && result.stdout === '') return { tests: [] };
      return { error: `git grep exited ${result.status}` };
    },
  };
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isStrings = (value) => Array.isArray(value) && value.every((item) => typeof item === 'string');

// The files git tracks under the suite folders and that exist on disk (M5's list), sorted, relative to `root` with `/`; null when git cannot
// tell which files belong: no work tree of `root`'s own (a copy, or a folder inside another repository), a git failure, or no tracked file.
// A file that is untracked or ignored is no repository file, and an own file that no key covers selects the whole suite (S7) anyway.
function trackedSuitePaths(root, env) {
  const git = (args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'ignore'] });
  let listed;
  try {
    if (realpathSync(git(['rev-parse', '--show-toplevel']).trim()) !== realpathSync(root)) return null;
    listed = git(['ls-files', '-z', '--cached', '--', ...SUITE_FOLDERS]);
  } catch {
    return null;
  }
  const found = listed.split('\0').filter((path) => path && statSync(join(root, path), { throwIfNoEntry: false })?.isFile()).sort(byPath);
  return found.length ? found : null;
}

// `[{ entry, why }]`, one per fault of the map (M1 to M8 of the design), none when it holds. `suite` is the suiteFiles() list; the paths the
// map names are looked up under `root`. A map of the wrong shape (M7) gives only the shape's faults: the other checks need the shape. `env`
// reaches only the git calls of M5.
export function mapProblems(root, map, suite, env = process.env) {
  if (!isObject(map)) return [{ entry: 'the map', why: 'is not an object' }];
  const problems = [];
  const problem = (entry, why) => problems.push({ entry, why });
  for (const key of Object.keys(map)) if (!MAP_KEYS.includes(key)) problem(key, `is not a key of the map (${MAP_KEYS.join(', ')})`);
  for (const name of ['slow', 'scanners']) if (hasKey(map, name) && !isStrings(map[name])) problem(name, 'is not an array of strings');
  for (const name of ['shared', 'files', 'direct']) {
    if (!hasKey(map, name)) continue;
    if (!isObject(map[name])) problem(name, 'is not an object');
    else for (const [key, value] of Object.entries(map[name])) if (!isStrings(value)) problem(name === 'direct' ? `direct ${key}` : key, 'is not an array of strings');
  }
  if (problems.length) return problems;

  const slow = map.slow ?? [];
  const shared = map.shared ?? {};
  const files = map.files ?? {};
  const stat = (path) => {
    try {
      return statSync(join(root, path));
    } catch {
      return null;
    }
  };
  const linked = new Set();
  // A path the map names as a test file: it must exist (M1) and be a test file of the suite (M2). A `files` value and a shared link link
  // the test to a key (M6); a slow item only marks it.
  const checkLinks = (entry, paths, links = true) => {
    for (const path of paths) {
      if (links) linked.add(path);
      if (!stat(path)) problem(entry, `names ${path}, which does not exist`);
      else if (!suite.includes(path)) problem(entry, `links ${path}, which is not a test file of the suite`);
    }
  };
  for (const [key, tests] of Object.entries(files)) {
    const found = stat(key.endsWith('/') ? key.slice(0, -1) : key);
    if (!found) problem(key, `names ${key}, which does not exist`);
    else if (key.endsWith('/') && !found.isDirectory()) problem(key, 'is not a folder');
    checkLinks(key, tests);
  }
  for (const [key, tests] of Object.entries(shared)) {
    if (!stat(key)) problem(key, `names ${key}, which does not exist`);
    checkLinks(key, tests);
  }
  checkLinks('slow', slow, false);
  checkLinks('scanners', map.scanners ?? []);
  // M8: a direct entry narrows an exact `files` key (a script, never a folder key) to some of its tests, and links nothing of its own.
  for (const [key, tests] of Object.entries(map.direct ?? {})) {
    if (!hasKey(files, key) || key.endsWith('/')) problem(`direct ${key}`, 'is not an exact key of files');
    else if (tests.length === 0) problem(`direct ${key}`, 'is empty');
    else for (const test of tests) if (!files[key].includes(test)) problem(`direct ${key}`, `names ${test}, which files ${key} does not list`);
  }
  for (const key of [...Object.keys(files), ...Object.keys(shared)]) {
    if (suite.includes(key)) problem(key, 'is a test file of the suite: it selects itself');
  }
  for (const key of Object.keys(shared)) if (hasKey(files, key)) problem(key, 'is both a file entry and a shared helper');
  const covered = (path) => hasKey(shared, path) || coveringKey(files, path) !== null;
  const repoFiles = trackedSuitePaths(root, env) ?? SUITE_FOLDERS.flatMap((folder) => walk(root, join(root, folder), () => true)).sort(byPath);
  for (const path of repoFiles) {
    if (!suite.includes(path) && !covered(path)) problem(path, 'is not covered by the map');
  }
  for (const test of suite) if (!linked.has(test)) problem(test, 'is linked to nothing');
  return problems;
}

// The default pool: three quarters of the cores, at least one (ADR 0037 decision 2).
export function defaultConcurrency(cores) {
  return Math.max(1, Math.floor((cores * 3) / 4));
}

// Whether the pool may start another file: under the cap, and, while it waits on the load, either none of its files runs or the load is
// under the limit. A loaded machine slows the suite and never stalls it.
export function mayStart({ active, cap, load, limit, wait }) {
  return active < cap && (!wait || active === 0 || load < limit);
}

// The arguments, one by one; anything else is a usage error. `wait` is on with the default pool and off with a given --concurrency.
export function parseArgs(argv, root, files) {
  const options = { concurrency: defaultConcurrency(availableParallelism()), wait: true, reporter: 'spec', patterns: [], only: [], ownFiles: false, direct: false };
  for (const arg of argv) {
    const hit = /^(--[a-z-]+)=(.*)$/s.exec(arg);
    if (!arg.startsWith('--')) {
      const rel = slashed(relative(root, resolve(root, arg)));
      if (!files.includes(rel)) throw new UsageError(`not a file of the suite: ${arg}`);
      if (!options.only.includes(rel)) options.only.push(rel);
    } else if (hit && hit[1] === '--concurrency') {
      if (!/^[1-9][0-9]*$/.test(hit[2])) throw new UsageError(`--concurrency takes a whole number from 1: ${arg}`);
      options.concurrency = Number(hit[2]);
      options.wait = false;
    } else if (hit && hit[1] === '--reporter') {
      if (hit[2] === '') throw new UsageError('--reporter takes a name');
      options.reporter = hit[2];
    } else if (hit && (hit[1] === '--test-name-pattern' || hit[1] === '--test-skip-pattern')) {
      if (hit[2] === '') throw new UsageError(`${hit[1]} takes a pattern`);
      options.patterns.push(arg);
    } else if (arg === '--own-files') {
      options.ownFiles = true;
    } else if (arg === '--direct') {
      options.direct = true;
    } else {
      throw new UsageError(`unknown argument: ${arg}`);
    }
  }
  if (options.ownFiles && options.only.length) throw new UsageError('--own-files takes no file argument');
  if (options.direct && !options.ownFiles) throw new UsageError('--direct needs --own-files');
  // A conducted roadmap run caps the files at once of every test run on its machine (helper-conductor D-25): a whole number from 1 is a ceiling, any other value is ignored.
  const ceiling = process.env.DEVKIT_TEST_CONCURRENCY ?? '';
  if (/^[1-9][0-9]*$/.test(ceiling)) options.concurrency = Math.min(options.concurrency, Number(ceiling));
  return options;
}

// The count lines of a child's output (`ℹ tests 3` of the spec reporter, `# tests 3` of the tap one); the last one wins.
function counts(output) {
  const found = {};
  for (const line of output.split('\n')) {
    const hit = /^(?:ℹ|#) (tests|pass|fail) (\d+)\s*$/.exec(line);
    if (hit) found[hit[1]] = Number(hit[2]);
  }
  return 'tests' in found && 'pass' in found && 'fail' in found ? found : null;
}

function leftNames(folder) {
  try {
    return readdirSync(folder).sort();
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function removeEmpty(path) {
  try {
    rmdirSync(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function removeTree(path) {
  rmSync(path, { recursive: true, force: true, maxRetries: 3 });
}

// The longest run root, in bytes: the socket limit less the socket tail and the file's place (a slash and at least two digits).
export function runRootLimit(fileCount) {
  return SOCKET_PATH_MAX_BYTES - SOCKET_TAIL_BYTES - placeBytes(fileCount);
}

// The bytes of a file's place under the run root, its slash included: at least two digits.
export function placeBytes(fileCount) {
  return 1 + Math.max(2, String(fileCount - 1).length);
}

// The bytes of a run root made under the real path `realBase` (bytes, not characters): the one place that adds its name.
export function runRootBytes(realBase) {
  return Buffer.byteLength(realBase) + RUN_ROOT_NAME_BYTES;
}

// Whether a run root made under the real path `realBase` fits `limit` (runRootLimit of the file count).
export function runRootFits(realBase, limit) {
  return runRootBytes(realBase) <= limit;
}

export const NESTED_BASE_BYTES = 16; // /devkit-b-XXXXXX: the base start() of plugins/openspec/hooks/test-suite.test.mjs gives a nested run
export const NESTED_RUN_ROOT_BYTES = NESTED_BASE_BYTES + RUN_ROOT_NAME_BYTES; // 36: what a nested run adds under a file's TMPDIR before its own place
export const NESTING_FILES = ['plugins/openspec/hooks/test-suite.test.mjs']; // the suite files that run the suite again inside their TMPDIR

// The longest real folder, in bytes, whose run root leaves room for a nested run root: the nested run's limit is runRootLimit(1) (a nested tree holds fewer than 101 files).
export function nestedTmpLimit(fileCount) {
  return runRootLimit(1) - NESTED_RUN_ROOT_BYTES - placeBytes(fileCount) - RUN_ROOT_NAME_BYTES;
}

// Whether a run root made under the real path `realBase` leaves room for a nested run root (bytes, not characters).
export function nestedRunRootFits(realBase, fileCount) {
  return Buffer.byteLength(realBase) <= nestedTmpLimit(fileCount);
}

// The one warning line of a run that chose a file of NESTING_FILES under a folder too long for its nested run roots, else null.
export function nestedRunRootLine({ runRoot, chosen, fileCount }) {
  const nesting = NESTING_FILES.filter((file) => chosen.includes(file));
  const folder = dirname(runRoot);
  if (nesting.length === 0 || nestedRunRootFits(folder, fileCount)) return null;
  const max = nestedTmpLimit(fileCount);
  return `nested run root: TMPDIR ${folder} takes ${Buffer.byteLength(folder)} bytes, over ${max}, so the run roots ${nesting.join(', ')} makes inside its TMPDIR would put Unix socket paths over ${SOCKET_PATH_MAX_BYTES} bytes; shorten TMPDIR to ${max} bytes or fewer`;
}

function failure(shown, error) {
  return { shown, reason: `cannot be used: ${error.code || error.message}` };
}

// Makes the run root under `folder` when it fits `limit` and can be written; else says why not. Nothing is written to a folder that does not fit.
function tryRunRoot(folder, limit) {
  let real;
  try {
    real = realpathSync(folder);
  } catch (error) {
    return failure(folder, error);
  }
  if (!runRootFits(real, limit)) {
    return { shown: real, reason: `its run root would take ${runRootBytes(real)} bytes, over ${limit}, and a Unix socket path under it would pass ${SOCKET_PATH_MAX_BYTES} bytes` };
  }
  try {
    return { runRoot: mkdtempSync(join(real, 'devkit-suite-')) };
  } catch (error) {
    return failure(real, error);
  }
}

// The run root: under the real `tmp` when it fits, else under the real `short`, else a UsageError. `line` says where and why when `tmp` was not used.
export function makeRunRoot({ tmp, short, limit }) {
  const first = tryRunRoot(tmp, limit);
  if (first.runRoot) return { runRoot: first.runRoot, line: null };
  const second = tryRunRoot(short, limit);
  if (second.runRoot) return { runRoot: second.runRoot, line: `run root: ${second.runRoot} (TMPDIR ${first.shown}: ${first.reason})` };
  throw new UsageError(`no folder can hold the run root: TMPDIR ${first.shown}: ${first.reason}; ${second.shown}: ${second.reason}`);
}

// How many tests the runner ran, read from the lines `scripts/test-suite-ran.mjs` wrote (D-1): one JSON `{ name, nesting }` per counted test.
// The line the runner makes for the file itself when a pattern leaves nothing to run (nesting 0, named after the file) is not a test; a text
// that is empty, unreadable or not JSON counts 0.
export function testsRan(text, file) {
  if (typeof text !== 'string') return 0;
  let count = 0;
  for (const line of text.split('\n')) {
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (event === null || typeof event !== 'object') continue;
    if (event.nesting === 0 && event.name === file) continue;
    count += 1;
  }
  return count;
}

// The failing tests of a file, read from the lines `scripts/test-suite-failed.mjs` wrote (train-failure-record D-2): one JSON
// `{ name, error }` each. A line that is not such an object (a last line cut by a killed child) is skipped.
export function failedTests(text) {
  const tests = [];
  for (const line of text.split('\n')) {
    let value;
    try {
      value = JSON.parse(line);
    } catch {
      continue;
    }
    if (typeof value?.name === 'string' && typeof value.error === 'string') tests.push({ name: value.name, error: value.error });
  }
  return tests;
}

const shownLeft = (left) => {
  const more = left.length - LEFT_NAMES_SHOWN;
  return `${left.slice(0, LEFT_NAMES_SHOWN).join(', ')}${more > 0 ? `, and ${more} more` : ''}`;
};

const lastLines = (output) => output.replace(/\n$/, '').split('\n').slice(-FAIL_OUTPUT_LINES).join('\n');

// What the report says of a file that failed or left something: its failing tests, and its TAP copied into the report folder. `stem` is
// the path of the file's reporter outputs without their extension. A child that never started wrote neither. An error is kept in
// `report` and said once, at the end: the report never changes the run's result.
function fileReport(report, stem, { status, left, output }) {
  let failed = [];
  let tap = null;
  try {
    if (existsSync(`${stem}.failed`)) failed = failedTests(readFileSync(`${stem}.failed`, 'utf8'));
    if (existsSync(`${stem}.tap`)) {
      const folder = join(report.dir, report.name);
      if (!existsSync(folder)) mkdirSync(folder); // never recursive: the runner does not make the report folder
      const path = `${report.name}/${posix.basename(slashed(stem))}.tap`;
      copyFileSync(`${stem}.tap`, join(report.dir, path));
      tap = path;
    }
  } catch (error) {
    report.error ??= error;
  }
  if (status === 'LEFT') failed.push({ name: null, error: `left in its TMPDIR: ${shownLeft(left)}` });
  else if (failed.length === 0) failed.push({ name: null, error: lastLines(output) });
  return { failed, tap };
}

// Writes the report of a run that ended: version 1, the tests and the TAP files sorted by file.
function writeReport(report, results) {
  const sorted = [...results].sort((a, b) => (a.file < b.file ? -1 : 1));
  const tests = sorted.flatMap(({ file, failed = [] }) => failed.map(({ name, error }) => ({ file, name, error })));
  const taps = sorted.filter((result) => result.tap).map(({ file, tap }) => ({ file, path: tap }));
  try {
    writeFileSync(join(report.dir, `${report.name}.json`), `${JSON.stringify({ version: 1, tests, taps })}\n`);
  } catch (error) {
    report.error ??= error;
  }
  if (report.error) process.stderr.write(`report: ${report.error.message}\n`);
}

// The user settings a developer carries in the shell or in the settings `env` (the Claude Code session id too, whose transcript a script would read): a test file reads none of them from the ambient
// environment, it sets the ones it needs (CONTRIBUTING.md). `DEVKIT_SUITE_GIT` is the runner's own and stays.
const USER_SETTING_VARIABLES = ['DEVKIT_CLAIM_STALE_MS', 'DEVKIT_STATE_DIR', 'DEVKIT_HOOK_LOG', 'DEVKIT_TRAIN_IDLE_MS', 'DEVKIT_POLL_SECONDS', 'DEVKIT_HOST', 'DEVKIT_TEST_CONCURRENCY', 'CLAUDE_CODE_SESSION_ID'];
const USER_SETTING_PREFIX = 'CLAUDE_PLUGIN_OPTION_';

function runFile(file, place, options, root, runRoot, running, judged = false) {
  const folder = join(runRoot, String(place).padStart(2, '0')); // the place alone: a Unix socket path under it must stay short (runRootLimit)
  mkdirSync(folder);
  const env = { ...process.env, TMPDIR: folder };
  if (options.realGit) env.DEVKIT_SUITE_GIT = 'real'; // a train branch's whole run is the real-git run (ADR 0041 D-6, D-10)
  for (const name of Object.keys(env)) if (USER_SETTING_VARIABLES.includes(name) || name.startsWith(USER_SETTING_PREFIX)) delete env[name];
  delete env[REPORT_VARIABLE]; // the run's own: a test that runs a suite or a departure must not write into this run's report
  delete env.NODE_TEST_CONTEXT; // a nested `node --test` would otherwise act as a child runner and write serialized reports
  const ranFile = `${folder}.ran`; // the reporters' outputs sit beside the file's TMPDIR, so the leftover check does not see them
  const reporter = (name, destination) => [`--test-reporter=${name}`, `--test-reporter-destination=${destination}`];
  const own = (script) => new URL(script, import.meta.url).href;
  const added = [
    ...(judged ? reporter(own('./test-suite-ran.mjs'), ranFile) : []),
    ...(options.report ? [...reporter('tap', `${folder}.tap`), ...reporter(own('./test-suite-failed.mjs'), `${folder}.failed`)] : []),
  ];
  // Node takes a lone reporter with no destination; beside others every one names its own.
  const reporters = added.length ? [...reporter(options.reporter, 'stdout'), ...added] : [`--test-reporter=${options.reporter}`];
  // Three or more reporters raise Node's MaxListenersExceededWarning in the runner process itself, where a --import preload never runs; silence that one type.
  const quiet = added.length ? ['--disable-warning=MaxListenersExceededWarning'] : [];
  const args = [...quiet, '--test', ...reporters, ...options.patterns, file];
  const startedAt = Date.now();
  process.stdout.write(`start ${file}\n`);
  return new Promise((done) => {
    let output = '';
    let child;
    let finished = false;
    const finish = (code, signal) => {
      if (finished) return;
      finished = true;
      running.delete(file);
      const left = leftNames(folder);
      if (left.length) removeTree(folder);
      else removeEmpty(folder);
      let none = false;
      if (judged) {
        let text = '';
        try {
          text = readFileSync(ranFile, 'utf8');
        } catch {
          text = '';
        }
        none = testsRan(text, file) === 0;
      }
      const failed = code !== 0 || signal !== null || none;
      const status = failed ? 'FAIL' : left.length ? 'LEFT' : 'pass';
      const seconds = (Date.now() - startedAt) / 1000;
      if (output && !output.endsWith('\n')) output += '\n';
      process.stdout.write(`=== ${file}\n${output}=== ${file}: ${status} ${seconds.toFixed(1)}s\n`);
      const reported = options.report && status !== 'pass' ? fileReport(options.report, folder, { status, left, output }) : {};
      done({ file, status, seconds, left, none, counts: counts(output), ...reported });
    };
    try {
      child = spawn(process.execPath, args, { cwd: root, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      output = `${error.message}\n`;
      finish(1, null);
      return;
    }
    running.set(file, child);
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.on('error', (error) => {
      output += `${error.message}\n`;
      if (child.pid === undefined) finish(1, null); // never started: no close event follows
    });
    child.on('close', finish);
  });
}

// Starts files in `order` while `mayStart` says so; stops starting after `state.signal` is set. `pace` is
// { cap, wait, limit, readLoad, pollMs, say }: a start held only by the load says one `hold:` line (once per hold) and is asked again
// after `pollMs` or when a file ends, whichever comes first.
export function runPool(order, pace, state, runOne) {
  return new Promise((resolvePool) => {
    const results = [];
    let next = 0;
    let active = 0;
    let holding = false;
    let timer = null;
    const pump = () => {
      clearTimeout(timer);
      timer = null;
      while (!state.signal && next < order.length) {
        const load = pace.readLoad();
        if (!mayStart({ active, cap: pace.cap, load, limit: pace.limit, wait: pace.wait })) {
          if (active < pace.cap && !holding) {
            holding = true;
            pace.say(`hold: load ${load.toFixed(1)} at or above ${pace.limit}, ${active} running`);
          }
          timer = setTimeout(pump, pace.pollMs);
          break;
        }
        holding = false;
        const file = order[next];
        next += 1;
        active += 1;
        runOne(file).then((result) => {
          results.push(result);
          active -= 1;
          pump();
        });
      }
      if (active === 0 && (state.signal || next >= order.length)) {
        clearTimeout(timer);
        resolvePool(results);
      }
    };
    pump();
  });
}

function killGroup(child, signal) {
  try {
    process.kill(-child.pid, signal);
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}

function summary(results, seconds, concurrency, patterns = []) {
  const lines = [];
  for (const result of [...results].sort((a, b) => (a.file < b.file ? -1 : 1))) {
    let line = `${result.status} ${result.seconds.toFixed(1)}s ${result.file}`;
    if (result.none) line += ` no test ran under ${patterns.join(' ')}`;
    if (result.left.length) { // LEFT, or FAIL with something left too
      line += ` left: ${shownLeft(result.left)}`;
    }
    lines.push(line);
  }
  const sum = (key) => (results.every((r) => r.counts) ? String(results.reduce((total, r) => total + r.counts[key], 0)) : '?');
  lines.push(`suite: ${results.length} files, ${sum('tests')} tests, ${sum('pass')} pass, ${sum('fail')} fail, ${seconds.toFixed(1)}s, concurrency ${concurrency}`);
  return lines.join('\n');
}

function isEntry(argv1) {
  try {
    return realpathSync(argv1) === fileURLToPath(import.meta.url);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }
}

// The hook modules of the checkout `root`: `deliver` is deliver-check.mjs by its path there, `beside(name)` a module of the folder its
// real path is in.
async function hookModules(root) {
  const deliverPath = join(root, DELIVER_CHECK);
  const deliver = await import(pathToFileURL(deliverPath).href);
  const beside = (name) => import(pathToFileURL(join(dirname(realpathSync(deliverPath)), name)).href);
  return { deliver, beside };
}

// This run's part in the machine's test slots, `kind` 'suite' or 'gate'. `take` returns once the run may start its files: at once under a
// slot of a process above this one, else when its own slot is taken; `signal` ends a wait. `give` removes what the run recorded in the
// ledger, once, and only when it asked for a slot of its own.
async function machineSlot(root, kind) {
  const { deliver, beside } = await hookModules(root);
  const [slots, runFile, changeLoop] = await Promise.all(['test-slots.mjs', 'run-file.mjs', 'change-loop.mjs'].map(beside));
  let asked = false;
  return {
    async take(signal) {
      const plan = slots.callerPlan({ ledger: slots.readSlots(), ancestors: slots.ancestorPids(), kind });
      if (plan.under !== null) return;
      const train = Boolean(process.env[REPORT_VARIABLE]) || deliver.TRAIN_BRANCH.test(deliver.currentBranch(root, process.env));
      const clone = realpathSync(changeLoop.mainRoot(root));
      asked = true;
      await slots.waitForSlot({
        owner: train ? '@train' : basename(root), kind, clone, pid: process.pid, gates: runFile.DEFAULT_GATES, callers: plan.drop,
        sleep: (ms) => delay(ms, undefined, { signal }),
      });
    },
    give() {
      if (!asked) return;
      asked = false;
      slots.releaseSlots({ pid: process.pid });
    },
  };
}

// What `--own-files` runs: the result of selectTests, or `whole` when the branch is a train branch or git cannot tell the own files. The own
// files, the branch and the train pattern come from deliver-check.mjs; a whole run loads it only for its slot, and a checkout without it
// takes none. `tier` is selectTests's;
// a train branch or a git failure gives the whole suite in both tiers.
async function selectOwn(root, map, files, tier) {
  const { deliver, beside } = await hookModules(root);
  const guard = await beside('guard.mjs'); // the module deliver-check.mjs imports, so the same seam
  const branch = deliver.currentBranch(root, process.env);
  if (deliver.TRAIN_BRANCH.test(branch)) return { kind: 'whole', reason: `${branch} is a train branch`, train: true };
  let own;
  try {
    own = deliver.branchOwnPaths(root, deliver.gitFacts(root, { base: deliver.stalenessBase(root, process.env) }));
  } catch (error) {
    own = { base: null, why: `git cannot tell the own files: ${String(error.message).split('\n')[0]}` };
  }
  if (own.why) return { kind: 'whole', reason: own.why };
  return selectTests({ own: own.paths, map: { slow: [], shared: {}, files: {}, scanners: [], direct: {}, ...map }, suite: files, exists: (path) => existsSync(join(root, path)), uses: sharedUses(root, { shared: {}, ...map }, files), tier, base: baseReader(root, own.base, guard) });
}

const DIRECT_TIER_LINE = 'tier: direct (the phase gates; the full --own-files runs at the evidence gate)';

// The lines that say what a selection runs (D-6); `none` has its own line and no run. The direct tier puts its `tier:` line first.
function selectionLines(selection, tier = 'full') {
  const head = tier === 'direct' ? [DIRECT_TIER_LINE] : [];
  if (selection.kind === 'whole') return [...head, ...deletedLines(selection), `selected the whole suite: ${selection.reason}`];
  if (selection.kind === 'none') return [...head, selection.count === 0 ? 'selected no test file: no own file' : `selected no test file: ${selection.count} own files, none maps to a test`];
  return [...head, ...deletedLines(selection), ...selection.files.map(({ file, by }) => `selected ${file} by ${by.join(', ')}`)];
}

// One line per deleted own path a base rule took (ADR 0050), before the selected lines.
function deletedLines(selection) {
  return (selection.deleted ?? []).map(({ path, rule, key, ref }) => (rule === 'entry'
    ? `deleted ${path}: the entry ${key} of scripts/test-map.json at ${ref}`
    : `deleted ${path}: named by tests at ${ref}`));
}

export async function main(argv, root = ROOT, short = SHORT_TMP) {
  let options;
  let order;
  let made;
  let nested = null;
  let selection = null;
  let tier = 'full';
  let judgedFiles = new Set();
  const reportDir = process.env[REPORT_VARIABLE];
  const report = reportDir ? { dir: reportDir, name: `test-suite-${process.pid}`, error: null } : null;
  try {
    const switched = process.env.DEVKIT_SUITE_GIT;
    if (switched !== undefined && switched !== '' && switched !== 'real') throw new UsageError(`DEVKIT_SUITE_GIT takes real or nothing: ${switched}`); // ADR 0041 D-6: before any file runs
    const files = suiteFiles(root);
    options = parseArgs(argv, root, files);
    const refused = testImports(root);
    if (refused.length) {
      for (const { file, line, spec } of refused) {
        process.stderr.write(`${file}:${line}: imports ${spec}, a test file; move what it needs to a module that holds no test (in devkit-openspec, ${FIXTURES}) and import that\n`);
      }
      process.stderr.write(`refused: ${refused.length} test-file imports\n`);
      return 1;
    }
    if (options.ownFiles) {
      const found = readTestMap(root);
      const problems = found.error ? [{ entry: null, why: found.error }] : mapProblems(root, found.map, files);
      if (problems.length) {
        for (const { entry, why } of problems) process.stderr.write(`${MAP_FILE}: ${entry === null ? '' : `${entry}: `}${why}\n`);
        process.stderr.write(`refused: ${problems.length} test map problems\n`);
        return 1;
      }
      tier = options.direct ? 'direct' : 'full';
      selection = await selectOwn(root, found.map, files, tier);
      if (selection.kind === 'none') {
        process.stdout.write(`${selectionLines(selection, tier).join('\n')}\n`);
        if (report) writeReport(report, []);
        return 0;
      }
    }
    options.realGit = selection?.train === true;
    options.report = report;
    judgedFiles = options.patterns.length === 0 ? new Set()
      : new Set(selection?.kind === 'files' ? selection.files.map(({ file }) => file) : options.only); // a whole-suite run is not judged (D-3)
    const chosen = selection?.kind === 'files' ? selection.files.map(({ file }) => file) : options.only.length ? options.only : files;
    if (chosen.length === 0) {
      process.stderr.write(`no test file under ${SUITE_FOLDERS.join(', ')}\n`);
      return 1;
    }
    order = chosen
      .map((file) => ({ file, place: files.indexOf(file), size: statSync(join(root, file)).size }))
      .sort((a, b) => b.size - a.size || (a.file < b.file ? -1 : 1));
    made = makeRunRoot({ tmp: tmpdir(), short, limit: runRootLimit(files.length) });
    nested = nestedRunRootLine({ runRoot: made.runRoot, chosen, fileCount: files.length });
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    process.stderr.write(`${error.message}\n${USAGE}\n`);
    return 2;
  }

  const { runRoot, line } = made;
  if (line) process.stdout.write(`${line}\n`);
  if (nested) process.stdout.write(`${nested}\n`);
  if (selection) process.stdout.write(`${selectionLines(selection, tier).join('\n')}\n`);
  const running = new Map(); // file -> child
  const waiting = new AbortController();
  const state = { signal: null };
  let stillRunning = [];
  const interrupt = (signal) => {
    if (state.signal) return;
    state.signal = signal;
    waiting.abort(); // ends a wait for a slot at once
    stillRunning = [...running.keys()];
    for (const child of running.values()) killGroup(child, 'SIGTERM');
    setTimeout(() => {
      for (const child of running.values()) killGroup(child, 'SIGKILL');
    }, STOP_WAIT_MS).unref();
  };
  const onInt = () => interrupt('SIGINT');
  const onTerm = () => interrupt('SIGTERM');
  const onHup = () => interrupt('SIGHUP');
  process.on('SIGINT', onInt);
  process.on('SIGTERM', onTerm);
  process.on('SIGHUP', onHup);

  let slot = null;
  let startedAt;
  const places = new Map(order.map(({ file, place }) => [file, place]));
  let results;
  try {
    if (existsSync(join(root, DELIVER_CHECK))) {
      const whole = selection?.kind === 'whole' || (!options.ownFiles && options.only.length === 0);
      slot = await machineSlot(root, whole ? 'suite' : 'gate');
      try {
        await slot.take(waiting.signal);
      } catch (error) {
        if (error.name !== 'AbortError') {
          process.stderr.write(`devkit-test: the test-slot ledger cannot be used: ${firstLine(error.message)}\n`);
          try { slot.give(); } catch { /* the line above already says why the ledger failed */ }
          return 1;
        }
      }
    }
    startedAt = Date.now(); // the summary's seconds leave the wait out
    const pace = {
      cap: options.concurrency, wait: options.wait, limit: availableParallelism(), readLoad: () => loadavg()[0], pollMs: LOAD_POLL_MS,
      say: (line) => process.stdout.write(`${line}\n`),
    };
    results = await runPool(order.map(({ file }) => file), pace, state,
      (file) => runFile(file, places.get(file), options, root, runRoot, running, judgedFiles.has(file)));
  } finally {
    try {
      slot?.give();
    } catch (error) {
      process.stderr.write(`devkit-test: the test slot could not be given back: ${firstLine(error.message)}\n`);
    }
    process.off('SIGINT', onInt);
    process.off('SIGTERM', onTerm);
    process.off('SIGHUP', onHup);
    removeTree(runRoot);
  }
  if (state.signal) {
    process.stdout.write(`interrupted; still running: ${stillRunning.join(', ')}\n`);
    return SIGNAL_EXIT[state.signal];
  }
  process.stdout.write(`${summary(results, (Date.now() - startedAt) / 1000, options.concurrency, options.patterns)}\n`);
  if (report) writeReport(report, results);
  return results.every((result) => result.status === 'pass') ? 0 : 1;
}

// `import.meta.url` is the real path, so a start through a symlink (macOS /tmp and /var are links) compares by real path.
if (process.argv[1] && isEntry(process.argv[1])) {
  process.exitCode = await main(process.argv.slice(2));
}
