// The machine's test-slot ledger (helper-conductor D-25, AC-22): which whole-suite and gate test runs are in flight on this machine,
// so that a conducted roadmap run, a typed `test-run` with neither `--change` nor `--train`, and devkit's runner cap them. One ledger per machine, not per run file, so two clones share it:
// `$DEVKIT_STATE_DIR`, else `$XDG_STATE_HOME/devkit`, else `~/.local/state/devkit`, file `test-slots.json` under the lock
// `test-slots.lock`. Its callers are the `test-run` verb of `roadmap-loop.mjs` and `scripts/test-suite.mjs`, both through `slotHold`. Runs nothing when imported.
//
// Shape: `{ version: 1, suite: { owner, pid, clone, at } | null, trainWaiting: { pid, clone, at } | null, suiteWaiting: { owner,
// pid, clone, at } | null, gates: [{ owner, pid, clone, at }] }`, `owner` a change id, `@train`, or the folder name of the worktree a
// typed `test-run` runs in, `clone` the main root. `suiteWaiting` is a change's whole suite that waits for the gates in flight. A
// whole suite and a gate never hold slots together. Every read drops an entry whose pid is not alive, or whose `at` reads as a date more than two hours old (`SLOT_MAX_AGE_MS`).
//
// A run under a slot a process above it holds takes none: `ancestorPids` reads that chain of processes, `callerPlan` judges the ledger against it.

import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';
import { withLockFile } from './change-loop.mjs';

export const SLOTS_LOCK = { stepMs: 100, waitMs: 5_000, staleMs: 60_000 };
export const SLOT_STEP_MS = 15_000;
// A slot taken more than this long ago holds no slot, whatever its pid says: the system may give a dead run's pid to another process (helper-conductor-nits).
export const SLOT_MAX_AGE_MS = 2 * 60 * 60 * 1000;

const emptyLedger = () => ({ version: 1, suite: null, trainWaiting: null, suiteWaiting: null, gates: [] });
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// A pid is alive unless `process.kill(pid, 0)` says there is no such process (a process of another user answers EPERM and is alive).
function pidAlive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e?.code !== 'ESRCH'; }
}

export function slotsPaths(env = process.env) {
  const dir = env.DEVKIT_STATE_DIR || (env.XDG_STATE_HOME ? join(env.XDG_STATE_HOME, 'devkit') : join(env.HOME || homedir(), '.local', 'state', 'devkit'));
  return { dir, ledger: join(dir, 'test-slots.json'), lock: join(dir, 'test-slots.lock') };
}

const entryOf = (v, withOwner) => (isObject(v) && Number.isInteger(v.pid) && v.pid > 0 && (!withOwner || typeof v.owner === 'string')
  ? { ...(withOwner ? { owner: v.owner } : {}), pid: v.pid, clone: typeof v.clone === 'string' ? v.clone : '', at: typeof v.at === 'string' ? v.at : '' }
  : null);

// The ledger as the file holds it, every entry whole, no pid asked about; a missing or broken file is an empty ledger.
function rawLedger(env) {
  let parsed;
  try { parsed = JSON.parse(readFileSync(slotsPaths(env).ledger, 'utf8')); } catch { return emptyLedger(); }
  if (!isObject(parsed)) return emptyLedger();
  return {
    version: 1,
    suite: entryOf(parsed.suite, true),
    trainWaiting: entryOf(parsed.trainWaiting, false),
    suiteWaiting: entryOf(parsed.suiteWaiting, true),
    gates: Array.isArray(parsed.gates) ? parsed.gates.map((g) => entryOf(g, true)).filter(Boolean) : [],
  };
}

// An entry holds its slot while its pid is alive and its `at`, when it reads as a date, is at most SLOT_MAX_AGE_MS before `now`; an empty or
// unreadable `at` leaves the judgement to the pid (helper-conductor-nits AC-1).
function liveOnly(ledger, alive, now) {
  const clock = now.getTime();
  const holds = (entry) => {
    if (!alive(entry.pid)) return false;
    const taken = Date.parse(entry.at);
    return !Number.isFinite(taken) || clock - taken <= SLOT_MAX_AGE_MS;
  };
  return {
    version: 1,
    suite: ledger.suite && holds(ledger.suite) ? ledger.suite : null,
    trainWaiting: ledger.trainWaiting && holds(ledger.trainWaiting) ? ledger.trainWaiting : null,
    suiteWaiting: ledger.suiteWaiting && holds(ledger.suiteWaiting) ? ledger.suiteWaiting : null,
    gates: ledger.gates.filter(holds),
  };
}

