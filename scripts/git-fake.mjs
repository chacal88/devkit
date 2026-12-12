// An in-memory git for the suite (ADR 0041, D-5 and D-6): a runner for `useGit` that keeps repositories in
// memory and answers only the forms of its table. Objects are real git objects (blob, tree and commit ids are the ones
// git makes), refs, HEAD, the index, config, remotes and worktrees are kept per repository, and the working files are
// the folder's own. Any other subcommand, flag or form is refused with status 129 and recorded; the file's hook fails
// the test with every recorded refusal. This module lives in `scripts/`, in no pack, so no consumer project holds it.
//
// What it exports for the tests: `createGitFake()` (the runner and its state), `suiteGitMode`, `fakeGitFile`, `realGit`,
// `fakeGitActive`, `spawnNodeSync`, `spawnNode`, `fakeGitEnv`, `afterChild`, `copyRepo` (D-6), `GIT_FAKE_FILE_NAME`.
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, renameSync, rmSync, rmdirSync,
  statSync, writeFileSync, appendFileSync, symlinkSync, chmodSync,
} from 'node:fs';
import { hostname, tmpdir, userInfo } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

export const GIT_FAKE_FILE_NAME = 'devkit-git-fake';
const RUNNER = Symbol.for('devkit.git-runner');
const STATE_VARIABLE = 'DEVKIT_GIT_FAKE_STATE';
const PRELOAD = join(dirname(fileURLToPath(import.meta.url)), 'git-fake-preload.mjs');
const ALLOWED_GIT_ENV = /^(?:GIT_AUTHOR_[A-Z]+|GIT_COMMITTER_[A-Z]+|GIT_CONFIG_GLOBAL|GIT_CONFIG_SYSTEM|GIT_CONFIG_NOSYSTEM|GIT_CEILING_DIRECTORIES|GIT_OPTIONAL_LOCKS|GIT_EDITOR|GIT_TERMINAL_PROMPT)$/;
const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';

// ------------------------------------------------------------------------------------------------ errors

// A form the table does not hold: status 129, recorded.
export class GitFakeRefusal extends Error {
  constructor(message) {
    super(message);
    this.name = 'GitFakeRefusal';
  }
}

// A failure git itself would report: its status and its standard error.
class GitFailure extends Error {
  constructor(status, stderr, stdout = '') {
    super(stderr);
    this.name = 'GitFailure';
    this.status = status;
    this.stderr = stderr;
    this.stdout = stdout;
  }
}

export class GitSwitchError extends Error {
  constructor(value) {
    super(`DEVKIT_SUITE_GIT takes real or nothing: ${value}`);
    this.name = 'GitSwitchError';
    this.value = value;
  }
}

const fatal = (message, status = 128) => new GitFailure(status, `fatal: ${message}\n`);

// ------------------------------------------------------------------------------------------------ small helpers

const bytes = (value) => (Buffer.isBuffer(value) ? value : Buffer.from(String(value)));
const sha1 = (buffer) => createHash('sha1').update(buffer).digest('hex');
const byteOrder = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
const HEX40 = /^[0-9a-f]{40}$/;

function hashObject(type, data) {
  return sha1(Buffer.concat([Buffer.from(`${type} ${data.length}\0`), data]));
}

function realOf(path) {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
}

// A name as git writes it with core.quotePath: C-quoted when it holds a control byte, a quote, a backslash, a byte over
// 127, and (for the porcelain status) a space.
function cQuote(name, { space = false } = {}) {
  let needs = false;
  let out = '"';
  for (const byte of Buffer.from(name)) {
    if (byte === 0x22 || byte === 0x5c) {
      needs = true;
      out += `\\${String.fromCharCode(byte)}`;
    } else if (byte === 0x0a) {
      needs = true;
      out += '\\n';
    } else if (byte === 0x09) {
      needs = true;
      out += '\\t';
    } else if (byte < 0x20 || byte === 0x7f || byte >= 0x80) {
      needs = true;
      out += `\\${byte.toString(8).padStart(3, '0')}`;
    } else {
      if (byte === 0x20 && space) needs = true;
      out += String.fromCharCode(byte);
    }
  }
  return needs ? `${out}"` : name;
}

// Whether text holds a NUL in its first 8000 bytes: git's test for a binary file.
const isBinary = (buffer) => buffer.subarray(0, 8000).includes(0);

// ------------------------------------------------------------------------------------------------ dates and identity

function localOffset(date) {
  const minutes = -date.getTimezoneOffset();
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}${String(abs % 60).padStart(2, '0')}`;
}

// `<seconds> <zone>` from GIT_*_DATE (`<seconds> <zone>`, `@<seconds> <zone>`, ISO 8601) or from now.
function gitDate(text) {
  if (text === undefined || text === '') {
    const now = new Date();
    return { ts: Math.floor(now.getTime() / 1000), tz: localOffset(now) };
  }
  let hit = /^@?(\d+)(?: ([+-]\d{4}))?$/.exec(text.trim());
  if (hit) return { ts: Number(hit[1]), tz: hit[2] ?? '+0000' };
  hit = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?: ?(Z|[+-]\d{2}:?\d{2}))?$/.exec(text.trim());
  if (hit) {
    const zone = hit[7] === undefined || hit[7] === 'Z' ? '+0000' : hit[7].replace(':', '');
    const sign = zone[0] === '-' ? -1 : 1;
    const offset = sign * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(3, 5)));
    const utc = Date.UTC(Number(hit[1]), Number(hit[2]) - 1, Number(hit[3]), Number(hit[4]), Number(hit[5]), Number(hit[6]));
    return { ts: Math.floor(utc / 1000) - offset * 60, tz: zone };
  }
  throw fatal(`invalid date format: ${text}`);
}

// ------------------------------------------------------------------------------------------------ the fake and its model

// A repository: what the working trees of one `.git` share. `bare` repositories have one handle with no `dir`.
class Common {
  constructor(id, bare, dir) {
    this.id = id;
    this.bare = bare;
    this.dir = dir; // the main working folder, or the bare folder
    this.refs = new Map(); // 'refs/heads/main' -> sha
    this.symrefs = new Map(); // 'refs/remotes/origin/HEAD' -> 'refs/remotes/origin/main'
    this.config = []; // [key, value] in the order written
    this.handles = []; // the main handle first, then the linked worktrees
  }
}

// A working tree (or the one handle of a bare repository): HEAD and the index are its own.
class Handle {
  constructor(common, dir, head) {
    this.common = common;
    this.dir = dir;
    this.head = head; // { ref } or { sha }
    this.index = new Map(); // path -> { mode, sha }
    this.name = null; // the linked worktree's name
    this.merging = null; // a merge begun and not concluded: { target, message, conflicts: [paths] }
    this.locked = false;
  }
}

export function createGitFake() {
  return new Fake();
}

class Fake {
  constructor() {
    this.objects = new Map(); // sha -> { type, data }
    this.commons = new Map(); // id -> Common
    this.handles = new Map(); // folder -> Handle (a working tree, or a bare repository's folder)
    this.refusals = [];
    this.nextId = 1;
    this.treeCache = new Map();
    this.mutations = 0; // counts the calls that changed a repository, for the child processes' write-back
    this.generation = 0; // the number of the state a child process was given, for the read-back
    this.refuseAll = null; // a reason that makes every call a refusal (a child process with no state)
    this.onRefusal = null; // called with each refusal, for the child process's record
    this.runner = {
      spawnSync: (args, options) => this.spawnSync(args, options),
      execFileSync: (args, options) => this.execFileSync(args, options),
    };
    this.runner.fake = this;
  }

  // ---- the process shape (D-5)

  spawnSync(args, options = {}) {
    const cwd = options.cwd === undefined ? process.cwd() : String(options.cwd);
    const stdio = normalizeStdio(options.stdio);
    if (!existsSync(cwd)) {
      const error = Object.assign(new Error('spawnSync git ENOENT'), { errno: -2, code: 'ENOENT', syscall: 'spawnSync git', path: 'git', spawnargs: args });
      return { error, status: null, signal: null, output: null, pid: 0, stdout: null, stderr: null };
    }
    const outcome = this.run(args.map(String), { cwd, env: options.env ?? process.env, input: options.input });
    const encode = (buffer) => (options.encoding && options.encoding !== 'buffer' ? buffer.toString(options.encoding) : buffer);
    const stdout = stdio[1] === 'pipe' ? encode(outcome.stdout) : null;
    const stderr = stdio[2] === 'pipe' ? encode(outcome.stderr) : null;
    return { status: outcome.status, signal: null, output: [null, stdout, stderr], pid: 0, stdout, stderr };
  }

  execFileSync(args, options = {}) {
    const stdio = normalizeStdio(options.stdio);
    const stderrOption = options.stdio === undefined ? 'inherit' : stdio[2];
    const result = this.spawnSync(args, { ...options, stdio: [stdio[0], stdio[1], 'pipe'] });
    if (result.error) throw result.error;
    if (stderrOption === 'inherit' && result.stderr && result.stderr.length) process.stderr.write(result.stderr);
    if (result.status !== 0) {
      const text = result.stderr === null ? '' : result.stderr.toString();
      const error = new Error(`Command failed: git ${args.join(' ')}${text ? `\n${text}` : ''}`);
      Object.assign(error, {
        status: result.status, signal: null, output: [null, result.stdout, stderrOption === 'pipe' ? result.stderr : null], pid: 0,
        stdout: result.stdout, stderr: stderrOption === 'pipe' ? result.stderr : null,
      });
      throw error;
    }
    return result.stdout;
  }

  // ---- one git call

  run(args, { cwd, env, input }) {
    const ctx = new Call(this, realOf(cwd), env);
    ctx.input = input === undefined ? Buffer.alloc(0) : bytes(input);
    try {
      this.check(ctx);
      run(ctx, args);
      return ctx.outcome(0);
    } catch (error) {
      if (error instanceof GitFailure) {
        ctx.out.length = 0;
        if (error.stdout) ctx.out.push(bytes(error.stdout));
        ctx.err.length = 0;
        ctx.err.push(error.stderr);
        return ctx.outcome(error.status);
      }
      if (error instanceof GitFakeRefusal) {
        const message = `git fake: no answer for git ${args.join(' ')} (in ${cwd}); add the form to scripts/git-fake.mjs or mark the test realGit(t)${error.message ? ` [${error.message}]` : ''}\n`;
        const refusal = { command: `git ${args.join(' ')}`, cwd, message };
        this.refusals.push(refusal);
        if (this.onRefusal) this.onRefusal(refusal);
        return { status: 129, stdout: Buffer.alloc(0), stderr: Buffer.from(message) };
      }
      throw error;
    }
  }

  // The environment refusal: a GIT_* variable outside the allowed list.
  check(ctx) {
    if (this.refuseAll) throw new GitFakeRefusal(this.refuseAll);
    for (const name of Object.keys(ctx.env)) {
      if (name.startsWith('GIT_') && ctx.env[name] !== undefined && !ALLOWED_GIT_ENV.test(name)) throw new GitFakeRefusal(`the variable ${name}`);
    }
  }

  // ---- objects

  put(type, data) {
    const id = hashObject(type, data);
    if (!this.objects.has(id)) this.objects.set(id, { type, data });
    return id;
  }

  object(id) {
    return this.objects.get(id) ?? null;
  }

  // A tree's entries as a flat Map (path -> { mode, sha }), the trees under it read through.
  flat(treeId) {
    if (treeId === EMPTY_TREE && !this.objects.has(EMPTY_TREE)) return new Map();
    const cached = this.treeCache.get(treeId);
    if (cached) return cached;
    const result = new Map();
    const read = (id, prefix) => {
      const object = this.objects.get(id);
      if (!object) return;
      let at = 0;
      const { data } = object;
      while (at < data.length) {
        const space = data.indexOf(0x20, at);
        const nul = data.indexOf(0, space);
        const mode = data.subarray(at, space).toString();
        const name = data.subarray(space + 1, nul).toString();
        const sha = data.subarray(nul + 1, nul + 21).toString('hex');
        at = nul + 21;
        if (mode === '40000') read(sha, `${prefix}${name}/`);
        else result.set(`${prefix}${name}`, { mode, sha });
      }
    };
    read(treeId, '');
    this.treeCache.set(treeId, result);
    return result;
  }

  // The tree id of a flat map; every tree object under it is stored.
  writeTree(flat) {
    const root = { files: new Map(), dirs: new Map() };
    for (const [path, entry] of flat) {
      const parts = path.split('/');
      let node = root;
      for (const part of parts.slice(0, -1)) {
        if (!node.dirs.has(part)) node.dirs.set(part, { files: new Map(), dirs: new Map() });
        node = node.dirs.get(part);
      }
      node.files.set(parts[parts.length - 1], entry);
    }
    const write = (node) => {
      const items = [];
      for (const [name, entry] of node.files) items.push({ key: name, name, mode: entry.mode.replace(/^0+/, ''), sha: entry.sha });
      for (const [name, child] of node.dirs) items.push({ key: `${name}/`, name, mode: '40000', sha: write(child) });
      items.sort((a, b) => byteOrder(a.key, b.key));
      const data = Buffer.concat(items.map((item) => Buffer.concat([Buffer.from(`${item.mode} ${item.name}\0`), Buffer.from(item.sha, 'hex')])));
      return this.put('tree', data);
    };
    return write(root);
  }

  commit(id) {
    const object = this.objects.get(id);
    if (!object || object.type !== 'commit') return null;
    const text = object.data.toString();
    const split = text.indexOf('\n\n');
    const head = split === -1 ? text : text.slice(0, split);
    const message = split === -1 ? '' : text.slice(split + 2);
    const info = { id, tree: null, parents: [], author: null, committer: null, message };
    for (const line of head.split('\n')) {
      const space = line.indexOf(' ');
      const key = line.slice(0, space);
      const value = line.slice(space + 1);
      if (key === 'tree') info.tree = value;
      else if (key === 'parent') info.parents.push(value);
      else if (key === 'author' || key === 'committer') {
        const hit = /^(.*) <(.*)> (\d+) ([+-]\d{4})$/.exec(value);
        info[key] = { name: hit[1], email: hit[2], ts: Number(hit[3]), tz: hit[4], raw: value };
      }
    }
    return info;
  }

  makeCommit({ tree, parents, author, committer, message }) {
    const lines = [`tree ${tree}`, ...parents.map((parent) => `parent ${parent}`), `author ${author.name} <${author.email}> ${author.ts} ${author.tz}`,
      `committer ${committer.name} <${committer.email}> ${committer.ts} ${committer.tz}`, '', ''];
    return this.put('commit', Buffer.from(lines.join('\n') + message));
  }

  // ---- folders and handles

  handleAt(dir) {
    return this.handles.get(dir) ?? null;
  }

  // The repository a folder is in: the nearest folder above (or at) it that holds a handle.
  discover(dir) {
    let current = dir;
    for (;;) {
      const found = this.handles.get(current);
      if (found) return found;
      const parent = dirname(current);
      if (parent === current) return null;
      current = parent;
    }
  }

  newRepository(dir, { bare, branch }) {
    const common = new Common(this.nextId++, bare, dir);
    const handle = new Handle(common, dir, { ref: `refs/heads/${branch}` });
    common.handles.push(handle);
    this.commons.set(common.id, common);
    this.handles.set(dir, handle);
    return handle;
  }

  // A copy of a repository's record at another folder: its refs, HEAD, index and config (the commits are shared).
  copyRepository(source, dir) {
    const common = new Common(this.nextId++, source.common.bare, dir);
    common.refs = new Map(source.common.refs);
    common.symrefs = new Map(source.common.symrefs);
    common.config = source.common.config.map(([key, value]) => [key, value]);
    const handle = new Handle(common, dir, { ...source.head });
    handle.index = new Map([...source.index].map(([path, entry]) => [path, { ...entry }]));
    handle.merging = source.merging ? { ...source.merging, conflicts: [...source.merging.conflicts], added: [...(source.merging.added ?? [])] } : null;
    common.handles.push(handle);
    this.commons.set(common.id, common);
    this.handles.set(dir, handle);
    this.mutations += 1;
    return handle;
  }

  // ---- state for another process (D-6)

  serialize() {
    return {
      objects: [...this.objects].map(([sha, { type, data }]) => [sha, type, data.toString('base64')]),
      commons: [...this.commons.values()].map((common) => ({
        id: common.id, bare: common.bare, dir: common.dir, refs: [...common.refs], symrefs: [...common.symrefs], config: common.config,
        handles: common.handles.map((handle) => ({ dir: handle.dir, head: handle.head, index: [...handle.index].map(([path, { mode, sha }]) => [path, mode, sha]), name: handle.name, locked: handle.locked, merging: handle.merging })),
      })),
      nextId: this.nextId,
    };
  }

  load(state) {
    this.objects = new Map(state.objects.map(([sha, type, data]) => [sha, { type, data: Buffer.from(data, 'base64') }]));
    this.treeCache = new Map();
    this.commons = new Map();
    this.handles = new Map();
    for (const raw of state.commons) {
      const common = new Common(raw.id, raw.bare, raw.dir);
      common.refs = new Map(raw.refs);
      common.symrefs = new Map(raw.symrefs ?? []);
      common.config = raw.config.map(([key, value]) => [key, value]);
      for (const entry of raw.handles) {
        const handle = new Handle(common, entry.dir, entry.head);
        handle.index = new Map(entry.index.map(([path, mode, sha]) => [path, { mode, sha }]));
        handle.name = entry.name;
        handle.locked = entry.locked;
        handle.merging = entry.merging ?? null;
        common.handles.push(handle);
        this.handles.set(entry.dir, handle);
      }
      this.commons.set(common.id, common);
    }
    this.nextId = state.nextId;
  }
}

function normalizeStdio(stdio) {
  if (stdio === undefined) return ['pipe', 'pipe', 'pipe'];
  if (typeof stdio === 'string') return [stdio, stdio, stdio];
  return [0, 1, 2].map((at) => (stdio[at] === undefined || stdio[at] === null ? 'pipe' : stdio[at]))
    .map((value) => (value === 'pipe' || value === 'overlapped' ? 'pipe' : value === 'inherit' || value === 'ignore' ? value : 'ignore'));
}

// ------------------------------------------------------------------------------------------------ one call

class Call {
  constructor(fake, cwd, env) {
    this.fake = fake;
    this.cwd = cwd;
    this.env = env;
    this.overrides = new Map(); // -c key=value
    this.out = [];
    this.err = [];
    this.changed = false;
  }

  outcome(status) {
    if (this.changed) this.fake.mutations += 1;
    return { status, stdout: Buffer.concat(this.out.map(bytes)), stderr: Buffer.from(this.err.join('')) };
  }

  print(text) {
    this.out.push(bytes(text));
  }

  warn(text) {
    this.err.push(text);
  }

  // ---- repository of the call

  handle() {
    const found = this.fake.discover(this.cwd);
    if (found) return found;
    // A folder with no git folder in it or above it is no repository, as git says; one that holds a git folder the fake
    // did not make is a repository the fake does not know.
    let holdsGit = false;
    for (let at = this.cwd; !holdsGit; at = dirname(at)) {
      holdsGit = existsSync(join(at, '.git'));
      if (dirname(at) === at) break;
    }
    if (!holdsGit) throw new GitFailure(128, 'fatal: not a git repository (or any of the parent directories): .git\n');
    throw new GitFakeRefusal(`${this.cwd} holds no fake repository`);
  }

  // ---- config

  configAll(handle, key) {
    const values = [];
    if (this.overrides.has(key)) values.push(this.overrides.get(key));
    for (const [name, value] of handle.common.config) if (name === key) values.push(value);
    return values;
  }

  config(handle, key) {
    if (this.overrides.has(key)) return this.overrides.get(key);
    let found;
    for (const [name, value] of handle.common.config) if (name === key) found = value;
    if (found === undefined && IDENTITY_KEY.test(key)) found = lastOf(configFileEntries(this.env), key);
    return found;
  }

  // ---- identity

  identity(handle, role) {
    const upper = role.toUpperCase();
    // With no name or email given, git takes the login name and `<login>@<host>` when the host name has a domain.
    const login = userInfo().username;
    const hostName = hostname();
    // The order of git's ident.c: the variable of the role, the role's own key, `user.*`, then (the email only) `EMAIL`, then the login.
    const name = this.env[`GIT_${upper}_NAME`] ?? this.config(handle, `${role}.name`) ?? this.config(handle, 'user.name') ?? (login || undefined);
    const email = this.env[`GIT_${upper}_EMAIL`] ?? this.config(handle, `${role}.email`) ?? this.config(handle, 'user.email') ?? (this.env.EMAIL || undefined)
      ?? (login && hostName.includes('.') ? `${login}@${hostName}` : undefined);
    if (name === undefined || name === '') {
      throw new GitFailure(128, `Author identity unknown\n\n*** Please tell me who you are.\n\nRun\n\n  git config --global user.email "you@example.com"\n  git config --global user.name "Your Name"\n\nto set your account's default identity.\nOmit --global to set the identity only in this repository.\n\nfatal: unable to auto-detect email address\n`);
    }
    if (email === undefined || email === '') throw new GitFailure(128, 'fatal: unable to auto-detect email address\n');
    const date = gitDate(this.env[`GIT_${upper}_DATE`]);
    return { name, email, ...date };
  }
}


// ---------------------------------------------------------------- the config files of the machine (the identity keys only)

// Git reads the system file, then the global files, then the repository's, the later one winning. The fake keeps the
// repository's keys in memory and reads from the files only the keys that name who a commit is by: `user.*`, `author.*` and
// `committer.*`. Not read: `include` and `includeIf` (a key they bring is missed), `GIT_CONFIG_COUNT` and the `-c` of a parent.
// The system file is `GIT_CONFIG_SYSTEM`, none with `GIT_CONFIG_NOSYSTEM`, else `/etc/gitconfig` (a build of git may look
// elsewhere); the global files are `GIT_CONFIG_GLOBAL` alone, else `$XDG_CONFIG_HOME/git/config` (`$HOME/.config` when unset)
// then `$HOME/.gitconfig`.
const IDENTITY_KEY = /^(user|author|committer)\.(name|email)$/;
const truthy = (value) => /^(1|true|yes|on)$/i.test(value ?? '');
const lastOf = (entries, key) => entries.findLast(([name]) => name === key)?.[1];

function configFiles(env) {
  const files = [];
  if (!truthy(env.GIT_CONFIG_NOSYSTEM)) files.push(env.GIT_CONFIG_SYSTEM ?? '/etc/gitconfig');
  if (env.GIT_CONFIG_GLOBAL !== undefined) files.push(env.GIT_CONFIG_GLOBAL);
  else {
    const xdg = env.XDG_CONFIG_HOME || (env.HOME ? join(env.HOME, '.config') : null);
    if (xdg) files.push(join(xdg, 'git', 'config'));
    if (env.HOME) files.push(join(env.HOME, '.gitconfig'));
  }
  return files;
}

// One file's `[section]` and `[section "sub"]` headers and `key = value` lines (quotes, `\"`, `\\`, `#` and `;` comments)
// as [`section.key`, value] pairs, only for the identity keys. A file that is missing or not a file reads as empty.
function parseConfigFile(file) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  const entries = [];
  let section = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const head = /^\[\s*([A-Za-z0-9.-]+)(?:\s+"(?:[^"\\]|\\.)*")?\s*\]/.exec(line);
    if (head) {
      section = /\s/.test(line.slice(0, line.indexOf(']'))) ? null : head[1].toLowerCase();
      continue;
    }
    const pair = /^([A-Za-z][A-Za-z0-9-]*)\s*(?:=\s*(.*))?$/.exec(line);
    if (!pair || section === null) continue;
    const key = `${section}.${pair[1].toLowerCase()}`;
    if (!IDENTITY_KEY.test(key)) continue;
    let value = '';
    let quoted = false;
    for (let at = 0; at < (pair[2] ?? '').length; at += 1) {
      const ch = pair[2][at];
      if (ch === '\\' && at + 1 < pair[2].length) value += pair[2][++at];
      else if (ch === '"') quoted = !quoted;
      else if (!quoted && (ch === '#' || ch === ';')) break;
      else value += ch;
    }
    entries.push([key, quoted ? value : value.trim()]);
  }
  return entries;
}

