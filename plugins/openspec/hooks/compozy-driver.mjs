// compozy-driver: the one module that calls CompozyOS from the scripts (design compozy-driver D-2).
//
// `change-loop.mjs` and `roadmap-loop.mjs` import it; no other file spawns `compozy`. Every function takes `{ env, exec }`:
// the binary is `env.COMPOZY_BIN` when set, else `compozy` on PATH, and `exec(command, args, { cwd, env })` (the shape of
// `spawnSync`'s result: { status, stdout, stderr, error }) is injectable so a test passes a fake. `root` is the main checkout,
// the workspace's folder. The readiness check starts nothing: it never starts the daemon. No dependencies.

import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findRoot } from './guard.mjs';
import {
  LoopUsageError, READINESS_KEY, normalizeLang, projectGate, readDevkitSettings, render, tryGit, mainRoot, updateRunRecord,
} from './change-loop.mjs';

// The states of a run that still holds its change: a second `compozy-start` for the change answers with its url.
export const LIVE_STATES = ['queued', 'running', 'watching', 'needs-approval', 'paused'];

// The change loop the readiness check looks for in the workspace.
export const CHANGE_LOOP = 'devkit-change';

// The train loop of the kit (compozy-driver-gaps D-9).
export const TRAIN_LOOP = 'devkit-train';

const FIX = {
  'not-installed': 'brew install compozy/compozy/compozy',
  'daemon-stopped': 'compozy daemon start',
  'kit-missing': '/devkit setup installs the devkit kit into this project (answer yes to the kit question)',
};

