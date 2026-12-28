// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs --test-name-pattern="^remote-items"
// item-sessions-other-machines (design D-1 to D-11, tests T-1 to T-48 and the three of `proof/notes-phase-2.md`: 51 tests): the typed run starts the waiting session of an item that a listed machine holds, on that
// machine, through the app's SSH connection; the probe's two verbs (`item-facts`, `item-order`) read and write that machine's run file; the run file records the machine of a remote item.
// No test runs `ssh`, starts a session or sends a message: the other machine is this machine, reached through the fixture `localSsh` (its pack installed by a fixture file), and the host of the
// setting is `far`. Every fixture builds its folders in the test's temporary folder. Each test states its invariant, its layer and its suite in its comment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { join, basename } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { cleanEnvLoop as cleanEnv, cmd, doRun, jsonOf, putRun, projectWith, roadmapText, addOpen, FLAGS } from './test-fixtures.mjs';
import { ITEM, MARKER, HERE } from './roadmap-loop-fixtures.mjs';
import { remoteProject, silentSsh, localSsh } from './roadmap-loop-upfront-fixtures.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { useGit, spawnGit, execGit } from './guard.mjs';
import { openChange, render, MESSAGES, thisMachine, sessionTitleOf, TITLE_MARK, HOOKS_DIR } from './change-loop.mjs';
import { emptyRun, readRun, runFilePath } from './run-file.mjs';
import * as RUN_FILE from './run-file.mjs';
import * as LOOP from './roadmap-loop.mjs';

fakeGitFile();

// The names this change adds are read through the module namespaces above, so a missing one fails its own test with a TypeError and not the file's whole link.
const PACK = JSON.parse(readFileSync(join(HERE, '..', '.claude-plugin', 'plugin.json'), 'utf8')).version;
const FAR = 'far';
const NEAR = 'near';
const entryAt = (folder, places = 2) => ({ host: FAR, folder, places });
const machinesAt = (folder, places = 2) => JSON.stringify([entryAt(folder, places)]);
const machinesUnlisted = JSON.stringify([{ host: NEAR, folder: '/srv/near', places: 1 }]);
const ago = (ms) => new Date(Date.now() - ms).toISOString();
// The nine keys of the input `start-session` is given for an item that is local: the remote input is these, then `target`, `host` and `cwd` (design D-3).
const LOCAL_KEYS = ['initiation', 'title', 'name', 'prompt', 'background', 'context', 'use_worktree', 'model', 'wake_when_done'];

const fileOf = (root) => readRun(runFilePath(root));
const rawOf = (root) => (existsSync(runFilePath(root)) ? readFileSync(runFilePath(root), 'utf8') : null);
const startsOf = (r) => jsonOf(r.stdout).actions.filter((a) => a.kind === 'start-session');
const probeVerbs = (calls) => calls.map((c) => c.argv[3]);
// An ssh that answers nothing and records the verb of each call: a run that must ask no machine leaves `calls` empty.
const spyOf = (calls = []) => (host, argv) => { calls.push({ host, argv }); return silentSsh(); };
// The ssh of a machine whose pack lives in `hooks`, not where this machine's pack does: the answer of `item-facts` names that folder.
const reporting = (inner, hooks) => (host, argv, options) => {
  const r = inner(host, argv, options);
  if (argv[3] !== 'item-facts' || r.status !== 0) return r;
  const data = JSON.parse(r.stdout);
  return { ...r, stdout: `${JSON.stringify({ ...data, pack: { ...data.pack, hooks } })}\n` };
};
// A project with a claim on `origin` for each id of `claims` (the other machine's clone is `t.other`), and the run typed on it.
const projectOf = (lines, claims) => remoteProject(lines, claims);
const runOn = (t, { word = '', ssh, machines = machinesAt(t.other), extra = [], lang = 'en' } = {}) => cmd(t.main, ['run', '--lang', lang, '--load-limit', '80', '--session', 'S1', '--machines', machines, ...extra], { stdin: word, ssh });
const packSsh = (calls = []) => localSsh(calls, { version: PACK });

// ---------------------------------------------------------------- D-1: the place of an item

const MACHINES = [{ host: FAR, folder: '/srv/far', places: 2 }];
const never = () => { throw new Error('the claim on origin was asked'); };
const runWith = (patch = {}) => ({ ...emptyRun(), ...patch });
const placeOf = (run, id, over = {}) => LOOP.itemPlaceOf(run, id, { open: new Set(), machines: MACHINES, here: 'mac', remote: () => ({ kind: 'free' }), ...over });
const REMOTE_RECORD = { host: FAR, folder: '/srv/far', places: 2 };

// Invariant (AC-9): a folder of the change in a checkout of this clone makes the item local, whatever a record says. Layer: `itemPlaceOf` (rule 1). Suite: this file.
test('remote-items AC-1 place: a folder here wins over every record', () => {
  const run = runWith({ items: { e: ITEM({ session: null, remote: REMOTE_RECORD }) }, placed: { e: { machine: FAR, at: null } } });
  assert.deepEqual(placeOf(run, 'e', { open: new Set(['e']), remote: never }), { kind: 'here' });
  // The negative: the same records with no folder here name the listed machine.
  assert.equal(placeOf(run, 'e', { open: new Set() }).kind, 'remote');
});

// Invariant (AC-1): the run's own record, a placed record and a claim that name a listed host each make the item remote, with the listed entry. Layer: `itemPlaceOf` (rules 2, 3, 4). Suite: this file.
test('remote-items AC-1 place: the run\'s own record, a placed record and a claim naming a listed host are remote', () => {
  const byRecord = runWith({ items: { e: ITEM({ session: null, remote: REMOTE_RECORD }) } });
  assert.deepEqual(placeOf(byRecord, 'e', { remote: never }), { kind: 'remote', entry: MACHINES[0] }, 'rule 2: the run file\'s own record');
  const byPlaced = runWith({ placed: { e: { machine: FAR, at: null } } });
  assert.deepEqual(placeOf(byPlaced, 'e', { remote: never }), { kind: 'remote', entry: MACHINES[0] }, 'rule 3: a placed record');
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'elsewhere', machine: FAR }) }), { kind: 'remote', entry: MACHINES[0] }, 'rule 4: a claim on origin');
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'take' }) }), { kind: 'here' }, 'a claim that is ours or free is rule 5');
});

// Invariant (AC-2): a record or a claim that names a host the setting does not list gives `machine-unlisted` with that host; a placed record of this machine's own name is not remote. Layer: `itemPlaceOf` (rules 2, 3, 4). Suite: this file.
test('remote-items AC-2 place: a record, a placed record or a claim naming an unlisted host is machine-unlisted', () => {
  const unlisted = { kind: 'none', why: 'machine-unlisted', machine: NEAR };
  const byRecord = runWith({ items: { e: ITEM({ session: null, remote: { ...REMOTE_RECORD, host: NEAR } }) } });
  assert.deepEqual(placeOf(byRecord, 'e', { remote: never }), unlisted, 'rule 2');
  assert.deepEqual(placeOf(runWith({ placed: { e: { machine: NEAR, at: null } } }), 'e', { remote: never }), unlisted, 'rule 3');
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'elsewhere', machine: NEAR }) }), unlisted, 'rule 4');
  assert.deepEqual(placeOf(runWith({ placed: { e: { machine: 'mac', at: null } } }), 'e'), { kind: 'here' }, 'a placed record naming this machine is no other machine');
});

// Invariant (AC-2): a claim that names no machine gives `machine-unnamed`, with no machine in the answer. Layer: `itemPlaceOf` (rule 4). Suite: this file.
test('remote-items AC-2 place: a claim that names no machine is machine-unnamed', () => {
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'elsewhere', machine: null }) }), { kind: 'none', why: 'machine-unnamed' });
  assert.deepEqual(placeOf(runWith(), 'e', { machines: [], remote: () => ({ kind: 'elsewhere', machine: null }) }), { kind: 'none', why: 'machine-unnamed' }, 'with no machines listed too');
});

// Invariant (AC-9): with the `machines` setting unset every record and claim reads as an unlisted machine and nothing is asked over SSH. Layer: `runCmd` over `itemPlaceOf`. Suite: this file.
test('remote-items AC-9 place: with no machines setting nothing is asked over SSH', () => {
  const calls = [];
  const unlisted = [{ change: 'ee', why: 'machine-unlisted' }];
  // The run file's own record (rule 2).
  const byRecord = projectWith(roadmapText('[ ] ee'));
  putRun(byRecord, { queue: ['ee'], items: { ee: ITEM({ session: null, remote: REMOTE_RECORD }) } });
  assert.deepEqual(jsonOf(doRun(byRecord, '', { ssh: spyOf(calls) }).stdout).noSession, unlisted, 'a run file record');
  // A placed record (rule 3).
  const byPlaced = projectWith(roadmapText('[ ] ee'));
  putRun(byPlaced, { placed: { ee: { machine: FAR, at: ago(5 * 60_000) } } });
  assert.deepEqual(jsonOf(doRun(byPlaced, '', { ssh: spyOf(calls) }).stdout).noSession, unlisted, 'a placed record');
  // A claim on origin (rule 4).
  const byClaim = projectOf(['[ ] ee'], { ee: FAR });
  assert.deepEqual(jsonOf(cmd(byClaim.main, ['run', ...FLAGS, '--session', 'S1'], { ssh: spyOf(calls) }).stdout).noSession, unlisted, 'a claim');
  assert.deepEqual(calls, [], 'no call to any machine');
});

// ---------------------------------------------------------------- D-2, D-3: the typed run starts the session on the listed machine

const REMOTE_INPUT_KEYS = [...LOCAL_KEYS, 'target', 'host', 'cwd'];

// Invariant (AC-1): an item whose claim names a listed host gets a start with `target: ssh`, that host and that machine's clone, stays out of `noSession`, and its record keeps the machine. Layer: `runCmd`, `startInputOf`. Suite: this file.
test('remote-items AC-1 run: a listed claim gives a start with target ssh, host and cwd, and leaves noSession', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const calls = [];
  const r = runOn(t, { ssh: packSsh(calls) });
  assert.equal(r.code, 0, r.stdout);
  const out = jsonOf(r.stdout);
  assert.deepEqual(out.noSession, []);
  const [s] = startsOf(r);
  assert.equal(s.change, 'ee');
  assert.deepEqual(Object.keys(s.input), REMOTE_INPUT_KEYS);
  assert.deepEqual([s.input.target, s.input.host, s.input.cwd], ['ssh', FAR, t.other]);
  assert.equal(s.input.use_worktree, false, 'the session makes its own worktree by its own open');
  const item = fileOf(t.main).items.ee;
  assert.deepEqual({ ...item, marker: 'm', at: 'x' }, { session: null, marker: 'm', at: 'x', refused: null, lost: null, remote: entryAt(t.other) });
  assert.match(item.marker, /^[0-9a-f]{16}$/);
  assert.deepEqual(calls.map((c) => [c.host, c.argv.slice(0, 4)]), [[FAR, ['node', '--input-type=module', '-', 'item-facts']]], 'the machine is asked once, for its facts');
});