const configFileEntries = (env) => configFiles(env).flatMap(parseConfigFile);


// ------------------------------------------------------------------------------------------------ the model's helpers

const refuse = (why = '') => new GitFakeRefusal(why);
const headSha = (handle) => handle.head.sha ?? handle.common.refs.get(handle.head.ref) ?? null;
const branchOf = (handle) => (handle.head.ref ? handle.head.ref.replace(/^refs\/heads\//, '') : null);
const short = (sha) => sha.slice(0, 7);
const flatOfCommit = (fake, sha) => (sha ? fake.flat(fake.commit(sha).tree) : new Map());
const headFlat = (fake, handle) => flatOfCommit(fake, headSha(handle));
const sameEntry = (a, b) => a !== undefined && b !== undefined && a.sha === b.sha && a.mode === b.mode;
const sortedPaths = (paths) => [...paths].sort(byteOrder);

// ---- config keys: the section and the variable lower-cased, a subsection as written

function normKey(key) {
  const first = key.indexOf('.');
  const last = key.lastIndexOf('.');
  if (first === -1) return null;
  if (first === last) return key.toLowerCase();
  return `${key.slice(0, first).toLowerCase()}.${key.slice(first + 1, last)}.${key.slice(last + 1).toLowerCase()}`;
}

function setConfig(handle, key, value) {
  const config = handle.common.config;
  const at = config.findIndex(([name]) => name === key);
  if (at === -1) config.push([key, value]);
  else {
    let last = at;
    for (let i = at; i < config.length; i += 1) if (config[i][0] === key) last = i;
    config[last][1] = value;
  }
}

function unsetConfigPrefix(handle, prefix) {
  handle.common.config = handle.common.config.filter(([name]) => !name.startsWith(prefix));
}

// ---- revisions

// `base` then a run of `^`, `^N`, `^{type}`, `~N`.
function splitRev(spec) {
  const at = spec.search(/[\^~]/);
  if (at === -1) return { base: spec, ops: [] };
  const ops = [];
  let rest = spec.slice(at);
  while (rest.length) {
    let hit = /^\^\{(commit|tree|blob|)\}/.exec(rest);
    if (hit) {
      ops.push({ peel: hit[1] || 'any' });
      rest = rest.slice(hit[0].length);
      continue;
    }
    hit = /^\^(\d*)/.exec(rest);
    if (hit && rest[0] === '^') {
      ops.push({ parent: hit[1] === '' ? 1 : Number(hit[1]) });
      rest = rest.slice(hit[0].length);
      continue;
    }
    hit = /^~(\d*)/.exec(rest);
    if (hit) {
      ops.push({ ancestor: hit[1] === '' ? 1 : Number(hit[1]) });
      rest = rest.slice(hit[0].length);
      continue;
    }
    return null;
  }
  return { base: spec.slice(0, at), ops };
}

function refCandidates(base) {
  return [base, `refs/${base}`, `refs/tags/${base}`, `refs/heads/${base}`, `refs/remotes/${base}`];
}

// The object a name stands for (a sha, or null).
function resolveName(fake, handle, name, { head = true } = {}) {
  if (name === '') return null;
  if (head && (name === 'HEAD' || name === '@')) return headSha(handle);
  if (HEX40.test(name)) return fake.objects.has(name) ? name : null;
  for (const candidate of refCandidates(name)) {
    const sha = handle.common.refs.get(candidate);
    if (sha) return sha;
  }
  if (/^[0-9a-f]{4,39}$/.test(name)) {
    const hits = [...fake.objects.keys()].filter((sha) => sha.startsWith(name));
    if (hits.length === 1) return hits[0];
  }
  return null;
}

// A revision (`name`, `name^`, `name~2`, `name^{commit}`) to a sha, or null.
function resolveRev(fake, handle, spec) {
  const parts = splitRev(spec);
  if (!parts) return null;
  let sha = resolveName(fake, handle, parts.base);
  if (!sha) return null;
  for (const op of parts.ops) {
    if (op.peel) {
      const object = fake.object(sha);
      if (op.peel === 'tree') {
        if (object.type === 'commit') sha = fake.commit(sha).tree;
        else if (object.type !== 'tree') return null;
      } else if (op.peel === 'commit' && object.type !== 'commit') return null;
      else if (op.peel === 'blob' && object.type !== 'blob') return null;
    } else if (op.parent !== undefined) {
      const commit = fake.commit(sha);
      if (!commit) return null;
      if (op.parent === 0) continue;
      sha = commit.parents[op.parent - 1];
      if (!sha) return null;
    } else {
      for (let i = 0; i < op.ancestor; i += 1) {
        const commit = fake.commit(sha);
        if (!commit || !commit.parents.length) return null;
        sha = commit.parents[0];
      }
    }
  }
  return sha;
}

function resolveCommit(fake, handle, spec) {
  const sha = resolveRev(fake, handle, spec);
  return sha && fake.commit(sha) ? sha : null;
}

// An entry inside a tree: { mode, sha, type } for a path, walking the real tree objects.
function treeEntry(fake, treeId, path) {
  let current = { mode: '40000', sha: treeId, type: 'tree' };
  for (const part of path.split('/').filter(Boolean)) {
    if (current.type !== 'tree') return null;
    const found = treeEntries(fake, current.sha).find((entry) => entry.name === part);
    if (!found) return null;
    current = found;
  }
  return current;
}

function treeEntries(fake, treeId) {
  const object = fake.object(treeId);
  const entries = [];
  if (!object) return entries;
  const { data } = object;
  let at = 0;
  while (at < data.length) {
    const space = data.indexOf(0x20, at);
    const nul = data.indexOf(0, space);
    const mode = data.subarray(at, space).toString();
    entries.push({ mode, name: data.subarray(space + 1, nul).toString(), sha: data.subarray(nul + 1, nul + 21).toString('hex'), type: mode === '40000' ? 'tree' : mode === '160000' ? 'commit' : 'blob' });
    at = nul + 21;
  }
  return entries;
}

// Any object by `rev`, `rev:path` or `rev^{tree}`: { sha, type } or null.
function resolveObject(fake, handle, spec) {
  const colon = spec.indexOf(':');
  if (colon > 0) {
    const rev = resolveRev(fake, handle, spec.slice(0, colon));
    if (!rev) return null;
    const object = fake.object(rev);
    const tree = object.type === 'commit' ? fake.commit(rev).tree : object.type === 'tree' ? rev : null;
    if (!tree) return null;
    const entry = treeEntry(fake, tree, spec.slice(colon + 1));
    return entry ? { sha: entry.sha, type: entry.type } : null;
  }
  const sha = resolveRev(fake, handle, spec);
  return sha ? { sha, type: fake.object(sha).type } : null;
}

// ---- the commit graph

const dateOf = (fake, sha) => fake.commit(sha).committer.ts;

function closure(fake, tips, firstParent) {
  const seen = new Set();
  const stack = [...tips];
  while (stack.length) {
    const sha = stack.pop();
    if (seen.has(sha)) continue;
    seen.add(sha);
    const parents = fake.commit(sha).parents;
    for (const parent of firstParent ? parents.slice(0, 1) : parents) stack.push(parent);
  }
  return seen;
}

function mergeBases(fake, a, b) {
  const left = closure(fake, [a], false);
  const common = [...closure(fake, [b], false)].filter((sha) => left.has(sha));
  const commonSet = new Set(common);
  return common.filter((sha) => !common.some((other) => other !== sha && closure(fake, fake.commit(other).parents, false).has(sha) && commonSet.has(other)));
}

function insertByDate(fake, list, sha) {
  const date = dateOf(fake, sha);
  let at = 0;
  while (at < list.length && dateOf(fake, list[at]) >= date) at += 1;
  list.splice(at, 0, sha);
}

// The commits git lists for `include` not reachable from `exclude`, newest first by commit date.
function walk(fake, include, exclude, { firstParent = false } = {}) {
  const excluded = closure(fake, exclude, firstParent);
  const list = [];
  const seen = new Set();
  for (const sha of include) {
    if (seen.has(sha)) continue;
    seen.add(sha);
    insertByDate(fake, list, sha);
  }
  const out = [];
  while (list.length) {
    const sha = list.shift();
    if (excluded.has(sha)) continue;
    out.push(sha);
    const parents = fake.commit(sha).parents;
    for (const parent of firstParent ? parents.slice(0, 1) : parents) {
      if (seen.has(parent)) continue;
      seen.add(parent);
      insertByDate(fake, list, parent);
    }
  }
  return out;
}

// Revision arguments (`A`, `^A`, `A..B`, `A...B`) to { include, exclude }; a bad name is git's fatal.
function revisionSet(ctx, handle, specs) {
  const { fake } = ctx;
  const include = [];
  const exclude = [];
  const commitOf = (spec, whole = spec) => {
    const sha = resolveCommit(fake, handle, spec === '' ? 'HEAD' : spec);
    if (!sha) throw new GitFailure(128, `fatal: ambiguous argument '${whole}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'\n`);
    return sha;
  };
  for (const spec of specs) {
    if (spec.startsWith('^')) exclude.push(commitOf(spec.slice(1), spec));
    else if (spec.includes('...')) {
      const [left, right] = spec.split('...');
      const a = commitOf(left, spec);
      const b = commitOf(right, spec);
      include.push(a, b);
      exclude.push(...mergeBases(fake, a, b));
    } else if (spec.includes('..')) {
      const [left, right] = spec.split('..');
      exclude.push(commitOf(left, spec));
      include.push(commitOf(right, spec));
    } else include.push(commitOf(spec));
  }
  return { include, exclude };
}

// ---- the working folder

function lstatOrNull(path) {
  try {
    return lstatSync(path);
  } catch {
    return null;
  }
}

// What the folder holds at `path` as an index entry: { mode, data }, or null when no file or link is there.
function workingEntry(handle, path) {
  const abs = join(handle.dir, path);
  const stat = lstatOrNull(abs);
  if (!stat) return null;
  if (stat.isSymbolicLink()) return { mode: '120000', data: Buffer.from(readlinkSync(abs)) };
  if (stat.isFile()) return { mode: stat.mode & 0o111 ? '100755' : '100644', data: readFileSync(abs) };
  return null;
}

const workingMatches = (handle, path, entry) => {
  const work = workingEntry(handle, path);
  return work !== null && work.mode === entry.mode && hashObject('blob', work.data) === entry.sha;
};

// A .gitignore pattern as a matcher.
function ignoreRule(line, base) {
  let text = line.replace(/\r$/, '');
  if (!text || text.startsWith('#')) return null;
  text = text.replace(/(?<!\\)\s+$/, '');
  if (!text) return null;
  let negate = false;
  if (text.startsWith('!')) {
    negate = true;
    text = text.slice(1);
  } else if (text.startsWith('\\!') || text.startsWith('\\#')) text = text.slice(1);
  let dirOnly = false;
  if (text.endsWith('/')) {
    dirOnly = true;
    text = text.slice(0, -1);
  }
  const anchored = text.includes('/');
  if (text.startsWith('/')) text = text.slice(1);
  return { negate, dirOnly, anchored, base, regex: globRegex(text) };
}

function globRegex(pattern) {
  let out = '^';
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === '*') {
      if (pattern[i + 1] === '*') {
        if (pattern[i + 2] === '/' && (i === 0 || pattern[i - 1] === '/')) {
          out += '(?:.*/)?';
          i += 2;
        } else {
          out += '.*';
          i += 1;
        }
      } else out += '[^/]*';
    } else if (ch === '?') out += '[^/]';
    else if (ch === '[') {
      const close = pattern.indexOf(']', i + 2);
      if (close === -1) out += '\\[';
      else {
        let body = pattern.slice(i + 1, close);
        if (body.startsWith('!')) body = `^${body.slice(1)}`;
        out += `[${body.replace(/\\/g, '\\\\')}]`;
        i = close;
      }
    } else if (ch === '\\' && i + 1 < pattern.length) {
      i += 1;
      out += pattern[i].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    } else out += ch.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  }
  return new RegExp(`${out}$`);
}

// `isIgnored(path, isDir)` for a working tree: the .gitignore files from the root down, the last matching rule wins.
function ignorer(handle) {
  const loaded = new Map();
  const rulesIn = (dir) => {
    if (!loaded.has(dir)) {
      const file = join(handle.dir, dir, '.gitignore');
      const rules = [];
      if (existsSync(file)) for (const line of readFileSync(file, 'utf8').split('\n')) {
        const rule = ignoreRule(line, dir);
        if (rule) rules.push(rule);
      }
      loaded.set(dir, rules);
    }
    return loaded.get(dir);
  };
  const verdict = (path, isDir) => {
    const parts = path.split('/');
    let result = false;
    for (let depth = 0; depth < parts.length; depth += 1) {
      const dir = parts.slice(0, depth).join('/');
      for (const rule of rulesIn(dir)) {
        if (rule.dirOnly && !isDir) continue;
        const local = dir ? path.slice(dir.length + 1) : path;
        const subject = rule.anchored ? local : local.split('/').pop();
        if (rule.regex.test(subject)) result = !rule.negate;
      }
    }
    return result;
  };
  return (path, isDir) => {
    const parts = path.split('/');
    for (let depth = 1; depth < parts.length; depth += 1) if (verdict(parts.slice(0, depth).join('/'), true)) return true;
    return verdict(path, isDir);
  };
}

// The files and links of the working folder under `dir`: { path, mode } with ignored entries skipped (and never
// entered); a folder that is a repository of its own, and `.git`, are skipped.
function listWorking(handle, ignored, { dir = '', includeIgnored = false } = {}) {
  const out = [];
  const visit = (rel) => {
    let names;
    try {
      names = readdirSync(join(handle.dir, rel), { withFileTypes: true });
    } catch {
      return;
    }
    names.sort((a, b) => byteOrder(a.name, b.name));
    for (const entry of names) {
      if (entry.name === '.git') continue;
      const path = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (!includeIgnored && ignored(path, true)) continue;
        if (existsSync(join(handle.dir, path, '.git'))) continue; // a repository of its own
        visit(path);
      } else if (includeIgnored || !ignored(path, false)) out.push(path);
    }
  };
  visit(dir);
  return out;
}

// Remove empty folders from `dir` up to the working folder's root.
function pruneEmpty(handle, dir) {
  let current = dir;
  while (current !== handle.dir && current.startsWith(handle.dir)) {
    try {
      rmdirSync(current);
    } catch {
      return;
    }
    current = dirname(current);
  }
}

// Write a tree's files over the working folder: `from` (the old flat tree) to `to` (the new one).
function checkoutFiles(fake, handle, from, to) {
  for (const path of from.keys()) {
    if (to.has(path)) continue;
    const abs = join(handle.dir, path);
    if (lstatOrNull(abs)) {
      rmSync(abs, { force: true });
      pruneEmpty(handle, dirname(abs));
    }
  }
  for (const [path, entry] of to) {
    if (sameEntry(from.get(path), entry)) continue;
    writeBlob(fake, handle, path, entry);
  }
}

function writeBlob(fake, handle, path, entry) {
  const abs = join(handle.dir, path);
  const stat = lstatOrNull(abs);
  if (stat && stat.isDirectory()) rmSync(abs, { recursive: true, force: true });
  mkdirSync(dirname(abs), { recursive: true });
  for (let parent = dirname(abs); parent.startsWith(handle.dir) && parent !== handle.dir; parent = dirname(parent)) {
    const parentStat = lstatOrNull(parent);
    if (parentStat && !parentStat.isDirectory()) {
      rmSync(parent, { force: true });
      mkdirSync(dirname(abs), { recursive: true });
    }
  }
  if (lstatOrNull(abs)) rmSync(abs, { force: true });
  const data = fake.object(entry.sha).data;
  if (entry.mode === '120000') symlinkSync(data.toString(), abs);
  else {
    writeFileSync(abs, data);
    chmodSync(abs, entry.mode === '100755' ? 0o755 : 0o644);
  }
}

// ---- pathspecs

// Command arguments to paths relative to the repository root.
function pathspecs(ctx, handle, raw) {
  const root = handle.dir;
  return raw.map((given) => {
    let spec = given;
    let exclude = false;
    let magicGlob = false;
    if (!ctx.literalPathspecs && spec.startsWith(':')) {
      const long = /^:\(([a-z,]*)\)/.exec(spec);
      if (long) {
        for (const word of long[1].split(',')) {
          if (word === 'exclude') exclude = true;
          else if (word === 'glob') magicGlob = true;
          else if (word !== 'top') throw refuse('a magic pathspec');
        }
        spec = spec.slice(long[0].length);
      } else if (/^:[!^]/.test(spec)) {
        exclude = true;
        spec = spec.slice(2);
      } else throw refuse('a magic pathspec');
    }
    const abs = resolve(ctx.cwd, spec);
    const rel = relative(root, abs).split(sep).join('/');
    if (rel.startsWith('..')) throw new GitFailure(128, `fatal: ${spec}: '${spec}' is outside repository at '${root}'\n`);
    let glob = null;
    if (magicGlob) {
      const body = rel.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*\*\//g, '\0').replace(/\*\*/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\0/g, '(?:.*/)?').replace(/\u0001/g, '.*');
      glob = new RegExp(`^${body}(?:/.*)?$`);
    } else if (!ctx.literalPathspecs && /[*?[]/.test(spec)) glob = globRegex(rel);
    return { raw: given, rel, glob, exclude };
  });
}

const specMatches = (spec, path) => (spec.glob ? spec.glob.test(path) : spec.rel === '' || path === spec.rel || path.startsWith(`${spec.rel}/`));
const anySpec = (specs, path) => {
  if (specs.length === 0) return true;
  const included = specs.filter((spec) => !spec.exclude);
  return (included.length === 0 || included.some((spec) => specMatches(spec, path))) && !specs.some((spec) => spec.exclude && specMatches(spec, path));
};

// ---- renames

const lineBag = (buffer) => {
  const bag = new Map();
  let start = 0;
  for (let i = 0; i < buffer.length; i += 1) {
    if (buffer[i] === 0x0a || i === buffer.length - 1) {
      const key = buffer.subarray(start, i + 1).toString('latin1');
      bag.set(key, (bag.get(key) ?? 0) + key.length);
      start = i + 1;
    }
  }
  return bag;
};

function similarity(fake, a, b) {
  const left = fake.object(a.sha).data;
  const right = fake.object(b.sha).data;
  if (!left.length || !right.length || isBinary(left) || isBinary(right)) return 0;
  const bagLeft = lineBag(left);
  const bagRight = lineBag(right);
  let common = 0;
  for (const [key, size] of bagLeft) common += Math.min(size, bagRight.get(key) ?? 0);
  return Math.floor((common * 100) / Math.max(left.length, right.length));
}

// Pairs a deleted path with an added one, as git's rename detection does (exact blobs, then 50% alike).
function detectRenames(fake, deleted, added) {
  const pairs = [];
  const usedFrom = new Set();
  const usedTo = new Set();
  for (const to of added) {
    const candidates = deleted.filter((from) => !usedFrom.has(from.path) && from.entry.sha === to.entry.sha && from.entry.mode === to.entry.mode);
    if (!candidates.length) continue;
    const same = candidates.find((from) => basename(from.path) === basename(to.path)) ?? candidates[0];
    pairs.push({ from: same.path, to: to.path, score: 100 });
    usedFrom.add(same.path);
    usedTo.add(to.path);
  }
  const scored = [];
  for (const to of added) {
    if (usedTo.has(to.path)) continue;
    for (const from of deleted) {
      if (usedFrom.has(from.path)) continue;
      const score = similarity(fake, from.entry, to.entry);
      if (score >= 50) scored.push({ from: from.path, to: to.path, score });
    }
  }
  scored.sort((x, y) => y.score - x.score || byteOrder(x.to, y.to) || byteOrder(x.from, y.from));
  for (const pair of scored) {
    if (usedFrom.has(pair.from) || usedTo.has(pair.to)) continue;
    pairs.push(pair);
    usedFrom.add(pair.from);
    usedTo.add(pair.to);
  }
  return pairs;
}

// The changes from flat tree `a` to flat tree `b`, sorted by path: [{ status, path, from? }] (renames when asked).
function changes(fake, a, b, { renames = false, only = null } = {}) {
  const out = [];
  for (const path of sortedPaths(new Set([...a.keys(), ...b.keys()]))) {
    if (only && !only(path)) continue;
    const before = a.get(path);
    const after = b.get(path);
    if (!before) out.push({ status: 'A', path, entry: after });
    else if (!after) out.push({ status: 'D', path, entry: before });
    else if (!sameEntry(before, after)) out.push({ status: before.mode === '120000' || after.mode === '120000' ? 'T' : 'M', path, entry: after, before });
  }
  if (!renames) return out;
  const deleted = out.filter((item) => item.status === 'D');
  const added = out.filter((item) => item.status === 'A');
  if (!deleted.length || !added.length) return out;
  const pairs = detectRenames(fake, deleted, added);
  if (!pairs.length) return out;
  const gone = new Set(pairs.map((pair) => pair.from));
  const made = new Map(pairs.map((pair) => [pair.to, pair]));
  return out.filter((item) => !gone.has(item.path) || item.status !== 'D').map((item) => (made.has(item.path) && item.status === 'A'
    ? { status: 'R', path: item.path, from: made.get(item.path).from, score: made.get(item.path).score, entry: item.entry }
    : item));
}

// ---- number of changed lines (the diffstat)

function lineCounts(a, b) {
  const left = a.toString().split('\n');
  const right = b.toString().split('\n');
  if (left[left.length - 1] === '') left.pop();
  if (right[right.length - 1] === '') right.pop();
  if (left.length * right.length > 4_000_000) throw refuse('a diffstat of a file that large');
  let prefix = 0;
  while (prefix < left.length && prefix < right.length && left[prefix] === right[prefix]) prefix += 1;
  let suffix = 0;
  while (suffix < left.length - prefix && suffix < right.length - prefix && left[left.length - 1 - suffix] === right[right.length - 1 - suffix]) suffix += 1;
  const x = left.slice(prefix, left.length - suffix);
  const y = right.slice(prefix, right.length - suffix);
  let previous = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i += 1) {
    const row = new Array(y.length + 1).fill(0);
    for (let j = 1; j <= y.length; j += 1) row[j] = x[i - 1] === y[j - 1] ? previous[j - 1] + 1 : Math.max(previous[j], row[j - 1]);
    previous = row;
  }
  const common = previous[y.length];
  return { added: y.length - common, deleted: x.length - common };
}

// The lines `git commit`, `merge` and `cherry-pick` print after the first one: the diffstat and the mode lines.
function diffStatText(fake, a, b, { graph = true } = {}) {
  const list = changes(fake, a, b);
  if (!list.length) return '';
  if (changes(fake, a, b, { renames: true }).some((item) => item.status === 'R')) throw refuse('a diffstat with a rename');
  const rows = [];
  let insertions = 0;
  let deletions = 0;
  for (const item of list) {
    const old = item.status === 'A' ? Buffer.alloc(0) : fake.object((item.status === 'D' ? item.entry : item.before).sha).data;
    const now = item.status === 'D' ? Buffer.alloc(0) : fake.object(item.entry.sha).data;
    if (isBinary(old) || isBinary(now)) throw refuse('a diffstat of a binary file');
    const count = lineCounts(old, now);
    insertions += count.added;
    deletions += count.deleted;
    rows.push({ path: item.path, ...count });
  }
  const nameWidth = Math.max(...rows.map((row) => row.path.length));
  const numberWidth = Math.max(...rows.map((row) => String(row.added + row.deleted).length));
  const biggest = Math.max(...rows.map((row) => row.added + row.deleted));
  if (graph && (biggest > 80 - nameWidth - numberWidth - 6 || biggest > 50)) throw refuse('a diffstat that needs scaling');
  const lines = graph ? rows.map((row) => ` ${row.path.padEnd(nameWidth)} | ${String(row.added + row.deleted).padStart(numberWidth)}${row.added + row.deleted ? ' ' : ''}${'+'.repeat(row.added)}${'-'.repeat(row.deleted)}`) : [];
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  let summary = ` ${plural(list.length, 'file')} changed`;
  if (insertions || !deletions) summary += `, ${plural(insertions, 'insertion')}(+)`;
  if (deletions || !insertions) summary += `, ${plural(deletions, 'deletion')}(-)`;
  lines.push(summary);
  for (const item of list) {
    if (item.status === 'A') lines.push(` create mode ${item.entry.mode} ${item.path}`);
    else if (item.status === 'D') lines.push(` delete mode ${item.entry.mode} ${item.path}`);
    else if (item.before.mode !== item.entry.mode) lines.push(` mode change ${item.before.mode} => ${item.entry.mode} ${item.path}`);
  }
  return `${lines.join('\n')}\n`;
}

