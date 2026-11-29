// node scripts/test-suite.mjs plugins/openspec/hooks/git-seam.test.mjs
// git-seam-tests (D-1, D-4, D-11): the seam every git spawn of the pack goes through, and the check that no script spawns git outside it.
// Invariants: with no runner installed the seam is `spawnSync('git')` / `execFileSync('git')` unchanged, and a runner installed by `useGit`
// reaches every module and every copy of the block in the process (S-1 to S-4, layer: the seam block of guard.mjs); no production script
// spawns git outside the seam, the copies equal the block, and no production script can reach the fake (C-1 to C-11, H-1, layer: the
// source text of every production script). Suite: this file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { spawnGit, execGit, useGit } from './guard.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

// A real repository with one commit, made with the real git on purpose: the seam's reference is the real program.
function realRepo() {
  const root = tmpFolder('devkit-git-seam-');
  const run = (...args) => execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t.t', ...args], { stdio: 'ignore' });
  run('init', '-q', '-b', 'main');
  writeFileSync(join(root, 'a.txt'), 'a\n');
  run('add', '-A');
  run('commit', '-q', '-m', 'one');
  return root;
}

const OPTIONS = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] };

test('git-seam-tests S-1 spawnGit with no runner gives the status, stdout and stderr of spawnSync git, for a passing and a failing call', () => {
  const root = realRepo();
  for (const args of [['-C', root, 'rev-parse', '--abbrev-ref', 'HEAD'], ['-C', root, 'rev-parse', '--verify', '-q', 'nope'], ['-C', root, 'no-such-subcommand']]) {
    const direct = spawnSync('git', args, OPTIONS);
    const seamed = spawnGit(args, OPTIONS);
    assert.equal(seamed.status, direct.status, args.join(' '));
    assert.equal(seamed.stdout, direct.stdout, args.join(' '));
    assert.equal(seamed.stderr, direct.stderr, args.join(' '));
  }
  assert.equal(spawnGit(['-C', root, 'rev-parse', '--abbrev-ref', 'HEAD'], OPTIONS).stdout, 'main\n', 'the passing call answered');
});

test('git-seam-tests S-2 execGit gives the output of execFileSync git and, on failure, an error with its status, stderr and message', () => {
  const root = realRepo();
  const ok = ['-C', root, 'rev-parse', '--abbrev-ref', 'HEAD'];
  assert.equal(execGit(ok, OPTIONS), execFileSync('git', ok, OPTIONS));
  const bad = ['-C', root, 'no-such-subcommand'];
  let expected;
  assert.throws(() => execFileSync('git', bad, OPTIONS), (e) => { expected = e; return true; });
  assert.throws(() => execGit(bad, OPTIONS), (e) => {
    assert.equal(e.status, expected.status);
    assert.equal(e.stderr, expected.stderr);
    assert.equal(e.message, expected.message);
    return true;
  });
});

test('git-seam-tests S-3 useGit installs a runner, and its restore puts back the one before, nested', () => {
  const seen = [];
  const runner = (name) => ({
    spawnSync: (args) => { seen.push(`${name}:spawn:${args.join(' ')}`); return { status: 0, stdout: name }; },
    execFileSync: (args) => { seen.push(`${name}:exec:${args.join(' ')}`); return name; },
  });
  const restoreA = useGit(runner('A'));
  assert.equal(spawnGit(['x'], {}).stdout, 'A');
  assert.equal(execGit(['y'], {}), 'A');
  const restoreB = useGit(runner('B'));
  assert.equal(execGit(['z'], {}), 'B');
  restoreB();
  assert.equal(execGit(['w'], {}), 'A', 'the restore of B puts A back');
  restoreA();
  const root = realRepo();
  assert.equal(spawnGit(['-C', root, 'rev-parse', '--abbrev-ref', 'HEAD'], OPTIONS).stdout, 'main\n', 'the restore of A puts real git back');
  assert.deepEqual(seen, ['A:spawn:x', 'A:exec:y', 'B:exec:z', 'A:exec:w']);
});

test('git-seam-tests S-4 a runner installed after a module was imported reaches that module\'s calls, and a copy of guard.mjs in another folder', async () => {
  const folder = tmpFolder('devkit-git-seam-copy-');
  cpSync(join(HERE, 'guard.mjs'), join(folder, 'guard.mjs'));
  const copy = await import(pathToFileURL(join(folder, 'guard.mjs')).href);
  assert.notEqual(copy.spawnGit, spawnGit, 'the copy is its own module');
  const restore = useGit({ spawnSync: () => ({ status: 7, stdout: 'fake' }), execFileSync: () => 'fake-exec' });
  try {
    assert.equal(spawnGit(['a'], {}).status, 7);
    assert.equal(copy.spawnGit(['a'], {}).status, 7, 'the copy reads the same runner');
    assert.equal(copy.execGit(['a'], {}), 'fake-exec');
  } finally {
    restore();
  }
  assert.notEqual(copy.spawnGit(['--version'], OPTIONS).stdout, 'fake', 'real git again after the restore');
});