// Invariant (AC-9): a local item beside a remote one gets today's input and entry, with no `target`, `host` or `cwd`, and its prompt has no `--remote`. Layer: `runCmd`, `startInputOf`. Suite: this file.
test('remote-items AC-9 run: a local item beside a remote one has today\'s input, no target, host or cwd', () => {
  const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
  const r = runOn(t, { ssh: packSsh() });
  assert.equal(r.code, 0, r.stdout);
  const starts = startsOf(r);
  assert.deepEqual(starts.map((s) => s.change), ['ee', 'll']);
  const local = starts.find((s) => s.change === 'll');
  assert.deepEqual(Object.keys(local.input), LOCAL_KEYS);
  assert.equal(local.input.title, sessionTitleOf({ mark: TITLE_MARK.waiting, machine: thisMachine(), stage: 'open', id: 'll', lang: 'en' }));
  assert.ok(local.input.prompt.includes(`node "${HOOKS_DIR}/roadmap-loop.mjs" item-turn `), local.input.prompt);
  assert.ok(!local.input.prompt.includes('--remote'), local.input.prompt);
  const run = fileOf(t.main);
  assert.deepEqual({ ...run.items.ll, marker: 'm', at: 'x' }, { session: null, marker: 'm', at: 'x', refused: null, lost: null });
  assert.equal(Object.hasOwn(run.items.ll, 'remote'), false);
  assert.equal(Object.hasOwn(run.items.ee, 'remote'), true);
});

// A git runner that refuses the fetch of one branch of `origin` (remoteVerdict's own `+refs/heads/<id>:...` refspec) and passes every other call to the runner in place: the claim of that branch cannot be refreshed.
const withoutFetchOf = (fn) => {
  const key = Symbol.for('devkit.git-runner');
  const before = globalThis[key];
  const refused = (args) => args.some((a) => typeof a === 'string' && a.startsWith('+refs/heads/'));
  // The call the runner in place would have served, made through the seam with that runner put back for its length.
  const through = (call) => { const mine = globalThis[key]; globalThis[key] = before; try { return call(); } finally { globalThis[key] = mine; } };
  const restore = useGit({
    spawnSync: (args, options) => (refused(args) ? { status: 128, stdout: '', stderr: 'fatal: unable to access origin', error: undefined } : through(() => spawnGit(args, options))),
    execFileSync: (args, options) => {
      if (refused(args)) throw Object.assign(new Error('fatal: unable to access origin'), { status: 128, stdout: '', stderr: 'fatal: unable to access origin' });
      return through(() => execGit(args, options));
    },
  });
  try { return fn(); } finally { restore(); }
};

// Invariant (AC-2): an item of an unlisted machine and one whose claim cannot be read are listed in `noSession` with their reasons and one line each, nothing is recorded, and no machine is asked. Layer: `runCmd`. Suite: this file.
test('remote-items AC-2 run: an unlisted and an unnamed item are in noSession with their reasons and one line each, nothing recorded, no SSH to the unlisted machine', () => {
  const t = projectOf(['[ ] ee', '[ ] uu'], { ee: FAR });
  // `u` is opened on the other machine after the project's own fetch, and the fetch of its branch fails: its claim is read through GitHub, which is offline, so the claim names no machine.
  openChange(t.other, 'uu', { script: 'devkit', why: 'doubt', request: 'Do u\n', lang: 'en', env: cleanEnv, machine: FAR });
  const calls = [];
  const r = withoutFetchOf(() => runOn(t, { ssh: spyOf(calls), machines: machinesUnlisted }));
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why: 'machine-unlisted' }, { change: 'uu', why: 'machine-unnamed' }]);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unlisted', { id: 'ee', machine: FAR })).length - 1, 1);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unnamed', { id: 'uu' })).length - 1, 1);
  assert.deepEqual(startsOf(r), []);
  assert.deepEqual(Object.keys(fileOf(t.main).items), [], 'nothing is recorded for them');
  assert.deepEqual(calls, [], 'no call to any machine');
});

// Invariant (AC-4): a machine that does not answer, one with no pack and one with another pack version each give their own reason and line, the item gets no start, and the other items keep theirs. Layer: `runCmd`, `remoteAnswersOf`, `packVerdictOf`. Suite: this file.
test('remote-items AC-4 run: a silent machine, a missing pack and another pack version each give their own reason, and the other items their actions', () => {
  const variants = [
    ['silent', () => silentSsh, 'machine-silent', (id) => render('en', 'roadmap-no-session-silent', { id, machine: FAR, error: 'ssh: connect to host avel port 22: no route to host' })],
    ['pack missing', () => localSsh([], { installed: false }), 'pack-missing', (id) => render('en', 'roadmap-no-session-pack-missing', { id, machine: FAR })],
    ['pack version', () => localSsh([], { version: '9.9.9' }), 'pack-version', (id) => render('en', 'roadmap-no-session-pack-version', { id, machine: FAR, installed: '9.9.9' })],
  ];
  for (const [name, sshOf, why, line] of variants) {
    const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
    const r = runOn(t, { ssh: sshOf() });
    assert.equal(r.code, 0, `${name}: ${r.stdout}`);
    assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why }], name);
    assert.equal(r.stdout.split(line('ee')).length - 1, 1, `${name}: one line`);
    assert.deepEqual(startsOf(r).map((s) => s.change), ['ll'], `${name}: the other item keeps its action`);
  }
});

// Invariant (AC-4): the host's refusal of a remote start is recorded with the host's words and no title, as for a local one, and the local item beside it is kept. Layer: `startedCmd`. Suite: this file.
test('remote-items AC-4 started: a refused remote start is recorded with the host\'s words and no title, the local one kept', () => {
  const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
  assert.equal(runOn(t, { ssh: packSsh() }).code, 0);
  const r = cmd(t.main, ['started', '--roadmap', 'default', ...FLAGS], { stdin: JSON.stringify([{ change: 'ee', refused: 'no such connection' }, { change: 'll', session: 'local_l' }]) });
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(t.main);
  assert.equal(run.items.ee.refused, 'no such connection');
  assert.equal(run.items.ee.session, null);
  assert.deepEqual(run.items.ee.remote, entryAt(t.other), 'the machine stays recorded');
  assert.equal(Object.hasOwn(run.titles, 'ee'), false, 'no title for a session that does not exist');
  assert.equal(run.items.ll.session, 'local_l');
  assert.equal(run.titles.ll.session, 'local_l');
  assert.ok(jsonOf(r.stdout).lines.includes(render('en', 'roadmap-no-session-refused', { id: 'ee', error: 'no such connection' })));
});

// Invariant (AC-5): the prompt of a remote item names the hooks folder the machine's pack reported, never this machine's, and its turn runs `item-turn --remote`. Layer: `itemPromptOf`, `startInputOf`. Suite: this file.
test('remote-items AC-5 run: the remote prompt names the hooks folder the probe reported, never this machine\'s, and runs item-turn --remote', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const r = runOn(t, { ssh: reporting(packSsh(), '/far/pack/hooks') });
  assert.equal(r.code, 0, r.stdout);
  const [s] = startsOf(r);
  const { marker } = fileOf(t.main).items.ee;
  const prompt = s.input.prompt.split('\n');
  assert.equal(prompt.length, 3);
  assert.equal(prompt[0], `devkit-roadmap-item: default ee ${marker}`);
  assert.ok(prompt[2].startsWith('Run: node "/far/pack/hooks/roadmap-loop.mjs" item-turn --roadmap default --change ee --marker '), prompt[2]);
  assert.match(prompt[2], / --remote\b/);
  assert.ok(prompt[2].includes('"An item\'s session" of /far/pack/hooks/../skills/devkit/SKILL.md'), prompt[2]);
  assert.ok(!s.input.prompt.includes(HOOKS_DIR), 'this machine\'s hooks folder is nowhere in it');
});

// Invariant (AC-6): the waiting title of a remote item names its host, in both languages, and `started` records it; a local item's title still names this machine. Layer: `waitingTitleOf`, `startInputOf`, `startedCmd`. Suite: this file.
test('remote-items AC-6 run and started: the waiting title names the listed host in en and pt-BR, and started records it', () => {
  for (const lang of ['en', 'pt-BR']) {
    const titleOf = (machine, id) => sessionTitleOf({ mark: TITLE_MARK.waiting, machine, stage: 'open', id, lang });
    const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
    const r = runOn(t, { ssh: packSsh(), lang });
    assert.equal(r.code, 0, `${lang}: ${r.stdout}`);
    const inputs = Object.fromEntries(startsOf(r).map((s) => [s.change, s.input]));
    assert.equal(inputs.ee.title, titleOf(FAR, 'ee'), lang);
    assert.ok(inputs.ee.title.includes(FAR), lang);
    assert.equal(inputs.ll.title, titleOf(thisMachine(), 'll'), `${lang}: a local item names this machine`);
    const started = cmd(t.main, ['started', '--roadmap', 'default', '--lang', lang, '--load-limit', '80'], { stdin: JSON.stringify([{ change: 'ee', session: 'local_e' }, { change: 'll', session: 'local_l' }]) });
    assert.equal(started.code, 0, started.stdout);
    const run = fileOf(t.main);
    assert.equal(run.titles.ee.title, titleOf(FAR, 'ee'), `${lang}: started records the remote title`);
    assert.equal(run.titles.ll.title, titleOf(thisMachine(), 'll'), lang);
    assert.equal(RUN_FILE.itemMachineOf(run, 'ee'), FAR);
    assert.equal(RUN_FILE.itemMachineOf(run, 'll'), thisMachine());
  }
});

// Invariant (AC-1): two remote items on one host ask that host once, for both ids. Layer: `remoteAnswersOf`. Suite: this file.
test('remote-items AC-1 run: two remote items on one host ask that host once', () => {
  const t = projectOf(['[ ] e1', '[ ] e2'], { e1: FAR, e2: FAR });
  const calls = [];
  const r = runOn(t, { ssh: packSsh(calls) });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(startsOf(r).map((s) => s.change), ['e1', 'e2']);
  assert.deepEqual(probeVerbs(calls), ['item-facts'], 'one call');
  assert.deepEqual(calls[0].argv.slice(4).map(String), [t.other, PACK, 'default', '80', 'e1', 'e2']);
});

// Invariant (AC-2): an item whose recorded host left the setting is dropped from the run and listed `machine-unlisted`: its item, order, wake and title go. Layer: `runCmd`. Suite: this file.
test('remote-items AC-2 run: an item whose recorded host left the setting is dropped and listed machine-unlisted', () => {
  const root = projectWith(roadmapText('[ ] ee', '[ ] ll'));
  putRun(root, {
    queue: ['ee', 'll'], places: 2,
    items: { ee: ITEM({ session: 'local_e', remote: REMOTE_RECORD }), ll: ITEM({ session: 'local_l', marker: 'bbbbbbbbbbbbbbbb' }) },
    orders: { ee: { at: ago(9 * 60_000), session: 'local_e', claimedAt: null } },
    wakes: { ee: { at: ago(8 * 60_000), key: 'k' } },
    titles: { ee: { session: 'local_e', title: 'a title', at: ago(10 * 60_000) } },
  });
  const calls = [];
  const r = doRun(root, '2', { extra: ['--machines', machinesUnlisted, '--live', 'local_e', '--live', 'local_l'], ssh: spyOf(calls) });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why: 'machine-unlisted' }]);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unlisted', { id: 'ee', machine: FAR })).length - 1, 1);
  const run = fileOf(root);
  for (const key of ['items', 'orders', 'wakes', 'titles']) assert.equal(Object.hasOwn(run[key], 'ee'), false, `${key} no longer holds e`);
  assert.equal(run.items.ll.session, 'local_l', 'the local item beside it is kept');
  assert.deepEqual(calls, [], 'no call to any machine');
});

