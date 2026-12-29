// The run file's shape and its reading (design remote-worker D-9): one run's bookkeeping, kept in the repository's common
// git directory. Moved here from `change-loop.mjs`, where they now also carry `placed`, so that `change-loop.mjs` (the place of a change) and `roadmap-loop.mjs` (the run) read it alike;
// `roadmap-loop.mjs` re-exports `readRun` and `runFilePath`.

import { readFileSync, readdirSync, existsSync, statSync, mkdirSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { loadavg, cpus } from 'node:os';
import { isChangeId, isRoadmapName, isRoundLabel, listRoadmaps, roadmapOfId, mainCheckout, commonDirOf, localRunFilePath, localRunFiles, CLAIM_STALE_MS, claimStaleMs, execGit } from './guard.mjs';
import { LoopUsageError, withLockFile, MACHINE_NAME, thisMachine } from './change-loop.mjs'; // used only when a function runs, so the import cycle is harmless
import { readSlots } from './test-slots.mjs'; // the machine's test ledger, read-only

// The common git directory, the run files and `conductedOf`-style reads of the clone live in guard.mjs (they read files only); this module re-exports them.
export { commonDirOf, localRunFilePath, localRunFiles, CLAIM_STALE_MS, claimStaleMs };

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// One run's bookkeeping and nothing the files, the repository or GitHub can say.
export const emptyRun = () => ({
  version: 1, session: null, places: 1, stopping: false, asking: null, inflight: {}, declared: {}, announced: {}, starting: [],
  held: false, holding: null, placed: {}, updatedAt: null,
  occupied: {}, queued: {}, anyway: [], waits: {},
  // The conductor's fields (helper-conductor D-2): the task an earlier version left, the end, the queue, the claims, the holds, the owner's lines and the train.
  task: null, ended: null, queue: [], claims: {}, holds: {}, ownerWaits: {}, train: null,
  // The item sessions of a roadmap run (roadmap-run-preopens-sessions D-1): the session each item waits in, the orders given, the wake-ups sent and `titles`, the last title given to each item's session.
  items: {}, orders: {}, wakes: {}, titles: {},
  // The machine's test caps the run recorded (D-25), and the pull request heads whose live documents' tests passed (D-25).
  capacity: null, liveChecked: {},
});

// A claim is live while its heartbeat is younger than `CLAIM_STALE_MS` (D-2), which moved into guard.mjs (D-38 (b): the guard reads a claim too) and is exported again here.

// The run a write or a read on another machine's behalf starts from (item-sessions-other-machines D-13): the file as it is while it has not ended, else the empty run, keeping only what is not
// that run's: the train's record, `liveChecked`, `capacity`, `placed`, `waits`, `inflight`, a `task` an earlier version left and each live claim.
export function afterEnd(run, at = Date.now()) {
  if (run.ended === null) return run;
  const { train, liveChecked, capacity, placed, waits, inflight, task } = run;
  const claims = Object.fromEntries(Object.entries(run.claims).filter(([, claim]) => liveClaim(claim, at)));
  return { ...emptyRun(), train, liveChecked, capacity, placed, waits, inflight, task, claims };
}

// A train claim is idle, and no longer holds the train, when its heartbeat is older than this and no departure is at work (helper-conductor D-38 (a)3); `DEVKIT_TRAIN_IDLE_MS`,
// a whole number of milliseconds from 1000 up, replaces it, as `DEVKIT_CLAIM_STALE_MS` does the claim's two hours. A change's claim keeps D-2's two hours.
export const TRAIN_IDLE_MS = 15 * 60 * 1000;
export function trainIdleMs(env = process.env) {
  const text = env.DEVKIT_TRAIN_IDLE_MS;
  return typeof text === 'string' && /^\d+$/.test(text) && Number(text) >= 1000 ? Number(text) : TRAIN_IDLE_MS;
}
// The age after which the departure's lock is no work any more: `LOCK_STALE_MS` of train-loop.mjs, which this hook reads no module of (a test holds the two equal).
export const TRAIN_LOCK_STALE_MS = 6 * 60 * 60 * 1000;

// A wake-up recorded for a state is given again, by the run session's next `conduct`, once its record is this old or its time does not parse: it may have been recorded
// and never sent. Nothing runs on a timer.
export const WAKE_REDO_MS = 30 * 60 * 1000;
// True when a record written at `recordedAt` may be written again at `at`: its time does not parse, or it is `WAKE_REDO_MS` old or more.
function pastRedo(recordedAt, at) {
  const then = Date.parse(recordedAt ?? '');
  return !Number.isFinite(then) || at - then >= WAKE_REDO_MS;
}

export const DEFAULT_LIMIT = 80;
export const DEFAULT_GATES = 2;
export const DEFAULT_CONCURRENCY = 4;

const wholeIn = (value, min, max, fallback) => {
  const text = String(value ?? '').trim();
  if (!/^\d+$/.test(text)) return fallback;
  const n = Number(text);
  return n >= min && n <= max ? n : fallback;
};

// The test caps of the conducted run (D-25), read as `limitOf` reads its setting: a whole number in range, else the default, with no word to the owner (an unfilled
// `${user_config…}` included). `gates` are the selective runs at once (1 to 16), `concurrency` the files at once of each run (1 to 64).
export const gatesOf = (value) => wholeIn(value, 1, 16, DEFAULT_GATES);
export const concurrencyOf = (value) => wholeIn(value, 1, 64, DEFAULT_CONCURRENCY);

// The caps to apply: the run's `capacity`, or the defaults when it records none.
export const capacityOf = (run) => run.capacity ?? { suites: 1, gates: DEFAULT_GATES, concurrency: DEFAULT_CONCURRENCY, at: null };

// The limit of the load, in percent: a whole number from 1 to 1000; anything else (a `%`, a zero, a placeholder that was never substituted) is 80.
export function limitOf(value) {
  const text = String(value ?? '').trim();
  if (!/^\d+$/.test(text)) return DEFAULT_LIMIT;
  const n = Number(text);
  return n >= 1 && n <= 1000 ? n : DEFAULT_LIMIT;
}

// `<common git directory>/devkit/roadmap-run.json` for the default roadmap and `roadmap-run-<name>.json` for a named one: every checkout of the clone and every session see the same file, and no commit holds it.
export function runFilePath(cwd, roadmap = 'default') {
  let common;
  try {
    common = execGit(['-C', cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { throw new LoopUsageError(`${cwd} is not inside a git repository`); }
  return join(common, 'devkit', roadmap === 'default' ? 'roadmap-run.json' : `roadmap-run-${roadmap}.json`);
}

// The lock of a run file: its name with `.json` replaced by `.lock`.
export const runLockPath = (file) => `${file.slice(0, -'.json'.length)}.lock`;

// [{ name, file }]: the default run (always, existing or not) and every existing run file of a valid roadmap name, in name order.
export function runFiles(cwd) {
  const listed = [{ name: 'default', file: runFilePath(cwd) }];
  let names = [];
  try { names = readdirSync(dirname(listed[0].file)); } catch { /* no folder: only the default run */ }
  const named = names.map((n) => /^roadmap-run-(.+)\.json$/.exec(n)?.[1]).filter((n) => n !== undefined && isRoadmapName(n)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return [...listed, ...named.map((name) => ({ name, file: runFilePath(cwd, name) }))];
}

const RECORD_FIELDS = ['occupied', 'queued', 'inflight', 'declared', 'placed', 'waits', 'claims', 'holds', 'ownerWaits'];
const records = (run, id) => run.starting.includes(id) || run.queue.includes(id) || RECORD_FIELDS.some((field) => Object.hasOwn(run[field], id));

// The run files of `runFiles(cwd)`, each read once: [{ name, file, run }]. A call that looks up several changes reads them here (roadmap-named-nits).
export const runIndexOf = (cwd) => runFiles(cwd).map(({ name, file }) => ({ name, file, run: readRun(file) }));

// The run file of change `id`: the first run file, the default first, whose record names it; else the file of the run of the roadmap that holds its line; else the default's.
// With `index` (runIndexOf's list) the records are read from it and no run file is read.
export function runFileOfChange(cwd, id, index = null) {
  const recorded = index !== null ? index.find(({ run }) => records(run, id)) : runFiles(cwd).find(({ file }) => records(readRun(file), id));
  if (recorded) return recorded.file;
  const main = mainCheckout(cwd);
  const roadmap = main === null ? null : roadmapOfId(listRoadmaps(main).roadmaps, id);
  return runFilePath(cwd, roadmap ?? 'default');
}

// The file as it is; a missing or broken one is an empty run with one place, and a field of the wrong type is dropped.
export function readRun(file) {
  let parsed;
  try { parsed = JSON.parse(readFileSync(file, 'utf8')); } catch { return emptyRun(); }
  if (!isObject(parsed)) return emptyRun();
  const run = emptyRun();
  if (Number.isInteger(parsed.places) && parsed.places >= 1) run.places = parsed.places;
  if (typeof parsed.session === 'string') run.session = parsed.session;
  if (typeof parsed.asking === 'string') run.asking = parsed.asking;
  if (typeof parsed.updatedAt === 'string') run.updatedAt = parsed.updatedAt;
  for (const key of ['stopping', 'held']) if (typeof parsed[key] === 'boolean') run[key] = parsed[key];
  // The changes the run opened for another machine (remote-worker D-8): { <change id>: { machine, at } }; anything else is dropped.
  if (isObject(parsed.placed)) {
    for (const [id, entry] of Object.entries(parsed.placed)) {
      if (isChangeId(id) && isObject(entry) && typeof entry.machine === 'string') run.placed[id] = { machine: entry.machine, at: typeof entry.at === 'string' ? entry.at : null };
    }
  }
  readUpfront(parsed, run);
  readConductor(parsed, run);
  // The watch of the load: { pid, at } (D-7); the boolean of 0.18.0, or anything else, is no watch.
  if (isObject(parsed.holding) && Number.isInteger(parsed.holding.pid) && parsed.holding.pid > 0) {
    run.holding = { pid: parsed.holding.pid, at: typeof parsed.holding.at === 'string' ? parsed.holding.at : null };
  }
  for (const key of ['inflight', 'declared', 'announced']) if (isObject(parsed[key])) run[key] = parsed[key];
  if (Array.isArray(parsed.starting)) run.starting = parsed.starting.filter((id) => typeof id === 'string');
  return run;
}

// The fields of a run's places (D-1, D-9, ADR 0021 decision 6), each dropped when it has the wrong type:
// occupied { <id>: { at } } the places held (`placed` is the changes opened for another machine, above), queued { <id>: { at, why } }, anyway [<id>] and
// waits { <id>: [{ pid, kind, at, session }] } with the kinds `github` and `watch`. An entry that is not whole is dropped.
function readUpfront(parsed, run) {
  const at = (v) => (typeof v === 'string' ? v : null);
  const entries = (value) => (isObject(value) ? Object.entries(value).filter(([id, e]) => isChangeId(id) && isObject(e)) : []);
  for (const [id, e] of entries(parsed.occupied)) run.occupied[id] = { at: at(e.at) };
  for (const [id, e] of entries(parsed.queued)) if (e.why === 'place' || e.why === 'load') run.queued[id] = { at: at(e.at), why: e.why };
  if (Array.isArray(parsed.anyway)) run.anyway = parsed.anyway.filter(isChangeId);
  if (isObject(parsed.waits)) {
    for (const [id, list] of Object.entries(parsed.waits)) {
      if (!isChangeId(id) || !Array.isArray(list)) continue;
      const kept = list.filter((w) => isObject(w) && Number.isInteger(w.pid) && w.pid > 0 && (w.kind === 'github' || w.kind === 'watch'))
        .map((w) => ({ pid: w.pid, kind: w.kind, at: at(w.at), session: at(w.session) }));
      if (kept.length) run.waits[id] = kept;
    }
  }
}

// ---------------------------------------------------------------- the conductor's fields (helper-conductor D-2)

export const HOLD_KINDS = ['github', 'place', 'load', 'after', 'owner', 'blocked', 'delegated', 'archived', 'boarded', 'escalated', 'skipped'];

const stringOrNull = (v) => (typeof v === 'string' ? v : null);

function claimOf(v) {
  if (!isObject(v) || typeof v.session !== 'string') return null;
  const h = v.held;
  const held = isObject(h) && typeof h.kind === 'string' && typeof h.since === 'string' && (h.after === null || typeof h.after === 'string') ? { kind: h.kind, since: h.since, after: h.after } : null;
  return { session: v.session, at: stringOrNull(v.at), heartbeat: stringOrNull(v.heartbeat), ...(held ? { held } : {}) };
}

// An overlap entry (overlap-mediator H-6) is kept only when its members are two or more distinct change ids, sorted, joined by `+` into its key; its fingerprints are 16 hexadecimal characters, one per member; its map is a text of at most 4000 characters.
const OVERLAP_MAP_MAX = 4000;
function overlapEntryOf(key, value) {
  if (!isObject(value) || !Array.isArray(value.members) || value.members.length < 2 || !value.members.every(isChangeId)) return null;
  const members = value.members;
  if (new Set(members).size !== members.length || members.join('+') !== key || [...members].sort().join('+') !== key) return null;
  const prints = value.fingerprints;
  if (!isObject(prints) || Object.keys(prints).length !== members.length || !members.every((m) => typeof prints[m] === 'string' && /^[0-9a-f]{16}$/.test(prints[m]))) return null;
  if (typeof value.map !== 'string' || value.map.length > OVERLAP_MAP_MAX) return null;
  if (value.at !== null && typeof value.at !== 'string') return null;
  return { members: [...members], fingerprints: Object.fromEntries(members.map((m) => [m, prints[m]])), map: value.map, at: value.at };
}

// The overlaps file (overlap-mediator H-6), in the run file's folder and no run's bookkeeping: `roadmap-run.json` gives `roadmap-overlaps.json` and `roadmap-run-<name>.json` gives `roadmap-overlaps-<name>.json`.
// The name has no `roadmap-run-` prefix, so `runFiles` and `localRunFiles` never list it as a run.
export function overlapFilePath(runFile) {
  const base = basename(runFile);
  if (!base.startsWith('roadmap-run')) throw new Error(`${base} is not a run file name: it does not start with roadmap-run`);
  return join(dirname(runFile), base.replace(/^roadmap-run/, 'roadmap-overlaps'));
}

// { <key>: entry }: each entry of the file's `overlaps` object that is whole; none when the file is missing, broken or of another shape.
export function readOverlaps(file) {
  let parsed;
  try { parsed = JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; }
  if (!isObject(parsed) || !isObject(parsed.overlaps)) return {};
  const kept = {};
  for (const [key, v] of Object.entries(parsed.overlaps)) { const entry = overlapEntryOf(key, v); if (entry) kept[key] = entry; }
  return kept;
}

// Read, change and write the overlaps file under its own lock, as `updateRun` does the run file's (the one lock mechanism, `withLockFile`): `change` receives the map and may return a new one; the map written is returned.
// `times` is the lock's timings, `{ stepMs, waitMs, staleMs }`, which the caller passes (`LOCK` of roadmap-loop.mjs).
export function updateOverlaps(file, change, { times, sleep } = {}) {
  mkdirSync(dirname(file), { recursive: true });
  return withLockFile({
    ...times, lock: runLockPath(file), sleep,
    timeout: () => new LoopUsageError('the overlaps file is locked by another call'),
  }, () => {
    const map = readOverlaps(file);
    const next = change(map) ?? map;
    const temporary = `${file}.${process.pid}.tmp`;
    try {
      writeFileSync(temporary, `${JSON.stringify({ version: 1, overlaps: next, updatedAt: new Date().toISOString() }, null, 2)}\n`);
      renameSync(temporary, file);
    } catch (e) {
      rmSync(temporary, { force: true }); // the map is written whole or not at all
      throw e;
    }
    return next;
  });
}

// task { id, cron, at } (what an earlier version left), ended { why, at, task: null } (a session on the plugin before this one reads an end only with its `task`), queue [id], claims { <id>: { session, at, heartbeat } }, holds { <id>: { kind, at, recheckAt, params } },
// ownerWaits { <id> | '@train': the owner's line }, train { claim, hold }: an entry is kept only when it is whole and of the right type.
// Two keys are optional: a claim's `held { kind, since, after }`, the mark of the hold it was taken from, and a hold's `since`, the time it began.
function readConductor(parsed, run) {
  if (isObject(parsed.task) && typeof parsed.task.id === 'string') run.task = { id: parsed.task.id, cron: stringOrNull(parsed.task.cron), at: stringOrNull(parsed.task.at) };
  const e = parsed.ended;
  if (isObject(e) && (e.why === 'done' || e.why === 'stopped') && typeof e.at === 'string') run.ended = { why: e.why, at: e.at, task: null };
  if (Array.isArray(parsed.queue)) run.queue = parsed.queue.filter((id) => typeof id === 'string');
  if (isObject(parsed.claims)) for (const [id, v] of Object.entries(parsed.claims)) { const c = claimOf(v); if (isChangeId(id) && c) run.claims[id] = c; }
  if (isObject(parsed.holds)) {
    for (const [id, v] of Object.entries(parsed.holds)) {
      if (isChangeId(id) && isObject(v) && HOLD_KINDS.includes(v.kind)) run.holds[id] = { kind: v.kind, at: stringOrNull(v.at), recheckAt: stringOrNull(v.recheckAt), params: isObject(v.params) ? v.params : {}, ...(typeof v.since === 'string' ? { since: v.since } : {}) };
    }
  }
  if (isObject(parsed.ownerWaits)) {
    for (const [id, v] of Object.entries(parsed.ownerWaits)) if ((isChangeId(id) || id === '@train') && isObject(v) && typeof v.gate === 'string') run.ownerWaits[id] = v;
  }
  if (isObject(parsed.train)) {
    const h = parsed.train.hold;
    const hold = isObject(h) && (h.kind === 'github' || h.kind === 'owner') ? { kind: h.kind, at: stringOrNull(h.at), recheckAt: stringOrNull(h.recheckAt) } : null;
    run.train = { claim: claimOf(parsed.train.claim), hold };
  }
  readSessions(parsed, run);
  const c = parsed.capacity;
  if (isObject(c) && c.suites === 1 && Number.isInteger(c.gates) && c.gates >= 1 && c.gates <= 16 && Number.isInteger(c.concurrency) && c.concurrency >= 1 && c.concurrency <= 64) {
    run.capacity = { suites: 1, gates: c.gates, concurrency: c.concurrency, at: stringOrNull(c.at) };
  }
  if (isObject(parsed.liveChecked)) {
    for (const [id, v] of Object.entries(parsed.liveChecked)) if (isChangeId(id) && isObject(v) && typeof v.head === 'string' && /^[0-9a-f]{40}$/.test(v.head)) run.liveChecked[id] = { head: v.head, at: stringOrNull(v.at) };
  }
}

// The one check of a machine entry `{ host, folder, places }`: the first field that is not whole (`host`, `folder`, `places`), or null.
// The `machines` setting (`roadmap-loop.mjs#parseMachines`) and the run file's `items.<id>.remote` record read the same rule.
export function machineEntryProblem(entry) {
  if (!isObject(entry) || typeof entry.host !== 'string' || !MACHINE_NAME.test(entry.host)) return 'host';
  if (typeof entry.folder !== 'string' || !entry.folder.startsWith('/')) return 'folder';
  if (!Number.isInteger(entry.places) || entry.places < 1 || entry.places > 99) return 'places';
  return null;
}

// The machine an item's session lives on: the host its run file record names, else this machine.
export const itemMachineOf = (run, id) => run.items[id]?.remote?.host ?? thisMachine();

// items { <id>: { session, marker, at, refused, lost } }, orders { <id>: { at, session, claimedAt, resend?, unconfirmed? } } (`resend`, only `true`: the order is written again on its machine; `unconfirmed`, only a time: the write on its machine whose answer is awaited), wakes { <id>: { at, key } }, titles { <id>: { session, title, at } }: an entry is kept only when whole.
// An item also keeps `round`, the round of the round run that kept it, when it is a round label; any other value is dropped and the item kept.
// An item also keeps `remote`, `{ host, folder, places }`, the machine of an item whose session lives there, when it is whole by `machineEntryProblem`; an item whose `remote` is there and not whole is dropped.
const isNullOrString = (v) => v === null || typeof v === 'string';
function readSessions(parsed, run) {
  const entries = (value) => (isObject(value) ? Object.entries(value).filter(([id, e]) => isChangeId(id) && isObject(e)) : []);
  for (const [id, e] of entries(parsed.items)) {
    const remote = Object.hasOwn(e, 'remote');
    if (remote && machineEntryProblem(e.remote) !== null) continue;
    if (isNullOrString(e.session) && typeof e.marker === 'string' && /^[0-9a-f]{16}$/.test(e.marker) && typeof e.at === 'string' && isNullOrString(e.refused) && isNullOrString(e.lost)) {
      run.items[id] = { session: e.session, marker: e.marker, at: e.at, refused: e.refused, lost: e.lost, ...(isRoundLabel(e.round) ? { round: e.round } : {}), ...(remote ? { remote: { host: e.remote.host, folder: e.remote.folder, places: e.remote.places } } : {}) };
    }
  }
  for (const [id, e] of entries(parsed.orders)) if (typeof e.at === 'string' && typeof e.session === 'string' && isNullOrString(e.claimedAt)) run.orders[id] = { at: e.at, session: e.session, claimedAt: e.claimedAt, ...(e.resend === true ? { resend: true } : {}), ...(Number.isFinite(Date.parse(e.unconfirmed)) ? { unconfirmed: e.unconfirmed } : {}) };
  for (const [id, e] of entries(parsed.wakes)) if (typeof e.at === 'string' && typeof e.key === 'string') run.wakes[id] = { at: e.at, key: e.key };
  for (const [id, e] of entries(parsed.titles)) if (typeof e.session === 'string' && typeof e.title === 'string' && typeof e.at === 'string') run.titles[id] = { session: e.session, title: e.title, at: e.at };
}

// Records in `run` the title given to the session of item `id` (session-titles-show-stage D-6): false, nothing written, when there is none to give or that session already holds it.
export function giveTitle(run, id, session, title, now) {
  const last = run.titles[id];
  if (typeof session !== 'string' || typeof title !== 'string' || (last?.session === session && last.title === title)) return false;
  run.titles[id] = { session, title, at: now };
  return true;
}

// The idle item sessions whose recorded title moved: a live session with no live claim, whose record names it and differs from `titleOf(id)`.
export function renamesDue(run, titleOf, now = Date.now()) {
  const due = [];
  for (const id of Object.keys(run.items)) {
    const record = run.titles[id];
    const session = sessionOfItem(run, id);
    if (session === null || record?.session !== session || liveClaim(run.claims[id], now)) continue;
    const title = titleOf(id);
    if (typeof title === 'string' && title !== record.title) due.push({ id, to: session, title });
  }
  return due;
}

// The one predicate for "a conducted run" (D-1): it holds items and has not ended.
// The board and `runFactsOf` also hand it facts that name only some of the run's fields, so a missing field reads as the empty one.
export const isConducted = (run) => (Object.keys(run.items ?? {}).length > 0 && (run.ended ?? null) === null);

// ---------------------------------------------------------------- the facts (D-3), read from files only

const foldersIn = (dir) => { try { return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { return []; } };

// The checkouts of the clone: the main checkout and each linked worktree whose folder still exists (the same list as `git worktree list --porcelain` minus the
// prunable and the bare ones), read from the common directory.
function checkoutsOf(root, common) {
  const main = basename(common) === '.git' ? dirname(common) : root;
  const found = [main];
  for (const name of foldersIn(join(common, 'worktrees'))) {
    try {
      const folder = dirname(readFileSync(join(common, 'worktrees', name, 'gitdir'), 'utf8').trim());
      if (existsSync(folder) && !found.includes(folder)) found.push(folder);
    } catch { /* a worktree record with no gitdir file is no checkout */ }
  }
  return { main, checkouts: found };
}

// An escalated item (D-23) is answered when its request's answer file exists and `requirements.md` holds a `## Reopened` item naming it.
function escalationAnswered(folders, request) {
  if (typeof request !== 'string' || !/^[\w.-]+$/.test(request)) return false;
  const answer = `requests/${request}.answer.md`;
  return folders.some((folder) => {
    if (!existsSync(join(folder, answer))) return false;
    let section = false;
    let text;
    try { text = readFileSync(join(folder, 'requirements.md'), 'utf8'); } catch { return false; }
    for (const line of text.split(/\r?\n/)) {
      if (/^#{1,6}\s/.test(line)) section = /^##\s+Reopened\s*$/.test(line);
      else if (section && /^\s*-\s/.test(line) && line.includes(answer)) return true;
    }
    return false;
  });
}

// What D-3's rules need from the files, with `node:fs` only and no process: `{ archived, open, load, limit, heldPlaces, escalationsAnswered, train, trainOwnerWait,
// boarded }`. `train` and `trainOwnerWait` are the default run file's (the train is the clone's); `boarded` is whether any run file of the clone that is conducted
// holds a `boarded` hold; `escalationsAnswered` holds the ids of the escalated holds of `run` that are answered (D-23).
export function localFacts(root, run, env = process.env) {
  const common = commonDirOf(root);
  const { main, checkouts } = common === null ? { main: root, checkouts: [root] } : checkoutsOf(root, common);
  const archived = new Set();
  for (const name of foldersIn(join(main, 'openspec', 'changes', 'archive'))) {
    const id = name.match(/^\d{4}-\d{2}-\d{2}-(.+)$/)?.[1];
    if (id && isChangeId(id)) archived.add(id);
  }
  const open = new Set();
  const folderOf = new Map();
  for (const checkout of checkouts) {
    for (const id of foldersIn(join(checkout, 'openspec', 'changes'))) {
      if (id === 'archive' || !isChangeId(id)) continue;
      open.add(id);
      folderOf.set(id, [...(folderOf.get(id) ?? []), join(checkout, 'openspec', 'changes', id)]);
    }
  }
  const cores = cpus().length;
  const load = cores > 0 ? (loadavg()[0] / cores) * 100 : 0;
  const heldPlaces = Object.keys(run.occupied ?? {}).filter((id) => open.has(id)).length;
  const escalationsAnswered = new Set();
  for (const [id, hold] of Object.entries(run.holds ?? {})) {
    if (hold.kind === 'escalated' && escalationAnswered(folderOf.get(id) ?? [], hold.params?.request)) escalationsAnswered.add(id);
  }
  const listed = localRunFiles(root);
  const standing = listed.length === 0 ? emptyRun() : readRun(listed[0].file);
  const boarded = listed.some(({ file }) => { const r = readRun(file); return isConducted(r) && Object.values(r.holds).some((h) => h.kind === 'boarded'); });
  return { archived, open, load, limit: limitOf(env.CLAUDE_PLUGIN_OPTION_LOAD_LIMIT), heldPlaces, escalationsAnswered, train: standing.train, trainOwnerWait: '@train' in standing.ownerWaits, boarded, trainAtWork: trainAtWorkOf(root, env) };
}

// Whether a departure is at work (D-38 (a)3), from files only: its lock under the common git directory younger than the lock's six hours, or a live whole suite of owner `@train`
// or a live `trainWaiting` in the machine's test ledger.
export function trainAtWorkOf(root, env = process.env, now = Date.now()) {
  const common = commonDirOf(root);
  if (common !== null) {
    try { if (now - statSync(join(common, 'devkit', 'train.lock')).mtimeMs < TRAIN_LOCK_STALE_MS) return true; } catch { /* no lock */ }
  }
  try {
    const ledger = readSlots({ env });
    return ledger.suite?.owner === '@train' || ledger.trainWaiting !== null;
  } catch { return false; }
}

// `run.occupied` pruned to the open ids, as the place rule needs it before `placeDecision` (D-3): an entry of a change no longer open holds no place.
export function pruneOccupied(run, open) {
  const ids = open instanceof Set ? open : new Set(open);
  for (const id of Object.keys(run.occupied)) if (!ids.has(id)) delete run.occupied[id];
  return run;
}

// ---------------------------------------------------------------- what is ready (D-3)

const timeOf = (now) => (now instanceof Date ? now.getTime() : Number(now));

export function liveClaim(claim, now = Date.now()) {
  if (!claim) return false;
  const beat = Date.parse(claim.heartbeat ?? '');
  return Number.isFinite(beat) && timeOf(now) - beat < claimStaleMs();
}

// Whether a train claim still holds the train (D-38 (a)3): it is live (D-2's two hours) and either its heartbeat is younger than the idle bound or a departure is at work
// (`facts.trainAtWork`). A claim whose session ended with no departure at work is idle after fifteen minutes and is claimed again by the next call of the run's session.
export function trainClaimBusy(train, facts = {}, now = Date.now(), env = process.env) {
  const claim = train?.claim;
  if (!liveClaim(claim, now)) return false;
  return facts.trainAtWork === true || timeOf(now) - Date.parse(claim.heartbeat) < trainIdleMs(env);
}

// The check a hold's `recheckAt` makes: due at or before now, and a time that does not parse is due (the run decides).
function due(recheckAt, now) {
  const at = Date.parse(recheckAt ?? '');
  return !Number.isFinite(at) || at <= now;
}

export function holdReady(id, hold, run, facts, now) {
  switch (hold.kind) {
    case 'delegated': return true;
    case 'github': case 'after': return due(hold.recheckAt, now);
    case 'place': return facts.heldPlaces < run.places;
    case 'load': return facts.load < facts.limit || run.anyway.includes(id);
    case 'owner': return !(id in run.ownerWaits);
    case 'escalated': return facts.escalationsAnswered?.has(id) === true;
    default: return false; // blocked, boarded, archived, skipped
  }
}

// Rule 4a: a boarded change of any run, no live train claim, and the train's hold null, or `github` and due, or `owner` with its line gone.
export function trainReady(facts, now) {
  if (!facts.boarded) return false;
  const train = facts.train ?? { claim: null, hold: null };
  if (trainClaimBusy(train, facts, now)) return false;
  const hold = train.hold;
  if (hold === null) return true;
  if (hold.kind === 'github') return due(hold.recheckAt, now);
  return hold.kind === 'owner' && facts.trainOwnerWait !== true;
}

// ---------------------------------------------------------------- the owner's lines and the end of a run (D-6, D-8)

// One line for the owner (D-2): its gate, its questions, the request that holds them, the summary of an approval, when it was written, the sessions that showed it and when it was pushed.
export const ownerLine = (gate, now, { questions = [], request = null, summary = null } = {}) => ({ gate, questions, request, summary, at: now, shown: [], pushedAt: null });

// The end of a run (D-6 rule 3), in the run the caller holds under its lock: `ended` and `stopping` cleared. A run that is not conducted is left as it is.
export function endRun(run, why, now) {
  if (!isConducted(run)) return;
  run.ended = { why, at: now, task: null };
  run.stopping = false;
}

// ---------------------------------------------------------------- the orders and the wake-ups of an items run (D-8, D-9)

const queueIds = (run) => run.queue.filter(isChangeId);
export const sessionOfItem = (run, id) => { const item = run.items[id]; return item && typeof item.session === 'string' && item.lost === null ? item.session : null; };

// The timings of the run file's lock. The wait is at most half the `agent` hook's timeout in hooks.json (10 s), so a hand-off answers before the host gives up (D-8).
export const RUN_LOCK = { stepMs: 100, waitMs: 3_000, staleMs: 60_000 };

// Read, change and write the run file under its lock (created with `wx`, retried, taken over when old), through a temporary file and a rename. `change` receives the run
// and may return a new one; the run written is returned. `times` is the lock's timings and `timeout` makes the caller's error for a lock that stays held.
export function writeRun(file, change, { times, sleep, timeout } = {}) {
  mkdirSync(dirname(file), { recursive: true });
  return withLockFile({ ...times, lock: runLockPath(file), sleep, timeout }, () => {
    const run = readRun(file);
    const next = change(run) ?? run;
    next.updatedAt = new Date().toISOString();
    const temporary = `${file}.${process.pid}.tmp`;
    try {
      writeFileSync(temporary, `${JSON.stringify(next, null, 2)}\n`);
      renameSync(temporary, file);
    } catch (e) {
      rmSync(temporary, { force: true }); // the bookkeeping is written whole or not at all (D-10)
      throw e;
    }
    return next;
  });
}

// The item's own session for the titles of its drive (session-titles-show-stage D-13, D-15): the live session of an ordered item; a claim with no order gets none.
export const itemSessionOf = (run, id) => (Object.hasOwn(run.orders, id) ? sessionOfItem(run, id) : null);

// An order no session took up yet holds a place until it goes stale or its session claims.
export const orderCounted = (run, id, o, at) => o.claimedAt === null && at - Date.parse(o.at) < claimStaleMs() && !liveClaim(run.claims[id], at);

// The places a run's clone holds at `at`: its live claims and its pending orders (`orderCounted`). An order of a line `readError(id)` says cannot be read takes no place either.
// `skip(id)`, when given, leaves an id's pending order out (the order of an item on another machine takes no place here).
export function placesHeld(run, at, readError, skip) {
  const live = Object.values(run.claims).filter((c) => liveClaim(c, at)).length;
  const pending = Object.entries(run.orders).filter(([id, o]) => orderCounted(run, id, o, at) && readError?.(id) === undefined && skip?.(id) !== true).length;
  return { live, pending };
}

// The facts of one id of an item on another machine (item-sessions-other-machines D-10, D-14): `facts.remote` is a Map id -> `{ host, load, free, claimedAt, wake, marker, live, counted }` of the machine that holds the item,
// or null for a machine that did not answer. Gives `undefined` for a local id (today's rules), null for a silent machine, else those facts.
export const remoteOf = (facts, id) => (facts.remote?.has(id) ? facts.remote.get(id) : undefined);

// How long after its write an order whose answer is awaited may still land on its machine (design D-20, U7): `conduct` waits up to 20 s for it and the loop there is cut at 15 s.
export const IN_FLIGHT_MS = 60_000;
export const orderInFlight = (order, now = Date.now()) => order?.unconfirmed !== undefined && timeOf(now) - Date.parse(order.unconfirmed) < IN_FLIGHT_MS;
// A first order's time is its mark's (U1); a mark later than `at` says the machine already held an order of the item.
export const firstUnconfirmed = (order) => order?.unconfirmed !== undefined && order.unconfirmed === order.at;

// The ids, in queue order, that may be ordered now (D-8). `facts` is `localFacts`' plus `waiting` (ids whose `after:` is not archived) and `trainFirst`.
// An order no session took up, to the item's current session, is given again once past the redo bound; its own entry takes no place from it.
// `facts.readError(id)`, when given, is a string for a line that cannot be read; it is called for a pending order and, last, for a candidate,
// and such an id is left out and takes no place. An id of `facts.resending` is left out too: its order is written again in the same call.
export function orderReady(run, facts, now = Date.now()) {
  const at = timeOf(now);
  if (facts.trainFirst === true || run.stopping) return [];
  const isRemote = (id) => remoteOf(facts, id) !== undefined;
  const held = placesHeld(run, at, facts.readError, isRemote);
  const { live } = held;
  let { pending } = held;
  const pickedOn = new Map(); // the remote orders already picked in this call, by machine (r3)
  const out = [];
  for (const id of queueIds(run)) {
    if (facts.archived.has(id) || facts.resending?.has(id) || liveClaim(run.claims[id], at)) continue;
    const far = remoteOf(facts, id);
    if (far === null) continue; // r1: the machine did not answer
    const hold = run.holds[id];
    if (hold && !holdReady(id, hold, run, facts, at)) continue;
    const session = sessionOfItem(run, id);
    if (session === null) continue;
    let order = Object.hasOwn(run.orders, id) ? run.orders[id] : null;
    if (far !== undefined && firstUnconfirmed(order) && far.marker !== run.items[id].marker) order = null; // U5: it did not arrive, or that run ended since
    const claimedAt = far === undefined ? order?.claimedAt : far.claimedAt; // r5: the redo reads the claim where the session is
    if (order && !(claimedAt === null && order.session === session && pastRedo(order.at, at))) continue;
    if (facts.waiting?.has(id)) continue;
    if (!((far === undefined ? facts.load : far.load) < facts.limit || run.anyway.includes(id))) continue; // r2
    let own = 0;
    if (far === undefined) {
      own = order && orderCounted(run, id, order, at) ? 1 : 0;
      if (live + pending - own >= run.places) continue;
    } else {
      // Its own share of the places taken there, once (D-14): an old session's claim or order that the write of this order drops, or its own pending order.
      const replaced = typeof far.marker === 'string' && far.marker !== run.items[id].marker && far.counted === true;
      // A marked order the machine counts under the item's marker is its own too, however old the order's time here (D-20: a redo keeps it).
      const unheard = order?.unconfirmed !== undefined && far.counted === true && far.marker === run.items[id].marker;
      own = replaced || (order && claimedAt === null && (unheard || at - Date.parse(order.at) < claimStaleMs())) ? 1 : 0;
      if (far.free + own - (pickedOn.get(far.host) ?? 0) < 1) continue; // r3
    }
    if (facts.readError?.(id) !== undefined) continue;
    out.push(id);
    if (far === undefined) pending += 1 - own; // r4: a remote order adds none here
    else pickedOn.set(far.host, (pickedOn.get(far.host) ?? 0) + 1);
  }
  return out;
}

// The ids that get a wake-up now (D-9): `[{ id, key }]`. A key already recorded is given again when its record is `WAKE_REDO_MS` old or more, or its `at` does not parse.
// `facts.readError(id)`, when given, is a string for a line that cannot be read; it is called only for an id that would be woken, which is then left out.
export function wakeDue(run, facts, now = Date.now()) {
  const at = timeOf(now);
  const out = [];
  for (const id of queueIds(run)) {
    const order = run.orders[id];
    const session = sessionOfItem(run, id);
    const far = remoteOf(facts, id);
    if (!order || session === null || far === null || facts.archived.has(id) || liveClaim(run.claims[id], at)) continue; // w1: the machine did not answer
    const hold = run.holds[id];
    if (hold && !holdReady(id, hold, run, facts, at)) continue;
    // In a run no session typed here (another machine's orders wrote it), start anyway wakes an item the load held before it claimed: that machine's order message is spent.
    const permitted = run.session === null && hold?.kind === 'load' && run.anyway.includes(id);
    if (far === undefined && order.claimedAt === null && order.session === session && !permitted) continue; // the order's own message is that turn's
    const key = far !== undefined ? far.wake : hold ? `${session}|${hold.kind}@${hold.at}` : `${session}|free@${order.claimedAt}`; // w2: a remote id's key is its machine's own
    if (key === null) continue;
    const wake = run.wakes[id];
    if (!(key !== wake?.key || pastRedo(wake?.at, at))) continue;
    if (facts.readError?.(id) !== undefined) continue;
    out.push({ id, key });
  }
  return out;
}