// ---------------------------------------------------------------- the seam check (D-4)
// Invariant: no production script of the suite's four folders spawns git outside the seam, the block's copies equal guard.mjs's, and no
// production script can reach the fake. Layer: the source text of every production script. The scan is a small tokenizer (strings,
// templates, comments and regular expressions told apart), so a git named in a string or a comment is no spawn.

const REPO_ROOT = join(HERE, '..', '..', '..');
const FOUR_FOLDERS = ['plugins/openspec/hooks', 'plugins/openspec/skills/devkit/scripts', 'plugins/core/skills/review-change/scripts', 'plugins/compozy/kit/scripts'];
const GUARD = 'plugins/openspec/hooks/guard.mjs';
const COPIES = ['plugins/openspec/hooks/machine-probe.mjs', 'plugins/core/skills/review-change/scripts/git-seam.mjs'];
const MARK_START = '// ---- git seam (ADR 0041): every git spawn of the pack goes through here; keep each copy equal';
// The ADR is numbered by hand, so MARK_START is the line the copies carry. A record that was still unnumbered carried `ADR [git-seam-tests]`
// there and the train's join renumbered it, so the marker line is matched with the bracketed id or with any four-digit number.
const MARK_START_PLACEHOLDER = MARK_START.replace('ADR 0041', 'ADR [git-seam-tests]');
const MARK_START_LINE = /^\/\/ ---- git seam \(ADR (?:\[git-seam-tests\]|\d{4})\): every git spawn of the pack goes through here; keep each copy equal$/;
const MARK_END = '// ---- end of the git seam';
const SPAWNERS = new Set(['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync', 'fork']);
const REGEX_AFTER_WORD = new Set(['return', 'typeof', 'case', 'in', 'of', 'else', 'do', 'new', 'throw', 'void', 'delete', 'await', 'yield']);

// Rule 3's table: a spawn whose program is no string. `first` is the first argument as written; each entry allows `times` calls, one by default.
const NON_LITERAL = [
  { file: 'compozy-driver.mjs', first: 'command', reason: 'defaultExec runs the compozy CLI the caller names, never git' },
  { file: 'change-loop.mjs', first: 'command[0]', reason: 'runViewCommand: git goes through the seam above it; any other program of the checker\'s argv runs as it did' },
  { file: 'train-loop.mjs', first: 'command', reason: 'run starts the two Node children of the train; git goes through gitRun and the seam' },
  { file: 'status-line.mjs', first: 'program', reason: 'the injected state command, a Node program' },
  { file: 'compozy-driver.mjs', first: 'bin', reason: 'call runs the compozy binary the context names, never git' },
  { file: 'guard.mjs', first: 'cli.bin', times: 2, reason: 'the openspec CLI the guard found (its --version and status calls), never git' },
];

// D-2's exceptions, each at its line and form.
const EXCEPTIONS = [
  { file: 'install-kit.mjs', line: 114, form: 'diff --no-index', reason: 'compares two files and reads no repository; devkit-compozy cannot import devkit-openspec' },
];

// D-4's table of real-git sites in a file that turns the fake on, passing at their form only (the first string of the argv).
const REAL_GIT_SITES = [
  { file: 'test-fixtures.mjs', form: '--git-dir', reason: 'scenario() ancestorOf reads the simulated GitHub origin by --git-dir, which the fake has no form for (R-external)' },
];