// Invariant (AC-8): a remote session a `--live` flag names is kept, `--live-unknown` keeps it and says so, neither gives it a new start on its host, and a kept session never turns into `noSession` when its host is silent. Layer: `sessionNeed`, `runCmd`. Suite: this file.
test('remote-items AC-8 run: a remote session --live names is kept, --live-unknown keeps it and says so, and with neither it gets a new start on its host', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const seed = () => putRun(t.main, { queue: ['ee'], places: 1, items: { ee: ITEM({ session: 'local_e', remote: entryAt(t.other) }) } });
  // 1. `--live` names it: kept, and the machine is not asked (a kept session needs no hooks folder).
  seed();
  let calls = [];
  let r = runOn(t, { ssh: packSsh(calls), extra: ['--live', 'local_e'] });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []], '--live');
  assert.equal(fileOf(t.main).items.ee.session, 'local_e');
  assert.deepEqual(calls, [], '--live: no call');
  // 2. `--live-unknown`: kept and said once.
  seed();
  calls = [];
  r = runOn(t, { ssh: packSsh(calls), extra: ['--live-unknown'] });
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []], '--live-unknown');
  assert.equal(r.stdout.split(render('en', 'roadmap-sessions-kept')).length - 1, 1);
  assert.equal(fileOf(t.main).items.ee.session, 'local_e');
  // 3. Neither: the recorded session counts as closed, and a new start is for its host.
  seed();
  r = runOn(t, { ssh: packSsh() });
  const [s] = startsOf(r);
  assert.deepEqual([s.change, s.input.target, s.input.host, s.input.cwd], ['ee', 'ssh', FAR, t.other], 'neither flag');
  assert.notEqual(fileOf(t.main).items.ee.marker, MARKER);
  assert.equal(fileOf(t.main).items.ee.session, null);
  // 4. Kept, with the machine silent: still kept, out of `noSession`, no start.
  seed();
  r = runOn(t, { ssh: silentSsh, extra: ['--live', 'local_e'] });
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []], 'kept with far silent');
  assert.equal(fileOf(t.main).items.ee.session, 'local_e');
});

// ---------------------------------------------------------------- D-6, D-7: the probe's two verbs and the verbs it runs

// The run file at `t.other` in the form a clone holds it. `session: null` is a run file no run was typed on.
const putFar = (t, patch = {}) => putRun(t.other, { session: null, ...patch });
const askFacts = (t, ssh, ids = ['e']) => LOOP.askMachine(entryAt(t.other), 'item-facts', [t.other, PACK, 'default', '80', ...ids], { ssh });
const askOrder = (t, ssh, { marker = MARKER, session = 'local_e', places = '2', id = 'e' } = {}) => LOOP.askMachine(entryAt(t.other), 'item-order', [t.other, PACK, 'default', id, marker, session, places], { ssh });
const farRun = (t) => readRun(runFilePath(t.other));

// Invariant (AC-5): `item-facts` with the pack at this machine's version answers with the hooks folder and version of that pack, one entry per id, and writes nothing. Layer: `machine-probe.mjs`, `itemFactsCmd`. Suite: this file.
test('remote-items AC-5 probe: item-facts with the pack at this version answers with the pack\'s hooks and writes nothing', () => {
  const t = projectOf(['[ ] e'], {});
  putFar(t, { queue: ['e'], items: { e: ITEM({ session: 'local_e' }) }, orders: { e: { at: ago(60_000), session: 'local_e', claimedAt: null } } });
  const before = rawOf(t.other);
  const calls = [];
  const r = askFacts(t, packSsh(calls), ['e', 'zz']);
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.data.version, 1);
  assert.deepEqual(r.data.pack, { hooks: join(HERE, '..', 'hooks'), version: PACK });
  assert.equal(typeof r.data.load, 'number');
  assert.equal(r.data.ran, false);
  assert.equal(r.data.items.e.marker, MARKER);
  assert.deepEqual([r.data.items.zz.marker, r.data.items.zz.wake], [null, null], 'an id the file does not record');
  assert.equal(rawOf(t.other), before, 'the run file is byte for byte as it was');
  assert.deepEqual([calls[0].host, calls[0].argv.slice(0, 4)], [FAR, ['node', '--input-type=module', '-', 'item-facts']]);
});

// Invariant (AC-4): no installation of the pack is `pack-missing` and another version is `pack-version` with the installed one, for both verbs, and neither writes. Layer: `machine-probe.mjs#packFor`. Suite: this file.
test('remote-items AC-4 probe: no pack is pack-missing and another version is pack-version with the installed one, for item-facts and item-order', () => {
  const t = projectOf(['[ ] e'], {});
  const cases = [
    ['item-facts, no pack', askFacts(t, localSsh([], { installed: false })), 'pack-missing', undefined],
    ['item-facts, other version', askFacts(t, localSsh([], { version: '9.9.9' })), 'pack-version', '9.9.9'],
    ['item-order, no pack', askOrder(t, localSsh([], { installed: false })), 'pack-missing', undefined],
    ['item-order, other version', askOrder(t, localSsh([], { version: '9.9.9' })), 'pack-version', '9.9.9'],
  ];
  for (const [name, r, code, installed] of cases) {
    assert.equal(r.ok, false, name);
    assert.equal(r.code, code, name);
    assert.equal(r.installed, installed, name);
    assert.equal(typeof r.error, 'string', name);
  }
  assert.equal(existsSync(runFilePath(t.other)), false, 'an order refused for its pack writes nothing');
});

// Invariant (AC-3): `item-order` writes the queue entry, the item, the order and the places on that machine, and the same marker and session again keeps the order as it is, `claimedAt` included. Layer: `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 item-order: writes the queue, the item, the order and the places, and a repeat keeps claimedAt', () => {
  const t = projectOf(['[ ] e'], {});
  const ssh = packSsh();
  const first = askOrder(t, ssh);
  assert.equal(first.ok, true, JSON.stringify(first));
  assert.equal(first.data.ordered, 'e');
  const run = farRun(t);
  assert.deepEqual(run.queue, ['e']);
  assert.deepEqual({ ...run.items.e, at: 'x' }, { session: 'local_e', marker: MARKER, at: 'x', refused: null, lost: null });
  assert.deepEqual({ ...run.orders.e, at: 'x' }, { at: 'x', session: 'local_e', claimedAt: null });
  assert.equal(run.places, 2, 'the file records no run session, so the places are the machine\'s entry');
  assert.deepEqual(Object.keys(run.items), ['e'], 'no other item');
  // The session took the order up; the same order again changes nothing.
  const taken = ago(30_000);
  LOOP.updateRun(runFilePath(t.other), (cur) => { cur.orders.e.claimedAt = taken; return cur; });
  const kept = farRun(t).orders.e;
  assert.equal(kept.claimedAt, taken);
  const again = askOrder(t, ssh);
  assert.equal(again.ok, true, JSON.stringify(again));
  assert.deepEqual(farRun(t).orders.e, kept, 'the order, its claimedAt included, is as it was');
});

// Invariant (AC-3): a run typed on that machine and not ended refuses the write, through the probe and on the verb itself, and the file is left as it was; an ended run does not refuse. Layer: `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 item-order: a run typed there and not ended refuses the write and leaves the file as it was', () => {
  const t = projectOf(['[ ] e'], {});
  putRun(t.other, { places: 1 }); // `session: S1`, no `ended`: a run typed there
  const before = rawOf(t.other);
  const r = askOrder(t, packSsh());
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.code, 'refused');
  assert.ok(r.error.includes(basename(runFilePath(t.other))), r.error);
  assert.match(r.error, /\/devkit roadmap stop/);
  const direct = cmd(t.other, ['item-order', '--roadmap', 'default', '--change', 'e', '--marker', MARKER, '--session', 'local_e', '--places', '2']);
  assert.equal(direct.code, 3);
  assert.equal(JSON.parse(direct.stdout).refused, 'run-typed-there');
  assert.equal(rawOf(t.other), before, 'the file is byte for byte as it was');
  // The negative: the same file, ended, takes the order.
  putRun(t.other, { places: 1, ended: { why: 'done', at: ago(60_000), task: null } });
  assert.equal(askOrder(t, packSsh()).ok, true);
});

// Invariant (AC-7): `item-facts` reads that clone's own file and facts: its load, the places its live claims and untaken orders hold, and the wake key `wakeDue` gives each id there. Layer: `itemFactsCmd`. Suite: this file.
test('remote-items AC-7 item-facts: load, taken and the wake key read that clone\'s own file and facts', () => {
  const t = projectOf(['[ ] e'], {});
  const HOLD_AT = ago(20 * 60_000);
  putFar(t, {
    queue: ['e', 'f'], places: 3,
    items: { e: ITEM({ session: 'local_e', marker: 'eeeeeeeeeeeeeeee' }), f: ITEM({ session: 'local_f', marker: 'ffffffffffffffff' }) },
    orders: {
      e: { at: ago(60_000), session: 'local_e', claimedAt: null }, // not taken up: a place
      f: { at: ago(30 * 60_000), session: 'local_f', claimedAt: ago(25 * 60_000) },
    },
    holds: { f: { kind: 'github', at: HOLD_AT, recheckAt: null, params: {} } }, // ready there
    claims: { g: { session: 'sg', at: ago(3_600_000), heartbeat: ago(60_000) } }, // a live claim: a place
  });
  const facts = (load) => JSON.parse(cmd(t.other, ['item-facts', '--roadmap', 'default', '--load-limit', '80', '--change', 'e', '--change', 'f', '--change', 'zz'], { load }).stdout);
  const data = facts(10);
  assert.equal(data.version, 1);
  assert.equal(data.load, 10);
  assert.equal(data.taken, 2, 'one live claim and one order not taken up');
  assert.equal(data.ran, false);
  assert.deepEqual(data.items.e, { marker: 'eeeeeeeeeeeeeeee', claimedAt: null, wake: null }, 'an order not taken up is its own turn\'s message: no wake');
  assert.equal(data.items.f.marker, 'ffffffffffffffff');
  assert.equal(data.items.f.wake, `local_f|github@${HOLD_AT}`, 'a hold ready there gives its key');
  assert.deepEqual([data.items.zz.marker, data.items.zz.wake], [null, null]);
  assert.equal(facts(55).load, 55, 'the load is this call\'s own');
});

// ---------------------------------------------------------------- D-4, D-5: the run file's record and the messages

// Invariant (AC-2): an item keeps a whole `remote` record and is dropped when `remote` is there and is not whole, so a broken record never makes a remote item local. Layer: `readSessions`. Suite: this file.
test('remote-items AC-2 readRun: an item keeps a whole remote, and an item whose remote is not whole is dropped', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, {
    items: {
      a: ITEM({ remote: REMOTE_RECORD }),
      b: ITEM(),
      c: ITEM({ remote: { host: 'bad host', folder: '/srv/far', places: 2 } }),
      d: ITEM({ remote: { host: FAR, folder: 'srv/far', places: 2 } }),
      e: ITEM({ remote: { host: FAR, folder: '/srv/far', places: 0 } }),
      f: ITEM({ remote: FAR }),
    },
  });
  const { items } = fileOf(root);
  assert.deepEqual(Object.keys(items), ['a', 'b'], 'whole items only');
  assert.deepEqual(items.a.remote, REMOTE_RECORD);
  assert.equal(Object.hasOwn(items.b, 'remote'), false, 'a local item has no remote key');
});