// ---- the index and the commit

function indexFromFlat(flat) {
  return new Map([...flat].map(([path, entry]) => [path, { mode: entry.mode, sha: entry.sha }]));
}

const cleanMessage = (text) => {
  const lines = text.split('\n').map((line) => line.replace(/\s+$/, ''));
  const out = [];
  for (const line of lines) {
    if (line === '' && (out.length === 0 || out[out.length - 1] === '')) continue;
    out.push(line);
  }
  while (out.length && out[out.length - 1] === '') out.pop();
  return out.length ? `${out.join('\n')}\n` : '';
};

const subjectOf = (message) => message.split(/\n\s*\n/)[0].split('\n').map((line) => line.trim()).join(' ').trim();

// Move the current branch (or a detached HEAD) to `sha`.
function advanceHead(handle, sha) {
  if (handle.head.ref) handle.common.refs.set(handle.head.ref, sha);
  else handle.head = { sha, from: handle.head.from };
}

// ---- arguments

// Split `args` into flags and operands for a command; a flag outside `known` is a refusal. `known` maps a flag to
// 'bool' or 'value'. A value is the next argument, or follows `=` for a long flag.
function parseFlags(args, known, { stopAtOperand = false } = {}) {
  const flags = new Map();
  const operands = [];
  const after = [];
  let seenDashes = false;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (seenDashes) {
      after.push(arg);
      continue;
    }
    if (arg === '--') {
      seenDashes = true;
      continue;
    }
    if (arg.startsWith('-') && arg.length > 1) {
      const eq = arg.startsWith('--') ? arg.indexOf('=') : -1;
      const name = eq === -1 ? arg : arg.slice(0, eq);
      const kind = known[name];
      if (!kind) throw refuse(`the flag ${name}`);
      if (kind === 'bool') {
        if (eq !== -1) throw refuse(`the flag ${name}`);
        flags.set(name, true);
      } else {
        const value = eq !== -1 ? arg.slice(eq + 1) : args[(i += 1)];
        if (value === undefined) throw new GitFailure(129, `error: switch \`${name.replace(/^-+/, '')}' requires a value\n`);
        flags.set(name, [...(flags.get(name) ?? []), value]);
      }
    } else {
      operands.push(arg);
      if (stopAtOperand) {
        after.push(...args.slice(i + 1));
        break;
      }
    }
  }
  return { flags, operands, after, dashes: seenDashes };
}

// ------------------------------------------------------------------------------------------------ the commands

const INIT_HINT = [
  "hint: Using 'master' as the name for the initial branch. This default branch name",
  'hint: is subject to change. To configure the initial branch name to use in all',
  'hint: of your new repositories, which will suppress this warning, call:',
  'hint:',
  "hint: \tgit config --global init.defaultBranch <name>",
  'hint:',
  "hint: Names commonly chosen instead of 'master' are 'main', 'trunk' and",
  "hint: 'development'. The just-created branch can be renamed via this command:",
  'hint:',
  "hint: \tgit branch -m <name>",
  'hint:',
  'hint: Disable this message with "git config set advice.defaultBranchName false"',
  '',
].join('\n');

function run(ctx, args) {
  let at = 0;
  while (at < args.length && (args[at] === '-C' || args[at] === '-c' || args[at] === '--literal-pathspecs')) {
    if (args[at] === '--literal-pathspecs') {
      ctx.literalPathspecs = true;
      at += 1;
      continue;
    }
    const value = args[at + 1];
    if (value === undefined) throw new GitFailure(129, `error: switch \`${args[at].slice(1)}' requires a value\n`);
    if (args[at] === '-C') {
      const next = resolve(ctx.cwd, value);
      if (!existsSync(next) || !statSync(next).isDirectory()) throw fatal(`cannot change to '${value}': No such file or directory`);
      ctx.cwd = realOf(next);
    } else {
      const eq = value.indexOf('=');
      const key = normKey(eq === -1 ? value : value.slice(0, eq));
      if (!key) throw new GitFailure(128, `error: key does not contain a section: ${value}\n`);
      ctx.overrides.set(key, eq === -1 ? 'true' : value.slice(eq + 1));
    }
    at += 2;
  }
  const name = args[at];
  if (name === undefined) throw refuse('no subcommand');
  const form = COMMANDS[name];
  if (!form) throw refuse(`the subcommand ${name}`);
  form(ctx, args.slice(at + 1));
}

// ---------------------------------------------------------------- init, config, remote

function cmdInit(ctx, args) {
  const { flags, operands } = parseFlags(args, { '-q': 'bool', '--quiet': 'bool', '-b': 'value', '--initial-branch': 'value', '--bare': 'bool' });
  if (operands.length > 1) throw refuse('init with two folders');
  const target = operands[0] === undefined ? ctx.cwd : resolve(ctx.cwd, operands[0]);
  mkdirSync(target, { recursive: true });
  const dir = realOf(target);
  const bare = flags.has('--bare');
  const quiet = flags.has('-q') || flags.has('--quiet');
  const named = (flags.get('-b') ?? flags.get('--initial-branch') ?? []).at(-1);
  const existing = ctx.fake.handleAt(dir);
  const mark = bare ? dir : join(dir, '.git');
  mkdirSync(mark, { recursive: true });
  writeFileSync(join(mark, GIT_FAKE_FILE_NAME), 'devkit git fake\n');
  const where = bare ? `${dir}/` : `${dir}/.git/`;
  if (existing) {
    if (!quiet) ctx.print(`Reinitialized existing Git repository in ${where}\n`);
    return;
  }
  const branch = named ?? 'master';
  ctx.fake.newRepository(dir, { bare, branch });
  ctx.changed = true;
  if (!quiet) {
    if (named === undefined) ctx.warn(INIT_HINT);
    ctx.print(`Initialized empty Git repository in ${where}\n`);
  }
}

function cmdConfig(ctx, args) {
  const { flags, operands } = parseFlags(args, { '--get': 'bool' });
  const handle = ctx.handle();
  if (operands.length < 1 || operands.length > 2 || (operands.length === 2 && flags.has('--get'))) throw refuse('this config form');
  const key = normKey(operands[0]);
  if (!key) throw new GitFailure(1, `error: key does not contain a section: ${operands[0]}\n`);
  if (operands.length === 2) {
    setConfig(handle, key, operands[1]);
    ctx.changed = true;
    return;
  }
  const value = ctx.config(handle, key);
  if (value === undefined) throw new GitFailure(1, '');
  ctx.print(`${value}\n`);
}

function cmdRemote(ctx, args) {
  const handle = ctx.handle();
  const [sub, ...rest] = args;
  if (sub === 'add') {
    const { operands } = parseFlags(rest, {});
    if (operands.length !== 2) throw refuse('remote add with other arguments');
    const [name, url] = operands;
    if (ctx.configAll(handle, `remote.${name}.url`).length) throw new GitFailure(3, `error: remote ${name} already exists.\n`);
    handle.common.config.push([`remote.${name}.url`, url], [`remote.${name}.fetch`, `+refs/heads/*:refs/remotes/${name}/*`]);
    ctx.changed = true;
  } else if (sub === 'get-url') {
    const { operands } = parseFlags(rest, {});
    if (operands.length !== 1) throw refuse('remote get-url with other arguments');
    const url = ctx.config(handle, `remote.${operands[0]}.url`);
    if (url === undefined) throw new GitFailure(2, `error: No such remote '${operands[0]}'\n`);
    ctx.print(`${url}\n`);
  } else if (sub === 'set-url') {
    const { flags, operands } = parseFlags(rest, { '--push': 'bool' });
    if (operands.length !== 2) throw refuse('remote set-url with other arguments');
    const [name, url] = operands;
    if (ctx.config(handle, `remote.${name}.url`) === undefined) throw new GitFailure(2, `error: No such remote '${name}'\n`);
    setConfig(handle, flags.has('--push') ? `remote.${name}.pushurl` : `remote.${name}.url`, url);
    ctx.changed = true;
  } else if (sub === 'remove' || sub === 'rm') {
    const { operands } = parseFlags(rest, {});
    if (operands.length !== 1) throw refuse(`remote ${sub} with other arguments`);
    const [name] = operands;
    if (ctx.config(handle, `remote.${name}.url`) === undefined) throw new GitFailure(2, `error: No such remote: '${name}'\n`);
    // git drops the remote's own keys, the remote-tracking branches, and the upstream of the branches that tracked it.
    const tracking = handle.common.config.filter(([key, value]) => /^branch\..+\.remote$/.test(key) && value === name).map(([key]) => key.slice(0, -'.remote'.length));
    unsetConfigPrefix(handle, `remote.${name}.`);
    handle.common.config = handle.common.config.filter(([key]) => !tracking.some((branch) => key === `${branch}.remote` || key === `${branch}.merge`));
    for (const ref of [...handle.common.refs.keys()]) if (ref.startsWith(`refs/remotes/${name}/`)) handle.common.refs.delete(ref);
    for (const ref of [...handle.common.symrefs.keys()]) if (ref.startsWith(`refs/remotes/${name}/`)) handle.common.symrefs.delete(ref);
    ctx.changed = true;
  } else if (sub === undefined || sub === '-v') {
    if (rest.length) throw refuse('remote with other arguments');
    const names = [...new Set(handle.common.config.map(([key]) => /^remote\.(.+)\.url$/.exec(key)?.[1]).filter(Boolean))].sort(byteOrder);
    for (const name of names) {
      if (sub === '-v') ctx.print(`${name}\t${ctx.config(handle, `remote.${name}.url`)} (fetch)\n${name}\t${ctx.config(handle, `remote.${name}.url`)} (push)\n`);
      else ctx.print(`${name}\n`);
    }
  } else throw refuse(`remote ${sub ?? ''}`);
}

// ---------------------------------------------------------------- clone

function cmdClone(ctx, args) {
  const { flags, operands } = parseFlags(args, { '-q': 'bool', '--quiet': 'bool' });
  if (operands.length < 1 || operands.length > 2) throw refuse('clone with other than a source and a folder');
  const quiet = flags.has('-q') || flags.has('--quiet');
  const [url] = operands;
  let path = url.startsWith('file://') ? url.slice(7) : url;
  if (!isAbsolute(path)) path = resolve(ctx.cwd, path);
  let found = ctx.fake.handleAt(existsSync(path) ? realOf(path) : path);
  if (!found && existsSync(path) && basename(path) === '.git') found = ctx.fake.handleAt(realOf(dirname(path)));
  if (!found) throw new GitFailure(128, `fatal: repository '${url}' does not exist\n`);
  const source = found.common.bare ? found : found.common.handles[0];
  const target = resolve(ctx.cwd, operands[1] ?? basename(path).replace(/\.git$/, ''));
  if (existsSync(target) && readdirSync(target).length) throw new GitFailure(128, `fatal: destination path '${operands[1] ?? basename(target)}' already exists and is not an empty directory.\n`);
  if (!headSha(source) || !source.head.ref) throw refuse('a clone of a repository with no commits or a detached HEAD');
  mkdirSync(target, { recursive: true });
  const dir = realOf(target);
  const branch = branchOf(source);
  const made = ctx.fake.newRepository(dir, { bare: false, branch });
  mkdirSync(join(dir, '.git'), { recursive: true });
  writeFileSync(join(dir, '.git', GIT_FAKE_FILE_NAME), 'devkit git fake\n');
  const { refs } = made.common;
  for (const [ref, sha] of source.common.refs) {
    if (ref.startsWith('refs/heads/')) refs.set(`refs/remotes/origin/${ref.slice(11)}`, sha);
    else if (ref.startsWith('refs/tags/')) refs.set(ref, sha);
  }
  made.common.symrefs.set('refs/remotes/origin/HEAD', `refs/remotes/origin/${branch}`);
  refs.set(`refs/heads/${branch}`, headSha(source));
  made.common.config.push(['remote.origin.url', url.startsWith('file://') ? url : path], ['remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*'],
    [`branch.${branch}.remote`, 'origin'], [`branch.${branch}.merge`, `refs/heads/${branch}`]);
  const flat = flatOfCommit(ctx.fake, headSha(source));
  made.index = indexFromFlat(flat);
  checkoutFiles(ctx.fake, made, new Map(), flat);
  ctx.changed = true;
  if (!quiet) ctx.warn(`Cloning into '${operands[1] ?? basename(target)}'...\ndone.\n`);
}

// ---------------------------------------------------------------- add and commit

function cmdAdd(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands, after } = parseFlags(args, { '-A': 'bool', '--all': 'bool' });
  const all = flags.has('-A') || flags.has('--all');
  const raw = [...operands, ...after];
  if (all && raw.length) throw refuse('add -A with paths');
  if (!all && !raw.length) {
    ctx.warn("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?\nhint: Turn this message off by running\nhint: \"git config advice.addEmptyPathspec false\"\n");
    return;
  }
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const specs = all ? [] : pathspecs(ctx, handle, raw);
  const isIgnored = ignorer(handle);
  const everything = listWorking(handle, isIgnored, { includeIgnored: true });
  const visible = new Set(listWorking(handle, isIgnored));
  const tracked = [...handle.index.keys()];
  for (const spec of specs) {
    if (!tracked.some((path) => specMatches(spec, path)) && !everything.some((path) => specMatches(spec, path))) throw fatal(`pathspec '${spec.raw}' did not match any files`);
  }
  const ignoredNamed = specs.filter((spec) => everything.some((path) => specMatches(spec, path)) && !tracked.some((path) => specMatches(spec, path)) && !everything.some((path) => specMatches(spec, path) && visible.has(path)));
  if (ignoredNamed.length) {
    const listed = [...new Set(ignoredNamed.flatMap((spec) => everything.filter((path) => specMatches(spec, path))))];
    throw new GitFailure(1, `The following paths are ignored by one of your .gitignore files:\n${listed.join('\n')}\nhint: Use -f if you really want to add them.\nhint: Turn this message off by running\nhint: "git config advice.addIgnoredFile false"\n`);
  }
  const candidates = new Set([...tracked.filter((path) => anySpec(specs, path)), ...[...visible].filter((path) => anySpec(specs, path))]);
  for (const path of candidates) {
    const work = workingEntry(handle, path);
    if (!work) {
      if (handle.index.delete(path)) ctx.changed = true;
      continue;
    }
    const sha = ctx.fake.put('blob', work.data);
    const before = handle.index.get(path);
    if (!before || before.sha !== sha || before.mode !== work.mode) {
      handle.index.set(path, { mode: work.mode, sha });
      ctx.changed = true;
    }
  }
  if (handle.merging) {
    const left = handle.merging.conflicts.filter((path) => !candidates.has(path));
    if (left.length !== handle.merging.conflicts.length) {
      handle.merging.conflicts = left;
      ctx.changed = true;
    }
  }
}

function cmdCommit(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands, after } = parseFlags(args, { '-q': 'bool', '--quiet': 'bool', '-m': 'value', '--allow-empty': 'bool', '--no-edit': 'bool' });
  const messages = flags.get('-m') ?? (handle.merging && flags.has('--no-edit') ? [handle.merging.message] : null);
  if (!messages) throw refuse('commit without -m');
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const quiet = flags.has('-q') || flags.has('--quiet');
  const raw = [...operands, ...after];
  const message = cleanMessage(messages.join('\n\n'));
  if (!message) throw new GitFailure(1, 'Aborting commit due to empty commit message.\n');
  const { fake } = ctx;
  const parent = headSha(handle);
  const parentFlat = headFlat(fake, handle);
  const merging = handle.merging;
  if (merging && merging.conflicts.length) throw refuse('a commit with unmerged files');
  if (merging && raw.length) throw new GitFailure(128, 'fatal: cannot do a partial commit during a merge.\n');
  let tree;
  let nextIndex = handle.index;
  if (raw.length) {
    const specs = pathspecs(ctx, handle, raw);
    const flat = new Map(parentFlat);
    nextIndex = new Map(handle.index);
    for (const spec of specs) {
      const known = [...new Set([...parentFlat.keys(), ...handle.index.keys()])].filter((path) => specMatches(spec, path));
      if (!known.length) throw new GitFailure(1, `error: pathspec '${spec.raw}' did not match any file(s) known to git\n`);
      for (const path of known) {
        const work = workingEntry(handle, path);
        if (work) {
          const entry = { mode: work.mode, sha: fake.put('blob', work.data) };
          flat.set(path, entry);
          nextIndex.set(path, entry);
        } else {
          flat.delete(path);
          nextIndex.delete(path);
        }
      }
    }
    tree = fake.writeTree(flat);
  } else tree = fake.writeTree(handle.index);
  const parentTree = parent ? fake.commit(parent).tree : null;
  if (tree === (parentTree ?? fake.writeTree(new Map())) && !flags.has('--allow-empty') && !merging) {
    const work = listWorking(handle, ignorer(handle)).filter((path) => !handle.index.has(path));
    const dirty = [...handle.index].some(([path, entry]) => !workingMatches(handle, path, entry));
    if (work.length || dirty) throw refuse('nothing to commit with a dirty folder');
    throw new GitFailure(1, '', `On branch ${branchOf(handle)}\nnothing to commit, working tree clean\n`);
  }
  const author = ctx.identity(handle, 'author');
  const committer = ctx.identity(handle, 'committer');
  const id = fake.makeCommit({ tree, parents: parent ? (merging ? [parent, merging.target] : [parent]) : [], author, committer, message });
  const stat = quiet ? '' : diffStatText(fake, parentFlat, fake.flat(tree), { graph: false });
  handle.index = nextIndex;
  handle.merging = null;
  advanceHead(handle, id);
  ctx.changed = true;
  if (!quiet) {
    const where = handle.head.ref ? `${branchOf(handle)}${parent ? '' : ' (root-commit)'}` : 'detached HEAD';
    const who = author.name !== committer.name || author.email !== committer.email ? ` Author: ${author.name} <${author.email}>\n` : '';
    ctx.print(`[${where} ${short(id)}] ${subjectOf(message)}\n${who}${stat}`);
  }
}

// ---------------------------------------------------------------- mv, rm

function cmdMv(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands } = parseFlags(args, { '-f': 'bool', '--force': 'bool', '-k': 'bool' });
  if (flags.has('-k')) throw refuse('mv -k');
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  if (operands.length !== 2) throw refuse('mv with other than a source and a destination');
  const force = flags.has('-f') || flags.has('--force');
  const [from, to] = operands.map((operand) => relative(handle.dir, resolve(ctx.cwd, operand)).split(sep).join('/'));
  let destination = to;
  const destinationAbs = join(handle.dir, to);
  if (lstatOrNull(destinationAbs)?.isDirectory()) destination = `${to}/${basename(from)}`;
  const tracked = [...handle.index.keys()].filter((path) => path === from || path.startsWith(`${from}/`));
  if (!lstatOrNull(join(handle.dir, from))) throw new GitFailure(128, `fatal: bad source, source=${operands[0]}, destination=${operands[1]}\n`);
  if (!tracked.length) throw new GitFailure(128, `fatal: not under version control, source=${operands[0]}, destination=${operands[1]}\n`);
  if (!lstatOrNull(dirname(join(handle.dir, destination)))) throw new GitFailure(128, `fatal: renaming '${operands[0]}' failed: No such file or directory\n`);
  if (lstatOrNull(join(handle.dir, destination)) && !force) throw new GitFailure(128, `fatal: destination exists, source=${operands[0]}, destination=${operands[1]}\n`);
  renameSync(join(handle.dir, from), join(handle.dir, destination));
  for (const path of tracked) {
    const moved = destination + path.slice(from.length);
    handle.index.set(moved, handle.index.get(path));
    handle.index.delete(path);
  }
  pruneEmpty(handle, dirname(join(handle.dir, from)));
  ctx.changed = true;
}

function cmdRm(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands, after } = parseFlags(args, { '-q': 'bool', '--quiet': 'bool', '--cached': 'bool', '-f': 'bool', '--force': 'bool', '-r': 'bool', '--ignore-unmatch': 'bool' });
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const raw = [...operands, ...after];
  if (!raw.length) throw new GitFailure(129, 'usage: git rm [<options>] [--] [<file>...]\n');
  const quiet = flags.has('-q') || flags.has('--quiet');
  const force = flags.has('-f') || flags.has('--force');
  const cached = flags.has('--cached');
  const specs = pathspecs(ctx, handle, raw);
  const head = headFlat(ctx.fake, handle);
  const picked = [];
  for (const spec of specs) {
    const hits = sortedPaths([...handle.index.keys()].filter((path) => specMatches(spec, path)));
    if (!hits.length) {
      if (flags.has('--ignore-unmatch')) continue;
      throw fatal(`pathspec '${spec.raw}' did not match any files`);
    }
    if (hits.some((path) => path !== spec.rel) && !flags.has('-r')) throw new GitFailure(128, `fatal: not removing '${spec.raw}' recursively without -r\n`);
    picked.push(...hits);
  }
  const unique = [...new Set(picked)];
  if (!force) {
    const both = [];
    const staged = [];
    const local = [];
    for (const path of unique) {
      const entry = handle.index.get(path);
      const work = workingEntry(handle, path);
      const dirtyWork = work !== null && (work.mode !== entry.mode || hashObject('blob', work.data) !== entry.sha);
      const stagedChange = !sameEntry(head.get(path), entry);
      if (cached) {
        if (stagedChange && dirtyWork) both.push(path);
      } else if (stagedChange && dirtyWork) both.push(path);
      else if (stagedChange) staged.push(path);
      else if (dirtyWork) local.push(path);
    }
    const complain = (paths, one, many) => (paths.length ? `error: the following ${paths.length === 1 ? `file has ${one}` : `files have ${many}`}:\n${paths.map((path) => `    ${path}\n`).join('')}` : '');
    const text = complain(both, 'staged content different from both the\nfile and the HEAD', 'staged content different from both the\nfile and the HEAD')
      + complain(staged, 'changes staged in the index', 'changes staged in the index')
      + complain(local, 'local modifications', 'local modifications');
    if (text) throw new GitFailure(1, `${text}(use --cached to keep the file, or -f to force removal)\n`);
  }
  for (const path of unique) {
    handle.index.delete(path);
    if (!cached) {
      const abs = join(handle.dir, path);
      if (lstatOrNull(abs)) {
        rmSync(abs, { force: true });
        pruneEmpty(handle, dirname(abs));
      }
    }
    if (!quiet) ctx.print(`rm '${path}'\n`);
  }
  if (unique.length) ctx.changed = true;
}

// ---------------------------------------------------------------- refs: branch, switch, checkout, symbolic-ref, update-ref

function trackingOf(handle, start) {
  const hit = /^refs\/remotes\/([^/]+)\/(.+)$/.exec(handle.common.refs.has(`refs/remotes/${start}`) ? `refs/remotes/${start}` : '');
  return hit ? { remote: hit[1], branch: hit[2] } : null;
}

function setUpstream(ctx, handle, name, remote, branch) {
  setConfig(handle, `branch.${name}.remote`, remote);
  setConfig(handle, `branch.${name}.merge`, `refs/heads/${branch}`);
  ctx.changed = true;
}

function branchNames(handle) {
  return [...handle.common.refs.keys()].filter((ref) => ref.startsWith('refs/heads/')).map((ref) => ref.slice(11)).sort(byteOrder);
}

