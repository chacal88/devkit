#!/usr/bin/env node
// train-head: the join a delivery train and the simulated train head share (ADR 0022, ADR 0046), and the step of a change
// that adds a decision record. The train's build and the step join heads here, so the head the step proves is the head the train builds.
//
//   node train-head.mjs [--output <file>]
//
// From the change's checkout: the project's `devkit.delivery.train_head` command, run in a worktree at origin/<base> with the branch's
// committed head joined. One JSON on stdout; the worktree is removed however the run ends. Exit 0 passed or not needed, 1 the command
// failed, 2 the head conflicts, 3 error or usage, 128 + n interrupted. `--output` gets the lines of the command's output that start
// `selected`, `pass`, `suite:`, `FAIL` or `LEFT` (stdout and stderr each by whole lines, in the order they came), then one `key: value`
// line each for result, exit, command, base, baseSha, branchHead and head; when the command never started and the answer is a conflict
// or an error (a usage error apart), it gets the JSON.

import { appendFileSync, closeSync, existsSync, lstatSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { constants, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { StringDecoder } from 'node:string_decoder';
import { spawn, spawnSync } from 'node:child_process';
import { spawnGit, findRoot, readTrainSetting, readTrainHeadSetting, resolveChange, changeSchema } from './guard.mjs';
import { RELEASE_FILE, ShipConfigError, gitFacts, stalenessBase, isDevkitScript, trainHeadOf, repoReader } from './deliver-check.mjs';
import { ownRecords } from './release-merge.mjs';
import { cleanOf } from './change-loop.mjs';

const SELF = fileURLToPath(import.meta.url);
const RELEASE_MERGE = join(dirname(SELF), 'release-merge.mjs');
const MAX_BUFFER = 256 * 1024 * 1024;
const TAIL_LINES = 80;
// The lines of the command's output that `--output` keeps: what `scripts/test-suite.mjs` prints at column 0 for its selection, its files and its total.
const KEPT_LINE = /^(?:selected|pass|suite:|FAIL|LEFT)/;
const SCRATCH_PREFIX = 'devkit-train-head-';
const OWNER_FILE = 'owner.pid';
const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'];
const USAGE = 'usage: train-head.mjs [--output <file>]';
// How long a stopped command's process group has after SIGTERM before SIGKILL; DEVKIT_TRAIN_HEAD_KILL_GRACE_MS, when only digits, overrides it.
const KILL_GRACE_MS = 10_000;

// The head could not be built: the worktree was not added, or the join answered neither joined nor not resolvable.
export class JoinError extends Error {
  constructor(message) { super(message); this.name = 'JoinError'; }
}

// What a failed process said first: stderr, else stdout.
const firstLine = (r) => String(r.stderr || r.stdout || '').trim().split('\n')[0];

// A detached worktree `wt` at origin/<base> with each entry's head joined in order (`release-merge.mjs --merge`):
// { wt, joined: [entry], conflicted: [{ entry, out, stderr }] }, `conflicted` the joins that exit 2, `out` their JSON or null.
// With `train` (a train's number) each join gets `--train <train>`, so the item it writes ends ` (train <train>)`; the simulated head passes none.
export function joinHead({ root, env, base, wt, list, train = null }) {
  const added = spawnGit(['worktree', 'add', '-q', '--detach', wt, `origin/${base}`], { cwd: root, env, encoding: 'utf8', maxBuffer: MAX_BUFFER });
  if (added.status !== 0) throw new JoinError(`git worktree add -q --detach ${wt} origin/${base} failed: ${firstLine(added) || `exit ${added.status}`}`);
  const joined = [];
  const conflicted = [];
  for (const entry of list) {
    const r = spawnSync(process.execPath, [RELEASE_MERGE, '--merge', entry.head, ...(train === null ? [] : ['--train', String(train)]), '--json'], { cwd: wt, env, encoding: 'utf8', maxBuffer: MAX_BUFFER });
    let out = null;
    try { out = JSON.parse(r.stdout); } catch { /* human output */ }
    if (r.status === 0) joined.push(entry);
    else if (r.status === 2) conflicted.push({ entry, out, stderr: r.stderr });
    else throw new JoinError(`joining ${entry.label ?? `#${entry.number} (${entry.id})`} failed with exit ${r.status}: ${firstLine(r)}`);
  }
  return { wt, joined, conflicted };
}

// Removes the head worktree `wt`: `git worktree remove --force`, then its folder. When git refuses (a locked worktree, say) and the folder is
// then deleted, the registration of `wt` alone is forgotten: its own folder under `<git common dir>/worktrees/`, a real folder whose `gitdir`
// names `<wt>/.git`. It never runs `git worktree prune` and never touches another worktree. Returns null when no registration of `wt` is
// left, else one line saying why `wt` stays registered; a folder that cannot be deleted throws, and deletes nothing more.
export function dropHead(root, env, wt) {
  let real = wt;
  try { real = realpathSync(wt); } catch { /* already gone */ }
  const removed = spawnGit(['worktree', 'remove', '--force', wt], { cwd: root, env, encoding: 'utf8', maxBuffer: MAX_BUFFER });
  rmSync(wt, { recursive: true, force: true });
  if (removed.status === 0) return null;
  if (existsSync(wt)) return `the folder of ${wt} is still there`;
  try { return forgetOwnWorktree(root, env, [wt, real]); } catch (e) { return String(e.message).split('\n')[0]; }
}

// Deletes the administrative folder of the worktree whose folder is one of `paths`, and only it (AC-5): null when none is registered or one
// was deleted, else why a registration stays.
function forgetOwnWorktree(root, env, paths) {
  const listed = git(root, env, 'worktree', 'list', '--porcelain');
  const named = String(listed.stdout ?? '').split('\n').filter((l) => l.startsWith('worktree ')).map((l) => l.slice('worktree '.length));
  if (!paths.some((path) => named.includes(path))) return null;
  const common = git(root, env, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  if (common.status !== 0) return 'cannot read the git common dir';
  const wanted = paths.map((path) => join(path, '.git'));
  let admin = join(String(common.stdout).trim(), 'worktrees');
  let names = [];
  try { admin = realpathSync(admin); names = readdirSync(admin); } catch { /* no worktrees folder: nothing matches */ }
  let deleted = false;
  let outside = null;
  for (const name of names) {
    const entry = join(admin, name);
    let gitdir;
    try { gitdir = readFileSync(join(entry, 'gitdir'), 'utf8').trim(); } catch { continue; }
    if (!gitdir || !wanted.includes(resolve(entry, gitdir))) continue;
    if (lstatSync(entry).isDirectory() && dirname(realpathSync(entry)) === admin) {
      rmSync(entry, { recursive: true, force: true });
      deleted = true;
    } else outside ??= `kept ${entry}: it resolves outside ${admin}`;
  }
  if (outside) return outside;
  return deleted ? null : `no registration under ${admin} points at ${paths[0]}/.git`;
}

// What the step says when `wt` stays registered after its removal.
const keptNote = (wt, why) => { if (why) process.stderr.write(`train-head: kept the registration of ${wt}: ${why}\n`); };

// The paths a conflicted join is reported by: the product ones, or every path when all are release files.
export function joinPaths(conflicts) {
  const product = conflicts.filter((p) => !RELEASE_FILE.test(p));
  return product.length ? product : conflicts;
}

// What an exit 2 of the join means to the step. A join that names an error refused the head by a rule a merge of the base runs
// too; one that names only paths is a conflict, of the product paths, or of every path when all are release files.
export function classifyJoin(out, stderr) {
  const conflicts = out?.conflicts ?? [];
  if (out?.error) return { kind: 'error', error: out.error, conflicts };
  if (conflicts.length) return { kind: 'conflict', conflicts: joinPaths(conflicts) };
  return { kind: 'error', error: String(stderr ?? '').trim().split('\n')[0] || 'the join failed with exit 2 and named nothing', conflicts: [] };
}

// ---------------------------------------------------------------- the step

const git = (cwd, env, ...args) => spawnGit(args, { cwd, env, encoding: 'utf8', maxBuffer: MAX_BUFFER });

// Whether the process `pid` is gone. One this user may not signal is there.
function isGone(pid) {
  try { process.kill(pid, 0); } catch (e) { return e.code === 'ESRCH'; }
  return false;
}

// The pid the owner file of the scratch folder `folder` names, or null.
function ownerOf(folder) {
  let text;
  try { text = readFileSync(join(folder, OWNER_FILE), 'utf8').trim(); } catch { return null; }
  return /^\d+$/.test(text) ? Number(text) : null;
}

// Removes the worktrees a killed run left: each registered one whose scratch folder names an owner that is gone. Their paths.
export function sweepHeads(root, env) {
  const listed = git(root, env, 'worktree', 'list', '--porcelain');
  const paths = String(listed.stdout ?? '').split('\n').filter((l) => l.startsWith('worktree ')).map((l) => l.slice('worktree '.length));
  return paths.filter((path) => {
    const folder = dirname(path);
    if (!basename(folder).startsWith(SCRATCH_PREFIX)) return false;
    const owner = ownerOf(folder);
    if (owner === null || !isGone(owner)) return false;
    keptNote(path, dropHead(root, env, path));
    rmSync(folder, { recursive: true, force: true });
    return true;
  });
}

// The unnumbered records of `adrs` the commit `head` holds under a number: { from, to } where its folder there holds exactly one.
function numberedAt(root, head, adrs) {
  const records = adrs.filter((from) => !/^\d{4}-/.test(basename(from))).map((from) => ({ from, folder: dirname(from), slug: basename(from, '.md') }));
  return ownRecords(repoReader(root), head, records).map(({ from, path }) => ({ from, to: path }));
}

const lastLines = (text, count) => text.split('\n').slice(-count).join('\n');

const killGraceOf = (env) => (/^\d+$/.test(env.DEVKIT_TRAIN_HEAD_KILL_GRACE_MS ?? '') ? Number(env.DEVKIT_TRAIN_HEAD_KILL_GRACE_MS) : KILL_GRACE_MS);

// Sends `signal` to the process group `pgid`; a group already gone is no error.
function killGroup(pgid, signal) {
  try { process.kill(-pgid, signal); } catch (e) { if (e.code !== 'ESRCH') throw e; }
}

// The lines of one stream that `KEPT_LINE` matches, whole: `push` takes the stream's chunks, `end` its last line when no newline closed it.
// Each kept line goes to `write` with its newline. The chunks may cut a line, or a character, anywhere.
export function summaryLines(write) {
  const decoder = new StringDecoder('utf8');
  let carry = '';
  const keep = (line) => { if (KEPT_LINE.test(line)) write(`${line}\n`); };
  return {
    push(chunk) {
      const pieces = (carry + decoder.write(chunk)).split('\n');
      carry = pieces.pop();
      for (const line of pieces) keep(line);
    },
    end() {
      const last = carry + decoder.end();
      carry = '';
      if (last !== '') keep(last);
    },
  };
}

// The result fields after the extracted lines of `output`: one `key: value` line each. A file that cannot be written leaves the answer as it is.
function keepResult(output, report) {
  const text = ['result', 'exit', 'command', 'base', 'baseSha', 'branchHead', 'head'].map((key) => `${key}: ${String(report[key])}\n`).join('');
  try {
    appendFileSync(output, text);
  } catch (e) {
    process.stderr.write(`train-head: cannot write the result to ${output}: ${e.message}\n`);
  }
}

// `command` through the shell in `cwd`, in a process group of its own that `signals.stop` ends (SIGTERM, then SIGKILL once the grace
// is over): { exit, signal, tail }, `exit` its code (null when a signal ended it), `signal` the signal that ended it (else null) and
// `tail` the last lines of stdout and stderr as they came; `output`, when given,
// gets the lines of both that `KEPT_LINE` matches, each stream by whole lines (`summaryLines`). `progress.started` is set once the
// shell is running.
async function runDeclared({ cwd, command, env, output, signals, progress }) {
  if (output) mkdirSync(dirname(output), { recursive: true });
  const file = output ? openSync(output, 'w') : null;
  try {
    return await new Promise((resolve, reject) => {
      const child = spawn('sh', ['-c', command], { cwd, env: cleanOf(env), detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
      let kept = '';
      const summaries = [];
      for (const stream of [child.stdout, child.stderr]) {
        const decoder = new StringDecoder('utf8');
        const summary = file === null ? null : summaryLines((text) => writeFileSync(file, text));
        if (summary) summaries.push(summary);
        stream.on('data', (chunk) => {
          if (summary) summary.push(chunk);
          kept = lastLines(kept + decoder.write(chunk), TAIL_LINES + 1);
        });
      }
      let killer = null;
      signals.stop = () => {
        killGroup(child.pid, 'SIGTERM');
        killer ??= setTimeout(() => { killGroup(child.pid, 'SIGKILL'); }, killGraceOf(env));
      };
      child.on('spawn', () => { progress.started = true; });
      child.on('error', reject);
      child.on('close', (exit, signal) => {
        clearTimeout(killer);
        // Both streams ended before `close`: no chunk follows, so a last line with no newline is flushed now.
        try {
          for (const summary of summaries) summary.end();
        } catch (e) {
          reject(e);
          return;
        }
        resolve({ exit, signal, tail: lastLines(kept.replace(/\n+$/, ''), TAIL_LINES) });
      });
    });
  } finally {
    signals.stop = null;
    if (file !== null) closeSync(file);
  }
}

const answer = (code, result, extra) => ({ code, out: { version: 1, result, ...extra } });
const refusal = (error) => answer(3, 'error', { error });
const notNeeded = (why) => answer(0, 'not-needed', { why });

// Whether the step applies to the checkout `root`: { done } with its answer when it does not or cannot, else { facts, trainHead, id }.
function applies(root, env) {
  const facts = gitFacts(root, { base: stalenessBase(root, env, null) });
  if (!readTrainSetting(root).suite) return { done: notNeeded('no-train') };
  const setting = readTrainHeadSetting(root);
  if (!setting.command && !setting.problem) return { done: notNeeded('no-setting') };
  const change = resolveChange(root, env);
  if (!change?.name) return { done: refusal(`cannot tell the change of this checkout${change?.ambiguous ? ` : one of ${change.ambiguous.join(', ')}` : ''}`) };
  if (!isDevkitScript(changeSchema(root, change.name))) return { done: notNeeded('no-train') };
  let trainHead;
  try { trainHead = trainHeadOf(root, facts, { trainOn: true }); } catch (e) {
    if (!(e instanceof ShipConfigError)) throw e;
    return { done: refusal(e.message) };
  }
  return trainHead ? { facts, trainHead, id: change.name } : { done: notNeeded('no-adr') };
}

// The branch head joined onto origin/<base> in `report.worktree` and the declared command run there: the exit code, `report` filled.
async function onHead({ root, env, id, output, signals, progress, report }) {
  const end = (code, result, extra = {}) => { Object.assign(report, { result, ...extra }); return code; };
  const interrupted = () => end(128 + constants.signals[signals.received], 'interrupted', { signal: signals.received });
  const entry = { kind: 'change', id, head: report.branchHead, label: `the branch head ${report.branchHead.slice(0, 7)}` };
  // The join's end is held, not answered, until a signal that came during it is seen: every end after one is interrupted.
  let held = null;
  try {
    const [conflicted] = joinHead({ root, env, base: report.base, wt: report.worktree, list: [entry] }).conflicted;
    if (conflicted) held = classifyJoin(conflicted.out, conflicted.stderr);
  } catch (e) {
    if (!(e instanceof JoinError)) throw e;
    held = { kind: 'error', error: e.message, conflicts: [] };
  }
  // The join is synchronous: a signal that came during it is dispatched only once the event loop turns.
  await new Promise((resolve) => { setImmediate(resolve); });
  if (signals.received) return interrupted();
  if (held) {
    const { kind, conflicts, error } = held;
    return kind === 'conflict' ? end(2, 'conflict', { conflicts }) : end(3, 'error', { error, conflicts });
  }
  report.head = git(report.worktree, env, 'rev-parse', 'HEAD').stdout.trim();
  report.numbered = numberedAt(root, report.head, report.adrs);
  // `rev-parse` and `numberedAt` are synchronous too: a signal that came during them is dispatched only once the event loop turns.
  await new Promise((resolve) => { setImmediate(resolve); });
  if (signals.received) return interrupted();
  process.stderr.write(`train-head: running ${report.command} in ${report.worktree}\n`);
  const run = await runDeclared({ cwd: report.worktree, command: report.command, env, output, signals, progress });
  report.tail = run.tail;
  // The command started: the file holds its extracted lines, and the fields of the run follow every end, before the worktree is removed.
  const kept = (code) => { if (output) keepResult(output, report); return code; };
  if (signals.received) return kept(interrupted());
  report.exit = run.exit;
  if (run.signal) return kept(end(3, 'error', { error: `the command was ended by ${run.signal}, a signal the step did not receive` }));
  return kept(run.exit === 0 ? end(0, 'passed') : end(1, 'failed'));
}

// The step in the change's checkout `root`: { code, out }. `signals.received` is the signal that stops it, as its handler records it;
// `signals.stop`, set while the command runs, ends the command. `progress.started` tells the caller whether the command ran.
export async function runTrainHead({ root, env = process.env, output = null, signals = { received: null }, progress = { started: false } }) {
  const found = applies(root, env);
  if (found.done) return found.done;
  const { facts, trainHead, id } = found;
  const swept = sweepHeads(root, env);
  const refused = (error) => answer(3, 'error', { error, swept });
  if (facts.dirty.length) return refused(`uncommitted changes outside openspec/: ${facts.dirty.join(', ')}`);
  const fetched = git(root, env, 'fetch', '-q', 'origin', facts.base);
  if (fetched.status !== 0) return refused(`git fetch origin ${facts.base} failed: ${firstLine(fetched) || `exit ${fetched.status}`}`);

  const baseSha = git(root, env, 'rev-parse', `origin/${facts.base}`).stdout.trim();
  const scratch = mkdtempSync(join(tmpdir(), SCRATCH_PREFIX));
  const report = {
    version: 1, result: null, why: null, command: trainHead.command, base: facts.base, baseSha, branchHead: facts.head, head: null,
    adrs: trainHead.adrs, numbered: [], conflicts: [], exit: null, output, tail: '', worktree: join(scratch, 'head'), removed: false, swept, error: null,
  };
  let code;
  try {
    writeFileSync(join(scratch, OWNER_FILE), `${process.pid}\n`);
    code = await onHead({ root, env, id, output, signals, progress, report });
  } finally {
    keptNote(report.worktree, dropHead(root, env, report.worktree));
    rmSync(scratch, { recursive: true, force: true });
  }
  report.removed = true;
  return { code, out: report };
}

// ---------------------------------------------------------------- the command line

const rendered = (out) => `${JSON.stringify(out, null, 2)}\n`;

// The file of `--output` after a run whose command never started: the answer when it is a conflict or an error, so the file a failed
// step leaves holds why. A file that cannot be written leaves the answer as it is.
function keepAnswer(output, out) {
  if (out.result !== 'conflict' && out.result !== 'error') return;
  try {
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, rendered(out));
  } catch (e) {
    process.stderr.write(`train-head: cannot write the answer to ${output}: ${e.message}\n`);
  }
}

async function answerIn(cwd, options) {
  const root = findRoot(cwd);
  if (!root) return refusal(`no openspec/changes in ${cwd} or above it`);
  const signals = { received: null, stop: null };
  for (const name of SIGNALS) {
    process.on(name, () => {
      signals.received ??= name;
      signals.stop?.();
    });
  }
  try {
    return await runTrainHead({ root, env: process.env, signals, ...options });
  } catch (e) {
    return refusal(e instanceof Error ? e.message : String(e));
  }
}

async function main(argv, cwd) {
  if (!(argv.length === 0 || (argv.length === 2 && argv[0] === '--output'))) return refusal(USAGE);
  const output = argv[1] ?? null;
  const progress = { started: false };
  const answered = await answerIn(cwd, { output, progress });
  if (output && !progress.started) keepAnswer(output, answered.out);
  return answered;
}

function isMain() {
  try { return realpathSync(process.argv[1]) === SELF; } catch { return false; }
}

if (isMain()) {
  main(process.argv.slice(2), process.cwd()).then(({ code, out }) => {
    process.stdout.write(rendered(out));
    process.exitCode = code;
  });
}