// The row of `id` in the under-way block of the board `status` prints.
const rowOf = (root, lang, id) => {
  const r = cmd(root, ['status', '--lang', lang, '--load-limit', '80']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const lines = r.stdout.split('\n');
  const from = lines.indexOf(render(lang, 'status-running'));
  assert.ok(from >= 0, `${lang}: the board has no under-way block\n${r.stdout}`);
  const to = lines.findIndex((line, i) => i > from && !line.startsWith('  '));
  return lines.slice(from + 1, to < 0 ? lines.length : to).join('\n').match(new RegExp(`^ {2}${id} +(.*)$`, 'm'))?.[1];
};

// Invariant (AC-1): a ready item of a conducted run whose record holds `remote` reads that it has a session on its host, or none and the command; a local item's rows are as before. Layer: the board's `stateRow`. Suite: this file.
test('remote-items AC-1 board: a remote item reads has a session on its host, or none with the command; a local item\'s rows are as before', () => {
  const project = (items) => {
    const root = projectWith(roadmapText('[ ] a', '[ ] b'));
    addOpen(root, 'a');
    addOpen(root, 'b');
    putRun(root, { queue: ['a', 'b'], places: 2, items });
    return root;
  };
  const withSession = project({ a: ITEM({ session: 'local_a', remote: REMOTE_RECORD }), b: ITEM({ session: 'local_b', marker: 'bbbbbbbbbbbbbbbb' }) });
  const without = project({ a: ITEM({ session: null, remote: REMOTE_RECORD }), b: ITEM({ session: null, marker: 'bbbbbbbbbbbbbbbb' }) });
  for (const lang of ['en', 'pt-BR']) {
    assert.equal(rowOf(withSession, lang, 'a'), render(lang, 'running.item-session-on', { machine: FAR }), `${lang}: a session on the host`);
    assert.equal(rowOf(withSession, lang, 'b'), render(lang, 'running.item-session'), `${lang}: a local item`);
    assert.equal(rowOf(without, lang, 'a'), render(lang, 'running.item-no-session-on', { machine: FAR, command: '/devkit roadmap' }), `${lang}: no session on the host`);
    assert.equal(rowOf(without, lang, 'b'), render(lang, 'running.item-no-session', { command: '/devkit roadmap' }), `${lang}: a local item with none`);
  }
});

// The texts of D-5 in `en`. The existing `roadmap-machine-silent` (the legacy `next`'s) stays as it is with its own text: the new silent-machine key of `conduct` is `roadmap-order-machine-silent`.
const NEW_KEYS = {
  'roadmap-no-session-unlisted': '{id} has no session: {machine} holds it, and that machine is not in your machines setting.',
  'roadmap-no-session-unnamed': '{id} has no session: another machine holds it, and its claim names no machine.',
  'roadmap-no-session-silent': '{id} has no session: {machine} did not answer ({error}).',
  'roadmap-no-session-pack-missing': '{id} has no session: the pack is not installed on {machine}.',
  'roadmap-no-session-pack-version': '{id} has no session: {machine} has the pack at {installed}, not at this machine\'s version.',
  'roadmap-order-unwritten': '{id} was not ordered: its order could not be written on {machine} ({error}); the next turn tries again.',
  'roadmap-order-machine-silent': '{machine} did not answer as the run needs ({error}): its items get no order and no wake-up on this turn.',
  'running.item-session-on': 'has a session on {machine}',
  'running.item-no-session-on': 'has no session on {machine}: type {command} again to start one',
};
const PARAMS = { id: 'a', machine: FAR, error: 'boom', installed: '1.2.3', command: '/devkit roadmap' };
const filled = (text) => text.replace(/\{(\w+)\}/g, (_, name) => PARAMS[name]);
// The old key, spelled in two parts so that no file of the pack holds its name once the key is gone.
const GONE = ['roadmap-no-session', 'elsewhere'].join('-');

// Invariant (AC-2): the new keys exist in both languages, the en ones as D-5 states them, with the same parameters in pt-BR; the old key is gone from both. Layer: `MESSAGES`, `render`. Suite: this file.
test('remote-items AC-2 messages: the new keys in en as D-5 states, pt-BR present and different, and roadmap-no-session-elsewhere gone from both', () => {
  for (const [key, text] of Object.entries(NEW_KEYS)) {
    assert.equal(MESSAGES.en[key], text, key);
    assert.equal(typeof MESSAGES['pt-BR'][key], 'string', `${key} in pt-BR`);
    assert.notEqual(MESSAGES['pt-BR'][key], text, `${key} is translated`);
    for (const [, name] of text.matchAll(/\{(\w+)\}/g)) assert.ok(MESSAGES['pt-BR'][key].includes(`{${name}}`), `${key} in pt-BR keeps {${name}}`);
    assert.equal(render('en', key, PARAMS), filled(text), key);
    assert.ok(!/^(blocked-why\.|waiting-|gate\.|why\.)/.test(key), key);
  }
  assert.equal(Object.hasOwn(MESSAGES.en, GONE), false);
  assert.equal(Object.hasOwn(MESSAGES['pt-BR'], GONE), false);
});

// ---------------------------------------------------------------- D-6: askMachine

// Invariant (AC-4): `askMachine` returns the `code` and `installed` a probe answer carries, and a `state` answer is read exactly as before. Layer: `askMachine`. Suite: this file.
test('remote-items AC-4 askMachine: code and installed pass through, and a state answer is read as before', () => {
  const t = projectOf(['[ ] e'], {});
  const missing = askFacts(t, localSsh([], { installed: false }));
  assert.deepEqual([missing.ok, missing.code], [false, 'pack-missing']);
  const other = askFacts(t, localSsh([], { version: '9.9.9' }));
  assert.deepEqual([other.ok, other.code, other.installed], [false, 'pack-version', '9.9.9']);
  // A `state` answer: the same object as before, no `code`, whatever the pack's version.
  const state = LOOP.askMachine(entryAt(t.other), 'state', [t.other, 'en'], { ssh: localSsh() });
  assert.equal(state.ok, true, JSON.stringify(state));
  assert.equal(state.data.machine, thisMachine());
  assert.equal(Object.hasOwn(state, 'code'), false);
  const failed = LOOP.askMachine(entryAt(t.other), 'state', [t.other, 'en'], { ssh: () => ({ status: 3, stdout: '{"version":1,"error":"no pack"}', stderr: '' }) });
  assert.deepEqual(failed, { ok: false, error: 'no pack' });
  assert.deepEqual(LOOP.askMachine(entryAt(t.other), 'state', [t.other, 'en'], { ssh: silentSsh }), { ok: false, error: 'ssh: connect to host avel port 22: no route to host' });
});

// ---------------------------------------------------------------- D-1: the restart of an item

// Invariant (AC-8): a remote item the typed run starts again drops its order and wake in this clone's run file and records the new marker; a local item started again keeps its order. Layer: `runCmd`. Suite: this file.
test('remote-items AC-8 run: a remote item started again drops its order and wake here and records the new marker; a local item started again keeps its order', () => {
  const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
  const order = (session) => ({ at: ago(9 * 60_000), session, claimedAt: null });
  putRun(t.main, {
    queue: ['ee', 'll'], places: 2,
    items: { ee: ITEM({ session: 'local_e', marker: 'eeeeeeeeeeeeeeee', remote: entryAt(t.other) }), ll: ITEM({ session: 'local_l', marker: 'bbbbbbbbbbbbbbbb' }) },
    orders: { ee: order('local_e'), ll: order('local_l') },
    wakes: { ee: { at: ago(8 * 60_000), key: 'k' } },
  });
  const localOrder = fileOf(t.main).orders.ll;
  const r = runOn(t, { ssh: packSsh() }); // neither live flag: both recorded sessions count as closed
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(startsOf(r).map((s) => s.change), ['ee', 'll']);
  const run = fileOf(t.main);
  assert.notEqual(run.items.ee.marker, 'eeeeeeeeeeeeeeee');
  assert.equal(run.items.ee.session, null);
  assert.deepEqual(run.items.ee.remote, entryAt(t.other), 'the machine is recorded again');
  assert.equal(Object.hasOwn(run.orders, 'ee'), false, 'the old order of the remote item is dropped');
  assert.equal(Object.hasOwn(run.wakes, 'ee'), false, 'and its old wake');
  assert.notEqual(run.items.ll.marker, 'bbbbbbbbbbbbbbbb');
  assert.deepEqual(run.orders.ll, localOrder, 'a local item keeps its order over its new session');
});

// ---------------------------------------------------------------- D-6, D-7: the arguments, and what the probe reads of the verb

const orderArgv = (over = {}) => {
  const given = { '--roadmap': 'default', '--change': 'e', '--marker': MARKER, '--session': 'local_e', '--places': '2', ...over };
  return ['item-order', ...Object.entries(given).flat()];
};
const factsArgv = (over = {}) => {
  const given = { '--roadmap': 'default', '--load-limit': '80', '--change': 'e', ...over };
  return ['item-facts', ...Object.entries(given).flat()];
};
// The probe run by itself against an installation whose `roadmap-loop.mjs` is `script`: its exit status and the parsed answer.
function probeAgainst(script, folder) {
  const pack = tmpFolder('devkit-remote-items-pack-');
  mkdirSync(join(pack, 'hooks'), { recursive: true });
  writeFileSync(join(pack, 'hooks', 'roadmap-loop.mjs'), script);
  const home = tmpFolder('devkit-remote-items-home-');
  mkdirSync(join(home, '.claude', 'plugins'), { recursive: true });
  writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify({ version: 2, plugins: { 'devkit-openspec@devkit': [{ scope: 'user', installPath: pack, version: PACK }] } }));
  const r = spawnNodeSync(process.execPath, [join(HERE, 'machine-probe.mjs'), 'item-facts', folder, PACK, 'default', '80', 'e'], { encoding: 'utf8', env: { ...cleanEnv, HOME: home }, cwd: HERE });
  return { status: r.status, out: JSON.parse(r.stdout) };
}
const printing = (object, status) => [`process.stdout.write(JSON.stringify(${JSON.stringify(object)}) + '\\n');`, `process.exit(${status});`].join('\n');

// Invariant (AC-4): an invalid id, roadmap, marker, session or places is refused with exit 3 and `refused: invalid-argument`, and nothing is written; an installed build with no such verb reads `pack-version`, and a refusal of the verb passes through as `refused`. Layer: `itemFactsCmd`, `itemOrderCmd`, `machine-probe.mjs`. Suite: this file.
test('remote-items AC-4 item-facts and item-order: an invalid id, roadmap, marker, session or places is refused with exit 3 and nothing written; an unknown-verb answer reads pack-version', () => {
  const t = projectOf(['[ ] e'], {});
  const refused = [
    ['item-order, id', orderArgv({ '--change': 'Bad Id!' })],
    ['item-order, roadmap', orderArgv({ '--roadmap': 'Bad Name!' })],
    ['item-order, marker too short', orderArgv({ '--marker': 'abc' })],
    ['item-order, marker not lowercase hexadecimal', orderArgv({ '--marker': 'ABCDEF0123456789' })],
    ['item-order, empty session', orderArgv({ '--session': '' })],
    ['item-order, places 0', orderArgv({ '--places': '0' })],
    ['item-order, places 100', orderArgv({ '--places': '100' })],
    ['item-order, places not a number', orderArgv({ '--places': 'many' })],
    ['item-facts, id', factsArgv({ '--change': 'Bad Id!' })],
    ['item-facts, roadmap', factsArgv({ '--roadmap': 'Bad Name!' })],
  ];
  for (const [name, argv] of refused) {
    const r = cmd(t.other, argv);
    assert.equal(r.code, 3, `${name}: ${r.stdout}`);
    const body = JSON.parse(r.stdout);
    assert.equal(body.version, 1, name);
    assert.equal(body.refused, 'invalid-argument', name);
    assert.equal(typeof body.error, 'string', name);
    assert.equal(existsSync(runFilePath(t.other)), false, `${name}: nothing is written`);
  }
  // The negative: the same call with every argument valid is accepted.
  assert.equal(cmd(t.other, orderArgv()).code, 0);
  // An installed build of this version that has no such verb answers with the loop's usage error: the probe reads it as another pack version, never as a silent machine.
  const unknown = probeAgainst(printing({ version: 1, error: 'usage: roadmap-loop.mjs run ...', reply: 'x' }, 3), t.other);
  assert.equal(unknown.status, 3);
  assert.deepEqual([unknown.out.version, unknown.out.code, unknown.out.installed], [1, 'pack-version', PACK]);
  // A refusal of the verb carries `refused`: the probe passes it on as `code: refused` with its words.
  const passed = probeAgainst(printing({ version: 1, error: 'bad id', refused: 'invalid-argument' }, 3), t.other);
  assert.equal(passed.status, 3);
  assert.deepEqual([passed.out.code, passed.out.error], ['refused', 'bad id']);
});