// The tokens of a source: { type: 'str' | 'id' | 'p', value, line }. Comments and regular expressions are dropped.
function tokenize(text) {
  const tokens = [];
  let i = 0;
  let line = 1;
  const n = text.length;
  const skipString = (at, quote) => {
    let j = at + 1;
    while (j < n && text[j] !== quote && text[j] !== '\n') j += text[j] === '\\' ? 2 : 1;
    return j;
  };
  const templateEnd = (at) => {
    let j = at + 1;
    while (j < n && text[j] !== '`') {
      if (text[j] === '\\') { j += 2; continue; }
      if (text[j] === '$' && text[j + 1] === '{') {
        let depth = 1;
        j += 2;
        while (j < n && depth > 0) {
          if (text[j] === '`') { j = templateEnd(j) + 1; continue; }
          if (text[j] === "'" || text[j] === '"') { j = skipString(j, text[j]) + 1; continue; }
          if (text[j] === '{') depth += 1;
          else if (text[j] === '}') depth -= 1;
          j += 1;
        }
        continue;
      }
      j += 1;
    }
    return j;
  };
  const lines = (s) => { for (const c of s) if (c === '\n') line += 1; };
  while (i < n) {
    const c = text[i];
    if (c === '\n') { line += 1; i += 1; continue; }
    if (/\s/.test(c)) { i += 1; continue; }
    if (c === '/' && text[i + 1] === '/') { while (i < n && text[i] !== '\n') i += 1; continue; }
    if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      const stop = end < 0 ? n : end + 2;
      lines(text.slice(i, stop));
      i = stop;
      continue;
    }
    if (c === '"' || c === "'") {
      const end = skipString(i, c);
      tokens.push({ type: 'str', value: text.slice(i + 1, end), line });
      i = end + 1;
      continue;
    }
    if (c === '`') {
      const end = templateEnd(i);
      tokens.push({ type: 'str', value: text.slice(i + 1, end), line });
      lines(text.slice(i, end + 1));
      i = end + 1;
      continue;
    }
    if (c === '/') {
      const prev = tokens[tokens.length - 1];
      const regex = !prev || (prev.type === 'p' && !/^[)\]}]$/.test(prev.value)) || (prev.type === 'id' && REGEX_AFTER_WORD.has(prev.value));
      if (regex) {
        let j = i + 1;
        let inClass = false;
        while (j < n && text[j] !== '\n' && (inClass || text[j] !== '/')) {
          if (text[j] === '\\') j += 1;
          else if (text[j] === '[') inClass = true;
          else if (text[j] === ']') inClass = false;
          j += 1;
        }
        i = text[j] === '\n' ? j : j + 1; // an unclosed one (a shebang line) ends at the line's end, which the loop counts
        while (i < n && /[a-z]/.test(text[i])) i += 1;
        continue;
      }
    }
    const word = /^[A-Za-z_$][\w$]*/.exec(text.slice(i, i + 80));
    if (word) { tokens.push({ type: 'id', value: word[0], line }); i += word[0].length; continue; }
    if (/\d/.test(c)) { tokens.push({ type: 'num', value: c, line }); i += 1; continue; }
    tokens.push({ type: 'p', value: c, line });
    i += 1;
  }
  return tokens;
}

// The lines of the seam block, from the first marker line to the last, or null; and its text.
function blockLines(text) {
  const rows = text.split('\n');
  const from = rows.findIndex((row) => MARK_START_LINE.test(row));
  const to = rows.findIndex((row) => row === MARK_END);
  return from >= 0 && to > from ? { from: from + 1, to: to + 1, text: `${rows.slice(from, to + 1).join('\n')}\n` } : null;
}

// The calls of a token list: { name, line, args: [[token...] per top-level argument] }. A call after a dot or `function` is no call.
function callsOf(tokens) {
  const calls = [];
  for (let at = 0; at < tokens.length - 1; at += 1) {
    const t = tokens[at];
    const before = tokens[at - 1];
    if (t.type !== 'id' || tokens[at + 1].value !== '(' || tokens[at + 1].type !== 'p') continue;
    if (before && ((before.type === 'p' && before.value === '.') || (before.type === 'id' && before.value === 'function'))) continue;
    const args = [[]];
    let depth = 1;
    for (let j = at + 2; j < tokens.length && depth > 0; j += 1) {
      const u = tokens[j];
      if (u.type === 'p' && '([{'.includes(u.value)) depth += 1;
      else if (u.type === 'p' && ')]}'.includes(u.value)) { depth -= 1; if (depth === 0) break; }
      if (depth === 1 && u.type === 'p' && u.value === ',') { args.push([]); continue; }
      args[args.length - 1].push(u);
    }
    calls.push({ name: t.value, line: t.line, args });
  }
  return calls;
}

const isGitString = (t) => t?.type === 'str' && (t.value === 'git' || t.value.startsWith('git '));
const asWritten = (arg) => arg.map((t) => (t.type === 'str' ? `'${t.value}'` : t.value)).join('');
// The strings of the first array literal of the arguments after the program: the form of a git call, `diff --no-index`.
const formOf = (call) => {
  const rest = call.args.slice(1).flat();
  const open = rest.findIndex((t) => t.type === 'p' && t.value === '[');
  if (open < 0) return '';
  const words = [];
  for (let j = open + 1; j < rest.length && !(rest[j].type === 'p' && rest[j].value === ']'); j += 1) if (rest[j].type === 'str') words.push(rest[j].value);
  return words.slice(0, 2).join(' ');
};

