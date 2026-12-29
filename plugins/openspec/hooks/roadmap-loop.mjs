// roadmap-loop: the decision core and the commands of `/devkit roadmap` and `/devkit status` (design roadmap-coordinator D-3 to D-12).
//
// The pure part: the load limit and its reading, the word of the command, which line of the roadmap is in which class (D-4),
// what a run does next (D-7), the board `/devkit status` prints (D-8) and the draft roadmap (D-9). The facts come in, the
// decision goes out. The rest reads files, the repository and (through gh) GitHub, and writes one bookkeeping file outside
// every working tree, in the repository's common directory (D-5). It calls no AI; its imports are Node built-ins and the
// pack's hook modules.
//
// The conductor's verbs (helper-conductor D-5 to D-25): `tick-recorded`, `helper-next`, `helper-release`, `request`, `answer`, `owner-waits`, `owner-watch`, `answered`, `pushed`,
// `record-delegated`, `siblings`, `overlaps`, `overlap-record`, `train-end`, `precheck`, `skip`, `live-check` and `test-run`; see their functions below.
//
// Subcommands: `run` (the owner's arguments on standard input), `next [--after <id>=<key>]... [--start-anyway]` (the decision of a run that is not conducted), `status`, `draft`,
// `reply <key>`, `wait --change <id> [--interval <s>]`, `hold [--interval <s>]`, `checkout --change <id> --machines <json>` (the worktree of a change placed on another machine, remote-worker D-8),
// `merge-base --change <id>` and `push --change <id> --what grill|plan|open`; each takes `--lang <l>` and `--load-limit <p>`; `run`, `next` and `status`
// also `--machines <json>` (the person's machines, design remote-worker D-4), `run` also `--session <id> [--fresh] [--live <id>]... [--live-unknown]` and `run --recorded` (writes nothing), `started --roadmap <name>` (a JSON array on standard input).
// `run` and `next` print `devkit-roadmap: [<roadmap> ][round <k> ]<places>` (or `stop`) and then the decision as JSON; exit 0, or 3 with `{ version, error, reply }`. A named roadmap's run is named by `run`'s words
// (`[<name>] [round <k>] [<n>|stop]`) and by `--roadmap <name>` (`next`, `hold`) and `--round <k>` (`next`), multi-roadmaps D-4 to D-6. `status` writes nothing; `status --json` is what another machine's probe runs (remote-worker D-6); it prints each change's `state` entry too (change-state-other-machine D-1).
//
// The facts of one decision (`decideRoadmap`, `boardOf`):
//   lang, places, stopping, holding, load, limit, hasRoadmap,
//   lines      - `classifyLines` of the roadmap, in file order,
//   actions    - { <id>: the action `change-loop.nextAction` returned } for each open change,
//   inflight   - { <id>: { kind: 'agent' | 'wait', stage, agentType, at } } the stages and waits under way,
//   declared   - { <id>: { state: 'blocked' | 'waiting-for-owner', why, params, at } } the ends the session declared, `at` the ISO time each was declared (change-state-time D-4; an older record has none),
//   announced  - { <id>: <event key> }, starting - [ids], held, asking - the run's bookkeeping,
//   after      - { <id>: <progress key> } the stages that just came back (their `actions` were read with that key),
//   occupied, queued, waits - the places held, the changes waiting for one and the wait loops of the run's file,
//   coordinator - the id of the session that typed the run,
//   wheres     - { <id>: where it stopped } and phaseTotals - { <id>: phases of tasks.md } for the lines that name them,
//   unfinished - [{ id, where }] every unfinished change, for the board's "outside the roadmap",
//   outsideFacts - { actions, stateFacts, phases } of each unfinished change no roadmap lists, only with the `outside` option (the JSON board's `outside` key).

import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { basename, dirname, join, relative } from 'node:path';
import { loadavg as osLoadavg, cpus as osCpus } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runIndexOf, overlapFilePath, readOverlaps, updateOverlaps, runFileOfChange, limitOf, DEFAULT_LIMIT, gatesOf, concurrencyOf, capacityOf, DEFAULT_GATES, runFiles, liveClaim, claimStaleMs, commonDirOf, trainClaimBusy, trainAtWorkOf, endRun, ownerLine, localFacts, pruneOccupied, isConducted, holdReady, trainReady, orderReady, wakeDue, sessionOfItem, giveTitle, renamesDue, RUN_LOCK, writeRun, itemSessionOf, machineEntryProblem, itemMachineOf, placesHeld, afterEnd, orderCounted, orderInFlight, firstUnconfirmed } from './run-file.mjs';
import { recordedTask } from './jira-task.mjs';
import { readStandingAnswers, GATE_IDS } from './standing-answers.mjs';
import { slotHold } from './test-slots.mjs';
import { writeRequest, parseRequest, writeAnswer, readAnswer, RequestError } from './request-file.mjs';
import { readLiveSetting, findRoot, readRoadmap, listRoadmaps, crossProblems, roundLabelOf, afterIdOf, isRoadmapName, isRoundLabel, changeFlow, roadmapRunOf, isChangeId, sessionTranscript, handOffsOf, typedSince, STAGE_OF, execGit } from './guard.mjs';
import { readNames, roadmapNames, lineNames, lastCommitDay, awayIds, occupiedIds } from './board-reads.mjs';
import { collectFlow, computeFlow, makeOpenspec, spendBlock, FlowUsageError } from './flow-check.mjs';
import { locateChange, readPhases } from './deliver-check.mjs';
import { OFFLINE_GH, withReadOnceGh } from './merge-setup.mjs';
import {
  render, LoopUsageError, LoopRefusal, normalizeLang, nextAction, baseFetches, unfinished, archivedOnDefault, archivedDates, whereOf, waitLoop, readDevkitSettings, sessionTitle, changeState, stateEntryOf, stateEntries, stateFactsOf, runFactsOf, PLAN_NOT_HELD, partOfStage, sessionTitleOf, withMark, TITLE_MARK, markedTitle, declaredOf, titleLine, readRequirements,
  HOOKS_DIR, OWNER_STEP, modelsOf, locate, cleanOf, runFilePath, readRun, emptyRun, OUTLIVES, isObject, GATE_OF_WHY, DECLARED, gateOf, allow, refuseOnce, subagentStopFor, handOffFor, readStdin, HELD_TEXT,
  MESSAGES, loopOutput, exitCodeOf, mainRoot, defaultBase, tryGit, hasTasks, remoteClaims, thisMachine, READINESS_KEY, unplacedAction, NAME, refreshBase, knownChange, sinceOf,
} from './change-loop.mjs';
import { readiness, liveRuns, startRun, pauseRun, resumeRun, cancelRun, pendingRequests, CHANGE_LOOP } from './compozy-driver.mjs';

// The run file's reader and the gate of an owner wait live in change-loop.mjs (change-state D-2); the callers of this module keep importing them from here.
export { runFilePath, readRun, gateOf };

// ---------------------------------------------------------------- the setting, the load and the word (D-6, D-3)

// `limitOf` and `DEFAULT_LIMIT` live in run-file.mjs (helper-conductor D-3), where the run's facts read them without this module; they are re-exported here.
export { limitOf };

// The processor load of the last minute per logical core, as a whole percentage. A system that reports no load
// (Windows gives 0) is never loaded; so is one that reports no core.
export function readLoad({ loadavg = osLoadavg, cpus = osCpus } = {}) {
  const cores = cpus().length;
  if (!cores) return 0;
  return Math.round((loadavg()[0] / cores) * 100);
}

// The word after `roadmap`: nothing is 1 place, a whole number from 1 to 99 is that number, `stop` any case is the stop;
// anything else (a word, 0, a sign, a decimal, a hundred) is invalid and names itself.
export function parseWord(text) {
  const word = String(text ?? '').trim();
  if (word === '') return { kind: 'places', places: 1 };
  if (word.toLowerCase() === 'stop') return { kind: 'stop' };
  if (/^[1-9]\d?$/.test(word)) return { kind: 'places', places: Number(word) };
  return { kind: 'invalid', word };
}

// The owner's arguments as typed (`roadmap 2`, `roadmap stop`, `roadmap`, or the word alone): one leading `roadmap` is dropped,
// the rest is read by `parseWord` (D-1).
export function parseRunInput(text) {
  return parseWord(String(text ?? '').trim().replace(/^roadmap(?=\s|$)/i, ''));
}

// The owner's arguments with a roadmap and a round (multi-roadmaps D-4): `[<name>] [round <k>] [<n>|stop]`. `named` is the set of the named roadmaps that exist;
// a word is read as a roadmap name only when one exists, so a project without named roadmaps is answered as before. Returns { roadmap, round, unknown?, ...parseWord's result };
// a `round` with no valid label makes the rest the invalid word.
export function parseRoadmapArgs(text, { named = new Set() } = {}) {
  let rest = String(text ?? '').trim().replace(/^roadmap(?=\s|$)/i, '').trim();
  const first = () => rest.match(/^\S+/)?.[0];
  const drop = () => { rest = rest.replace(/^\S+\s*/, ''); };
  let roadmap = 'default';
  let unknown = false;
  if (named.size > 0 && first() !== undefined) {
    if (first() === 'default') drop();
    else if (isRoadmapName(first())) { roadmap = first(); unknown = !named.has(roadmap); drop(); }
  }
  let round = null;
  if (first()?.toLowerCase() === 'round') {
    const whole = rest;
    drop();
    const label = first();
    if (label === undefined || !isRoundLabel(label)) return { roadmap, round: null, ...parseWord(whole) };
    round = label.toLowerCase();
    drop();
  }
  return { roadmap, round, ...(unknown ? { unknown: true } : {}), ...parseWord(rest) };
}

// ---------------------------------------------------------------- the person's machines (remote-worker D-4)

// The `machines` setting, a JSON list of { host, folder, places }: { machines } or { error: { key, params } }. Unset, empty, `[]` and a
// placeholder never substituted are no machines. The first problem of an entry wins; a host named twice is refused.
export function parseMachines(text) {
  const raw = text === undefined || text === null ? '' : String(text).trim();
  if (raw === '' || raw.startsWith('${')) return { machines: [] };
  let list;
  try { list = JSON.parse(raw); } catch { return { error: { key: 'machines-unreadable', params: {} } }; }
  if (!Array.isArray(list)) return { error: { key: 'machines-unreadable', params: {} } };
  const machines = [];
  for (const [index, entry] of list.entries()) {
    const host = isObject(entry) && typeof entry.host === 'string' ? entry.host : null;
    const field = machineEntryProblem(entry);
    if (field !== null) return { error: { key: 'machine-incomplete', params: { entry: host ?? `#${index + 1}`, field } } };
    if (machines.some((m) => m.host === host)) return { error: { key: 'machine-duplicate', params: { entry: host } } };
    machines.push({ host, folder: entry.folder, places: entry.places });
  }
  return { machines };
}

// ---------------------------------------------------------------- asking another machine (remote-worker D-6)

const PROBE_FILE = join(HOOKS_DIR, 'machine-probe.mjs');
const ASK_TIMEOUT_MS = { state: 20_000, checkout: 120_000, 'item-facts': 20_000, 'item-order': 20_000, 'item-stop': 20_000, 'item-anyway': 20_000 };
const shellWord = (word) => (/^[\w@%+=:,./-]+$/.test(word) ? word : `'${word.replace(/'/g, `'\\''`)}'`);

// The real `ssh`: no prompt, five seconds to connect; the words go through the other machine's shell, so each is quoted.
function realSsh(host, argv, { input, timeout }) {
  const r = spawnSync('ssh', ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=5', host, ...argv.map(shellWord)], { input, timeout, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr || (r.error ? r.error.message : '') };
}

// Sends the probe to `machine` and runs `verb` there: { ok: true, data } for one JSON object with `version` 1 and no `error`, else
// { ok: false, error } (the reason), with the answer's `code` and `installed` when the probe gives them (item-sessions-other-machines D-6). `ssh(host, argv, { input, timeout })` returns { status, stdout, stderr }; tests inject it.
export function askMachine(machine, verb, args, { ssh = realSsh } = {}) {
  let r;
  try { r = ssh(machine.host, ['node', '--input-type=module', '-', verb, ...args], { input: readFileSync(PROBE_FILE, 'utf8'), timeout: ASK_TIMEOUT_MS[verb] ?? 20_000 }); } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
  let data = null;
  try { data = JSON.parse(r.stdout); } catch { /* not JSON: the exit status and standard error say why */ }
  const valid = isObject(data) && data.version === 1;
  if (r.status === 0 && valid && data.error === undefined) return { ok: true, data };
  const error = valid && typeof data.error === 'string' ? data.error : (String(r.stderr ?? '').split('\n')[0] || `exit ${r.status}`);
  return { ok: false, error, ...(valid && typeof data.code === 'string' ? { code: data.code } : {}), ...(valid && typeof data.installed === 'string' ? { installed: data.installed } : {}) };
}

// ---------------------------------------------------------------- gates and the previous script (D-12, D-4)

// True when the action says the change began under the previous script (the end blocked, why previous-script).
export const isPrevious = (action) => action?.kind === 'end' && action.end?.state === 'blocked' && action.end?.why === 'previous-script';

// ---------------------------------------------------------------- the lines of the roadmap (D-4)

// Each line of the roadmap in its class, in file order (an id counts at its first line). `rounds` is guard.mjs#parseRoadmap's
// result; `archived` the ids archived on the default branch; `open` the ids that are open in some checkout; `previous` the open
// ones on the previous script; `declared` the ends the session declared. First match wins:
//   archived, archived-unticked, ticked, previous, open, elsewhere (a claim on `origin`, its change open on another machine: `elsewhere` is
//   a Map of id to claim, and the line carries the claim's `machine`), blocked, unresolved (another roadmap blocks it: `unresolved` is a Map of id to { why, params },
//   and the line carries it as `problem`, multi-roadmaps D-8), ready, waiting (with `waitsFor`, the bare id of the first dependency not archived, and
//   `waitsToken` when the dependency is written `<roadmap>/<id>`).
export function classifyLines(rounds, { archived, open, previous, declared, elsewhere, unresolved }) {
  const seen = new Set();
  const out = [];
  for (const round of rounds ?? []) {
    for (const item of round.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      const line = { id: item.id, round: round.title, done: item.done, after: item.after, text: item.text, notes: item.notes, cls: 'ready', waitsFor: null };
      if (archived.has(item.id)) line.cls = item.done ? 'archived' : 'archived-unticked';
      else if (item.done) line.cls = 'ticked';
      else if (open.has(item.id)) line.cls = previous.has(item.id) ? 'previous' : 'open';
      else if (elsewhere?.has(item.id)) { line.cls = 'elsewhere'; line.machine = elsewhere.get(item.id).machine ?? null; }
      else if (declared?.[item.id]) line.cls = 'blocked';
      else if (unresolved?.has(item.id)) { line.cls = 'unresolved'; line.problem = unresolved.get(item.id); }
      else {
        const missing = item.after.find((d) => !archived.has(afterIdOf(d)));
        if (missing !== undefined) {
          line.cls = 'waiting';
          line.waitsFor = afterIdOf(missing);
          if (line.waitsFor !== missing) line.waitsToken = missing;
        }
      }
      out.push(line);
    }
  }
  return out;
}

// ---------------------------------------------------------------- what each open change is doing (D-7 N1 to N8)

const ARCHIVED_CLASSES = ['archived', 'archived-unticked'];
// The classes of the lines the JSON board lists as `outsideLines`, filed by the text board in its outside block.
const OUTSIDE_LINE_KINDS = ['ticked', 'archived-unticked', 'previous'];

// One entry per line that fills a place (class open or blocked): { id, state, ... } with the state `running` (N1), `agent`,
// `session`, `wait` (N3 to N5), `owner` (N6, with `gate`), `blocked` (N2 and N7, with `why` and `params`) or `archived` (N8). A line open on another
// machine is `remote` (with its `machine` and, when that machine answered, its `where` and `waitsForPlace`): it fills no place of this run.
function entriesOf(f) {
  const inflight = { ...(f.inflight ?? {}) };
  for (const id of Object.keys(f.after ?? {})) delete inflight[id];
  const entries = [];
  for (const line of f.lines) {
    const id = line.id;
    if (line.cls === 'blocked') {
      const d = f.declared[id];
      entries.push({ id, state: 'blocked', why: d.why, params: { ...d.params, id, why: d.why }, declared: true, line });
      continue;
    }
    if (line.cls === 'elsewhere') {
      const known = f.machines?.find((m) => m.host === line.machine)?.changes?.find((c) => c.id === id);
      entries.push({ id, state: 'remote', machine: line.machine ?? null, where: known?.where || null, waitsForPlace: Boolean(known?.waitsForPlace), line });
      continue;
    }
    if (line.cls !== 'open') continue;
    const action = f.actions?.[id] ?? null;
    const d = f.declared?.[id];
    if (inflight[id]) { entries.push({ id, state: 'running', inflight: inflight[id], action, line }); continue; }
    if (d) {
      if (d.state === 'waiting-for-owner') {
        const gate = d.params?.gate ?? GATE_OF_WHY[d.why];
        if (!gate) throw new LoopUsageError(`the declared wait of ${id} names no gate`);
        entries.push({ id, state: 'owner', gate, declared: true, action, line });
      } else entries.push({ id, state: 'blocked', why: d.why, params: { ...d.params, id, why: d.why }, declared: true, action, line });
      continue;
    }
    if (!action && f.unreadable?.[id] !== undefined) {
      entries.push({ id, state: 'blocked', why: 'unreadable', params: { id, why: 'unreadable', error: f.unreadable[id] }, unreadable: true, line });
      continue;
    }
    if (!action) throw new LoopUsageError(`the open change ${id} has no action and nothing in flight`);
    if (action.kind === 'agent') entries.push({ id, state: 'agent', action, line });
    else if (action.kind === 'session') entries.push({ id, state: 'session', action, line });
    else if (action.kind === 'grill') entries.push({ id, state: 'owner', gate: 'grill', action, line });
    else if (action.kind === 'end' && action.end.state === 'waiting-on-github') entries.push({ id, state: 'wait', action, line });
    else if (action.kind === 'end' && action.end.state === 'waiting-for-owner') entries.push({ id, state: 'owner', gate: gateOf(action), action, line });
    else if (action.kind === 'end' && action.end.state === 'blocked') {
      entries.push({ id, state: 'blocked', why: action.end.why, params: { ...action.params, id, why: action.end.why }, action, line });
    } else if (action.kind === 'end' && action.end.state === 'archived') entries.push({ id, state: 'archived', action, line });
    else throw new LoopUsageError(`the action of ${id} is not one a run knows: ${action.kind}`);
  }
  return { entries, inflight };
}

const waitKey = (action) => `${action.stage ?? 'delivery'}/${action.end.why}`;

const requestOf = (line) => [line.text, line.notes].filter(Boolean).join('\n') || line.id;

// The words' parameters of the line a roadmap blocks: the other roadmap of an id on two, the token of an `after:` that no roadmap answers.
const problemParams = (line) => (line.problem.why === 'duplicate' ? { id: line.id, name: line.problem.params.other } : { id: line.id, after: line.problem.params.after });

// What the run does next. Pure: the caller writes `state` (the run file's fields) and carries the actions out.
// Returns { version, places, open, stopping, lines, actions, ask, end, state, entries }.
export function decideRoadmap(f) {
  const lang = normalizeLang(f.lang);
  const say = (key, params) => render(lang, key, params);
  const { entries, inflight } = entriesOf(f);
  const stopping = Boolean(f.stopping);
  const places = f.places;
  const placed = entries.filter((e) => e.state !== 'archived' && e.state !== 'remote'); // a change open on another machine fills no place here
  const open = placed.map((e) => e.id);
  const free = places - open.length;
  const lineOf = (id) => f.lines.find((l) => l.id === id);
  const machinesOn = (f.machines?.length ?? 0) > 0;
  const machineOf = (host) => f.machines?.find((m) => m.host === host);
  const remote = entries.filter((e) => e.state === 'remote');
  // The changes this run opened for another machine: the record of the run file, and the start the previous call handed that is claimed by a
  // listed machine now (D-8).
  const handed = machinesOn ? remote.filter((e) => (f.starting ?? []).includes(e.id) && machineOf(e.machine) && !f.placed?.[e.id]) : [];
  const placedIds = new Set([...Object.keys(f.placed ?? {}), ...handed.map((e) => e.id)]);

  // The actions of the changes that are open, then the starts or the hold.
  let actions = [];
  if (!stopping) {
    for (const e of entries) {
      if (e.state === 'agent' || e.state === 'session') actions.push({ ...e.action, change: e.id });
      else if (e.state === 'wait') actions.push({ ...e.action, change: e.id, kind: 'wait', progressKey: waitKey(e.action) });
    }
  }
  const ready = f.lines.filter((l) => l.cls === 'ready');
  const loaded = f.load >= f.limit && !f.startAnyway;
  const startable = !stopping && free > 0 && ready.length > 0;
  let holdNow = startable && loaded;
  let wanted = startable && !loaded ? ready.slice(0, free) : [];
  // With the machines setting set a line goes to the machine with the fewest open changes, this one first on a tie; this machine is not a
  // candidate while loaded; a start is held only when no machine is a candidate (remote-worker D-7).
  const placement = new Map();
  if (machinesOn) {
    const openOn = (name) => remote.filter((e) => e.machine === name).length;
    // The changes the other roadmaps' runs hold on a machine count there too: the runs share one pool (multi-roadmaps D-9).
    const elsewhereOf = (name) => f.otherOpen?.[name] ?? 0;
    const counts = new Map([[f.thisMachine, placed.length + openOn(f.thisMachine) + elsewhereOf(f.thisMachine)]]);
    const candidates = loaded ? [] : [{ machine: f.thisMachine, remote: false, places: 'run' }];
    for (const m of f.machines) {
      counts.set(m.host, openOn(m.host) + elsewhereOf(m.host));
    }
    holdNow = !stopping && ready.length > 0 && candidates.length === 0;
    wanted = !stopping && candidates.length > 0 ? ready : [];
    for (const l of wanted) {
      const target = candidates.reduce((best, c) => (counts.get(c.machine) < counts.get(best.machine) ? c : best));
      counts.set(target.machine, counts.get(target.machine) + 1);
      placement.set(l.id, target);
    }
  }
  const starts = wanted;
  for (const l of starts) actions.push({ change: l.id, kind: 'start', request: requestOf(l), progressKey: 'start', ...placement.get(l.id) });
  if (holdNow && !f.holding) actions.push({ change: ready[0].id, kind: 'hold', load: f.load, limit: f.limit, progressKey: 'hold' });

  // The starts handed and not yet open stay in `starting`; a change that is open now was started.
  const opened = new Set(entries.filter((e) => e.line.cls === 'open').map((e) => e.id));
  const startedNow = (f.starting ?? []).filter((id) => opened.has(id));
  const starting = [...new Set([...(f.starting ?? []).filter((id) => ['ready', 'waiting'].includes(lineOf(id)?.cls)), ...starts.map((l) => l.id)])];

  // The owner's queue: the entries waiting at a gate in roadmap order; the head is the one being asked while it stays there.
  const queue = entries.filter((e) => e.state === 'owner' && !e.declared);
  const head = queue.find((e) => e.id === f.asking) ?? queue[0] ?? null;
  const ask = head && !stopping ? { change: head.id, kind: head.gate === 'grill' ? 'grill' : 'gate', action: head.action } : null;

  // The events, one line each, in the order of the table; each only when the change's announced state differs.
  const announced = { ...(f.announced ?? {}) };
  const lines = [];
  const emit = (id, key, message, params, slot = id) => {
    if (announced[slot] === key) return;
    announced[slot] = key;
    lines.push(`▸ ${say(message, params)}`);
  };
  // A started or resumed line counts the open changes up to its own change, in the order the lines print: the changes already
  // open and announced count first.
  const begun = entries.filter((e) => startedNow.includes(e.id) && e.line.cls === 'open' && announced[e.id] !== 'started');
  const resumes = entries.filter((e) => e.line.cls === 'open' && e.state !== 'archived' && announced[e.id] === undefined && !begun.includes(e));
  let counted = open.length - begun.length - resumes.length;
  for (const e of begun) emit(e.id, 'started', 'roadmap-started', { id: e.id, open: ++counted, places });
  for (const e of resumes) emit(e.id, 'resumed', 'roadmap-resumed', { id: e.id, where: f.wheres?.[e.id] ?? '', open: ++counted, places });
  // The others go on only when another change is under way: one that runs, or has a stage, step, wait or start in this decision.
  const othersGoOn = (id) => entries.some((e) => e.id !== id && e.state === 'running')
    || actions.some((a) => a.change !== id && ['agent', 'session', 'wait', 'start'].includes(a.kind));
  for (const e of entries) if (e.state === 'owner') emit(e.id, `gate:${e.gate}`, othersGoOn(e.id) ? 'roadmap-gate-others' : 'roadmap-gate', { id: e.id, gate: e.gate });
  for (const e of entries) if (e.state === 'blocked') emit(e.id, `blocked:${e.why}`, othersGoOn(e.id) ? 'roadmap-blocked-others' : 'roadmap-blocked', e.params);
  for (const l of f.lines) if (l.cls === 'unresolved') emit(l.id, `unresolved:${l.problem.why}`, `line.${l.problem.why}`, problemParams(l));
  for (const l of f.lines) {
    const archivedEntry = entries.some((e) => e.id === l.id && e.state === 'archived');
    if (archivedEntry || (ARCHIVED_CLASSES.includes(l.cls) && announced[l.id] !== undefined)) emit(l.id, 'archived', 'roadmap-archived', { id: l.id });
  }
  for (const l of f.lines) if (l.cls === 'previous') emit(l.id, 'skipped', 'roadmap-skipped', { id: l.id });
  // A listed machine that does not answer is said once while it stays silent; the record goes when it answers (D-10).
  for (const m of f.machines ?? []) {
    if (m.answered) delete announced[`machine:${m.host}`];
    else emit(`machine:${m.host}`, 'silent', 'roadmap-machine-silent', { machine: m.host });
  }
  if (holdNow && !f.held) lines.push(`▸ ${say('roadmap-held', { id: ready[0].id, load: f.load, limit: f.limit })}`);
  // The end of the run (D-7 E1 to E3): nothing in flight (while stopping a wait does not count), no action, no hold watched.
  const flying = Object.values(inflight).filter((e) => !(stopping && e.kind === 'wait')).length;
  const idle = flying === 0 && actions.length === 0 && !f.holding && !entries.some((e) => e.state === 'archived');
  let end = null;
  if (idle && stopping) {
    end = { why: 'stopped', reply: [say('roadmap-ended-stopped'), ...placed.map((e) => say('roadmap-stayed', { id: e.id, where: f.wheres?.[e.id] ?? '' }))].join('\n') };
  } else if (idle && f.lines.every((l) => ARCHIVED_CLASSES.includes(l.cls))) {
    end = { why: 'done', reply: say('roadmap-ended-done') };
  } else if (idle) {
    const filling = new Set(open);
    const needs = [];
    for (const l of f.lines) {
      const e = placed.find((x) => x.id === l.id);
      if (e?.state === 'owner') needs.push(say('need.owner', { id: e.id, gate: e.gate }));
      else if (e?.state === 'blocked') needs.push(say('need.blocked', e.params));
      else if (!e && l.cls === 'waiting' && !filling.has(l.waitsFor)) needs.push(say('need.after', { id: l.id, after: l.waitsToken ?? l.waitsFor }));
      else if (!e && l.cls === 'unresolved') needs.push(say(`line.${l.problem.why}`, problemParams(l)));
    }
    end = { why: 'stuck', reply: say('roadmap-ended-stuck', { list: needs.join('; ') }) };
  }

  return {
    version: 1, places, open, stopping, lines, actions, ask, end,
    state: {
      asking: head?.id ?? null, announced, starting, held: holdNow, clearInflight: Object.keys(f.after ?? {}).filter((id) => f.inflight?.[id]),
      clearDeclared: f.lines.filter((l) => l.cls === 'elsewhere' && f.declared?.[l.id]).map((l) => l.id),
      openLines: f.lines.filter((l) => l.cls === 'open' || l.cls === 'elsewhere').map((l) => l.id), elsewhere: remote.map((e) => e.id),
      archivedLines: f.lines.filter((l) => ARCHIVED_CLASSES.includes(l.cls)).map((l) => l.id),
      placed: Object.fromEntries(handed.map((e) => [e.id, e.machine])),
    },
    entries: entries.map(({ line, ...entry }) => entry),
  };
}

// ---------------------------------------------------------------- the board (D-8)

// The text of `/devkit status`: the count line, the load line while a start is held, then the blocks that have a row,
// ids padded to the longest id of the board plus three spaces. Without a roadmap: the unfinished changes, or nothing.
// With a named or an invalid roadmap file (`f.roadmaps`, D-12) the roadmaps come first, one row each, then a blank line and the board.
export function boardOf(f) {
  const roadmaps = f.roadmaps ?? [];
  if (!roadmaps.some((r) => r.invalid || r.name !== 'default')) return boardRows(f);
  const lang = normalizeLang(f.lang);
  const rows = roadmaps.map((r) => (r.invalid
    ? { id: basename(r.file), text: render(lang, 'status-roadmap-invalid') }
    : { id: r.name, text: render(lang, 'status-roadmap', { done: r.done, total: r.total }) }));
  return `${rowsTable(rows, [render(lang, 'status-roadmaps')])}\n\n${boardRows(f)}`;
}

// A table of rows { id, text }, ids padded to the longest id plus three spaces, after the `intro` lines.
function rowsTable(rows, intro) {
  const width = Math.max(0, ...rows.map((r) => r.id.length)) + 3;
  return [...intro, ...rows.map((r) => `  ${r.id.padEnd(width)}${r.text}`)].join('\n');
}

// What both boards read of the facts to place a line: the entries of the open changes, the placed and the remote ones, whether the machines
// are listed, whether a ready line is held and the words of a ready line's row.
function boardContext(f) {
  const lang = normalizeLang(f.lang);
  const say = (key, params) => render(lang, key, params);
  const { entries } = entriesOf(f);
  const placed = entries.filter((e) => e.state !== 'archived' && e.state !== 'remote');
  const remote = entries.filter((e) => e.state === 'remote');
  const machinesOn = (f.machines?.length ?? 0) > 0;
  const showMachine = machinesOn || remote.length > 0;
  const free = f.places - placed.length;
  const ready = f.lines.filter((l) => l.cls === 'ready');
  // With machines set a ready line is held only when no machine can take it: this one is loaded and none of the others answers (remote-worker D-5, D-7).
  const noMachine = machinesOn && ready.length > 0 && f.load >= f.limit;
  const held = machinesOn ? noMachine : free > 0 && ready.length > 0 && f.load >= f.limit;
  const takes = new Set(ready.slice(0, Math.max(free, 0)).map((l) => l.id));
  const readyKey = (id) => {
    if (machinesOn) return noMachine ? 'queue.no-machine' : 'queue.ready';
    return !takes.has(id) ? 'queue.place' : held ? 'queue.load' : 'queue.ready';
  };
  return { lang, say, placed, remote, machinesOn, showMachine, held, readyKey };
}

// The one placing of the board (coordination-panels D-2): per roadmap line, then per unfinished change off the roadmap, its text block
// (`owner`, `running`, `blocked`, `queue`, `outside` or null) with the row's words, and its JSON group (`inProgress`, `ready`, `waiting`,
// `stuck`, `archived` or null) with what that group carries: `machine` and `phases`, `waitsFor`, `reason`. `boardRows` and `boardJsonOf`
// read only this. The place of an unfinished change off this roadmap that no named roadmap holds here (`outside.other`) also carries
// `unlisted: true`: `outsideJsonOf` lists those places in the board's `outside` key (board-change-outside-roadmaps).
export function boardPlaces(f) {
  const { lang, say, placed, remote, showMachine, readyKey } = boardContext(f);
  const entryOf = (id) => placed.find((e) => e.id === id);
  // The row of an open change names its machine whenever another machine is listed or holds a change (D-5).
  const tagged = (e, text) => (showMachine ? `${text} · ${e.state === 'remote' ? (e.machine ?? say('machine.unknown')) : f.thisMachine}` : text);
  const phasesOf = (id) => f.phaseTotals?.[id] ?? null;
  // The words of an item of a conducted run whose session lives on another machine and that has no folder here (item-sessions-other-machines D-18), else null.
  const itemRowOf = (id) => (f.run && isConducted(f.run) && f.run.items[id]?.remote ? remoteWords(f, f.run, id, say) : null);
  const out = [];
  const place = (id, block, group, text, extra = {}) => out.push({ id, block, group, text, ...extra });
  for (const l of f.lines) {
    const e = entryOf(l.id);
    const far = remote.find((r) => r.id === l.id);
    const words = e ? null : itemRowOf(l.id);
    if (far) place(l.id, 'running', 'inProgress', words === null ? tagged(far, remoteText(far, f, say)) : `${remoteText(far, f, say)} · ${words}`, { machine: far.machine ?? null, phases: phasesOf(l.id) });
    else if (e?.unreadable) {
      const text = say('roadmap-blocked', { id: l.id, why: 'unreadable', error: e.params.error });
      place(l.id, 'blocked', 'stuck', tagged(e, text), { reason: text });
    } else if (e) {
      const [block, text, code] = stateRow(e, f, say, lang);
      const row = tagged(e, text);
      if (block === 'owner' || block === 'running') place(l.id, block, 'inProgress', row, { machine: null, phases: phasesOf(l.id) });
      else if (block === 'blocked') place(l.id, block, 'stuck', row, { reason: text });
      else if (code === 'held-after') place(l.id, block, 'waiting', row, { waitsFor: f.run?.holds?.[l.id]?.params?.after ?? null });
      else place(l.id, block, 'ready', row);
    } else if (l.cls === 'ready') place(l.id, 'queue', 'ready', words ?? say(readyKey(l.id)));
    else if (l.cls === 'waiting') {
      const after = l.waitsToken ?? l.waitsFor;
      place(l.id, 'queue', 'waiting', say('queue.after', { after }), { waitsFor: after });
    } else if (l.cls === 'unresolved') {
      const text = say(`line.${l.problem.why}`, problemParams(l));
      place(l.id, 'blocked', 'stuck', text, { reason: text });
    } else if (l.cls === 'archived-unticked') place(l.id, 'outside', 'archived', say('outside.unticked'));
    else if (l.cls === 'ticked') place(l.id, 'outside', null, say('outside.ticked'));
    else if (l.cls === 'previous') place(l.id, 'outside', null, say('outside.previous'));
    else if (l.cls === 'archived') place(l.id, null, 'archived', null);
    else place(l.id, null, null, null); // an open line whose change is archived (N8)
  }
  // The train's line is no change of the roadmap: it is answered in the typed session (helper-conductor D-8).
  const ownerLines = f.run?.ownerWaits ?? {};
  // It sits in the text board's owner block and in no JSON group: the groups list the roadmap's changes.
  if (ownerLines['@train']) place('@train', 'owner', null, `${say(`gate.${GATE_PHRASE_OF[ownerLines['@train'].gate] ?? ownerLines['@train'].gate}`)} · ${say('status-owner-here')}`);
  const onRoadmap = new Set(f.lines.map((l) => l.id));
  for (const u of f.unfinished ?? []) {
    if (onRoadmap.has(u.id)) continue;
    const name = f.heldBy?.[u.id];
    if (!name) { place(u.id, 'outside', null, say('outside.other', { where: u.where }), { unlisted: true }); continue; }
    // A change a named roadmap lists is a row of its state's block, from that roadmap's own run file (round-29 D-5). It has no group here:
    // the JSON board of the roadmap that lists it carries it as one of its lines, so each change sits in one roadmap's groups.
    const own = { id: u.id };
    const [block, text] = stateRow(own, { ...f, ...f.otherRuns?.[name], run: f.otherRuns?.[name] ?? {}, actions: f.otherActions, roadmap: name }, say, lang);
    place(u.id, block, null, tagged(own, say('status-roadmap-row', { where: text, name })));
  }
  // A line of another roadmap that another machine claims, although this clone holds a worktree of it (panel-readable-roadmap D-5).
  for (const a of f.away ?? []) {
    const known = f.machines?.find((m) => m.host === a.machine)?.changes?.find((c) => c.id === a.id);
    const row = { id: a.id, state: 'remote', machine: a.machine, where: known?.where || null };
    place(a.id, 'running', null, tagged(row, say('status-roadmap-row', { where: remoteText(row, f, say), name: a.name })));
  }
  return out;
}

// The state entry the probe of `host` answered for change `id` (`f.machines`, the place `entriesOf` reads a remote place from), as a board row
// carries it: without its `stageResults` and with `root` null (another machine's folder is no path here), the other keys in the probe's order.
// null when that machine is not listed, did not answer, did not list the change, an older probe printed no `state` or the probe could not
// read its states (change-state-other-machine D-2). Pure.
export function remoteStateOf(f, host, id) {
  const s = f.machines?.find((m) => m.host === host)?.changes?.find((c) => c.id === id)?.state;
  if (!isObject(s)) return null;
  const { stageResults, ...rest } = s;
  return { ...rest, root: null };
}

// The state of one row of the JSON board, the one rule of the in-progress rows and the `outside` rows: a row of this clone (`p.machine` null)
// is `stateEntryOf` of its action and run facts in `local` (`{ actions, stateFacts }`, the roadmap's `f` itself by default; `outsideJsonOf`
// gives its own rows' `f.outsideFacts`), null when either is missing; a row open on another machine is `remoteStateOf` of its machine's answer.
export function rowStateOf(f, p, lang, local = f) {
  if (p.machine === null) return local.actions?.[p.id] && local.stateFacts?.[p.id] ? stateEntryOf(local.actions[p.id], local.stateFacts[p.id], { lang }) : null;
  return remoteStateOf(f, p.machine, p.id);
}

// The JSON board of one roadmap (coordination-panels D-1): its name and file, the archived and total line counts, the run's places (null
// with no run file), one entry per heading of `rounds` (the roadmap's parsed rounds) and the five groups of `boardPlaces` under `groups`.
// An in-progress row of this clone carries its change's state entry (D-22), built by `stateEntryOf` from the action and `f.stateFacts`,
// the facts of the run file that records the change; null when the line has no action or no facts. A row open on another machine carries the
// entry that machine's probe answered for the change, less `stageResults` and with `root` null (`rowStateOf`), null without one.
// `outsideLines` lists, in file order, the lines of `OUTSIDE_LINE_KINDS` that `boardPlaces` files in the outside block, each `{ id, kind, text }`
// with the line's class as `kind` and the text board's words as `text` (board-roadmap-lines-outside-block D-1 to D-3).
// `left` counts the lines not ticked in the file and `openLines` lists them in file order, `{ id, title, description, text }`, with the
// roadmap's own `title` and `about`, from `names` (the data file of the language) over the leads of `markdown`, the roadmap file
// (panel-readable-roadmap D-1 to D-4).
export function boardJsonOf(f, { name, file, rounds = [], runExists, names = {}, markdown = '' }) {
  const classOf = new Map(f.lines.map((l) => [l.id, l.cls]));
  const lang = normalizeLang(f.lang);
  const stateOf = (p) => rowStateOf(f, p, lang);
  const groups = { inProgress: [], ready: [], waiting: [], stuck: [], archived: [] };
  const archivedIds = [];
  const outsideLines = [];
  for (const p of boardPlaces(f)) {
    // Beside the group chain below: an `archived-unticked` place is also in `groups.archived`.
    if (p.block === 'outside' && OUTSIDE_LINE_KINDS.includes(classOf.get(p.id))) outsideLines.push({ id: p.id, kind: classOf.get(p.id), text: p.text });
    if (p.group === 'inProgress') groups.inProgress.push({ id: p.id, machine: p.machine, phases: p.phases, state: stateOf(p) });
    else if (p.group === 'ready') groups.ready.push({ id: p.id });
    else if (p.group === 'waiting') groups.waiting.push({ id: p.id, waitsFor: p.waitsFor });
    else if (p.group === 'stuck') groups.stuck.push({ id: p.id, reason: p.reason });
    else if (p.group === 'archived') archivedIds.push(p.id);
  }
  // Newest archive day first; on the same day the later line first.
  const dayOf = (id) => f.archivedOn?.[id] ?? '';
  const at = new Map(archivedIds.map((id, i) => [id, i]));
  groups.archived = [...archivedIds].sort((a, b) => (dayOf(a) < dayOf(b) ? 1 : dayOf(a) > dayOf(b) ? -1 : at.get(b) - at.get(a)));
  const seen = new Set();
  const listed = rounds.map((r) => {
    let delivered = 0;
    let total = 0;
    for (const item of r.items) {
      if (seen.has(item.id)) continue; // an id counts at its first line, as classifyLines does
      seen.add(item.id);
      total += 1;
      if (ARCHIVED_CLASSES.includes(classOf.get(item.id))) delivered += 1;
    }
    return { label: roundLabelOf(r.title) ?? r.title, title: r.title, delivered, total };
  });
  const unticked = f.lines.filter((l) => !l.done);
  return {
    name, file, archived: f.lines.filter((l) => ARCHIVED_CLASSES.includes(l.cls)).length, total: f.lines.length, left: unticked.length,
    places: runExists ? f.places : null, rounds: listed, groups, outsideLines,
    ...roadmapNames(names, name, markdown), openLines: unticked.map((l) => ({ id: l.id, ...lineNames(names, name, l) })),
  };
}

// The `outside` key of the JSON board (board-change-outside-roadmaps): the changes no roadmap lists, with the keys of an in-progress row.
// First the rows of this clone, the places of `boardPlaces(f)` flagged `unlisted` whose id `listed` (a Set of every valid roadmap's line
// ids) does not hold, in the text board's order, each with the phases and the state entry of `f.outsideFacts` (null when its action or its
// run facts were not read); then, by id, each claim of `remote` (a Map of `remoteClaims`' claims) that was read here (`placed` not null),
// that no roadmap lists and that is no row of this clone nor an unfinished change here, with the machine its claim names. Every row takes its
// state through `rowStateOf`: a row open on another machine carries the entry its machine's probe answered for the change (less
// `stageResults`, `root` null), null without one or when the claim names no machine (change-state-other-machine D-2). Each row carries
// `lastCommit`: what `dayOf` reads for a claim's row, null for a row of this clone (panel-readable-roadmap D-4). A change of `away`
// (`awayIds`) is no row of this clone: it is listed among the claims (D-5). Pure but for `dayOf`.
export function outsideJsonOf(f, { listed, remote, dayOf = () => null, away = new Set() }) {
  const lang = normalizeLang(f.lang);
  const read = f.outsideFacts;
  const local = read ?? {};
  const own = boardPlaces(f).filter((p) => p.unlisted && !listed.has(p.id) && !away.has(p.id)).map((p) => ({
    id: p.id, machine: null, phases: read?.phases[p.id] ?? null, state: rowStateOf(f, { id: p.id, machine: null }, lang, local), lastCommit: null,
  }));
  const here = new Set([...own.map((r) => r.id), ...(f.unfinished ?? []).map((u) => u.id).filter((id) => !away.has(id))]);
  const far = [...remote]
    .filter(([id, c]) => c.placed !== null && !listed.has(id) && !here.has(id))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([id, c]) => ({ id, machine: c.machine ?? null, phases: null, state: rowStateOf(f, { id, machine: c.machine ?? null }, lang, local), lastCommit: dayOf(id) }));
  return [...own, ...far];
}

function boardRows(f) {
  const unfinished = f.unfinished ?? [];
  const table = rowsTable;
  if (f.hasRoadmap === false) { // no roadmap: no lines to place, only the unfinished changes
    const say = (key, params) => render(normalizeLang(f.lang), key, params);
    if (unfinished.length === 0) return say('status-nothing');
    return table(unfinished.map((u) => ({ id: u.id, text: u.where })), [say('status-no-roadmap')]);
  }
  const { say, placed, remote, machinesOn, held } = boardContext(f);
  const rows = { owner: [], running: [], blocked: [], queue: [], outside: [] };
  for (const p of boardPlaces(f)) if (p.block) rows[p.block].push({ id: p.id, text: p.text });

  const queued = f.lines.filter((l) => l.cls === 'ready' || l.cls === 'waiting').length;
  const archivedCount = f.lines.filter((l) => ARCHIVED_CLASSES.includes(l.cls)).length;
  const count = machinesOn
    ? say('status-count-machines', { open: placed.length + remote.length, queue: queued, archived: archivedCount })
    : say('status-count', { open: placed.length, places: f.places, queue: queued, archived: archivedCount });
  const intro = [count, ...(f.claimsReadable === false ? [say('status-claims-unreadable')] : []), ...(held ? [say('status-held', { load: f.load, limit: f.limit })] : [])];
  // This machine first, then each listed one: the places its changes took (a claim whose branch holds the approved plan) and its open changes.
  const takenBy = (name) => Object.values(f.claims ?? {}).filter((c) => c.machine === name && c.placed === true).length;
  // A conducted run counts its own places on this machine: the changes in its `occupied`; the claims on `origin` of changes it does not hold fill none (helper-conductor D-13).
  const takenHere = () => (f.run && isConducted(f.run) ? Object.keys(f.occupied ?? {}).length : takenBy(f.thisMachine));
  const openOn = (name) => remote.filter((e) => e.machine === name).length;
  const machineRows = machinesOn ? [
    { id: say('machine.this', { name: f.thisMachine }), text: say('machine.row', { taken: takenHere(), places: f.places, open: placed.length + openOn(f.thisMachine) }) },
    ...f.machines.map((m) => ({ id: m.name, text: m.answered ? say('machine.row', { taken: takenBy(m.host), places: m.places, open: openOn(m.host) }) : say('machine.no-answer') })),
  ] : [];
  const blocks = [['status-machines', machineRows], ['status-owner', rows.owner], ['status-running', rows.running], ['status-blocked', rows.blocked], ['status-queue', rows.queue], ['status-outside', rows.outside]]
    .filter(([, list]) => list.length > 0);
  const width = Math.max(0, ...blocks.flatMap(([, list]) => list.map((r) => r.id.length))) + 3;
  const out = [...intro];
  if (blocks.length) out.push('');
  for (const [key, list] of blocks) out.push(say(key), ...list.map((r) => `  ${r.id.padEnd(width)}${r.text}`));
  return out.join('\n');
}

// The row of a change open on another machine: its stage there when that machine answered, "no answer" when a listed machine did not,
// else that it is open there.
function remoteText(e, f, say) {
  const listed = f.machines?.find((m) => m.host === e.machine);
  if (listed && !listed.answered) return say('machine.no-answer');
  if (listed && e.where) return e.where;
  return say('remote.open', { machine: e.machine ?? say('machine.unknown') });
}

// The block and the words of a placed change's row, from its state (change-state D-6): the owner and blocked rows say the state's
// reason, a wait on GitHub says what it waits for, and under way is the stage's title with its phase when the action names one and
// tasks.md's phases are known. A held change's row also carries its reason code, which `boardPlaces` reads to tell a ready held change from a
// waiting one.
// The gates the message table has no phrase of their own for say the nearest one (as `change-loop.mjs` does for a line).
const GATE_PHRASE_OF = { 'review-round': 'dispute', 'pr-decision': 'decision' };
const BLOCK_OF_STATE = { 'waiting-for-owner': 'owner', blocked: 'blocked', running: 'running', 'waiting-on-github': 'running' };
// The command that runs a roadmap: with no name it runs the default one only, and a round run names its round (ADR 0039 decisions 2 and 3).
const roadmapCommandOf = (name, round = null) => `/devkit roadmap${!name || name === 'default' ? '' : ` ${name}`}${round ? ` round ${round}` : ''}`;
// The one wording of a run record that holds `remote` (D-18): its machine, and whether it has a session there, waits for the stop, or has none.
function remoteWords(f, run, id, say) {
  const machine = run.items[id].remote.host;
  if (sessionOfItem(run, id) === null) return say('running.item-no-session-on', { machine, command: roadmapCommandOf(f.roadmap, run.items[id].round ?? null) });
  return say(f.run.stopping ? 'running.item-stopping-on' : 'running.item-session-on', { machine });
}
function stateRow(e, f, say, lang) {
  // In a conducted run (helper-conductor D-2) the claims, holds and lines are the run file's, not the machine claims `f.claims` holds.
  const run = f.run && isConducted(f.run) ? { ...f, items: f.run.items, ended: f.run.ended, claims: f.run.claims, holds: f.run.holds, ownerWaits: f.run.ownerWaits } : f;
  const facts = runFactsOf(run, e.id, { onRoadmap: true });
  const s = changeState(f.actions?.[e.id] ?? null, facts, { lang, id: e.id });
  const block = BLOCK_OF_STATE[s.state];
  if (block === 'owner' && facts.conducted && facts.line) return [block, `${s.reason.text} · ${say('status-owner-here')}`]; // the line is answered in the session the run was typed in (D-8)
  if (block === 'owner' || block === 'blocked') return [block, s.reason.text];
  if (block === 'running' && Object.hasOwn(HELD_TEXT, s.reason?.code ?? '')) return ['queue', s.reason.text, s.reason.code];
  if (s.state === 'waiting-on-github') return [block, say('running.github', { what: s.reason.code })];
  if (s.reason?.code === 'ready' && facts.conducted) {
    // How the change goes on: the item's own session, else no session until the command is typed again; an item on another machine names it (item-sessions-other-machines D-11).
    if (run.items?.[e.id]?.remote) return [block, remoteWords(f, run, e.id, say)];
    if (sessionOfItem(run, e.id) !== null) return [block, say(f.run.stopping ? 'running.item-stopping' : 'running.item-session')];
    return [block, say('running.item-no-session', { command: roadmapCommandOf(f.roadmap, run.items?.[e.id]?.round ?? null) })];
  }
  const title = s.stageTitle ?? '';
  const total = f.phaseTotals?.[e.id];
  if (s.phase !== null && total) return [block, say('running.phase', { title, phase: s.phase, phases: total })];
  return [block, say('running.stage', { title })];
}

// ---------------------------------------------------------------- the draft (D-9)

// The draft roadmap: one round with an unticked line per change, no `after:`. The round's title is in the files' language.
export function draftText(lang, ids) {
  const title = lang === 'pt-BR' ? 'Rodada 1: changes por terminar' : 'Round 1: unfinished changes';
  const lines = ids.length ? `\n${ids.map((id) => `- [ ] ${id}`).join('\n')}\n` : '';
  return `# Roadmap\n\n## ${title}\n${lines}`;
}