// Invariant (AC-8): a new marker written over another one deletes that id's claim there (the old session's), and the same marker keeps it. Layer: `itemOrderCmd`. Suite: this file.
test('remote-items AC-8 item-order: a new marker over another deletes that id\'s claim there, and the same marker keeps it', () => {
  const t = projectOf(['[ ] e'], {});
  const OLD = 'eeeeeeeeeeeeeeee';
  const seed = () => putFar(t, {
    queue: ['e'], places: 2,
    items: { e: ITEM({ session: 'old', marker: OLD }) },
    orders: { e: { at: ago(60_000), session: 'old', claimedAt: ago(30_000) } },
    claims: { e: { session: 'old', at: ago(3_600_000), heartbeat: ago(30_000) } },
  });
  // The same marker and session: the claim stays.
  seed();
  const same = cmd(t.other, orderArgv({ '--marker': OLD, '--session': 'old' }));
  assert.equal(same.code, 0, same.stdout);
  assert.equal(farRun(t).claims.e?.session, 'old', 'the same marker keeps the claim');
  // A new marker: the old session's claim is deleted, and the order is the new session's.
  seed();
  const other = cmd(t.other, orderArgv({ '--marker': MARKER, '--session': 'new' }));
  assert.equal(other.code, 0, other.stdout);
  const run = farRun(t);
  assert.equal(Object.hasOwn(run.claims, 'e'), false, 'the old claim is deleted');
  assert.equal(run.items.e.marker, MARKER);
  assert.equal(run.items.e.session, 'new');
  assert.deepEqual({ ...run.orders.e, at: 'x' }, { at: 'x', session: 'new', claimedAt: null });
});

// ---------------------------------------------------------------- D-8: the remote item's turn

const turnArgv = (id, marker, extra = []) => ['item-turn', '--roadmap', 'default', '--change', id, '--marker', marker, '--session', 'local_a', ...FLAGS, ...extra];
const turnOut = (r) => { assert.equal(r.code, 0, r.stdout + r.stderr); return jsonOf(r.stdout); };
const OLD_MARKER = 'ffffffffffffffff';

// Invariant (AC-3): `item-turn --remote` reads a run file with no entry for the id as waiting for the order and writes nothing; without the flag the same file reads `replaced`. Layer: `itemTurnCmd`. Suite: this file.
test('remote-items AC-3 item-turn: with --remote and no entry the session waits and writes nothing; without --remote it reads replaced', () => {
  const absent = projectWith(roadmapText('[ ] a'));
  const unrelated = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(unrelated, { queue: ['b'], items: { b: ITEM({ session: 'local_b' }) } });
  for (const [name, root] of [['no run file', absent], ['a file with no entry for the id', unrelated]]) {
    const before = rawOf(root);
    const waits = turnOut(cmd(root, turnArgv('a', MARKER, ['--remote'])));
    assert.deepEqual([waits.wait, waits.reply], ['order', render('en', 'roadmap-session-waiting', { id: 'a' })], `${name}: --remote`);
    assert.equal(rawOf(root), before, `${name}: --remote writes nothing`);
    const replaced = turnOut(cmd(root, turnArgv('a', MARKER)));
    assert.deepEqual([replaced.wait, replaced.reply], ['replaced', render('en', 'roadmap-session-replaced', { id: 'a' })], `${name}: without --remote`);
    assert.equal(rawOf(root), before, `${name}: without --remote writes nothing`);
  }
});

// Invariant (AC-3): with `--remote` a marker the file does not record waits and writes nothing (without the flag it reads `replaced`), and the recorded marker with its order gives the claim. Layer: `itemTurnCmd`. Suite: this file.
test('remote-items AC-3 item-turn: with --remote another marker waits and writes nothing, and the recorded marker with its order gives the claim', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { queue: ['a'], places: 1, items: { a: ITEM({ marker: OLD_MARKER }) }, orders: { a: { at: ago(60_000), session: 'local_a', claimedAt: null } } });
  const before = rawOf(root);
  const waits = turnOut(cmd(root, turnArgv('a', MARKER, ['--remote'])));
  assert.deepEqual([waits.wait, waits.reply], ['order', render('en', 'roadmap-session-waiting', { id: 'a' })]);
  assert.equal(waits.claim, undefined);
  assert.equal(rawOf(root), before, 'another marker writes nothing');
  assert.equal(turnOut(cmd(root, turnArgv('a', MARKER))).wait, 'replaced', 'without --remote the same marker reads replaced');
  assert.equal(rawOf(root), before);
  // The recorded marker, with its order, claims.
  const claimed = turnOut(cmd(root, turnArgv('a', OLD_MARKER, ['--remote'])));
  assert.equal(claimed.claim?.change, 'a', JSON.stringify(claimed));
  const run = fileOf(root);
  assert.equal(run.claims.a.session, 'local_a');
  assert.equal(typeof run.orders.a.claimedAt, 'string');
});

// ---------------------------------------------------------------- D-10: orderReady and wakeDue for a remote id

const UNIT_NOW = Date.parse('2026-12-06T12:00:00.000Z');
const inMinutes = (n) => new Date(UNIT_NOW + n * 60_000).toISOString();
const unitRun = (over = {}) => ({ ...emptyRun(), places: 1, queue: ['a'], items: { a: ITEM() }, ...over });
const unitFacts = (over = {}) => ({ archived: new Set(), open: new Set(), load: 10, limit: 80, heldPlaces: 0, escalationsAnswered: new Set(), train: null, trainOwnerWait: false, boarded: false, waiting: new Set(), trainFirst: false, ...over });
// The facts of one remote id: `remote` maps the id to its machine's answer (`null` for a machine that did not answer); an id the map does not hold is local.
const farFacts = (id, over = {}) => ({ host: FAR, load: 10, free: 1, claimedAt: null, wake: null, ...over });
const remoteOf = (entries) => new Map(Object.entries(entries));
const READY_OF = (run, facts) => RUN_FILE.orderReady(run, unitFacts(facts), UNIT_NOW);
const WOKEN_OF = (run, facts) => RUN_FILE.wakeDue(run, unitFacts(facts), UNIT_NOW);
const LIVE_CLAIM = { session: 's1', at: inMinutes(-5), heartbeat: inMinutes(-1) };

// Invariant (AC-7): the five rules of D-10 for a remote id, each with its negative: r1 a silent machine orders nothing (over start anyway), r2 the load rule reads that machine's load, r3 the place rule reads its free places less the remote orders already picked there, r4 its pending order takes no place of this machine and adds none, r5 the redo of an order not taken up reads that machine's `claimedAt`. Layer: `orderReady`. Suite: this file.
test('remote-items AC-7 orderReady: r1 to r5, each with its negative', () => {
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  assert.deepEqual(READY_OF(unitRun(), remote({})), ['a'], 'the baseline: a remote id with a free place and a free machine is ordered');
  // r1: a silent machine gives no order, start anyway included.
  assert.deepEqual(READY_OF(unitRun(), { remote: remoteOf({ a: null }) }), [], 'r1: silent');
  assert.deepEqual(READY_OF(unitRun({ anyway: ['a'] }), { remote: remoteOf({ a: null }) }), [], 'r1: silent wins over start anyway');
  assert.deepEqual(READY_OF(unitRun({ anyway: ['a'] }), remote({})), ['a'], 'r1 negative: an answer with start anyway');
  // r2: the load rule reads the remote machine's load, never this one's.
  assert.deepEqual(READY_OF(unitRun(), { ...remote({ load: 10 }), load: 99 }), ['a'], 'r2: loaded here, free there');
  assert.deepEqual(READY_OF(unitRun(), { ...remote({ load: 80 }), load: 10 }), [], 'r2: loaded there');
  assert.deepEqual(READY_OF(unitRun({ anyway: ['a'] }), { ...remote({ load: 90 }), load: 10 }), ['a'], 'r2: start anyway wins over the load there');
  assert.deepEqual(READY_OF(unitRun(), { load: 99 }), [], 'r2 negative: the same run with a local id reads this machine\'s load');
  // r3: the place rule reads the remote machine's free places, never this clone's `places`.
  const full = { places: 1, claims: { x: LIVE_CLAIM } };
  assert.deepEqual(READY_OF(unitRun(full), remote({ free: 1 })), ['a'], 'r3: no place here, one there');
  assert.deepEqual(READY_OF(unitRun(), remote({ free: 0 })), [], 'r3: one place here, none there');
  assert.deepEqual(READY_OF(unitRun(full), {}), [], 'r3 negative: a local id with no place here');
  const two = unitRun({ queue: ['a', 'b'], places: 3, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) } });
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 1 }), b: farFacts('b', { free: 1 }) }) }), ['a'], 'r3: two ids on one machine with one free place give one order');
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 2 }), b: farFacts('b', { free: 2 }) }) }), ['a', 'b'], 'r3: two free places give both');
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 1 }), b: farFacts('b', { host: NEAR, free: 1 }) }) }), ['a', 'b'], 'r3: ids on two machines each have their own place');
  // r4: a remote id's pending order takes no place of this machine and its order adds none.
  const mixed = { queue: ['a', 'b'], places: 1, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) } };
  assert.deepEqual(READY_OF(unitRun({ ...mixed, orders: { a: { at: inMinutes(-1), session: 'local_a', claimedAt: null } } }), remote({})), ['b'], 'r4: a pending remote order leaves the one place here to b');
  assert.deepEqual(READY_OF(unitRun(mixed), remote({})), ['a', 'b'], 'r4: ordering a remote id leaves the one place here to b');
  assert.deepEqual(READY_OF(unitRun(mixed), {}), ['a'], 'r4 negative: with a local, the one place goes to a');
  // r5: the redo of an order not taken up reads the remote machine's `claimedAt`.
  const stale = { orders: { a: { at: inMinutes(-40), session: 'local_a', claimedAt: null } } };
  assert.deepEqual(READY_OF(unitRun(stale), remote({ claimedAt: null })), ['a'], 'r5: not taken up there after 30 minutes: given again');
  assert.deepEqual(READY_OF(unitRun(stale), remote({ claimedAt: inMinutes(-35) })), [], 'r5: taken up there: not given again');
  assert.deepEqual(READY_OF(unitRun({ orders: { a: { at: inMinutes(-40), session: 'local_a', claimedAt: inMinutes(-35) } } }), remote({ claimedAt: null })), ['a'], 'r5: the local claimedAt is not read');
  assert.deepEqual(READY_OF(unitRun({ orders: { a: { at: inMinutes(-10), session: 'local_a', claimedAt: null } } }), remote({ claimedAt: null })), [], 'r5: under 30 minutes it is not given again');
  assert.deepEqual(READY_OF(unitRun(stale), {}), ['a'], 'r5 negative: a local id\'s rule is as before');
  // The rules the remote id keeps.
  assert.deepEqual(READY_OF(unitRun(), { ...remote({}), archived: new Set(['a']) }), [], 'archived');
  assert.deepEqual(READY_OF(unitRun({ stopping: true }), remote({})), [], 'stopping');
});