// Every fault of one production script, as `<file>:<line>: <what>`. `file` is a path from the repository root.
export function scanSource(file, text, { nonLiteral = NON_LITERAL, exceptions = EXCEPTIONS } = {}) {
  const base = file.split('/').pop();
  const block = blockLines(text);
  const outside = (line) => !block || line < block.from || line > block.to;
  const hits = [];
  const used = new Map();
  const spend = (entry) => { used.set(entry, (used.get(entry) ?? 0) + 1); return used.get(entry) <= (entry.times ?? 1); };
  for (const call of callsOf(tokenize(text))) {
    if (!outside(call.line)) continue;
    const first = call.args[0] ?? [];
    if (SPAWNERS.has(call.name)) {
      if (isGitString(first[0]) && first.length === 1) {
        const form = formOf(call);
        const exception = exceptions.find((e) => e.file === base && e.line === call.line && e.form === form);
        if (!exception || !spend(exception)) hits.push(`${file}:${call.line}: spawns git outside the seam`);
        continue;
      }
      const isString = first.length === 1 && first[0].type === 'str';
      const isNode = asWritten(first) === 'process.execPath';
      if (!isString && !isNode) {
        const entry = nonLiteral.find((e) => e.file === base && e.first === asWritten(first));
        if (!entry || !spend(entry)) hits.push(`${file}:${call.line}: spawns a program that is no string (${asWritten(first)}) outside the table of non-literal programs`);
      }
      continue;
    }
    if (call.args.some((arg) => arg.length === 1 && arg[0].type === 'str' && arg[0].value === 'git')) hits.push(`${file}:${call.line}: spawns git outside the seam`);
  }
  text.split('\n').forEach((row, k) => {
    if (!outside(k + 1)) return;
    for (const name of ['DEVKIT_SUITE_GIT', 'DEVKIT_GIT_FAKE_STATE']) if (row.includes(name)) hits.push(`${file}:${k + 1}: names ${name}, which no production script reads`);
    if (row.includes('git-runner') || row.includes('GIT_RUNNER')) hits.push(`${file}:${k + 1}: names the runner symbol outside the seam block`);
    const from = /\bfrom\s+['"]([^'"]+)['"]/.exec(row)?.[1];
    if (from?.startsWith('.')) {
      const target = join(REPO_ROOT, dirname(file), from);
      if (target.startsWith(`${join(REPO_ROOT, 'scripts')}/`)) hits.push(`${file}:${k + 1}: imports ${from}, a module of scripts/`);
      if (/(?:^|[/-])fixtures\.mjs$/.test(from)) hits.push(`${file}:${k + 1}: imports ${from}, a fixtures module`);
    }
  });
  return hits;
}

// The faults of the copies: each file of `copies` must hold the text of guard.mjs's block, byte for byte.
export function copyProblems(guardText, copies) {
  const want = blockLines(guardText)?.text;
  if (!want) return [`${GUARD}: holds no seam block`];
  return Object.entries(copies).flatMap(([file, text]) => (blockLines(text)?.text === want ? [] : [`${file}: the seam block is missing or differs from ${GUARD}'s`]));
}

// The faults of a file that turns the fake on (or a fixtures module that imports it): a git spawn or a Node child outside the wrappers.
export function scanFakeAware(file, text, { realSites = REAL_GIT_SITES } = {}) {
  const base = file.split('/').pop();
  const aware = /^\s*fakeGitFile\(\)/m.test(text) || (/-?fixtures\.mjs$/.test(base) && /from\s+['"][^'"]*git-fake\.mjs['"]/.test(text));
  if (!aware) return [];
  const hits = [];
  for (const call of callsOf(tokenize(text))) {
    const first = call.args[0] ?? [];
    if (!SPAWNERS.has(call.name)) continue;
    if (isGitString(first[0]) && first.length === 1) {
      if (!realSites.some((s) => s.file === base && s.form === formOf(call).split(' ')[0])) hits.push(`${file}:${call.line}: spawns git outside the seam in a file the fake serves`);
    } else if (asWritten(first) === 'process.execPath' || (first.length === 1 && first[0].type === 'str' && first[0].value === 'node')) {
      hits.push(`${file}:${call.line}: starts a Node child outside spawnNodeSync and spawnNode, which carry the fake`);
    }
  }
  return hits;
}

function walkScripts(folder, out = []) {
  let entries = [];
  try { entries = readdirSync(folder, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== 'fixtures') walkScripts(join(folder, e.name), out); continue; }
    if (/\.(?:mjs|js)$/.test(e.name)) out.push(join(folder, e.name));
  }
  return out;
}
const isTestFile = (name) => /\.test\.mjs$/.test(name);
const isFixturesModule = (name) => /(?:^|-)fixtures\.mjs$/.test(name);

// The production scripts of the four folders under `root`: no test file, no fixtures module, no test-tmp.mjs.
export function productionScripts(root = REPO_ROOT) {
  return FOUR_FOLDERS.flatMap((f) => walkScripts(join(root, f)))
    .map((p) => relative(root, p).split(sep).join('/'))
    .filter((p) => { const name = p.split('/').pop(); return !isTestFile(name) && !isFixturesModule(name) && name !== 'test-tmp.mjs'; })
    .sort();
}

