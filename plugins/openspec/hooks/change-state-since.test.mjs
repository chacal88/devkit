// node scripts/test-suite.mjs plugins/openspec/hooks/change-state-since.test.mjs
// change-state-time, phase 1 (design D-1 to D-4; AC-1, AC-2, AC-3, AC-7): the time a change's state began, the `since` field of
// `changeState`, and the `at` a declared end records.
//
// Invariant: `since` is the ISO UTC time of the run-file record of the branch of `changeState` that decided the state (an in-flight
// entry, a declared end, an owner line, a hold of S13), and `null` for every other branch; `changeState` reads no clock, and every
// other field of the state is what it was for the same inputs. A declared end (`roadmap-loop.mjs reply`, `recordNameInvalid`, the
// base-only stand-in of `helperNext`) records `at`.
// Layer: `change-loop.mjs#changeState` and `sinceOf` (pure), `runFactsOf` (pure), and the commands `roadmap-loop.mjs reply` and
// `change-loop.mjs state` through `main`. Suite: change-state-since.
//
// This file imports only fixtures modules, never a test file; every folder it makes goes through test-tmp.mjs (by the fixtures' helpers).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planChange, cleanEnvLoop as cleanEnv, cmd, FLAGS, projectWith, roadmapText, putRun, stateOf, OFFLINE, agentAct, endAct } from './test-fixtures.mjs';
import { parsed, next as loopNext } from './change-loop-fixtures.mjs';
import { inFlight, sd, implAct, AT } from './roadmap-loop-fixtures.mjs';
import * as CL from './change-loop.mjs';
import * as ROADMAP_LOOP from './roadmap-loop.mjs';
import { HOLD_KINDS } from './run-file.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const T1 = '2026-12-06T08:00:01.000Z';
const T2 = '2026-12-06T08:00:02.000Z';
const T3 = '2026-12-06T08:00:03.000Z';
const NOW = new Date().toISOString();
const noFacts = { conducted: false, claimed: false, hold: null, line: null, inflight: null, declared: null, waits: false };
const facts = (over) => ({ ...noFacts, ...over });
const ownerLine = { gate: 'approval', at: T2 };
const hold = (kind, at = T3, params = {}) => ({ kind, at, recheckAt: null, params });
const implementation = agentAct('a', 'implementation', { stageTitle: 'Implementation' });
const githubEnd = endAct('a', 'waiting-on-github', 'waiting-github', { what: 'merge' }, { stage: 'delivery', stageTitle: 'Delivery' });
const none = { kind: 'none', change: 'a' };
const run = (extra) => ({ task: { id: 't', cron: '*/5 * * * *', at: AT }, ...extra });

// ---------------------------------------------------------------- sinceOf (D-2)
// Invariant: a string `Date.parse` reads gives its ISO UTC form; anything else gives `null`, never an invented time. Layer: `sinceOf`, pure.

test('change-state-time D-2 sinceOf gives an ISO string unchanged', () => {
  assert.equal(CL.sinceOf(T1), T1);
});

test('change-state-time D-2 sinceOf gives the ISO UTC form of a date-only string', () => {
  assert.equal(CL.sinceOf('2026-12-06'), '2026-12-06T00:00:00.000Z');
});

test('change-state-time D-2 sinceOf gives null for a number, null, an absent value and an unreadable string', () => {
  for (const value of [1796544000000, null, undefined, 'not a time', '', {}, []]) assert.equal(CL.sinceOf(value), null, JSON.stringify(value));
});

// ---------------------------------------------------------------- changeState: one test per row of D-1's table (AC-1, AC-2)
// Invariant: each branch of `changeState` sets `since` from the record it read; a branch with no record time gives null. Layer:
// `changeState`, pure. Suite: change-state-since.