const defaultExec = (command, args, { cwd, env }) => spawnSync(command, args, { cwd, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

function context(opts = {}) {
  const env = opts.env ?? process.env;
  return { env, exec: opts.exec ?? defaultExec, bin: env.COMPOZY_BIN || 'compozy' };
}

// Runs `compozy <args>` in `root`; the spawn result, with `error` set when the binary could not be spawned.
function call(root, args, opts) {
  const { env, exec, bin } = context(opts);
  return exec(bin, args, { cwd: root, env: { ...process.env, ...env } });
}

const firstLine = (text) => String(text ?? '').split('\n').find((l) => l.trim() !== '')?.trim() ?? '';

// The command's JSON on success; any other failure is a LoopUsageError with its first stderr line (or its exit status).
function ask(root, args, opts) {
  const r = call(root, args, opts);
  if (r.error || r.status !== 0) {
    const why = r.error ? r.error.message : firstLine(r.stderr) || `compozy ${args.slice(0, 2).join(' ')} exited ${r.status}`;
    throw new LoopUsageError(why);
  }
  return r.stdout;
}

function askJson(root, args, opts) {
  const text = ask(root, args, opts);
  try { return JSON.parse(text); } catch { throw new LoopUsageError(`compozy ${args.slice(0, 2).join(' ')} printed something that is not JSON`); }
}

const itemsOf = (value) => (Array.isArray(value) ? value : Array.isArray(value?.items) ? value.items : []);

// True when something listens on the daemon's socket. A child process connects and exits 0 or 1, so the check never starts the daemon.
function daemonListens(env) {
  const home = env.COMPOZY_HOME || join(env.HOME || homedir(), '.compozy');
  const script = "const s=require('net').connect(process.argv[1]);s.on('connect',()=>process.exit(0));s.on('error',()=>process.exit(1));setTimeout(()=>process.exit(1),3000)";
  const r = spawnSync(process.execPath, ['-e', script, join(home, 'daemon.sock')], { stdio: 'ignore', timeout: 5000 });
  return r.status === 0;
}

// `{ ok: true }`, or the first failing row as `{ ok: false, reason, fix }`: not-installed, daemon-stopped, workspace-unknown, kit-missing.
// `opts.loop` is the loop the kit-missing row looks for: the change loop unless the caller names another.
export function readiness(root, opts = {}) {
  const { env } = context(opts);
  const loop = opts.loop ?? CHANGE_LOOP;
  const stop = (reason) => ({ ok: false, reason, fix: reason === 'workspace-unknown' ? `compozy workspace add ${root}` : FIX[reason] });
  if (call(root, ['--version'], opts).error?.code === 'ENOENT') return stop('not-installed');
  if (!daemonListens({ ...process.env, ...env })) return stop('daemon-stopped');
  if (call(root, ['workspace', 'info', '-o', 'json'], opts).status !== 0) return stop('workspace-unknown');
  if (call(root, ['loop', 'inspect', '--name', loop, '--workspace', root, '-o', 'json'], opts).status !== 0) return stop('kit-missing');
  return { ok: true };
}

// The runs of `loop` that are still live: [{ runId, status, inputs }].
export function liveRuns(root, loop, opts = {}) {
  const runs = itemsOf(askJson(root, ['loop', 'runs', '--loop', loop, '--workspace', root, '-o', 'json'], opts));
  return runs
    .filter((r) => LIVE_STATES.includes(r?.status))
    .map((r) => ({ runId: r.run_id, status: r.status, inputs: r.inputs && typeof r.inputs === 'object' ? r.inputs : {} }));
}

// Starts a run of `loop` with `inputs` (one --input per key): { runId, url }, `url` null when the reply has no web_url.
export function startRun(root, loop, inputs, opts = {}) {
  const args = ['loop', 'run', '--name', loop, '--workspace', root, '--no-prompt', '-o', 'json'];
  for (const [key, value] of Object.entries(inputs ?? {})) args.push('--input', `${key}=${value}`);
  const reply = askJson(root, args, opts);
  const runId = reply?.run?.run_id ?? reply?.run?.id;
  if (typeof runId !== 'string' || !runId) throw new LoopUsageError('compozy loop run answered with no run id');
  return { runId, url: typeof reply.web_url === 'string' && reply.web_url ? reply.web_url : null };
}

const act = (verb) => (root, runId, opts = {}) => { ask(root, ['loop', verb, '--run-id', runId, '--workspace', root], opts); };
export const pauseRun = act('pause');
export const resumeRun = act('resume');
export const cancelRun = act('cancel');

// The count of the human requests of the workspace that wait for an answer.
export function pendingRequests(root, opts = {}) {
  return itemsOf(askJson(root, ['loop', 'requests', '--workspace', root, '-o', 'json'], opts)).length;
}

// ---------------------------------------------------------------- the train commands (compozy-driver-gaps D-9)
//
// The train loop of the kit asks `train-loop.mjs next` through these commands and runs the step it names with no agent. The
// checker is spawned, never imported: `train-loop.mjs` imports `change-loop.mjs`, which imports this module. `opts.spawn` (the
// shape of `spawnSync`'s result) is injectable, as `exec` is for `compozy`.

const TRAIN_CHECKER = join(dirname(fileURLToPath(import.meta.url)), 'train-loop.mjs');
const defaultSpawn = (command, args, { cwd, env }) => spawnSync(command, args, { cwd, env, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const nowIso = () => new Date().toISOString();
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v) => (typeof v === 'string' ? v : '');

function trainContext(cwd, opts = {}) {
  const start = findRoot(cwd) ?? cwd;
  const common = tryGit(start, ['rev-parse', '--path-format=absolute', '--git-common-dir']);
  if (!common) throw new LoopUsageError(`${start} is not inside a git repository`);
  const env = { ...process.env, ...(opts.env ?? {}) };
  const main = mainRoot(start);
  return { start, main, env, lang: normalizeLang(opts.lang), spawn: opts.spawn ?? defaultSpawn, file: join(common, 'devkit-compozy', 'train', 'record.json') };
}

const emptyTrainRecord = () => ({ version: 1, handed: null, failed: null });

// The train record as it is; a missing, cut short or non-JSON file is an empty record, and a field of the wrong type is dropped.
export function readTrainRecord(file) {
  let parsed;
  try { parsed = JSON.parse(readFileSync(file, 'utf8')); } catch { return emptyTrainRecord(); }
  const out = emptyTrainRecord();
  if (!isObj(parsed)) return out;
  if (isObj(parsed.handed) && text(parsed.handed.key)) out.handed = { key: parsed.handed.key, at: text(parsed.handed.at) };
  if (isObj(parsed.failed) && text(parsed.failed.key)) out.failed = { key: parsed.failed.key, reply: text(parsed.failed.reply), at: text(parsed.failed.at) };
  return out;
}
const writeTrainRecord = (ctx, change) => updateRunRecord(ctx.file, change, readTrainRecord);

// The train checker's action, parsed whatever its exit code; no JSON is a LoopUsageError.
function trainAction(ctx, after) {
  const args = [TRAIN_CHECKER, 'next', '--lang', ctx.lang, ...(after ? ['--after', after] : [])];
  const r = ctx.spawn(process.execPath, args, { cwd: ctx.main, env: ctx.env });
  let action = null;
  try { action = JSON.parse(String(r?.stdout ?? '')); } catch { /* no JSON */ }
  if (!isObj(action) || typeof action.kind !== 'string') {
    throw new LoopUsageError(`the train checker printed no action: ${firstLine(r?.stderr) || `exit ${r?.status ?? 'unknown'}`}`);
  }
  return action;
}

function kindOf(action) {
  if (action.kind === 'session') return 'step';
  const { state, why } = action.end ?? {};
  if (state === 'waiting-on-github') return 'github';
  if (state === 'waiting-for-owner') return why === 'train-nothing' ? 'done' : 'owner';
  return 'blocked';
}

// The action and its view `{ version: 1, kind, step, progress_key, reply }`. A recorded failure of the handed key or of the
// action's own key wins: the view is `blocked` with the failure's reply.
function look(ctx, record, guard) {
  const action = trainAction(ctx, guard && record.handed ? record.handed.key : null);
  const failed = record.failed && (record.failed.key === record.handed?.key || record.failed.key === action.progressKey) ? record.failed : null;
  const view = failed
    ? { version: 1, kind: 'blocked', step: text(action.step), progress_key: failed.key, reply: failed.reply }
    : { version: 1, kind: kindOf(action), step: text(action.step), progress_key: text(action.progressKey), reply: text(action.reply) };
  return { action, view, failed };
}

export function trainView(cwd, { lang, guard = true, env, spawn } = {}) {
  const ctx = trainContext(cwd, { lang, env, spawn });
  return look(ctx, readTrainRecord(ctx.file), guard).view;
}

const sameView = (a, b) => ['version', 'kind', 'step', 'progress_key', 'reply'].every((k) => a?.[k] === b[k]);

// `{ code, view }`: 0 when the handed view is the current one (the handed key set for a step, cleared otherwise), else 1 with the current view.
export function trainConfirm(cwd, view, { lang, env, spawn } = {}) {
  const ctx = trainContext(cwd, { lang, env, spawn });
  const record = readTrainRecord(ctx.file);
  const current = look(ctx, record, true);
  if (!sameView(view, current.view)) return { code: 1, view: current.view };
  // The record was read and the checker run outside the lock: under the lock, a record that is not the one the view was built
  // from (a concurrent train-step or train-retry) makes this answer stale, and nothing is written.
  let stale = false;
  writeTrainRecord(ctx, (r) => {
    if (r.handed?.key !== record.handed?.key || r.failed?.key !== record.failed?.key || r.failed?.reply !== record.failed?.reply) {
      stale = true;
      return r;
    }
    return {
      ...r,
      handed: current.view.kind === 'step' ? { key: current.view.progress_key, at: nowIso() } : null,
      failed: current.failed ? r.failed : null,
    };
  });
  if (stale) return { code: 1, view: look(ctx, readTrainRecord(ctx.file), true).view };
  return { code: 0, view: current.view };
}

// `{ code, reply }`: runs the step the checker names now when it is the handed one, as it built it.
export function trainStep(cwd, { lang, env, spawn } = {}) {
  const ctx = trainContext(cwd, { lang, env, spawn });
  const record = readTrainRecord(ctx.file);
  const current = look(ctx, record, false);
  const command = current.action.detail?.command;
  if (!record.handed || current.view.kind !== 'step' || current.view.progress_key !== record.handed.key || !Array.isArray(command) || command.length === 0) {
    return { code: 1, reply: current.view.reply };
  }
  const r = ctx.spawn(String(command[0]), command.slice(1).map(String), { cwd: ctx.main, env: ctx.env });
  if (r?.status === 0) {
    writeTrainRecord(ctx, (rec) => ({ ...rec, failed: null }));
    return { code: 0, reply: current.view.reply };
  }
  let out = null;
  try { out = JSON.parse(String(r?.stdout ?? '')); } catch { /* no JSON */ }
  if (isObj(out) && typeof out.reply === 'string' && out.reply) {
    writeTrainRecord(ctx, (rec) => ({ ...rec, failed: { key: record.handed.key, reply: out.reply, at: nowIso() } }));
    return { code: 1, reply: out.reply };
  }
  return { code: 0, reply: current.view.reply };
}

// Clears the handed key and the failure: the owner's retry.
export function trainRetry(cwd, { lang, env, spawn } = {}) {
  const ctx = trainContext(cwd, { lang, env, spawn });
  writeTrainRecord(ctx, (rec) => ({ ...rec, handed: null, failed: null }));
}

// `/devkit train` on the CompozyOS driver: { code, body }; a refusal is code 3, nothing started.
export function trainStart(cwd, { lang = 'pt-BR', env = process.env, exec, spawn } = {}) {
  const l = normalizeLang(lang);
  const stop = (mode, reply) => ({ code: 3, body: { version: 1, mode, runId: null, url: null, reply } });
  const start = findRoot(cwd);
  const settings = start ? readDevkitSettings(start) : { driver: 'claude', language: 'en', unknown: [] };
  const gate = projectGate(start, settings, 'train');
  if (gate) return stop(gate.mode, render(l, gate.key, gate.params));
  const main = mainRoot(start);
  const ready = readiness(main, { env, exec, loop: TRAIN_LOOP });
  if (!ready.ok) return stop('compozy-unavailable', render(l, READINESS_KEY[ready.reason], { fix: ready.fix }));
  const running = liveRuns(main, TRAIN_LOOP, { env, exec })[0];
  if (running) return { code: 0, body: { version: 1, mode: 'compozy-train-running', runId: running.runId, url: null, reply: render(l, 'compozy-train-running', { run: running.runId }) } };
  const action = trainAction(trainContext(cwd, { lang: l, env, spawn }), null);
  const kind = kindOf(action);
  if (kind === 'done' || kind === 'blocked') return stop(kind === 'done' ? 'train-nothing' : 'train-blocked', text(action.reply));
  const { runId, url } = startRun(main, TRAIN_LOOP, { lang: l }, { env, exec });
  return { code: 0, body: { version: 1, mode: 'compozy-train-started', runId, url, reply: url ? render(l, 'compozy-train-started', { url }) : render(l, 'compozy-train-started-no-url', { run: runId }) } };
}

// ---- the command line

const USAGE = 'usage: compozy-driver.mjs train-view --lang <l> | train-confirm --lang <l> --view <json> | train-step --lang <l> | train-retry | train-start --lang <l>';
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

function parseOptions(argv, values) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!values.includes(a)) throw new LoopUsageError(`unknown argument ${a}; ${USAGE}`);
    if (argv[i + 1] === undefined) throw new LoopUsageError(`${a} needs a value; ${USAGE}`);
    opts[a.slice(2)] = argv[++i];
  }
  return opts;
}