// The test files and fixtures modules under plugins/ that the fake serves, but this file and git-fake.test.mjs, which use real git on purpose.
function fakeServedFiles(root = REPO_ROOT) {
  const own = new Set(['git-seam.test.mjs', 'git-fake.test.mjs']);
  return FOUR_FOLDERS.flatMap((f) => walkScripts(join(root, f)))
    .map((p) => relative(root, p).split(sep).join('/'))
    .filter((p) => { const name = p.split('/').pop(); return (isTestFile(name) || isFixturesModule(name)) && !own.has(name); })
    .sort();
}

// Every fault of the repository at `root`.
export function scanRepo(root = REPO_ROOT) {
  const read = (p) => readFileSync(join(root, p), 'utf8');
  const hits = productionScripts(root).flatMap((p) => scanSource(p, read(p)));
  hits.push(...copyProblems(read(GUARD), Object.fromEntries(COPIES.map((p) => [p, read(p)]))));
  for (const p of productionScripts(root)) {
    if (p !== GUARD && !COPIES.includes(p) && blockLines(read(p))) hits.push(`${p}: holds a seam block and is no listed copy`);
  }
  for (const p of fakeServedFiles(root)) hits.push(...scanFakeAware(p, read(p)));
  return hits;
}

test('git-seam-tests C-1 the repository\'s production scripts, copies and fake-served files have no hit', () => {
  assert.deepEqual(scanRepo(), []);
});

test('git-seam-tests C-2 each spawn function with git as its program is one hit, named by file and line', () => {
  for (const fn of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync', 'fork']) {
    assert.deepEqual(scanSource('plugins/openspec/hooks/x.mjs', `const a = 1;\nconst r = ${fn}('git', ['status']);\n`), ['plugins/openspec/hooks/x.mjs:2: spawns git outside the seam'], fn);
    assert.deepEqual(scanSource('plugins/openspec/hooks/x.mjs', `${fn}(\n  "git",\n  ['status']);\n`), ['plugins/openspec/hooks/x.mjs:1: spawns git outside the seam'], `${fn} on two lines`);
  }
  assert.deepEqual(scanSource('x.mjs', "const r = gitSpawn('git', args);\n// spawnSync('git', ['x'])\nconst m = \"spawnSync('git')\";\n"), ['x.mjs:1: spawns git outside the seam'], 'only the call outside a comment and a string');
});

test('git-seam-tests C-3 a shell string that starts with git is a hit', () => {
  assert.deepEqual(scanSource('x.mjs', "execSync('git status');\n"), ['x.mjs:1: spawns git outside the seam']);
  assert.deepEqual(scanSource('x.mjs', 'exec(`git -C ${root} log`);\n'), ['x.mjs:1: spawns git outside the seam']);
  assert.deepEqual(scanSource('x.mjs', "execSync('gitk');\n"), [], 'a program that only starts with the letters');
});

test('git-seam-tests C-4 a forwarding helper given git as an argument is a hit', () => {
  assert.deepEqual(scanSource('x.mjs', "run(root, 'git', 'init', '-q');\n"), ['x.mjs:1: spawns git outside the seam']);
  assert.deepEqual(scanSource('x.mjs', "run(root, 'gitx', 'init');\n"), []);
});

test('git-seam-tests C-5 git as the first element of an array literal is a command the session is shown, not a spawn', () => {
  assert.deepEqual(scanSource('x.mjs', "const command = ['git', 'push', 'origin', branch];\nreturn step('push', 'why', { command: ['git', '-C', wt, 'rebase'] });\nshow(['git', 'worktree', 'add']);\n"), []);
});

test('git-seam-tests C-6 a spawn whose program is no string is a hit unless the table of non-literal programs lists it, once', () => {
  assert.deepEqual(scanSource('plugins/x/other.mjs', 'const r = spawnSync(command, args, {});\n'), ['plugins/x/other.mjs:1: spawns a program that is no string (command) outside the table of non-literal programs']);
  const table = { nonLiteral: [{ file: 'listed.mjs', first: 'command', reason: 'a test table' }] };
  assert.deepEqual(scanSource('plugins/x/listed.mjs', 'const r = spawnSync(command, args, {});\n', table), []);
  assert.deepEqual(scanSource('plugins/x/listed.mjs', 'spawnSync(command, a);\nspawnSync(command, b);\n', table), ['plugins/x/listed.mjs:2: spawns a program that is no string (command) outside the table of non-literal programs'], 'a second call is not listed');
  assert.deepEqual(scanSource('plugins/x/listed.mjs', 'spawnSync(other, a);\n', table), ['plugins/x/listed.mjs:1: spawns a program that is no string (other) outside the table of non-literal programs'], 'another program');
  assert.deepEqual(scanSource('x.mjs', "spawn(process.execPath, [a]);\nspawnSync('/bin/sh', ['-c', part]);\nexecFileSync('openspec', []);\n"), [], 'node and a named program pass');
  assert.deepEqual(scanSource('x.mjs', 'child.spawn(program, a);\nfunction spawn(program) {}\n'), [], 'a method and a declaration are no call');
});