const CASES = [
  ['an in-flight stage', null, facts({ inflight: { kind: 'agent', stage: 'implementation', at: T1 } }), T1, 'running'],
  ['an in-flight wait', null, facts({ inflight: { kind: 'wait', what: 'merge', at: T1 } }), T1, 'waiting-on-github'],
  ['an in-flight agent while the action waits on GitHub', githubEnd, facts({ inflight: { kind: 'agent', stage: 'delivery', at: T1 } }), T1, 'waiting-on-github'],
  ['an in-flight entry with no time', null, facts({ inflight: { kind: 'agent', stage: 'implementation' } }), null, 'running'],
  ['a declared blocked end', null, facts({ declared: { state: 'blocked', why: 'held', params: {}, at: T1 } }), T1, 'blocked'],
  ['a declared wait for the owner', null, facts({ declared: { state: 'waiting-for-owner', why: 'waiting-pause', params: { gate: 'pause' }, at: T1 } }), T1, 'waiting-for-owner'],
  ['a declared end with no time (an older run file)', null, facts({ declared: { state: 'blocked', why: 'held', params: {} } }), null, 'blocked'],
  ['an owner line of a conducted run (S10)', implementation, facts({ conducted: true, line: ownerLine, hold: hold('place') }), T2, 'waiting-for-owner'],
  ['a live claim of a conducted run (S11), whatever its time', implementation, facts({ conducted: true, claimed: true, hold: hold('place') }), null, 'running'],
  ['a hold for a place (S13)', implementation, facts({ conducted: true, hold: hold('place') }), T3, 'running'],
  ['a hold for the load (S13)', implementation, facts({ conducted: true, hold: hold('load') }), T3, 'running'],
  ['a hold for a dependency (S13)', implementation, facts({ conducted: true, hold: hold('after', T3, { after: 'x' }) }), T3, 'running'],
  ['a hold of another kind in a conducted run (S12)', implementation, facts({ conducted: true, hold: hold('other') }), null, 'running'],
  ['a gate no line names yet (S12)', endAct('a', 'waiting-for-owner', 'waiting-approval', {}, { stage: 'approval' }), facts({ conducted: true }), null, 'running'],
  ['a start waiting', implementation, facts({ waits: true }), null, 'running'],
  ['no action', null, facts({ waits: false }), null, 'running'],
  ['an action none', none, facts(), null, 'running'],
  ['facts with no branch matching', implementation, facts(), null, 'running'],
  ['an owner line in a run with no task (not read)', implementation, facts({ conducted: false, line: ownerLine }), null, 'running'],
  ['a hold in a run with no task (not read)', implementation, facts({ conducted: false, hold: hold('place') }), null, 'running'],
];

for (const [name, action, f, since, state] of CASES) {
  test(`change-state-time D-1 changeState: ${name} gives since ${since === null ? 'null' : 'of its record'}`, () => {
    const s = CL.changeState(action, f, { lang: 'en', id: 'a' });
    assert.equal(s.since, since);
    assert.equal(s.state, state);
    assert.equal(Object.keys(s).at(-1), 'since', 'since is the last field');
  });

  // AC-7: the record's time is the only thing `since` adds; every other field reads as it did.
  test(`change-state-time AC-7 changeState: ${name} gives the same state with the record's time removed, but for since`, () => {
    const strip = (record) => (record && typeof record === 'object' ? Object.fromEntries(Object.entries(record).filter(([k]) => k !== 'at')) : record);
    const bare = { ...f, inflight: strip(f.inflight), declared: strip(f.declared), line: strip(f.line), hold: strip(f.hold) };
    const { since: _timed, ...withTime } = CL.changeState(action, f, { lang: 'en', id: 'a' });
    const { since: bareSince, ...without } = CL.changeState(action, bare, { lang: 'en', id: 'a' });
    assert.equal(bareSince, null, 'no record time, no since');
    assert.deepEqual(withTime, without);
  });
}

test('change-state-time D-1 changeState: no facts gives since null for each kind of action', () => {
  const actions = [agentAct('a'), implementation, githubEnd, none, endAct('a', 'blocked', 'held', { why: 'held' }), endAct('a', 'archived', 'archived'), null];
  for (const action of actions) assert.equal(CL.changeState(action, null, { lang: 'en', id: 'a' }).since, null, action?.kind ?? 'no action');
});

test('change-state-time D-3 changeState reads no clock: the same inputs give the same state', () => {
  const f = facts({ inflight: { kind: 'agent', stage: 'implementation', at: T1 } });
  const first = CL.changeState(null, f, { lang: 'en', id: 'a' });
  const real = Date.now;
  Date.now = () => { throw new Error('the derivation read the clock'); };
  try { assert.deepEqual(CL.changeState(null, f, { lang: 'en', id: 'a' }), first); } finally { Date.now = real; }
});