// { code, stdout, stderr }: 0 done, 1 refused (confirm, step), 3 start refused, 2 a command line or checker that cannot be read.
export function main(argv, { cwd = process.cwd(), env = process.env, exec, spawn } = {}) {
  try {
    const [sub, ...rest] = argv;
    const common = { env, spawn };
    if (sub === 'train-view') return { code: 0, stdout: json(trainView(cwd, { ...common, lang: parseOptions(rest, ['--lang']).lang })), stderr: '' };
    if (sub === 'train-confirm') {
      const o = parseOptions(rest, ['--lang', '--view']);
      let view;
      try { view = JSON.parse(o.view ?? ''); } catch { throw new LoopUsageError(`--view needs the view's JSON; ${USAGE}`); }
      const r = trainConfirm(cwd, view, { ...common, lang: o.lang });
      return { code: r.code, stdout: json(r.view), stderr: '' };
    }
    if (sub === 'train-step') {
      const r = trainStep(cwd, { ...common, lang: parseOptions(rest, ['--lang']).lang });
      return { code: r.code, stdout: json({ version: 1, ok: r.code === 0, reply: r.reply }), stderr: '' };
    }
    if (sub === 'train-retry') {
      trainRetry(cwd, { ...common, lang: parseOptions(rest, ['--lang']).lang });
      return { code: 0, stdout: json({ version: 1, ok: true }), stderr: '' };
    }
    if (sub === 'train-start') {
      const r = trainStart(cwd, { ...common, exec, lang: parseOptions(rest, ['--lang']).lang });
      return { code: r.code, stdout: json(r.body), stderr: '' };
    }
    throw new LoopUsageError(USAGE);
  } catch (e) {
    if (!(e instanceof LoopUsageError)) throw e;
    return { code: 2, stdout: json({ version: 1, error: e.message }), stderr: `compozy-driver: ${e.message}\n` };
  }
}

function isMain() {
  try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; }
}

if (isMain()) {
  const r = main(process.argv.slice(2));
  process.stdout.write(r.stdout);
  process.stderr.write(r.stderr);
  process.exitCode = r.code;
}