// The full ref a name stands for when it is one (what `HEAD detached at` shows), or null.
const fullRefOf = (handle, spec) => refCandidates(spec).find((candidate) => candidate.startsWith('refs/') && handle.common.refs.has(candidate)) ?? null;

const checkedOutAt = (handle, name) => handle.common.handles.find((other) => other.head.ref === `refs/heads/${name}`) ?? null;

function cmdBranch(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '--show-current': 'bool', '--list': 'bool', '-d': 'bool', '-D': 'bool', '-q': 'bool', '--quiet': 'bool', '--all': 'bool', '-a': 'bool', '-r': 'bool', '--remotes': 'bool', '-m': 'bool', '-M': 'bool', '--set-upstream-to': 'value', '-u': 'value' });
  if (flags.has('--set-upstream-to') || flags.has('-u')) {
    if (operands.length > 1) throw refuse('branch --set-upstream-to with two branches');
    const upstream = (flags.get('--set-upstream-to') ?? flags.get('-u')).at(-1);
    const name = operands[0] ?? branchOf(handle);
    if (!name) throw fatal('HEAD does not point to a branch');
    if (!handle.common.refs.has(`refs/heads/${name}`)) throw fatal(`branch '${name}' does not exist`);
    const track = trackingOf(handle, upstream);
    if (!track) {
      if (handle.common.refs.has(`refs/heads/${upstream}`)) throw refuse('an upstream that is a local branch');
      throw fatal(`the requested upstream branch '${upstream}' does not exist`);
    }
    setUpstream(ctx, handle, name, track.remote, track.branch);
    if (!flags.has('-q') && !flags.has('--quiet')) ctx.print(`branch '${name}' set up to track '${upstream}'.\n`);
    return;
  }
  if (flags.has('-m') || flags.has('-M')) {
    if (operands.length < 1 || operands.length > 2) throw refuse('branch -m with other arguments');
    const [from, to] = operands.length === 2 ? operands : [branchOf(handle), operands[0]];
    if (!from) throw fatal('cannot rename the current branch while not on any');
    const source = `refs/heads/${from}`;
    const sha = handle.common.refs.get(source);
    if (!sha) throw fatal(`no branch named '${from}'`);
    if (!/^[^\s~^:?*[\\]+$/.test(to) || to.startsWith('-') || to.endsWith('/') || to.includes('..')) throw fatal(`'${to}' is not a valid branch name`);
    if (handle.common.refs.has(`refs/heads/${to}`) && !flags.has('-M')) throw fatal(`a branch named '${to}' already exists`);
    handle.common.refs.delete(source);
    handle.common.refs.set(`refs/heads/${to}`, sha);
    for (const other of handle.common.handles) if (other.head.ref === source) other.head = { ref: `refs/heads/${to}` };
    handle.common.config = handle.common.config.map(([key, value]) => [key.startsWith(`branch.${from}.`) ? `branch.${to}.${key.slice(`branch.${from}.`.length)}` : key, value]);
    ctx.changed = true;
    return;
  }
  if (flags.has('--show-current')) {
    if (operands.length) throw refuse('branch --show-current with arguments');
    if (branchOf(handle)) ctx.print(`${branchOf(handle)}\n`);
    return;
  }
  if (flags.has('-d') || flags.has('-D')) {
    if (!operands.length) throw new GitFailure(128, 'fatal: branch name required\n');
    let failed = false;
    for (const name of operands) {
      const ref = `refs/heads/${name}`;
      const sha = handle.common.refs.get(ref);
      if (!sha) {
        ctx.warn(`error: branch '${name}' not found\n`);
        failed = true;
        continue;
      }
      const where = checkedOutAt(handle, name);
      if (where) {
        ctx.warn(`error: cannot delete branch '${name}' used by worktree at '${where.dir}'\n`);
        failed = true;
        continue;
      }
      if (flags.has('-d')) {
        const upstream = ctx.config(handle, `branch.${name}.merge`) ? `refs/remotes/${ctx.config(handle, `branch.${name}.remote`)}/${ctx.config(handle, `branch.${name}.merge`).replace(/^refs\/heads\//, '')}` : null;
        const target = (upstream && handle.common.refs.get(upstream)) || headSha(handle);
        if (!target || !closure(fake, [target], false).has(sha)) {
          ctx.warn(`error: the branch '${name}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${name}'\nhint: Disable this message with "git config set advice.forceDeleteBranch false"\n`);
          failed = true;
          continue;
        }
      }
      handle.common.refs.delete(ref);
      unsetConfigPrefix(handle, `branch.${name}.`);
      ctx.print(`Deleted branch ${name} (was ${short(sha)}).\n`);
      ctx.changed = true;
    }
    if (failed) throw new GitFailure(1, ctx.err.join(''), ctx.out.map((part) => part.toString()).join(''));
    return;
  }
  if (flags.has('--list') || !operands.length) {
    const remotesOnly = (flags.has('-r') || flags.has('--remotes')) && !flags.has('--all') && !flags.has('-a');
    const names = remotesOnly ? [] : branchNames(handle);
    // git matches a branch pattern without the path rule: `*` crosses a slash.
    const patterns = operands.map((pattern) => new RegExp(`^${pattern.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`));
    const lines = [];
    if (!handle.head.ref && !remotesOnly) {
      const sha = headSha(handle);
      const typed = handle.head.from;
      const moved = typed ? handle.common.refs.get(typed) !== sha : handle.head.fromSha !== sha;
      lines.push(`* (HEAD detached ${moved ? 'from' : 'at'} ${typed ?? short(handle.head.fromSha ?? sha)})`);
    }
    for (const name of names) {
      if (patterns.length && !patterns.some((regex) => regex.test(name))) continue;
      const here = checkedOutAt(handle, name);
      lines.push(`${here === handle ? '*' : here ? '+' : ' '} ${name}`);
    }
    if (flags.has('--all') || flags.has('-a') || remotesOnly) {
      const remotes = sortedPaths([...handle.common.refs.keys(), ...handle.common.symrefs.keys()].filter((ref) => ref.startsWith('refs/remotes/')));
      for (const ref of remotes) {
        const name = ref.slice(13);
        const shown = remotesOnly ? name : `remotes/${name}`;
        if (patterns.length && !patterns.some((regex) => regex.test(shown))) continue;
        const target = handle.common.symrefs.get(ref);
        lines.push(target ? `  ${shown} -> ${target.slice(13)}` : `  ${shown}`);
      }
    }
    if (lines.length) ctx.print(`${lines.join('\n')}\n`);
    return;
  }
  if (operands.length > 2) throw refuse('branch with three names');
  const [name, start] = operands;
  if (!/^[^\s~^:?*[\\]+$/.test(name) || name.startsWith('-') || name.endsWith('/') || name.includes('..')) throw fatal(`'${name}' is not a valid branch name`);
  if (handle.common.refs.has(`refs/heads/${name}`)) throw fatal(`a branch named '${name}' already exists`);
  const sha = start === undefined ? headSha(handle) : resolveCommit(fake, handle, start);
  if (!sha) throw fatal(start === undefined ? `not a valid object name: '${branchOf(handle)}'` : `not a valid object name: '${start}'`);
  handle.common.refs.set(`refs/heads/${name}`, sha);
  ctx.changed = true;
  const track = start && trackingOf(handle, start);
  if (track) {
    setUpstream(ctx, handle, name, track.remote, track.branch);
    if (!flags.has('-q')) ctx.print(`branch '${name}' set up to track '${start}'.\n`);
  }
}

// Move to `target` (a commit sha) with `head` (the new HEAD) after the checks git makes; `to` and `from` are flat trees.
function moveTo(ctx, handle, targetSha, head) {
  const { fake } = ctx;
  const from = headFlat(fake, handle);
  const to = flatOfCommit(fake, targetSha);
  const isIgnored = ignorer(handle);
  const mine = [];
  const untracked = [];
  for (const path of new Set([...from.keys(), ...to.keys()])) {
    if (sameEntry(from.get(path), to.get(path))) continue;
    const entry = handle.index.get(path);
    if (entry && !sameEntry(entry, from.get(path))) mine.push(path);
    else if (entry && from.get(path) && !workingMatches(handle, path, entry)) mine.push(path);
    else if (!entry && to.get(path)) {
      const work = workingEntry(handle, path);
      if (work && !(work.mode === to.get(path).mode && hashObject('blob', work.data) === to.get(path).sha) && !isIgnored(path, false)) untracked.push(path);
    }
  }
  if (mine.length) throw new GitFailure(1, `error: Your local changes to the following files would be overwritten by checkout:\n${sortedPaths(mine).map((path) => `\t${path}\n`).join('')}Please commit your changes or stash them before you switch branches.\nAborting\n`);
  if (untracked.length) throw new GitFailure(1, `error: The following untracked working tree files would be overwritten by checkout:\n${sortedPaths(untracked).map((path) => `\t${path}\n`).join('')}Please move or remove them before you switch branches.\nAborting\n`);
  const next = new Map();
  for (const [path, entry] of to) next.set(path, sameEntry(from.get(path), entry) && handle.index.has(path) ? handle.index.get(path) : { mode: entry.mode, sha: entry.sha });
  for (const [path, entry] of handle.index) if (!from.has(path) && !to.has(path)) next.set(path, entry);
  if (!handle.common.bare) checkoutFiles(fake, handle, from, to);
  handle.index = next;
  handle.head = head;
  ctx.changed = true;
}

function remoteBranchFor(handle, name) {
  const hits = [...handle.common.refs.keys()].filter((ref) => /^refs\/remotes\/[^/]+\/.+$/.test(ref) && ref.split('/').slice(3).join('/') === name);
  return hits.length === 1 ? hits[0] : null;
}

function cmdSwitchLike(ctx, args, kind) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const known = kind === 'switch'
    ? { '-q': 'bool', '--quiet': 'bool', '-c': 'value', '-C': 'value', '--detach': 'bool' }
    : { '-q': 'bool', '--quiet': 'bool', '-b': 'value', '-B': 'value', '--detach': 'bool' };
  const { flags, operands, dashes, after } = parseFlags(args, known);
  if (dashes && (kind !== 'checkout' || flags.size > (flags.has('-q') || flags.has('--quiet') ? 1 : 0) || operands.length > 1 || !after.length)) throw refuse(`${kind} with paths`);
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const quiet = flags.has('-q') || flags.has('--quiet');
  if (handle.merging && !dashes) {
    if (kind === 'switch') throw fatal('cannot switch branch while merging\nConsider "git merge --quit" or "git worktree add".');
    throw refuse('checkout while a merge is not concluded');
  }
  if (dashes) {
    // `checkout [<rev>] -- <paths>`: the paths of the revision (or of the index) written to the index and the folder.
    const source = operands.length ? flatOfRev(ctx, handle, operands[0]) : new Map(handle.index);
    const specs = pathspecs(ctx, handle, after);
    const picked = sortedPaths(source.keys()).filter((path) => anySpec(specs, path));
    if (!picked.length) throw new GitFailure(1, `error: pathspec '${after[0]}' did not match any file(s) known to git\n`);
    for (const path of picked) {
      const entry = source.get(path);
      writeBlob(fake, handle, path, entry);
      handle.index.set(path, { mode: entry.mode, sha: entry.sha });
    }
    ctx.changed = true;
    if (!quiet) ctx.warn(`Updated ${picked.length} path${picked.length === 1 ? '' : 's'} from ${operands.length ? short(resolveRev(fake, handle, operands[0])) : 'the index'}\n`);
    return;
  }
  const create = (flags.get('-c') ?? flags.get('-b') ?? [])[0];
  const force = (flags.get('-C') ?? flags.get('-B') ?? [])[0];
  const newName = create ?? force;
  if (newName !== undefined) {
    if (operands.length > 1) throw refuse(`${kind} -c with two start points`);
    if (flags.has('--detach')) throw refuse(`${kind} -c with --detach`);
    if (create !== undefined && handle.common.refs.has(`refs/heads/${newName}`)) throw fatal(`a branch named '${newName}' already exists`);
    const startSpec = operands[0];
    const sha = startSpec === undefined ? headSha(handle) : resolveCommit(fake, handle, startSpec);
    if (!sha && startSpec !== undefined) throw fatal(`invalid reference: ${startSpec}`);
    if (!sha) {
      handle.head = { ref: `refs/heads/${newName}` };
      ctx.changed = true;
      if (!quiet) ctx.warn(`Switched to a new branch '${newName}'\n`);
      return;
    }
    if (force !== undefined && checkedOutAt(handle, newName) && checkedOutAt(handle, newName) !== handle) throw fatal(`'${newName}' is already used by worktree at '${checkedOutAt(handle, newName).dir}'`);
    moveTo(ctx, handle, sha, { ref: `refs/heads/${newName}` });
    handle.common.refs.set(`refs/heads/${newName}`, sha);
    const track = startSpec && trackingOf(handle, startSpec);
    if (track) {
      setUpstream(ctx, handle, newName, track.remote, track.branch);
      if (!quiet) ctx.print(`branch '${newName}' set up to track '${startSpec}'.\n`);
    }
    if (!quiet) ctx.warn(`Switched to a new branch '${newName}'\n`);
    return;
  }
  if (operands.length !== 1) {
    if (flags.has('--detach') && operands.length === 0) {
      if (!quiet) throw refuse('a detach with no revision, without -q');
      moveTo(ctx, handle, headSha(handle), { sha: headSha(handle), from: null, fromSha: headSha(handle) });
      return;
    }
    throw refuse(`${kind} with ${operands.length} operands`);
  }
  const [spec] = operands;
  if (flags.has('--detach')) {
    const sha = resolveCommit(fake, handle, spec);
    if (!sha) throw fatal(`invalid reference: ${spec}`);
    if (!quiet) throw refuse('a detach without -q');
    moveTo(ctx, handle, sha, { sha, from: fullRefOf(handle, spec), fromSha: sha });
    return;
  }
  const local = `refs/heads/${spec}`;
  if (handle.common.refs.has(local)) {
    const other = checkedOutAt(handle, spec);
    if (other === handle) {
      if (!quiet) ctx.warn(`Already on '${spec}'\n`);
      return;
    }
    if (other) throw fatal(`'${spec}' is already used by worktree at '${other.dir}'`);
    moveTo(ctx, handle, handle.common.refs.get(local), { ref: local });
    if (!quiet) ctx.warn(`Switched to branch '${spec}'\n`);
    return;
  }
  const remoteRef = remoteBranchFor(handle, spec);
  if (remoteRef) {
    const remote = remoteRef.split('/')[2];
    moveTo(ctx, handle, handle.common.refs.get(remoteRef), { ref: local });
    handle.common.refs.set(local, handle.common.refs.get(remoteRef));
    setUpstream(ctx, handle, spec, remote, spec);
    if (!quiet) {
      ctx.print(`branch '${spec}' set up to track '${remote}/${spec}'.\n`);
      ctx.warn(`Switched to a new branch '${spec}'\n`);
    }
    return;
  }
  if (kind === 'checkout') {
    const sha = resolveCommit(fake, handle, spec);
    if (sha) {
      if (!quiet) throw refuse('a detach without -q');
      moveTo(ctx, handle, sha, { sha, from: fullRefOf(handle, spec), fromSha: sha });
      return;
    }
    throw new GitFailure(1, `error: pathspec '${spec}' did not match any file(s) known to git\n`);
  }
  if (resolveCommit(fake, handle, spec)) throw refuse('a switch to a revision that is no branch');
  throw fatal(`invalid reference: ${spec}`);
}

function cmdSymbolicRef(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands } = parseFlags(args, { '--short': 'bool', '-q': 'bool', '--quiet': 'bool' });
  const quiet = flags.has('-q') || flags.has('--quiet');
  if (operands.length === 2) {
    if (operands[0] !== 'HEAD' || !/^refs\/heads\/.+/.test(operands[1])) throw refuse('symbolic-ref set outside HEAD and a branch');
    handle.head = { ref: operands[1] };
    ctx.changed = true;
    return;
  }
  if (operands.length === 1 && operands[0] !== 'HEAD') {
    const name = operands[0];
    const target = handle.common.symrefs.get(name);
    if (!target) throw new GitFailure(quiet ? 1 : 128, quiet ? '' : `fatal: ref ${name} is not a symbolic ref\n`);
    ctx.print(`${flags.has('--short') ? target.replace(/^refs\/(?:heads|remotes|tags)\//, '') : target}\n`);
    return;
  }
  if (operands.length !== 1) throw refuse('symbolic-ref of another name');
  if (!handle.head.ref) throw new GitFailure(quiet ? 1 : 128, quiet ? '' : 'fatal: ref HEAD is not a symbolic ref\n');
  ctx.print(`${flags.has('--short') ? handle.head.ref.replace(/^refs\/(?:heads|remotes|tags)\//, '') : handle.head.ref}\n`);
}

function cmdUpdateRef(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '-d': 'bool' });
  const refName = (name) => (name === 'HEAD' ? handle.head.ref ?? 'HEAD' : name);
  if (flags.has('-d')) {
    if (operands.length < 1 || operands.length > 2) throw refuse('update-ref -d with other arguments');
    const ref = refName(operands[0]);
    if (!handle.common.refs.has(ref)) throw new GitFailure(0, '');
    if (operands[1] !== undefined && handle.common.refs.get(ref) !== resolveRev(fake, handle, operands[1])) throw fatal(`update_ref failed for ref '${ref}': cannot lock ref '${ref}': is at ${handle.common.refs.get(ref)} but expected ${operands[1]}`);
    handle.common.refs.delete(ref);
    ctx.changed = true;
    return;
  }
  if (operands.length < 2 || operands.length > 3) throw refuse('update-ref with other arguments');
  const sha = resolveRev(fake, handle, operands[1]);
  if (!sha) throw fatal(`${operands[1]}: not a valid SHA1`);
  const ref = refName(operands[0]);
  if (ref === 'HEAD') {
    handle.head = { sha };
    ctx.changed = true;
    return;
  }
  if (!ref.startsWith('refs/')) throw fatal(`${ref}: not a valid ref name`);
  if (operands[2] !== undefined) {
    const expected = resolveRev(fake, handle, operands[2]);
    if ((handle.common.refs.get(ref) ?? null) !== expected) throw fatal(`cannot lock ref '${ref}': is at ${handle.common.refs.get(ref)} but expected ${operands[2]}`);
  }
  handle.common.refs.set(ref, sha);
  ctx.changed = true;
}

// ---------------------------------------------------------------- rev-parse, rev-list, merge-base

function unknownRevision(spec) {
  return new GitFailure(128, `fatal: ambiguous argument '${spec}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'\n`);
}

function cmdRevParse(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  let absolute = false;
  let verify = false;
  let quiet = false;
  let abbrev = false;
  let symbolic = false;
  const lines = [];
  const items = [];
  for (let at = 0; at < args.length; at += 1) {
    const arg = args[at];
    if (arg === '--verify') verify = true;
    else if (arg === '-q' || arg === '--quiet') quiet = true;
    else if (arg === '--git-path') {
      if (args[at + 1] === undefined) throw new GitFailure(129, 'error: option `git-path\' requires a value\n');
      items.push({ flag: arg, name: args[(at += 1)], absolute });
    }
    else if (arg === '--abbrev-ref') abbrev = true;
    else if (arg === '--symbolic-full-name') symbolic = true;
    else if (arg.startsWith('--path-format=')) {
      const value = arg.slice(14);
      if (value !== 'absolute' && value !== 'relative') throw fatal(`unknown argument to --path-format: ${value}`);
      absolute = value === 'absolute';
    } else if (['--show-toplevel', '--git-dir', '--git-common-dir', '--absolute-git-dir', '--is-bare-repository', '--is-shallow-repository'].includes(arg)) items.push({ flag: arg, absolute });
    else if (arg.startsWith('-')) throw refuse(`the flag ${arg}`);
    else items.push({ spec: arg });
  }
  const gitDirOf = (target) => (target.common.bare ? target.dir : target.name === null ? join(target.dir, '.git') : join(target.common.dir, '.git', 'worktrees', target.name));
  const commonDirOf = (target) => (target.common.bare ? target.common.dir : join(target.common.dir, '.git'));
  const display = (abs, isAbsolute_) => {
    if (isAbsolute_) return abs;
    const rel = relative(ctx.cwd, abs);
    return rel === '' ? '.' : rel;
  };
  for (const item of items) {
    if (item.flag) {
      if (item.flag === '--is-bare-repository') lines.push(String(handle.common.bare));
      else if (item.flag === '--is-shallow-repository') lines.push('false');
      else if (item.flag === '--git-path') {
        if (ctx.cwd !== handle.dir && !handle.common.bare) throw refuse('--git-path from a subfolder');
        if (!['rebase-merge', 'rebase-apply', 'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REBASE_HEAD'].includes(item.name)) throw refuse(`--git-path of ${item.name}`);
        const abs = join(gitDirOf(handle), item.name);
        lines.push(item.absolute || handle.name !== null ? abs : display(abs, false));
      }
      else if (item.flag === '--show-toplevel') {
        if (handle.common.bare) throw fatal('this operation must be run in a work tree');
        lines.push(handle.dir);
      } else if (item.flag === '--absolute-git-dir') lines.push(gitDirOf(handle));
      else if (item.flag === '--git-dir') {
        const atTop = ctx.cwd === handle.dir;
        lines.push(item.absolute || handle.name !== null || !atTop ? gitDirOf(handle) : handle.common.bare ? '.' : '.git');
      } else {
        const abs = commonDirOf(handle);
        lines.push(item.absolute || handle.name !== null ? abs : display(abs, false));
      }
      continue;
    }
    const { spec } = item;
    if (verify) {
      const found = resolveObject(fake, handle, spec);
      if (!found) throw new GitFailure(quiet ? 1 : 128, quiet ? '' : 'fatal: Needed a single revision\n');
      lines.push(found.sha);
      continue;
    }
    if (symbolic) {
      // only the upstream of the checked-out branch: its full name, or its short name with --abbrev-ref
      if (!/^@\{(?:u|upstream)\}$/.test(spec)) throw refuse('--symbolic-full-name of a name other than @{u}');
      if (!handle.head.ref) throw fatal('HEAD does not point to a branch');
      const upstream = upstreamOf(ctx, handle);
      if (!upstream) throw fatal(`no upstream configured for branch '${branchOf(handle)}'`);
      if (!handle.common.refs.has(upstream.ref)) throw refuse('an upstream with no remote-tracking branch');
      lines.push(abbrev ? upstream.label : upstream.ref);
      continue;
    }
    if (abbrev) {
      const name = spec === 'HEAD' ? (handle.head.ref ? branchOf(handle) : 'HEAD') : null;
      if (name === null) throw refuse('--abbrev-ref of a name other than HEAD');
      lines.push(name);
      continue;
    }
    const found = resolveObject(fake, handle, spec);
    if (!found) {
      throw new GitFailure(128, unknownRevision(spec).stderr, `${[...lines, spec].join('\n')}\n`);
    }
    lines.push(found.sha);
  }
  if (lines.length) ctx.print(`${lines.join('\n')}\n`);
}

function cmdRevList(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '--first-parent': 'bool', '--reverse': 'bool', '--count': 'bool', '--parents': 'bool', '--all': 'bool', '--merges': 'bool', '--max-parents': 'value', '-n': 'value' });
  if (!operands.length && !flags.has('--all')) throw new GitFailure(129, 'usage: git rev-list [<options>] <commit>... [--] [<path>...]\n');
  const { include, exclude } = revisionSet(ctx, handle, operands);
  if (flags.has('--all')) include.push(...new Set([...handle.common.refs.values(), ...(headSha(handle) ? [headSha(handle)] : [])]));
  let list = walk(fake, include, exclude, { firstParent: flags.has('--first-parent') });
  const parentsOf = (sha) => fake.commit(sha).parents;
  if (flags.has('--merges')) list = list.filter((sha) => parentsOf(sha).length >= 2);
  if (flags.has('--max-parents')) {
    const most = Number(flags.get('--max-parents')[0]);
    if (!Number.isInteger(most)) throw new GitFailure(128, `fatal: '${flags.get('--max-parents')[0]}': not an integer\n`);
    list = list.filter((sha) => parentsOf(sha).length <= most);
  }
  // `-n` limits the commits git shows; `--reverse` then turns what is left around.
  if (flags.has('-n')) {
    const most = Number(flags.get('-n')[0]);
    if (!Number.isInteger(most)) throw new GitFailure(128, `fatal: '${flags.get('-n')[0]}': not an integer\n`);
    list = list.slice(0, most);
  }
  if (flags.has('--count')) {
    ctx.print(`${list.length}\n`);
    return;
  }
  if (flags.has('--reverse')) list = list.reverse();
  if (flags.has('--parents')) list = list.map((sha) => [sha, ...parentsOf(sha)].join(' '));
  if (list.length) ctx.print(`${list.join('\n')}\n`);
}