// ---------------------------------------------------------------- the run file (D-5)

export const LOCK = RUN_LOCK;

// The run file is locked by another call for longer than the wait: exit 3 for a command, `run-file-busy` for a hook.
export class RunFileBusy extends LoopUsageError {}

// True only for a watch record whose process still lives: `process.kill(pid, 0)` throws nothing, or EPERM (alive, not ours).
// ESRCH and every other error count as dead, so a watch killed before it cleared its mark holds nothing.
export function watchAlive(holding) {
  if (!isObject(holding) || !Number.isInteger(holding.pid) || holding.pid <= 0) return false;
  try { process.kill(holding.pid, 0); return true; } catch (e) { return e?.code === 'EPERM'; }
}

// Read, change and write the run file under its lock: the one writer, `writeRun` of run-file.mjs, with this script's lock error.
export function updateRun(file, change, { sleep } = {}) {
  return writeRun(file, change, { times: LOCK, sleep, timeout: () => new RunFileBusy('the run file is locked by another call') });
}

// ---------------------------------------------------------------- the facts of a run (D-4, D-7)

// The title of `stage` in the language of the person, from the change's own script; the id when it cannot be read.
export function stageTitleOf(found, stage, lang) {
  try {
    const dir = locateChange(found.root, found.id)?.dir ?? join(found.root, 'openspec', 'changes', found.id);
    return changeFlow(found.root, dir).flow?.stages.find((s) => s.id === stage)?.title[lang] ?? stage;
  } catch { return stage; }
}

// The rounds a run reads: all of the roadmap's, or the one whose label is `round`; null when the roadmap does not exist.
const roundsOfRun = (mine, round) => (mine === null ? null : round === null ? mine.rounds : mine.rounds.filter((r) => roundLabelOf(r.title) === round));

// The next step of a change, or `{ error }`, its message, when this checkout cannot read it: a usage error of the change loop or of the stage
// checker. Any other error is thrown. `readNext` is the change loop's action; `readAction` puts the blocked stand-in of an unplaced change first.
function readNext(start, id, opts) {
  try {
    return { action: nextAction(start, id, opts) };
  } catch (e) {
    if (!(e instanceof LoopUsageError) && !(e instanceof FlowUsageError)) throw e;
    return { error: e.message };
  }
}

function readAction(start, id, opts) {
  const unplaced = unplacedAction(start, id);
  return unplaced ? { action: unplaced } : readNext(start, id, opts);
}

// Every fact `decideRoadmap` and `boardOf` need, read from the roadmap, the checkouts, the run file and the load. `after` is
// { <id>: <progress key> }; `wheres` is `new` (the open changes never announced), `open` (every open change) or `board` (the
// unfinished changes that are not on the roadmap); `readFlying` also reads the action of a change in flight (the board shows it).
// `retry` (`run` and `next` only: a lock and the board pass none) reads the session's stage hand-offs once for every change when the
// coordinating session hands the stages, so a failed one is handed again a model up (stage-models D-5).
// An open line whose `nextAction` throws a LoopUsageError or a FlowUsageError gets no action; its id and the error's message go in `unreadable` (absent when no line failed).
// `fetchBase` is a `baseFetches()` record: given, each change's action fetches the base before it judges (once per record); `status` and the locks leave it out.
// Each listed machine with what its probe answered (remote-worker D-4): its changes when it answered, none when it did not or `probe` is off.
function askMachines(machines, lang, { probe = true, ssh } = {}) {
  return machines.map((m) => {
    const answer = probe ? askMachine(m, 'state', [m.folder, lang], { ssh }) : { ok: false };
    return { name: m.host, host: m.host, folder: m.folder, places: m.places, answered: answer.ok, changes: answer.ok && Array.isArray(answer.data.changes) ? answer.data.changes : [] };
  });
}

// The reads of a board that do not depend on the roadmap (coordination-panels D-1): the unfinished changes, the archive dates, the claims
// on `origin` of every roadmap's lines and the listed machines' answers, made once and handed to each roadmap's `collectRoadmap`. The
// archive is read once: the unfinished changes and the claims take its dates (D-18's second step).
function sharedReads(start, roadmaps, { env, gh, lang, machines, ssh }) {
  const ids = roadmaps.flatMap((r) => r.rounds.flatMap((x) => x.items.map((i) => i.id)));
  const dates = archivedDates(start, { env, gh });
  return {
    list: unfinished(start, { env, gh, dates }),
    dates,
    claims: remoteClaims(start, { env, gh, ids, archived: new Set(dates.keys()) }),
    // Every change branch on `origin`, for the board's `outside` key: read from this clone's remote-tracking refs only (no GitHub call), so a branch
    // whose ref is not current here reads with `placed` null and is left out.
    outsideClaims: remoteClaims(start, { env, gh: OFFLINE_GH, archived: new Set(dates.keys()) }),
    asked: askMachines(machines, lang, { ssh }),
  };
}

// `withDates` (`status --board` only) also returns `archivedOn`, { <id>: 'YYYY-MM-DD' } of every archived id, from the same one read (coordination-panels D-1).
// `phases` reads `phaseTotals` whatever `wheres` is; `shared` (`status --board` only, a `sharedReads` record) hands in the reads that do not
// depend on the roadmap, so a board of several roadmaps makes each of them once. `stages` (`status --board` only) reads each open line's
// action with its stage list, as the state command does, and returns `stateFacts`, { <id>: facts } of each open line with an action, from
// the run file that records the change (`stateFactsOf`), for the row's state entry (D-22). `outside` (`status --board`, the first roadmap only)
// also returns `outsideFacts`, { actions, stateFacts, phases } keyed by id, of each unfinished change no roadmap lists (`outsideJsonOf`).
// `claimsPlace` (the two boards of `status` only) reads an unfinished change that is away (`awayIds`) as not open here: its line is open on
// the machine its claim names, and one of another roadmap is returned in `away` (panel-readable-roadmap D-5).
export function collectRoadmap(cwd, {
  env = process.env, lang = 'pt-BR', load = 0, limit = DEFAULT_LIMIT, openspec, gh, after = {}, wheres = 'new', readFlying = false,
  machines = [], machinesText = '', probe = true, ssh, claimsGh, retry = false, fetchBase = false, roadmap = 'default', round = null,
  withDates = false, phases = false, shared = null, stages = false, outside = false, claimsPlace = false,
} = {}) {
  const l = normalizeLang(lang);
  const start = findRoot(cwd);
  if (!start) throw new LoopUsageError(`no openspec/ folder found from ${cwd}`);
  const run = readRun(runFilePath(start, roadmap));
  // Every roadmap is read once (D-7): the run's own, with the lines of its round only, and what the others say of its lines and of the pool.
  const all = listRoadmaps(start).roadmaps;
  const mine = all.find((r) => r.name === roadmap) ?? null;
  const rounds = roundsOfRun(mine, round);
  const idsOf = (r) => r.rounds.flatMap((x) => x.items.map((i) => i.id));
  const mineIds = new Set(mine ? idsOf(mine) : []);
  const otherIds = new Set(all.filter((r) => r.name !== roadmap).flatMap(idsOf).filter((id) => !mineIds.has(id)));
  const unresolved = crossProblems(all).get(roadmap);
  const list = shared?.list ?? unfinished(start, { env, gh });
  const whereFor = (u) => {
    const flying = run.inflight[u.id];
    if (flying?.kind === 'agent') return render(l, 'where.finishing', { stage: stageTitleOf(u, flying.stage, l) });
    try { return whereOf(u, u.id, { lang: l, env, openspec, gh }); } catch (e) { if (e instanceof LoopUsageError) return ''; throw e; }
  };
  const common = {
    lang: l, places: run.places, stopping: run.stopping, holding: watchAlive(run.holding), load, limit, run,
    coordinator: run.session, occupied: run.occupied, queued: run.queued, waits: run.waits,
  };
  if (rounds === null) return { ...common, hasRoadmap: false, lines: [], unfinished: list.map((u) => ({ id: u.id, where: whereFor(u) })) };

  const dates = withDates ? (shared?.dates ?? archivedDates(start, { env, gh })) : null;
  const archived = dates ? new Set(dates.keys()) : archivedOnDefault(start, { env, gh });
  const onRoadmap = mineIds;
  // The branches on `origin` that hold a roadmap line's change: a change not open in this clone is open on another machine (D-5). The claims of every roadmap's
  // lines are read: the runs share one pool, so a place on a machine is counted over all of them (D-9).
  const read = shared?.claims ?? remoteClaims(start, { env, gh: claimsGh ?? gh, ids: [...mineIds, ...otherIds] });
  // The run files, read once for the away rule and every state fact below (`stages` and `outside`), as `stateEntries` reads them, and only when one is asked.
  let runIndex = null;
  const indexOnce = () => (runIndex ??= runIndexOf(start));
  const away = claimsPlace ? awayIds({ claims: read.claims, machine: thisMachine(), ids: list.map((u) => u.id), held: occupiedIds(indexOnce()) }) : new Set();
  const here = list.filter((u) => !away.has(u.id));
  const open = new Set(here.map((u) => u.id));
  const byId = new Map(here.map((u) => [u.id, u]));
  const elsewhere = new Map([...read.claims].filter(([id]) => !open.has(id) && !archived.has(id)));
  // The changes another roadmap lists that are open on each machine, claimed on `origin` or unfinished in this clone: they count in the fewest-open choice.
  const heldElsewhere = new Map();
  const hold = (machine, id) => heldElsewhere.set(machine, (heldElsewhere.get(machine) ?? new Set()).add(id));
  for (const [id, claim] of read.claims) if (otherIds.has(id) && !archived.has(id) && claim.machine) hold(claim.machine, id);
  for (const u of here) if (otherIds.has(u.id)) hold(thisMachine(), u.id);
  const otherOpen = Object.fromEntries([...heldElsewhere].map(([machine, ids]) => [machine, ids.size]));
  const asked = shared?.asked ?? askMachines(machines, l, { probe, ssh });
  // First every open line, to read each one's action (a change in flight or declared is not read: N1 and N2 come first), then
  // the classes again with the changes on the previous script known.
  const actions = {};
  const unreadable = {};
  const previous = new Set();
  let handOffs;
  if (retry) {
    const path = sessionTranscript(env);
    handOffs = path ? handOffsOf(path, typedSince(path)) : undefined;
  }
  for (const line of classifyLines(rounds, { archived, open, previous, declared: run.declared, elsewhere, unresolved })) {
    if (line.cls !== 'open' || run.declared[line.id]) continue;
    if (run.inflight[line.id] && !(line.id in after) && !readFlying) continue;
    const progress = after[line.id] ?? null;
    const { action, error } = readAction(start, line.id, { env, lang: l, after: progress, openspec, gh, ...(handOffs ? { handOffs } : {}), fetchBase, ...(stages ? { stages } : {}) });
    if (error !== undefined) { unreadable[line.id] = error; continue; }
    if (isPrevious(action)) previous.add(line.id); else actions[line.id] = action;
  }
  // The run facts of each open line with an action, from the run file that records the change, as the state command reads them (D-22).
  const stateFacts = {};
  if (stages) {
    const roadmapIds = new Set(all.flatMap(idsOf));
    for (const id of Object.keys(actions)) stateFacts[id] = stateFactsOf(start, id, { roadmapIds, index: indexOnce() });
  }
  const lines = classifyLines(rounds, { archived, open, previous, declared: run.declared, elsewhere, unresolved });
  const openLines = new Set(lines.filter((x) => x.cls === 'open').map((x) => x.id));
  const wanted = (u) => wheres !== 'none' && (wheres === 'board' ? !onRoadmap.has(u.id) : openLines.has(u.id) && (wheres === 'open' || run.announced[u.id] === undefined));
  const wheresMap = Object.fromEntries(here.filter(wanted).map((u) => [u.id, whereFor(u)]));
  const phaseTotals = {};
  if (wheres === 'board' || phases) {
    for (const id of openLines) {
      try {
        const dir = locateChange(byId.get(id).root, id)?.dir;
        const total = dir ? readPhases(join(dir, 'tasks.md')).length : 0;
        if (total) phaseTotals[id] = total;
      } catch { /* a tasks.md that cannot be read shows no phase */ }
    }
  }
  // The board also names the open changes a named roadmap lists (round-29 D-5): each one's action and the run file of the roadmap that lists it.
  const heldBy = {};
  const otherActions = {};
  const otherRuns = {};
  if (wheres === 'board') {
    for (const id of otherIds) {
      const found = byId.get(id);
      if (!found) continue;
      const name = all.find((r) => r.name !== roadmap && idsOf(r).includes(id))?.name;
      const { action } = readNext(start, id, { env, lang: l, openspec, gh });
      // No owner, no readable action (LoopUsageError, or FlowUsageError for a change this clone cannot read, as one open in a worktree whose
      // branch is not its id: AC-18) or the previous script: the row stays outside.
      if (!name || !action || isPrevious(action)) continue;
      heldBy[id] = name;
      otherActions[id] = action;
      otherRuns[name] ??= readRun(runFilePath(start, name));
      try {
        const dir = locateChange(found.root, id)?.dir;
        const total = dir ? readPhases(join(dir, 'tasks.md')).length : 0;
        if (total) phaseTotals[id] = total;
      } catch { /* a tasks.md that cannot be read shows no phase */ }
    }
  }
  // `outside` (`status --board` only): the next step, run facts and phase count of each unfinished change no roadmap lists, read once per board. A
  // usage error, or the previous script, leaves the change with none of them (its row carries no state); any other error is thrown.
  const outsideFacts = { actions: {}, stateFacts: {}, phases: {} };
  if (outside) {
    const roadmapIds = new Set(all.flatMap(idsOf));
    for (const u of here) {
      if (roadmapIds.has(u.id)) continue;
      const { action, error } = readAction(start, u.id, { env, lang: l, openspec, gh, fetchBase, stages: true });
      if (error !== undefined || isPrevious(action)) continue;
      outsideFacts.actions[u.id] = action;
      outsideFacts.stateFacts[u.id] = stateFactsOf(start, u.id, { roadmapIds, index: indexOnce() });
      try {
        const dir = locateChange(u.root, u.id)?.dir;
        const total = dir ? readPhases(join(dir, 'tasks.md')).length : 0;
        if (total) outsideFacts.phases[u.id] = total;
      } catch { /* a tasks.md that cannot be read shows no phase */ }
    }
  }
  const awayOthers = [...away].filter((id) => otherIds.has(id)).map((id) => ({
    id, machine: read.claims.get(id).machine, name: all.find((r) => r.name !== roadmap && idsOf(r).includes(id)).name,
  }));
  return {
    ...common, hasRoadmap: true, roadmap, round, ...(Object.keys(otherOpen).length ? { otherOpen } : {}), ...(Object.keys(unreadable).length ? { unreadable } : {}), lines, actions, machines: asked, thisMachine: thisMachine(), machinesText, placed: run.placed, claims: Object.fromEntries(read.claims), claimsReadable: !read.origin || read.readable,
    inflight: run.inflight, declared: run.declared, announced: run.announced, starting: run.starting,
    held: run.held, asking: run.asking, after, wheres: wheresMap, phaseTotals, ...(Object.keys(heldBy).length ? { heldBy, otherActions, otherRuns } : {}), unfinished: here.map((u) => ({ id: u.id, where: wheresMap[u.id] ?? '' })), ...(awayOthers.length ? { away: awayOthers } : {}),
    ...(dates ? { archivedOn: Object.fromEntries(dates) } : {}), ...(stages ? { stateFacts } : {}), ...(outside ? { outsideFacts } : {}),
  };
}