// Invariant (AC-7): r3 counts the item's own order not taken up as a free place of its machine, because that machine's `taken` already counts it: on a machine with one place (`free` 0 in the answer) the redo of that order is still given, only for the item that owns the order, only while the order is not taken up there, and only while it is fresher than a stale claim. Layer: `orderReady`. Suite: this file.
test('remote-items AC-7 orderReady: r3 counts the item\'s own order not taken up as free (places 1)', () => {
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  const pending = (minutes, claimedAt = null) => ({ orders: { a: { at: inMinutes(minutes), session: 'local_a', claimedAt } } });
  assert.deepEqual(READY_OF(unitRun(pending(-40)), remote({ free: 0, claimedAt: null })), ['a'], 'its own order is the place the machine counts as taken: given again');
  assert.deepEqual(READY_OF(unitRun(), remote({ free: 0 })), [], 'negative: with no order of its own, no free place there is no order');
  assert.deepEqual(READY_OF(unitRun(pending(-180)), remote({ free: 0, claimedAt: null })), [], 'negative: an order older than a stale claim is no longer counted there, so it adds no place');
  assert.deepEqual(READY_OF(unitRun(pending(-40)), remote({ free: 0, claimedAt: inMinutes(-35) })), [], 'negative: an order taken up there is not given again');
  assert.deepEqual(READY_OF(unitRun(pending(-10)), remote({ free: 0, claimedAt: null })), [], 'negative: under 30 minutes it is not given again');
  // The place is the owner's only: a second id on the same machine gets none of it.
  const two = unitRun({ queue: ['a', 'b'], places: 2, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, ...pending(-40) });
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 0 }), b: farFacts('b', { free: 0 }) }) }), ['a'], 'another id does not take the owner\'s place');
});