function cmdMergeBase(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const ancestor = args[0] === '--is-ancestor';
  if (!(ancestor && args.length === 3) && !(!ancestor && args.length === 2 && !args[0].startsWith('-') && !args[1].startsWith('-'))) throw refuse('merge-base other than --is-ancestor A B and A B');
  const resolve2 = (spec) => {
    const sha = resolveCommit(fake, handle, spec);
    if (!sha) throw fatal(`Not a valid object name ${spec}`);
    return sha;
  };
  if (!ancestor) {
    const bases = mergeBases(fake, resolve2(args[0]), resolve2(args[1]));
    if (!bases.length) throw new GitFailure(1, '');
    if (bases.length > 1) throw refuse('merge-base with several merge bases');
    ctx.print(`${bases[0]}\n`);
    return;
  }
  const a = resolve2(args[1]);
  const b = resolve2(args[2]);
  if (!closure(fake, [b], false).has(a)) throw new GitFailure(1, '');
}

// ---------------------------------------------------------------- show, cat-file, ls-tree, ls-files

function cmdShow(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  if (args.length !== 1 || !args[0].includes(':') || args[0].startsWith(':')) throw refuse('show other than <rev>:<path>');
  const spec = args[0];
  const colon = spec.indexOf(':');
  const rev = resolveRev(fake, handle, spec.slice(0, colon));
  if (!rev) throw unknownRevision(spec);
  const found = resolveObject(fake, handle, spec);
  if (!found) {
    const path = spec.slice(colon + 1);
    throw fatal(`path '${path}' does not exist in '${spec.slice(0, colon)}'`);
  }
  if (found.type === 'blob') ctx.print(fake.object(found.sha).data);
  else if (found.type === 'tree') ctx.print(`tree ${spec}\n\n${treeEntries(fake, found.sha).map((entry) => `${entry.name}${entry.type === 'tree' ? '/' : ''}\n`).join('')}`);
  else throw refuse('show of a commit entry');
}

const lsEntryText = (entry, name) => `${entry.mode.padStart(6, '0')} ${entry.type} ${entry.sha}\t${name}`;

function commitText(fake, sha) {
  return fake.object(sha).data;
}

function cmdCatFile(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '-e': 'bool', '-t': 'bool', '-p': 'bool', '--batch': 'bool' });
  if (flags.has('--batch')) {
    if (operands.length || flags.size !== 1) throw refuse('cat-file --batch with other arguments');
    const parts = [];
    for (const line of ctx.input.toString('latin1').split('\n').filter(Boolean)) {
      let spec = line;
      const at = line.indexOf(':./');
      if (at > 0) spec = `${line.slice(0, at)}:${relative(handle.dir, resolve(ctx.cwd, line.slice(at + 1))).split(sep).join('/')}`;
      const found = resolveObject(fake, handle, spec);
      if (!found) {
        parts.push(Buffer.from(`${line} missing\n`));
        continue;
      }
      if (found.type === 'tree') throw refuse('cat-file --batch of a tree');
      const data = fake.object(found.sha).data;
      parts.push(Buffer.from(`${found.sha} ${found.type} ${data.length}\n`), data, Buffer.from('\n'));
    }
    ctx.print(Buffer.concat(parts));
    return;
  }
  if (operands.length === 2 && flags.size === 0 && operands[0] === 'blob') {
    const blob = resolveObject(fake, handle, operands[1]);
    if (!blob) throw fatal(`Not a valid object name ${operands[1]}`);
    if (blob.type !== 'blob') throw refuse('cat-file blob of another kind of object');
    ctx.print(fake.object(blob.sha).data);
    return;
  }
  if (operands.length !== 1 || flags.size !== 1) throw refuse('cat-file with other arguments');
  const spec = operands[0];
  const found = resolveObject(fake, handle, spec);
  if (flags.has('-e')) {
    if (!found) {
      const text = HEX40.test(spec) || /^[0-9a-f]{4,}$/.test(spec) ? '' : `fatal: Not a valid object name ${spec}\n`;
      throw new GitFailure(text ? 128 : 1, text);
    }
    return;
  }
  if (!found) throw fatal(`Not a valid object name ${spec}`);
  if (flags.has('-t')) {
    ctx.print(`${found.type}\n`);
    return;
  }
  if (found.type === 'blob' || found.type === 'commit') ctx.print(commitText(fake, found.sha));
  else ctx.print(`${treeEntries(fake, found.sha).map((entry) => lsEntryText(entry, entry.name)).join('\n')}\n`);
}

function cmdLsTree(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands, after } = parseFlags(args, { '-r': 'bool', '-z': 'bool', '--name-only': 'bool' });
  if (ctx.cwd !== handle.dir) throw refuse('ls-tree from a subfolder');
  const [spec, ...paths] = [...operands, ...after];
  if (spec === undefined) throw new GitFailure(129, 'usage: git ls-tree [<options>] <tree-ish> [<path>...]\n');
  const found = resolveObject(fake, handle, spec);
  if (!found) throw fatal(`Not a valid object name ${spec}`);
  const treeId = found.type === 'commit' ? fake.commit(found.sha).tree : found.type === 'tree' ? found.sha : null;
  if (!treeId) throw fatal(`not a tree object`);
  const recursive = flags.has('-r');
  const list = [];
  const collect = (id, prefix) => {
    for (const entry of treeEntries(fake, id)) {
      const name = `${prefix}${entry.name}`;
      if (entry.type === 'tree' && recursive) collect(entry.sha, `${name}/`);
      else list.push({ entry, name });
    }
  };
  collect(treeId, '');
  const wanted = paths.map((path) => (path.endsWith('/') ? { dir: path.slice(0, -1) } : { exact: path }));
  let shown = list;
  if (wanted.length) {
    shown = [];
    for (const spec2 of wanted) {
      if (spec2.exact !== undefined) {
        const hit = list.filter(({ name }) => name === spec2.exact || (recursive && name.startsWith(`${spec2.exact}/`)));
        if (hit.length) shown.push(...hit);
        else {
          const entry = treeEntry(fake, treeId, spec2.exact);
          if (entry && entry.type !== 'tree') shown.push({ entry, name: spec2.exact });
          else if (entry && !recursive) shown.push({ entry, name: spec2.exact });
        }
      } else {
        const entry = treeEntry(fake, treeId, spec2.dir);
        if (entry && entry.type === 'tree') {
          const inner = [];
          const gather = (id, prefix) => {
            for (const item of treeEntries(fake, id)) {
              const name = `${prefix}${item.name}`;
              if (item.type === 'tree' && recursive) gather(item.sha, `${name}/`);
              else inner.push({ entry: item, name });
            }
          };
          gather(entry.sha, `${spec2.dir}/`);
          shown.push(...inner);
        }
      }
    }
  }
  const end = flags.has('-z') ? '\0' : '\n';
  const text = shown.map(({ entry, name }) => (flags.has('--name-only') ? name : lsEntryText(entry, name))).map((line) => line + end).join('');
  if (text) ctx.print(text);
}

function cmdLsFiles(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands, after } = parseFlags(args, { '-z': 'bool', '--cached': 'bool', '-c': 'bool', '--others': 'bool', '-o': 'bool', '--exclude-standard': 'bool' });
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const cached = flags.has('--cached') || flags.has('-c') || !(flags.has('--others') || flags.has('-o'));
  const others = flags.has('--others') || flags.has('-o');
  const standard = flags.has('--exclude-standard');
  const raw = [...operands, ...after];
  const specs = raw.length ? pathspecs(ctx, handle, raw) : pathspecs(ctx, handle, ['.']);
  const out = [];
  if (cached) for (const path of sortedPaths(handle.index.keys())) if (anySpec(specs, path)) out.push(path);
  if (others) {
    const isIgnored = standard ? ignorer(handle) : () => false;
    for (const path of listWorking(handle, isIgnored)) if (!handle.index.has(path) && anySpec(specs, path)) out.push(path);
  }
  const end = flags.has('-z') ? '\0' : '\n';
  const text = out.map((path) => relative(ctx.cwd, join(handle.dir, path)).split(sep).join('/')).map((path) => path + end).join('');
  if (text) ctx.print(text);
}

// ---------------------------------------------------------------- log

function formatCommit(fake, sha, format) {
  const commit = fake.commit(sha);
  let out = '';
  for (let i = 0; i < format.length; i += 1) {
    if (format[i] !== '%') {
      out += format[i];
      continue;
    }
    const next = format[i + 1];
    if (next === '%') {
      out += '%';
      i += 1;
    } else if (next === 'H') {
      out += sha;
      i += 1;
    } else if (next === 'h') {
      out += short(sha);
      i += 1;
    } else if (next === 'P') {
      out += commit.parents.join(' ');
      i += 1;
    } else if (next === 's') {
      out += subjectOf(commit.message);
      i += 1;
    } else if (next === 'B') {
      out += commit.message;
      i += 1;
    } else if (next === 'n') {
      out += '\n';
      i += 1;
    } else if (next === 'x') {
      const hex = format.slice(i + 2, i + 4);
      if (!/^[0-9a-fA-F]{2}$/.test(hex)) throw refuse('a %x placeholder without two hex digits');
      out += String.fromCharCode(parseInt(hex, 16));
      i += 3;
    } else throw refuse(`the placeholder %${next ?? ''}`);
  }
  return out;
}

function cmdLog(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  let format = null;
  let separator = false;
  let limit = null;
  let firstParent = false;
  let rawPaths = [];
  const specs = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--') {
      rawPaths = args.slice(i + 1);
      break;
    }
    if (arg === '--topo-order') continue;
    if (arg.startsWith('--format=')) format = arg.slice(9);
    else if (arg.startsWith('--pretty=format:')) {
      format = arg.slice(16);
      separator = true;
    } else if (arg === '--first-parent') firstParent = true;
    else if (arg === '-n') limit = Number(args[(i += 1)]);
    else if (/^-n\d+$/.test(arg)) limit = Number(arg.slice(2));
    else if (/^-\d+$/.test(arg)) limit = Number(arg.slice(1));
    else if (arg.startsWith('--max-count=')) limit = Number(arg.slice(12));
    else if (arg.startsWith('-')) throw refuse(`the flag ${arg}`);
    else specs.push(arg);
  }
  if (format === null) throw refuse('log without --format');
  if (limit !== null && !Number.isInteger(limit)) throw new GitFailure(128, 'fatal: -n requires a number\n');
  if (!specs.length && !headSha(handle)) throw fatal(`your current branch '${branchOf(handle) ?? 'HEAD'}' does not have any commits yet`);
  const { include, exclude } = revisionSet(ctx, handle, specs.length ? specs : ['HEAD']);
  let list = walk(fake, include, exclude, { firstParent });
  if (rawPaths.length) {
    // History simplification: a commit that matches one of its parents in the paths is left out, and only that parent is followed.
    const only = pathspecs(ctx, handle, rawPaths);
    const slice = (sha) => {
      const flat = flatOfCommit(fake, sha);
      return new Map([...flat].filter(([path]) => anySpec(only, path)));
    };
    const same = (a, b) => a.size === b.size && [...a].every(([path, entry]) => sameEntry(entry, b.get(path)));
    const keep = new Set();
    const followed = new Set();
    const stack = [...include];
    while (stack.length) {
      const sha = stack.pop();
      if (followed.has(sha)) continue;
      followed.add(sha);
      const parents = fake.commit(sha).parents;
      const mine = slice(sha);
      const matching = parents.find((parent) => same(mine, slice(parent)));
      if (matching) stack.push(matching);
      else {
        if (parents.length || mine.size) keep.add(sha);
        stack.push(...parents);
      }
    }
    list = list.filter((sha) => keep.has(sha));
  }
  if (limit !== null) list = list.slice(0, limit);
  const texts = list.map((sha) => formatCommit(fake, sha, format));
  ctx.print(separator ? texts.join('\n') : texts.map((text) => `${text}\n`).join(''));
}

// ---------------------------------------------------------------- status, diff, diff-tree, grep

function upstreamOf(ctx, handle) {
  const name = branchOf(handle);
  if (!name) return null;
  const remote = ctx.config(handle, `branch.${name}.remote`);
  const merge = ctx.config(handle, `branch.${name}.merge`);
  if (!remote || !merge) return null;
  const branch = merge.replace(/^refs\/heads\//, '');
  return remote === '.' ? { label: branch, ref: `refs/heads/${branch}` } : { label: `${remote}/${branch}`, ref: `refs/remotes/${remote}/${branch}` };
}

function untrackedEntries(handle, mode) {
  const isIgnored = ignorer(handle);
  const trackedDirs = new Set();
  for (const path of handle.index.keys()) {
    const parts = path.split('/');
    for (let depth = 1; depth < parts.length; depth += 1) trackedDirs.add(parts.slice(0, depth).join('/'));
  }
  const out = [];
  const anyFile = (rel) => {
    for (const entry of readdirSync(join(handle.dir, rel), { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const path = `${rel}/${entry.name}`;
      if (entry.isDirectory()) {
        if (!isIgnored(path, true) && (existsSync(join(handle.dir, path, '.git')) || anyFile(path))) return true;
      } else if (!isIgnored(path, false)) return true;
    }
    return false;
  };
  const visit = (rel) => {
    for (const entry of readdirSync(join(handle.dir, rel), { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const path = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (isIgnored(path, true)) continue;
        if (existsSync(join(handle.dir, path, '.git'))) {
          out.push(`${path}/`);
          continue;
        }
        if (!trackedDirs.has(path) && mode === 'normal') {
          if (anyFile(path)) out.push(`${path}/`);
        } else visit(path);
      } else if (!handle.index.has(path) && !isIgnored(path, false)) out.push(path);
    }
  };
  visit('');
  return out.sort(byteOrder);
}

function cmdStatus(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  let porcelain = false;
  let nul = false;
  let branchLine = false;
  let mode = 'normal';
  const dashAt = args.indexOf('--');
  const given = dashAt === -1 ? args : args.slice(0, dashAt);
  const specs = dashAt === -1 ? [] : pathspecs(ctx, handle, args.slice(dashAt + 1));
  for (const arg of given) {
    if (arg === '--porcelain' || arg === '--porcelain=v1' || arg === '--porcelain=1' || arg === '--short' || arg === '-s') porcelain = true;
    else if (arg === '-z') nul = true;
    else if (arg === '-b') branchLine = true;
    else if (arg === '-uall') mode = 'all';
    else if (arg === '-unormal') mode = 'normal';
    else if (arg === '-uno') mode = 'no';
    else if (/^--untracked-files=(no|normal|all)$/.test(arg)) mode = arg.slice(18);
    else throw refuse(`the argument ${arg}`);
  }
  if (!porcelain) throw refuse('status without --porcelain');
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const end = nul ? '\0' : '\n';
  let text = '';
  if (branchLine) {
    let line;
    const sha = headSha(handle);
    if (!handle.head.ref) line = 'HEAD (no branch)';
    else if (!sha) line = `No commits yet on ${branchOf(handle)}`;
    else {
      line = branchOf(handle);
      const upstream = upstreamOf(ctx, handle);
      if (upstream) {
        line += `...${upstream.label}`;
        const target = handle.common.refs.get(upstream.ref);
        if (!target) line += ' [gone]';
        else {
          const ahead = walk(fake, [sha], [target]).length;
          const behind = walk(fake, [target], [sha]).length;
          if (ahead || behind) line += ` [${[ahead ? `ahead ${ahead}` : '', behind ? `behind ${behind}` : ''].filter(Boolean).join(', ')}]`;
        }
      }
    }
    text += `## ${line}${end}`;
  }
  const head = headFlat(fake, handle);
  const rows = new Map();
  for (const item of changes(fake, head, handle.index, { renames: true })) {
    if (item.status === 'R') rows.set(item.path, { x: 'R', y: ' ', path: item.path, from: item.from });
    else rows.set(item.path, { x: item.status, y: ' ', path: item.path });
  }
  for (const [path, entry] of handle.index) {
    const work = workingEntry(handle, path);
    let y = ' ';
    if (!work) y = 'D';
    else if (work.mode !== entry.mode || hashObject('blob', work.data) !== entry.sha) y = work.mode === '120000' || entry.mode === '120000' ? 'T' : 'M';
    if (y === ' ') continue;
    const row = rows.get(path) ?? { x: ' ', y: ' ', path };
    row.y = y;
    rows.set(path, row);
  }
  for (const path of handle.merging?.conflicts ?? []) rows.set(path, { x: handle.merging.added?.includes(path) ? 'A' : 'U', y: handle.merging.added?.includes(path) ? 'A' : 'U', path });
  for (const row of [...rows.values()].sort((a, b) => byteOrder(a.path, b.path))) {
    if (!anySpec(specs, row.path) && !(row.from && anySpec(specs, row.from))) continue;
    if (nul) text += `${row.x}${row.y} ${row.path}\0${row.from ? `${row.from}\0` : ''}`;
    else text += `${row.x}${row.y} ${row.from ? `${cQuote(row.from, { space: true })} -> ` : ''}${cQuote(row.path, { space: true })}\n`;
  }
  if (mode !== 'no') {
    for (const path of untrackedEntries(handle, mode)) {
      if (specs.length && !specs.some((spec) => specMatches(spec, path.replace(/\/$/, '')) || (path.endsWith('/') && spec.rel.startsWith(path)))) continue;
      text += `?? ${nul ? path : cQuote(path, { space: true })}${end}`;
    }
  }
  if (text) ctx.print(text);
}

function flatOfIndex(handle) {
  return handle.index;
}

// A revision (or tree) argument as a flat tree.
function flatOfRev(ctx, handle, spec) {
  const sha = resolveRev(ctx.fake, handle, spec);
  if (!sha) throw unknownRevision(spec);
  const object = ctx.fake.object(sha);
  if (object.type === 'commit') return ctx.fake.flat(ctx.fake.commit(sha).tree);
  if (object.type === 'tree') return ctx.fake.flat(sha);
  throw fatal(`${spec}: not a tree`);
}

function nameLines(items, nul) {
  return items.map((item) => item.path + (nul ? '\0' : '\n')).join('');
}

// ---- patch text (`git diff HEAD --binary`)

// The lines of a file, each with its newline when it has one.
const textLines = (buffer) => {
  const text = buffer.toString('latin1');
  const out = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') {
      out.push(text.slice(start, i + 1));
      start = i + 1;
    }
  }
  if (start < text.length) out.push(text.slice(start));
  return out;
};

// The edit script between two line lists: [{ kind: ' ' | '-' | '+', line }], by the longest common subsequence of what the
// common prefix and suffix leave.
function editScript(left, right) {
  let prefix = 0;
  while (prefix < left.length && prefix < right.length && left[prefix] === right[prefix]) prefix += 1;
  let suffix = 0;
  while (suffix < left.length - prefix && suffix < right.length - prefix && left[left.length - 1 - suffix] === right[right.length - 1 - suffix]) suffix += 1;
  const x = left.slice(prefix, left.length - suffix);
  const y = right.slice(prefix, right.length - suffix);
  if (x.length * y.length > 4_000_000) throw refuse('a patch of a file that large');
  const table = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i -= 1) {
    for (let j = y.length - 1; j >= 0; j -= 1) table[i][j] = x[i] === y[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  }
  const ops = left.slice(0, prefix).map((line) => ({ kind: ' ', line }));
  let i = 0;
  let j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) {
      ops.push({ kind: ' ', line: x[i] });
      i += 1;
      j += 1;
    } else if (i < x.length && (j === y.length || table[i + 1][j] >= table[i][j + 1])) {
      ops.push({ kind: '-', line: x[i] });
      i += 1;
    } else {
      ops.push({ kind: '+', line: y[j] });
      j += 1;
    }
  }
  for (const line of left.slice(left.length - suffix)) ops.push({ kind: ' ', line });
  return ops;
}

// The hunks of an edit script with three lines of context, as git prints them (the line a hunk follows is the first
// line above it that starts with a letter, `_` or `$`).
function hunkText(ops, left, context = 3) {
  const CONTEXT = context;
  const changed = ops.map((op, at) => (op.kind === ' ' ? -1 : at)).filter((at) => at >= 0);
  if (!changed.length) return '';
  const groups = [];
  for (const at of changed) {
    const last = groups[groups.length - 1];
    if (last && at - last.end - 1 <= 2 * CONTEXT) last.end = at;
    else groups.push({ start: at, end: at });
  }
  let text = '';
  const oldBefore = [];
  let oldCount = 0;
  let newCount = 0;
  for (const op of ops) {
    oldBefore.push(oldCount);
    if (op.kind !== '+') oldCount += 1;
    if (op.kind !== '-') newCount += 1;
  }
  const newBefore = [];
  let n = 0;
  for (const op of ops) {
    newBefore.push(n);
    if (op.kind !== '-') n += 1;
  }
  for (const group of groups) {
    const from = Math.max(0, group.start - CONTEXT);
    const to = Math.min(ops.length - 1, group.end + CONTEXT);
    const slice = ops.slice(from, to + 1);
    const oldLen = slice.filter((op) => op.kind !== '+').length;
    const newLen = slice.filter((op) => op.kind !== '-').length;
    const oldStart = oldLen === 0 ? oldBefore[from] : oldBefore[from] + 1;
    const newStart = newLen === 0 ? newBefore[from] : newBefore[from] + 1;
    let heading = '';
    for (let at = oldBefore[from] - 1; at >= 0; at -= 1) {
      if (/^[A-Za-z_$]/.test(left[at])) {
        heading = ` ${left[at].replace(/\n$/, '').replace(/\s+$/, '').slice(0, 80)}`;
        break;
      }
    }
    const span = (start, len) => (len === 1 ? `${start}` : `${start},${len}`);
    text += `@@ -${span(oldStart, oldLen)} +${span(newStart, newLen)} @@${heading}\n`;
    for (const op of slice) {
      text += `${op.kind}${op.line}`;
      if (!op.line.endsWith('\n')) text += '\n\\ No newline at end of file\n';
    }
  }
  return text;
}

// The patch text of a list of { path, before, after } (each side { mode, sha, data? } or null), with `context` lines around a change.
// A binary side is refused unless `text` reads it in lines like any other, as `git diff --text` does.
function renderPatch(fake, list, context, { text: asText = false } = {}) {
  let text = '';
  for (const { path, before, after } of list) {
    if (!before && !after) continue;
    if (before && after && before.sha === after.sha && before.mode === after.mode) continue;
    if ((before && before.mode === '120000') || (after && after.mode === '120000')) throw refuse('a patch of a symbolic link');
    const oldData = before ? before.data ?? fake.object(before.sha).data : Buffer.alloc(0);
    const newData = after ? after.data ?? fake.object(after.sha).data : Buffer.alloc(0);
    if (!asText && (isBinary(oldData) || isBinary(newData))) throw refuse('a patch of a binary file');
    const zero = '0'.repeat(7);
    const [oldId, newId] = [before ? short(before.sha) : zero, after ? short(after.sha) : zero];
    text += `diff --git a/${path} b/${path}\n`;
    if (!before) text += `new file mode ${after.mode}\nindex ${zero}..${newId}\n`;
    else if (!after) text += `deleted file mode ${before.mode}\nindex ${oldId}..${zero}\n`;
    else if (before.mode !== after.mode) text += `old mode ${before.mode}\nnew mode ${after.mode}\n${before.sha !== after.sha ? `index ${oldId}..${newId}\n` : ''}`;
    else text += `index ${oldId}..${newId} ${after.mode}\n`;
    if (before && after && before.sha === after.sha) continue;
    if (!oldData.length && !newData.length) continue;
    text += `--- ${before ? `a/${path}` : '/dev/null'}\n+++ ${after ? `b/${path}` : '/dev/null'}\n`;
    const left = textLines(oldData);
    text += hunkText(editScript(left, textLines(newData)), left, context);
  }
  return text;
}