// ---------------------------------------------------------------- the locks of a roadmap run (D-11)

// What the guard asks of a roadmap run: `roadmapStopDecision` (the session does not end its turn while work is ready),
// `roadmapAgentDecision` (a hand-off names its change through the loop's brief and goes to a role of that change's script, and is
// recorded in flight) and `roadmapSubagentStopDecision` (a stage agent delivers its file before it stops). Each returns
// { decision, why, change, reason }, takes `run` (the guard's `roadmapRunOf`, read again when absent) and lets everything through on
// any error of its own, an unreadable run file included. The two stop locks refuse once per state (change-loop's record).
const BRIEF_OF = /^Change ([A-Za-z0-9][\w.-]*) \(/;

// The run file of the repository (the named roadmap's, the default's when none is named), which must exist and hold a JSON object: a lock does not guess over a file it cannot read.
function strictRunFile(cwd, file = null, roadmap = 'default') {
  const start = findRoot(cwd);
  if (!start) throw new LoopUsageError(`no openspec/ folder found from ${cwd}`);
  const own = file ?? runFilePath(start, roadmap);
  if (!isObject(JSON.parse(readFileSync(own, 'utf8')))) throw new LoopUsageError('the run file does not hold an object');
  return { start, file: own };
}

// One ready action in words: the stage and who runs it, or what the session must start.
export function readyText(action) {
  const c = action.change;
  if (action.kind === 'agent') return `the change ${c} has the stage ${action.stage} ready (${action.agent})`;
  if (action.kind === 'session') return `the change ${c} has the stage ${action.stage ?? action.step} ready (${action.step})`;
  if (action.kind === 'wait') return `the change ${c} waits on GitHub: start its wait`;
  if (action.kind === 'start') return `the change ${c} is ready to start: open it`;
  return `the start of ${c} is held by the load: watch it with hold`;
}

// The live claim an item's session holds: [id, claim] of the first run-file claim that names its session id and whose heartbeat is live, else undefined.
const claimOfSession = (state, session) => Object.entries(state.claims).find(([, c]) => typeof session === 'string' && c?.session === session && liveClaim(c));

// The stop rule of a conducted run (D-11): the session the owner typed the run in is let through, except while it holds the live train claim (an items run's session drives the
// train, so the train's stop rule judges it); an item's session (`isItem`) is refused once while it holds a live claim whose drive recorded no wait and no stage
// of it runs in the background (a notice wakes the session), and let through otherwise.
function conductedStop(input, isItem, state, start) {
  if (!isItem) {
    const train = trainStop(input, start);
    return train.why === 'no-claim' ? allow('conducted') : train;
  }
  const claimed = claimOfSession(state, input.session_id);
  if (!claimed) return trainStop(input, start);
  const [id, claim] = claimed;
  if (state.holds[id]) return allow('wait-recorded', id);
  if (hasTasks(input.background_tasks)) return allow('background-task', id);
  const reason = `the drive of ${id} has not recorded a wait: go on with it through node ${HOOKS_DIR}/roadmap-loop.mjs helper-next --change ${id} --session ${input.session_id}, which records its wait or its end `
    + `and releases your claim; if it cannot go on, give the claim back with node ${HOOKS_DIR}/roadmap-loop.mjs helper-release --change ${id}`;
  return refuseOnce(input, `drive:${id}:${claim.heartbeat}`, 'claim-open', id, reason);
}

// The same rule for the train's claim (D-38 (a)3): a session that holds the live train claim of the default run file, whichever roadmap its own run names, with no train hold recorded and
// no stage in the background, is refused once, naming the call that records the train's end; the repeat with nothing changed is let through.
function trainStop(input, start) {
  const standing = readRun(runFilePath(start)).train;
  const claim = standing?.claim;
  if (!claim || claim.session !== input.session_id || !liveClaim(claim)) return allow('no-claim');
  if (standing.hold) return allow('wait-recorded', '@train');
  if (hasTasks(input.background_tasks)) return allow('background-task', '@train');
  const reason = `the train has no recorded end: go on with it through node ${HOOKS_DIR}/train-loop.mjs next, and record its end with node ${HOOKS_DIR}/roadmap-loop.mjs train-end --kind departed|merged|owner|base-red|blocked `
    + '(the skill\'s "The drive" step 3 says which end gives which kind), which releases your claim';
  return refuseOnce(input, `drive:@train:${claim.heartbeat}`, 'train-claim-open', '@train', reason);
}

// A stopping typed session releases its own train claim, keeping the hold, unless a task runs in its background (stop-with-train-claim); no error leaves here, so the stop is never trapped.
function releaseTrainClaimOnStop(input, { afterClaimRead } = {}) {
  try {
    if (hasTasks(input.background_tasks)) return;
    const start = findRoot(input.cwd ?? process.cwd());
    if (!start) return;
    const file = runFilePath(start);
    const mine = (run) => typeof input.session_id === 'string' && run.train?.claim?.session === input.session_id;
    if (!mine(readRun(file))) return;
    afterClaimRead?.(file); // a test takes the claim here, between the read and the lock
    updateRun(file, (run) => {
      if (mine(run)) run.train = { claim: null, hold: run.train.hold };
      return run;
    });
  } catch { /* the claim stays and goes idle */ }
}

// `guard.mjs stop` (RS1 to RS5).
export function roadmapStopDecision(input, { env = process.env, run, gh, openspec, load = () => readLoad(), ssh, afterClaimRead } = {}) {
  try {
    const current = run ?? roadmapRunOf(input);
    if (!current) return allow('no-run');
    const isItem = current.command === 'roadmap item'; // an item's session (D-10, D-11); the typed run's session is any other
    if (current.stopping && !isItem) {
      releaseTrainClaimOnStop(input, { afterClaimRead });
      return allow('stopping'); // RS1
    }
    const cwd = input.cwd ?? process.cwd();
    const { roadmap = 'default', round = null } = current; // the roadmap and round the session's run names (D-10)
    const { start, file } = strictRunFile(cwd, null, roadmap);
    const state = readRun(file);
    if (isConducted(state) || state.ended) return conductedStop(input, isItem, state, start); // a conducted run: its item sessions drive (D-11)
    if (isItem) return allow('not-conducted'); // an item's session of a run that records no item is no run of the legacy loop
    if (current.stopping || state.stopping) return allow('stopping');
    const lang = normalizeLang(env.CLAUDE_PLUGIN_OPTION_LANGUAGE);
    const limit = limitOf(env.CLAUDE_PLUGIN_OPTION_LOAD_LIMIT);
    // The machines setting is read, but no machine is asked and no claim is read through gh: every listed machine is out of reach here, so
    // nothing only another machine could take refuses the stop (remote-worker D-11). An unreadable setting is no setting.
    const machines = parseMachines(env.CLAUDE_PLUGIN_OPTION_MACHINES).machines ?? [];
    const facts = collectRoadmap(start, { env, lang, load: load(), limit, openspec, gh, wheres: 'none', readOwn: false, machines, probe: false, ssh, claimsGh: OFFLINE_GH, roadmap, round });
    if (facts.hasRoadmap === false) return allow('no-roadmap');
    const { actions } = decideRoadmap(facts); // read-only: nothing is written
    if (actions.length === 0) return allow('nothing-ready'); // RS2
    const key = `roadmap:${actions.map((a) => `${a.change}:${a.kind}:${a.progressKey}`).sort().join(',')}`;
    const reason = `${readyText(actions[0])}; run it, or end the run as blocked and say why. `
      + `The next actions come from: node ${HOOKS_DIR}/roadmap-loop.mjs next --lang ${lang} --load-limit ${limit}${roadmap === 'default' ? '' : ` --roadmap ${roadmap}`}${round === null ? '' : ` --round ${round}`}`;
    return refuseOnce(input, key, 'stage-ready', actions[0].change, reason); // RS3, RS4
  } catch { return allow('error'); } // RS5
}

// The ids of the changes open on the roadmap (C5 without the previous script, which `isPreviousScript` tells per change).
function openOnRoadmap(start, env, gh, { roadmap = 'default', round = null } = {}) {
  const rounds = roundsOfRun(listRoadmaps(start).roadmaps.find((r) => r.name === roadmap) ?? null, round);
  if (rounds === null) throw new LoopUsageError('no roadmap');
  const open = new Set(unfinished(start, { env, gh }).map((u) => u.id));
  const archived = archivedOnDefault(start, { env, gh });
  return classifyLines(rounds, { archived, open, previous: new Set(), declared: {} }).filter((l) => l.cls === 'open').map((l) => l.id);
}

export const isPreviousScript = (start, id, env) => {
  const found = locate(start, id);
  const clean = cleanOf(env);
  const { facts, flow } = collectFlow(found.root, id, { env: clean, openspec: makeOpenspec(found.root, clean) });
  return computeFlow(facts, flow, {}).script === 'previous';
};

const refusal = (why, change, reason) => ({ decision: 'refuse', why, change, reason });

// The hand-offs of a conducted run (D-11): the typed session hands nothing; an item's session (`isItem`) hands only a role of its claimed change's script, or the read-only
// researcher of the check before an opening, with the brief naming that change; with no live claim it hands nothing.
// The overlap mediator (overlap-mediator H-9) is read-only too: an item's session hands it one group of its claimed change's roadmap run, outside the stages, and nothing is marked under way.
const RESEARCHER = 'codebase-researcher';
const MEDIATOR = 'devkit-openspec:overlap-mediator';
function conductedAgent(input, isItem, state, change, file) {
  if (!isItem) return refusal('conducted', change, 'in a conducted /devkit roadmap run the item sessions drive every change: this session hands nothing');
  const claimed = claimOfSession(state, input.session_id);
  if (!claimed) return refusal('no-claim', change, 'an item\'s session with no live claim hands nothing: claim the item with item-turn first');
  const [id] = claimed;
  if (!change) return refusal('no-brief', null, `an item's hand-off starts with the brief the loop gave, which names ${id}, the change this session claimed`);
  if (change !== id) return refusal('other-change', change, `this item's session claimed ${id}: hand work only with the brief of ${id}, not ${change}`);
  const type = input.tool_input?.subagent_type;
  if (typeof type === 'string' && type.replace(/^devkit-core:/, '') === RESEARCHER) return allow('precheck', change);
  if (type === MEDIATOR || type === 'overlap-mediator') return allow('mediator', change);
  const decision = handOffFor(input, change, { command: 'roadmap' });
  if (decision.decision === 'allow') {
    const entry = { kind: 'agent', stage: STAGE_OF.exec(input.tool_input?.prompt)?.[1] ?? null, agentType: type, at: new Date().toISOString() };
    updateRun(file, (cur) => { cur.inflight[change] = entry; return cur; });
  }
  return decision;
}

// `guard.mjs agent` (RH0 to RH6).
export function roadmapAgentDecision(input, { env = process.env, run, gh = OFFLINE_GH } = {}) {
  let change = null;
  try {
    if (input.agent_type) return allow('subagent'); // RH0
    const current = run ?? roadmapRunOf(input);
    if (!current) return allow('no-run');
    const { roadmap = 'default', round = null } = current;
    const { start, file } = strictRunFile(input.cwd ?? process.cwd(), null, roadmap);
    const prompt = input.tool_input?.prompt;
    change = typeof prompt === 'string' ? (BRIEF_OF.exec(prompt)?.[1] ?? null) : null;
    if (isConducted(readRun(file))) return conductedAgent(input, current.command === 'roadmap item', readRun(file), change, file); // a conducted run (D-11)
    const notOpen = (open) => refusal('not-open', change, `in a /devkit roadmap run a hand-off names a change open on the roadmap: ${change} is not one; the open changes are: ${open.join(', ') || 'none'}`); // RH2
    if (!change) return refusal('no-brief', null, 'in a /devkit roadmap run every hand-off starts with the brief the loop gave, which names its change'); // RH1
    const open = openOnRoadmap(start, env, gh, { roadmap, round });
    if (!open.includes(change) || isPreviousScript(start, change, env)) return notOpen(open); // RH2
    const decision = handOffFor(input, change, { command: 'roadmap' }); // RH3
    if (decision.decision === 'allow') { // RH4
      const entry = { kind: 'agent', stage: STAGE_OF.exec(prompt)?.[1] ?? null, agentType: input.tool_input.subagent_type, at: new Date().toISOString() };
      updateRun(file, (state) => { state.inflight[change] = entry; return state; });
    }
    return decision;
  } catch (e) { return allow(e instanceof RunFileBusy ? 'run-file-busy' : 'error', change); } // RH5
}

// The change a stage agent was started for: the `Change <id>` of the first user line of its own transcript, else the one change
// whose entry in flight is an agent of the same type; null when neither says.
function changeOfSubagent(input, file) {
  try {
    const first = readFileSync(input.agent_transcript_path, 'utf8').split('\n', 1)[0];
    const content = JSON.parse(first)?.message?.content;
    const text = typeof content === 'string' ? content : Array.isArray(content) ? content.map((b) => (typeof b?.text === 'string' ? b.text : '')).join('\n') : '';
    const id = BRIEF_OF.exec(text)?.[1];
    if (id) return id;
  } catch { /* no readable prompt: the entries in flight answer */ }
  const same = Object.entries(readRun(file).inflight).filter(([, e]) => e?.kind === 'agent' && e.agentType === input.agent_type);
  return same.length === 1 ? same[0][0] : null;
}

// `guard.mjs subagent-stop` (RU1 to RU7).
export function roadmapSubagentStopDecision(input, { env = process.env, run } = {}) {
  let change = null;
  try {
    const current = run ?? roadmapRunOf(input);
    if (!current) return allow('no-run');
    const { file } = strictRunFile(input.cwd ?? process.cwd(), null, current.roadmap ?? 'default');
    change = changeOfSubagent(input, file);
    if (!change) return allow('no-change'); // RU1
    const decision = subagentStopFor(input, change, { env }); // RU2 to RU5
    if (decision.decision === 'allow') { // RU6
      updateRun(file, (state) => { if (state.inflight[change]?.agentType === input.agent_type) delete state.inflight[change]; return state; });
    }
    return decision;
  } catch (e) { return allow(e instanceof RunFileBusy ? 'run-file-busy' : 'error', change); } // RU7
}

// ---------------------------------------------------------------- the change session's loop and its places (roadmap-sessions-upfront D-6 to D-8)

// The parts of a script whose stages load the machine: a change holds a place while its stage is in one of them (D-7).
const LOAD_PARTS = ['build', 'after'];

const entriesCount = (record) => Object.keys(record).length;
const timeOf = (at) => Date.parse(at) || 0;

// The one place rule (D-6), pure: does change `id` take a place now? `free` places are the number of places less the changes that hold one;
// `ahead` the other changes queued since an earlier time; it claims when it is first in line with a place free and the machine below the limit (or the
// owner said to start anyway). Returns { claimed, why?, occupied, queued, anyway } as new records: a claim records its place and leaves the queue and the
// permission; a refusal queues it (keeping the time it first queued) with why `place` (no place for it) or `load`.
export function placeDecision({ id, places, occupied, queued, load, limit, anyway = [], now }) {
  const free = places - entriesCount(occupied);
  const mine = queued[id];
  const since = timeOf(mine?.at ?? now);
  const ahead = Object.entries(queued).filter(([other, entry]) => other !== id && timeOf(entry.at) < since).length;
  if (free > ahead && (load < limit || anyway.includes(id))) {
    const rest = { ...queued };
    delete rest[id];
    return { claimed: true, occupied: { ...occupied, [id]: { at: now } }, queued: rest, anyway: anyway.filter((other) => other !== id) };
  }
  const why = free > ahead ? 'load' : 'place';
  return { claimed: false, why, occupied: { ...occupied }, queued: { ...queued, [id]: { at: mine?.at ?? now, why } }, anyway: [...anyway] };
}

// What a change session does next (D-6), pure, first match wins. The facts: id, action (the change loop's), part (of the action's stage in the
// change's script), waitsFor (the first dependency not archived), notInHead (a dependency's archive folder is missing from the branch),
// hasProposal, places, occupied, queued, anyway, load, limit, now, lang. Returns { action, occupied, queued, anyway }: the action to carry out
// (the change loop's, a `held` one that waits, or the `merge-base` step) and the places as they are after it.
export function sessionDecide(f) {
  const a = f.action;
  const lang = normalizeLang(f.lang);
  const say = (key, params) => render(lang, key, { id: f.id, ...params });
  const records = { occupied: { ...f.occupied }, queued: { ...f.queued }, anyway: [...(f.anyway ?? [])] };
  const given = (action) => ({ action, ...records });
  // The held action carries the state changeState derives for the change after this decision (D-11): its icon is the state's; its session title is the action's with the waiting mark.
  const held = (why, extra, key, params) => {
    const heldRun = { items: { [f.id]: {} }, ended: null, holds: { [f.id]: { kind: why, at: f.now, recheckAt: null, params: extra } } }; // the hold the drive records (S13)
    const state = changeState(a, runFactsOf(heldRun, f.id, { onRoadmap: true }), { lang, id: f.id });
    const icon = Object.hasOwn(HELD_TEXT, state.reason?.code ?? '') ? state.stateIcon : state.stageIcon;
    return given({
      version: a.version, change: a.change ?? f.id, script: a.script, root: a.root, branch: a.branch, filesLanguage: a.filesLanguage, kind: 'held', held: { why, ...extra },
      stage: a.stage ?? null, stageTitle: a.stageTitle ?? null, icon, sessionTitle: withMark(a.sessionTitle, TITLE_MARK.waiting), state, reply: say(key, params), progressKey: `held/${why}`,
    });
  };
  const stage = (a.kind === 'agent' || a.kind === 'session') && f.part === 'plan' && !PLAN_NOT_HELD.includes(a.stage);
  if (stage && f.waitsFor) return held('after', { after: f.waitsFor }, 'session-held-after', { after: f.waitsFor });
  if (stage && f.notInHead && !f.hasProposal) {
    const fingerprint = String(a.progressKey ?? '').split('@').slice(1).join('@');
    return given({
      version: a.version, change: a.change ?? f.id, script: a.script, root: a.root, branch: a.branch, filesLanguage: a.filesLanguage, kind: 'session', step: 'merge-base',
      stage: a.stage, stageTitle: a.stageTitle, role: a.role ?? null, skills: [], icon: a.icon, sessionTitle: a.sessionTitle,
      detail: { command: ['node', join(HOOKS_DIR, 'roadmap-loop.mjs'), 'merge-base', '--change', f.id, '--lang', lang] },
      progressKey: `${a.stage}/merge-base@${fingerprint}`,
    });
  }
  const loads = LOAD_PARTS.includes(f.part);
  if (loads && (a.kind === 'agent' || a.kind === 'session') && !records.occupied[f.id]) {
    const r = placeDecision({ id: f.id, places: f.places, occupied: records.occupied, queued: records.queued, load: f.load, limit: f.limit, anyway: records.anyway, now: f.now });
    Object.assign(records, { occupied: r.occupied, queued: r.queued, anyway: r.anyway });
    if (r.claimed) return given(a);
    return r.why === 'place'
      ? held('place', {}, 'session-held-place', { places: entriesCount(r.occupied) })
      : held('load', {}, 'session-held-load', { load: f.load, limit: f.limit });
  }
  if (!loads) { delete records.occupied[f.id]; delete records.queued[f.id]; } // the stage or the archive that leaves the load stages frees the place
  return given(a);
}

const ARCHIVE_FOLDER = /^\d{4}-\d{2}-\d{2}-(.+)$/;
// The ids whose archive folder is in the tree of HEAD in `root`.
function archivedInHead(root) {
  const names = tryGit(root, ['ls-tree', '--name-only', 'HEAD', 'openspec/changes/archive/']).split('\n');
  return new Set(names.map((n) => ARCHIVE_FOLDER.exec(n.slice(n.lastIndexOf('/') + 1))?.[1]).filter(Boolean));
}

// The facts of `sessionDecide` the files and the repository answer: the part of the stage and, for a plan stage, the dependencies of the change's line in
// the roadmap of the main checkout (D-8). GitHub is read only for a plan stage that has dependencies.
function sessionFacts(start, id, action, { env, openspec, gh }) {
  const found = locate(start, id);
  const part = partOfStage(found, id, action.stage);
  const facts = { part, waitsFor: null, notInHead: false, hasProposal: false };
  const plan = (action.kind === 'agent' || action.kind === 'session') && part === 'plan' && !PLAN_NOT_HELD.includes(action.stage);
  if (!plan) return facts;
  const dir = locateChange(found.root, id)?.dir ?? join(found.root, 'openspec', 'changes', id);
  facts.hasProposal = existsSync(join(dir, 'proposal.md'));
  // The change's line is in whichever roadmap lists it; a dependency written `<roadmap>/<id>` is compared by its id (multi-roadmaps D-2).
  const line = listRoadmaps(mainRoot(start)).roadmaps.flatMap((r) => r.rounds).flatMap((round) => round.items).find((item) => item.id === id);
  const deps = (line?.after ?? []).map(afterIdOf);
  if (deps.length === 0) return facts;
  const archived = archivedOnDefault(start, { env, gh });
  facts.waitsFor = deps.find((d) => !archived.has(d)) ?? null;
  const inHead = archivedInHead(found.root);
  facts.notInHead = deps.some((d) => !inHead.has(d));
  return facts;
}

// ---------------------------------------------------------------- the files a push commits (roadmap-sessions-upfront D-5)

// The files of a change's plan, as written in its folder: the grill's, the proposal, the design, the tasks, the review, the approval and the specs.
export const PLAN_FILES = ['requirements.md', 'proposal.md', 'design.md', 'tasks.md', 'readiness.md', 'approval.md', 'specs'];

const gitIn = (root, args, env) => execGit(['-C', root, ...args], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] });

// ---------------------------------------------------------------- the wait loops of a run (roadmap-sessions-upfront D-9)

// The recorded waits that no change needs any more: the waits of a change that is not an open line or is archived, and of one kind of one change every wait
// older than the newest. Pure; returns [{ id, pid, kind, at, session }].
export function staleWaits(waits, { open, archived }) {
  const openIds = new Set(open);
  const archivedIds = new Set(archived);
  const stale = [];
  for (const [id, list] of Object.entries(waits ?? {})) {
    if (!openIds.has(id) || archivedIds.has(id)) { stale.push(...list.map((w) => ({ id, ...w }))); continue; }
    for (const kind of new Set(list.map((w) => w.kind))) {
      const same = list.filter((w) => w.kind === kind);
      const newest = same.reduce((latest, w) => (timeOf(w.at) >= timeOf(latest.at) ? w : latest), same[0]);
      stale.push(...same.filter((w) => w !== newest).map((w) => ({ id, ...w })));
    }
  }
  return stale;
}

// The command line of a wait loop the skills start (`roadmap-loop.mjs wait`), as `ps` prints it.
const WAIT_COMMAND = /roadmap-loop\.mjs\s+wait(?:\s|$)/;