test('git-seam-tests C-7 a copy of the block that differs from guard.mjs\'s is named, for each of the two copies', () => {
  const block = `${MARK_START}\nexport const x = 1;\n${MARK_END}\n`;
  const guard = `import a from 'a';\n${block}rest();\n`;
  assert.deepEqual(copyProblems(guard, { 'plugins/openspec/hooks/machine-probe.mjs': `// probe\n${block}more\n`, 'plugins/core/skills/review-change/scripts/git-seam.mjs': `import b;\n${block}` }), []);
  for (const copy of ['plugins/openspec/hooks/machine-probe.mjs', 'plugins/core/skills/review-change/scripts/git-seam.mjs']) {
    const other = copy === 'plugins/openspec/hooks/machine-probe.mjs' ? 'plugins/core/skills/review-change/scripts/git-seam.mjs' : 'plugins/openspec/hooks/machine-probe.mjs';
    const differs = `${MARK_START}\nexport const x = 2;\n${MARK_END}\n`;
    assert.deepEqual(copyProblems(guard, { [copy]: differs, [other]: block }), [`${copy}: the seam block is missing or differs from ${GUARD}'s`], `${copy} differs`);
    assert.deepEqual(copyProblems(guard, { [copy]: 'export const x = 1;\n', [other]: block }), [`${copy}: the seam block is missing or differs from ${GUARD}'s`], `${copy} has none`);
  }
  assert.deepEqual(copyProblems('no block\n', {}), [`${GUARD}: holds no seam block`]);
});

// What the delivery train's join does to a placeholder citation: `ADR [git-seam-tests]` becomes `ADR <number>` (the bracketed id is dropped
// for the ADR's number). The ADR is numbered by hand now, so the join finds nothing to rewrite; the rule stays pinned so that a renumbered
// copy (the number taken by another change, a record numbered again) is still a block.
const renumbered = (text, number) => text.replaceAll('[git-seam-tests]', number);

test('git-seam-tests C-12 the block is found, and the copies compare equal, with the numbered citation, the placeholder one and a renumbered one', () => {
  const block = `${MARK_START}\nexport const x = 1;\n${MARK_END}\n`;
  const placeholder = `${MARK_START_PLACEHOLDER}\nexport const x = 1;\n${MARK_END}\n`;
  assert.ok(block.includes('(ADR 0041)') && !block.includes('[git-seam-tests]'), 'the copies carry the number');
  assert.equal(blockLines(block)?.text, block, 'the numbered block is a block');
  assert.equal(blockLines(`import a from 'a';\n${placeholder}`)?.text, placeholder, 'and the placeholder one');
  const train = renumbered(placeholder, '0042');
  assert.ok(train.includes('(ADR 0042)') && !train.includes('[git-seam-tests]'));
  assert.equal(blockLines(train)?.text, train, 'a block renumbered to another number is still a block');
  const guard = `import a from 'a';\n${train}rest();\n`;
  assert.deepEqual(copyProblems(guard, { 'plugins/openspec/hooks/machine-probe.mjs': `// probe\n${train}more\n`, 'plugins/core/skills/review-change/scripts/git-seam.mjs': `import b;\n${train}` }), [], 'three renumbered copies are equal');
  assert.notDeepEqual(copyProblems(`${block}x\n`, { 'plugins/openspec/hooks/machine-probe.mjs': train, 'plugins/core/skills/review-change/scripts/git-seam.mjs': block }), [], 'a copy renumbered alone differs from the others');
  assert.deepEqual(scanSource('plugins/openspec/hooks/x.mjs', `${MARK_START}\nconst GIT_RUNNER = Symbol.for('devkit.git-runner');\n${MARK_END}\n`), [], 'a numbered block may name its symbol');
  assert.deepEqual(scanSource('plugins/openspec/hooks/x.mjs', `${renumbered(MARK_START_PLACEHOLDER, '0042')}\nconst GIT_RUNNER = Symbol.for('devkit.git-runner');\n${MARK_END}\n`), [], 'a renumbered block may name its symbol');
  assert.equal(blockLines(renumbered(placeholder, '41')), null, 'a number that is no four digits is no ADR number');
  assert.equal(blockLines(block.replace('every git spawn', 'some git spawn')), null, 'another marker text is no block');
});