// `git diff <commit>`: the commit's tree against the working folder for every file the commit or the index holds.
function patchOfWorking(fake, handle, headTree, context) {
  const paths = sortedPaths(new Set([...headTree.keys(), ...handle.index.keys()]));
  const gone = [];
  const made = [];
  const list = [];
  for (const path of paths) {
    const before = headTree.get(path) ?? null;
    const work = handle.index.has(path) ? workingEntry(handle, path) : null;
    const after = work ? { mode: work.mode, sha: fake.put('blob', work.data), data: work.data } : null;
    if (before && !after) gone.push({ path, entry: before });
    else if (!before && after) made.push({ path, entry: after });
    list.push({ path, before, after });
  }
  if (gone.length && made.length && detectRenames(fake, gone, made).length) throw refuse('a patch with a rename');
  return renderPatch(fake, list, context);
}

function cmdDiff(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const contextArg = args.find((arg) => /^-U\d+$/.test(arg));
  const context = contextArg ? Number(contextArg.slice(2)) : 3;
  // --no-ext-diff and --no-textconv change nothing here: the fake runs no external diff and no textconv driver. --text is a patch's alone.
  const { flags, operands, after } = parseFlags(args.filter((arg) => arg !== contextArg), {
    '--name-only': 'bool', '-z': 'bool', '--no-renames': 'bool', '--cached': 'bool', '--binary': 'bool', '--diff-filter': 'value', '--numstat': 'bool', '--name-status': 'bool', '--find-renames': 'bool', '--quiet': 'bool', '--exit-code': 'bool', '--no-ext-diff': 'bool', '--no-textconv': 'bool', '--text': 'bool',
  });
  if (flags.has('--binary') && !contextArg && flags.size === 1) {
    if (operands.length !== 1 || after.length || /\.\./.test(operands[0])) throw refuse('diff --binary other than against one revision');
    if (handle.common.bare) throw fatal('this operation must be run in a work tree');
    const text = patchOfWorking(fake, handle, flatOfRev(ctx, handle, operands[0]), 3);
    if (text) ctx.print(text);
    return;
  }
  const format = flags.has('--name-only') ? 'names' : flags.has('--name-status') ? 'status' : flags.has('--numstat') ? 'numstat' : contextArg ? 'patch' : flags.has('--quiet') || flags.has('--exit-code') ? 'names' : null;
  if (!format || flags.has('--binary')) throw refuse('diff without --name-only');
  if (flags.has('--text') && format !== 'patch') throw refuse('--text other than with a patch');
  if (handle.common.bare && !flags.has('--cached') && operands.length === 0) throw fatal('this operation must be run in a work tree');
  const specs = after.length ? pathspecs(ctx, handle, after) : [];
  const only = specs.length ? (path) => anySpec(specs, path) : null;
  const renames = flags.has('--find-renames') || !flags.has('--no-renames');
  let items;
  if (flags.has('--cached')) {
    if (operands.length > 1) throw refuse('diff --cached with two revisions');
    const base = operands.length ? flatOfRev(ctx, handle, operands[0]) : headFlat(fake, handle);
    items = changes(fake, base, flatOfIndex(handle), { renames, only });
  } else if (operands.length === 0) {
    if (format !== 'names') throw refuse('a diff of the working folder against the index with more than names');
    items = [];
    for (const [path, entry] of [...handle.index].sort((a, b) => byteOrder(a[0], b[0]))) {
      if (only && !only(path)) continue;
      if (handle.merging?.conflicts.includes(path)) {
        items.push({ status: 'U', path });
        continue;
      }
      const work = workingEntry(handle, path);
      if (!work) items.push({ status: 'D', path });
      else if (work.mode !== entry.mode || hashObject('blob', work.data) !== entry.sha) items.push({ status: 'M', path });
    }
  } else if (operands.length === 2) {
    items = changes(fake, flatOfRev(ctx, handle, operands[0]), flatOfRev(ctx, handle, operands[1]), { renames, only });
  } else if (operands.length === 1 && /\.\.\.?/.test(operands[0])) {
    const three = operands[0].includes('...');
    const [left, right] = operands[0].split(three ? '...' : '..');
    let a = resolveCommit(fake, handle, left || 'HEAD');
    const b = resolveCommit(fake, handle, right || 'HEAD');
    if (!a) throw unknownRevision(operands[0]);
    if (!b) throw unknownRevision(operands[0]);
    if (three) {
      const bases = mergeBases(fake, a, b);
      if (!bases.length) throw fatal(`${operands[0]}: no merge base`);
      a = bases[0];
    }
    items = changes(fake, flatOfCommit(fake, a), flatOfCommit(fake, b), { renames, only });
  } else throw refuse('diff against one revision');
  if (flags.has('--diff-filter')) {
    const letters = flags.get('--diff-filter')[0];
    if (!/^[ADMRTCU]+$/.test(letters)) throw refuse(`--diff-filter=${letters}`);
    items = items.filter((item) => letters.includes(item.status));
  }
  let text;
  if (format === 'names') text = nameLines(items, flags.has('-z'));
  else if (format === 'status') text = items.map((item) => (item.status === 'R' ? `R${String(item.score).padStart(3, '0')}\t${item.from}\t${item.path}\n` : `${item.status}\t${item.path}\n`)).join('');
  else {
    if (items.some((item) => item.status === 'R')) throw refuse('a patch or a numstat with a rename');
    const sides = items.map((item) => ({ path: item.path, before: item.status === 'A' ? null : (item.status === 'D' ? item.entry : item.before), after: item.status === 'D' ? null : item.entry }));
    if (format === 'patch') text = renderPatch(fake, sides, context, { text: flags.has('--text') });
    else {
      text = '';
      for (const { path, before, after: next } of sides) {
        const oldData = before ? fake.object(before.sha).data : Buffer.alloc(0);
        const newData = next ? fake.object(next.sha).data : Buffer.alloc(0);
        if (isBinary(oldData) || isBinary(newData)) text += `-\t-\t${path}\n`;
        else {
          const count = lineCounts(oldData, newData);
          text += `${count.added}\t${count.deleted}\t${path}\n`;
        }
      }
    }
  }
  if (flags.has('--quiet')) {
    if (items.length) throw new GitFailure(1, '');
    return;
  }
  if (flags.has('--exit-code') && items.length) throw new GitFailure(1, '', text);
  if (text) ctx.print(text);
}

function cmdDiffTree(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '--name-only': 'bool', '-r': 'bool', '-m': 'bool', '--root': 'bool', '--no-commit-id': 'bool', '--no-renames': 'bool', '-z': 'bool' });
  if (!flags.has('--name-only')) throw refuse('diff-tree without --name-only');
  if (operands.length < 1 || operands.length > 2) throw refuse('diff-tree with other arguments');
  const nul = flags.has('-z');
  const recursive = flags.has('-r');
  const top = (items) => {
    if (recursive) return items;
    const seen = new Set();
    const out = [];
    for (const item of items) {
      const name = item.path.split('/')[0];
      if (seen.has(name)) continue;
      seen.add(name);
      out.push({ ...item, path: name });
    }
    return out;
  };
  let text = '';
  if (operands.length === 2) {
    text = nameLines(top(changes(fake, flatOfRev(ctx, handle, operands[0]), flatOfRev(ctx, handle, operands[1]))), nul);
  } else {
    const sha = resolveCommit(fake, handle, operands[0]);
    if (!sha) throw unknownRevision(operands[0]);
    const commit = fake.commit(sha);
    const noId = flags.has('--no-commit-id');
    const sides = commit.parents.length === 0 ? (flags.has('--root') ? [null] : []) : commit.parents.length === 1 ? [commit.parents[0]] : (flags.has('-m') ? commit.parents : []);
    for (const parent of sides) {
      const items = top(changes(fake, parent ? flatOfCommit(fake, parent) : new Map(), flatOfCommit(fake, sha)));
      if (!items.length) continue;
      if (!noId) text += `${sha}${nul ? '\0' : '\n'}`;
      text += nameLines(items, nul);
    }
  }
  if (text) ctx.print(text);
}

// A POSIX basic expression (GNU flavour) as a RegExp.
function basicRegex(pattern) {
  let out = '';
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === '\\' && i + 1 < pattern.length) {
      const next = pattern[i + 1];
      i += 1;
      if ('()|+?{}'.includes(next)) out += next;
      else if ('wWsSbB<>'.includes(next)) out += next === '<' || next === '>' ? '\\b' : `\\${next}`;
      else out += next.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    } else if (ch === '[') {
      const close = pattern.indexOf(']', pattern[i + 1] === '^' ? i + 3 : i + 2);
      if (close === -1) throw new GitFailure(128, `fatal: command line, '${pattern}': Unmatched [, [^, [:, [., or [=\n`);
      let body = pattern.slice(i + 1, close).replace(/\\/g, '\\\\');
      body = body.replace(/\[:alpha:\]/g, 'a-zA-Z').replace(/\[:digit:\]/g, '0-9').replace(/\[:alnum:\]/g, 'a-zA-Z0-9').replace(/\[:space:\]/g, '\\s').replace(/\[:upper:\]/g, 'A-Z').replace(/\[:lower:\]/g, 'a-z');
      out += `[${body}]`;
      i = close;
    } else if ('(){}|+?'.includes(ch)) out += `\\${ch}`;
    else if (ch === '*' && (i === 0)) out += '\\*';
    else if (ch === '/') out += '\\/';
    else out += ch;
  }
  return new RegExp(out);
}

function cmdGrep(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const patterns = [];
  const flags = new Set();
  const operands = [];
  const paths = [];
  let dashes = false;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (dashes) paths.push(arg);
    else if (arg === '--') dashes = true;
    else if (arg === '-e') patterns.push(args[(i += 1)]);
    else if (['-I', '-l', '-q', '-z', '-F'].includes(arg)) flags.add(arg);
    else if (arg.startsWith('-') && arg.length > 1) throw refuse(`the flag ${arg}`);
    else operands.push(arg);
  }
  if (!patterns.length) {
    if (!operands.length) throw new GitFailure(128, 'fatal: no pattern given\n');
    patterns.push(operands.shift());
  }
  if (ctx.cwd !== handle.dir) throw refuse('grep from a subfolder');
  if (operands.length > 1) throw refuse('grep in two revisions');
  if (handle.common.bare && !operands.length) throw fatal('this operation must be run in a work tree');
  const regexes = patterns.map((pattern) => (flags.has('-F') ? new RegExp(pattern.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')) : basicRegex(pattern)));
  const specs = paths.length ? pathspecs(ctx, handle, paths) : [];
  let source;
  let prefix = '';
  if (operands.length) {
    const sha = resolveRev(fake, handle, operands[0]);
    if (!sha) throw unknownRevision(operands[0]);
    const flat = flatOfRev(ctx, handle, operands[0]);
    prefix = `${operands[0]}:`;
    source = sortedPaths(flat.keys()).filter((path) => anySpec(specs, path)).map((path) => ({ path, data: fake.object(flat.get(path).sha).data }));
  } else {
    source = sortedPaths(handle.index.keys()).filter((path) => anySpec(specs, path)).map((path) => ({ path, work: workingEntry(handle, path) })).filter((item) => item.work).map((item) => ({ path: item.path, data: item.work.data }));
  }
  const nul = flags.has('-z');
  let text = '';
  let any = false;
  for (const { path, data } of source) {
    const binary = isBinary(data);
    if (binary && flags.has('-I')) continue;
    const lines = data.toString('latin1').split('\n');
    if (lines[lines.length - 1] === '') lines.pop();
    const hits = lines.filter((line) => regexes.some((regex) => regex.test(line)));
    if (!hits.length) continue;
    any = true;
    if (flags.has('-q')) break;
    if (flags.has('-l')) text += `${prefix}${path}${nul ? '\0' : '\n'}`;
    else if (binary) text += `Binary file ${prefix}${path} matches\n`;
    else for (const line of hits) text += `${prefix}${path}${nul ? '\0' : ':'}${line}\n`;
  }
  if (!any) throw new GitFailure(1, '');
  if (text) ctx.print(Buffer.from(text, 'latin1'));
}

// ---------------------------------------------------------------- remotes: ls-remote, fetch, push

const NO_REPOSITORY = (what) => new GitFailure(128, `fatal: '${what}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.\n`);

// A remote by name or by path: { name, url, remote } where `remote` is the handle of the repository it names.
function resolveRemote(ctx, handle, given, { push = false } = {}) {
  const configured = ctx.config(handle, `remote.${given}.url`);
  const url = (push ? ctx.config(handle, `remote.${given}.pushurl`) : undefined) ?? configured ?? given;
  let path = url.startsWith('file://') ? url.slice(7) : url;
  if (!isAbsolute(path)) path = resolve(handle.common.bare ? handle.dir : handle.common.dir, path);
  let dir = realOf(path);
  let found = ctx.fake.handleAt(dir);
  if (!found && basename(dir) === '.git') found = ctx.fake.handleAt(dirname(dir));
  if (!found) throw NO_REPOSITORY(given);
  dir = found.dir;
  return { name: configured === undefined ? null : given, url, remote: found.common.bare ? found : found.common.handles[0] };
}

function defaultRemote(ctx, handle) {
  const name = branchOf(handle);
  return (name && ctx.config(handle, `branch.${name}.remote`)) || 'origin';
}

function cmdLsRemote(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands } = parseFlags(args, { '--heads': 'bool' });
  const [given = defaultRemote(ctx, handle), ...patterns] = operands;
  const target = resolveRemote(ctx, handle, given);
  const refs = target.remote.common.refs;
  const lines = [];
  const matches = (ref) => !patterns.length || patterns.some((pattern) => ref === pattern || ref.endsWith(`/${pattern}`) || globRegex(pattern).test(ref) || globRegex(`*/${pattern}`).test(ref));
  const headSha0 = flags.has('--heads') ? null : headSha(target.remote);
  if (headSha0 && matches('HEAD')) lines.push(`${headSha0}\tHEAD`);
  for (const ref of [...refs.keys()].filter((name) => (flags.has('--heads') ? name.startsWith('refs/heads/') : name.startsWith('refs/'))).sort(byteOrder)) {
    if (!matches(ref)) continue;
    lines.push(`${refs.get(ref)}\t${ref}`);
  }
  if (lines.length) ctx.print(`${lines.join('\n')}\n`);
}

// A refspec's two sides, with the `*` of each matched against a name.
function refspecParts(spec) {
  const force = spec.startsWith('+');
  const body = force ? spec.slice(1) : spec;
  const colon = body.indexOf(':');
  return { force, src: colon === -1 ? body : body.slice(0, colon), dst: colon === -1 ? '' : body.slice(colon + 1) };
}

const refShort = (ref) => ref.replace(/^refs\/(?:heads|tags|remotes)\//, '');

function summaryLine(flag, summary, from, to, width) {
  return ` ${flag} ${summary.padEnd(17)} ${from.padEnd(width)} -> ${to}\n`;
}

function cmdFetch(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '-q': 'bool', '--quiet': 'bool', '--prune': 'bool', '--no-tags': 'bool', '--no-write-fetch-head': 'bool' });
  const quiet = flags.has('-q') || flags.has('--quiet');
  const [given = defaultRemote(ctx, handle), ...explicit] = operands;
  const target = resolveRemote(ctx, handle, given);
  const remoteRefs = target.remote.common.refs;
  const configured = target.name === null ? [] : ctx.configAll(handle, `remote.${target.name}.fetch`);
  const defaults = configured.length ? configured : [];
  const updates = []; // { ref, sha, from, force }
  const sources = new Map(); // dst -> true, for prune
  const addUpdate = (dst, srcRef, force) => {
    const sha = remoteRefs.get(srcRef);
    if (sha) updates.push({ ref: dst, sha, from: refShort(srcRef), force, srcRef });
  };
  const apply = (spec, force0) => {
    const { force, src, dst } = refspecParts(spec);
    if (src.includes('*')) {
      const regex = new RegExp(`^${src.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace('*', '(.*)')}$`);
      for (const srcRef of [...remoteRefs.keys()].sort(byteOrder)) {
        const hit = regex.exec(srcRef);
        if (!hit || !dst) continue;
        const to = dst.replace('*', hit[1]);
        sources.set(to, true);
        addUpdate(to, srcRef, force || force0);
      }
    } else {
      const srcRef = [src, `refs/${src}`, `refs/tags/${src}`, `refs/heads/${src}`].find((candidate) => remoteRefs.has(candidate));
      if (!srcRef) throw fatal(`couldn't find remote ref ${src}`);
      if (dst) addUpdate(dst, srcRef, force || force0);
      else {
        for (const spec2 of defaults) {
          const parts = refspecParts(spec2);
          if (!parts.src.includes('*')) continue;
          const regex = new RegExp(`^${parts.src.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace('*', '(.*)')}$`);
          const hit = regex.exec(srcRef);
          if (hit) addUpdate(parts.dst.replace('*', hit[1]), srcRef, true);
        }
      }
    }
  };
  if (explicit.length) explicit.forEach((spec) => apply(spec, false));
  else defaults.forEach((spec) => apply(spec, false));
  const lines = [];
  const width = Math.max(10, ...updates.map((update) => update.from.length));
  let rejected = false;
  for (const update of updates) {
    const old = handle.common.refs.get(update.ref);
    if (old === update.sha) continue;
    const forced = old && !closure(fake, [update.sha], false).has(old);
    if (forced && !update.force) {
      lines.push(` ! ${'[rejected]'.padEnd(17)} ${update.from.padEnd(width)} -> ${refShort(update.ref)}  (non-fast-forward)\n`);
      rejected = true;
      continue;
    }
    handle.common.refs.set(update.ref, update.sha);
    ctx.changed = true;
    const isTag = update.ref.startsWith('refs/tags/');
    if (!old) lines.push(summaryLine('*', isTag ? '[new tag]' : '[new branch]', update.from, refShort(update.ref), width));
    else if (forced) lines.push(summaryLine('+', `${short(old)}...${short(update.sha)}`, update.from, refShort(update.ref), width));
    else lines.push(summaryLine(' ', `${short(old)}..${short(update.sha)}`, update.from, refShort(update.ref), width));
  }
  if (flags.has('--prune')) {
    const patterns = (explicit.length ? [] : defaults).map((spec) => refspecParts(spec)).filter((parts) => parts.src.includes('*') && parts.dst.includes('*'));
    for (const parts of patterns) {
      const [prefix, suffix] = parts.dst.split('*');
      for (const ref of [...handle.common.refs.keys()].sort(byteOrder)) {
        if (!ref.startsWith(prefix) || !ref.endsWith(suffix) || sources.has(ref)) continue;
        handle.common.refs.delete(ref);
        ctx.changed = true;
        lines.push(summaryLine('-', '[deleted]', '(none)', refShort(ref), width));
      }
    }
  }
  if (!flags.has('--no-tags') && !explicit.length) {
    const reach = closure(fake, updates.map((update) => update.sha), false);
    for (const ref of [...remoteRefs.keys()].filter((name) => name.startsWith('refs/tags/')).sort(byteOrder)) {
      const sha = remoteRefs.get(ref);
      if (handle.common.refs.has(ref) || !reach.has(sha)) continue;
      handle.common.refs.set(ref, sha);
      ctx.changed = true;
      lines.push(summaryLine('*', '[new tag]', refShort(ref), refShort(ref), width));
    }
  }
  // git 2.48 and later: a fetch with the remote's own refspec makes `refs/remotes/<name>/HEAD` when it is missing.
  const remoteBranches = [...remoteRefs.keys()].filter((ref) => ref.startsWith('refs/heads/'));
  const remoteHead = remoteRefs.has(target.remote.head.ref) ? target.remote.head.ref : remoteBranches.length === 1 ? remoteBranches[0] : null;
  const followed = target.name === null || explicit.length || !remoteHead ? null : `refs/remotes/${target.name}/HEAD`;
  if (followed && !handle.common.symrefs.has(followed) && !handle.common.refs.has(followed)) {
    handle.common.symrefs.set(followed, `refs/remotes/${target.name}/${remoteHead.replace(/^refs\/heads\//, '')}`);
    ctx.changed = true;
  }
  if (!quiet && lines.length) ctx.warn(`From ${target.url}\n${lines.join('')}`);
  if (rejected) throw new GitFailure(1, ctx.err.join(''));
}

const PUSH_NO_UPSTREAM = (branch, remote) => new GitFailure(128, `fatal: The current branch ${branch} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${remote} ${branch}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n\n`);