// True when `pid` is a process whose command line is a wait loop of the run (D-9 step 1): after a reboot or a long run the system may hand a recorded number
// to an unrelated process, which must never be signalled. Any error of `ps` (no such process, no `ps` on the system) gives false.
export function isWaitProcess(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    return WAIT_COMMAND.test(execFileSync('ps', ['-o', 'command=', '-p', String(pid)], { encoding: 'utf8', timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch { return false; }
}

// Stops the processes of `entries` that are still wait loops with SIGTERM (never this one); a process that is none is spared, one already gone counts as
// stopped. Returns how many were signalled. A caller drops from its record every entry it passed, signalled or spared.
export function killWaits(entries) {
  let stopped = 0;
  for (const w of entries) {
    if (w.pid === process.pid || !isWaitProcess(w.pid)) continue;
    try { process.kill(w.pid, 'SIGTERM'); stopped += 1; } catch { /* already gone */ }
  }
  return stopped;
}

const sameWait = (a, b) => a.pid === b.pid && a.kind === b.kind && a.at === b.at;
// `waits` without `gone` (entries as `staleWaits` returns them): a change with no wait left leaves the record.
function withoutWaits(waits, gone) {
  const out = {};
  for (const [id, list] of Object.entries(waits)) {
    const rest = list.filter((w) => !gone.some((g) => g.id === id && sameWait(g, w)));
    if (rest.length) out[id] = rest;
  }
  return out;
}

// ---------------------------------------------------------------- the command line

const USAGE = 'usage: roadmap-loop.mjs run --lang <l> --load-limit <p> [--machines <json>] --session <id> [--fresh] [--test-gates <g>] [--test-concurrency <c>] [--live <id>]... [--live-unknown] (the owner\'s arguments on standard input) | run --recorded --lang <l> --load-limit <p> | item-facts --roadmap <name> --load-limit <p> --change <id>... | item-order --roadmap <name> --change <id> --marker <m> --session <s> --places <n> | item-stop --roadmap <name> --change <id>... | item-anyway --roadmap <name> --load-limit <p> --places <n> --ordered <ids> --unordered <ids> | started --roadmap <name> --lang <l> --load-limit <p> (a JSON array on standard input) | next --lang <l> --load-limit <p> [--machines <json>] [--after <id>=<key>]... [--start-anyway] [--roadmap <name>] [--round <k>] '
  + '| status --lang <l> --load-limit <p> [--machines <json>] [--json] [--board] | draft --lang <l> | reply <key> --lang <l> [--param name=value]... | wait --change <id> --lang <l> [--interval <seconds>] '
  + '| hold --lang <l> --load-limit <p> [--interval <seconds>] [--roadmap <name>] | checkout --change <id> --machines <json> --lang <l> | merge-base --change <id> --lang <l> '
  + '| push --change <id> --what grill|plan|open --lang <l> '
  + '| tick-recorded --change <id> --gate <g> | owner-wait --change <id> --gate <g> --question <q>... | helper-next --change <id> --session <id> [--after <progress key>] | helper-release --change <id> '
  + '| request --change <id> --gate <g> --file <draft> | answer --change <id> --request <n> --by owner|delegated [--line <k>] --words <text> | owner-waits [--session <id>] | owner-watch --session <id> [--interval <seconds>] '
  + '| answered --change <id>|@train --gate <g> [--roadmap <name>] | pushed --change <id>|@train --gate <g> [--roadmap <name>] | record-delegated --change <id> --gate <g> | siblings --change <id> [--order <text>] | overlaps --change <id> [--lang <l>] [--load-limit <p>] | overlap-record --change <id> --group <key> --file <path> [--lang <l>] [--load-limit <p>] '
  + '| train-end --kind departed|merged|owner|base-red [--change <id> --why red|conflict]... | precheck --change <id> | skip --change <id> --source <file:line> | live-check --change <id> --head <sha> '
  + '| test-run [--change <id> | --train] --kind suite|gate -- <command> | -- <program> <arg>... '
  + '| compozy-start --lang <l> --load-limit <p> (the owner\'s arguments on standard input) | compozy-tick --places <n> --load-limit <p> --lang <l> | compozy-state --lang <l>';

function parseOpts(argv, { values = [], multi = [], flags = [] } = {}) {
  const out = { positional: [], value: {}, many: {}, flag: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (flags.includes(a)) out.flag[a] = true;
    else if (values.includes(a) || multi.includes(a)) {
      const v = argv[++i];
      if (v === undefined) throw new LoopUsageError(`${a} needs a value; ${USAGE}`);
      if (multi.includes(a)) (out.many[a] ??= []).push(v); else out.value[a] = v;
    } else if (a.startsWith('--')) throw new LoopUsageError(`unknown option ${a}; ${USAGE}`);
    else out.positional.push(a);
  }
  return out;
}

// A change id the session passes in: refused with a message naming it, before anything is read or written (D-9).
function changeIdOf(flag, id) {
  if (!isChangeId(id)) throw new LoopUsageError(`${flag} needs a change id (a letter or digit, then letters, digits, _, . or -): got ${JSON.stringify(id)}`);
  return id;
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const plain = (text) => ({ code: 0, stdout: `${text}\n`, stderr: '' });
const MIN_INTERVAL = 5;
const DEFAULT_INTERVAL = 60;
const realSleep = (seconds) => new Promise((resolve) => { setTimeout(resolve, seconds * 1000); });

function intervalOf(value) {
  const interval = value === undefined ? DEFAULT_INTERVAL : Number(value);
  if (!Number.isFinite(interval) || interval < MIN_INTERVAL) throw new LoopUsageError(`--interval needs a number of seconds, at least ${MIN_INTERVAL}`);
  return interval;
}

const rootOf = (cwd) => {
  const start = findRoot(cwd);
  if (!start) throw new LoopUsageError(`no openspec/ folder found from ${cwd}`);
  return start;
};

// What `run` and `next` print: the run line, then the decision as JSON.
// A named roadmap and a round are named on the line, before the word: `devkit-roadmap: alpha round 2 3` (multi-roadmaps D-5).
const decisionText = (d) => `devkit-roadmap: ${d.roadmap && d.roadmap !== 'default' ? `${d.roadmap} ` : ''}${d.round ? `round ${d.round} ` : ''}${d.stopping ? 'stop' : d.places}\n`;
const decisionJson = (d) => json({ version: 1, places: d.places, open: d.open, stopping: d.stopping, lines: d.lines, actions: d.actions, ...(d.noSession ? { noSession: d.noSession } : {}), ask: d.ask, end: d.end });

// The wait loops this decision no longer leaves running (D-9): at the end of a run (done or stuck) every one; at a stop the stale ones; otherwise, in a run with a
// session per change, those of an archived change, which would keep the app from archiving its session. Their entries leave the record.
function tidyWaits(run, decision, facts) {
  const why = decision.end?.why;
  if (why !== 'done' && why !== 'stuck' && why !== 'stopped') return;
  const stale = staleWaits(run.waits, { open: decision.state.openLines, archived: decision.state.archivedLines });
  const every = Object.entries(run.waits).flatMap(([id, list]) => list.map((w) => ({ id, ...w })));
  const doomed = why === 'done' || why === 'stuck' ? every : why === 'stopped' ? stale : stale.filter((w) => decision.state.archivedLines.includes(w.id));
  if (doomed.length === 0) return;
  killWaits(doomed);
  run.waits = withoutWaits(run.waits, doomed);
}

// Decide over the current facts and record what the decision says about the run (D-7): the head of the owner's queue, the events
// announced, the starts handed, the hold and the stages that came back.
function decide(start, facts, ctx) {
  const decision = decideRoadmap(facts);
  updateRun(runFilePath(start, facts.roadmap), (run) => {
    run.asking = decision.state.asking;
    run.announced = decision.state.announced;
    run.starting = decision.state.starting;
    run.held = decision.state.held;
    for (const id of decision.state.clearInflight) delete run.inflight[id];
    for (const id of decision.state.clearDeclared) delete run.declared[id]; // a line open on another machine is no cannot-open end (remote-worker D-5)
    // The changes opened for another machine are recorded; both records leave with the line, unless the claims could not be read (then
    // no line reads as open elsewhere, and nothing is forgotten).
    for (const [id, machine] of Object.entries(decision.state.placed)) run.placed[id] = { machine, at: new Date().toISOString() };
    const forgotten = (id) => facts.claimsReadable === false && id in run.placed;
    for (const id of Object.keys(run.placed)) if (!decision.state.openLines.includes(id) && !forgotten(id)) delete run.placed[id];
    tidyWaits(run, decision, facts);
    return run;
  }, { sleep: ctx.lockSleep });
  return { ...decision, roadmap: facts.roadmap, round: facts.round };
}

// The machines setting of a command, or the reply that refuses it (nothing is read or written then, D-4).
function machinesOf(opts, lang) {
  const parsed = parseMachines(opts.value['--machines']);
  return parsed.error ? { reply: plain(render(lang, parsed.error.key, parsed.error.params)) } : { machines: parsed.machines, text: opts.value['--machines'] ?? '' };
}

const settingsOf = (ctx, opts) => ({ lang: normalizeLang(opts.value['--lang']), limit: limitOf(opts.value['--load-limit']), load: ctx.load() });

function hasRoadmapFile(start, roadmap = 'default') { return readRoadmap(start, roadmap) !== null; }

// The run a `next` or `hold` call acts on (multi-roadmaps D-6): `--roadmap <name>` (absent: default) and, for the two that take it, `--round <k>`. A roadmap
// that does not exist or a label no round has is a usage error; so is a call without `--roadmap` from a session whose run line names a named roadmap, so a forgotten
// flag never turns the session's run into the default one.
function targetOf(opts, ctx, start, { rounds = true } = {}) {
  const asked = opts.value['--roadmap'];
  const known = listRoadmaps(start).roadmaps;
  // The session's record is read only where a named roadmap exists: with none, no run line can name one, and the transcript stays unread.
  if (asked === undefined && known.some((r) => r.name !== 'default')) {
    const path = sessionTranscript(ctx.env);
    const recorded = path ? roadmapRunOf({ transcript_path: path }) : null;
    if (recorded?.roadmap) throw new LoopUsageError(`this session runs the roadmap ${recorded.roadmap}: the call needs --roadmap ${recorded.roadmap}`);
  }
  const roadmap = asked ?? 'default';
  if (roadmap !== 'default' && !known.some((r) => r.name === roadmap)) throw new LoopUsageError(`--roadmap names no roadmap: ${JSON.stringify(roadmap)}; the roadmaps are ${known.map((r) => r.name).join(', ')}`);
  const asking = rounds ? opts.value['--round'] : undefined;
  if (asking === undefined) return { roadmap, round: null };
  const round = String(asking).toLowerCase();
  const labels = (known.find((r) => r.name === roadmap)?.rounds ?? []).map((r) => roundLabelOf(r.title));
  if (!isRoundLabel(round) || !labels.includes(round)) throw new LoopUsageError(`--round names no round of the roadmap ${roadmap}: ${JSON.stringify(asking)}`);
  return { roadmap, round };
}

// The ids of the unticked, unarchived lines of a roadmap (its round's lines only when one is named), in file order: a run's queue (D-5).
function queueOf(start, mine, round, ctx) {
  const rounds = roundsOfRun(mine, round);
  const open = new Set(unfinished(start, { env: ctx.env, gh: ctx.gh }).map((u) => u.id));
  const archived = archivedOnDefault(start, { env: ctx.env, gh: ctx.gh });
  const lines = classifyLines(rounds, { archived, open, previous: new Set(), declared: {} });
  return { queue: lines.filter((l) => !DONE_CLASSES.includes(l.cls)).map((l) => l.id), open: lines.filter((l) => l.cls === 'open').map((l) => l.id) };
}

// ---------------------------------------------------------------- the item sessions of a typed run (roadmap-run-preopens-sessions D-2 to D-4)

// The prompt of an item's session (D-3): the marker line the locks read, one sentence, and the call its first turn runs.
export function itemPromptOf({ roadmap, id, marker, hooks, lang, limit, remote = false }) {
  return [
    `devkit-roadmap-item: ${roadmap} ${id} ${marker}`,
    `This session is the session of the roadmap item ${id} of the devkit roadmap run; it waits for its order and asks nothing.`,
    `Run: node "${hooks}/roadmap-loop.mjs" item-turn --roadmap ${roadmap} --change ${id} --marker ${marker} --session "$CLAUDE_CODE_SESSION_ID" --lang ${lang} --load-limit ${limit}${remote ? ' --remote' : ''}, then do what the part "An item's session" of ${hooks}/../skills/devkit/SKILL.md says for its output; with no output, change nothing and end the turn.`,
  ].join('\n');
}

// The message of an order and of a wake-up (D-7): it says only "read your files again".
export function itemMessageOf({ roadmap, id, marker, hooks, lang, limit, remote = false }) {
  return [
    `The devkit roadmap run has news for ${id}: read your files again with your item turn.`,
    `Run: node "${hooks}/roadmap-loop.mjs" item-turn --roadmap ${roadmap} --change ${id} --marker ${marker} --session "$CLAUDE_CODE_SESSION_ID" --lang ${lang} --load-limit ${limit}${remote ? ' --remote' : ''}, then do what the part "An item's session" of ${hooks}/../skills/devkit/SKILL.md says for its output.`,
  ].join('\n');
}

// Where a queued item's session lives (item-sessions-other-machines D-1), the first rule that applies: `{ kind: 'here' }` (a folder of it in a checkout of this clone, whatever a record says);
// `{ kind: 'remote', entry }` (the run file's own record, a `placed` record or a claim on `origin` names a host the `machines` setting lists, `entry` its `{ host, folder, places }`);
// `{ kind: 'none', why: 'machine-unlisted', machine }` (such a record or claim names a host it does not list) or `{ kind: 'none', why: 'machine-unnamed' }` (a claim names no machine). `remote(id)` is
// `remoteVerdict`, called only when the records did not decide.
export function itemPlaceOf(run, id, { open, machines, here, remote }) {
  if (open.has(id)) return { kind: 'here' };
  const listed = (host) => {
    const entry = machines.find((m) => m.host === host);
    return entry ? { kind: 'remote', entry } : { kind: 'none', why: 'machine-unlisted', machine: host };
  };
  const recorded = run.items[id]?.remote?.host;
  if (recorded !== undefined) return listed(recorded);
  const placed = run.placed[id];
  if (placed && placed.machine !== here) return typeof placed.machine === 'string' ? listed(placed.machine) : { kind: 'none', why: 'machine-unnamed' };
  const verdict = remote(id);
  if (verdict.kind === 'elsewhere') return verdict.machine === null ? { kind: 'none', why: 'machine-unnamed' } : listed(verdict.machine);
  return { kind: 'here' };
}

// What a queued item whose place is `here` or `remote` needs (D-2): `keep` (its recorded session is open) or `start`. `live` is `{ unknown, ids }` (the live flags).
export function sessionNeed(run, id, live) {
  const item = run.items[id];
  if (item && typeof item.session === 'string' && item.lost === null && (live.unknown || live.ids.has(item.session))) return 'keep';
  return 'start';
}

// The title of an item's session while it waits (session-titles-show-stage D-7): it names the machine the session lives on, this one unless the item's record names another (D-4).
const waitingTitleOf = (id, lang, machine = thisMachine()) => sessionTitleOf({ mark: TITLE_MARK.waiting, machine, stage: 'open', id, lang });

// This machine's pack version, the one every other machine's must be at (D-2).
const packVersion = () => JSON.parse(readFileSync(join(HOOKS_DIR, '..', '.claude-plugin', 'plugin.json'), 'utf8')).version;

// One `item-facts` read of each listed machine in `groups` (`[{ entry, ids }]`), once per call (D-2): a Map host -> the `askMachine` answer.
export function remoteAnswersOf(groups, { roadmap, limit, wanted, ssh }) {
  return new Map(groups.map(({ entry, ids }) => [entry.host, askMachine(entry, 'item-facts', [entry.folder, wanted, roadmap, String(limit), ...ids], { ssh })]));
}

// What an answer of `remoteAnswersOf` lets the run do on that machine (D-2): `{ ok: true, hooks }` (the hooks folder of its pack at this version) or `{ ok: false, why, params }`,
// `why` one of `machine-silent` (no usable answer, `params.error` its words), `pack-missing` and `pack-version` (`params.installed`).
export function packVerdictOf(answer) {
  if (answer?.ok === true && typeof answer.data?.pack?.hooks === 'string') return { ok: true, hooks: answer.data.pack.hooks };
  if (answer?.code === 'pack-missing') return { ok: false, why: 'pack-missing', params: {} };
  if (answer?.code === 'pack-version' && answer.installed !== undefined) return { ok: false, why: 'pack-version', params: { installed: answer.installed } };
  if (answer?.code !== undefined) return { ok: false, why: 'machine-failed', params: { error: answer.error } };
  return { ok: false, why: 'machine-silent', params: { error: answer?.ok === true ? 'the answer names no pack' : (answer?.error ?? 'no answer') } };
}

// The line key of each reason a queued item gets no session (`noSession`).
const NO_SESSION_KEY = { 'machine-unlisted': 'roadmap-no-session-unlisted', 'machine-unnamed': 'roadmap-no-session-unnamed', 'machine-silent': 'roadmap-no-session-silent', 'pack-missing': 'roadmap-no-session-pack-missing', 'pack-version': 'roadmap-no-session-pack-version', 'machine-failed': 'roadmap-no-session-failed' };

// The input `mcp__ccd_session__start_session` is given exactly (D-3). `place` is `{ kind: 'here' }` (the default) or `{ kind: 'remote', entry, hooks }`: the same keys, then `target`, `host` and `cwd` (the machine's clone),
// with the prompt built on that machine's hooks folder.
function startInputOf({ start, roadmap, id, marker, session, lang, limit, place = { kind: 'here' } }) {
  const name = `${id.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 19)}-${createHash('sha256').update(id).digest('hex').slice(0, 4)}`;
  const model = modelsOf(start, join(start, 'openspec', 'changes', id)).requirements.replace('[1m]', '');
  const remote = place.kind === 'remote';
  return {
    initiation: 'user_asked', title: waitingTitleOf(id, lang, remote ? place.entry.host : undefined), name,
    prompt: itemPromptOf({ roadmap, id, marker, hooks: remote ? place.hooks : HOOKS_DIR, lang, limit, remote }),
    background: `Started by the devkit roadmap run of ${roadmap} that the owner typed in session ${session}, for the item ${id}. It waits for the run's order and asks the owner nothing.`,
    context: 'fresh', use_worktree: false, model, wake_when_done: true,
    ...(remote ? { target: 'ssh', host: place.entry.host, cwd: place.entry.folder } : {}),
  };
}

// `run --recorded`: the sessions of the roadmap's run file the skill must look up before the typed run; it writes nothing.
function recordedText(file) {
  const run = readRun(file);
  const recorded = Object.entries(run.items).filter(([, e]) => typeof e.session === 'string' && e.lost === null).map(([change, e]) => ({ change, session: e.session }));
  return json({ version: 1, recorded });
}

// `started --roadmap <name>`: the host's answers to the start-session actions, a JSON array on standard input (D-4).
function startedCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap', '--lang', '--load-limit'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const lang = normalizeLang(opts.value['--lang']);
  let body;
  try { body = JSON.parse(ctx.stdin); } catch { throw new LoopUsageError('started takes a JSON array on standard input'); }
  if (!Array.isArray(body)) throw new LoopUsageError('started takes a JSON array on standard input');
  const start = rootOf(ctx.cwd);
  const { roadmap } = targetOf(opts, ctx, start, { rounds: false });
  const started = [];
  const refusedList = [];
  const ignored = [];
  let holding = 0;
  const now = new Date().toISOString();
  updateRun(runFilePath(start, roadmap), (run) => {
    for (const entry of body) {
      const id = isObject(entry) && typeof entry.change === 'string' ? entry.change : null;
      if (id === null) continue;
      const item = run.items[id];
      const session = typeof entry.session === 'string' ? entry.session : null;
      const refused = typeof entry.refused === 'string' ? entry.refused : null;
      if (!item || item.session !== null || item.refused !== null || (session === null && refused === null)) { ignored.push(id); continue; }
      if (session !== null) { item.session = session; started.push(id); giveTitle(run, id, session, waitingTitleOf(id, lang, itemMachineOf(run, id)), now); } else { item.refused = refused; refusedList.push({ change: id, error: refused }); }
    }
    holding = Object.values(run.items).filter((e) => typeof e.session === 'string').length;
    return run;
  }, { sleep: ctx.lockSleep });
  const say = (key, params) => render(lang, key, params);
  const lines = [...refusedList.map((r) => say('roadmap-no-session-refused', { id: r.change, error: r.error })), ...(holding > 0 ? [say('roadmap-sessions-under-way', { count: holding })] : [])];
  return { code: 0, stdout: json({ version: 1, started, refused: refusedList, ignored, lines }), stderr: '' };
}

// `/devkit roadmap [<name>] [round <k>] [<n> | stop]` (D-2): records that roadmap's places, queue and session in its run file and asks for one waiting session per item
// that needs one. A `stop` of a run that is not conducted is the legacy one (`legacyStop`).
function runCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang', '--load-limit', '--session', '--machines', '--test-gates', '--test-concurrency'], multi: ['--live'], flags: ['--fresh', '--live-unknown', '--recorded'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const liveIds = opts.many['--live'] ?? [];
  if (opts.flag['--live-unknown'] && liveIds.length) throw new LoopUsageError(`--live and --live-unknown are exclusive; ${USAGE}`);
  if (opts.flag['--recorded'] && (liveIds.length || opts.flag['--live-unknown'])) throw new LoopUsageError(`--recorded takes no live flag; ${USAGE}`);
  const lang = normalizeLang(opts.value['--lang']);
  const listed = machinesOf(opts, lang);
  if (listed.reply) return listed.reply;
  // A word is read as a roadmap's name only when a named roadmap exists (multi-roadmaps D-4); each reply below writes nothing and prints no run line.
  const root = findRoot(ctx.cwd);
  const known = root === null ? [] : listRoadmaps(root).roadmaps;
  const word = parseRoadmapArgs(ctx.stdin, { named: new Set(known.filter((r) => r.name !== 'default').map((r) => r.name)) });
  if (word.kind === 'invalid') return plain(render(lang, 'roadmap-invalid', { word: word.word })); // U1
  if (word.unknown) return plain(render(lang, 'roadmap-unknown', { word: word.roadmap, list: known.map((r) => r.name).join(', ') }));
  const start = rootOf(ctx.cwd);
  const { roadmap, round } = word;
  const mine = known.find((r) => r.name === roadmap);
  if (!mine) return plain(render(lang, 'roadmap-none')); // U2
  if (round !== null) {
    const labels = [...new Set(mine.rounds.map((r) => roundLabelOf(r.title)).filter((label) => label !== null))];
    if (labels.length === 0) return plain(render(lang, 'roadmap-round-none', { name: roadmap, round }));
    if (!labels.includes(round)) return plain(render(lang, 'roadmap-round-unknown', { name: roadmap, round, list: labels.join(', ') }));
  }
  const file = runFilePath(start, roadmap);
  if (opts.flag['--recorded']) return { code: 0, stdout: recordedText(file), stderr: '' };
  const session = opts.value['--session'];
  if (!session) throw new LoopUsageError(`run needs --session; ${USAGE}`);
  const now = new Date().toISOString();
  // The end of a stopped run: recorded only with no live claim here and no train claim at work.
  const endStopped = (run) => {
    const standing = roadmap === 'default' ? run : readRun(runFilePath(start));
    if (Object.values(run.claims).some((c) => liveClaim(c)) || trainClaimBusy(standing.train, { trainAtWork: trainAtWorkOf(start, ctx.env) })) return false;
    endRun(run, 'stopped', now);
    return true;
  };
  const before = word.kind === 'stop' ? readRun(file) : null;
  if (before !== null && !isConducted(before) && before.task === null) return legacyStop(ctx, { opts, start, lang, listed, roadmap, round });
  const { queue, open } = word.kind === 'stop' ? { queue: null, open: [] } : queueOf(start, mine, round, ctx);
  // Where each queued item lives and what it needs (D-1, D-2): judged on the run file as the typed run will keep it. `noSession` holds an item no session is started for, with its reason and line params.
  const places = new Map();
  const needs = new Map();
  const markers = new Map();
  const noSession = new Map();
  const hooksOf = new Map();
  if (queue !== null) {
    const base = opts.flag['--fresh'] ? emptyRun() : readRun(file);
    const folders = localFacts(start, emptyRun(), ctx.env).open;
    const live = { unknown: opts.flag['--live-unknown'] === true, ids: new Set(liveIds) };
    for (const id of queue) {
      const place = itemPlaceOf(base, id, { open: folders, machines: listed.machines, here: thisMachine(), remote: (other) => remoteVerdict(start, other, ctx) });
      places.set(id, place);
      if (place.kind === 'none') noSession.set(id, { why: place.why, params: place.why === 'machine-unlisted' ? { machine: place.machine } : {} });
      else needs.set(id, sessionNeed(base, id, live));
    }
    // One read of each listed machine that holds an item to start (D-2); an item whose machine cannot take it is listed with the reason.
    const groups = new Map();
    for (const id of queue) {
      const place = places.get(id);
      if (needs.get(id) === 'start' && place.kind === 'remote') groups.set(place.entry.host, { entry: place.entry, ids: [...(groups.get(place.entry.host)?.ids ?? []), id] });
    }
    const answers = groups.size === 0 ? new Map() : remoteAnswersOf([...groups.values()], { roadmap, limit: limitOf(opts.value['--load-limit']), wanted: packVersion(), ssh: ctx.ssh });
    for (const id of queue) {
      const place = places.get(id);
      if (needs.get(id) !== 'start') continue;
      if (place.kind === 'remote') {
        const verdict = packVerdictOf(answers.get(place.entry.host));
        if (!verdict.ok) { noSession.set(id, { why: verdict.why, params: { machine: place.entry.host, ...verdict.params } }); continue; }
        hooksOf.set(id, verdict.hooks);
      }
      markers.set(id, randomBytes(8).toString('hex'));
    }
  }
  let placesBefore = null;
  let stopping = null; // the remote items a typed stop still has to reach (D-15)
  let end = null;
  let taskLeft = null;
  // Read before the lock, and only for a stop that may have a machine to ask: an item archived on `origin` is over, as `conduct` reads it.
  const archivedThere = before !== null && stopIdsOf(before, () => false).length > 0 ? archivedOnDefault(start, { env: ctx.env, gh: ctx.gh }) : new Set();
  updateRun(file, (run) => {
    taskLeft = run.task?.id ?? null; // a task an earlier version scheduled: cleared here and named once (D-2)
    run.task = null;
    if (word.kind === 'stop') { // D-5: stopping is this run's; with no live claim and no live train claim the end is recorded at once
      run.stopping = true;
      const { archived } = localFacts(start, run, ctx.env);
      const ids = stopIdsOf(run, (id) => archived.has(id) || archivedThere.has(id) || ['archived', 'skipped'].includes(run.holds[id]?.kind));
      if (ids.length > 0) stopping = { run: structuredClone(run), ids }; // the end waits for those machines
      else if (endStopped(run)) end = { why: 'stopped' };
      return run;
    }
    const halted = run.stopping || run.ended !== null;
    const same = run.session === session && !opts.flag['--fresh'];
    if (same) placesBefore = run.places; // U4
    else { // U5: the places, queue and waits, the conductor's records and the changes placed on other machines outlive the session that started them; the anyway does not
      const kept = opts.flag['--fresh'] ? {} : Object.fromEntries(OUTLIVES.map((key) => [key, run[key]]));
      Object.assign(run, emptyRun(), { session }, kept);
    }
    Object.assign(run, { places: word.places, stopping: false, held: false, declared: {}, ended: null, queue });
    run.capacity = { suites: 1, gates: gatesOf(opts.value['--test-gates']), concurrency: concurrencyOf(opts.value['--test-concurrency']), at: now }; // every typed run writes the caps again (D-25)
    for (const id of queue) {
      if (!markers.has(id)) continue;
      const place = places.get(id);
      // A remote item started again: its old order and wake name the old session, and the machine's file is written again by the next order (D-1).
      if (place.kind === 'remote') { delete run.orders[id]; delete run.wakes[id]; }
      run.items[id] = { session: null, marker: markers.get(id), at: now, refused: null, lost: null, ...(place.kind === 'remote' ? { remote: { host: place.entry.host, folder: place.entry.folder, places: place.entry.places } } : {}) };
    }
    // A recorded session counted closed whose machine cannot take a new one is lost (D-17): no order, no wake-up, and the next typed run starts it again.
    for (const id of queue) {
      if (needs.get(id) !== 'start' || markers.has(id) || places.get(id).kind !== 'remote') continue;
      const item = run.items[id];
      if (item && typeof item.session === 'string' && item.lost === null) item.lost = now;
    }
    // A run typed again after a stop or an end writes the order of each kept remote session again, which clears the flag there; a lost session takes none (D-15).
    for (const id of queue) {
      const order = run.orders[id];
      if (!order || !run.items[id]?.remote) continue;
      if (run.items[id].lost !== null) delete order.resend;
      else if (halted && needs.get(id) === 'keep') order.resend = true;
    }
    // Each item keeps the round of the run that kept it, so the command to type again can name it; a run with no round takes it off.
    for (const id of queue) {
      if (!run.items[id]) continue;
      if (round !== null) run.items[id].round = round;
      else delete run.items[id].round;
    }
    for (const key of ['items', 'orders', 'wakes', 'titles']) for (const id of Object.keys(run[key])) if (!queue.includes(id) || places.get(id)?.kind === 'none') delete run[key][id]; // an item of a machine the setting does not list is no longer conducted (D-1)
    return run;
  }, { sleep: ctx.lockSleep });
  let unsent = [];
  if (stopping) {
    const far = stopRemote(stopping.run, stopping.ids, { machines: listed.machines, roadmap, lang, ssh: ctx.ssh });
    unsent = far.lines;
    if (!far.live && far.lines.length === 0) updateRun(file, (cur) => { if (cur.stopping && endStopped(cur)) end = { why: 'stopped' }; return cur; }, { sleep: ctx.lockSleep });
  }
  const say = (key, params) => render(lang, key, params);
  const limit = limitOf(opts.value['--load-limit']);
  const placeOf = (id) => (places.get(id).kind === 'remote' ? { ...places.get(id), hooks: hooksOf.get(id) } : places.get(id));
  const actions = (queue ?? []).filter((id) => markers.has(id)).map((id) => ({ change: id, kind: 'start-session', input: startInputOf({ start, roadmap, id, marker: markers.get(id), session, lang, limit, place: placeOf(id) }) }));
  const noSessionList = (queue ?? []).filter((id) => noSession.has(id)).map((id) => ({ change: id, why: noSession.get(id).why }));
  const decision = { roadmap, round, places: word.places, stopping: word.kind === 'stop', open, lines: [], actions, ...(word.kind === 'stop' ? {} : { noSession: noSessionList }), ask: null, end: null };
  let preface = '';
  const leftLine = taskLeft ? [say('roadmap-task-left', { task: taskLeft })] : [];
  if (word.kind === 'stop') {
    if (end) decision.end = { ...end, reply: [say('roadmap-ended-stopped'), ...leftLine].join('\n') };
    else preface = [say('roadmap-stopping'), ...unsent, ...leftLine].map((t) => `${t}\n`).join('');
  } else {
    const plains = [];
    if (placesBefore !== null && placesBefore !== word.places) plains.push(say('roadmap-places', { places: word.places, open: open.length }));
    plains.push(...leftLine);
    for (const n of noSessionList) plains.push(say(NO_SESSION_KEY[n.why], { id: n.change, ...noSession.get(n.change).params }));
    if (opts.flag['--live-unknown'] && queue.some((id) => needs.get(id) === 'keep')) plains.push(say('roadmap-sessions-kept'));
    preface = plains.map((t) => `▸ ${t}\n`).join('');
  }
  return { code: 0, stdout: `${decisionText(decision)}${preface}${decisionJson(decision)}`, stderr: '' };
}

// The stop of a run that is not conducted and records no leftover task, as it was before the conductor: `stopping` set, then the decision with each open change's place in words.
function legacyStop(ctx, { opts, start, lang, listed, roadmap, round }) {
  const { limit, load } = settingsOf(ctx, opts);
  updateRun(runFilePath(start, roadmap), (run) => { run.stopping = true; return run; }, { sleep: ctx.lockSleep }); // U3: nothing is reset
  const facts = collectRoadmap(ctx.cwd, { env: ctx.env, lang, load, limit, openspec: ctx.openspec, gh: ctx.gh, wheres: 'open', machines: listed.machines, machinesText: listed.text, ssh: ctx.ssh, retry: true, fetchBase: baseFetches(), roadmap, round }); // `run` is a message the owner typed
  const decision = decide(start, facts, ctx);
  const say = (key, params) => render(lang, key, params);
  const stayed = decision.entries.filter((e) => e.state !== 'archived').map((e) => say('roadmap-stayed', { id: e.id, where: facts.wheres[e.id] ?? '' }));
  const preface = `${[say('roadmap-stopping'), ...stayed].join('\n')}\n`;
  return { code: 0, stdout: `${decisionText(decision)}${preface}${decisionJson(decision)}`, stderr: '' };
}

// ---------------------------------------------------------------- the sweep of the conducted run (helper-conductor D-13, D-18)

const GITHUB_RECHECK_MS = 10 * 60 * 1000;

// Whose is a change with no folder here (D-13): `elsewhere` when the claim on `origin` names another machine, `take` when its branch is there and the claim is released or ours,
// `free` when nothing of it is on origin.
function remoteVerdict(start, id, ctx) {
  const main = mainRoot(start);
  // The branch is fetched first, so its claim is read from local objects; one that still cannot be read is left alone, as another machine's.
  gitOut(main, ['fetch', '--quiet', 'origin', `+refs/heads/${id}:refs/remotes/origin/${id}`], ctx.env);
  const claim = remoteClaims(start, { env: ctx.env, gh: ctx.gh, ids: [id] }).claims.get(id);
  if (!claim) return { kind: 'free' };
  if (claim.placed === null) return { kind: 'elsewhere', machine: null };
  if (claim.machine && claim.machine !== thisMachine()) return { kind: 'elsewhere', machine: claim.machine };
  return { kind: 'take' };
}

// The sweep of D-18 over one run, in place and pure: for each queued id with no live claim, an archived change gets the `archived` hold, a `github` hold that is due
// is dropped when its wait ended (`waiting(id)` false) and renewed by ten minutes when it did not, and a stale claim is deleted.
export function sweepRun(run, { archived, waiting, now, trainBusy = false }) {
  const at = typeof now === 'number' ? now : Date.parse(now);
  const stamp = new Date(at).toISOString();
  for (const [id, claim] of Object.entries(run.claims)) if (!liveClaim(claim, at)) delete run.claims[id];
  for (const id of run.queue) {
    if (run.claims[id]) continue;
    const held = run.holds[id];
    if (archived.has(id)) {
      if (held?.kind !== 'archived') run.holds[id] = { kind: 'archived', at: stamp, recheckAt: null, params: {} };
    } else if (held?.kind === 'github' && !(Date.parse(held.recheckAt ?? '') > at)) {
      if (held.params?.why === HELD_FOR_TRAIN ? trainBusy : waiting(id)) run.holds[id] = { ...held, at: stamp, recheckAt: new Date(at + GITHUB_RECHECK_MS).toISOString() }; // a merge held for the train waits for the train, not for GitHub
      else delete run.holds[id];
    }
  }
  return run;
}

// The train's claim of a run file lets its delegated holds be handed again (D-28): the mark of a hand-off goes.
const clearHandedMarks = (run) => { for (const h of Object.values(run.holds)) if (h.kind === 'delegated' && h.params) delete h.params.handedAt; };

// ---------------------------------------------------------------- the item's turn and the run's turn (roadmap-run-preopens-sessions D-5 to D-9)

const runLineOf = (roadmap, run) => `devkit-roadmap: ${roadmap !== 'default' ? `${roadmap} ` : ''}${run.places}\n`;

// `item-turn --roadmap <name> --change <id> --marker <m> --session <id> [--remote]` (D-5): the waiting line, the replaced session, or the claim. Only the claim writes.
// With `--remote` (item-sessions-other-machines D-8) the session lives on another machine than the run: no entry for the id, or another marker, reads as waiting for the order, never `replaced`.
function itemTurnCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap', '--change', '--marker', '--session', '--lang', '--load-limit'], flags: ['--remote'] });
  if (opts.positional.length || !opts.value['--change'] || !opts.value['--marker'] || !opts.value['--session']) throw new LoopUsageError(`item-turn needs --change, --marker and --session; ${USAGE}`);
  const id = changeIdOf('--change', opts.value['--change']);
  const roadmap = opts.value['--roadmap'] ?? 'default';
  if (roadmap !== 'default' && !isRoadmapName(roadmap)) throw new LoopUsageError(`--roadmap names no roadmap: ${JSON.stringify(roadmap)}`);
  const { lang, limit, load } = settingsOf(ctx, opts);
  const say = (key, params) => render(lang, key, params);
  const start = rootOf(ctx.cwd);
  const file = runFilePath(start, roadmap);
  const now = new Date().toISOString();
  const at = Date.parse(now);
  const session = opts.value['--session'];
  const print = (run, body) => ({ code: 0, stdout: `${runLineOf(roadmap, run)}${json(body)}`, stderr: '' });
  const run = readRun(file);
  const unordered = !run.items[id] || run.items[id].marker !== opts.value['--marker'];
  if (unordered && opts.flag['--remote'] !== true) return print(run, { wait: 'replaced', reply: say('roadmap-session-replaced', { id }) });
  if (unordered || !run.orders[id]) return print(run, { wait: 'order', reply: say('roadmap-session-waiting', { id }) });
  const claim = run.claims[id];
  const mine = liveClaim(claim, at) && claim.session === session;
  if (run.stopping && !mine) return print(run, { wait: 'stopping', reply: say('roadmap-stopping') });
  if (liveClaim(claim, at) && !mine) return print(run, { wait: 'claimed' });
  const hold = run.holds[id];
  if (hold && !mine && !holdReady(id, hold, run, { ...localFacts(start, run, ctx.env), load, limit }, at)) return print(run, { wait: 'held', hold: hold.kind, reply: say('roadmap-session-paused', { id }) });
  // A line whose change is here and cannot be read is not claimed; a session that holds its live claim goes on with it.
  if (!mine && localFacts(start, run, ctx.env).open.has(id)) {
    const { error } = readAction(start, id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh });
    if (error !== undefined) return print(run, { wait: 'unreadable', reply: say('roadmap-blocked', { id, why: 'unreadable', error }) });
  }
  let taken = false;
  let current = run;
  updateRun(file, (cur) => {
    current = cur;
    const other = cur.claims[id];
    if (liveClaim(other, at) && other.session !== session) return cur; // another session took it between the read and the lock
    const held = heldMarkOf(cur.holds[id]) ?? (liveClaim(other, at) && other.session === session ? other.held : null);
    cur.claims[id] = { session, at: now, heartbeat: now, ...(held ? { held } : {}) };
    delete cur.holds[id];
    if (cur.orders[id]) cur.orders[id].claimedAt = now;
    taken = true;
    return cur;
  }, { sleep: ctx.lockSleep });
  if (!taken) return print(current, { wait: 'claimed' });
  dropOldRefusals(start, ctx.env, at);
  return print(current, { claim: { change: id, root: locate(start, id).root } });
}