// Invariant (AC-3): the three rules of D-10 for the wake of a remote id, each with its negative: w1 a silent machine wakes nothing, w2 the key is that machine's own and none when it has none, w3 the same key is given once and again after 30 minutes; a local id's rule is unchanged. Layer: `wakeDue`. Suite: this file.
test('remote-items AC-3 wakeDue: w1 to w3, each with its negative, and a local id\'s rule unchanged', () => {
  const taken = { orders: { a: { at: inMinutes(-30), session: 'local_a', claimedAt: inMinutes(-20) } } };
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  // w1
  assert.deepEqual(WOKEN_OF(unitRun(taken), { remote: remoteOf({ a: null }) }), [], 'w1: silent');
  assert.deepEqual(WOKEN_OF(unitRun(taken), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'w1 negative: an answer with a key');
  // w2
  assert.deepEqual(WOKEN_OF(unitRun(taken), remote({ wake: null })), [], 'w2: the machine gives no key');
  assert.deepEqual(WOKEN_OF(unitRun(taken), remote({ wake: 'k2' })), [{ id: 'a', key: 'k2' }], 'w2: the key is the machine\'s own, not the local `free@` one');
  // w3
  assert.deepEqual(WOKEN_OF(unitRun({ ...taken, wakes: { a: { at: inMinutes(-10), key: 'k1' } } }), remote({ wake: 'k1' })), [], 'w3: the same key under 30 minutes');
  assert.deepEqual(WOKEN_OF(unitRun({ ...taken, wakes: { a: { at: inMinutes(-31), key: 'k1' } } }), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'w3: the same key after 30 minutes');
  assert.deepEqual(WOKEN_OF(unitRun({ ...taken, wakes: { a: { at: inMinutes(-1), key: 'k0' } } }), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'w3: another key at once');
  // A local id beside a remote one keeps today's rule and key.
  const both = unitRun({ queue: ['a', 'b'], items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, orders: { a: taken.orders.a, b: { at: inMinutes(-30), session: 'local_b', claimedAt: inMinutes(-20) } } });
  assert.deepEqual(WOKEN_OF(both, { remote: remoteOf({ a: farFacts('a', { wake: 'ka' }) }) }), [{ id: 'a', key: 'ka' }, { id: 'b', key: `local_b|free@${inMinutes(-20)}` }], 'a local id keeps its key');
  assert.deepEqual(WOKEN_OF(unitRun(taken), {}), [{ id: 'a', key: `local_a|free@${inMinutes(-20)}` }], 'a local id alone');
});

// Invariant (AC-3): the far wake key decides the wake of a remote id even while this clone's order `claimedAt` is null (its session took the order up on that machine, so this clone never records the claim); a local id with the same order stays held by its own message. Layer: `wakeDue`. Suite: this file.
test('remote-items AC-3 wakeDue: a remote id is woken by the far wake key while this clone\'s order claimedAt is null', () => {
  const notTakenUpHere = { orders: { a: { at: inMinutes(-30), session: 'local_a', claimedAt: null } } };
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  assert.deepEqual(WOKEN_OF(unitRun(notTakenUpHere), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'the far key wakes it');
  assert.deepEqual(WOKEN_OF(unitRun(notTakenUpHere), remote({ wake: null })), [], 'negative: no far key, no wake');
  assert.deepEqual(WOKEN_OF(unitRun({ ...notTakenUpHere, wakes: { a: { at: inMinutes(-10), key: 'k1' } } }), remote({ wake: 'k1' })), [], 'negative: the same key under 30 minutes');
  assert.deepEqual(WOKEN_OF(unitRun(notTakenUpHere), {}), [], 'negative: a local id with the same order is held, its own message is the turn\'s');
});

// ---------------------------------------------------------------- D-9: the order and the wake of a remote item in `conduct`

const FAR_HOOKS = '/far/pack/hooks';
// The ssh of the other machine for a `conduct` test: its pack lives in `hooks` and its load is `load` (the probe's own subprocess would read this machine's real load, which a test cannot set).
// `onOrder(argv)` sees each `item-order` call before it is made; `orderFails` is the words of an ssh that cannot write the order. Every call is recorded in `calls`.
function farSsh({ calls = [], load = 10, hooks = FAR_HOOKS, onOrder = null, orderFails = null } = {}) {
  const inner = packSsh(calls);
  return (host, argv, options) => {
    if (argv[3] === 'item-order') {
      onOrder?.(argv);
      if (orderFails !== null) { calls.push({ host, argv }); return { status: 255, stdout: '', stderr: `${orderFails}\n` }; }
    }
    const r = inner(host, argv, options);
    if (argv[3] !== 'item-facts' || r.status !== 0) return r;
    const data = JSON.parse(r.stdout);
    return { ...r, stdout: `${JSON.stringify({ ...data, load, pack: { ...data.pack, hooks } })}\n` };
  };
}
const idOf = (line) => line.replace(/^\[ \] /, '');
// A project whose roadmap holds `lines`, a claim on `origin` for each id of `remoteIds` (the other machine's clone is `t.other`), and this clone's run file as a typed run left it: one item per line with its session
// `local_<id>`, the remote ones recording `far`. `items` patches an item, `over` the run file.
function conductProject(lines, remoteIds, { items = {}, ...over } = {}) {
  const t = projectOf(lines, Object.fromEntries(remoteIds.map((id) => [id, FAR])));
  const ids = lines.map(idOf);
  putRun(t.main, {
    queue: ids, places: 2,
    items: Object.fromEntries(ids.map((id) => [id, ITEM({ session: `local_${id}`, ...(remoteIds.includes(id) ? { remote: entryAt(t.other) } : {}), ...(items[id] ?? {}) })])),
    ...over,
  });
  return t;
}
const patchMain = (t, fn) => LOOP.updateRun(runFilePath(t.main), (run) => { fn(run); return run; });
const conductOn = (t, { ssh = spyOf(), load = 10 } = {}) => cmd(t.main, ['conduct', '--roadmap', 'default', '--session', 'S1', ...FLAGS], { load, ssh });
const conducted = (r) => { assert.equal(r.code, 0, r.stdout + r.stderr); return jsonOf(r.stdout); };
const ordersOf = (out) => out.actions.filter((a) => a.kind === 'order').map((a) => a.change);
const ofKind = (out, kind) => out.actions.filter((a) => a.kind === kind);
// The message of an order or a wake-up as D-8 states it: the item's own call, `--remote` last, and the hooks folder of the machine that runs it.
const newsOf = (id, marker, { hooks = HOOKS_DIR, remote = false } = {}) => `The devkit roadmap run has news for ${id}: read your files again with your item turn.\nRun: node "${hooks}/roadmap-loop.mjs" item-turn --roadmap default --change ${id} --marker ${marker} --session "$CLAUDE_CODE_SESSION_ID" --lang en --load-limit 80${remote ? ' --remote' : ''}, then do what the part "An item's session" of ${hooks}/../skills/devkit/SKILL.md says for its output.`;
const SUMMARY = (id) => `devkit: ${id} may go on`;
const tookPlace = () => ({ g: { session: 'sg', at: ago(3_600_000), heartbeat: ago(60_000) } });

// Invariant (AC-3, AC-5): the order of a ready remote item is in that machine's run file when its action is printed, this clone's file records it before the machine is asked, and the message names the hooks folder the machine reported with `--remote`. Layer: `conductCmd`, `orderRemote`. Suite: this file.
test('remote-items AC-3 conduct: a ready remote item\'s order is in that clone\'s run file when its order is printed, and this clone records it first', () => {
  const t = conductProject(['[ ] ee', '[ ] ll'], ['ee']);
  const calls = [];
  let hereAtCall = null;
  const r = conductOn(t, { ssh: farSsh({ calls, onOrder: () => { hereAtCall = fileOf(t.main).orders.ee; } }) });
  const out = conducted(r);
  assert.deepEqual({ ...hereAtCall, at: 'x' }, { at: 'x', session: 'local_ee', claimedAt: null }, 'this clone had recorded the order when the machine was asked');
  assert.deepEqual(out.actions, [
    { kind: 'order', change: 'ee', to: 'local_ee', message: newsOf('ee', MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') },
    { kind: 'order', change: 'll', to: 'local_ll', message: newsOf('ll', MARKER), summary: SUMMARY('ll') },
  ]);
  const far = farRun(t);
  assert.deepEqual(far.queue, ['ee']);
  assert.deepEqual({ ...far.orders.ee, at: 'x' }, { at: 'x', session: 'local_ee', claimedAt: null }, 'the order is there');
  assert.deepEqual([far.items.ee.marker, far.items.ee.session], [MARKER, 'local_ee']);
  assert.deepEqual(probeVerbs(calls), ['item-facts', 'item-order']);
  assert.deepEqual(calls[1].argv.slice(4).map(String), [t.other, PACK, 'default', 'ee', MARKER, 'local_ee', '2']);
  assert.deepEqual({ ...fileOf(t.main).orders.ee, at: 'x' }, { at: 'x', session: 'local_ee', claimedAt: null }, 'and it stays recorded here');
});

// Invariant (AC-3): an order the machine could not write prints no order, is removed from this clone's file, is said once with the machine's words, a local item beside it is still ordered, and the next turn tries again. Layer: `conductCmd`, `orderRemote`. Suite: this file.
test('remote-items AC-3 conduct: a write that fails prints no order, keeps no order here and says why, and a local item is still ordered', () => {
  const t = conductProject(['[ ] ee', '[ ] ll'], ['ee']);
  const calls = [];
  const out = conducted(conductOn(t, { ssh: farSsh({ calls, orderFails: 'ssh: connection reset by peer' }) }));
  assert.deepEqual(ordersOf(out), ['ll'], 'no order for the remote item');
  const line = render('en', 'roadmap-order-unwritten', { id: 'ee', machine: FAR, error: 'ssh: connection reset by peer' });
  assert.equal(JSON.stringify(out).split(JSON.stringify(line).slice(1, -1)).length - 1, 1, 'said once');
  assert.deepEqual(Object.keys(fileOf(t.main).orders), ['ll'], 'no order kept here for it');
  assert.equal(existsSync(runFilePath(t.other)), false, 'nothing was written there');
  // The next turn tries again, and the machine now takes it.
  const next = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(ordersOf(next), ['ee']);
  assert.equal(farRun(t).orders.ee.session, 'local_ee');
});

// Invariant (AC-7): the remote item is ordered by the load and the places of its own machine: loaded here and free there orders it; loaded there, or no place there, does not; start anyway does. Layer: `conductCmd`, `orderReady`. Suite: this file.
test('remote-items AC-7 conduct: loaded here and free there orders the remote item; loaded there, or no place there, does not; start anyway does', () => {
  const attempt = ({ here = 10, there = 10, places = 2, held = false, anyway = false }) => {
    const t = conductProject(['[ ] ee'], ['ee'], anyway ? { anyway: ['ee'] } : {});
    patchMain(t, (run) => { run.items.ee.remote.places = places; });
    if (held) putFar(t, { claims: tookPlace() });
    return { t, out: conducted(conductOn(t, { ssh: farSsh({ load: there }), load: here })) };
  };
  const loadedHere = attempt({ here: 95 });
  assert.deepEqual(ordersOf(loadedHere.out), ['ee'], 'loaded here, free there');
  assert.equal(farRun(loadedHere.t).orders.ee.session, 'local_ee');
  const loadedThere = attempt({ there: 95 });
  assert.deepEqual(ordersOf(loadedThere.out), [], 'loaded there');
  assert.equal(Object.hasOwn(fileOf(loadedThere.t.main).orders, 'ee'), false);
  assert.equal(existsSync(runFilePath(loadedThere.t.other)), false, 'loaded there: nothing is written there');
  const noPlace = attempt({ places: 1, held: true });
  assert.deepEqual(ordersOf(noPlace.out), [], 'no place there');
  assert.equal(Object.hasOwn(fileOf(noPlace.t.main).orders, 'ee'), false);
  const anyway = attempt({ there: 95, anyway: true });
  assert.deepEqual(ordersOf(anyway.out), ['ee'], 'start anyway over the load there');
  assert.equal(farRun(anyway.t).orders.ee.session, 'local_ee');
});

// Invariant (AC-7): a remote order takes no place of this machine: with one place here the remote item and the local item are both ordered. Layer: `conductCmd`, `orderReady`. Suite: this file.
test('remote-items AC-7 conduct: a remote order takes no place of this machine', () => {
  const t = conductProject(['[ ] ee', '[ ] ll'], ['ee'], { places: 1 });
  const out = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(ordersOf(out), ['ee', 'll']);
  assert.deepEqual(Object.keys(fileOf(t.main).orders), ['ee', 'll']);
});

// Invariant (AC-4): a machine that does not answer as the run needs gives one line for all its items, and each gets no order and no wake-up on that turn, start anyway included; a local item is still ordered. Layer: `conductCmd`, `remoteAnswersOf`. Suite: this file.
test('remote-items AC-4 conduct: a silent machine gives one line, and its items no order and no wake on that turn', () => {
  const t = conductProject(['[ ] e1', '[ ] e2', '[ ] ll'], ['e1', 'e2'], {
    anyway: ['e1'],
    orders: { e2: { at: ago(40 * 60_000), session: 'local_e2', claimedAt: ago(30 * 60_000) } }, // taken up: a wake-up is due for a local item
  });
  const calls = [];
  const out = conducted(conductOn(t, { ssh: (host, argv, options) => { calls.push({ host, argv }); return silentSsh(options); } }));
  assert.deepEqual(ordersOf(out), ['ll'], 'only the local item is ordered');
  assert.deepEqual(ofKind(out, 'wake'), [], 'no wake-up');
  const line = render('en', 'roadmap-order-machine-silent', { machine: FAR, error: 'ssh: connect to host avel port 22: no route to host' });
  assert.equal(JSON.stringify(out).split(JSON.stringify(line).slice(1, -1)).length - 1, 1, 'one line for the machine');
  assert.deepEqual(probeVerbs(calls), ['item-facts'], 'the machine is asked once');
  const run = fileOf(t.main);
  assert.deepEqual([Object.hasOwn(run.orders, 'e1'), Object.hasOwn(run.wakes, 'e2')], [false, false]);
  assert.equal(existsSync(runFilePath(t.other)), false);
});

// Invariant (AC-4): an answer whose `load` or `taken` is not a number is a silent machine, as one that does not answer: its items get no order and no wake-up, one line names the machine with the words "the answer holds no load and places", and a local item is still ordered. Layer: `conductCmd`, `remoteFactsOf`. Suite: this file.
test('remote-items AC-4 conduct: an answer with a non-numeric load or places is a silent machine', () => {
  // The same machine's answer with one key set to a value that is not a number.
  const garbled = (patch) => {
    const inner = farSsh();
    return (host, argv, options) => {
      const r = inner(host, argv, options);
      if (argv[3] !== 'item-facts' || r.status !== 0) return r;
      return { ...r, stdout: `${JSON.stringify({ ...JSON.parse(r.stdout), ...patch })}\n` };
    };
  };
  const taken = { at: ago(40 * 60_000), session: 'local_e2', claimedAt: ago(30 * 60_000) }; // taken up: a wake-up is due for a local item
  const line = render('en', 'roadmap-order-machine-silent', { machine: FAR, error: 'the answer holds no load and places' });
  const attempt = (patch) => {
    const t = conductProject(['[ ] e1', '[ ] e2', '[ ] ll'], ['e1', 'e2'], { anyway: ['e1'], orders: { e2: taken } });
    return { t, out: conducted(conductOn(t, { ssh: garbled(patch) })) };
  };
  for (const [name, patch] of [['load', { load: 'high' }], ['taken', { taken: 'two' }]]) {
    const { t, out } = attempt(patch);
    assert.deepEqual(ordersOf(out), ['ll'], `${name}: only the local item is ordered, start anyway included`);
    assert.deepEqual(ofKind(out, 'wake'), [], `${name}: no wake-up`);
    assert.equal(JSON.stringify(out).split(JSON.stringify(line).slice(1, -1)).length - 1, 1, `${name}: one line for the machine`);
    const run = fileOf(t.main);
    assert.deepEqual([Object.hasOwn(run.orders, 'e1'), Object.hasOwn(run.wakes, 'e2')], [false, false], `${name}: nothing recorded here`);
    assert.equal(existsSync(runFilePath(t.other)), false, `${name}: nothing written there`);
  }
  // The negative: the same run with an answer whose numbers are numbers orders the remote item.
  const whole = conductProject(['[ ] e1', '[ ] ll'], ['e1']);
  assert.deepEqual(ordersOf(conducted(conductOn(whole, { ssh: garbled({}) }))), ['e1', 'll'], 'negative: a whole answer orders it');
});

// Invariant (AC-3, AC-5): the wake-up of a remote item is the key its machine gives, sent with the remote hooks and `--remote`, not given again for the same key before 30 minutes and given after them. Layer: `conductCmd`, `wakeDue`. Suite: this file.
test('remote-items AC-3 conduct: a wake key there gives one wake with the remote hooks, none again for the same key before 30 minutes, one after', () => {
  const taken = { at: ago(40 * 60_000), session: 'local_ee', claimedAt: ago(25 * 60_000) };
  const t = conductProject(['[ ] ee'], ['ee'], { orders: { ee: taken } });
  const HOLD_AT = ago(20 * 60_000);
  putFar(t, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) }, orders: { ee: taken }, holds: { ee: { kind: 'github', at: HOLD_AT, recheckAt: null, params: {} } } });
  const key = `local_ee|github@${HOLD_AT}`;
  const wake = { kind: 'wake', change: 'ee', to: 'local_ee', message: newsOf('ee', MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') };
  const first = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(ordersOf(first), []);
  assert.deepEqual(ofKind(first, 'wake'), [wake], 'the first moment: one wake');
  assert.equal(fileOf(t.main).wakes.ee.key, key);
  assert.deepEqual(ofKind(conducted(conductOn(t, { ssh: farSsh() })), 'wake'), [], 'the same key at once: none');
  patchMain(t, (run) => { run.wakes.ee.at = ago(31 * 60_000); });
  assert.deepEqual(ofKind(conducted(conductOn(t, { ssh: farSsh() })), 'wake'), [wake], 'the same key after 30 minutes: one');
  assert.equal(fileOf(t.main).wakes.ee.key, key);
});

// Invariant (AC-7): an order the item's session took up on its machine is not given again after 30 minutes, and one it did not take up is given again; under 30 minutes none is. Layer: `conductCmd`, `orderReady` (r5). Suite: this file.
test('remote-items AC-7 conduct: an order taken up there is not given again after 30 minutes', () => {
  const attempt = (orderAge, farClaimedAt) => {
    const t = conductProject(['[ ] ee'], ['ee'], { orders: { ee: { at: ago(orderAge), session: 'local_ee', claimedAt: null } } });
    putFar(t, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) }, orders: { ee: { at: ago(orderAge), session: 'local_ee', claimedAt: farClaimedAt } } });
    return ordersOf(conducted(conductOn(t, { ssh: farSsh() })));
  };
  assert.deepEqual(attempt(40 * 60_000, ago(35 * 60_000)), [], 'taken up there: not given again');
  assert.deepEqual(attempt(40 * 60_000, null), ['ee'], 'not taken up there: given again');
  assert.deepEqual(attempt(10 * 60_000, null), [], 'under 30 minutes: not given again');
});

// Invariant (AC-6): the waiting rename of an idle remote item's session and the done rename of an archived one name its host, a local item's rename still names this machine. Layer: `conductCmd`, `titlesOf`. Suite: this file.
test('remote-items AC-6 conduct: the waiting and the done renames of a remote item name its host', () => {
  const record = (id) => ({ session: `local_${id}`, title: `devkit: ${id}`, at: ago(10 * 60_000) });
  const waiting = (machine, id) => sessionTitleOf({ mark: TITLE_MARK.waiting, machine, stage: 'open', id, lang: 'en' });
  const t = conductProject(['[ ] ee', '[ ] ll'], ['ee'], { titles: { ee: record('ee'), ll: record('ll') } });
  const out = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(ofKind(out, 'rename'), [
    { kind: 'rename', change: 'ee', to: 'local_ee', title: waiting(FAR, 'ee') },
    { kind: 'rename', change: 'll', to: 'local_ll', title: waiting(thisMachine(), 'll') },
  ], 'the waiting titles');
  assert.ok(waiting(FAR, 'ee').includes(FAR));
  assert.equal(fileOf(t.main).titles.ee.title, waiting(FAR, 'ee'), 'recorded');
  // The same item archived: the done title names its host.
  const over = conductProject(['[ ] ee', '[ ] ll'], ['ee'], { titles: { ee: record('ee') } });
  mkdirSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee'), { recursive: true });
  writeFileSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee', 'proposal.md'), '# ee\n');
  const done = conducted(conductOn(over, { ssh: farSsh() }));
  assert.deepEqual(ofKind(done, 'rename'), [{ kind: 'rename', change: 'ee', to: 'local_ee', title: sessionTitleOf({ mark: TITLE_MARK.done, machine: FAR, stage: 'retro', key: null, id: 'ee', lang: 'en' }) }], 'the done title');
});

// Invariant (AC-9): no machine is asked when no item of the run is remote, whatever else the run holds: a run of local items, a run typed with no machines setting (its items record no machine) and a remote item that is over. Layer: `conductCmd`, `remoteAnswersOf`. Suite: this file.
test('remote-items AC-9 conduct: with no remote item, or no machines setting, no machine is asked', () => {
  const calls = [];
  const local = conductProject(['[ ] a', '[ ] b'], []);
  assert.deepEqual(ordersOf(conducted(conductOn(local, { ssh: spyOf(calls) }))), ['a', 'b'], 'local items are ordered as before');
  // A run typed with no `machines` setting records no machine, whatever claims origin holds.
  const unset = projectOf(['[ ] ee'], { ee: FAR });
  putRun(unset.main, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) } });
  conducted(conductOn(unset, { ssh: spyOf(calls) }));
  // A remote item that is over has no live session to order or wake.
  const over = conductProject(['[ ] ee', '[ ] ll'], ['ee']);
  mkdirSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee'), { recursive: true });
  writeFileSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee', 'proposal.md'), '# ee\n');
  conducted(conductOn(over, { ssh: spyOf(calls) }));
  assert.deepEqual(calls, [], 'no call to any machine');
});

// ---------------------------------------------------------------- D-1, D-7, D-8: the restart of a remote item, end to end