function cmdPush(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  // `--force-with-lease=<ref>:<expected>` names the ref and what the remote holds for it (empty: nothing).
  let named = null;
  const plain = args.filter((arg) => {
    const hit = /^--force-with-lease=([^:]+):(.*)$/.exec(arg);
    if (hit) named = { ref: hit[1].startsWith('refs/') ? hit[1] : `refs/heads/${hit[1]}`, expect: hit[2] };
    return !hit;
  });
  const { flags, operands } = parseFlags(plain, { '-q': 'bool', '--quiet': 'bool', '-u': 'bool', '--set-upstream': 'bool', '--force-with-lease': 'bool' });
  const quiet = flags.has('-q') || flags.has('--quiet');
  const [given = defaultRemote(ctx, handle), ...specs] = operands;
  const target = resolveRemote(ctx, handle, given, { push: true });
  const remoteCommon = target.remote.common;
  const pairs = [];
  if (!specs.length) {
    const branch = branchOf(handle);
    if (!branch) throw fatal('You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n');
    const merge = ctx.config(handle, `branch.${branch}.merge`);
    if (!merge) throw PUSH_NO_UPSTREAM(branch, given);
    if (merge !== `refs/heads/${branch}`) throw fatal(`The upstream branch of your current branch does not match\nthe name of your current branch.  To push to the upstream branch\non the remote, use\n\n    git push ${given} HEAD:${merge.replace(/^refs\/heads\//, '')}\n\nTo push to the branch of the same name on the remote, use\n\n    git push ${given} HEAD\n`);
    pairs.push({ src: `refs/heads/${branch}`, dst: `refs/heads/${branch}`, force: false });
  }
  for (const spec of specs) {
    const { force, src, dst } = refspecParts(spec);
    if (!src) throw refuse('a push that deletes a ref');
    let srcRef = null;
    let sha;
    if (src === 'HEAD') {
      sha = headSha(handle);
      srcRef = handle.head.ref;
    } else {
      srcRef = refCandidates(src).find((candidate) => candidate.startsWith('refs/') && handle.common.refs.has(candidate)) ?? null;
      sha = srcRef ? handle.common.refs.get(srcRef) : resolveCommit(fake, handle, src);
    }
    if (!sha) throw new GitFailure(1, `error: src refspec ${src} does not match any\nerror: failed to push some refs to '${target.url}'\n`);
    let dstRef = dst;
    if (!dstRef) {
      if (!srcRef) throw fatal(`The destination you provided is not a full refname (i.e.,\nstarting with "refs/"). We tried to guess what you meant by:\n\n- Looking for a ref that matches '${src}' on the remote side.\n- Checking if the <src> being pushed ('${src}')\n  is a ref in "refs/{heads,tags}/". If so we add a corresponding\n  refs/{heads,tags}/ prefix on the remote side.\n\nNeither worked, so we gave up. You must fully qualify the ref.\nhint: The <src> part of the refspec is a commit object.\nhint: Did you mean to create a new branch by pushing to\nhint: '${src}:refs/heads/<name>'?\nerror: failed to push some refs to '${target.url}'`, 1);
      dstRef = srcRef;
    } else if (!dstRef.startsWith('refs/')) {
      if (srcRef && srcRef.startsWith('refs/tags/')) dstRef = `refs/tags/${dstRef}`;
      else if (srcRef && srcRef.startsWith('refs/heads/')) dstRef = `refs/heads/${dstRef}`;
      else if (remoteCommon.refs.has(`refs/heads/${dstRef}`)) dstRef = `refs/heads/${dstRef}`;
      else if (src === 'HEAD' && handle.head.ref) dstRef = `refs/heads/${dstRef}`;
      else throw fatal(`The destination you provided is not a full refname (i.e., starting with "refs/").\nerror: failed to push some refs to '${target.url}'`, 1);
    }
    pairs.push({ src: srcRef, dst: dstRef, force, sha, label: src === 'HEAD' ? 'HEAD' : undefined });
  }
  const lines = [];
  const notes = [];
  let failed = false;
  const lease = flags.has('--force-with-lease');
  for (const pair of pairs) {
    const sha = pair.sha ?? handle.common.refs.get(pair.src);
    const old = remoteCommon.refs.get(pair.dst);
    const label = `${pair.label ?? refShort(pair.src ?? 'HEAD')} -> ${refShort(pair.dst)}`;
    if (old === sha) continue;
    if (!target.remote.common.bare && target.remote.head.ref === pair.dst) {
      lines.push(` ! [remote rejected] ${label} (branch is currently checked out)\n`);
      failed = true;
      continue;
    }
    let forced = false;
    if (named && named.ref === pair.dst) {
      const expected = named.expect === '' ? undefined : resolveRev(fake, handle, named.expect);
      if (old !== expected) {
        lines.push(` ! [rejected]        ${label} (stale info)\n`);
        failed = true;
        continue;
      }
      forced = Boolean(old && !closure(fake, [sha], false).has(old));
    } else if (old && !closure(fake, [sha], false).has(old)) {
      if (lease) {
        const tracking = target.name === null ? undefined : handle.common.refs.get(`refs/remotes/${target.name}/${refShort(pair.dst)}`);
        if (tracking !== old) {
          lines.push(` ! [rejected]        ${label} (stale info)\n`);
          failed = true;
          continue;
        }
        forced = true;
      } else if (pair.force) forced = true;
      else {
        lines.push(` ! [rejected]        ${label} (non-fast-forward)\n`);
        failed = true;
        continue;
      }
    } else if (lease && old) {
      const tracking = target.name === null ? undefined : handle.common.refs.get(`refs/remotes/${target.name}/${refShort(pair.dst)}`);
      if (tracking !== old) {
        lines.push(` ! [rejected]        ${label} (stale info)\n`);
        failed = true;
        continue;
      }
    }
    remoteCommon.refs.set(pair.dst, sha);
    if (target.name !== null && pair.dst.startsWith('refs/heads/')) handle.common.refs.set(`refs/remotes/${target.name}/${refShort(pair.dst)}`, sha);
    ctx.changed = true;
    const isTag = pair.dst.startsWith('refs/tags/');
    if (!old) lines.push(` * ${(isTag ? '[new tag]' : '[new branch]').padEnd(17)} ${label}\n`);
    else if (forced) lines.push(` + ${`${short(old)}...${short(sha)}`.padEnd(17)} ${label} (forced update)\n`);
    else lines.push(`   ${`${short(old)}..${short(sha)}`.padEnd(17)} ${label}\n`);
    if ((flags.has('-u') || flags.has('--set-upstream')) && pair.src && pair.src.startsWith('refs/heads/') && pair.dst.startsWith('refs/heads/') && target.name !== null) {
      setUpstream(ctx, handle, refShort(pair.src), target.name, refShort(pair.dst));
      if (!quiet) notes.push(`branch '${refShort(pair.src)}' set up to track '${target.name}/${refShort(pair.dst)}'.\n`);
    }
  }
  if (!lines.length && !failed) {
    if (!quiet) ctx.warn('Everything up-to-date\n');
    return;
  }
  const shown = quiet ? lines.filter((line) => line.startsWith(' !')) : lines;
  if (shown.length) ctx.warn(`To ${target.url}\n${shown.join('')}`);
  if (failed) throw new GitFailure(1, `${ctx.err.join('')}error: failed to push some refs to '${target.url}'\n${hintFor(lines)}`);
  if (!quiet) ctx.print(notes.join(''));
}

function hintFor(lines) {
  if (lines.some((line) => line.includes('(non-fast-forward)'))) {
    return "hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n";
  }
  return '';
}

// ---------------------------------------------------------------- merge, cherry-pick, merge-tree

// The positions of the lines two lists share, as [i, j] pairs in order (the longest common subsequence).
function matchedLines(a, b) {
  if (a.length * b.length > 4_000_000) throw refuse('a merge of a file that large');
  const table = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  }
  const pairs = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      pairs.push([i, j]);
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) i += 1;
    else j += 1;
  }
  return pairs;
}

// The line-by-line three-way merge of a text file: the merged text and whether a region conflicted. Where both sides
// changed the same lines to different text, the text between the markers is what is left after the lines the two sides
// share at the top and the bottom of the region.
function mergeText(baseData, oursData, theirsData, labels) {
  const base = textLines(baseData);
  const ours = textLines(oursData);
  const theirs = textLines(theirsData);
  for (const lines of [base, ours, theirs]) if (lines.length && !lines[lines.length - 1].endsWith('\n')) throw refuse('a merge of a file with no newline at its end');
  const inOurs = new Map(matchedLines(base, ours));
  const inTheirs = new Map(matchedLines(base, theirs));
  const stable = [];
  for (let i = 0; i < base.length; i += 1) if (inOurs.has(i) && inTheirs.has(i)) stable.push(i);
  let out = '';
  let conflicted = false;
  let conflicts = 0;
  let b0 = 0;
  let o0 = 0;
  let t0 = 0;
  const region = (b1, o1, t1) => {
    const b = base.slice(b0, b1);
    const o = ours.slice(o0, o1);
    const t = theirs.slice(t0, t1);
    const same = (x, y) => x.length === y.length && x.every((line, at) => line === y[at]);
    if (same(o, b)) out += t.join('');
    else if (same(t, b) || same(o, t)) out += o.join('');
    else {
      let top = 0;
      while (top < o.length && top < t.length && o[top] === t[top]) top += 1;
      let bottom = 0;
      while (bottom < o.length - top && bottom < t.length - top && o[o.length - 1 - bottom] === t[t.length - 1 - bottom]) bottom += 1;
      out += o.slice(0, top).join('');
      out += `<<<<<<< ${labels.ours}\n${o.slice(top, o.length - bottom).join('')}=======\n${t.slice(top, t.length - bottom).join('')}>>>>>>> ${labels.theirs}\n`;
      out += o.slice(o.length - bottom).join('');
      conflicted = true;
      conflicts += 1;
    }
  };
  for (const i of stable) {
    region(i, inOurs.get(i), inTheirs.get(i));
    out += base[i];
    b0 = i + 1;
    o0 = inOurs.get(i) + 1;
    t0 = inTheirs.get(i) + 1;
  }
  region(base.length, ours.length, theirs.length);
  return { data: Buffer.from(out, 'latin1'), conflicted, conflicts };
}

// The three-way merge of flat trees by path: a path changed on both sides to different contents is a conflict; with
// `content`, a text file both sides changed is merged line by line, and only the lines both sides changed conflict.
function threeWay(base, ours, theirs, { fake = null, content = false, labels = null } = {}) {
  const result = new Map();
  const conflicts = [];
  const merged = [];
  for (const path of sortedPaths(new Set([...base.keys(), ...ours.keys(), ...theirs.keys()]))) {
    const b = base.get(path);
    const o = ours.get(path);
    const t = theirs.get(path);
    const same = (x, y) => (x === undefined && y === undefined) || sameEntry(x, y);
    let pick;
    if (same(o, t)) pick = o;
    else if (same(o, b)) pick = t;
    else if (same(t, b)) pick = o;
    else if (content && o && t && o.mode === t.mode && o.mode !== '120000' && (!b || b.mode === o.mode)) {
      const baseData = b ? fake.object(b.sha).data : Buffer.alloc(0);
      const oursData = fake.object(o.sha).data;
      const theirsData = fake.object(t.sha).data;
      if (isBinary(baseData) || isBinary(oursData) || isBinary(theirsData)) throw refuse(`a merge of a binary file: ${path}`);
      const text = mergeText(baseData, oursData, theirsData, labels);
      merged.push(path);
      if (text.conflicted) {
        conflicts.push({ path, base: b, ours: o, theirs: t, markers: text.data });
        pick = o;
      } else pick = { mode: o.mode, sha: fake.put('blob', text.data) };
    } else {
      conflicts.push({ path, base: b, ours: o, theirs: t });
      pick = o;
    }
    if (pick) result.set(path, pick);
  }
  return { result, conflicts, merged };
}

// The refusal for a merge or cherry-pick that would need a content merge.
function bothSides(conflicts) {
  return refuse(`a path changed on both sides: ${conflicts.map((conflict) => conflict.path).join(', ')}`);
}

function guardLocalChanges(ctx, handle, ours, result, verb, { trueMerge = false } = {}) {
  const failure = (text) => (trueMerge ? new GitFailure(2, `${text}Merge with strategy ort failed.\n`, ctx.out.map((part) => part.toString()).join('')) : new GitFailure(1, text, ctx.out.map((part) => part.toString()).join('')));
  const changed = [...new Set([...ours.keys(), ...result.keys()])].filter((path) => !sameEntry(ours.get(path), result.get(path)));
  const mine = [];
  const untracked = [];
  const isIgnored = ignorer(handle);
  for (const path of changed) {
    const entry = handle.index.get(path);
    if (entry && !sameEntry(entry, ours.get(path))) mine.push(path);
    else if (entry && ours.get(path) && !workingMatches(handle, path, entry)) mine.push(path);
    else if (!entry && result.get(path)) {
      const work = workingEntry(handle, path);
      if (work && !(work.mode === result.get(path).mode && hashObject('blob', work.data) === result.get(path).sha) && !isIgnored(path, false)) untracked.push(path);
    }
  }
  if (mine.length) throw failure(`error: Your local changes to the following files would be overwritten by ${verb}:\n${sortedPaths(mine).map((path) => `\t${path}\n`).join('')}Please commit your changes or stash them before you ${verb}.\nAborting\n`);
  if (untracked.length) throw failure(`error: The following untracked working tree files would be overwritten by ${verb}:\n${sortedPaths(untracked).map((path) => `\t${path}\n`).join('')}Please move or remove them before you ${verb}.\nAborting\n`);
}

function applyResult(ctx, handle, ours, result) {
  const next = new Map(handle.index);
  for (const path of new Set([...ours.keys(), ...result.keys()])) {
    if (sameEntry(ours.get(path), result.get(path))) continue;
    if (result.has(path)) next.set(path, { mode: result.get(path).mode, sha: result.get(path).sha });
    else next.delete(path);
  }
  checkoutFiles(ctx.fake, handle, ours, result);
  handle.index = next;
}

function mergeMessage(handle, spec, sha) {
  let what;
  if (handle.common.refs.get(`refs/heads/${spec}`) === sha || handle.common.refs.get(`refs/${spec}`) === sha && spec.startsWith('heads/')) what = `branch '${spec.replace(/^heads\//, '')}'`;
  else if (handle.common.refs.get(`refs/remotes/${spec}`) === sha) what = `remote-tracking branch '${spec}'`;
  else if (handle.common.refs.get(`refs/tags/${spec}`) === sha) what = `tag '${spec}'`;
  else what = `commit '${spec}'`;
  const into = branchOf(handle);
  return `Merge ${what}${into && into !== 'main' && into !== 'master' ? ` into ${into}` : ''}\n`;
}

function cmdMerge(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '--no-ff': 'bool', '--ff-only': 'bool', '--no-edit': 'bool', '--no-commit': 'bool', '--abort': 'bool', '-q': 'bool', '--quiet': 'bool', '-m': 'value' });
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  if (flags.has('--abort')) {
    if (operands.length || flags.size > 1) throw refuse('merge --abort with other arguments');
    if (!handle.merging) throw fatal('There is no merge to abort (MERGE_HEAD missing).');
    const head = headFlat(fake, handle);
    checkoutFiles(fake, handle, new Map(handle.index), head);
    for (const path of handle.merging.conflicts) if (head.has(path)) writeBlob(fake, handle, path, head.get(path));
    handle.index = indexFromFlat(head);
    handle.merging = null;
    ctx.changed = true;
    return;
  }
  if (operands.length !== 1) throw refuse('merge with other than one revision');
  if (handle.merging) throw refuse('a merge while one is not concluded');
  const quiet = flags.has('-q') || flags.has('--quiet');
  const [spec] = operands;
  const target = resolveCommit(fake, handle, spec);
  if (!target) throw new GitFailure(1, `merge: ${spec} - not something we can merge\n`);
  const head = headSha(handle);
  if (!head) throw refuse('a merge on an unborn branch');
  const ours = headFlat(fake, handle);
  if (closure(fake, [head], false).has(target)) {
    if (!quiet) ctx.print('Already up to date.\n');
    return;
  }
  const theirs = flatOfCommit(fake, target);
  if (closure(fake, [target], false).has(head) && !flags.has('--no-ff')) {
    if (!quiet) ctx.print(`Updating ${short(head)}..${short(target)}\n`);
    guardLocalChanges(ctx, handle, ours, theirs, 'merge');
    if (!quiet) ctx.print('Fast-forward\n');
    const stat = quiet ? '' : diffStatText(fake, ours, theirs);
    applyResult(ctx, handle, ours, theirs);
    advanceHead(handle, target);
    ctx.changed = true;
    if (stat) ctx.print(stat);
    return;
  }
  if (flags.has('--ff-only')) throw new GitFailure(128, `hint: Diverging branches can't be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\nhint:\nhint: Disable this message with "git config set advice.diverging false"\nfatal: Not possible to fast-forward, aborting.\n`);
  const bases = mergeBases(fake, head, target);
  if (!bases.length) throw fatal('refusing to merge unrelated histories');
  if (bases.length > 1) throw refuse('a merge with several merge bases');
  const { result, conflicts, merged } = threeWay(flatOfCommit(fake, bases[0]), ours, theirs, { fake, content: true, labels: { ours: 'HEAD', theirs: spec } });
  if (conflicts.some((conflict) => !conflict.markers)) throw bothSides(conflicts.filter((conflict) => !conflict.markers));
  if (!sameIndexAsHead(handle, ours)) throw refuse('a merge with staged changes');
  guardLocalChanges(ctx, handle, ours, result, 'merge', { trueMerge: true });
  const message = flags.has('-m') ? cleanMessage(flags.get('-m').join('\n\n')) : mergeMessage(handle, spec, target);
  const autoMerging = merged.map((path) => `Auto-merging ${path}\n`).join('');
  if (conflicts.length) {
    applyResult(ctx, handle, ours, result);
    for (const conflict of conflicts) writeFileSync(join(handle.dir, conflict.path), conflict.markers);
    handle.merging = { target, message, conflicts: conflicts.map((conflict) => conflict.path), added: conflicts.filter((conflict) => !conflict.base).map((conflict) => conflict.path) };
    ctx.changed = true;
    const lines = merged.map((path) => {
      const conflict = conflicts.find((item) => item.path === path);
      return `Auto-merging ${path}\n${conflict ? `CONFLICT (${conflict.base ? 'content' : 'add/add'}): Merge conflict in ${path}\n` : ''}`;
    }).join('');
    throw new GitFailure(1, '', `${lines}Automatic merge failed; fix conflicts and then commit the result.\n`);
  }
  if (flags.has('--no-commit')) {
    applyResult(ctx, handle, ours, result);
    handle.merging = { target, message, conflicts: [] };
    ctx.changed = true;
    ctx.print(autoMerging);
    ctx.warn('Automatic merge went well; stopped before committing as requested\n');
    return;
  }
  const committer = ctx.identity(handle, 'committer');
  const author = ctx.identity(handle, 'author');
  const tree = fake.writeTree(result);
  const id = fake.makeCommit({ tree, parents: [head, target], author, committer, message });
  const stat = quiet ? '' : diffStatText(fake, ours, result);
  applyResult(ctx, handle, ours, result);
  advanceHead(handle, id);
  ctx.changed = true;
  if (!quiet) ctx.print(`${autoMerging}Merge made by the 'ort' strategy.\n${stat}`);
  else ctx.print(autoMerging);
}

function sameIndexAsHead(handle, ours) {
  if (handle.index.size !== ours.size) return false;
  for (const [path, entry] of handle.index) if (!sameEntry(entry, ours.get(path))) return false;
  return true;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dateText({ ts, tz }) {
  const sign = tz[0] === '-' ? -1 : 1;
  const offset = sign * (Number(tz.slice(1, 3)) * 60 + Number(tz.slice(3, 5)));
  const date = new Date((ts + offset * 60) * 1000);
  return `${DAYS[date.getUTCDay()]} ${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()} ${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}:${String(date.getUTCSeconds()).padStart(2, '0')} ${date.getUTCFullYear()} ${tz}`;
}

// `git hash-object [-t blob|tree] [-w] <file>`: the id of a file's bytes as a blob, or of the empty tree (a tree built from
// bytes is refused); -w also stores it.
function cmdHashObject(ctx, args) {
  const { flags, operands } = parseFlags(args, { '-t': 'value', '-w': 'bool' });
  const type = (flags.get('-t') ?? ['blob']).at(-1);
  if (operands.length !== 1 || !['blob', 'tree'].includes(type)) throw refuse('hash-object other than one file as a blob or the empty tree');
  const file = resolve(ctx.cwd, operands[0]);
  if (!existsSync(file)) throw fatal(`could not open '${operands[0]}' for reading: No such file or directory`);
  const data = readFileSync(file);
  if (type === 'tree' && data.length) throw refuse('a tree built from bytes');
  const id = hashObject(type, data);
  if (flags.has('-w')) ctx.fake.put(type, data);
  ctx.print(`${id}\n`);
}

// `git commit-tree <tree> [-p <parent>]... -m <message>...`: a commit of the tree, by the author and committer git would name.
function cmdCommitTree(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '-p': 'value', '-m': 'value' });
  if (operands.length !== 1) throw refuse('commit-tree with other than one tree');
  if (!flags.has('-m')) throw refuse('commit-tree without -m');
  const tree = resolveRev(fake, handle, operands[0]);
  if (!tree || fake.object(tree).type !== 'tree') throw fatal(`not a valid object name ${operands[0]}`);
  const parents = (flags.get('-p') ?? []).map((spec) => {
    const sha = resolveCommit(fake, handle, spec);
    if (!sha) throw fatal(`not a valid object name ${spec}`);
    return sha;
  });
  const id = fake.makeCommit({ tree, parents, author: ctx.identity(handle, 'author'), committer: ctx.identity(handle, 'committer'), message: `${flags.get('-m').join('\n\n')}\n` });
  ctx.changed = true;
  ctx.print(`${id}\n`);
}

// `git reset [-q] [--hard | --soft | --mixed] [<commit>]`: the branch (or the detached HEAD) moves to the commit; --hard also
// puts the index and every tracked file as the commit has them (untracked files stay), --mixed resets the index only. A
// reset of paths, and --mixed without -q (which lists the unstaged changes it leaves), are refused.
function cmdReset(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands, dashes } = parseFlags(args, { '-q': 'bool', '--quiet': 'bool', '--hard': 'bool', '--soft': 'bool', '--mixed': 'bool' });
  if (dashes || operands.length > 1) throw refuse('a reset of paths');
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const modes = ['--hard', '--soft', '--mixed'].filter((flag) => flags.has(flag));
  if (modes.length > 1) throw new GitFailure(128, `fatal: options '${modes[0]}' and '${modes[1]}' cannot be used together\n`);
  const mode = modes[0] ?? '--mixed';
  const quiet = flags.has('-q') || flags.has('--quiet');
  if (mode === '--mixed' && !quiet) throw refuse('a --mixed reset without -q');
  const spec = operands[0] ?? 'HEAD';
  const target = resolveCommit(fake, handle, spec);
  if (!target) throw fatal(`ambiguous argument '${spec}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`);
  const from = headFlat(fake, handle);
  const to = flatOfCommit(fake, target);
  if (mode === '--hard') {
    for (const path of new Set([...from.keys(), ...handle.index.keys()])) {
      if (to.has(path)) continue;
      const abs = join(handle.dir, path);
      if (lstatOrNull(abs)) {
        rmSync(abs, { force: true });
        pruneEmpty(handle, dirname(abs));
      }
    }
    for (const [path, entry] of to) if (!workingMatches(handle, path, entry)) writeBlob(fake, handle, path, entry);
    handle.merging = null;
  }
  if (mode !== '--soft') handle.index = indexFromFlat(to);
  advanceHead(handle, target);
  ctx.changed = true;
  if (mode === '--hard' && !quiet) ctx.print(`HEAD is now at ${short(target)} ${subjectOf(fake.commit(target).message)}\n`);
}