// `lost --roadmap <name> --change <id>` (D-6): the host could not reach the item's session, so the session is marked lost and the order stays.
function lostCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap', '--change', '--lang', '--load-limit'] });
  if (opts.positional.length || !opts.value['--change']) throw new LoopUsageError(`lost needs --change; ${USAGE}`);
  const id = changeIdOf('--change', opts.value['--change']);
  const roadmap = opts.value['--roadmap'] ?? 'default';
  if (roadmap !== 'default' && !isRoadmapName(roadmap)) throw new LoopUsageError(`--roadmap names no roadmap: ${JSON.stringify(roadmap)}`);
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  let marked = false;
  const markable = (run) => { const item = run.items[id]; return item && typeof item.session === 'string' && item.lost === null; };
  if (markable(readRun(runFilePath(start, roadmap)))) {
    updateRun(runFilePath(start, roadmap), (run) => {
      if (markable(run)) { run.items[id].lost = new Date().toISOString(); marked = true; }
      return run;
    }, { sleep: ctx.lockSleep });
  }
  if (!marked) return { code: 0, stdout: json({ version: 1, lost: null, ignored: id, lines: [] }), stderr: '' };
  const command = roadmapCommandOf(roadmap, readRun(runFilePath(start, roadmap)).items[id]?.round ?? null);
  return { code: 0, stdout: json({ version: 1, lost: id, lines: [render(lang, 'roadmap-no-session-lost', { id, command })] }), stderr: '' };
}

// ---------------------------------------------------------------- the two verbs another machine's probe runs (item-sessions-other-machines D-7)

// A refusal of `item-facts` or `item-order`: exit 3 with `{ version, error, reply, refused }`, `refused` one of `invalid-argument` and `run-typed-there`. The probe passes it on as `code: "refused"`;
// a failure with no `refused` (an unknown verb or option) reads there as another pack version.
class ItemRefusal extends LoopUsageError {
  constructor(message, refused) { super(message); this.name = 'ItemRefusal'; this.refused = refused; }
}
const invalid = (message) => new ItemRefusal(message, 'invalid-argument');

function itemRoadmapOf(opts) {
  const roadmap = opts.value['--roadmap'] ?? 'default';
  if (roadmap !== 'default' && !isRoadmapName(roadmap)) throw invalid(`--roadmap names no roadmap: ${JSON.stringify(roadmap)}`);
  return roadmap;
}

function itemIdOf(id) {
  if (!isChangeId(id)) throw invalid(`--change needs a change id (a letter or digit, then letters, digits, _, . or -): got ${JSON.stringify(id)}`);
  return id;
}

// `item-facts --roadmap <name> --load-limit <p> --change <id>...` (D-7): reads that clone's run file and facts and writes nothing.
function itemFactsCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap', '--load-limit'], multi: ['--change'] });
  if (opts.positional.length) throw new LoopUsageError(`item-facts takes no word; ${USAGE}`);
  const roadmap = itemRoadmapOf(opts);
  const ids = (opts.many['--change'] ?? []).map(itemIdOf);
  const { limit, load } = settingsOf(ctx, opts);
  const start = rootOf(ctx.cwd);
  const at = Date.now();
  const run = afterEnd(readRun(runFilePath(start, roadmap)), at);
  const { live, pending } = placesHeld(run, at);
  const wakes = new Map(wakeDue(run, { ...localFacts(start, run, ctx.env), load, limit }, at).map(({ id, key }) => [id, key]));
  // `live`: its claim here is live; `counted`: it is one of `taken` (D-14).
  const holds = (id) => ({ live: liveClaim(run.claims[id], at), counted: liveClaim(run.claims[id], at) || (Object.hasOwn(run.orders, id) && orderCounted(run, id, run.orders[id], at)) });
  const items = Object.fromEntries(ids.map((id) => [id, { marker: run.items[id]?.marker ?? null, claimedAt: run.orders[id]?.claimedAt ?? null, wake: wakes.get(id) ?? null, ...holds(id) }]));
  return { code: 0, stdout: json({ version: 1, load, taken: live + pending, ran: typeof run.session === 'string' && run.ended === null, items }), stderr: '' };
}

// `item-order --roadmap <name> --change <id> --marker <m> --session <s> --places <n>` (D-7): the one write another machine's run makes here, under the file's lock.
function itemOrderCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap', '--change', '--marker', '--session', '--places'] });
  const needed = ['--change', '--marker', '--session', '--places'];
  if (opts.positional.length || needed.some((flag) => opts.value[flag] === undefined)) throw new LoopUsageError(`item-order needs ${needed.join(', ')}; ${USAGE}`);
  const roadmap = itemRoadmapOf(opts);
  const id = itemIdOf(opts.value['--change']);
  const marker = opts.value['--marker'];
  if (!/^[0-9a-f]{16}$/.test(marker)) throw invalid(`--marker needs 16 hexadecimal digits: got ${JSON.stringify(marker)}`);
  const session = opts.value['--session'];
  if (session === '') throw invalid('--session needs the id of a session');
  const places = placesOf(opts.value['--places']);
  const start = rootOf(ctx.cwd);
  const file = runFilePath(start, roadmap);
  const now = new Date().toISOString();
  updateRun(file, (read) => {
    refuseTypedRun(read, roadmap, file);
    const run = afterEnd(read);
    if (read.ended !== null) delete run.claims[id]; // the ended run's items are gone, so no marker says the claim is this session's (D-13)
    if (!run.queue.includes(id)) run.queue.push(id);
    const same = run.items[id]?.marker === marker && run.orders[id]?.session === session;
    if (!same) {
      if (run.items[id] && run.items[id].marker !== marker) delete run.claims[id]; // the old session's claim has no live session behind it
      run.items[id] = { session, marker, at: now, refused: null, lost: null };
      run.orders[id] = { at: now, session, claimedAt: null };
    }
    if (run.session === null) run.places = places;
    run.stopping = false; // the next order clears the flag of a stop (D-15)
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, ordered: id }), stderr: '' };
}

// A run typed on this machine that has not ended: no other machine's run writes its file.
function refuseTypedRun(run, roadmap, file) {
  if (typeof run.session === 'string' && run.ended === null) {
    throw new ItemRefusal(`a run of the roadmap ${roadmap} typed on this machine has not ended (${file}); /devkit roadmap stop typed here, or deleting that file, clears it`, 'run-typed-there');
  }
}

// `item-stop --roadmap <name> --change <id>...` (D-15): sets `stopping` in a run under way that records one of the ids and is not stopping yet, and answers with the named ids whose claim is live.
function itemStopCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap'], multi: ['--change'] });
  if (opts.positional.length) throw new LoopUsageError(`item-stop takes no word; ${USAGE}`);
  const roadmap = itemRoadmapOf(opts);
  const ids = (opts.many['--change'] ?? []).map(itemIdOf);
  const file = runFilePath(rootOf(ctx.cwd), roadmap);
  const flags = (run) => isConducted(run) && !run.stopping && ids.some((id) => Object.hasOwn(run.items, id));
  let run = readRun(file);
  refuseTypedRun(run, roadmap, file);
  if (flags(run)) { // the file is written only when the flag is to be set
    run = updateRun(file, (cur) => {
      refuseTypedRun(cur, roadmap, file);
      if (flags(cur)) cur.stopping = true;
      return cur;
    }, { sleep: ctx.lockSleep });
  }
  const at = Date.now();
  return { code: 0, stdout: json({ version: 1, live: ids.filter((id) => liveClaim(run.claims[id], at)) }), stderr: '' };
}

// `item-anyway --roadmap <name> --load-limit <p> --places <n> --ordered <ids> --unordered <ids>` (D-16), each list comma separated and `-` when empty: sets `anyway` to the named ids that this
// machine's load holds now and answers with them. An ordered id has a `load` hold or queue entry; an unordered one needs the load at the limit or above and a place left for it.
function itemAnywayCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap', '--load-limit', '--places', '--ordered', '--unordered'] });
  if (opts.positional.length || ['--places', '--ordered', '--unordered'].some((flag) => opts.value[flag] === undefined)) throw new LoopUsageError(`item-anyway needs --places, --ordered and --unordered; ${USAGE}`);
  const roadmap = itemRoadmapOf(opts);
  const listOf = (text) => (text === '-' ? [] : text.split(',').map(itemIdOf));
  const ordered = listOf(opts.value['--ordered']);
  const unordered = listOf(opts.value['--unordered']);
  const places = placesOf(opts.value['--places']);
  const { limit, load } = settingsOf(ctx, opts);
  const file = runFilePath(rootOf(ctx.cwd), roadmap);
  refuseTypedRun(readRun(file), roadmap, file);
  const at = Date.now();
  let named = [];
  updateRun(file, (read) => {
    refuseTypedRun(read, roadmap, file);
    const run = afterEnd(read, at);
    named = ordered.filter((id) => run.holds[id]?.kind === 'load' || run.queued[id]?.why === 'load');
    if (load >= limit) {
      const { live, pending } = placesHeld(run, at);
      // Each share comes off once: a named ordered id the file already counts, as a claim or a pending order, is in `live` or `pending`.
      const counted = (id) => liveClaim(run.claims[id], at) || (Object.hasOwn(run.orders, id) && orderCounted(run, id, run.orders[id], at));
      let left = places - live - pending - named.filter((id) => !counted(id)).length;
      for (const id of unordered) {
        if (named.includes(id)) continue; // an id of both lists, named as ordered
        // What the file holds for an unordered id is an old session's, which the order's write replaces: its own share.
        const own = counted(id) ? 1 : 0;
        if (left + own < 1) continue;
        named.push(id);
        left += own - 1;
      }
    }
    run.anyway = named;
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, anyway: named }), stderr: '' };
}

function placesOf(text) {
  if (!/^\d{1,2}$/.test(text) || Number(text) < 1) throw invalid(`--places needs a whole number from 1 to 99: got ${JSON.stringify(text)}`);
  return Number(text);
}

// The one write `conduct` makes on another machine (item-sessions-other-machines D-9 step 4): `item-order` in the run file of that machine's clone. Returns null once the machine says it
// wrote the order, else `{ error, unknown }` with its words: an answer with a `code` wrote nothing, any other failure is unknown (D-20). `remote` is the item's `{ host, folder, places }` record.
export function orderRemote(remote, { roadmap, id, marker, session, wanted, ssh }) {
  const answer = askMachine(remote, 'item-order', [remote.folder, wanted, roadmap, id, marker, session, String(remote.places)], { ssh });
  if (!answer.ok) return { error: answer.error, unknown: answer.code === undefined };
  return answer.data.ordered === id ? null : { error: 'the machine did not confirm the order', unknown: true };
}

// Why a machine the `machines` setting no longer holds is not asked.
const NOT_LISTED = 'it is not in your machines setting';

// The ids of each machine that holds one of the remote `ids` of a run, by the host its record names, in the order given.
function idsByHost(run, ids) {
  const hosts = new Map();
  for (const id of ids) hosts.set(run.items[id].remote.host, [...(hosts.get(run.items[id].remote.host) ?? []), id]);
  return hosts;
}

// The one call of a verb that answers with a list, on the machine the setting holds for `host` (D-15, D-16): `{ list }`, else `{ error }` with why it was not reached.
function askListed(machines, host, verb, argsOf, field, ssh) {
  const entry = machines.find((m) => m.host === host);
  if (!entry) return { error: NOT_LISTED };
  const answer = askMachine(entry, verb, [entry.folder, packVersion(), ...argsOf(entry)], { ssh });
  if (!answer.ok) return { error: answer.error };
  return Array.isArray(answer.data[field]) ? { list: answer.data[field] } : { error: `the answer of ${verb} holds no ${field}` };
}

// The remote items a stop reaches (D-15): ordered here and not over.
const stopIdsOf = (run, over) => run.queue.filter((id) => isChangeId(id) && run.items[id]?.remote && Object.hasOwn(run.orders, id) && !over(id));

// The stop sent to the listed machines, one `item-stop` call per host: `{ lines, live }`, a line for each machine not known to be stopped and whether a claim is live on one that answered.
// An order that may still be on its way is said too, so no end is recorded before it lands (D-20, U7); it is judged before the flag is sent.
function stopRemote(run, ids, { machines, roadmap, lang, ssh }) {
  const out = { lines: [], live: false };
  const command = `${roadmapCommandOf(roadmap)} stop`;
  const onItsWay = idsByHost(run, ids.filter((id) => orderInFlight(run.orders[id])));
  for (const [host, held] of idsByHost(run, ids)) {
    const said = askListed(machines, host, 'item-stop', () => [roadmap, ...held], 'live', ssh);
    if (said.error !== undefined) out.lines.push(render(lang, 'roadmap-stop-unsent', { machine: host, error: said.error, list: held.join(', '), command }));
    else if (said.list.length > 0) out.live = true;
  }
  for (const [host, held] of onItsWay) out.lines.push(render(lang, 'roadmap-stop-in-flight', { machine: host, list: held.join(', '), command }));
  return out;
}

// The facts `orderReady` and `wakeDue` read for each remote id of a run (D-9 steps 1 and 2) and the hooks folder of each machine's pack, from one read of each machine that holds an item with a live session:
// `{ facts: Map id -> { host, load, free, claimedAt, wake, marker, live, counted } | null, hooks: Map id -> folder, entries: Map id -> the setting's entry, silent: [{ machine, error }], left: [{ machine, ids }] }`.
// A machine is reached only by the setting's entry for the recorded host (D-17): one the setting does not hold is in `left` and, as one that does not answer as the run needs (D-2), gives null for each of its ids.
// `free` is the entry's places less those taken there, negative when more are taken. A fact of an item speaks for it only under its marker (D-14).
function remoteFactsOf(run, ids, { machines, roadmap, limit, ssh }) {
  const groups = new Map();
  const out = { facts: new Map(), hooks: new Map(), entries: new Map(), silent: [], left: [] };
  for (const [host, held] of idsByHost(run, ids)) {
    const entry = machines.find((m) => m.host === host);
    if (entry) groups.set(host, { entry, ids: held });
    else {
      out.left.push({ machine: host, ids: held });
      for (const id of held) out.facts.set(id, null);
    }
  }
  if (groups.size === 0) return out;
  const answers = remoteAnswersOf([...groups.values()], { roadmap, limit, wanted: packVersion(), ssh });
  for (const { entry, ids: held } of groups.values()) {
    const answer = answers.get(entry.host);
    const verdict = packVerdictOf(answer);
    const data = answer?.data;
    const whole = verdict.ok && Number.isFinite(data.load) && Number.isFinite(data.taken);
    if (!whole) {
      out.silent.push({ machine: entry.host, error: verdict.ok ? 'the answer holds no load and places' : (verdict.params.error ?? answer?.error ?? verdict.why) });
      for (const id of held) out.facts.set(id, null);
      continue;
    }
    for (const id of held) {
      const item = data.items?.[id];
      const mine = item?.marker === run.items[id].marker;
      out.facts.set(id, { host: entry.host, load: data.load, free: entry.places - data.taken, claimedAt: mine ? (item.claimedAt ?? null) : null, wake: mine ? (item.wake ?? null) : null, marker: item?.marker ?? null, live: item?.live === true, counted: item?.counted === true });
      out.hooks.set(id, verdict.hooks);
      out.entries.set(id, entry);
    }
  }
  return out;
}

// The sweep of one run file, written only when it changes something (D-18), used by `conduct`.
function sweepOne(r, ctx, sweep) {
  if (JSON.stringify(sweepRun(structuredClone(r.run), sweep)) !== JSON.stringify(r.run)) updateRun(r.file, (cur) => sweepRun(cur, sweep), { sleep: ctx.lockSleep });
}

// The hand-off of a delegated hold (D-28): the mark of the hand-off is written and the record-delegated action is returned.
function delegatedAction(file, id, h, now, ctx) {
  updateRun(file, (cur) => { if (cur.holds[id]?.kind === 'delegated') cur.holds[id].params = { ...cur.holds[id].params, handedAt: now }; return cur; }, { sleep: ctx.lockSleep });
  return { kind: 'record-delegated', change: id, gate: h.params.gate, quote: h.params.quote, line: h.params.line, who: h.params.who };
}

const unhandedDelegated = (r, id, h, at) => h.kind === 'delegated' && !liveClaim(r.run.claims[id], at);

// The sweep and the first delegated hold not yet handed, on the one run file it is given; it tests no `task` (D-6): returns the record-delegated action or null.
function sweepAndDelegate(r, ctx, sweep, { at, now }) {
  sweepOne(r, ctx, sweep);
  const run = readRun(r.file);
  for (const [id, h] of Object.entries(run.holds)) {
    if (unhandedDelegated({ run }, id, h, at) && !h.params?.handedAt) return delegatedAction(r.file, id, h, now, ctx);
  }
  return null;
}

// The ids of the roadmap's lines that wait for their `after:`.
function waitingIdsOf(start, roadmap, { archived, open }) {
  const mine = listRoadmaps(start).roadmaps.find((x) => x.name === roadmap);
  if (!mine) return new Set();
  return new Set(classifyLines(mine.rounds, { archived, open, previous: new Set(), declared: {} }).filter((l) => l.cls === 'waiting').map((l) => l.id));
}

// `conduct --roadmap <name> --session <id>` (D-6): the run's session's turn: the sweep, the end, the train, the orders and the wake-ups of its own roadmap.
function conductCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--roadmap', '--session', '--lang', '--load-limit', '--machines'] });
  if (opts.positional.length || !opts.value['--session']) throw new LoopUsageError(`conduct needs --session; ${USAGE}`);
  const listed = machinesOf(opts, normalizeLang(opts.value['--lang']));
  if (listed.reply) return listed.reply;
  const session = opts.value['--session'];
  const { lang, limit, load } = settingsOf(ctx, opts);
  const say = (key, params) => render(lang, key, params);
  const start = rootOf(ctx.cwd);
  const { roadmap } = targetOf(opts, ctx, start, { rounds: false });
  const file = runFilePath(start, roadmap);
  const now = new Date().toISOString();
  const at = Date.parse(now);
  const actions = [];
  const lines = [];
  const finish = (end = null) => ({ code: 0, stdout: `${runLineOf(roadmap, readRun(file))}${json({ version: 1, actions, lines, end })}`, stderr: '' });
  if (!isConducted(readRun(file))) return finish();
  const archived = new Set([...archivedOnDefault(start, { env: ctx.env, gh: ctx.gh })]);
  // An open line that cannot be read gets no order and no wake-up. Its error, read once per call, is kept to be said at the end.
  const unreadable = new Map();
  const readErrorOf = (id) => {
    if (!unreadable.has(id)) unreadable.set(id, readAction(start, id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh }).error);
    return unreadable.get(id);
  };
  let remote = null; // the facts of the items on other machines, read once per call after the train step (D-9)
  const factsOf = (run) => {
    const f = localFacts(start, run, ctx.env);
    for (const id of archived) f.archived.add(id);
    return { ...f, load, limit, ...(remote ? { remote: remote.facts } : {}), readError: (id) => (f.open.has(id) ? readErrorOf(id) : undefined) };
  };
  // Each change's action is read once per call, for the sweep and for the titles; null when the change cannot be read.
  const read = new Map();
  const actionOf = (id) => {
    if (!read.has(id)) {
      try { read.set(id, nextAction(ctx.cwd, id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh })); } catch { read.set(id, null); }
    }
    return read.get(id);
  };
  const waiting = (id) => { const a = actionOf(id); return a === null || (a.kind === 'end' && a.end?.state === 'waiting-on-github'); };
  const isOver = (run, id, gone) => gone.has(id) || run.holds[id]?.kind === 'archived' || run.holds[id]?.kind === 'skipped';
  // The task key the change's requirements record, live or archived (session-titles-show-stage D-14); null when there is none to read.
  const keyOf = (id) => {
    try { return recordedTask(readRequirements({ root: locate(start, id).root, id }))?.key ?? null; } catch { return null; }
  };
  // The title of an idle item's session (session-titles-show-stage D-10): by its hold first, then its order. A hold of its own drive gives none.
  const titlesOf = (run) => {
    const gone = factsOf(run).archived;
    return (id) => {
      const held = run.holds[id];
      if (isOver(run, id, gone)) return sessionTitleOf({ mark: TITLE_MARK.done, machine: itemMachineOf(run, id), stage: 'retro', key: keyOf(id), id, lang });
      if (held?.kind === 'github' || held?.kind === 'boarded') return actionOf(id)?.sessionTitle ?? null;
      if (held?.kind === 'blocked' && ['train-red', 'live-docs-red'].includes(held.params?.why)) return withMark(run.titles[id]?.title, TITLE_MARK.person);
      return held || Object.hasOwn(run.orders, id) ? null : waitingTitleOf(id, lang, itemMachineOf(run, id));
    };
  };
  // 1 and 2: the sweep and the delegated hold to record.
  const standingTrain = readRun(runFilePath(start)).train;
  const trainBusy = trainClaimBusy(standingTrain, { trainAtWork: trainAtWorkOf(start, ctx.env, at) }, at) || standingTrain?.hold?.kind === 'github';
  const before = readRun(file);
  const delegated = sweepAndDelegate({ name: roadmap, file, run: before }, ctx, { archived: new Set([...archived, ...factsOf(before).archived]), waiting, now: at, trainBusy }, { at, now });
  let run = readRun(file);
  // The renames of the idle item sessions, recorded before they are printed, also on the turn of a delegated gate and on the run's last one.
  if (renamesDue(run, titlesOf(run), at).length > 0) {
    let renamed = [];
    updateRun(file, (cur) => {
      renamed = renamesDue(cur, titlesOf(cur), at).filter((due) => giveTitle(cur, due.id, due.to, due.title, now));
      return cur;
    }, { sleep: ctx.lockSleep });
    for (const { id, to, title } of renamed) actions.push({ kind: 'rename', change: id, to, title });
    run = readRun(file);
  }
  if (delegated) { actions.push(delegated); return finish(); }
  // 3: the end.
  const over = (id) => isOver(run, id, factsOf(run).archived);
  const queue = run.queue.filter(isChangeId);
  const ended = (why) => {
    updateRun(file, (cur) => { endRun(cur, why, now); return cur; }, { sleep: ctx.lockSleep });
    return finish({ why, reply: say(`roadmap-ended-${why}`) });
  };
  // A stopping run: the flag is sent to the listed machines again on every turn (D-15), and the end is recorded once nothing is live or on its way.
  const stoppingTurn = () => {
    const far = stopRemote(run, stopIdsOf(run, over), { machines: listed.machines, roadmap, lang, ssh: ctx.ssh });
    lines.push(...far.lines);
    const busy = Object.values(run.claims).some((c) => liveClaim(c, at)) || trainClaimBusy(standingTrain, { trainAtWork: trainAtWorkOf(start, ctx.env, at) }, at);
    return !busy && !far.live && far.lines.length === 0 ? ended('stopped') : finish();
  };
  if (run.stopping) return stoppingTurn();
  if (queue.every(over)) return ended('done');
  // 4: the train, first, for this session, only while it is free.
  const facts = factsOf(run);
  let trainFirst = false;
  if (trainReady(facts, at)) {
    updateRun(runFilePath(start), (cur) => {
      if (trainClaimBusy(cur.train, { trainAtWork: trainAtWorkOf(start, ctx.env, at) }, at)) return cur;
      cur.train = { claim: { session, at: now, heartbeat: now }, hold: null };
      clearHandedMarks(cur);
      trainFirst = true;
      return cur;
    }, { sleep: ctx.lockSleep });
    if (trainFirst) { dropOldRefusals(start, ctx.env, at); actions.push({ kind: 'train', change: null }); return finish(); }
  }
  // 5: the orders, recorded before they are printed. The machines that hold an item with a live session are read once (D-9).
  const remoteIds = run.queue.filter((id) => isChangeId(id) && run.items[id]?.remote);
  remote = remoteFactsOf(run, remoteIds.filter((id) => sessionOfItem(run, id) !== null && !over(id)), { machines: listed.machines, roadmap, limit, ssh: ctx.ssh });
  for (const { machine, error } of remote.silent) lines.push(say('roadmap-order-machine-silent', { machine, error }));
  for (const { machine, ids } of remote.left) lines.push(say('roadmap-machine-left', { machine, list: ids.join(', '), command: roadmapCommandOf(roadmap, run.items[ids[0]].round ?? null) }));
  // The marked orders of earlier turns are asked about first, with the facts just read (D-20, U5). A first order found under the item's marker arrived; a first one not found there is read by `orderReady` as none.
  // An order marked `resend` is written again with its recorded marker and session, before the new orders and with no load or place rule (D-15), but for a first one that did not arrive.
  const mine = (id) => remote.facts.get(id)?.marker === run.items[id].marker;
  const found = remoteIds.filter((id) => firstUnconfirmed(run.orders[id]) && run.orders[id].resend !== true && run.orders[id].session === run.items[id].session && remote.facts.get(id) && mine(id));
  const resending = new Set(remoteIds.filter((id) => run.orders[id]?.resend === true && remote.facts.get(id) && !(firstUnconfirmed(run.orders[id]) && !mine(id))));
  const messageFor = (id) => itemMessageOf({ roadmap, id, marker: run.items[id].marker, hooks: remote.hooks.get(id) ?? HOOKS_DIR, lang, limit, remote: remote.hooks.has(id) });
  const orderAction = (id) => ({ kind: 'order', change: id, to: run.items[id].session, message: messageFor(id), summary: `devkit: ${id} may go on` });
  const fromFar = new Set(); // the ids whose message below is for a session on another machine
  // A confirmation, under the lock (U4): only the call that takes a mark off an order says its message. The permission of start anyway ends there too (D-16).
  const confirm = (id) => {
    let taken = false;
    updateRun(file, (cur) => {
      const order = cur.orders[id];
      taken = order?.unconfirmed !== undefined || order?.resend === true;
      if (!taken) return cur;
      delete order.unconfirmed;
      delete order.resend;
      order.at = now;
      cur.anyway = cur.anyway.filter((x) => x !== id);
      return cur;
    }, { sleep: ctx.lockSleep });
    return taken;
  };
  // A claim of this session that is live there needs no message.
  const sayUnlessDriven = (id) => { if (!(remote.facts.get(id).live && mine(id))) { fromFar.add(id); actions.push(orderAction(id)); } };
  for (const id of found) if (confirm(id)) sayUnlessDriven(id);
  const waitingIds = waitingIdsOf(start, roadmap, { archived: new Set([...archived, ...facts.archived]), open: facts.open });
  const withWaiting = (f) => ({ ...f, waiting: waitingIds, resending, trainFirst: false });
  run = readRun(file);
  let ordered = [];
  const earlier = new Map(); // the order each ordered id already had, kept for a write that is refused
  if (orderReady(run, withWaiting(factsOf(run)), at).length > 0) { // the file is written only when there is an order to record
    updateRun(file, (cur) => {
      ordered = orderReady(cur, withWaiting(factsOf(cur)), at);
      for (const id of ordered) {
        const before = cur.orders[id];
        earlier.set(id, before);
        const order = { at: now, session: cur.items[id].session, claimedAt: null };
        // An order for another machine is marked before that machine is asked; a redo keeps its time, so the mark says it held one (U1).
        if (remote.hooks.has(id)) {
          const first = !before || (firstUnconfirmed(before) && remote.facts.get(id).marker !== cur.items[id].marker);
          Object.assign(order, { at: first ? now : before.at, unconfirmed: now });
        }
        cur.orders[id] = order;
      }
      return cur;
    }, { sleep: ctx.lockSleep });
  }
  run = readRun(file);
  const putBack = (cur, id, before) => { if (before) cur.orders[id] = before; else delete cur.orders[id]; };
  // One write of an order on the item's machine (U1 to U4). `before` is what this clone held for it, put back when nothing is written or the machine refuses. True once confirmed by this call.
  const writeOrder = (id, before) => {
    let stamp = null;
    updateRun(file, (cur) => {
      stamp = null;
      const order = cur.orders[id];
      if (!order || order.session !== cur.items[id]?.session || (order.unconfirmed === undefined && order.resend !== true)) return cur;
      if (cur.stopping || cur.ended !== null) {
        if (order.unconfirmed === now) putBack(cur, id, before);
        return cur;
      }
      stamp = new Date().toISOString();
      if (firstUnconfirmed(order)) order.at = stamp;
      order.unconfirmed = stamp;
      return cur;
    }, { sleep: ctx.lockSleep });
    if (stamp === null) return false;
    const failed = orderRemote(remote.entries.get(id), { roadmap, id, marker: run.items[id].marker, session: run.items[id].session, wanted: packVersion(), ssh: ctx.ssh });
    if (failed === null) return confirm(id);
    const machine = run.items[id].remote.host;
    if (failed.unknown) lines.push(say('roadmap-order-unconfirmed', { id, machine, error: failed.error }));
    else {
      updateRun(file, (cur) => { if (cur.orders[id]?.unconfirmed === stamp) putBack(cur, id, before); return cur; }, { sleep: ctx.lockSleep });
      lines.push(say('roadmap-order-unwritten', { id, machine, error: failed.error }));
    }
    return false;
  };
  for (const id of resending) if (writeOrder(id, run.orders[id])) sayUnlessDriven(id);
  for (const id of ordered) {
    if (!remote.hooks.has(id)) actions.push(orderAction(id));
    else if (writeOrder(id, earlier.get(id))) { fromFar.add(id); actions.push(orderAction(id)); }
  }
  run = readRun(file);
  // A stop typed while this call wrote on another machine: no message goes there, and the flag follows the order at once (U7).
  const wroteFar = resending.size + found.length > 0 || ordered.some((id) => remote.hooks.has(id));
  if ((run.stopping || run.ended !== null) && wroteFar) {
    for (let i = actions.length - 1; i >= 0; i -= 1) if (actions[i].kind === 'order' && fromFar.has(actions[i].change)) actions.splice(i, 1);
    return run.stopping ? stoppingTurn() : finish();
  }
  // 6: the wake-ups.
  let woken = [];
  // An item ordered in this call gets no wake-up in it: the order's message is that turn's (D-14).
  const wakesOf = (r) => wakeDue(r, factsOf(r), at).filter(({ id }) => !ordered.includes(id) && !resending.has(id) && !found.includes(id));
  if (wakesOf(run).length > 0) {
    updateRun(file, (cur) => {
      woken = wakesOf(cur);
      for (const { id, key } of woken) cur.wakes[id] = { at: now, key };
      return cur;
    }, { sleep: ctx.lockSleep });
  }
  run = readRun(file);
  for (const { id } of woken) actions.push({ kind: 'wake', change: id, to: run.items[id].session, message: messageFor(id), summary: `devkit: ${id} may go on` });
  // 7: a ready item the load holds is said, with the load and the limit.
  if (ordered.length === 0) { // it names no item on another machine: each reads as a machine that did not answer (D-10)
    const [held] = orderReady(run, withWaiting({ ...factsOf(run), load: 0, remote: new Map(remoteIds.map((id) => [id, null])) }), at);
    if (held !== undefined) lines.push(`▸ ${say('roadmap-held-unordered', { id: held, load, limit })}`);
  }
  for (const [id, error] of unreadable) if (typeof error === 'string') lines.push(say('roadmap-blocked', { id, why: 'unreadable', error }));
  return finish();
}