// The ledger with the dead pids and the slots older than SLOT_MAX_AGE_MS dropped, judged at `now` (the real clock by default). No lock, no write.
export function readSlots({ env = process.env, alive = pidAlive, now = new Date() } = {}) {
  return liveOnly(rawLedger(env), alive, now);
}

function writeLedger(env, ledger) {
  const { dir, ledger: file } = slotsPaths(env);
  mkdirSync(dir, { recursive: true });
  const scratch = `${file}.${process.pid}.tmp`;
  writeFileSync(scratch, `${JSON.stringify(ledger, null, 2)}\n`);
  renameSync(scratch, file);
}

function underLock(env, work) {
  const { dir, lock } = slotsPaths(env);
  mkdirSync(dir, { recursive: true });
  return withLockFile({ lock, ...SLOTS_LOCK, timeout: () => new Error(`test-slots: the ledger lock ${lock} is held`) }, work);
}

// The parent of every process, one `<pid> <ppid>` line each; the same options on Linux and macOS.
const processTable = () => execFileSync('ps', ['-A', '-o', 'pid=,ppid='], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000 });

// The pids above `pid` in the process tree, up to and not with pid 1. A table that cannot be read, or that has no line for `pid`, gives
// an empty set: no caller is known.
export function ancestorPids({ pid = process.pid, read = processTable } = {}) {
  let table;
  try { table = read(); } catch { return new Set(); }
  const parents = new Map(table.split('\n').map((line) => line.trim().split(/\s+/).map(Number)));
  const above = new Set();
  for (let at = parents.get(pid); at > 1 && at !== pid && !above.has(at); at = parents.get(at)) above.add(at);
  return above;
}

// How a run of `kind` stands to the slots of the processes above it, `ledger` a `readSlots` result. → `{ under, drop }`: with `under`,
// the pid whose slot it runs under, it takes none; else it takes its own, a whole suite first removing the gates of `drop`.
export function callerPlan({ ledger, ancestors, kind }) {
  const under = (entry) => ({ under: entry.pid, drop: [] });
  if (ledger.suite && ancestors.has(ledger.suite.pid)) return under(ledger.suite);
  const held = ledger.gates.filter((g) => ancestors.has(g.pid));
  if (kind === 'gate' && held.length > 0) return under(held[0]);
  return { under: null, drop: held.map((g) => g.pid) };
}