// Invariant (AC-3): after the typed run gave a remote item a new session (its order and wake dropped here), `conduct` orders it again, `item-order` writes the new marker and order over the old ones there, the new session claims and the old one only waits. Layer: `conductCmd`, `itemOrderCmd`, `itemTurnCmd`. Suite: this file.
test('remote-items AC-3 conduct and item-turn: the restarted remote item is ordered again, the new marker and order are written there, the new session claims and the old one waits', () => {
  const NEW_MARKER = 'aaaaaaaaaaaaaaaa';
  const t = conductProject(['[ ] ee'], ['ee'], { items: { ee: { session: 'local_new', marker: NEW_MARKER } } });
  // The machine still holds the old session's marker, order and live claim.
  putFar(t, {
    queue: ['ee'], places: 2,
    items: { ee: ITEM({ session: 'local_old', marker: OLD_MARKER }) },
    orders: { ee: { at: ago(60 * 60_000), session: 'local_old', claimedAt: ago(50 * 60_000) } },
    claims: { ee: { session: 'local_old', at: ago(3_600_000), heartbeat: ago(60_000) } },
  });
  // 1. conduct orders the item again, by the new marker.
  const out = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(out.actions, [{ kind: 'order', change: 'ee', to: 'local_new', message: newsOf('ee', NEW_MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') }]);
  const far = farRun(t);
  assert.deepEqual([far.items.ee.marker, far.items.ee.session], [NEW_MARKER, 'local_new'], 'the new marker is written there');
  assert.deepEqual({ ...far.orders.ee, at: 'x' }, { at: 'x', session: 'local_new', claimedAt: null }, 'and the new order');
  assert.equal(Object.hasOwn(far.claims, 'ee'), false, 'the old session\'s claim is gone');
  // 2. The new session's first turn on that machine claims.
  const turn = (marker, session) => turnOut(cmd(t.other, ['item-turn', '--roadmap', 'default', '--change', 'ee', '--marker', marker, '--session', session, ...FLAGS, '--remote']));
  const claim = turn(NEW_MARKER, 'local_new');
  assert.equal(claim.claim?.change, 'ee', JSON.stringify(claim));
  assert.equal(farRun(t).claims.ee.session, 'local_new');
  assert.equal(typeof farRun(t).orders.ee.claimedAt, 'string');
  // 3. The old session's turn only waits and writes nothing.
  const before = rawOf(t.other);
  const old = turn(OLD_MARKER, 'local_old');
  assert.deepEqual([old.wait, old.claim], ['order', undefined]);
  assert.equal(rawOf(t.other), before);
});

// ---------------------------------------------------------------- the real-run cases on the fake host (ADR [item-sessions-other-machines-remote-proof])

// Invariant (AC-8): typed again, a refused and a lost remote record each get a new start on their host; `lost` keeps the record's `remote`, and the run drops the lost item's order and wake here. Layer: `lostCmd`, `runCmd`. Suite: this file.
test('remote-items AC-8 run: a refused and a lost remote record typed again each get a new start on its host, and the lost one\'s order and wake here are dropped', () => {
  const t = projectOf(['[ ] lo', '[ ] rf'], {});
  putRun(t.main, {
    queue: ['lo', 'rf'], places: 2,
    items: {
      lo: ITEM({ session: 'local_lo', remote: entryAt(t.other) }),
      rf: ITEM({ session: null, marker: 'bbbbbbbbbbbbbbbb', refused: 'no such connection', remote: entryAt(t.other) }),
    },
    orders: { lo: { at: ago(9 * 60_000), session: 'local_lo', claimedAt: null } },
    wakes: { lo: { at: ago(8 * 60_000), key: 'k' } },
  });
  assert.equal(cmd(t.main, ['lost', '--change', 'lo', '--lang', 'en']).code, 0);
  const lost = fileOf(t.main).items.lo;
  assert.equal(typeof lost.lost, 'string');
  assert.deepEqual(lost.remote, entryAt(t.other), '`lost` keeps the machine');
  const r = runOn(t, { ssh: packSsh(), extra: ['--live', 'local_lo'] }); // a lost session is started again even when the host lists it
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(startsOf(r).map((s) => [s.change, s.input.target, s.input.host, s.input.cwd]), [['lo', 'ssh', FAR, t.other], ['rf', 'ssh', FAR, t.other]]);
  const run = fileOf(t.main);
  for (const id of ['lo', 'rf']) assert.deepEqual([run.items[id].session, run.items[id].lost, run.items[id].refused, run.items[id].remote], [null, null, null, entryAt(t.other)], id);
  assert.notEqual(run.items.lo.marker, MARKER);
  assert.notEqual(run.items.rf.marker, 'bbbbbbbbbbbbbbbb');
  assert.deepEqual([Object.hasOwn(run.orders, 'lo'), Object.hasOwn(run.wakes, 'lo')], [false, false]);
});

// Invariant (AC-8): typed again while the machine of a kept remote session is silent, a `--live` flag naming it keeps it with no call to the machine and no silent line. Layer: `runCmd`, `sessionNeed`. Suite: this file.
test('remote-items AC-8 run: typed again with --live naming a kept remote session while its machine is silent, nothing is asked and no silent line is said', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  assert.equal(runOn(t, { ssh: packSsh() }).code, 0);
  assert.equal(cmd(t.main, ['started', '--roadmap', 'default', ...FLAGS], { stdin: JSON.stringify([{ change: 'ee', session: 'local_e' }]) }).code, 0);
  const calls = [];
  const r = runOn(t, { ssh: spyOf(calls), extra: ['--live', 'local_e'] });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(calls, [], 'no call to any machine');
  const line = render('en', 'roadmap-no-session-silent', { id: 'ee', machine: FAR, error: 'ssh: connect to host avel port 22: no route to host' });
  assert.ok(!r.stdout.includes(line), r.stdout);
  assert.ok(!r.stdout.includes('did not answer'), r.stdout);
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []]);
  assert.equal(fileOf(t.main).items.ee.session, 'local_e', 'the session stays kept');
});

// Invariant (AC-2): an item of an unlisted machine typed twice gets the same line each time, and neither run records it or asks a machine. Layer: `runCmd`. Suite: this file.
test('remote-items AC-2 run: an unlisted item typed twice gets the same unlisted line each time and nothing recorded', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const calls = [];
  const line = render('en', 'roadmap-no-session-unlisted', { id: 'ee', machine: FAR });
  for (const attempt of ['first', 'second']) {
    const r = runOn(t, { ssh: spyOf(calls), machines: machinesUnlisted });
    assert.equal(r.code, 0, `${attempt}: ${r.stdout}`);
    assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why: 'machine-unlisted' }], attempt);
    assert.equal(r.stdout.split(line).length - 1, 1, `${attempt}: one line`);
    assert.deepEqual(startsOf(r), [], attempt);
    assert.deepEqual(Object.keys(fileOf(t.main).items), [], `${attempt}: nothing recorded`);
  }
  assert.deepEqual(calls, [], 'no call to any machine');
});

// Invariant (AC-1): with the host listed, a placed record naming it gives way to a folder of the change here (a local start) and, with no folder, gives a start on that host. Layer: `runCmd` over `itemPlaceOf`. Suite: this file.
test('remote-items AC-1 run: with the host listed, a placed record naming it and a folder here give a local start, and with no folder a start on that host', () => {
  const attempt = (folderHere) => {
    const t = projectOf(['[ ] ee'], {});
    if (folderHere) addOpen(t.main, 'ee');
    putRun(t.main, { placed: { ee: { machine: FAR, at: ago(5 * 60_000) } } });
    const calls = [];
    const r = runOn(t, { ssh: packSsh(calls) });
    assert.equal(r.code, 0, r.stdout);
    const [s] = startsOf(r);
    assert.equal(s.change, 'ee');
    return { t, input: s.input, calls, item: fileOf(t.main).items.ee };
  };
  const local = attempt(true);
  assert.deepEqual(Object.keys(local.input), LOCAL_KEYS, 'folder here: no target, host or cwd');
  assert.equal(Object.hasOwn(local.item, 'remote'), false);
  assert.deepEqual(local.calls, [], 'folder here: no machine is asked');
  const remote = attempt(false);
  assert.deepEqual([remote.input.target, remote.input.host, remote.input.cwd], ['ssh', FAR, remote.t.other], 'no folder: a start on the host');
  assert.deepEqual(remote.item.remote, entryAt(remote.t.other));
});

// Invariant (AC-6): the board reads a remote item whose session is marked lost as having no session on its host, with the command; the same record not lost has one. Layer: the board's `stateRow`. Suite: this file.
test('remote-items AC-6 board: a remote item whose session is lost reads has no session on its host with the command', () => {
  const project = (lost) => {
    const root = projectWith(roadmapText('[ ] a'));
    addOpen(root, 'a');
    putRun(root, { queue: ['a'], places: 1, items: { a: ITEM({ session: 'local_a', lost, remote: REMOTE_RECORD }) } });
    return root;
  };
  const lost = project(ago(60_000));
  const kept = project(null);
  for (const lang of ['en', 'pt-BR']) {
    assert.equal(rowOf(lost, lang, 'a'), render(lang, 'running.item-no-session-on', { machine: FAR, command: '/devkit roadmap' }), `${lang}: lost`);
    assert.equal(rowOf(kept, lang, 'a'), render(lang, 'running.item-session-on', { machine: FAR }), `${lang}: not lost`);
  }
});

// Invariant (AC-3): an order the machine refuses because a run is typed there prints no order, stays out of this clone's file, leaves that machine's file as it was, and the unwritten line carries the refusal's run file and stop command. Layer: `conductCmd`, `orderRemote`, `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 conduct: an order write refused because a run is typed there prints no order, keeps none here, and the unwritten line names that run file and the stop command', () => {
  const t = conductProject(['[ ] ee'], ['ee']);
  putRun(t.other, { places: 1 }); // `session: S1`, no `ended`: a run typed there
  const before = rawOf(t.other);
  const calls = [];
  const out = conducted(conductOn(t, { ssh: farSsh({ calls }) }));
  assert.deepEqual(probeVerbs(calls), ['item-facts', 'item-order'], 'the write was tried');
  assert.deepEqual(ordersOf(out), []);
  assert.equal(Object.hasOwn(fileOf(t.main).orders, 'ee'), false, 'no order kept here');
  const [start] = render('en', 'roadmap-order-unwritten', { id: 'ee', machine: FAR, error: '\0' }).split('\0');
  const said = out.lines.filter((line) => line.startsWith(start));
  assert.equal(said.length, 1, JSON.stringify(out.lines));
  assert.ok(said[0].includes(basename(runFilePath(t.other))), said[0]);
  assert.match(said[0], /\/devkit roadmap stop/);
  assert.equal(rawOf(t.other), before, 'the file there is byte for byte as it was');
});

// Invariant (AC-1): the run's own record of an item's machine wins over a placed record naming another host, listed or not (D-1, rule 2 over rule 3). Layer: `itemPlaceOf`. Suite: this file.
test('remote-items AC-1 place: the run\'s own record wins over a placed record naming another host', () => {
  const machines = [MACHINES[0], { host: NEAR, folder: '/srv/near', places: 1 }];
  const both = (recorded, placed) => runWith({ items: { e: ITEM({ session: null, remote: { ...REMOTE_RECORD, host: recorded } }) }, placed: { e: { machine: placed, at: null } } });
  const place = (recorded, placed) => placeOf(both(recorded, placed), 'e', { machines, remote: never });
  assert.deepEqual(place(FAR, NEAR), { kind: 'remote', entry: machines[0] });
  assert.deepEqual(place(NEAR, FAR), { kind: 'remote', entry: machines[1] });
  assert.deepEqual(place(FAR, 'other'), { kind: 'remote', entry: machines[0] }, 'an unlisted placed record is not read');
});