// `tick-recorded --change <id> --gate <g>` (D-6 rule 2): the run's session recorded the delegated gate, so the hold goes and the next `conduct` may order the item.
function tickRecordedCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--gate', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || !opts.value['--gate'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const gate = opts.value['--gate'];
  let cleared = false;
  updateRun(runFileOfChange(rootOf(ctx.cwd), id), (run) => {
    if (run.holds[id]?.kind === 'delegated' && run.holds[id].params?.gate === gate) { delete run.holds[id]; cleared = true; }
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, change: id, gate, cleared }), stderr: '' };
}

// ---------------------------------------------------------------- the drive of one change (helper-conductor D-7)

const AFTER_RECHECK_MS = 30 * 60 * 1000;
const plus = (now, ms) => new Date(Date.parse(now) + ms).toISOString();

// The mark a github hold carries when a merge step waits for the clone's train (D-25, D-34): written by `mergeGate` and `helperEnd`, read by `sweepRun`.
const HELD_FOR_TRAIN = 'train';

const safeGate = (action) => { try { return gateOf(action); } catch { return 'decision'; } };

// The mark a claim keeps of the hold it is taken from: for a hold whose time `changeState` reads (`HELD_TEXT`'s kinds), the time it began and an `after` hold's dependency; else null.
export function heldMarkOf(hold) {
  if (!isObject(hold) || !Object.hasOwn(HELD_TEXT, `held-${hold.kind}`)) return null;
  const since = sinceOf(hold.since) ?? sinceOf(hold.at);
  return since === null ? null : { kind: hold.kind, since, after: hold.kind === 'after' ? hold.params?.after ?? null : null };
}

// The time a held action's hold keeps from the claim's mark: the mark's `since` when it is of the same reason and dependency and earlier than `now`; else null.
export function keptSinceOf(mark, held, now) {
  if (!isObject(mark) || mark.kind !== held.why || (mark.after ?? null) !== (held.after ?? null)) return null;
  const since = sinceOf(mark.since);
  return since !== null && Date.parse(since) < Date.parse(now) ? mark.since : null;
}

// What a conducted run records for the action a change's drive reached, in place on `run` (D-7's table), and what is printed: a wait or an end writes its hold
// (and the owner's line when the owner is needed) and releases the claim; any other action is printed as the change loop gave it. `standing` is
// `readStandingAnswers`' result: a gate it delegates is held `delegated` for the run's session's sweep, never recorded by this drive.
export function helperEnd(run, id, action, { now, standing }) {
  const hold = (kind, extra = {}) => { run.holds[id] = { kind, at: now, recheckAt: null, params: {}, ...extra }; delete run.claims[id]; };
  if (action.kind === 'held') {
    const why = action.held.why;
    const since = keptSinceOf(run.claims[id]?.held, action.held, now); // read before the hold releases the claim
    hold(why, { ...(why === 'after' ? { recheckAt: plus(now, AFTER_RECHECK_MS), params: { after: action.held.after } } : {}), ...(since === null ? {} : { since }) });
    const { sessionTitle, ...kept } = action;
    return { ...kept, kind: 'end', end: { state: 'running', why } };
  }
  if (action.kind === 'end') {
    const { state, why } = action.end;
    if (state === 'waiting-on-github') { hold('github', { recheckAt: plus(now, GITHUB_RECHECK_MS), ...(why === HELD_FOR_TRAIN ? { params: { why: HELD_FOR_TRAIN } } : {}) }); return action; }
    if (state === 'archived') { hold('archived'); return action; }
    if (state === 'blocked' && why === 'not-delivered') { hold('escalated'); return action; } // a stage agent's escalation: its request is written next (D-23)
    if (state === 'blocked') { hold('blocked', { params: { why } }); run.ownerWaits[id] = ownerLine('decision', now, { questions: [action.reply] }); return action; }
    if (state === 'waiting-for-owner') {
      if (why === OWNER_STEP.boarded) { hold('boarded'); return action; }
      const gate = safeGate(action);
      const delegation = standing?.delegations?.[gate];
      if (delegation) {
        hold('delegated', { params: { gate, quote: delegation.quote, line: delegation.line, who: delegation.who } });
        return { ...action, delegated: { gate, quote: delegation.quote, line: delegation.line, who: delegation.who } };
      }
      run.ownerWaits[id] = ownerLine(gate, now);
      hold('owner');
      return { ...action, gate };
    }
    delete run.claims[id];
    return action;
  }
  if (run.claims[id]) delete run.claims[id].held; // work handed to the session: the hold's time ends here
  const { sessionTitle, ...kept } = action;
  return action.kind === 'grill' ? { ...kept, standing, conducted: true } : kept;
}

// The sentence every `agent` action of a conducted run carries (D-25): the test commands go through `test-run`, and the runner gets the run's files-at-once cap. Fixed for fixed caps.
export const capSentence = (id, caps, hooks = HOOKS_DIR) => `Tests on this machine are capped by its devkit roadmap run: run every test command through node ${hooks}/roadmap-loop.mjs test-run --change ${id} --kind gate -- <command>, a whole-suite run with --kind suite, and give the test runner at most ${caps.concurrency} files at once (--concurrency=${caps.concurrency}). Give the command as one quoted argument to run it under sh -c (a pipe, && or a redirection), or as separate words to run that program with no shell.`;
const withCaps = (action, id, run) => (action.kind === 'agent' && typeof action.brief === 'string' ? { ...action, brief: `${action.brief}\n\n${capSentence(id, capacityOf(run))}` } : action);

// The merge steps of the delivery (D-25): a conducted run hands none while the clone's train is under way, and none of an `openspec/`-only pull request before its live documents' tests passed on its head.
const MERGE_STEPS = ['enable-auto-merge', 'merge'];

export function mergeGate(action, id, run, { start, lang, env = process.env }) {
  if (action.kind !== 'session' || !MERGE_STEPS.includes(action.step)) return action;
  const standing = readRun(runFilePath(start)).train;
  const train = trainClaimBusy(standing, { trainAtWork: trainAtWorkOf(start, env) }) ? 'claim' : standing?.hold?.kind === 'github' ? 'hold' : null;
  if (train !== null) {
    const reply = lang === 'pt-BR' ? 'Um trem de entrega está a caminho: o merge espera o fim dele.' : 'A delivery train is under way: the merge waits for its end.';
    return { ...action, kind: 'end', end: { state: 'waiting-on-github', why: HELD_FOR_TRAIN }, params: { id }, reply };
  }
  const head = action.detail?.head;
  const command = readLiveSetting(mainRoot(start)).command;
  if (command === null || action.detail?.openspecOnly !== true || typeof head !== 'string' || run.liveChecked[id]?.head === head) return action;
  return { ...action, step: 'live-check', detail: { ...action.detail, command: ['node', join(HOOKS_DIR, 'roadmap-loop.mjs'), 'live-check', '--change', id, '--head', head] }, progressKey: `${action.stage}/live-check@${head}` };
}

// `live-check --change <id> [--head <sha>]` (D-25, field fact 13): runs the project's `delivery.live` command, the tests that read the live documents, through `test-run` in the change's worktree
// on the pull request's head. A pass records the head as checked; any other exit is the blocked hold `live-docs-red` with its line for the owner. A worktree off the head exits 3 and records nothing.
async function liveCheckCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--head', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  const root = locate(start, id).root;
  const command = readLiveSetting(mainRoot(start)).command;
  if (command === null) throw new LoopUsageError('the project sets no devkit.delivery.live');
  const head = tryGit(root, ['rev-parse', 'HEAD']);
  const wanted = opts.value['--head'];
  if (!wanted || head !== wanted) throw new LoopUsageError(`the worktree ${root} is at ${head || 'no commit'}, not at the pull request's head ${wanted ?? '(not given)'}`);
  const here = fileURLToPath(import.meta.url);
  const child = spawnSync(process.execPath, [here, 'test-run', '--change', id, '--kind', 'gate', '--', command], { cwd: root, env: ctx.env, stdio: ['ignore', 'inherit', 'inherit'] });
  const now = new Date().toISOString();
  const passed = child.status === 0;
  updateRun(runFileOfChange(start, id), (run) => {
    if (passed) run.liveChecked[id] = { head, at: now };
    else {
      run.holds[id] = { kind: 'blocked', at: now, recheckAt: null, params: { why: 'live-docs-red' } };
      run.ownerWaits[id] = ownerLine('decision', now, { questions: [LIVE_RED[lang](id)] });
      delete run.claims[id];
    }
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: passed ? 0 : 3, stdout: json({ version: 1, change: id, head, live: passed ? 'passed' : 'red' }), stderr: '' };
}

const LIVE_RED = {
  en: (id) => `The tests that read the live documents failed on the pull request of ${id}. Say what to do before it merges.`,
  'pt-BR': (id) => `Os testes que leem os documentos vivos falharam no pull request de ${id}. Diga o que fazer antes do merge.`,
};

// An id `open` refuses (`change-loop.mjs open`: its `NAME` rule, and `archive`) can never be opened; the roadmap, the claims and the locks take any `isChangeId` (D-27). The end it
// is given: blocked `cannot-open` with `open`'s own `name-invalid` reply, the owner's line and `declared` entry the session's `reply blocked` would write, and the claim released.
const refusedByOpen = (id) => !NAME.test(id) || id === 'archive';
const nameInvalidEnd = (id, lang, root) => ({
  version: 1, change: id, script: null, root, branch: null, kind: 'end', stage: null, stageTitle: null, end: { state: 'blocked', why: 'cannot-open' }, params: { id }, reply: render(lang, 'name-invalid', { id }),
});
// In the run `run` (held under its lock): the hold, the owner's line and the release of `helperEnd`'s blocked row, and the `declared` entry; returns the printed end.
function recordNameInvalid(run, id, end, now) {
  helperEnd(run, id, end, { now, standing: null });
  run.declared[id] = { state: 'blocked', why: 'cannot-open', params: { error: end.reply }, at: now };
  return end;
}

// What a conducted run does with a change that is not open yet (D-13, D-22): its opening on this machine, as a `start` action carrying the line's request, or a hold: the
// dependency not archived (`after`) or a loaded machine (`load`), the owner's start-anyway aside. The machines setting places nothing: a loaded machine holds the item.
function openingOf(start, id, file, { env, load, limit, gh, run, lang = 'en' }) {
  const name = runFiles(start).find((r) => r.file === file)?.name ?? 'default';
  const mine = listRoadmaps(start).roadmaps.find((r) => r.name === name);
  const archived = archivedOnDefault(start, { env, gh });
  const open = new Set(unfinished(start, { env, gh }).map((u) => u.id));
  const line = classifyLines(mine?.rounds ?? [], { archived, open, previous: new Set(), declared: {} }).find((l) => l.id === id);
  const root = mainRoot(start);
  const base = { version: 1, change: id, script: null, root, branch: null, stage: null, stageTitle: null };
  const waits = (action) => ({ action, hold: action });
  const held = (why, extra) => waits({ ...base, kind: 'held', held: { why, ...extra }, reply: render('en', why === 'load' ? 'session-held-load' : 'session-held-after', why === 'load' ? { id, load, limit } : { id, after: extra.after }), progressKey: `held/${why}` });
  if (line === undefined) return waits({ ...base, kind: 'end', end: { state: 'blocked', why: 'not-on-roadmap' }, params: { id }, reply: `${id} is on no roadmap line.` });
  if (refusedByOpen(id)) return waits(nameInvalidEnd(id, lang, root)); // before the `after` and `load` holds: an id `open` refuses never opens (D-27)
  if (line.cls === 'waiting') return held('after', { after: line.waitsFor });
  if (load >= limit && !run.anyway.includes(id)) return held('load', {});
  return { action: { ...base, kind: 'start', request: requestOf(line), progressKey: 'start' } };
}

// The guard's refusals of an item's session (D-38 (c)): one JSON line `{ at, session, file, reason }` each, in `<git common dir>/devkit/tick-refusals.jsonl`.
const refusalsFile = (start) => { const common = commonDirOf(start); return common === null ? null : join(common, 'devkit', 'tick-refusals.jsonl'); };
const refusalLines = (start) => {
  const file = refusalsFile(start);
  if (file === null || !existsSync(file)) return [];
  const lines = [];
  for (const text of readFileSync(file, 'utf8').split('\n')) {
    try { const l = JSON.parse(text); if (isObject(l) && typeof l.session === 'string' && Number.isFinite(Date.parse(l.at))) lines.push(l); } catch { /* a line that is no refusal */ }
  }
  return lines;
};

// A claim written, the lines older than the claim bound go (they can no longer be at or after any live claim). A file that cannot be read or written is left alone.
function dropOldRefusals(start, env, now) {
  try {
    const file = refusalsFile(start);
    const lines = refusalLines(start);
    const kept = lines.filter((l) => now - Date.parse(l.at) < claimStaleMs(env));
    if (file !== null && existsSync(file)) writeFileSync(file, kept.map((l) => `${JSON.stringify(l)}\n`).join(''));
  } catch { /* the lines stay */ }
}

// A `no-progress` end of a session whose write the guard refused since its claim was taken is the `write-refused` end naming the newest such refusal (D-38 (c)); any other end stays.
function refusedEnd(action, { start, id, session, claim, lang }) {
  if (!session || !claim || action.kind !== 'end' || action.end?.state !== 'blocked' || action.end?.why !== 'no-progress') return action;
  const since = Date.parse(claim.at);
  const newest = refusalLines(start).filter((l) => l.session === session && Date.parse(l.at) >= since).sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
  if (!newest) return action;
  const params = { id, why: 'write-refused', stage: action.params?.stage ?? action.stageTitle ?? '', error: newest.reason };
  return { ...action, end: { state: 'blocked', why: 'write-refused' }, params, reply: render(lang, 'blocked', params) };
}

// What `helper-next` prints of a title (session-titles-show-stage D-9): only the item's own session gets one, when it is a new one; it is recorded under the item's
// `local_` id, the one `conduct` renames.
function titledForItem(run, id, printed, { mine, title, now }) {
  const { sessionTitle, ...kept } = printed;
  return mine && giveTitle(run, id, run.items[id].session, title, now) ? { ...kept, sessionTitle: title } : kept;
}

// The title of the end of an item's drive (session-titles-show-stage D-13), from the run file the command has just written: the last title given to the item's session
// with the mark of that state, recorded; null when the change is no item with a session, no title was recorded, or the session already holds this one.
function endTitleForItem(run, id, now, lang) {
  const session = itemSessionOf(run, id);
  if (session === null) return null;
  const title = markedTitle(run.titles[id]?.title, changeState(null, runFactsOf(run, id, { onRoadmap: true }), { lang, id }));
  return giveTitle(run, id, session, title, now) ? title : null;
}

// Whether `session` is the item's own session (D-9): known by its live claim and its order, not by the `local_` id the host gave.
function ownItemSession(run, id, session, now) {
  return typeof session === 'string' && liveClaim(run.claims[id], Date.parse(now)) && run.claims[id]?.session === session && Object.hasOwn(run.orders, id) && sessionOfItem(run, id) !== null;
}

// `helper-next --change <id> --session <id> [--after <key>]` (D-7): the change loop's reading for a claimed change, on the run
// file of its change, with every end recorded as a hold or an owner line and the claim released. Every call renews the claim's heartbeat and prunes `occupied`
// to the open ids before the place rule runs.
export function helperNext(cwd, id, { env = process.env, lang = 'pt-BR', after = null, session = null, load = 0, limit = DEFAULT_LIMIT, openspec, gh, lockSleep, now = new Date().toISOString() } = {}) {
  const l = normalizeLang(lang);
  const start = findRoot(cwd);
  if (!start) throw new LoopUsageError(`no openspec/ folder found from ${cwd}`);
  const file = runFileOfChange(start, id);
  const standing = readStandingAnswers(mainRoot(start));
  const stoppingEnd = (base = {}) => ({
    version: 1, change: id, script: null, root: null, branch: null, kind: 'end', stage: null, stageTitle: null, end: { state: 'stopping', why: 'stopping' }, params: { id },
    reply: render(l, 'roadmap-stopping'), ...base,
  });
  if (readRun(file).stopping) { // before any new action: the drive ends here and the claim goes
    let printed;
    updateRun(file, (run) => {
      const mine = ownItemSession(run, id, session, now);
      delete run.claims[id];
      printed = titledForItem(run, id, stoppingEnd(), { mine, title: withMark(run.titles[id]?.title, TITLE_MARK.waiting), now });
      return run;
    }, { sleep: lockSleep });
    return printed;
  }
  // The base is fetched once per call, before the change is judged (D-29): the main checkout is not moved, the fetched `origin/<base>` is read.
  const fetchBase = baseFetches();
  const base = mainRoot(start);
  refreshBase(base, defaultBase(base), { env: cleanOf(env), memo: fetchBase });
  const open = localFacts(start, emptyRun(), env).open;
  // A change is open, or done, when a checkout holds its folder (active or archived) or its archive branch, the fetched base holds its folder, or the base archived it: only
  // a change none of these knows is opened (`openingOf`); a checkout's change is read by the change loop, which ends an archived one. One no checkout holds is read from the
  // fetched base alone (D-29): the base's archive ends it archived, its active folder blocks it `base-only` (the loop reads a change only in a checkout), no `nextAction` runs.
  const inCheckout = open.has(id) || knownChange(start, id) !== null;
  const onBase = inCheckout ? null : archivedOnDefault(start, { env, gh }).has(id) ? 'archived'
    : tryGit(base, ['ls-tree', '-d', '--name-only', `refs/remotes/origin/${defaultBase(base)}`, `openspec/changes/${id}`]) !== '' ? 'folder' : null;
  const standIn = onBase === 'archived' ? { kind: 'end', end: { state: 'archived', why: 'archived' }, params: { id }, reply: render(l, 'archived', { id }) }
    : onBase === 'folder' ? { kind: 'end', root: base, branch: null, end: { state: 'blocked', why: 'base-only' }, params: { id, base: defaultBase(base) }, reply: render(l, 'blocked', { id, why: 'base-only', base: defaultBase(base) }) }
      : null;
  const opening = inCheckout || standIn ? null : openingOf(start, id, file, { env, load, limit, gh, run: readRun(file), lang: l });
  const action = standIn ?? opening?.action ?? refusedEnd(nextAction(cwd, id, { env, lang: l, after, openspec, gh, budget: true, fetchBase }), { start, id, session, claim: readRun(file).claims[id], lang: l });
  const facts = opening || standIn ? { part: null, waitsFor: null, notInHead: false, hasProposal: false } : sessionFacts(start, id, action, { env, openspec, gh });
  let printed = action;
  updateRun(file, (run) => {
    // Read before any branch releases the claim.
    const mine = ownItemSession(run, id, session, now);
    let title;
    const settle = () => { printed = titledForItem(run, id, printed, { mine, title, now }); return run; };
    if (run.stopping) {
      delete run.claims[id];
      title = withMark(run.titles[id]?.title, TITLE_MARK.waiting);
      printed = stoppingEnd({ root: action.root ?? null, branch: action.branch ?? null });
      return settle();
    }
    pruneOccupied(run, open);
    if (run.claims[id]) run.claims[id].heartbeat = now;
    if (standIn) { // a change no checkout holds: the base's word, recorded as an opening's hold is
      printed = helperEnd(run, id, standIn, { now, standing });
      if (onBase === 'folder') run.declared[id] = { state: 'blocked', why: 'base-only', params: { base: defaultBase(base) }, at: now };
      return settle();
    }
    if (opening) { // the change is not open yet: its opening, or the hold that says why not (D-13: always on this machine, never `--machine`)
      if (!opening.hold) helperEnd(run, id, opening.action, { now, standing }); // a start is work handed: it drops the claim's mark
      printed = !opening.hold ? action : opening.hold.end?.why === 'cannot-open' ? recordNameInvalid(run, id, opening.hold, now) : helperEnd(run, id, opening.hold, { now, standing });
      return settle();
    }
    const r = sessionDecide({ id, action, ...facts, places: run.places, occupied: run.occupied, queued: run.queued, anyway: run.anyway, load, limit, now, lang: l });
    Object.assign(run, { occupied: r.occupied, queued: r.queued, anyway: r.anyway });
    const gated = mergeGate(r.action, id, run, { start, lang: l, env });
    title = gated.sessionTitle;
    printed = withCaps(helperEnd(run, id, gated, { now, standing }), id, run);
    return settle();
  }, { sleep: lockSleep });
  return printed;
}

function helperNextCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--session', '--lang', '--load-limit', '--after'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const { lang, limit, load } = settingsOf(ctx, opts);
  const action = helperNext(ctx.cwd, id, { env: ctx.env, lang, after: opts.value['--after'] ?? null, session: opts.value['--session'] ?? null, load, limit, openspec: ctx.openspec, gh: ctx.gh, lockSleep: ctx.lockSleep });
  return { code: exitCodeOf(action), stdout: loopOutput(id, action), stderr: '' };
}

// `helper-release --change <id>` (D-7): a drive that cannot go on gives its claim back with no hold.
function helperReleaseCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--session', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  let released = false;
  updateRun(runFileOfChange(rootOf(ctx.cwd), id), (run) => { released = id in run.claims; delete run.claims[id]; return run; }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, change: id, released }), stderr: '' };
}

// ---------------------------------------------------------------- the owner's place (helper-conductor D-8, D-17, D-19)

// The folder of change `id` in its checkout.
function changeDirOf(start, id) {
  const found = locate(start, id);
  const dir = locateChange(found.root, id)?.dir;
  if (!dir) throw new LoopUsageError(`the change ${id} has no folder in ${found.root}`);
  return dir;
}

// A refusal of the request or the answer verb: exit 3 with its code first, the count or the heading it names after.
const refusedRequest = (e) => (e instanceof RequestError ? new LoopUsageError(`${e.code}: ${e.message}`) : e);

// The questions of a request's `## Question` section: one for each non-blank line, bullets and numbers dropped.
const questionsOf = (text) => String(text ?? '').split('\n').map((l) => l.replace(/^\s*(?:[-*]|\d+[.)])\s+/, '').trim()).filter(Boolean);

// `request --change <id> --gate <g> --file <draft>` (D-17, D-19): writes the request file, then records its line for the owner (the questions of a grill, the summary of
// an approval, the request's name) with the `owner` hold, or the `delegated` hold when the standing answers delegate the gate, and releases the claim.
function requestCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--gate', '--file', '--lang', '--load-limit'] });
  const [change, gate, draft] = [opts.value['--change'], opts.value['--gate'], opts.value['--file']];
  if (!change || !gate || !draft || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', change);
  const start = rootOf(ctx.cwd);
  let written;
  try { written = writeRequest({ change: changeDirOf(start, id), gate, file: draft }); } catch (e) { throw refusedRequest(e); }
  const parsed = parseRequest(readFileSync(written.file, 'utf8'));
  const slug = `${written.n}-${gate}`;
  const now = new Date().toISOString();
  const delegation = readStandingAnswers(mainRoot(start)).delegations[gate];
  let title = null;
  updateRun(runFileOfChange(start, id), (run) => {
    if (delegation) {
      run.holds[id] = { kind: 'delegated', at: now, recheckAt: null, params: { gate, quote: delegation.quote, line: delegation.line, who: delegation.who, request: slug } };
      delete run.ownerWaits[id];
    } else {
      run.ownerWaits[id] = { ...(run.ownerWaits[id] ?? ownerLine(gate, now)), gate, questions: questionsOf(parsed.question), request: slug, summary: parsed.summary ?? null };
      if (run.holds[id]?.kind === 'escalated') run.holds[id].params = { ...run.holds[id].params, request: slug };
      else run.holds[id] = { kind: 'owner', at: now, recheckAt: null, params: {} };
    }
    delete run.claims[id];
    title = endTitleForItem(run, id, now, normalizeLang(opts.value['--lang']));
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, change: id, gate, request: slug, delegated: Boolean(delegation), ...(typeof title === 'string' ? { sessionTitle: title } : {}) }), stderr: '' };
}

// `owner-wait --change <id> --gate <g> --question <q>...` (D-7): the exit of a drive that needs the owner for what nothing settles: one line with those questions, the `owner` hold,
// and the claim released. A drive that writes a request file uses `request`, which does the same and names the file.
function ownerWaitCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--gate', '--lang', '--load-limit'], multi: ['--question'] });
  const gate = opts.value['--gate'];
  if (!opts.value['--change'] || !gate || opts.positional.length) throw new LoopUsageError(USAGE);
  if (!GATE_IDS.includes(gate)) throw new LoopUsageError(`${gate} is not a gate id (${GATE_IDS.join(', ')})`);
  const id = changeIdOf('--change', opts.value['--change']);
  const now = new Date().toISOString();
  let title = null;
  updateRun(runFileOfChange(rootOf(ctx.cwd), id), (run) => {
    run.ownerWaits[id] = ownerLine(gate, now, { questions: opts.many['--question'] ?? [] });
    run.holds[id] = { kind: 'owner', at: now, recheckAt: null, params: {} };
    delete run.claims[id];
    title = endTitleForItem(run, id, now, normalizeLang(opts.value['--lang']));
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, change: id, gate, questions: (opts.many['--question'] ?? []).length, ...(typeof title === 'string' ? { sessionTitle: title } : {}) }), stderr: '' };
}

// `answer --change <id> --request <n> --by owner|delegated [--line <k>] --words <text>` (D-17): the one writer of an answer file.
function answerCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--request', '--by', '--line', '--words', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || !opts.value['--request'] || !opts.value['--by'] || opts.value['--words'] === undefined || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const start = rootOf(ctx.cwd);
  let written;
  try { written = writeAnswer({ change: changeDirOf(start, id), n: opts.value['--request'], by: opts.value['--by'], line: opts.value['--line'] ?? null, words: opts.value['--words'] }); } catch (e) { throw refusedRequest(e); }
  const reopened = reopenIfEscalated(start, id, Number(opts.value['--request']), written.file);
  return { code: 0, stdout: json({ version: 1, change: id, request: Number(opts.value['--request']), file: written.file, ...(reopened ? { reopened: true } : {}) }), stderr: '' };
}

// The answer to an escalated request (D-23) is also a new item of `requirements.md` under `## Reopened`, in the same call: `- <question> → <answer> (source: <answer file>)`.
function reopenIfEscalated(start, id, n, answerFile) {
  const held = readRun(runFileOfChange(start, id)).holds[id];
  if (held?.kind !== 'escalated' || typeof held.params?.request !== 'string' || Number(held.params.request.split('-')[0]) !== n) return false;
  const dir = changeDirOf(start, id);
  const request = parseRequest(readFileSync(join(dir, 'requests', `${held.params.request}.md`), 'utf8'));
  const answer = readAnswer({ change: dir, n });
  if (!request.ok || !answer) return false;
  const one = (text) => String(text).replace(/\s+/g, ' ').trim();
  const item = `- ${questionsOf(request.question).map(one).join(' ')} → ${one(answer.words)} (source: requests/${basename(answerFile)})`;
  const file = join(dir, 'requirements.md');
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '# Requirements\n';
  const lines = text.replace(/\s+$/, '').split('\n');
  const at = lines.findIndex((l) => /^##\s+Reopened\s*$/.test(l));
  if (at < 0) lines.push('', '## Reopened', item);
  else {
    let end = at + 1;
    while (end < lines.length && !/^#{1,6}\s/.test(lines[end])) end += 1;
    while (end > at + 1 && lines[end - 1].trim() === '') end -= 1;
    lines.splice(end, 0, item);
  }
  writeFileSync(file, `${lines.join('\n')}\n`);
  return true;
}

// The lines for the owner of every run of the clone, in order: each run's, the default's `@train` first, then its queue's order.
function ownerLinesOf(start) {
  const lines = [];
  for (const { name, file } of runFiles(start)) {
    const run = readRun(file);
    const keys = [...(name === 'default' ? ['@train'] : []), ...run.queue, ...Object.keys(run.ownerWaits).sort()];
    for (const key of [...new Set(keys)]) if (run.ownerWaits[key]) lines.push({ roadmap: name, change: key, ...run.ownerWaits[key] });
  }
  return lines;
}

// The words of a line (D-8): `roadmap-gate`, for a change or the train.
function lineMessage(line, lang) {
  return render(lang, 'roadmap-gate', { id: line.change === '@train' ? (lang === 'pt-BR' ? 'o trem' : 'the train') : line.change, gate: line.gate });
}

// `owner-waits [--session <id>]` (D-8): the lines as JSON; with a session each is marked shown to it (and `new` says it was not before).
function ownerWaitsCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--session', '--lang', '--load-limit'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  const session = opts.value['--session'];
  const lines = ownerLinesOf(start).map((l) => ({ ...l, message: lineMessage(l, lang), new: session === undefined ? false : !l.shown.includes(session) }));
  if (session !== undefined) {
    for (const { file } of runFiles(start)) {
      if (!Object.values(readRun(file).ownerWaits).some((l) => !l.shown.includes(session))) continue;
      updateRun(file, (run) => { for (const l of Object.values(run.ownerWaits)) if (!l.shown.includes(session)) l.shown = [...l.shown, session]; return run; }, { sleep: ctx.lockSleep });
    }
  }
  return { code: 0, stdout: json({ version: 1, lines }), stderr: '' };
}

// `owner-watch --session <id> [--interval <s>]` (D-8): ends, exit 0, when a line exists that the session has not been shown, or when no run is conducted (`no-task`).
async function ownerWatchCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--session', '--lang', '--load-limit', '--interval'] });
  if (!opts.value['--session'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const session = opts.value['--session'];
  const interval = intervalOf(opts.value['--interval']);
  const start = rootOf(ctx.cwd);
  const why = () => (runFiles(start).some(({ file }) => isConducted(readRun(file))) ? (ownerLinesOf(start).some((l) => !l.shown.includes(session)) ? 'line' : null) : 'no-task');
  const home = runFiles(start).find(({ file }) => readRun(file).session === session)?.file ?? runFilePath(start);
  const entry = { pid: process.pid, kind: 'watch', at: new Date().toISOString(), session };
  updateRun(home, (run) => { run.waits.owner = [...(run.waits.owner ?? []), entry]; return run; }, { sleep: ctx.lockSleep });
  try {
    let found = why();
    while (found === null) { await (ctx.sleep ?? realSleep)(interval); found = why(); }
    return { code: 0, stdout: json({ version: 1, ended: found }), stderr: '' };
  } finally {
    updateRun(home, (run) => { run.waits = withoutWaits(run.waits, [{ id: 'owner', ...entry }]); return run; }, { sleep: ctx.lockSleep });
  }
}

// The run file and key of a line a verb names: `--change <id>` or `--change @train` (the default run's).
function lineTarget(opts, start) {
  const change = opts.value['--change'];
  if (change === '@train') return { key: '@train', file: runFilePath(start) };
  return { key: changeIdOf('--change', change), file: runFileOfChange(start, change) };
}

// `answered --change <id|@train> --gate <g>` (D-8): the owner answered in the typed session; the line and the hold go, and the next `conduct` may order the item.
function answeredCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--gate', '--roadmap', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || !opts.value['--gate'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const { key, file } = lineTarget(opts, rootOf(ctx.cwd));
  const gate = opts.value['--gate'];
  let cleared = false;
  updateRun(file, (run) => {
    if (run.ownerWaits[key]?.gate !== gate) return run;
    delete run.ownerWaits[key];
    if (key === '@train') { if (run.train?.hold?.kind === 'owner') run.train.hold = null; } else if (['owner', 'blocked', 'escalated'].includes(run.holds[key]?.kind)) delete run.holds[key];
    cleared = true;
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, change: key, gate, cleared }), stderr: '' };
}