// One round of taking a slot, under the lock. → `{ taken: true }` with the entry written, or `{ taken: false, wait }` with the line
// the waiter prints on its first round (having written `trainWaiting` for a train's suite that has to wait, or `suiteWaiting` for a
// change's suite that waits for gates). A whole suite first removes the gates of `callers`, the pids it runs under.
export function tryTakeSlot({ owner, kind, clone, pid, gates, callers = [], env = process.env, alive = pidAlive, now = new Date() }) {
  return underLock(env, () => {
    let ledger = readSlots({ env, alive, now });
    if (kind === 'suite' && ledger.gates.some((g) => callers.includes(g.pid))) {
      ledger = { ...ledger, gates: ledger.gates.filter((g) => !callers.includes(g.pid)) };
      writeLedger(env, ledger);
    }
    const entry = { owner, pid, clone, at: now.toISOString() };
    const waiting = ledger.trainWaiting !== null && ledger.trainWaiting.pid !== pid;
    const trainRuns = ledger.suite?.owner === '@train' && ledger.suite.pid !== pid;
    const trainLine = "devkit-test: waiting for the train's suite";
    const suiteLine = (holder) => `devkit-test: waiting for a whole-suite slot (${holder})`;
    const suiteAhead = ledger.suiteWaiting !== null && ledger.suiteWaiting.pid !== pid ? ledger.suiteWaiting : null;
    if (kind === 'gate') {
      if (waiting || trainRuns) return { taken: false, wait: trainLine };
      if (ledger.suite !== null && ledger.suite.pid !== pid) return { taken: false, wait: suiteLine(ledger.suite.owner) };
      if (suiteAhead) return { taken: false, wait: suiteLine(suiteAhead.owner) };
      if (ledger.gates.length >= gates) return { taken: false, wait: `devkit-test: waiting for a gate slot (${ledger.gates.length} of ${gates} in flight)` };
      writeLedger(env, { ...ledger, gates: [...ledger.gates, entry] });
      return { taken: true };
    }
    if (owner === '@train') {
      const mine = { pid, clone, at: entry.at };
      if (ledger.suite === null && !waiting && ledger.gates.length === 0) {
        writeLedger(env, { ...ledger, suite: entry, trainWaiting: null });
        return { taken: true };
      }
      if (!waiting) writeLedger(env, { ...ledger, trainWaiting: mine });
      if (ledger.suite !== null) return { taken: false, wait: suiteLine(ledger.suite.owner) };
      if (waiting) return { taken: false, wait: suiteLine('@train') };
      return { taken: false, wait: `devkit-test: the train waits for ${ledger.gates.length} test runs to end` };
    }
    if (ledger.suite !== null) return { taken: false, wait: ledger.suite.owner === '@train' ? trainLine : suiteLine(ledger.suite.owner) };
    if (waiting) return { taken: false, wait: trainLine };
    if (suiteAhead) return { taken: false, wait: suiteLine(suiteAhead.owner) };
    const running = ledger.gates.filter((g) => g.pid !== pid);
    if (running.length > 0) {
      writeLedger(env, { ...ledger, suiteWaiting: entry });
      return { taken: false, wait: `devkit-test: the whole suite waits for ${running.length} test runs to end (${running.map((g) => g.owner).join(', ')})` };
    }
    writeLedger(env, { ...ledger, suite: entry, suiteWaiting: null });
    return { taken: true };
  });
}

// Removes that pid's `suite`, gate, `trainWaiting` and `suiteWaiting` entries and no other; a missing ledger is no error and stays missing.
export function releaseSlots({ pid, env = process.env }) {
  underLock(env, () => {
    if (!existsSync(slotsPaths(env).ledger)) return;
    const ledger = rawLedger(env);
    writeLedger(env, {
      ...ledger,
      suite: ledger.suite?.pid === pid ? null : ledger.suite,
      trainWaiting: ledger.trainWaiting?.pid === pid ? null : ledger.trainWaiting,
      suiteWaiting: ledger.suiteWaiting?.pid === pid ? null : ledger.suiteWaiting,
      gates: ledger.gates.filter((g) => g.pid !== pid),
    });
  });
}

// Tries until the slot is taken, sleeping `stepMs` between rounds and logging the first wait line only.
export async function waitForSlot({ owner, kind, clone, pid, gates, callers, env = process.env, alive = pidAlive, sleep = delay, log = (line) => process.stderr.write(`${line}\n`), stepMs = SLOT_STEP_MS }) {
  for (let round = 0; ; round++) {
    const result = tryTakeSlot({ owner, kind, clone, pid, gates, callers, env, alive });
    if (result.taken) return;
    if (round === 0) log(result.wait);
    await sleep(stepMs);
  }
}

// One run's hold on a slot of `kind`, for the process `pid`. `take` returns once the run may start its tests: at once under a slot of a
// process above it, else when its own slot is taken, waiting as `waitForSlot` does; `who()` → `{ owner, clone }` is read only when the run
// asks for its own. `give` removes what the run recorded, once, and only when it asked; it may be called while `take` waits (a signal).
export function slotHold({ kind, pid, env = process.env }) {
  let asked = false;
  return {
    async take({ who, gates, sleep }) {
      const plan = callerPlan({ ledger: readSlots({ env }), ancestors: ancestorPids({ pid }), kind });
      if (plan.under !== null) return;
      const { owner, clone } = who();
      asked = true;
      await waitForSlot({ owner, kind, clone, pid, gates, callers: plan.drop, env, sleep });
    },
    give() {
      if (!asked) return;
      asked = false;
      releaseSlots({ pid, env });
    },
  };
}