// `git for-each-ref [--format=<format>] [<pattern>...]`: every ref (a remote's HEAD included, not HEAD itself) sorted by name,
// a pattern matching a ref's name, a leading run of its path components, or as a glob. The format reads `%(refname)`,
// `%(refname:short)`, `%(refname:strip=<n>)` and `%(objectname)`.
function cmdForEachRef(ctx, args) {
  const handle = ctx.handle();
  const { flags, operands } = parseFlags(args, { '--format': 'value' });
  const format = (flags.get('--format') ?? ['%(objectname) %(objecttype)\t%(refname)']).at(-1);
  const patterns = operands.map((pattern) => ({ prefix: pattern.replace(/\/+$/, ''), glob: /[*?[]/.test(pattern) ? globRegex(pattern) : null }));
  const matches = (ref) => !patterns.length || patterns.some(({ prefix, glob }) => (glob ? glob.test(ref) : ref === prefix || ref.startsWith(`${prefix}/`)));
  const shortName = (ref) => (/^refs\/remotes\/[^/]+\/HEAD$/.test(ref) ? ref.slice(13, -5) : ref.replace(/^refs\/(?:heads|tags|remotes)\//, ''));
  const shas = new Map(handle.common.refs);
  for (const [ref, target] of handle.common.symrefs) if (handle.common.refs.has(target)) shas.set(ref, handle.common.refs.get(target));
  for (const ref of sortedPaths([...shas.keys()])) {
    if (!matches(ref)) continue;
    const line = format.replace(/%\((refname|objectname|objecttype)(?::(short|strip=\d+))?\)/g, (all, name, how) => {
      if (name === 'objectname') return how ? all : shas.get(ref);
      if (name === 'objecttype') return how ? all : 'commit';
      if (!how) return ref;
      if (how === 'short') return shortName(ref);
      return ref.split('/').slice(Number(how.slice(6))).join('/');
    });
    ctx.print(`${line}\n`);
  }
}

// `git pull [-q] --ff-only <remote> <branch>`: the fetch of that branch, then the fast-forward of the checked-out branch to
// the remote-tracking branch it updated. A pull that merges or rebases is refused.
function cmdPull(ctx, args) {
  const { flags, operands } = parseFlags(args, { '--ff-only': 'bool', '-q': 'bool', '--quiet': 'bool' });
  if (!flags.has('--ff-only') || operands.length !== 2) throw refuse('pull other than --ff-only of one branch of a named remote');
  const [remote, branch] = operands;
  if (ctx.config(ctx.handle(), `remote.${remote}.url`) === undefined) throw refuse('a pull from something other than a configured remote');
  const quiet = flags.has('-q') || flags.has('--quiet') ? ['-q'] : [];
  cmdFetch(ctx, [...quiet, remote, branch]);
  cmdMerge(ctx, ['--ff-only', ...quiet, `refs/remotes/${remote}/${branch}`]);
}

function cmdCherryPick(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { operands } = parseFlags(args, { '--no-edit': 'bool' });
  if (operands.length !== 1) throw refuse('cherry-pick with other than one revision');
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  const picked = resolveCommit(fake, handle, operands[0]);
  if (!picked) throw unknownRevision(operands[0]);
  const commit = fake.commit(picked);
  if (commit.parents.length !== 1) throw commit.parents.length ? new GitFailure(128, `error: commit ${picked} is a merge but no -m option was given.\nfatal: cherry-pick failed\n`) : refuse('a cherry-pick of a root commit');
  const head = headSha(handle);
  if (!head) throw refuse('a cherry-pick on an unborn branch');
  const ours = headFlat(fake, handle);
  const { result, conflicts } = threeWay(flatOfCommit(fake, commit.parents[0]), ours, flatOfCommit(fake, picked));
  if (conflicts.length) throw bothSides(conflicts);
  if (!sameIndexAsHead(handle, ours)) throw refuse('a cherry-pick with staged changes');
  guardLocalChanges(ctx, handle, ours, result, 'merge');
  const tree = fake.writeTree(result);
  if (tree === fake.commit(head).tree) throw refuse('a cherry-pick that makes an empty commit');
  const committer = ctx.identity(handle, 'committer');
  const id = fake.makeCommit({ tree, parents: [head], author: commit.author, committer, message: commit.message });
  const stat = diffStatText(fake, ours, result, { graph: false });
  applyResult(ctx, handle, ours, result);
  advanceHead(handle, id);
  ctx.changed = true;
  const extra = [];
  if (commit.author.name !== committer.name || commit.author.email !== committer.email) extra.push(` Author: ${commit.author.name} <${commit.author.email}>\n`);
  extra.push(` Date: ${dateText(commit.author)}\n`);
  ctx.print(`[${handle.head.ref ? branchOf(handle) : 'detached HEAD'} ${short(id)}] ${subjectOf(commit.message)}\n${extra.join('')}${stat}`);
}

// `git rebase [--autostash] <upstream>` of the checked-out branch: its commits not in the upstream are replayed on it one
// by one (a commit that becomes empty is dropped, as git does). A path changed on both sides, a merge commit in the range, a
// detached HEAD and a tree with changes git would stash are refused: the fake keeps no rebase in progress and no stash.
function cmdRebase(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '--autostash': 'bool', '-q': 'bool', '--quiet': 'bool' });
  if (operands.length !== 1) throw refuse('rebase with other than one upstream');
  if (handle.common.bare) throw fatal('this operation must be run in a work tree');
  if (!handle.head.ref) throw refuse('a rebase of a detached HEAD');
  const quiet = flags.has('-q') || flags.has('--quiet');
  const upstream = resolveCommit(fake, handle, operands[0]);
  if (!upstream) throw new GitFailure(128, `fatal: invalid upstream '${operands[0]}'\n`);
  const head = headSha(handle);
  if (!head) throw refuse('a rebase on an unborn branch');
  const ours = headFlat(fake, handle);
  const dirty = !sameIndexAsHead(handle, ours) || [...handle.index].some(([path, entry]) => !workingMatches(handle, path, entry));
  if (dirty) {
    if (flags.has('--autostash')) throw refuse('a rebase with --autostash on a tree with changes');
    throw new GitFailure(1, `${sameIndexAsHead(handle, ours) ? 'error: cannot rebase: You have unstaged changes.\n' : 'error: cannot rebase: Your index contains uncommitted changes.\n'}error: Please commit or stash them.\n`);
  }
  const branch = branchOf(handle);
  if (closure(fake, [head], false).has(upstream)) {
    if (!quiet) ctx.print(`Current branch ${branch} is up to date.\n`);
    return;
  }
  const range = walk(fake, [head], [upstream]).reverse();
  let tip = upstream;
  let flat = flatOfCommit(fake, upstream);
  const committer = ctx.identity(handle, 'committer');
  for (const sha of range) {
    const commit = fake.commit(sha);
    if (commit.parents.length !== 1) throw refuse('a rebase over a merge commit or a root commit');
    const parent = flatOfCommit(fake, commit.parents[0]);
    const picked = flatOfCommit(fake, sha);
    if (fake.writeTree(picked) === fake.writeTree(parent)) throw refuse('a rebase over an empty commit');
    const { result, conflicts } = threeWay(parent, flat, picked);
    if (conflicts.length) throw bothSides(conflicts);
    const tree = fake.writeTree(result);
    if (tree === fake.commit(tip).tree) continue;
    tip = fake.makeCommit({ tree, parents: [tip], author: commit.author, committer, message: commit.message });
    flat = result;
  }
  guardLocalChanges(ctx, handle, ours, flat, 'merge');
  applyResult(ctx, handle, ours, flat);
  advanceHead(handle, tip);
  ctx.changed = true;
  if (!quiet) ctx.warn(`Successfully rebased and updated refs/heads/${branch}.\n`);
}

// `git merge-file -p <ours> <base> <theirs>`: the three-way merge of three files, which need no repository. The exit status
// is the number of conflicts, as git gives it.
function cmdMergeFile(ctx, args) {
  const { flags, operands } = parseFlags(args, { '-p': 'bool' });
  if (!flags.has('-p') || operands.length !== 3) throw refuse('merge-file other than -p with three files');
  const [ours, base, theirs] = operands.map((name) => {
    const file = resolve(ctx.cwd, name);
    if (!existsSync(file) || !statSync(file).isFile()) throw new GitFailure(255, `error: Could not stat ${name}: No such file or directory\n`);
    const data = readFileSync(file);
    if (data.includes(0)) throw refuse('a merge of a binary file');
    return data;
  });
  const { data, conflicts } = mergeText(base, ours, theirs, { ours: operands[0], theirs: operands[2] });
  if (conflicts) throw new GitFailure(Math.min(conflicts, 127), '', data);
  ctx.print(data);
}

function cmdMergeTree(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const { flags, operands } = parseFlags(args, { '--write-tree': 'bool', '--name-only': 'bool', '--no-messages': 'bool' });
  if (!flags.has('--write-tree')) throw refuse('merge-tree without --write-tree');
  if (operands.length !== 2) throw refuse('merge-tree with other than two commits');
  const [a, b] = operands.map((spec) => {
    const sha = resolveCommit(fake, handle, spec);
    if (!sha) throw fatal(`not something we can merge`);
    return sha;
  });
  const bases = mergeBases(fake, a, b);
  if (!bases.length) throw fatal('refusing to merge unrelated histories');
  if (bases.length > 1) throw refuse('merge-tree with several merge bases');
  const { result, conflicts } = threeWay(flatOfCommit(fake, bases[0]), flatOfCommit(fake, a), flatOfCommit(fake, b), { fake, content: true, labels: { ours: operands[0], theirs: operands[1] } });
  for (const conflict of conflicts) if (conflict.markers) result.set(conflict.path, { mode: conflict.ours.mode, sha: fake.put('blob', conflict.markers) });
  const tree = fake.writeTree(result);
  if (!conflicts.length) {
    ctx.print(`${tree}\n`);
    return;
  }
  let text = `${tree}\n`;
  if (flags.has('--name-only')) text += conflicts.map((conflict) => `${conflict.path}\n`).join('');
  else {
    for (const conflict of conflicts) {
      for (const [stage, entry] of [[1, conflict.base], [2, conflict.ours], [3, conflict.theirs]]) if (entry) text += `${entry.mode} ${entry.sha} ${stage}\t${conflict.path}\n`;
    }
  }
  if (!flags.has('--no-messages')) {
    const messages = conflicts.map((conflict) => {
      if (conflict.ours && conflict.theirs) return `Auto-merging ${conflict.path}\nCONFLICT (${conflict.base ? 'content' : 'add/add'}): Merge conflict in ${conflict.path}\n`;
      return `CONFLICT (modify/delete): ${conflict.path} deleted in ${conflict.ours ? operands[1] : operands[0]} and modified in ${conflict.ours ? operands[0] : operands[1]}.  Version ${conflict.ours ? operands[0] : operands[1]} of ${conflict.path} left in tree.\n`;
    });
    text += `\n${messages.join('')}`;
  }
  throw new GitFailure(1, '', text);
}

// ---------------------------------------------------------------- worktree

function cmdWorktree(ctx, args) {
  const handle = ctx.handle();
  const { fake } = ctx;
  const [sub, ...rest] = args;
  const common = handle.common;
  if (sub === 'list') {
    const { flags, operands } = parseFlags(rest, { '--porcelain': 'bool' });
    if (operands.length) throw refuse('worktree list with arguments');
    const all = [common.handles[0], ...common.handles.slice(1).sort((x, y) => byteOrder(x.name, y.name))];
    const missing = (item) => item.dir !== null && !item.common.bare && !existsSync(item.dir);
    if (flags.has('--porcelain')) {
      ctx.print(`${all.map((item) => {
        const lines = [`worktree ${item.dir}`];
        if (common.bare && item === common.handles[0]) lines.push('bare');
        else {
          lines.push(`HEAD ${headSha(item) ?? '0'.repeat(40)}`);
          lines.push(item.head.ref ? `branch ${item.head.ref}` : 'detached');
        }
        if (item.locked) lines.push('locked');
        if (missing(item)) lines.push('prunable gitdir file points to non-existent location');
        return `${lines.join('\n')}\n`;
      }).join('\n')}\n`.replace(/\n\n\n$/, '\n\n'));
    } else {
      const width = Math.max(...all.map((item) => item.dir.length));
      ctx.print(all.map((item) => {
        const where = common.bare && item === common.handles[0] ? '(bare)' : `${short(headSha(item) ?? '0'.repeat(40))} ${item.head.ref ? `[${branchOf(item)}]` : '(detached HEAD)'}`;
        return `${item.dir.padEnd(width)}  ${where}${missing(item) ? ' prunable' : ''}\n`;
      }).join(''));
    }
    return;
  }
  if (sub === 'prune') {
    const { operands } = parseFlags(rest, {});
    if (operands.length) throw refuse('worktree prune with arguments');
    for (const item of [...common.handles.slice(1)]) {
      if (existsSync(item.dir) || item.locked) continue;
      common.handles.splice(common.handles.indexOf(item), 1);
      fake.handles.delete(item.dir);
      ctx.changed = true;
    }
    return;
  }
  if (sub === 'remove') {
    const { flags, operands } = parseFlags(rest, { '--force': 'bool', '-f': 'bool' });
    if (operands.length !== 1) throw refuse('worktree remove with other arguments');
    const dir = realOf(resolve(ctx.cwd, operands[0]));
    const found = common.handles.find((item) => item.dir === dir);
    if (!found) throw fatal(`'${operands[0]}' is not a working tree`);
    if (found === common.handles[0]) throw fatal(`'${operands[0]}' is a main working tree`);
    if (found.locked) throw refuse('worktree remove of a locked worktree');
    if (!flags.has('--force') && !flags.has('-f') && existsSync(dir)) {
      const dirty = [...found.index].some(([path, entry]) => !workingMatches(found, path, entry)) || !sameIndexAsHead(found, headFlat(fake, found)) || listWorking(found, ignorer(found)).some((path) => !found.index.has(path));
      if (dirty) throw fatal(`'${operands[0]}' contains modified or untracked files, use --force to delete it`);
    }
    rmSync(dir, { recursive: true, force: true });
    common.handles.splice(common.handles.indexOf(found), 1);
    fake.handles.delete(found.dir);
    ctx.changed = true;
    return;
  }
  if (sub !== 'add') throw refuse(`worktree ${sub ?? ''}`);
  const { flags, operands } = parseFlags(rest, { '-q': 'bool', '--quiet': 'bool', '-b': 'value', '--detach': 'bool' });
  if (operands.length < 1 || operands.length > 2) throw refuse('worktree add with other arguments');
  if (common.bare) throw refuse('worktree add in a bare repository');
  const quiet = flags.has('-q') || flags.has('--quiet');
  const target = resolve(ctx.cwd, operands[0]);
  if (existsSync(target) && (!statSync(target).isDirectory() || readdirSync(target).length)) throw fatal(`'${operands[0]}' already exists`);
  const created = (flags.get('-b') ?? [])[0];
  const start = operands[1];
  let head;
  let sha;
  let description;
  let tracking = null;
  if (created !== undefined) {
    if (common.refs.has(`refs/heads/${created}`)) throw fatal(`a branch named '${created}' already exists`, 255);
    sha = start === undefined ? headSha(handle) : resolveCommit(fake, handle, start);
    if (!sha) throw fatal(`invalid reference: ${start ?? 'HEAD'}`);
    head = { ref: `refs/heads/${created}` };
    description = `new branch '${created}'`;
    tracking = start && trackingOf(handle, start) ? { name: created, ...trackingOf(handle, start), start } : null;
  } else if (flags.has('--detach')) {
    sha = start === undefined ? headSha(handle) : resolveCommit(fake, handle, start);
    if (!sha) throw fatal(`invalid reference: ${start ?? 'HEAD'}`);
    head = { sha, from: start === undefined ? null : fullRefOf(handle, start), fromSha: sha };
    description = `detached HEAD ${short(sha)}`;
  } else {
    const name = start !== undefined && common.refs.has(`refs/heads/${start}`) ? start : start === undefined ? basename(target) : null;
    if (name !== null && common.refs.has(`refs/heads/${name}`)) {
      const other = checkedOutAt(handle, name);
      if (other) throw fatal(`'${name}' is already used by worktree at '${other.dir}'`);
      sha = common.refs.get(`refs/heads/${name}`);
      head = { ref: `refs/heads/${name}` };
      description = `checking out '${name}'`;
    } else if (name !== null && start === undefined) {
      sha = headSha(handle);
      head = { ref: `refs/heads/${name}` };
      description = `new branch '${name}'`;
      common.refs.set(`refs/heads/${name}`, sha);
    } else if (start !== undefined && !common.refs.has(`refs/heads/${start}`) && remoteBranchFor(handle, start)) {
      // A name only a remote-tracking branch has makes a local branch that tracks it.
      const remoteRef = remoteBranchFor(handle, start);
      sha = common.refs.get(remoteRef);
      head = { ref: `refs/heads/${start}` };
      description = `new branch '${start}'`;
      common.refs.set(`refs/heads/${start}`, sha);
      tracking = { name: start, remote: remoteRef.split('/')[2], branch: start };
    } else {
      sha = resolveCommit(fake, handle, start);
      if (!sha) throw fatal(`invalid reference: ${start}`);
      head = { sha, from: fullRefOf(handle, start), fromSha: sha };
      description = `detached HEAD ${short(sha)}`;
    }
  }
  if (created !== undefined) common.refs.set(`refs/heads/${created}`, sha);
  mkdirSync(target, { recursive: true });
  const dir = realOf(target);
  const made = new Handle(common, dir, head);
  let name = basename(dir);
  let n = 1;
  while (common.handles.some((item) => item.name === name)) name = `${basename(dir)}${(n += 1)}`;
  made.name = name;
  const flat = flatOfCommit(fake, sha);
  made.index = indexFromFlat(flat);
  common.handles.push(made);
  fake.handles.set(dir, made);
  mkdirSync(join(dir, '.git'), { recursive: true });
  writeFileSync(join(dir, '.git', GIT_FAKE_FILE_NAME), 'devkit git fake\n');
  checkoutFiles(fake, made, new Map(), flat);
  if (tracking) setUpstream(ctx, handle, tracking.name, tracking.remote, tracking.branch);
  ctx.changed = true;
  if (!quiet) ctx.warn(`Preparing worktree (${description})\nHEAD is now at ${short(sha)} ${subjectOf(fake.commit(sha).message)}\n`);
}

// ------------------------------------------------------------------------------------------------ the switch, the file hooks and the child processes (D-6)

// `fake` when DEVKIT_SUITE_GIT is unset or empty, `real` when it is `real`; any other value is an error naming it.
export function suiteGitMode(env = process.env) {
  const value = env.DEVKIT_SUITE_GIT;
  if (value === undefined || value === '') return 'fake';
  if (value === 'real') return 'real';
  throw new GitSwitchError(value);
}

let fileFake = null; // the fake of the file `fakeGitFile` was called in (null in real mode)

const install = (fake) => {
  globalThis[RUNNER] = fake ? fake.runner : undefined;
};

// Called once at the top of a converted test file. In fake mode: one fake for the file's process, and hooks that clear
// the test's refusals before it and fail it with every refusal recorded after it. In real mode it does nothing.
export function fakeGitFile({ env = process.env } = {}) {
  if (suiteGitMode(env) === 'real') return;
  if (fileFake) return;
  const { beforeEach, afterEach } = createRequire(import.meta.url)('node:test'); // loaded here: a child process that only installs a fake never loads the test runner
  fileFake = createGitFake();
  install(fileFake);
  beforeEach(() => {
    install(fileFake);
    fileFake.refusals.length = 0;
  });
  afterEach(() => {
    install(fileFake);
    const found = fileFake.refusals.splice(0);
    if (found.length) {
      throw new Error(`git fake refused ${found.length} call${found.length === 1 ? '' : 's'}:\n${found.map((item) => `  ${item.message.trim()}`).join('\n')}`);
    }
  });
}

// The first line of a real-layer test in a converted file: real git for that test; the file's hook puts the fake back.
export function realGit(t) {
  if (!fileFake) return;
  install(null);
  if (t && typeof t.after === 'function') t.after(() => install(fileFake));
}

// Whether the runner on the global symbol is a fake in this process.
export function fakeGitActive() {
  const runner = globalThis[RUNNER];
  return Boolean(runner && runner.fake instanceof Fake);
}

// ---- the state a child process loads

let stateFiles = 0;
const openSessions = [];

function ownFake() {
  return globalThis[RUNNER]?.fake instanceof Fake ? globalThis[RUNNER].fake : null;
}

function nodeOptionsWith(existing) {
  const flag = `--import=${pathToFileURL(PRELOAD).href}`;
  return existing ? `${existing} ${flag}` : flag;
}

function startSession() {
  const fake = ownFake();
  if (!fake) return null;
  stateFiles += 1;
  const file = join(process.env.TMPDIR ?? tmpdir(), `devkit-git-fake-${process.pid}-${stateFiles}.json`);
  const session = { file, generation: fake.generation, mutations: fake.mutations, fake };
  writeFileSync(file, JSON.stringify({ generation: fake.generation, ...fake.serialize() }));
  openSessions.push(session);
  return session;
}

function envFor(session, env) {
  const base = env ?? process.env;
  return { ...base, [STATE_VARIABLE]: session.file, NODE_OPTIONS: nodeOptionsWith(base.NODE_OPTIONS) };
}

// What the child changed and what it refused, read back into the parent's fake.
function finishSession(session) {
  if (!session || session.done) return;
  session.done = true;
  openSessions.splice(openSessions.indexOf(session), 1);
  const { fake, file } = session;
  try {
    if (existsSync(file)) {
      const raw = JSON.parse(readFileSync(file, 'utf8'));
      if (raw.generation > session.generation) {
        if (fake.generation !== session.generation || fake.mutations !== session.mutations) {
          fake.refusals.push({
            command: 'a child process that changed the repositories',
            cwd: '(read-back)',
            message: 'git fake: two processes changed the repositories since the state was written; the second change is refused (a test lets one process at a time change them)',
          });
        } else {
          fake.load(raw);
          fake.generation = raw.generation;
        }
      }
    }
    const refused = `${file}.refused`;
    if (existsSync(refused)) {
      for (const line of readFileSync(refused, 'utf8').split('\n')) {
        if (line) fake.refusals.push(JSON.parse(line));
      }
    }
  } finally {
    for (const name of [file, `${file}.refused`, `${file}.next`]) rmSync(name, { force: true });
  }
}

process.on('exit', () => {
  for (const session of [...openSessions]) {
    for (const name of [session.file, `${session.file}.refused`, `${session.file}.next`]) rmSync(name, { force: true });
  }
});

// Drop-ins for `spawnSync` and `spawn` for a child Node process: in fake mode the child gets the repositories.
export function spawnNodeSync(command, args, options = {}) {
  const session = startSession();
  if (!session) return spawnSync(command, args, options);
  try {
    return spawnSync(command, args, { ...options, env: envFor(session, options.env) });
  } finally {
    finishSession(session);
  }
}

export function spawnNode(command, args, options = {}) {
  const session = startSession();
  if (!session) return spawn(command, args, options);
  const child = spawn(command, args, { ...options, env: envFor(session, options.env) });
  child.once('exit', () => finishSession(session));
  child.once('close', () => finishSession(session));
  child.once('error', () => finishSession(session));
  return child;
}

// The same for a child started another way (`sh -c`): the environment to give it, and the read-back after it.
export function fakeGitEnv(env) {
  const session = startSession();
  return session ? envFor(session, env) : (env ?? process.env);
}

export function afterChild() {
  for (const session of [...openSessions]) finishSession(session);
}

// A copy of a repository folder (D-6): the folder as `cpSync` copies it, and in fake mode the fake's record of it too.
export function copyRepo(from, to) {
  cpSync(from, to, { recursive: true });
  const fake = ownFake();
  if (!fake) return;
  const source = fake.handleAt(realOf(from));
  if (!source) return;
  fake.copyRepository(source, realOf(to));
}

// ---- the child side: what `git-fake-preload.mjs` does (exported so the preload stays a few lines)

// Install a fake from the state file in `DEVKIT_GIT_FAKE_STATE`, write the changes back at exit, and record refusals.
export function installFromState(env = process.env) {
  const file = env[STATE_VARIABLE];
  const fake = createGitFake();
  if (!file || !existsSync(file)) {
    fake.refuseAll = file ? `the state file ${file} is gone` : `the variable ${STATE_VARIABLE} is not set in this process (an environment cleaner dropped it)`;
    globalThis[RUNNER] = fake.runner;
    return fake;
  }
  const state = JSON.parse(readFileSync(file, 'utf8'));
  fake.load(state);
  fake.generation = state.generation;
  fake.onRefusal = (refusal) => appendFileSync(`${file}.refused`, `${JSON.stringify(refusal)}\n`);
  globalThis[RUNNER] = fake.runner;
  process.on('exit', () => {
    if (!fake.mutations) return;
    let current = state.generation;
    try {
      current = JSON.parse(readFileSync(file, 'utf8')).generation;
    } catch {
      return;
    }
    if (current !== state.generation) {
      appendFileSync(`${file}.refused`, `${JSON.stringify({ command: 'a child process that changed the repositories', cwd: '(write-back)', message: 'git fake: two processes changed the repositories since the state was written; the second change is refused' })}\n`);
      return;
    }
    const next = `${file}.next`;
    writeFileSync(next, JSON.stringify({ generation: state.generation + 1, ...fake.serialize() }));
    renameSync(next, file);
  });
  return fake;
}

const COMMANDS = {
  init: cmdInit,
  config: cmdConfig,
  remote: cmdRemote,
  add: cmdAdd,
  commit: cmdCommit,
  branch: cmdBranch,
  switch: (ctx, args) => cmdSwitchLike(ctx, args, 'switch'),
  checkout: (ctx, args) => cmdSwitchLike(ctx, args, 'checkout'),
  'symbolic-ref': cmdSymbolicRef,
  'update-ref': cmdUpdateRef,
  'rev-parse': cmdRevParse,
  'rev-list': cmdRevList,
  'merge-base': cmdMergeBase,
  show: cmdShow,
  'cat-file': cmdCatFile,
  'ls-tree': cmdLsTree,
  'ls-files': cmdLsFiles,
  log: cmdLog,
  status: cmdStatus,
  diff: cmdDiff,
  'diff-tree': cmdDiffTree,
  grep: cmdGrep,
  'ls-remote': cmdLsRemote,
  fetch: cmdFetch,
  push: cmdPush,
  merge: cmdMerge,
  clone: cmdClone,
  mv: cmdMv,
  rm: cmdRm,
  'cherry-pick': cmdCherryPick,
  'merge-tree': cmdMergeTree,
  rebase: cmdRebase,
  pull: cmdPull,
  'for-each-ref': cmdForEachRef,
  reset: cmdReset,
  'hash-object': cmdHashObject,
  'commit-tree': cmdCommitTree,
  'merge-file': cmdMergeFile,
  worktree: cmdWorktree,
};

export { Fake };