// ---------------------------------------------------------------- runFactsOf hands the records whole (D-1)
// Invariant: `runFactsOf` gives `changeState` each record with its `at`; an `after` hides the in-flight entry. Layer: `runFactsOf`, pure.

test('change-state-time D-1 runFactsOf hands the in-flight entry, the hold, the owner line and the declared end with their time', () => {
  const records = {
    inflight: { a: { kind: 'agent', stage: 'proposal', at: T1 } },
    holds: { a: hold('place') },
    ownerWaits: { a: ownerLine },
    declared: { a: { state: 'blocked', why: 'held', params: {}, at: T2 } },
  };
  const f = CL.runFactsOf(run(records), 'a', { onRoadmap: true });
  assert.equal(f.inflight.at, T1);
  assert.equal(f.hold.at, T3);
  assert.equal(f.line.at, T2);
  assert.equal(f.declared.at, T2);
});

test('change-state-time D-1 changeState: an in-flight entry an `after` hides gives since null', () => {
  const f = CL.runFactsOf(run({ inflight: { a: { kind: 'agent', stage: 'proposal', at: T1 } }, after: { a: 'x' } }), 'a', { onRoadmap: true });
  assert.equal(f.inflight, null);
  assert.equal(CL.changeState(implementation, f, { lang: 'en', id: 'a' }).since, null);
});

test('change-state-time D-1 changeState: a live claim whose record has a time gives since null', () => {
  const f = CL.runFactsOf(run({ claims: { a: { at: T1, heartbeat: NOW } }, holds: { a: hold('place', T3) } }), 'a', { onRoadmap: true });
  assert.equal(f.claimed, true);
  assert.equal(CL.changeState(implementation, f, { lang: 'en', id: 'a' }).since, null);
});

// ---------------------------------------------------------------- next and sessionDecide (D-3)
// Invariant: `next`'s action carries a state with `since` null (no facts); a held action of `sessionDecide` carries the `at` of the
// hold it builds, its facts' `now`. Layer: `nextAction` through `main`, and `sessionDecide`. Suite: change-state-since.

test('change-state-time D-3 next: the action carries a state whose since is null', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const { action } = parsed(loopNext(root));
  assert.equal(action.state.since, null);
});

test('change-state-time D-3 sessionDecide: a held action carries since equal to its facts\' now', () => {
  const h = sd(implAct('a'), { occupied: { b: { at: AT } }, now: T1 }).action;
  assert.equal(h.kind, 'held');
  assert.equal(h.state.since, T1);
});

// ---------------------------------------------------------------- a declared end records its time (D-4; AC-3)
// Invariant: `reply` records `at` between the command's start and end, prints what it printed before, and the state command's `since`
// is that `at`. Layer: `roadmap-loop.mjs#main` and `change-loop.mjs#main`, the run file. Suite: change-state-since.

const roadmapRun = () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(root, { session: 'S1', places: 2, inflight: { a: inFlight(), b: inFlight() } });
  return root;
};
const stateSince = (root, id) => {
  const r = CL.main(['state', '--change', id, '--lang', 'en'], { cwd: root, env: cleanEnv, gh: OFFLINE });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout).changes[0].since;
};
const between = (at, start, end) => {
  assert.equal(new Date(at).toISOString(), at, 'at is an ISO UTC string');
  assert.ok(Date.parse(at) >= start && Date.parse(at) <= end, `${at} lies between ${new Date(start).toISOString()} and ${new Date(end).toISOString()}`);
};

test('change-state-time AC-3 reply blocked why=held records at, prints what it printed, and the state command gives since equal to it', () => {
  const root = roadmapRun();
  const start = Date.now();
  const r = cmd(root, ['reply', 'blocked', ...FLAGS, '--param', 'id=a', '--param', 'why=held']);
  const end = Date.now();
  assert.equal(r.code, 0, r.stdout);
  assert.equal(r.stdout.split('\n')[0], 'devkit-end: a blocked');
  const { at, ...record } = stateOf(root).declared.a;
  assert.deepEqual(record, { state: 'blocked', why: 'held', params: {} });
  between(at, start, end);
  assert.equal(stateSince(root, 'a'), at);
});