test('git-seam-tests C-8 a listed exception passes at its line and form, and a second spawn in the same file fails', () => {
  const table = { exceptions: [{ file: 'install-kit.mjs', line: 3, form: 'diff --no-index', reason: 'a test table' }] };
  const at3 = "a();\nb();\nconst r = spawnSync('git', ['diff', '--no-index', x, y], {});\n";
  assert.deepEqual(scanSource('plugins/compozy/kit/scripts/install-kit.mjs', at3, table), []);
  assert.deepEqual(scanSource('plugins/compozy/kit/scripts/install-kit.mjs', `${at3}spawnSync('git', ['diff', '--no-index', x, y], {});\n`, table), ['plugins/compozy/kit/scripts/install-kit.mjs:4: spawns git outside the seam'], 'a second one');
  assert.deepEqual(scanSource('plugins/compozy/kit/scripts/install-kit.mjs', `\n${at3}`, table), ['plugins/compozy/kit/scripts/install-kit.mjs:4: spawns git outside the seam'], 'the same call at another line');
  assert.deepEqual(scanSource('plugins/compozy/kit/scripts/install-kit.mjs', "a();\nb();\nspawnSync('git', ['status']);\n", table), ['plugins/compozy/kit/scripts/install-kit.mjs:3: spawns git outside the seam'], 'another form');
  assert.deepEqual(scanSource('plugins/other/kit.mjs', at3, table), ['plugins/other/kit.mjs:3: spawns git outside the seam'], 'another file');
  assert.deepEqual(scanSource('plugins/compozy/kit/scripts/install-kit.mjs', readFileSync(join(REPO_ROOT, 'plugins/compozy/kit/scripts/install-kit.mjs'), 'utf8')), [], 'the real exception is at its listed line');
});

test('git-seam-tests C-9 a read of the switch or the state variable, the runner symbol outside a block, and an import of scripts/ or a fixtures module are each named', () => {
  const at = 'plugins/openspec/hooks/x.mjs';
  assert.deepEqual(scanSource(at, "const a = 1;\nif (process.env.DEVKIT_SUITE_GIT) go();\n"), [`${at}:2: names DEVKIT_SUITE_GIT, which no production script reads`]);
  assert.deepEqual(scanSource(at, "const f = process.env['DEVKIT_GIT_FAKE_STATE'];\n"), [`${at}:1: names DEVKIT_GIT_FAKE_STATE, which no production script reads`]);
  assert.deepEqual(scanSource(at, "const s = Symbol.for('devkit.git-runner');\n"), [`${at}:1: names the runner symbol outside the seam block`]);
  assert.deepEqual(scanSource(at, "import { fakeGitFile } from '../../../scripts/git-fake.mjs';\n"), [`${at}:1: imports ../../../scripts/git-fake.mjs, a module of scripts/`]);
  assert.deepEqual(scanSource(at, "import { gitRepo } from './test-fixtures.mjs';\n"), [`${at}:1: imports ./test-fixtures.mjs, a fixtures module`]);
  assert.deepEqual(scanSource(at, "import { gitRepo } from './change-loop-fixtures.mjs';\n"), [`${at}:1: imports ./change-loop-fixtures.mjs, a fixtures module`]);
  assert.deepEqual(scanSource(at, `${MARK_START}\nconst GIT_RUNNER = Symbol.for('devkit.git-runner');\n${MARK_END}\nimport { x } from './guard.mjs';\n`), [], 'the block may name its symbol, and a pack module may be imported');
});

test('git-seam-tests C-10 the scan reads a script in each of the four folders and skips test, fixtures and test-tmp files', () => {
  const root = tmpFolder('devkit-git-seam-tree-');
  const folders = ['plugins/openspec/hooks', 'plugins/openspec/skills/devkit/scripts', 'plugins/core/skills/review-change/scripts', 'plugins/compozy/kit/scripts'];
  for (const folder of folders) {
    mkdirSync(join(root, folder, 'fixtures'), { recursive: true });
    for (const name of ['tool.mjs', 'worker.js', 'a.test.mjs', 'test-fixtures.mjs', 'x-fixtures.mjs', 'test-tmp.mjs', 'notes.md']) writeFileSync(join(root, folder, name), '// source\n');
    writeFileSync(join(root, folder, 'fixtures', 'data.js'), '// data\n');
  }
  mkdirSync(join(root, 'plugins/panel'), { recursive: true });
  writeFileSync(join(root, 'plugins/panel/outside.mjs'), '// source\n');
  assert.deepEqual(productionScripts(root), folders.flatMap((f) => [`${f}/tool.mjs`, `${f}/worker.js`]).sort());
});

