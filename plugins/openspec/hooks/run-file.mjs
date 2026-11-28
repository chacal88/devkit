// The run file's shape and its reading (design remote-worker D-9): one run's bookkeeping, kept in the repository's common
// git directory. Moved here from `change-loop.mjs`, where they now also carry `placed`, so that `change-loop.mjs` (the place of a change) and `roadmap-loop.mjs` (the run) read it alike;
// `roadmap-loop.mjs` re-exports `readRun` and `runFilePath`.

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { isChangeId, isRoadmapName, listRoadmaps, roadmapOfId, mainCheckout } from './guard.mjs';
import { LoopUsageError, MODEL_VALUES } from './change-loop.mjs'; // used only when a function runs, so the import cycle is harmless

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// One run's bookkeeping and nothing the files, the repository or GitHub can say.
export const emptyRun = () => ({
  version: 1, session: null, places: 1, stopping: false, asking: null, inflight: {}, declared: {}, announced: {}, starting: [],
  held: false, holding: null, changeSessions: false, startedSessions: {}, placed: {}, turn: null, updatedAt: null,
  tickets: {}, occupied: {}, queued: {}, anyway: [], waits: {}, cron: false, check: null,
});

const TICKET_FORM = /^[0-9a-f]{16}$/;

// `<common git directory>/devkit/roadmap-run.json` for the default roadmap and `roadmap-run-<name>.json` for a named one: every checkout of the clone and every session see the same file, and no commit holds it.
export function runFilePath(cwd, roadmap = 'default') {
  let common;
  try {
    common = execFileSync('git', ['-C', cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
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

const RECORD_FIELDS = ['tickets', 'startedSessions', 'occupied', 'queued', 'inflight', 'declared', 'placed', 'waits'];
const records = (run, id) => run.starting.includes(id) || RECORD_FIELDS.some((field) => Object.hasOwn(run[field], id));

// The run file of change `id`: the first run file, the default first, whose record names it; else the file of the run of the roadmap that holds its line; else the default's.
export function runFileOfChange(cwd, id) {
  const recorded = runFiles(cwd).find(({ file }) => records(readRun(file), id));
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
  for (const key of ['stopping', 'held', 'changeSessions']) if (typeof parsed[key] === 'boolean') run[key] = parsed[key];
  if (parsed.turn === 'typed' || parsed.turn === 'event') run.turn = parsed.turn;
  // The change sessions the run started (D-3): { <change id>: { at, model?, refused? } }; a key that is no change id is dropped. The model
  // the session runs on and the switch it refused are kept only when they are models (stage-models D-6); an older entry is { at }.
  if (isObject(parsed.startedSessions)) {
    for (const [id, entry] of Object.entries(parsed.startedSessions)) {
      if (!isChangeId(id) || !isObject(entry)) continue;
      run.startedSessions[id] = { at: typeof entry.at === 'string' ? entry.at : null };
      for (const key of ['model', 'refused']) if (MODEL_VALUES.includes(entry[key])) run.startedSessions[id][key] = entry[key];
    }
  }
  // The changes the run opened for another machine (remote-worker D-8): { <change id>: { machine, at } }; anything else is dropped.
  if (isObject(parsed.placed)) {
    for (const [id, entry] of Object.entries(parsed.placed)) {
      if (isChangeId(id) && isObject(entry) && typeof entry.machine === 'string') run.placed[id] = { machine: entry.machine, at: typeof entry.at === 'string' ? entry.at : null };
    }
  }
  readUpfront(parsed, run);
  // The watch of the load: { pid, at } (D-7); the boolean of 0.18.0, or anything else, is no watch.
  if (isObject(parsed.holding) && Number.isInteger(parsed.holding.pid) && parsed.holding.pid > 0) {
    run.holding = { pid: parsed.holding.pid, at: typeof parsed.holding.at === 'string' ? parsed.holding.at : null };
  }
  for (const key of ['inflight', 'declared', 'announced']) if (isObject(parsed[key])) run[key] = parsed[key];
  if (Array.isArray(parsed.starting)) run.starting = parsed.starting.filter((id) => typeof id === 'string');
  return run;
}

// The fields of a run that opens every change at its start (D-1, D-9, ADR 0021 decision 6), each dropped when it has the wrong type:
// tickets { <id>: { ticket, at, claimedBy } }, occupied { <id>: { at } }, the places held (`placed` is the changes opened for another machine, above), queued { <id>: { at, why } }, anyway [<id>], waits { <id>: [{ pid, kind, at,
// session }] }, cron (whether the host offers a session cron) and check (null, { id, at } or { refused: true, at }). An entry that is not whole is dropped.
function readUpfront(parsed, run) {
  const at = (v) => (typeof v === 'string' ? v : null);
  const entries = (value) => (isObject(value) ? Object.entries(value).filter(([id, e]) => isChangeId(id) && isObject(e)) : []);
  for (const [id, e] of entries(parsed.tickets)) {
    if (typeof e.ticket === 'string' && TICKET_FORM.test(e.ticket) && (e.claimedBy === null || typeof e.claimedBy === 'string')) {
      run.tickets[id] = { ticket: e.ticket, at: at(e.at), claimedBy: e.claimedBy };
    }
  }
  for (const [id, e] of entries(parsed.occupied)) run.occupied[id] = { at: at(e.at) };
  for (const [id, e] of entries(parsed.queued)) if (e.why === 'place' || e.why === 'load') run.queued[id] = { at: at(e.at), why: e.why };
  if (Array.isArray(parsed.anyway)) run.anyway = parsed.anyway.filter(isChangeId);
  if (isObject(parsed.waits)) {
    for (const [id, list] of Object.entries(parsed.waits)) {
      if (!isChangeId(id) || !Array.isArray(list)) continue;
      const kept = list.filter((w) => isObject(w) && Number.isInteger(w.pid) && w.pid > 0 && (w.kind === 'github' || w.kind === 'session'))
        .map((w) => ({ pid: w.pid, kind: w.kind, at: at(w.at), session: at(w.session) }));
      if (kept.length) run.waits[id] = kept;
    }
  }
  if (typeof parsed.cron === 'boolean') run.cron = parsed.cron;
  const c = parsed.check;
  if (isObject(c) && typeof c.id === 'string') run.check = { id: c.id, at: at(c.at) };
  else if (isObject(c) && c.refused === true) run.check = { refused: true, at: at(c.at) };
}