test('change-state-time AC-3 reply waiting-pr-decision records at, prints what it printed, and the state command gives since equal to it', () => {
  const root = roadmapRun();
  const start = Date.now();
  const r = cmd(root, ['reply', 'waiting-pr-decision', ...FLAGS, '--param', 'id=b', '--param', 'url=https://example.test/pr/1']);
  const end = Date.now();
  assert.equal(r.code, 0, r.stdout);
  assert.equal(r.stdout.split('\n')[0], 'devkit-end: b waiting-for-owner');
  const { at, ...record } = stateOf(root).declared.b;
  assert.deepEqual(record, { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { url: 'https://example.test/pr/1', gate: 'decision' } });
  between(at, start, end);
  assert.equal(stateSince(root, 'b'), at);
});

test('change-state-time AC-2 the state command gives since null for a change with no record (outside a run)', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const r = CL.main(['state', '--change', 'feat', '--lang', 'en'], { cwd: root, env: cleanEnv, gh: OFFLINE });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).changes[0].since, null);
});

// ---------------------------------------------------------------- the time a hold began (hold-since-keeps-first-at H-1, H-3)
// Invariant: a `place`, `load` or `after` hold recorded again keeps the time it began, its `since`; anything else starts a new time; the
// hold's `at` and the wake key stay the last record's.

const HS_KINDS = ['place', 'load', 'after'];
const hsParams = (kind) => (kind === 'after' ? { after: 'z' } : {});
const hsSince = (kind, over) => CL.changeState(none, facts({ conducted: true, hold: { ...hold(kind, T3, hsParams(kind)), ...over } }), { lang: 'en', id: 'a' }).since;

// Invariant (AC-3): a hold written before it kept its first time began at its record. Layer: `changeState`, pure. Suite: change-state-since.
test('hold-since AC-3 changeState: a place, load or after hold with no since gives since equal to its at', () => {
  for (const kind of HS_KINDS) assert.equal(hsSince(kind, {}), T3, kind);
});

// Invariant (AC-1): a hold's time is the time it began, not its last record's. Layer: `changeState`, pure. Suite: change-state-since.
test('hold-since AC-1 changeState: a place, load or after hold whose since is earlier than its at gives since equal to its since', () => {
  for (const kind of HS_KINDS) assert.equal(hsSince(kind, { since: T1 }), T1, kind);
});

// Invariant (AC-3): an unreadable first time is never invented: the record's `at` stands, and with neither there is no time. Layer: `changeState`, pure. Suite: change-state-since.
test('hold-since AC-3 changeState: a since that does not parse gives the hold\'s at, and neither readable gives null', () => {
  for (const kind of HS_KINDS) {
    assert.equal(hsSince(kind, { since: 'not a time' }), T3, kind);
    assert.equal(hsSince(kind, { since: 'not a time', at: 'nor this' }), null, kind);
  }
});

// Invariant (design D-1): a claim takes a mark from the holds whose time the state reads (`HELD_TEXT`'s kinds) and from no other. Layer: `heldMarkOf`, pure. Suite: change-state-since.
test('hold-since D-1 heldMarkOf: only a place, load or after hold leaves a mark, the kinds HELD_TEXT names', () => {
  const marked = HOLD_KINDS.filter((kind) => ROADMAP_LOOP.heldMarkOf({ ...hold(kind, T3, { after: 'z' }), since: T1 }) !== null);
  assert.deepEqual([...marked].sort(), [...HS_KINDS].sort());
  assert.deepEqual([...marked].sort(), Object.keys(CL.HELD_TEXT).map((code) => code.replace(/^held-/, '')).sort());
  for (const kind of HS_KINDS) {
    const after = kind === 'after' ? 'z' : null;
    const record = hold(kind, T3, { after: 'z' });
    assert.deepEqual(ROADMAP_LOOP.heldMarkOf({ ...record, since: T1 }), { kind, since: T1, after }, `${kind}: its since`);
    assert.deepEqual(ROADMAP_LOOP.heldMarkOf(record), { kind, since: T3, after }, `${kind}: no since, its at`);
    assert.deepEqual(ROADMAP_LOOP.heldMarkOf({ ...record, since: 'not a time' }), { kind, since: T3, after }, `${kind}: an unreadable since, its at`);
    assert.equal(ROADMAP_LOOP.heldMarkOf({ ...record, at: null }), null, `${kind}: neither readable`);
  }
  for (const absent of [undefined, null, 'load']) assert.equal(ROADMAP_LOOP.heldMarkOf(absent), null, String(absent));
});