// `pushed --change <id|@train> --gate <g>` (D-8): the line was sent to the host's notification tool; it is never pushed twice.
function pushedCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--gate', '--roadmap', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || !opts.value['--gate'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const { key, file } = lineTarget(opts, rootOf(ctx.cwd));
  let marked = false;
  updateRun(file, (run) => {
    const line = run.ownerWaits[key];
    if (line?.gate === opts.value['--gate']) { line.pushedAt = new Date().toISOString(); marked = true; }
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, change: key, gate: opts.value['--gate'], pushed: marked }), stderr: '' };
}

// `record-delegated --change <id> --gate <g>` (D-8): what the run's session writes for a gate the standing answers delegate: the words with their source, and the answer file of
// the gate's request when it has one. The gate file itself (`approval.md`, `retro.md`) is the session's, through the `ship-change` row, with these words.
function recordDelegatedCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--gate', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || !opts.value['--gate'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const gate = opts.value['--gate'];
  const start = rootOf(ctx.cwd);
  const held = readRun(runFileOfChange(start, id)).holds[id];
  if (held?.kind !== 'delegated' || held.params?.gate !== gate) throw new LoopUsageError(`the change ${id} holds no delegated ${gate}`);
  const { quote, line, who } = held.params;
  const words = `delegated to ${who} in openspec/standing-answers.md:${line}: "${quote}"`;
  let request = null;
  if (typeof held.params.request === 'string') {
    request = Number(held.params.request.split('-')[0]);
    const dir = changeDirOf(start, id);
    if (!readAnswer({ change: dir, n: request })) { try { writeAnswer({ change: dir, n: request, by: 'delegated', line, words }); } catch (e) { throw refusedRequest(e); } }
  }
  return { code: 0, stdout: json({ version: 1, change: id, gate, words, request }), stderr: '' };
}

// ---------------------------------------------------------------- the sibling order (helper-conductor D-20)

const SIBLING_ROOTS = ['plugins/', 'docs/', 'scripts/', 'openspec/specs/'];
const SIBLINGS_MAX = 200;
const DEFAULT_ORDER = 'the second to reach its pull request merges the base first';

// The backticked tokens of one line, in order, each with a trailing `:<n>` or `:<n>-<m>` cut. An unclosed backtick ends the line's scan.
function backtickTokens(line) {
  const tokens = [];
  let at = 0;
  for (;;) {
    const open = line.indexOf('`', at);
    const close = open < 0 ? -1 : line.indexOf('`', open + 1);
    if (close < 0) break;
    tokens.push(line.slice(open + 1, close).replace(/:\d+(?:-\d+)?$/, ''));
    at = close + 1;
  }
  return tokens;
}

// A token with a folder in it that sits under a known root or exists at the base.
const isRepoPath = (token, main) => /^[\w.@-]+(?:\/[\w.@-]+)+\/?$/.test(token) && !token.includes('..') && (SIBLING_ROOTS.some((r) => token.startsWith(r)) || existsSync(join(main, token)));

// The repository paths a `tasks.md` names in backticks: a token with a folder in it that sits under a known root or exists at the base. An unclosed backtick ends its line's scan.
export function pathsOfTasks(text, main) {
  const found = new Set();
  for (const line of String(text ?? '').split(/\r?\n/)) {
    for (const token of backtickTokens(line)) if (isRepoPath(token, main)) found.add(token);
  }
  return [...found];
}

// A change's plan as the sibling order reads it (H-1): the text of its `tasks.md`, or null when the folder or the file cannot be read, and its spec deltas, `{ capability, text }`
// sorted by capability (none while `tasks` is null). The only place of this module that reads a change's `tasks.md`.
function planOf(start, id) {
  let dir;
  let tasks;
  try {
    dir = locateChange(locate(start, id).root, id)?.dir;
    tasks = dir ? readFileSync(join(dir, 'tasks.md'), 'utf8') : null;
  } catch { return { tasks: null, specs: [] }; }
  if (tasks === null) return { tasks, specs: [] };
  const specs = [];
  try {
    for (const entry of readdirSync(join(dir, 'specs'), { recursive: true })) {
      const rel = String(entry).split('\\').join('/');
      if (rel !== 'spec.md' && !rel.endsWith('/spec.md')) continue;
      specs.push({ capability: rel.slice(0, Math.max(0, rel.length - '/spec.md'.length)), text: readFileSync(join(dir, 'specs', rel), 'utf8') });
    }
  } catch { /* no spec delta, or one that cannot be read, names no requirement */ }
  return { tasks, specs: specs.sort((x, y) => (x.capability < y.capability ? -1 : x.capability > y.capability ? 1 : 0)) };
}

const EDIT_SET_FIELDS = ['paths', 'functions', 'requirements', 'tests', 'keys'];
const SCRIPT_PATH = /\.(?:mjs|cjs|js|py|sh)$/;
const TEST_PATH = /(?:\.test\.(?:mjs|js)|(?:^|\/)test_[^/]+\.py)$/;
const unique = (items) => [...new Set(items)];
const sorted = (items) => unique(items).sort();

// What a plan edits (H-2): `paths` (the repository paths its `tasks.md` names, plus the path part of every `<path>#<name>` token), `functions` (`<path>#<name>`, and `<name>()` once per script
// path of its line), `requirements` (`<capability>: <name>` of each requirement a spec delta adds, modifies, removes or renames, outside fences), `tests` (the paths that are test files)
// and `keys` (the tokens that are keys of `keys`). All empty when `tasks` is null. `paths` keeps the order `pathsOfTasks` gives (the line of today's siblings output); the others are sorted.
export function editSetsOf({ tasks, specs, main, keys }) {
  if (tasks === null || tasks === undefined) return { paths: [], functions: [], requirements: [], tests: [], keys: [] };
  const known = new Set(keys);
  const hashed = [];
  const functions = [];
  const found = [];
  for (const line of String(tasks).split(/\r?\n/)) {
    const linePaths = [];
    const calls = [];
    for (const token of backtickTokens(line)) {
      if (known.has(token)) found.push(token);
      const named = /^([^#]+)#([A-Za-z_$][\w$]*)$/.exec(token);
      if (named && isRepoPath(named[1], main)) {
        hashed.push(named[1]);
        functions.push(`${named[1]}#${named[2]}`);
        linePaths.push(named[1]);
      } else if (isRepoPath(token, main)) linePaths.push(token);
      else if (/^[A-Za-z_$][\w$]*\(\)$/.test(token)) calls.push(token.slice(0, -2));
    }
    for (const name of calls) for (const p of linePaths) if (SCRIPT_PATH.test(p)) functions.push(`${p}#${name}`);
  }
  const paths = unique([...pathsOfTasks(tasks, main), ...hashed]);
  const requirements = [];
  for (const { capability, text } of specs ?? []) {
    let fenced = false;
    for (const line of String(text ?? '').split(/\r?\n/)) {
      if (line.startsWith('```')) { fenced = !fenced; continue; }
      if (fenced) continue;
      const named = /^### Requirement: (.+)$/.exec(line) ?? /^- FROM: `### Requirement: (.+)`\s*$/.exec(line);
      if (named && named[1].trim() !== '') requirements.push(`${capability}: ${named[1].trim()}`);
    }
  }
  return { paths, functions: sorted(functions), requirements: sorted(requirements), tests: paths.filter((p) => TEST_PATH.test(p)).sort(), keys: sorted(found) };
}

// `siblings --change <id> [--order <text>]` (D-20, H-3): the queued changes whose plan edits an entry `<id>`'s also edits (a path, a function, a requirement, a test file or a message key), with the shared
// entries, and the line the approval adds. It reads nothing of the run file but its queue.
function siblingsCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--order', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const start = rootOf(ctx.cwd);
  const main = mainRoot(start);
  const keys = Object.keys(MESSAGES.en);
  const setsOf = (change) => editSetsOf({ ...planOf(start, change), main, keys });
  const mine = setsOf(id);
  const queue = readRun(runFileOfChange(start, id)).queue;
  const siblings = queue.filter((other) => other !== id).map((other) => {
    const theirs = setsOf(other);
    return { change: other, ...Object.fromEntries(EDIT_SET_FIELDS.map((f) => [f, mine[f].filter((entry) => theirs[f].includes(entry))])) };
  }).filter((x) => EDIT_SET_FIELDS.some((f) => x[f].length > 0));
  const order = opts.value['--order'] ?? DEFAULT_ORDER;
  const itemsOf = (x) => [...x.paths, ...x.functions, ...x.requirements, ...x.keys];
  const text = siblings.map((x) => { const items = itemsOf(x); return `${x.change} (${items[0]}${items.length > 1 ? `, +${items.length - 1} more` : ''})`; }).join(', ');
  const line = siblings.length === 0 ? null : Array.from(`- Siblings: ${text}; order: ${order}`).slice(0, SIBLINGS_MAX).join('');
  return { code: 0, stdout: json({ version: 1, change: id, siblings, line }), stderr: '' };
}

// ---------------------------------------------------------------- the overlap groups (overlap-mediator H-4 to H-8)

const GROUP_FIELDS = ['functions', 'requirements', 'tests', 'keys'];

// The first 16 hexadecimal characters of the SHA-256 of a member's four sets (H-6): what the run file's entry remembers of a plan.
export function fingerprintOf(sets) {
  return createHash('sha256').update(JSON.stringify(GROUP_FIELDS.map((f) => sets[f]))).digest('hex').slice(0, 16);
}

// The groups of changes that share an entry of the four sets (H-4), pure. `sets` is { <id>: { functions, requirements, tests, keys } }; two ids are joined when they share an entry
// of any of them (never a path alone); a group is a joined component of two or more ids: { key, members, shared }, sorted by key.
export function overlapGroups(sets) {
  const ids = Object.keys(sets).sort();
  const holders = new Map();
  for (const id of ids) for (const f of GROUP_FIELDS) for (const entry of sets[id][f] ?? []) {
    const k = `${f}\n${entry}`;
    if (!holders.has(k)) holders.set(k, []);
    holders.get(k).push(id);
  }
  const parent = Object.fromEntries(ids.map((id) => [id, id]));
  const root = (id) => { let at = id; while (parent[at] !== at) at = parent[at]; return at; };
  for (const members of holders.values()) for (const other of members.slice(1)) parent[root(other)] = root(members[0]);
  const components = new Map();
  for (const id of ids) { const r = root(id); if (!components.has(r)) components.set(r, []); components.get(r).push(id); }
  const groups = [];
  for (const members of components.values()) {
    if (members.length < 2) continue;
    const shared = Object.fromEntries(GROUP_FIELDS.map((f) => [f, sorted(members.flatMap((id) => sets[id][f] ?? []).filter((entry) => members.filter((id) => (sets[id][f] ?? []).includes(entry)).length >= 2))]));
    groups.push({ key: members.join('+'), members, shared });
  }
  return groups.sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
}

// Whether a queued change is no longer a member of a group (H-5), pure: its hold is archived or skipped, it has no change folder or no `tasks.md`, or its next stage is the retro (its pull request merged).
export function memberLeft({ hold, folder, tasks, part }) {
  return hold === 'archived' || hold === 'skipped' || folder === false || tasks === false || part === 'close';
}

const OVERLAP_MAP_MAX = 4000;
const OVERLAP_OUTCOME = 'Outcome: mediated';

// The entries of the overlaps file that no longer serve (H-7), pure: the sorted keys of the entries whose key is no current group's and that no current group without an entry of its own
// (`!Object.hasOwn(map, group.key)`) holds two or more of the members of. An entry a changed group still needs stays as that group's `prior` until its own map is recorded.
export function staleOverlaps(map, groups) {
  const current = new Set(groups.map((g) => g.key));
  const needy = groups.filter((g) => !Object.hasOwn(map, g.key));
  return Object.keys(map).filter((key) => !current.has(key) && !needy.some((g) => map[key].members.filter((m) => g.members.includes(m)).length >= 2)).sort();
}

// The queue's groups as they stand now (H-7, H-8), with nothing written: the run file's queue and holds, the overlaps file's map, each queued id's sets (`setsOf`, the caller's reading through `planOf` and
// `editSetsOf`), the ids that left dropped, and `overlapGroups` of the rest. The part of a change's next stage is read only for an id whose sets share an entry with another's, and only while its hold has not made it leave.
function overlapState(start, id, ctx, lang, setsOf) {
  const runFile = runFileOfChange(start, id);
  const file = overlapFilePath(runFile);
  const run = readRun(runFile);
  const overlaps = readOverlaps(file);
  const all = Object.fromEntries(run.queue.map((other) => [other, setsOf(other)]));
  const sharing = new Set(overlapGroups(all).flatMap((g) => g.members));
  const folderOf = (other) => { try { return Boolean(locateChange(locate(start, other).root, other)); } catch { return false; } };
  const partOf = (other) => {
    try {
      const action = nextAction(start, other, { env: ctx.env, lang, gh: ctx.gh, openspec: ctx.openspec });
      return partOfStage(locate(start, other), other, action.stage);
    } catch { return null; }
  };
  const sets = {};
  for (const other of run.queue) {
    const hold = run.holds[other]?.kind ?? null;
    const gone = hold === 'archived' || hold === 'skipped';
    const left = memberLeft({ hold, folder: folderOf(other), tasks: EDIT_SET_FIELDS.some((f) => all[other][f].length > 0), part: gone || !sharing.has(other) ? null : partOf(other) });
    if (!left) sets[other] = all[other];
  }
  return { file, overlaps, sets, groups: overlapGroups(sets) };
}

// `overlaps --change <id>` (H-7): the groups of the queue that hold `<id>`, which of them need a mediator, and the overlaps file's entries that no current group needs any more, deleted under its lock.
function overlapsCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  const main = mainRoot(start);
  const keys = Object.keys(MESSAGES.en);
  const setsOf = (change) => editSetsOf({ ...planOf(start, change), main, keys });
  const { file, overlaps, sets, groups } = overlapState(start, id, ctx, lang, setsOf);
  let removed = [];
  if (staleOverlaps(overlaps, groups).length) updateOverlaps(file, (cur) => { removed = staleOverlaps(cur, groups); for (const key of removed) delete cur[key]; return cur; }, { times: LOCK });
  const current = new Set(groups.map((g) => g.key));
  const entries = Object.entries(overlaps).filter(([key]) => !current.has(key)).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0));
  const printed = groups.filter((g) => g.members.includes(id)).map((g) => {
    const prints = Object.fromEntries(g.members.map((m) => [m, fingerprintOf(sets[m])]));
    const differs = (entry) => g.members.filter((m) => !entry.members.includes(m) || entry.fingerprints[m] !== prints[m]);
    const own = overlaps[g.key];
    const base = { key: g.key, members: g.members, shared: g.shared, edits: Object.fromEntries(g.members.map((m) => [m, Object.fromEntries(GROUP_FIELDS.map((f) => [f, sets[m][f]]))])) };
    if (own) { const moved = differs(own); return { ...base, mediate: moved.length > 0, why: moved.length > 0 ? 'moved' : null, moved, prior: own.map }; }
    const earlier = entries.find(([, entry]) => entry.members.filter((m) => g.members.includes(m)).length >= 2);
    if (earlier) return { ...base, mediate: true, why: 'moved', moved: differs(earlier[1]), prior: earlier[1].map };
    return { ...base, mediate: true, why: 'new', moved: [], prior: null };
  });
  return { code: 0, stdout: json({ version: 1, change: id, groups: printed, removed }), stderr: '' };
}

// `overlap-record --change <id> --group <key> --file <path>` (H-8): the mediator's reply, taken only when it ends with its outcome line and `<key>` is a current group of `<id>`, written as the group's entry.
function overlapRecordCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--group', '--file', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || !opts.value['--group'] || !opts.value['--file'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const key = opts.value['--group'];
  const lang = normalizeLang(opts.value['--lang']);
  let text;
  try { text = readFileSync(opts.value['--file'], 'utf8'); } catch { throw new LoopUsageError(`overlap-record cannot read ${opts.value['--file']}`); }
  if (text.trim() === '') throw new LoopUsageError('overlap-record: the file is blank');
  if (text.length > OVERLAP_MAP_MAX) throw new LoopUsageError(`overlap-record: the file holds more than ${OVERLAP_MAP_MAX} characters`);
  const lines = text.split('\n').map((l) => l.replace(/\r$/, ''));
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
  if (lines[lines.length - 1] !== OVERLAP_OUTCOME) throw new LoopUsageError(`overlap-record: the last line of the file must be exactly ${OVERLAP_OUTCOME}`);
  const start = rootOf(ctx.cwd);
  const main = mainRoot(start);
  const keys = Object.keys(MESSAGES.en);
  const setsOf = (change) => editSetsOf({ ...planOf(start, change), main, keys });
  const { file, sets, groups } = overlapState(start, id, ctx, lang, setsOf);
  const group = groups.find((g) => g.key === key && g.members.includes(id));
  if (!group) throw new LoopUsageError(`overlap-record: ${key} is not a current group of ${id}`);
  const entry = { members: group.members, fingerprints: Object.fromEntries(group.members.map((m) => [m, fingerprintOf(sets[m])])), map: lines.slice(0, -1).join('\n').trim(), at: new Date().toISOString() };
  updateOverlaps(file, (cur) => { cur[key] = entry; for (const old of staleOverlaps(cur, groups)) delete cur[old]; return cur; }, { times: LOCK }); // the entry this group superseded goes once its new map is in
  return { code: 0, stdout: json({ version: 1, change: id, group: key, recorded: true }), stderr: '' };
}

// ---------------------------------------------------------------- the train's dispatch (helper-conductor D-21)

const TRAIN_KINDS = ['departed', 'merged', 'owner', 'base-red', 'blocked'];
const TRAIN_LEFT = {
  en: (id) => `The delivery train left ${id} behind: its tests failed there. Say what to do with it.`,
  'pt-BR': (id) => `O trem de entrega deixou ${id} para trás: os testes falharam nele. Diga o que fazer com ela.`,
};
const BASE_RED = { en: 'The base itself fails its tests: no train departs until you decide.', 'pt-BR': 'A própria base falha nos testes: nenhum trem sai até você decidir.' };

// `train-end --kind departed|merged|owner|base-red [--change <id> --why red|conflict]...` or `--kind blocked --question <text>` (D-21, D-38 (a)2): the train's end, recorded in the default run file in one `updateRun` that
// releases its claim, and each change the train left behind in its own run file: `red` is a blocked hold with its line for the owner, `conflict` drops the boarded hold. A merged train drops every boarded hold of every run file first (D-34).
function trainEndCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--kind', '--question', '--lang', '--load-limit'], multi: ['--change', '--why'] });
  const kind = opts.value['--kind'];
  if (!TRAIN_KINDS.includes(kind) || opts.positional.length) throw new LoopUsageError(`train-end takes --kind ${TRAIN_KINDS.join('|')}; ${USAGE}`);
  const question = opts.value['--question'];
  if (kind === 'blocked' ? typeof question !== 'string' || question.trim() === '' : question !== undefined) throw new LoopUsageError(`train-end takes --question <text> with --kind blocked and with no other kind; ${USAGE}`);
  const lang = normalizeLang(opts.value['--lang']);
  const changes = (opts.many['--change'] ?? []).map((id) => changeIdOf('--change', id));
  const whys = opts.many['--why'] ?? [];
  if (changes.length !== whys.length || whys.some((w) => w !== 'red' && w !== 'conflict')) throw new LoopUsageError('train-end takes each --change with its --why red|conflict');
  const start = rootOf(ctx.cwd);
  const now = new Date().toISOString();
  updateRun(runFilePath(start), (run) => {
    run.train = { claim: null, hold: run.train?.hold ?? null };
    if (kind === 'departed') run.train.hold = { kind: 'github', at: now, recheckAt: plus(now, GITHUB_RECHECK_MS) };
    else if (kind === 'merged') run.train.hold = null;
    else {
      run.ownerWaits['@train'] = kind === 'owner' ? ownerLine('merge', now) : ownerLine('decision', now, { questions: [kind === 'blocked' ? question.trim() : BASE_RED[lang]] });
      run.train.hold = { kind: 'owner', at: now, recheckAt: null };
    }
    return run;
  }, { sleep: ctx.lockSleep });
  // A merged train delivered the changes it carried: no `boarded` hold of any run file outlives it (D-34), so each goes on to its retro, its archive or its live check.
  if (kind === 'merged') {
    for (const { file } of runFiles(start)) {
      updateRun(file, (run) => {
        for (const [id, held] of Object.entries(run.holds)) if (held.kind === 'boarded') delete run.holds[id];
        return run;
      }, { sleep: ctx.lockSleep });
    }
  }
  changes.forEach((id, i) => {
    updateRun(runFileOfChange(start, id), (run) => {
      if (whys[i] === 'red') {
        run.holds[id] = { kind: 'blocked', at: now, recheckAt: null, params: { why: 'train-red' } };
        run.ownerWaits[id] = ownerLine('decision', now, { questions: [TRAIN_LEFT[lang](id)] });
      } else if (run.holds[id]?.kind === 'boarded') delete run.holds[id];
      return run;
    }, { sleep: ctx.lockSleep });
  });
  return { code: 0, stdout: json({ version: 1, kind, left: changes.map((id, i) => ({ change: id, why: whys[i] })) }), stderr: '' };
}

// ---------------------------------------------------------------- the check before an opening (helper-conductor D-22)

const gitOut = (root, args, env) => { try { return gitIn(root, args, env).trim(); } catch { return null; } };

// `precheck --change <id>` (D-22): is the branch of the change taken, here or on origin? A branch holding the change's folder is reused, one without it is `branch-taken`, none
// asks the helper whether the base already delivers the line.
function precheckCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  if (refusedByOpen(id)) { // an id `open` refuses is blocked at once, its claim released, in one write (D-27)
    const end = nameInvalidEnd(id, normalizeLang(opts.value['--lang']), mainRoot(rootOf(ctx.cwd)));
    updateRun(runFileOfChange(rootOf(ctx.cwd), id), (run) => recordNameInvalid(run, id, end, new Date().toISOString()) && run, { sleep: ctx.lockSleep });
    return { code: 0, stdout: json({ version: 1, change: id, blocked: 'name-invalid', reply: end.reply }), stderr: '' };
  }
  const main = mainRoot(rootOf(ctx.cwd));
  const refs = [];
  if (gitOut(main, ['branch', '--list', id], ctx.env)) refs.push(id);
  if (gitOut(main, ['remote'], ctx.env)?.split('\n').includes('origin') && gitOut(main, ['ls-remote', '--heads', 'origin', id], ctx.env)) {
    if (gitOut(main, ['fetch', '--quiet', 'origin', `+refs/heads/${id}:refs/remotes/origin/${id}`], ctx.env) !== null) refs.push(`origin/${id}`);
  }
  const reuse = refs.find((ref) => gitOut(main, ['cat-file', '-e', `${ref}:openspec/changes/${id}`], ctx.env) !== null);
  const answer = reuse ? { reuse } : refs.length ? { blocked: 'branch-taken' } : { check: 'delivered' };
  return { code: 0, stdout: json({ version: 1, change: id, ...answer }), stderr: '' };
}

const SKIP_QUESTION = {
  en: (id, source) => `Does the code at the base already deliver ${id}? It looks so at ${source}. If it does, tick or remove its line in the roadmap.`,
  'pt-BR': (id, source) => `O código da base já entrega ${id}? Parece que sim, em ${source}. Se entrega, marque ou remova a linha do roadmap.`,
};

// `skip --change <id> --source <file:line>` (D-22): the line looks delivered already: the `skipped` hold, with its source, and one line for the owner to confirm.
function skipCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--source', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || !opts.value['--source'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const source = opts.value['--source'];
  const lang = normalizeLang(opts.value['--lang']);
  const now = new Date().toISOString();
  updateRun(runFileOfChange(rootOf(ctx.cwd), id), (run) => {
    run.holds[id] = { kind: 'skipped', at: now, recheckAt: null, params: { source } };
    run.ownerWaits[id] = ownerLine('decision', now, { questions: [SKIP_QUESTION[lang](id, source)] });
    delete run.claims[id];
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: json({ version: 1, change: id, skipped: true, source }), stderr: '' };
}

// ---------------------------------------------------------------- the machine's test capacity (helper-conductor D-25)

// The exit code of a child that ended by a signal: 128 plus its number.
const SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1, SIGKILL: 9, SIGQUIT: 3 };
const exitOf = (code, signal) => (code ?? 128 + (SIGNALS[signal] ?? 1));

// `test-run [--change <id> | --train] --kind suite|gate -- <command>` (D-25; suite-slot-outside-a-run): the one place a test command waits for its slot. A call with `--change` or `--train`
// and no conducted run on the clone (no run recording a task) runs at once with no slot. A typed call, with neither, always takes its slot, owned by its worktree's folder name, at the
// conducted run's caps when there is one, else at `DEFAULT_GATES` gates and no files cap. The slot is one of the machine's ledger (the whole suite alone, the train first, at most `gates`
// selective runs); one argument runs under `sh -c` and several words as that program with no shell, with `DEVKIT_TEST_CONCURRENCY` set from the caps, and the slot is given back when the
// child ends or on SIGINT, SIGTERM and SIGHUP. A call under a slot a process above it holds takes none and gives none back.
async function testRunCmd(args, ctx) {
  const dash = args.indexOf('--');
  const words = dash < 0 ? [] : args.slice(dash + 1);
  const opts = parseOpts(dash < 0 ? args : args.slice(0, dash), { values: ['--change', '--kind', '--lang', '--load-limit'], flags: ['--train'] });
  if (words.length === 0 || words[0].trim() === '') throw new LoopUsageError(`test-run needs a command after --; ${USAGE}`);
  const kind = opts.value['--kind'];
  const change = opts.value['--change'];
  const typed = !opts.flag['--train'] && change === undefined;
  if ((kind !== 'suite' && kind !== 'gate') || opts.positional.length || (opts.flag['--train'] && change !== undefined) || change === '') throw new LoopUsageError(`test-run takes --change <id>, --train or neither, and --kind suite|gate; ${USAGE}`);
  const start = rootOf(ctx.cwd);
  const owner = opts.flag['--train'] ? '@train' : typed ? basename(start) : changeIdOf('--change', change);
  const runs = runFiles(start).map(({ file }) => ({ file, run: readRun(file) }));
  const conducted = runs.filter((r) => isConducted(r.run));
  const slotted = typed || conducted.length > 0;
  const source = conducted.length > 0 ? (owner !== '@train' && conducted.find((r) => r.file === runFileOfChange(start, owner))) || conducted[0] : null;
  const caps = source ? capacityOf(source.run) : null;
  const pid = process.pid;
  let child = null;
  const slot = slotHold({ kind, pid, env: ctx.env });
  const give = () => slot.give();
  // The train's suite renews the heartbeat of the train claim (D-38 (a)3) when its slot is taken and when its command ends, so a long suite never reads idle; a claim that is not there is not made.
  const beat = () => {
    if (!opts.flag['--train'] || !readRun(runFilePath(start)).train?.claim) return;
    updateRun(runFilePath(start), (run) => { if (run.train?.claim) run.train.claim.heartbeat = new Date().toISOString(); return run; }, { sleep: ctx.lockSleep });
  };
  const onSignal = (signal) => () => {
    give();
    if (child?.pid) { try { process.kill(-child.pid, signal); } catch { /* the child is gone */ } }
    process.exit(128 + SIGNALS[signal]);
  };
  const handlers = { SIGINT: onSignal('SIGINT'), SIGTERM: onSignal('SIGTERM'), SIGHUP: onSignal('SIGHUP') };
  for (const [signal, handler] of Object.entries(handlers)) process.on(signal, handler);
  try {
    if (slotted) await slot.take({ who: () => ({ owner, clone: realpathSync(mainRoot(start)) }), gates: caps?.gates ?? DEFAULT_GATES, sleep: ctx.slotSleep });
    beat();
    const code = await new Promise((resolve) => {
      const [program, programArgs] = words.length === 1 ? ['sh', ['-c', words[0].trim()]] : [words[0], words.slice(1)];
      child = spawn(program, programArgs, { cwd: ctx.cwd, env: { ...ctx.env, ...(caps ? { DEVKIT_TEST_CONCURRENCY: String(caps.concurrency) } : {}) }, stdio: 'inherit', detached: true });
      child.on('close', (c, signal) => resolve(exitOf(c, signal)));
      child.on('error', () => resolve(127));
    });
    beat();
    return { code, stdout: '', stderr: '' };
  } finally {
    give();
    for (const [signal, handler] of Object.entries(handlers)) process.off(signal, handler);
  }
}

// `--start-anyway` (the owner's own message): in a conducted run, records the changes the load holds now, a `load` hold or a `load` queue entry, which the run reads as
// ready whatever the load (D-6 rule 5); a change held later is held again, and a run that is not conducted keeps no permission. The listed machines are asked for their items first
// (item-sessions-other-machines D-16). Returns a line for each machine the permission did not reach.
function recordStartAnyway(start, roadmap, ctx, { machines, lang, limit }) {
  const file = runFilePath(start, roadmap);
  const run = readRun(file);
  if (!isConducted(run)) return [];
  const lines = [];
  const confirmed = [];
  if (!run.stopping) { // a stop wins over the permission: a stopping run asks no machine
    const facts = localFacts(start, run, ctx.env);
    for (const id of archivedOnDefault(start, { env: ctx.env, gh: ctx.gh })) facts.archived.add(id); // done on `origin` is done, as `conduct` reads it
    const waiting = waitingIdsOf(start, roadmap, facts);
    const over = (id) => facts.archived.has(id) || ['archived', 'skipped'].includes(run.holds[id]?.kind);
    const remote = run.queue.filter((id) => isChangeId(id) && run.items[id]?.remote && sessionOfItem(run, id) !== null && !over(id));
    const list = (ids) => ids.join(',') || '-';
    for (const [host, held] of idsByHost(run, remote)) {
      const ordered = held.filter((id) => Object.hasOwn(run.orders, id));
      // A first order not confirmed may or may not be there: it is named in both lists (D-20, U6).
      const unordered = held.filter((id) => (!Object.hasOwn(run.orders, id) || firstUnconfirmed(run.orders[id])) && !waiting.has(id));
      if (ordered.length + unordered.length === 0) continue;
      const said = askListed(machines, host, 'item-anyway', (entry) => [roadmap, String(limit), String(entry.places), list(ordered), list(unordered)], 'anyway', ctx.ssh);
      if (said.error !== undefined) lines.push(render(lang, 'roadmap-anyway-unsent', { machine: host, error: said.error, list: [...new Set([...ordered, ...unordered])].join(', ') }));
      else confirmed.push(...unordered.filter((id) => said.list.includes(id)));
    }
  }
  updateRun(file, (cur) => {
    if (!isConducted(cur)) return cur;
    const byLoad = [...Object.entries(cur.holds).filter(([, hold]) => hold.kind === 'load'), ...Object.entries(cur.queued).filter(([, entry]) => entry.why === 'load')];
    cur.anyway = [...new Set([...byLoad.map(([id]) => id), ...confirmed])];
    return cur;
  }, { sleep: ctx.lockSleep });
  return lines;
}

function nextCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang', '--load-limit', '--machines', '--roadmap', '--round'], multi: ['--after'], flags: ['--start-anyway'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const listed = machinesOf(opts, normalizeLang(opts.value['--lang']));
  if (listed.reply) return listed.reply;
  const after = {};
  for (const pair of opts.many['--after'] ?? []) {
    const eq = pair.indexOf('=');
    if (eq < 1 || eq === pair.length - 1) throw new LoopUsageError(`--after needs <change>=<progress key>, got ${pair}`);
    after[changeIdOf('--after', pair.slice(0, eq))] = pair.slice(eq + 1);
  }
  const { lang, limit, load } = settingsOf(ctx, opts);
  const start = rootOf(ctx.cwd);
  const { roadmap, round } = targetOf(opts, ctx, start);
  if (!hasRoadmapFile(start, roadmap)) return plain(render(lang, 'roadmap-none'));
  const unsent = opts.flag['--start-anyway'] ? recordStartAnyway(start, roadmap, ctx, { machines: listed.machines, lang, limit }) : [];
  const stopping = readRun(runFilePath(start, roadmap)).stopping;
  const facts = collectRoadmap(ctx.cwd, { env: ctx.env, lang, load, limit, openspec: ctx.openspec, gh: ctx.gh, after, wheres: stopping ? 'open' : 'new', machines: listed.machines, machinesText: listed.text, ssh: ctx.ssh, retry: true, fetchBase: baseFetches(), roadmap, round });
  facts.startAnyway = Boolean(opts.flag['--start-anyway']);
  const decision = decide(start, facts, ctx);
  return { code: 0, stdout: `${decisionText(decision)}${unsent.map((t) => `▸ ${t}\n`).join('')}${decisionJson(decision)}`, stderr: '' };
}

// The state entry of the changes this machine holds, as `change-loop.mjs state` prints it, keyed by change id, each with its folder left out
// (`root` null: a path of this machine is no path on the machine that reads it). A change is held when `claims` (the `remoteClaims` answer)
// names this machine for it, or when a run file of this clone's `occupied` holds its place (read once, by `ctx.runIndex`; a throw reads as no
// place held). `ids` are the changes `statusJson` prints; with none held no call is made. The held ids go to ONE `stateEntries` read in one
// `try`: the state command fails as a whole when one of them cannot be read, and then the map is empty, so every `state` of the answer is
// null (change-state-other-machine D-1, ADR 0017 decision 1).
function probeStates(ctx, lang, { start, claims, ids }) {
  const held = new Set();
  try {
    for (const e of ctx.runIndex(start)) for (const id of Object.keys(e.run.occupied ?? {})) held.add(id);
  } catch { /* the run files cannot be read: only the claimed side selects */ }
  const selected = ids.filter((id) => claims.claims.get(id)?.machine === thisMachine() || held.has(id));
  if (!selected.length) return new Map();
  try {
    return new Map(stateEntries(ctx.cwd, { ids: selected, lang, env: ctx.env, openspec: ctx.openspec, gh: ctx.gh }).map((e) => [e.change, { ...e, root: null }]));
  } catch {
    return new Map();
  }
}

// `status --json` (D-6): what another machine's probe prints, one object with every unfinished change of this clone, its place in words, its
// icon, whether it waits for a place and its state entry (`state`: the entry of a change this machine claims or holds a place for, null for
// any other and when the states cannot be read; change-state-other-machine D-1). It reads the run files only for the places held here
// (`probeStates`), writes nothing and probes nothing; the claims are read once.
function statusJson(ctx, opts) {
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  const claims = remoteClaims(start, { env: ctx.env, gh: ctx.gh });
  const listed = unfinished(start, { env: ctx.env, gh: ctx.gh });
  const states = probeStates(ctx, lang, { start, claims, ids: listed.map((u) => u.id) });
  const changes = listed.map((u) => {
    const entry = { id: u.id, where: '', icon: null, waitsForPlace: false };
    try { entry.where = whereOf(u, u.id, { lang, env: ctx.env, openspec: ctx.openspec, gh: ctx.gh }); } catch { /* a change that cannot be read has no place in words */ }
    try {
      const action = nextAction(start, u.id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh, claims });
      entry.icon = action.icon ?? null;
      entry.waitsForPlace = action.kind === 'end' && action.end?.why === 'no-place';
    } catch { /* nor an icon */ }
    entry.state = states.get(u.id) ?? null;
    return entry;
  });
  return { code: 0, stdout: json({ version: 1, machine: thisMachine(), changes }), stderr: '' };
}

// `checkout` (D-8): makes the worktree of a change placed on another machine, there, from its branch. It names the machine by the claim on
// `origin`, asks nothing else and writes nothing here; a refusal is exit 3 with the `checkout-failed` reply.
function checkoutCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--lang', '--machines'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const lang = normalizeLang(opts.value['--lang']);
  const listed = machinesOf(opts, lang);
  if (listed.reply) return listed.reply;
  const refuse = (machine, error) => new LoopRefusal('checkout-failed', render(lang, 'checkout-failed', { id, machine: machine ?? '?', error }));
  const claim = remoteClaims(rootOf(ctx.cwd), { env: ctx.env, gh: ctx.gh, ids: [id] }).claims.get(id);
  if (!claim) throw refuse(null, 'no claim of this change is on the remote');
  const machine = listed.machines.find((m) => m.host === claim.machine);
  if (!machine) throw refuse(claim.machine, 'the machines setting does not list it');
  const answer = askMachine(machine, 'checkout', [machine.folder, id], { ssh: ctx.ssh });
  if (!answer.ok) throw refuse(machine.host, answer.error);
  return { code: 0, stdout: json({ version: 1, change: id, machine: machine.host, worktree: answer.data.worktree }), stderr: '' };
}

// The rows `/devkit status` lists before the board (D-12): { name, done, total } for each roadmap (the default first, the named by code point), then { file, invalid: true } for each invalid file.
function roadmapRows(start, ctx) {
  const { roadmaps, invalid } = listRoadmaps(start);
  const archived = archivedOnDefault(start, { env: ctx.env, gh: ctx.gh });
  const open = new Set(unfinished(start, { env: ctx.env, gh: ctx.gh }).map((u) => u.id));
  const rows = roadmaps.map((r) => {
    const lines = classifyLines(r.rounds, { archived, open, previous: new Set(), declared: {} });
    return { name: r.name, done: lines.filter((l) => DONE_CLASSES.includes(l.cls)).length, total: lines.length };
  });
  const files = invalid.map((i) => i.file).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return [...rows, ...files.map((file) => ({ file, invalid: true }))];
}

// `status --board` (coordination-panels D-1): every valid roadmap's board as JSON, `default` first then by name, and the invalid files by
// path. It reads what `status` reads, the reads that do not depend on the roadmap once for every roadmap, and no where-text of a change
// off a roadmap (the JSON draws none); it writes nothing. Its last key, `outside`, lists the changes no roadmap lists (`outsideJsonOf`).
function statusBoard(ctx, opts) {
  const listed = machinesOf(opts, normalizeLang(opts.value['--lang']));
  if (listed.reply) return listed.reply;
  const { lang, limit, load } = settingsOf(ctx, opts);
  const start = rootOf(ctx.cwd);
  const { roadmaps, invalid } = listRoadmaps(start);
  const shared = roadmaps.length ? sharedReads(start, roadmaps, { env: ctx.env, gh: ctx.gh, lang, machines: listed.machines, ssh: ctx.ssh }) : null;
  let first = null; // the first roadmap's facts, which carry the `outside` reads (once per board)
  const names = readNames(start, lang);
  const boards = roadmaps.map((r, i) => {
    const facts = collectRoadmap(ctx.cwd, {
      env: ctx.env, lang, load, limit, openspec: ctx.openspec, gh: ctx.gh, wheres: 'none', phases: true, readFlying: true, machines: listed.machines, ssh: ctx.ssh,
      roadmap: r.name, withDates: true, shared, stages: true, outside: i === 0, claimsPlace: true,
    });
    if (i === 0) first = facts;
    return boardJsonOf(facts, { name: r.name, file: r.file, rounds: r.rounds, runExists: existsSync(runFilePath(start, r.name)), names, markdown: readFileSync(join(start, r.file), 'utf8') });
  });
  const files = invalid.map((i) => i.file).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  // `outside` (board-change-outside-roadmaps): the unfinished changes no roadmap lists and the ones open only on another machine; [] with no roadmap.
  const listedIds = new Set(roadmaps.flatMap((r) => r.rounds.flatMap((x) => x.items.map((it) => it.id))));
  const outsideOf = () => {
    const remote = shared.outsideClaims.claims;
    const away = awayIds({ claims: remote, machine: thisMachine(), ids: shared.list.map((u) => u.id), held: occupiedIds(runIndexOf(start)) });
    return outsideJsonOf(first, { listed: listedIds, remote, dayOf: (id) => lastCommitDay(start, id), away });
  };
  const outside = first ? outsideOf() : [];
  return { code: 0, stdout: json({ version: 1, roadmaps: boards, invalid: files, outside }), stderr: '' };
}

function statusCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang', '--load-limit', '--machines'], flags: ['--json', '--board'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  if (opts.flag['--json'] && opts.flag['--board']) throw new LoopUsageError(`status takes --json or --board, not both; ${USAGE}`);
  if (opts.flag['--json']) return statusJson(ctx, opts);
  // The board's `gh` reads answer a repeat of a read-only call from the run (board-read-fits-pane-limit).
  if (opts.flag['--board']) return withReadOnceGh(() => statusBoard(ctx, opts));
  const listed = machinesOf(opts, normalizeLang(opts.value['--lang']));
  if (listed.reply) return listed.reply;
  const { lang, limit, load } = settingsOf(ctx, opts);
  const facts = collectRoadmap(ctx.cwd, { env: ctx.env, lang, load, limit, openspec: ctx.openspec, gh: ctx.gh, wheres: 'board', readFlying: true, machines: listed.machines, ssh: ctx.ssh, claimsPlace: true });
  // After the board, the spend of each change it lists as open that counted a token (stage-models D-7); with none, the board as it was.
  const start = rootOf(ctx.cwd);
  const open = facts.hasRoadmap === false ? facts.unfinished.map((u) => u.id) : entriesOf(facts).entries.filter((e) => e.state !== 'archived').map((e) => e.id);
  const blocks = [];
  for (const id of open) {
    const lines = spendBlock(locate(start, id).root, id, { lang, env: ctx.env });
    if (lines.length) blocks.push([id, ...lines.map((line) => `  ${line}`)].join('\n'));
  }
  const shown = boardOf({ ...facts, roadmaps: roadmapRows(start, ctx) });
  const board = blocks.length ? `${shown}\n\n${blocks.join('\n')}` : shown;
  if (readDevkitSettings(start).driver !== 'compozy') return plain(board);
  return plain(`${board}\n${compozyStatusLine(start, lang, ctx)}`);
}

// ---------------------------------------------------------------- the roadmap on CompozyOS (compozy-driver D-7)

const ROADMAP_LOOP = 'devkit-roadmap';
const DONE_CLASSES = [...ARCHIVED_CLASSES, 'ticked'];
const refused = (text) => ({ code: 3, stdout: `${text}\n`, stderr: '' });

// `{ ok: true }`, or `{ ok: false, text }` with the reply of the first failing row of the CompozyOS check (D-2).
function compozyCheck(main, lang, env) {
  const ready = readiness(main, { env });
  return ready.ok ? { ok: true } : { ok: false, text: render(lang, READINESS_KEY[ready.reason], { fix: ready.fix }) };
}

// The line `status` adds on the compozy driver: the pending requests, or the reason CompozyOS cannot be reached.
function compozyStatusLine(start, lang, ctx) {
  const main = mainRoot(start);
  const check = compozyCheck(main, lang, ctx.env);
  if (!check.ok) return check.text;
  try { return render(lang, 'compozy-requests', { n: pendingRequests(main, { env: ctx.env }) }); } catch (e) { if (e instanceof LoopUsageError) return ''; throw e; }
}

// The roadmap's lines in their classes, with the open changes (nothing is on the previous script or declared here: the runs say so).
function compozyLines(start, ctx) {
  const rounds = readRoadmap(start);
  if (rounds === null) throw new LoopRefusal('roadmap-none', render(ctx.lang, 'roadmap-none'));
  const archived = archivedOnDefault(start, { env: ctx.env, gh: ctx.gh });
  const list = unfinished(start, { env: ctx.env, gh: ctx.gh });
  const lines = classifyLines(rounds, { archived, open: new Set(list.map((u) => u.id)), previous: new Set(), declared: {} });
  return { lines, list };
}

// The facts of a tick and of the state: the lines, the ids whose change run is live, the lines that fill a place and the ones that can start.
function compozyFacts(start, main, ctx) {
  const env = cleanOf(ctx.env);
  if (tryGit(main, ['remote']).split('\n').includes('origin')) {
    try { execGit(['-C', main, 'fetch', 'origin', '--prune', '--quiet'], { stdio: 'ignore', env }); } catch { /* offline: the local refs answer */ }
  }
  const { lines, list } = compozyLines(start, ctx);
  const live = new Set(liveRuns(main, CHANGE_LOOP, { env: ctx.env }).map((r) => r.inputs.change_id).filter(Boolean));
  const filled = lines.filter((x) => x.cls === 'open' || (live.has(x.id) && !DONE_CLASSES.includes(x.cls)));
  const ready = lines.filter((x) => x.cls === 'ready' && !live.has(x.id));
  return { lines, list, live, filled, ready };
}

// The roadmap's own prefix of an open change: where it stays, one `roadmap-stayed` line each.
function stayedLines(lang, facts, ctx) {
  const byId = new Map(facts.list.map((u) => [u.id, u]));
  return facts.lines.filter((x) => x.cls === 'open').map((x) => {
    let where = '';
    try { where = whereOf(byId.get(x.id), x.id, { lang, env: ctx.env, openspec: ctx.openspec, gh: ctx.gh }); } catch (e) { if (!(e instanceof LoopUsageError)) throw e; }
    return render(lang, 'roadmap-stayed', { id: x.id, where });
  });
}

function compozyStartCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang', '--load-limit'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const lang = normalizeLang(opts.value['--lang']);
  const word = parseRunInput(ctx.stdin);
  if (word.kind === 'invalid') return plain(render(lang, 'roadmap-invalid', { word: word.word }));
  const start = rootOf(ctx.cwd);
  if (!hasRoadmapFile(start)) return plain(render(lang, 'roadmap-none'));
  const main = mainRoot(start);
  const check = compozyCheck(main, lang, ctx.env);
  if (!check.ok) return refused(check.text);
  const env = { env: ctx.env };
  for (const run of liveRuns(main, ROADMAP_LOOP, env)) cancelRun(main, run.runId, env);
  const changeRuns = liveRuns(main, CHANGE_LOOP, env);
  if (word.kind === 'stop') {
    const { lines, list } = compozyLines(start, { ...ctx, lang });
    const onRoadmap = new Set(lines.map((x) => x.id));
    for (const run of changeRuns) if (run.status !== 'paused' && onRoadmap.has(run.inputs.change_id)) pauseRun(main, run.runId, env);
    return plain([render(lang, 'roadmap-stopping'), ...stayedLines(lang, { lines, list }, ctx)].join('\n'));
  }
  for (const run of changeRuns) if (run.status === 'paused') resumeRun(main, run.runId, env);
  const { runId, url } = startRun(main, ROADMAP_LOOP, { places: word.places, load_limit: limitOf(opts.value['--load-limit']), lang }, env);
  return plain(render(lang, 'compozy-roadmap-started', { places: word.places, url: url ?? `run ${runId}` }));
}

function compozyTickCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--places', '--load-limit', '--lang'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const lang = normalizeLang(opts.value['--lang']);
  const places = Number(opts.value['--places']);
  if (!Number.isInteger(places) || places < 1) throw new LoopUsageError(`compozy-tick needs --places, a whole number from 1; ${USAGE}`);
  const limit = limitOf(opts.value['--load-limit']);
  const start = rootOf(ctx.cwd);
  const main = mainRoot(start);
  const check = compozyCheck(main, lang, ctx.env);
  if (!check.ok) return refused(check.text);
  const facts = compozyFacts(start, main, { ...ctx, lang });
  const free = places - facts.filled.length;
  if (free <= 0 || facts.ready.length === 0) return { code: 0, stdout: '', stderr: '' };
  const load = ctx.load();
  if (load > limit) return plain(render(lang, 'roadmap-held-unordered', { id: facts.ready[0].id, load, limit }));
  const out = facts.ready.slice(0, free).map((line, i) => {
    startRun(main, CHANGE_LOOP, { change_id: line.id, request: requestOf(line), lang }, { env: ctx.env });
    return render(lang, 'roadmap-started', { id: line.id, open: facts.filled.length + i + 1, places });
  });
  return plain(out.join('\n'));
}

// Exit 0 while something is under way or can start, 10 when every line is archived, 11 when nothing can start and no run is live.
function compozyStateCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  const main = mainRoot(start);
  const check = compozyCheck(main, lang, ctx.env);
  if (!check.ok) return refused(check.text);
  const facts = compozyFacts(start, main, { ...ctx, lang });
  if (facts.lines.every((x) => DONE_CLASSES.includes(x.cls))) return { code: 10, stdout: '', stderr: '' };
  if (facts.ready.length > 0 || facts.lines.some((x) => facts.live.has(x.id))) return { code: 0, stdout: '', stderr: '' };
  const said = stayedLines(lang, facts, ctx);
  return { code: 11, stdout: said.length ? `${said.join('\n')}\n` : '', stderr: '' };
}

// The draft (D-9): written only when `openspec/roadmap.md` is absent, never committed, naming the changes it left out.
function draftCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang', '--load-limit'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  const file = join(start, 'openspec', 'roadmap.md');
  if (existsSync(file)) throw new LoopUsageError('openspec/roadmap.md exists already: a draft never overwrites it');
  const settings = readDevkitSettings(start);
  const filesLanguage = settings.unknown.some((u) => u.setting === 'language') ? 'en' : settings.language;
  const current = [];
  const left = [];
  for (const u of unfinished(start, { env: ctx.env, gh: ctx.gh })) {
    (isPrevious(nextAction(start, u.id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh })) ? left : current).push(u.id);
  }
  writeFileSync(file, draftText(filesLanguage, current), { flag: 'wx' });
  const out = [current.length ? render(lang, 'roadmap-drafted', { list: current.join(', ') }) : render(lang, 'roadmap-drafted-empty')];
  if (left.length) out.push(render(lang, 'roadmap-drafted-left', { list: left.join(', ') }));
  return plain(out.join('\n'));
}

function replyCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang', '--load-limit'], multi: ['--param'] });
  if (opts.positional.length !== 1) throw new LoopUsageError(USAGE);
  const params = {};
  for (const p of opts.many['--param'] ?? []) {
    const eq = p.indexOf('=');
    if (eq < 1) throw new LoopUsageError(`--param needs name=value, got ${p}`);
    params[p.slice(0, eq)] = p.slice(eq + 1);
  }
  const key = opts.positional[0];
  // The ends a change of the run declares are the `reply` rows of change-loop.mjs's DECLARED; a `declare` row is recorded by
  // `change-loop.mjs declare` only (coordinator-loop-fixes D-1).
  const row = DECLARED[key];
  if (row?.via === 'declare') throw new LoopUsageError(`${key} is recorded with change-loop.mjs declare, never with reply`);
  const text = render(opts.value['--lang'], key, params);
  if (!row) return plain(text);
  const state = row.end;
  if (!params.id) throw new LoopUsageError(`${key} needs --param id=<change>`);
  changeIdOf('--param id', params.id);
  const { id } = params;
  const at = new Date().toISOString(); // change-state-time D-4: the time the end was declared, the time its state began
  const declared = declaredOf(key, params, at);
  let title = null;
  updateRun(runFileOfChange(findRoot(ctx.cwd) ?? ctx.cwd, id), (run) => {
    run.declared[id] = declared;
    delete run.inflight[id];
    title = endTitleForItem(run, id, at, normalizeLang(opts.value['--lang']));
    return run;
  }, { sleep: ctx.lockSleep });
  return { code: 0, stdout: `devkit-end: ${id} ${state}\n${text}\n${titleLine(title)}`, stderr: '' };
}

// `wait`: a wait on GitHub with no limit of its own, the change marked in flight while it lasts and cleared when it ends, also on error.
async function waitCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--lang', '--load-limit', '--interval', '--session'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const interval = intervalOf(opts.value['--interval']);
  const lang = normalizeLang(opts.value['--lang']);
  const start = rootOf(ctx.cwd);
  const file = runFileOfChange(start, id);
  const entry = { pid: process.pid, kind: 'github', at: new Date().toISOString(), session: opts.value['--session'] ?? null };
  updateRun(file, (run) => {
    run.inflight[id] = { kind: 'wait', stage: 'delivery', agentType: null, at: entry.at };
    run.waits[id] = [...(run.waits[id] ?? []), entry]; // recorded, so the periodic check can stop it when its change no longer needs it (D-9)
    return run;
  }, { sleep: ctx.lockSleep });
  try {
    const poll = async () => nextAction(start, id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh, fetchBase: baseFetches() });
    const action = await waitLoop({ poll, sleep: ctx.sleep ?? realSleep, interval, id, lang });
    return { code: 0, stdout: json(action), stderr: '' };
  } finally {
    updateRun(file, (run) => { delete run.inflight[id]; run.waits = withoutWaits(run.waits, [{ id, ...entry }]); return run; }, { sleep: ctx.lockSleep });
  }
}

// `hold`: watches the load while a start is held (D-6): `holding` is set, the load read every interval, and the call ends below the
// limit or when the run was asked to stop; `holding` is cleared at its end, also on error.
async function holdCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--lang', '--load-limit', '--interval', '--roadmap'] });
  if (opts.positional.length) throw new LoopUsageError(USAGE);
  const interval = intervalOf(opts.value['--interval']);
  const limit = limitOf(opts.value['--load-limit']);
  const start = rootOf(ctx.cwd);
  const file = runFilePath(start, targetOf(opts, ctx, start, { rounds: false }).roadmap);
  const sleep = ctx.sleep ?? realSleep;
  updateRun(file, (run) => { run.holding = { pid: process.pid, at: new Date().toISOString() }; return run; }, { sleep: ctx.lockSleep });
  try {
    for (; ;) {
      await sleep(interval);
      const stopping = readRun(file).stopping;
      const load = ctx.load();
      if (stopping || load < limit) return { code: 0, stdout: json({ load, limit }), stderr: '' };
    }
  } finally {
    updateRun(file, (run) => { if (run.holding?.pid === process.pid) run.holding = null; return run; }, { sleep: ctx.lockSleep });
  }
}

// `merge-base` (D-6, D-8): merges origin's default branch into the change's branch, in its checkout. A conflict is undone and ends exit 3 with the reason.
function mergeBaseCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--lang'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const lang = normalizeLang(opts.value['--lang']);
  const root = locate(rootOf(ctx.cwd), id).root;
  const git = (...gitArgs) => gitIn(root, gitArgs, ctx.env);
  const base = defaultBase(root);
  git('fetch', 'origin', '--quiet');
  try {
    git('merge', '--no-edit', `origin/${base}`);
  } catch (e) {
    const error = [e.stdout, e.stderr].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || String(e.message);
    try { git('merge', '--abort'); } catch { /* nothing was started */ }
    const reply = render(lang, 'blocked', { id, why: 'base-conflict', error });
    return { code: 3, stdout: json({ version: 1, error, why: 'base-conflict', reply }), stderr: `roadmap-loop: ${error}\n` };
  }
  return { code: 0, stdout: json({ version: 1, merged: base }), stderr: '' };
}

// `push` (D-5): commits the grill's or the plan's files on the change's branch and pushes the branch to origin. A git failure is a refusal with its reply, exit 3.
function pushCmd(args, ctx) {
  const opts = parseOpts(args, { values: ['--change', '--what', '--lang', '--load-limit'] });
  if (!opts.value['--change'] || opts.positional.length) throw new LoopUsageError(USAGE);
  const id = changeIdOf('--change', opts.value['--change']);
  const what = opts.value['--what'];
  if (what !== 'grill' && what !== 'plan' && what !== 'open') throw new LoopUsageError(`--what takes grill, plan or open: got ${what}`);
  const lang = normalizeLang(opts.value['--lang']);
  const { root, branch } = locate(rootOf(ctx.cwd), id);
  const dir = locateChange(root, id)?.dir;
  if (!dir) throw new LoopUsageError(`the change ${id} has no folder in ${root}`);
  if (!branch || branch === defaultBase(root)) throw new LoopUsageError(`the change ${id} is on ${branch || 'no branch'}: the run pushes a change's own branch only`);
  const paths = (what === 'plan' ? PLAN_FILES.filter((file) => existsSync(join(dir, file))) : what === 'open' ? [] : ['requirements.md']).map((file) => relative(root, join(dir, file)));
  const git = (...gitArgs) => gitIn(root, gitArgs, ctx.env);
  let pushed = false;
  try {
    if (what !== 'open') { // the opening is committed already (the claim is in the branch): it is only pushed
      git('add', '--', ...paths);
      if (git('diff', '--cached', '--name-only', '--', ...paths).trim() !== '') git('commit', '-m', `docs(openspec): ${what} of ${id}`, '--', ...paths);
    }
    pushed = git('remote').split('\n').includes('origin');
    if (pushed) git('push', '-u', 'origin', branch);
  } catch (e) {
    const error = [e.stdout, e.stderr].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || String(e.message);
    throw new LoopRefusal(`push failed: ${error}`, render(lang, 'push-failed', { id, error }));
  }
  return { code: 0, stdout: json({ version: 1, change: id, what, pushed }), stderr: '' };
}

// The usage-error form of every subcommand: exit 3 with `{ version: 1, error, reply }`, nothing run.
function failure(argv, e) {
  const message = e instanceof Error ? e.message : String(e);
  const lang = argv.indexOf('--lang') === -1 ? undefined : argv[argv.indexOf('--lang') + 1];
  const reply = e instanceof LoopRefusal ? e.reply : render(lang, 'request-unreadable'); // the raw message stays in `error`, never shown
  return { code: 3, stdout: `${JSON.stringify({ version: 1, error: message, reply, ...(e instanceof ItemRefusal ? { refused: e.refused } : {}) })}\n`, stderr: `roadmap-loop: ${message}\n` };
}

const contextOf = ({ env = process.env, cwd = process.cwd(), stdin = '', openspec, gh, load, sleep, lockSleep, ssh, runIndex = runIndexOf } = {}) => ({ env, cwd, stdin, openspec, gh, sleep, lockSleep, ssh, runIndex, load: load ?? (() => readLoad()) });

// Runs the command: { code, stdout, stderr }. `wait` and `hold` sleep, so they run through `runCommand`.
export function main(argv, opts = {}) {
  try {
    const [sub, ...rest] = argv;
    const ctx = contextOf(opts);
    if (sub === 'run') return runCmd(rest, ctx);
    if (sub === 'started') return startedCmd(rest, ctx);
    if (sub === 'item-turn') return itemTurnCmd(rest, ctx);
    if (sub === 'conduct') return conductCmd(rest, ctx);
    if (sub === 'lost') return lostCmd(rest, ctx);
    if (sub === 'item-facts') return itemFactsCmd(rest, ctx);
    if (sub === 'item-order') return itemOrderCmd(rest, ctx);
    if (sub === 'item-stop') return itemStopCmd(rest, ctx);
    if (sub === 'item-anyway') return itemAnywayCmd(rest, ctx);
    if (sub === 'next') return nextCmd(rest, ctx);
    if (sub === 'status') return statusCmd(rest, ctx);
    if (sub === 'checkout') return checkoutCmd(rest, ctx);
    if (sub === 'draft') return draftCmd(rest, ctx);
    if (sub === 'reply') return replyCmd(rest, ctx);
    if (sub === 'compozy-start') return compozyStartCmd(rest, ctx);
    if (sub === 'compozy-tick') return compozyTickCmd(rest, ctx);
    if (sub === 'compozy-state') return compozyStateCmd(rest, ctx);
    if (sub === 'merge-base') return mergeBaseCmd(rest, ctx);
    if (sub === 'push') return pushCmd(rest, ctx);
    if (sub === 'precheck') return precheckCmd(rest, ctx);
    if (sub === 'skip') return skipCmd(rest, ctx);
    if (sub === 'train-end') return trainEndCmd(rest, ctx);
    if (sub === 'siblings') return siblingsCmd(rest, ctx);
    if (sub === 'overlaps') return overlapsCmd(rest, ctx);
    if (sub === 'overlap-record') return overlapRecordCmd(rest, ctx);
    if (sub === 'request') return requestCmd(rest, ctx);
    if (sub === 'answer') return answerCmd(rest, ctx);
    if (sub === 'owner-wait') return ownerWaitCmd(rest, ctx);
    if (sub === 'owner-waits') return ownerWaitsCmd(rest, ctx);
    if (sub === 'answered') return answeredCmd(rest, ctx);
    if (sub === 'pushed') return pushedCmd(rest, ctx);
    if (sub === 'record-delegated') return recordDelegatedCmd(rest, ctx);
    if (sub === 'helper-next') return helperNextCmd(rest, ctx);
    if (sub === 'helper-release') return helperReleaseCmd(rest, ctx);
    if (sub === 'tick-recorded') return tickRecordedCmd(rest, ctx);
    throw new LoopUsageError(USAGE);
  } catch (e) {
    return failure(argv, e);
  }
}

// `main`, and `wait`, `hold` and the others that wait too: the one entry point of the command line.
const WAITING = { wait: waitCmd, hold: holdCmd, 'owner-watch': ownerWatchCmd, 'test-run': testRunCmd, 'live-check': liveCheckCmd };
export async function runCommand(argv, opts = {}) {
  const [sub, ...rest] = argv;
  if (!Object.hasOwn(WAITING, sub)) return main(argv, opts);
  try {
    return await WAITING[sub](rest, contextOf(opts));
  } catch (e) {
    return failure(argv, e);
  }
}

function isMain() {
  try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; }
}

if (isMain()) {
  const argv = process.argv.slice(2);
  runCommand(argv, { stdin: argv[0] === 'run' || argv[0] === 'started' || argv[0] === 'compozy-start' ? readStdin() : '' }).then((r) => {
    process.stdout.write(r.stdout);
    process.stderr.write(r.stderr);
    process.exitCode = r.code;
  });
}