test('git-seam-tests C-11 in a file the fake serves, a direct git spawn and a Node child outside the wrappers are each named', () => {
  const at = 'plugins/openspec/hooks/some.test.mjs';
  const served = (body) => `import { fakeGitFile } from '../../../scripts/git-fake.mjs';\nfakeGitFile();\n${body}`;
  assert.deepEqual(scanFakeAware(at, served("spawnSync('git', ['status']);\n")), [`${at}:3: spawns git outside the seam in a file the fake serves`]);
  assert.deepEqual(scanFakeAware(at, served("execFileSync('git', ['-C', x, 'log']);\n")), [`${at}:3: spawns git outside the seam in a file the fake serves`]);
  assert.deepEqual(scanFakeAware(at, served("spawnSync(process.execPath, [hook]);\n")), [`${at}:3: starts a Node child outside spawnNodeSync and spawnNode, which carry the fake`]);
  assert.deepEqual(scanFakeAware(at, served("spawn('node', [hook]);\n")), [`${at}:3: starts a Node child outside spawnNodeSync and spawnNode, which carry the fake`]);
  assert.deepEqual(scanFakeAware(at, served("spawnNodeSync(process.execPath, [hook]);\nspawnSync('gh', []);\n")), [], 'the wrappers and another program pass');
  assert.deepEqual(scanFakeAware(at, "spawnSync('git', ['status']);\nspawnSync(process.execPath, [hook]);\n"), [], 'a file that never turns the fake on is not scanned');
  const fixtures = 'plugins/openspec/hooks/test-fixtures.mjs';
  const site = "import { copyRepo } from '../../../scripts/git-fake.mjs';\nconst r = spawnSync('git', ['--git-dir', origin, 'merge-base']);\n";
  assert.deepEqual(scanFakeAware(fixtures, site), [], 'a listed real-git site passes at its form');
  assert.deepEqual(scanFakeAware(fixtures, site.replace('--git-dir', 'status')), [`${fixtures}:2: spawns git outside the seam in a file the fake serves`], 'and fails at another');
  assert.deepEqual(scanFakeAware('plugins/openspec/hooks/other-fixtures.mjs', site), [`plugins/openspec/hooks/other-fixtures.mjs:2: spawns git outside the seam in a file the fake serves`], 'and in another file');
  assert.deepEqual(scanFakeAware(fixtures, "spawnSync('git', ['status']);\n"), [], 'a fixtures module that does not import the fake is not scanned yet');
});

test('git-seam-tests H-1 a hook run as a child with no preload spawns real git even when the switch and the state variable are set', () => {
  const root = realRepo();
  const bin = tmpFolder('devkit-git-seam-bin-');
  const log = join(bin, 'calls.log');
  const real = process.env.PATH.split(':').map((d) => join(d, 'git')).find((p) => existsSync(p));
  writeFileSync(join(bin, 'git'), `#!/bin/sh\necho "$@" >> '${log}'\nexec '${real}' "$@"\n`, { mode: 0o755 });
  const script = `import { runFilePath } from ${JSON.stringify(pathToFileURL(join(HERE, 'run-file.mjs')).href)}; process.stdout.write(runFilePath(${JSON.stringify(root)}));`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, DEVKIT_SUITE_GIT: '', DEVKIT_GIT_FAKE_STATE: join(bin, 'state.json') },
  });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.endsWith(join('.git', 'devkit', 'roadmap-run.json')), r.stdout);
  assert.match(readFileSync(log, 'utf8'), /rev-parse --path-format=absolute --git-common-dir/, 'the counting git saw the hook\'s call');
});

// Invariant: a change to any production script the scan reads, or to the review-change copy of the seam, selects this test in the full --own-files tier.
// Layer: the data of scripts/test-map.json (its `files` key). Suite: this file.
test('git-seam-tests M-1 the map links git-seam.test.mjs from every production script the scan reads and the review-change copy lists review-round.test.mjs too', () => {
  const map = JSON.parse(readFileSync(join(REPO_ROOT, 'scripts', 'test-map.json'), 'utf8'));
  const self = 'plugins/openspec/hooks/git-seam.test.mjs';
  const unlinked = productionScripts().filter((path) => !(map.files[path] ?? []).includes(self));
  assert.deepEqual(unlinked, [], 'production scripts whose map entry does not list git-seam.test.mjs');
  const copy = map.files['plugins/core/skills/review-change/scripts/git-seam.mjs'];
  assert.deepEqual(copy, ['plugins/core/skills/review-change/scripts/review-round.test.mjs', self]);
  const fake = ['scripts/git-fake.mjs', 'scripts/git-fake-preload.mjs', 'scripts/test-suite.mjs'];
  for (const path of fake) assert.ok((map.shared[path] ?? map.files[path] ?? []).includes('plugins/openspec/hooks/git-fake.test.mjs'), `${path} lists git-fake.test.mjs`);
});
